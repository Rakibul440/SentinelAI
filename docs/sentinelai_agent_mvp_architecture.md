# SentinelAI Agent — MVP Architecture

## 1. Purpose and Scope

The SentinelAI Agent is a lightweight Python-based Linux security monitoring application for the SentinelAI final-year project MVP.

It runs locally on a protected Linux server and provides:

- Host activity monitoring.
- Network-flow inspection when the host is configured as a gateway and traffic passes through it.
- Event parsing, normalization, validation, and enrichment.
- Local durable event buffering.
- Secure communication with the SentinelAI Intelligence Server.
- Agent health reporting and basic policy synchronization.
- Limited, explicitly authorized response actions for demonstrations.

The MVP targets **one Linux server running one SentinelAI Agent**. Multi-agent orchestration, distributed coordination, advanced endpoint detection, kernel-level eBPF monitoring, and production-scale enterprise management are out of scope.

## 2. High-Level System Architecture

```text
                         PROTECTED LINUX SERVER
┌──────────────────────────────────────────────────────────────────────┐
│                          SENTINELAI AGENT                            │
│                                                                      │
│  ┌──────────────────────┐       ┌───────────────────────────────┐   │
│  │    HOST MONITOR      │       │      GATEWAY INSPECTOR        │   │
│  │                      │       │                               │   │
│  │ • Authentication    │       │ • Interface / traffic scope   │   │
│  │   logs               │       │ • Basic packet/flow capture   │   │
│  │ • System logs        │       │ • Flow aggregation            │   │
│  │ • Nginx access/error │       │ • Connection metadata         │   │
│  │   logs (if present)  │       │ • Basic traffic indicators    │   │
│  │ • Process inventory  │       │                               │   │
│  │ • Service status     │       │ Only traffic traversing this   │   │
│  │ • Local network      │       │ Linux gateway can be inspected.│   │
│  │   connections        │       │                               │   │
│  └──────────┬───────────┘       └──────────────┬────────────────┘   │
│             └──────────────────┬───────────────┘                    │
│                                ▼                                    │
│                    ┌────────────────────────┐                       │
│                    │    EVENT INGESTION     │                       │
│                    │ • Common event model   │                       │
│                    │ • Source metadata      │                       │
│                    │ • Event identifiers    │                       │
│                    └────────────┬───────────┘                       │
│                                 ▼                                   │
│                    ┌────────────────────────┐                       │
│                    │    EVENT PROCESSOR     │                       │
│                    │ • Parsing              │                       │
│                    │ • Normalization        │                       │
│                    │ • Validation           │                       │
│                    │ • Enrichment           │                       │
│                    │ • Timestamp handling  │                       │
│                    └────────────┬───────────┘                       │
│                                 ▼                                   │
│                    ┌────────────────────────┐                       │
│                    │     SQLITE BUFFER      │                       │
│                    │ • Pending event queue  │                       │
│                    │ • Delivery status      │                       │
│                    │ • Retry metadata       │                       │
│                    │ • Local agent state    │                       │
│                    └────────────┬───────────┘                       │
│                                 ▼                                   │
│                    ┌────────────────────────┐                       │
│                    │  COMMUNICATION LAYER   │                       │
│                    │ • Authenticated HTTPS  │                       │
│                    │ • Batch event sender   │                       │
│                    │ • Retry / backoff      │                       │
│                    │ • Heartbeat            │                       │
│                    │ • Policy synchronization│                      │
│                    └────────────┬───────────┘                       │
│                                 │                                   │
│  ┌──────────────────────┐       │       ┌────────────────────────┐  │
│  │  AGENT MANAGEMENT    │       │       │   RESPONSE MODULE      │  │
│  │ • Configuration      │       │       │ • Validate command    │  │
│  │ • Lifecycle          │       │       │ • Authorize action     │  │
│  │ • Health/status      │       │       │ • Execute allowlisted  │  │
│  │ • Structured logs    │       │       │   action (MVP-limited) │  │
│  └──────────────────────┘       │       └────────────────────────┘  │
└─────────────────────────────────┼────────────────────────────────────┘
                                  │
                         Authenticated HTTPS
                                  │
                                  ▼
                  SENTINELAI INTELLIGENCE SERVER
                  • Event ingestion API
                  • Rule-based detection
                  • Basic event correlation
                  • Incident and alert management
                  • Agent registration / identity
                  • Policy distribution
                  • Heartbeat status
                                  │
                                  ▼
                         SENTINELAI DASHBOARD
                  • Agent status
                  • Security events
                  • Alerts and incidents
                  • Host / network activity
```

## 3. Agent Internal Components

### 3.1 Agent Entry Point and Lifecycle

**Responsibilities**
- Start the SentinelAI Agent application.
- Load and validate configuration.
- Initialize logging and local storage.
- Initialize enabled collectors and services.
- Start processing and communication workers.
- Handle graceful shutdown and resource cleanup.
- Expose basic CLI commands.

**MVP commands**
- `sentinel-agent start`
- `sentinel-agent status`
- `sentinel-agent check-config`
- `sentinel-agent version`

The long-running process is managed by `systemd`.

### 3.2 Configuration Manager

**Responsibilities**
- Load local YAML configuration.
- Validate required settings and supported options.
- Configure server URL and agent identity.
- Configure log sources and collection intervals.
- Configure network interfaces and gateway inspection.
- Configure batch size, retry limits, and storage limits.
- Apply safe defaults when optional settings are absent.

**Example configuration**

```yaml
agent:
  id: "<registered-agent-id>"
  name: "<linux-hostname>"
  log_level: INFO

server:
  base_url: "https://<sentinel-server>"
  connect_timeout_seconds: 5
  read_timeout_seconds: 15

host_monitoring:
  enabled: true
  auth_logs: true
  system_logs: true
  nginx_logs: true
  process_monitoring: true
  service_monitoring: true
  network_connections: true

gateway_inspection:
  enabled: true
  interfaces: []          # Explicitly configured gateway interfaces
  capture_filter: ""

storage:
  database_path: "/var/lib/sentinel-agent/events.db"
  max_pending_events: 50000
  batch_size: 100

communication:
  heartbeat_interval_seconds: 30
  retry_initial_seconds: 2
  retry_max_seconds: 60

response:
  enabled: false
  allowlisted_actions: []
```

Gateway inspection is enabled only when suitable interfaces and permissions are configured. Enabling it does not turn an ordinary server into a gateway.

### 3.3 Host Monitoring Module

Collects security-relevant information from the local Linux host.

#### A. Authentication Log Collector
- Read supported authentication sources, such as journald or `/var/log/auth.log` where available.
- Collect SSH login success and failure records.
- Collect authentication and privilege-escalation events when available.
- Track collection position/cursor to avoid unnecessary rereading.
- Handle log rotation and temporary source unavailability.

#### B. System Log Collector
- Read selected system journal entries or configured system log files.
- Collect relevant service, kernel, and system events.
- Apply time-window and source filtering.
- Preserve source timestamps and metadata.

#### C. Web Server Log Collector
- Monitor configured Nginx access and error logs when Nginx is installed.
- Collect request metadata, response status, client address, and request path where available.
- Handle missing files, permissions, and log rotation.
- Avoid assuming every server runs Nginx.

#### D. Process Monitor
- Collect process inventory at a configurable interval.
- Record PID, parent PID, executable/name, user, and start time where available.
- Optionally record resource metadata such as CPU and memory usage.
- Detect basic process inventory changes between snapshots.

#### E. Service Monitor
- Check configured or selected systemd service states.
- Record service active/inactive/failed transitions.
- Handle systems where a requested service is not installed.

#### F. Local Network Monitor
- Collect local listening sockets and connection metadata.
- Record protocol, local/remote address and port, and connection state where available.
- This is host socket telemetry, not a substitute for gateway packet inspection.

### 3.4 Gateway Inspection Module

Inspects traffic that actually traverses the configured Linux gateway.

**Responsibilities**
- Use explicitly configured network interfaces.
- Capture permitted packet metadata using a suitable library such as Scapy.
- Aggregate packets into network-flow records.
- Record source/destination addresses and ports, protocol, timestamps, packet counts, and byte counts where available.
- Produce basic traffic indicators for server-side analysis.
- Apply capture filters and bounded capture settings.
- Handle interface changes, capture errors, and permission failures.

**MVP boundary**
- Focus on metadata and flow summaries rather than payload inspection.
- Do not claim visibility into traffic that does not pass through the machine.
- Do not automatically change routing, firewall, or forwarding configuration.
- Gateway capture may require elevated privileges and must be explicitly configured.

### 3.5 Event Ingestion and Common Event Model

All collectors submit records to a shared internal event interface.

**Responsibilities**
- Accept events from host and gateway modules.
- Attach agent identity and source metadata.
- Assign a unique event ID.
- Preserve event occurrence time and ingestion time.
- Pass events to the processing pipeline.

**Common event schema**

```json
{
  "event_id": "uuid",
  "agent_id": "registered-agent-id",
  "event_type": "authentication_failure",
  "category": "authentication",
  "source": "auth_collector",
  "severity": "medium",
  "timestamp": "2026-12-23T12:00:00Z",
  "observed_at": "2026-12-23T12:00:01Z",
  "host": {
    "hostname": "linux-server",
    "ip": "192.0.2.10"
  },
  "network": {
    "source_ip": "198.51.100.20",
    "source_port": 52340,
    "destination_ip": "192.0.2.10",
    "destination_port": 22,
    "protocol": "tcp"
  },
  "process": {
    "pid": null,
    "name": null,
    "user": null
  },
  "details": {
    "message": "Authentication failure"
  },
  "schema_version": "1.0"
}
```

Fields are optional where they do not apply. The event model must distinguish host events from gateway flow events.

### 3.6 Event Processing Pipeline

#### A. Parsers
- Convert raw authentication log records into structured fields.
- Parse configured Nginx access/error log formats.
- Parse selected system log records.
- Convert gateway packet observations into flow records.

#### B. Normalizer
- Map source-specific fields to the common event schema.
- Standardize event categories and event types.
- Standardize timestamps, protocols, and severity values.
- Preserve original source information where useful.

#### C. Validator
- Check required fields for each event type.
- Validate data types and supported values.
- Reject or quarantine malformed records.
- Prevent invalid records from entering the delivery queue.

#### D. Enrichment
- Attach hostname and agent identity.
- Add interface and collection-source metadata.
- Add basic process or service context when available.
- Avoid expensive threat-intelligence lookups in the agent MVP.

### 3.7 Local Storage and Durable Event Buffer

**Technology:** SQLite.

**Responsibilities**
- Persist processed events before transmission.
- Maintain pending, delivered, and failed delivery states.
- Store retry count and last-attempt time.
- Retrieve events in bounded batches.
- Delete or archive acknowledged events according to retention settings.
- Store collector cursors and minimal agent state.
- Recover pending events after process or machine restart.

**Conceptual tables**
- `events`
- `agent_state`
- `collector_offsets`

**Reliability requirements**
- Use transactions for queue state changes.
- Do not mark events delivered before server acknowledgement.
- Apply bounded storage and retention policies.
- Handle database locking, corruption reporting, and disk-full errors safely.

### 3.8 Communication Module

Communicates with the SentinelAI Intelligence Server over authenticated HTTPS.

#### A. Agent Registration / Authentication
- Associate the agent with a server-issued identity.
- Use a server-issued credential or token.
- Store credentials with restrictive file permissions.
- Never hard-code secrets in source code or logs.

#### B. Event Sender
- Read pending events from SQLite.
- Send events in bounded batches.
- Include agent identity and schema version.
- Process server acknowledgements.
- Mark only acknowledged events as delivered.

#### C. Retry Manager
- Retry temporary connection and server errors.
- Use bounded exponential backoff.
- Preserve events during server downtime.
- Avoid unbounded retry loops and duplicate delivery effects.

#### D. Heartbeat
- Periodically report agent identity, version, uptime, and health.
- Report collector states and last successful collection times.
- Report pending queue size and server connectivity.
- Allow the server to identify an agent that stops reporting.

#### E. Policy Synchronization
- Periodically request or receive supported server policies.
- Validate policy version and structure.
- Apply only settings supported by the MVP.
- Persist the last accepted policy version.
- Reject malformed or unsupported policies.

### 3.9 Agent Health and Operational Logging

**Health indicators**
- Agent process state.
- Collector running/error state.
- Last successful collection time.
- SQLite availability and pending queue size.
- Last successful server communication.
- Last heartbeat result.
- Agent version and uptime.

**Logging**
- Use Python's standard logging framework.
- Support console and rotating file or journald output.
- Include timestamps and component names.
- Record errors and lifecycle events.
- Never log passwords, tokens, or sensitive payloads unnecessarily.

### 3.10 Basic Response Module

A limited, disabled-by-default module for explicitly authorized MVP demonstrations.

**Responsibilities**
- Receive supported response instructions from the server.
- Validate action type, parameters, expiry, and policy authorization.
- Restrict execution to a small allowlist.
- Record requested, accepted, rejected, and completed actions.
- Return execution status to the server.

**MVP safeguards**
- No arbitrary shell-command execution.
- No unrestricted firewall modification.
- No automatic destructive action.
- Require explicit configuration and authorization.
- Keep response actions disabled unless deliberately enabled for a controlled test.

## 4. Data Flow

### 4.1 Host Event Flow

```text
Linux Log / Process / Service Source
                 |
                 v
           Host Collector
                 |
                 v
              Parser
                 |
                 v
           Normalization
                 |
                 v
          Validation / Enrichment
                 |
                 v
            Common Event
                 |
                 v
             SQLite Queue
                 |
                 v
           HTTPS Batch Sender
                 |
                 v
       Intelligence Server API
                 |
                 v
        Detection and Correlation
                 |
                 v
          Dashboard Alert
```

### 4.2 Gateway Flow

```text
Traffic Traversing Linux Gateway
                 |
                 v
       Configured Interface Capture
                 |
                 v
         Packet Metadata Reader
                 |
                 v
           Flow Aggregator
                 |
                 v
        Network Event Normalizer
                 |
                 v
          Validation / Enrichment
                 |
                 v
             SQLite Queue
                 |
                 v
           HTTPS Batch Sender
                 |
                 v
       Intelligence Server API
```

### 4.3 Offline Buffering and Recovery

```text
Collector -> Processor -> SQLite Queue
                              |
                              v
                     Server Unavailable
                              |
                              v
                    Keep Events Locally
                              |
                    Retry with Backoff
                              |
                              v
                      Server Available
                              |
                              v
                      Send Pending Batch
                              |
                              v
                    Receive Acknowledgement
                              |
                              v
                    Mark Events Delivered
```

## 5. Suggested MVP Project Structure

```text
sentinel-agent/
│
├── sentinel/
│   ├── __init__.py
│   ├── main.py
│   ├── cli.py
│   ├── config.py
│   │
│   ├── core/
│   │   ├── agent.py
│   │   ├── lifecycle.py
│   │   ├── scheduler.py
│   │   ├── event_bus.py
│   │   └── health.py
│   │
│   ├── collectors/
│   │   ├── auth_collector.py
│   │   ├── system_collector.py
│   │   ├── nginx_collector.py
│   │   ├── process_collector.py
│   │   ├── service_collector.py
│   │   └── local_network_collector.py
│   │
│   ├── gateway/
│   │   ├── inspector.py
│   │   ├── packet_capture.py
│   │   └── flow_aggregator.py
│   │
│   ├── parsers/
│   │   ├── auth_parser.py
│   │   ├── system_parser.py
│   │   └── nginx_parser.py
│   │
│   ├── events/
│   │   ├── models.py
│   │   └── event_factory.py
│   │
│   ├── processor/
│   │   ├── pipeline.py
│   │   ├── normalizer.py
│   │   ├── validator.py
│   │   └── enrichment.py
│   │
│   ├── storage/
│   │   ├── database.py
│   │   ├── event_repository.py
│   │   └── event_buffer.py
│   │
│   ├── communication/
│   │   ├── client.py
│   │   ├── registration.py
│   │   ├── sender.py
│   │   ├── retry.py
│   │   ├── heartbeat.py
│   │   └── policy_sync.py
│   │
│   ├── response/
│   │   ├── action_validator.py
│   │   └── response_engine.py
│   │
│   └── utils/
│       ├── logger.py
│       └── system_info.py
│
├── config/
│   └── agent.yaml
│
├── scripts/
│   ├── install.sh
│   └── uninstall.sh
│
├── systemd/
│   └── sentinel-agent.service
│
├── tests/
│   ├── test_collectors/
│   ├── test_parsers/
│   ├── test_processor/
│   ├── test_storage/
│   └── test_communication/
│
├── requirements.txt
├── pyproject.toml
├── README.md
└── .gitignore
```

## 6. Technology Stack

| Area | MVP Technology |
|---|---|
| Language | Python 3 |
| Linux log access | journald / configured log files |
| Process and system metrics | psutil |
| Gateway packet capture | Scapy |
| Local database | SQLite |
| Configuration | PyYAML |
| HTTP communication | HTTPX |
| Logging | Python `logging` |
| Scheduling | Python threads or a lightweight scheduler |
| Linux service | systemd |
| Testing | pytest |
| Packaging | Python package plus installation scripts |

## 7. Runtime and Deployment Architecture

### Installation Layout

```text
/opt/sentinel-agent/                 Application files
/etc/sentinel-agent/agent.yaml       Configuration
/var/lib/sentinel-agent/             SQLite database and state
/var/log/sentinel-agent/             Agent logs (if not using journald)
/usr/bin/sentinel-agent              CLI entry point
/etc/systemd/system/
    sentinel-agent.service           systemd service
```

### Runtime Behaviour

1. Linux starts the `sentinel-agent` systemd service.
2. Agent loads and validates its configuration.
3. Agent initializes local database and health monitoring.
4. Host collectors start.
5. Gateway inspection starts if configured and permitted.
6. Collectors submit records to the event pipeline.
7. Valid events are committed to SQLite.
8. Communication worker sends pending batches.
9. Heartbeat reports agent health.
10. Policy synchronization checks for supported updates.
11. Agent handles shutdown and restart without losing queued events.

## 8. Security and Reliability Requirements

- Use HTTPS with certificate verification.
- Authenticate the agent to the Intelligence Server.
- Restrict configuration and credential file permissions.
- Run with the minimum privileges required by enabled collectors.
- Isolate privileged packet capture from unrelated agent operations where practical.
- Validate all server-provided policies and response instructions.
- Never execute arbitrary commands received from the server.
- Use bounded queues, batches, timeouts, and retries.
- Persist events before attempting delivery.
- Make event delivery safe against retries and duplicate submissions.
- Handle missing log sources and unsupported services gracefully.
- Record collector failures without crashing the entire agent.
- Avoid collecting or transmitting unnecessary sensitive data.

## 9. MVP Scope Boundaries

| Included in MVP | Deferred Beyond MVP |
|---|---|
| One Linux host / one agent | Multi-agent orchestration |
| Host log monitoring | Advanced endpoint detection |
| Basic process and service telemetry | Kernel-level eBPF monitoring |
| Configured gateway flow inspection | Deep packet inspection |
| Common event schema | Complex cross-host correlation |
| SQLite durable queue | Distributed message broker |
| Authenticated HTTPS delivery | Complex service mesh |
| Heartbeat and basic policy sync | Full remote fleet management |
| Limited allowlisted response | Autonomous remediation |
| systemd installation and operation | Multi-distribution enterprise installer |
| Server-side rule detection integration | Agent-side ML threat detection |

## 10. MVP Acceptance Criteria

The Agent MVP is considered functional when:

1. It installs and runs as a Linux systemd service.
2. It starts automatically after a reboot.
3. It collects configured authentication and system events.
4. It collects Nginx events when Nginx logs are configured and accessible.
5. It reports basic process and service telemetry.
6. It produces network-flow events when configured on a suitable gateway.
7. It converts collected data into the common event schema.
8. It validates events and stores them in SQLite.
9. It sends batches to the Intelligence Server over authenticated HTTPS.
10. It retains pending events when the server is unavailable.
11. It retries delivery and marks events delivered only after acknowledgement.
12. It sends periodic heartbeat and basic health information.
13. It synchronizes supported policies safely.
14. Collector failures do not terminate the entire agent.
15. It can be stopped, restarted, checked, and uninstalled cleanly.
