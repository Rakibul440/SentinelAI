# SentinelAI — Frontend & Backend Integration Guide

**Document purpose:** implementation guide for frontend developers and API contract for the FastAPI/backend developer.

**Contract status:** this document describes the current frontend in `SentinelAI-Frontend-Merged.zip`. It distinguishes (1) endpoints already called by the frontend, (2) additional endpoints recommended to make visible UI controls functional, and (3) agent-to-control-plane endpoints that are not browser endpoints. The endpoint names below are a proposed stable v1 contract; confirm them in the backend OpenAPI schema before production integration.

---

## 1. Product architecture and trust boundaries

SentinelAI is a centralized Linux server security platform. One SentinelAI Agent package supports two operating modes:

- **Host mode:** collects telemetry from the Linux machine on which it is installed: authentication, system/journald, process, service and local network telemetry.
- **Gateway mode:** inspects network traffic/flows visible to a Linux gateway and can apply explicitly approved network policies through configured enforcement integrations.
- **Intelligence Server:** ingests normalized events, runs deterministic detection rules and optional anomaly analysis, correlates alerts into incidents, manages policies and coordinates approved response actions.
- **Web frontend:** browser-based analyst/admin interface. It communicates with the Intelligence Server API only. It must never connect directly to agents, read host logs, run shell commands, or make enforcement decisions.

```text
Protected Linux host(s) / gateway(s)
        |  SentinelAI Agent (Host or Gateway)
        |  authenticated telemetry + heartbeat + policy sync
        v
Intelligence Server / FastAPI
  ingestion -> normalization -> detection -> correlation
  -> incident management -> policy / response orchestration
        | REST API + authenticated WebSocket (or SSE)
        v
React + Vite dashboard
```

**Important boundary:** a frontend button is not a security control. The backend must independently authenticate, authorize, validate, rate-limit, audit and scope every request. The agent must authenticate separately from human dashboard sessions.

---

## 2. Frontend stack and project structure

### Stack in the current project

- React 19 + TypeScript
- Vite
- Tailwind CSS 4 via `@tailwindcss/vite` plus `src/styles.css` for the shared design system, animation and responsive rules
- React Router for routes
- TanStack Query for server state and polling
- Zustand for small UI-only state
- Axios for HTTP
- Zod for input and response validation
- React Helmet Async for page metadata
- Motion for animation
- Lucide React for icons
- Sonner for toast notifications

### Source map

```text
src/
  App.tsx                       Route table
  main.tsx                      Providers, router, global CSS
  components/
    common/                     Logo and SEO component
    layout/                     Dashboard shell, sidebar, topbar
    ui/                         Shared buttons, badges, panels, tables, etc.
    visual/                     Animated SVG hero illustration
  data/mock.ts                  Demo fixtures matching frontend DTOs
  hooks/useApi.ts               TanStack Query hooks and polling intervals
  lib/                          Env, formatting and validation helpers
  pages/                        Landing, dashboard, resource, detail, settings, auth
  services/api.ts               Axios client, API envelope parsing, demo/API switch
  store/uiStore.ts              UI state only
  types/api.ts                  Frontend DTOs and shared API response types
  styles.css                    Tailwind import/theme + shared component styles
```

### Environment

`.env.example`:

```env
VITE_DEMO_MODE=true
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_NAME=SentinelAI
```

- Keep `VITE_DEMO_MODE=true` while backend integration is incomplete.
- Set `VITE_DEMO_MODE=false` only after API routes and response envelopes match this contract.
- `VITE_*` values are public build-time values. Never put secrets, signing keys, API keys or enrollment tokens in them.
- The API base URL should be HTTPS in production.

Commands:

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run preview
```

---

## 3. Routes and feature behaviour

| Route | Page / feature | Data source and current behaviour |
|---|---|---|
| `/` | Public landing page, animated SVG hero, product capabilities, download CTA | Static public content; release CTA links to agent deployment |
| `/login` | Sign-in | Demo login in demo mode; calls `POST /auth/login` in API mode |
| `/register` | Registration route | Currently redirects to `/login`; registration flow is not implemented |
| `/forgot-password` | Password recovery route | Currently redirects to `/login`; recovery flow is not implemented |
| `/dashboard` | Security posture overview, KPIs, event chart, severity, devices, incident queue | `GET /dashboard/summary`; page also uses device/incident/event-related fixtures as implemented |
| `/monitoring` | Normalized security event stream | `GET /events`; UI polls every 15 seconds |
| `/devices` | Protected Linux device inventory | `GET /devices`; deploy action links to `/agents/deploy` |
| `/devices/:id` | Device detail and health | Route currently renders the device detail page; backend needs `GET /devices/{device_id}` for true server-side detail lookup (current page uses frontend data pattern) |
| `/agents` | Agent inventory, mode, version, heartbeat/buffer health | `GET /agents` |
| `/agents/:id` | Agent detail | Currently reuses the device detail page; implement a dedicated agent detail view and `GET /agents/{agent_id}` before production |
| `/agents/deploy` | Package selection, architecture, Host/Gateway mode, command copy, release information | `GET /agents/releases/latest`; binaries remain disabled unless the backend publishes verified artifacts |
| `/alerts` | Alert triage list | `GET /alerts`; status-changing actions are not yet wired to backend |
| `/incidents` | Correlated incident queue | `GET /incidents` |
| `/incidents/:id` | Incident detail and evidence timeline | Requires `GET /incidents/{incident_id}` for robust production detail retrieval |
| `/traffic` | Gateway network flow inspection | `GET /gateway/traffic`; data exists only where gateway telemetry is available |
| `/logs` | Normalized host/service log records | `GET /logs`; do not expose raw secrets or unredacted log payloads |
| `/analytics` | Aggregated security metrics and reporting | `GET /analytics/summary`; report export is currently demo-only |
| `/recommendations` | Explainable intelligence recommendations | `GET /intelligence/recommendations`; accept/dismiss actions need write endpoints |
| `/response` | Response action queue and execution history | `GET /response/actions`; approval/execute/cancel actions need write endpoints |
| `/policies` | Detection and gateway policy inventory | `GET /policies`; policy CRUD/toggle actions need write endpoints |
| `/policies/simulator` | Local sample policy simulation | Currently local demo-only logic; production simulation endpoint recommended below |
| `/settings` | Workspace preferences | Currently local demo state; persist via settings endpoints below |
| `/settings/profile` | User profile | Currently local demo state; persist via profile endpoint below |
| `/settings/security` | Session protection preferences | UI guidance/demo toggles; identity provider/backend must enforce actual MFA/session controls |
| `/settings/notifications` | Notification preferences | Currently local demo state; persist via notification endpoint below |
| `/settings/integrations` | Integration status | Static demo integration placeholders; use integration endpoints if implementing connect/disconnect flows |

### Shared UI states

Every data-driven page should support:

1. Initial loading state / skeleton.
2. Empty state (valid request, no records).
3. Error state with a safe message and retry.
4. Stale/offline state where relevant.
5. Permission-denied state (403).
6. Pagination state for large collections.
7. Explicit demo badge whenever `meta.source === "demo"`.

---

## 4. API conventions

All paths below are relative to `VITE_API_BASE_URL`, which already includes `/api/v1`.

### 4.1 Common success envelope

Every REST response should use this envelope, including single objects and arrays:

```json
{
  "data": {},
  "meta": {
    "request_id": "req_01JABCDEF0123456789",
    "generated_at": "2026-12-23T12:30:00.000Z",
    "source": "api"
  },
  "error": null
}
```

TypeScript equivalent:

```ts
export interface ApiMeta {
  request_id: string;
  generated_at: string; // ISO-8601 UTC timestamp
  page?: number;
  page_size?: number;
  total?: number;
  has_more?: boolean;
  next_cursor?: string | null;
  source: 'demo' | 'api';
}

export interface ApiError {
  code: string;
  message: string; // safe, user-displayable; never include stack traces
  details?: Record<string, string[]>;
}

export interface ApiResponse<T> {
  data: T | null;
  meta: ApiMeta;
  error: ApiError | null;
}
```

For success: HTTP 2xx, `error: null`, and non-null `data` (except endpoints explicitly returning 204, which should preferably still use the envelope for consistency). For failure: non-2xx, `data: null`, and a stable `error` object.

### 4.2 Error envelope

```json
{
  "data": null,
  "meta": {
    "request_id": "req_01JABCDEF0123456789",
    "generated_at": "2026-12-23T12:30:00.000Z",
    "source": "api"
  },
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request could not be validated.",
    "details": {
      "source_ip": ["Enter a valid IPv4 or IPv6 address."]
    }
  }
}
```

Recommended HTTP mapping:

| HTTP | Meaning | Example error code |
|---|---|---|
| 400 | Invalid operation / malformed request | `BAD_REQUEST` |
| 401 | No valid session / agent credential | `UNAUTHENTICATED` |
| 403 | Authenticated but not permitted | `FORBIDDEN` |
| 404 | Resource not found in caller's scope | `NOT_FOUND` |
| 409 | State conflict / duplicate / stale version | `CONFLICT` |
| 422 | Field validation failure | `VALIDATION_ERROR` |
| 429 | Rate limit exceeded | `RATE_LIMITED` |
| 500 | Unexpected server failure | `INTERNAL_ERROR` |
| 503 | Temporarily unavailable | `SERVICE_UNAVAILABLE` |

Always include `request_id` for traceability. Do not return Python exception text, SQL errors, stack traces, filesystem paths, tokens, credentials or internal host details in `message` or `details`.

### 4.3 Pagination, filtering and sorting

For ordinary lists, support:

```text
?page=1&page_size=25&sort=timestamp&order=desc
```

For high-volume streams (`events`, `logs`, `gateway/traffic`), prefer cursor pagination:

```text
?limit=100&cursor=<opaque-cursor>&severity=high&device_id=dev_123&from=2026-12-22T00:00:00Z&to=2026-12-23T00:00:00Z
```

Return pagination details in `meta`, including `next_cursor` when using cursor pagination. Enforce a maximum page size (recommended 100 or 200). Validate filters and sort fields server-side; never interpolate arbitrary sort strings into SQL.

Suggested shared filters where relevant:

- `search`: bounded plain-text search (recommended max 120 chars).
- `severity`: `critical|high|medium|low|info`.
- `status`: endpoint-specific enum.
- `device_id`, `agent_id`, `incident_id`: opaque identifiers.
- `from`, `to`: ISO-8601 timestamps; reject invalid ranges and cap maximum time windows.

### 4.4 Enum values

Use stable machine values, not UI labels:

```ts
type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
type HealthStatus = 'online' | 'warning' | 'offline' | 'degraded';
type AgentMode = 'host' | 'gateway';
type EventDisposition = 'observed' | 'alerted' | 'blocked' | 'allowed';
type IncidentStatus = 'open' | 'investigating' | 'contained' | 'resolved';
type ResponseStatus = 'completed' | 'pending' | 'failed' | 'awaiting_approval';
```

Other DTO-specific enums are defined in section 6.

---

## 5. Endpoint catalogue

### 5.1 Endpoints already called by the current frontend

These are the exact read endpoints currently referenced in `src/services/api.ts`:

| Method | Path | `data` type | Frontend consumer |
|---|---|---|---|
| GET | `/dashboard/summary` | `AnalyticsSummary` | Dashboard summary |
| GET | `/devices` | `Device[]` | Devices list |
| GET | `/agents` | `Agent[]` | Agent list |
| GET | `/events` | `SecurityEvent[]` | Monitoring |
| GET | `/alerts` | `SecurityAlert[]` | Alerts |
| GET | `/incidents` | `Incident[]` | Incidents |
| GET | `/gateway/traffic` | `TrafficRecord[]` | Traffic |
| GET | `/logs` | `SystemLog[]` | Logs |
| GET | `/analytics/summary` | `AnalyticsSummary` | Analytics |
| GET | `/intelligence/recommendations` | `Recommendation[]` | Recommendations |
| GET | `/policies` | `Policy[]` | Policies |
| GET | `/response/actions` | `ResponseAction[]` | Response center |
| GET | `/agents/releases/latest` | `AgentReleaseManifest` | Agent deployment |
| POST | `/auth/login` | `{ user, session }` | Login |

### 5.2 Recommended read/detail endpoints

These should be added for detail views and operational completeness. They are proposed; the current frontend does not call all of them yet.

| Method | Path | `data` type |
|---|---|---|
| GET | `/auth/me` | `{ user: UserProfile, session: SessionInfo }` |
| GET | `/devices/{device_id}` | `DeviceDetail` |
| GET | `/agents/{agent_id}` | `AgentDetail` |
| GET | `/alerts/{alert_id}` | `SecurityAlertDetail` |
| GET | `/incidents/{incident_id}` | `Incident` (including timeline/evidence) |
| GET | `/policies/{policy_id}` | `PolicyDetail` |
| GET | `/response/actions/{action_id}` | `ResponseActionDetail` |
| GET | `/settings/workspace` | `WorkspaceSettings` |
| GET | `/settings/notifications` | `NotificationPreferences` |
| GET | `/integrations` | `Integration[]` |
| GET | `/notifications` | `Notification[]` |

### 5.3 Recommended write/action endpoints

These make the UI controls functional. Implement them with role checks, audit events, optimistic concurrency where appropriate, and idempotency for operations that can be retried.

| Method | Path | Request body | `data` response | Notes |
|---|---|---|---|---|
| POST | `/auth/logout` | `{}` | `{ logged_out: true }` | Revoke server session cookie |
| POST | `/auth/refresh` | `{}` | `{ user, session }` | Only if using refresh flow; secure cookie-based rotation |
| POST | `/auth/forgot-password` | `{ email }` | `{ accepted: true }` | Always generic response to prevent account enumeration |
| POST | `/auth/reset-password` | `{ token, new_password }` | `{ reset: true }` | Token short-lived, single-use; never log token |
| PATCH | `/users/me` | `{ name?, email? }` | `UserProfile` | Verify email changes separately |
| PATCH | `/settings/workspace` | `WorkspaceSettingsUpdate` | `WorkspaceSettings` | Admin only; validate allowed settings |
| PATCH | `/settings/notifications` | `NotificationPreferences` | `NotificationPreferences` | Persist preferences server-side |
| PATCH | `/settings/security` | `SecurityPreferencesUpdate` | `SecurityPreferences` | Backend/IdP enforces actual controls |
| PATCH | `/alerts/{alert_id}` | `{ status, analyst_note? }` | `SecurityAlert` | Allowed status transitions only |
| POST | `/alerts/{alert_id}/suppress` | `{ reason, expires_at? }` | `{ suppressed: true }` | Require permission and audit |
| PATCH | `/incidents/{incident_id}` | `{ status, analyst_note?, version }` | `Incident` | Validate state transition; version for concurrency |
| POST | `/incidents/{incident_id}/notes` | `{ body }` | `IncidentNote` | Bound length; render as text |
| POST | `/intelligence/recommendations/{id}/accept` | `{ note? }` | `Recommendation` | Acceptance does not itself execute response |
| POST | `/intelligence/recommendations/{id}/dismiss` | `{ reason }` | `Recommendation` | Audit dismissal |
| POST | `/policies` | `PolicyCreate` | `PolicyDetail` | Admin/security-engineer only |
| PATCH | `/policies/{policy_id}` | `PolicyUpdate` | `PolicyDetail` | Use version/ETag to avoid lost updates |
| POST | `/policies/{policy_id}/enable` | `{ expected_version }` | `PolicyDetail` | Validate scope and approval rules |
| POST | `/policies/{policy_id}/disable` | `{ expected_version, reason }` | `PolicyDetail` | Audit change |
| POST | `/policies/simulate` | `PolicySimulationRequest` | `PolicySimulationResult` | Must be non-enforcing / side-effect free |
| POST | `/response/actions` | `ResponseActionCreate` | `ResponseActionDetail` | Creates request; do not silently execute |
| POST | `/response/actions/{id}/approve` | `{ reason, step_up_token? }` | `ResponseActionDetail` | Strong authorization / step-up auth |
| POST | `/response/actions/{id}/reject` | `{ reason }` | `ResponseActionDetail` | Audit rejection |
| POST | `/response/actions/{id}/cancel` | `{ reason }` | `ResponseActionDetail` | Only cancellable states |
| GET | `/audit/events` | query filters | `AuditEvent[]` | Admin/auditor access; sensitive fields redacted |
| POST | `/reports` | `ReportRequest` | `ReportJob` | Async export job |
| GET | `/reports/{report_id}` | — | `ReportJob` | Poll job state |

**Response action safety:** creating a response action should normally create a pending/awaiting-approval request. The backend must enforce policy allowlists, target scope, approvals, re-authentication/step-up where required, execution timeouts, audit trail and rollback/compensation strategy. Never let the browser send arbitrary shell commands.

---

## 6. Data transfer objects (DTOs)

The following TypeScript shapes match the current frontend `src/types/api.ts`. Keep backend Pydantic models and frontend types aligned. Fields are snake_case in JSON.

### 6.1 Device

```ts
interface Device {
  id: string;
  hostname: string;
  ip_address: string;
  os: string;
  mode: 'host' | 'gateway';
  status: 'online' | 'warning' | 'offline' | 'degraded';
  agent_version: string;
  last_seen: string; // ISO-8601
  events_24h: number;
  cpu_percent: number; // 0..100
  memory_percent: number; // 0..100
  tags: string[];
}
```

Example:

```json
{
  "id": "dev_ubuntu_01",
  "hostname": "ubuntu-web-01",
  "ip_address": "10.20.0.11",
  "os": "Ubuntu 24.04 LTS",
  "mode": "host",
  "status": "online",
  "agent_version": "0.1.0-alpha",
  "last_seen": "2026-12-23T12:29:45Z",
  "events_24h": 1842,
  "cpu_percent": 18.4,
  "memory_percent": 62.1,
  "tags": ["production", "web"]
}
```

### 6.2 Agent

```ts
interface Agent extends Device {
  install_id: string;
  platform: string;
  policy_version: string;
  heartbeat_interval_sec: number;
  capabilities: string[];
  buffer_state: 'healthy' | 'near_capacity' | 'syncing';
}
```

Example additional fields:

```json
{
  "install_id": "ins_01JAGENT0001",
  "platform": "linux-amd64",
  "policy_version": "policy-set-12",
  "heartbeat_interval_sec": 30,
  "capabilities": ["host_auth", "journald", "process", "service", "network_metadata"],
  "buffer_state": "healthy"
}
```

Agent status/health must be derived from authenticated heartbeat freshness and agent health reports, not from a user-editable browser field.

### 6.3 SecurityEvent

```ts
interface SecurityEvent {
  id: string;
  timestamp: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  event_type: string;
  source_ip: string;
  destination: string;
  device_id: string;
  device_name: string;
  summary: string;
  rule_id: string;
  confidence: number; // 0..1
  disposition: 'observed' | 'alerted' | 'blocked' | 'allowed';
}
```

Example:

```json
{
  "id": "evt_01JSSH00042",
  "timestamp": "2026-12-23T12:27:11Z",
  "severity": "high",
  "event_type": "ssh_authentication_failure",
  "source_ip": "198.51.100.24",
  "destination": "ubuntu-web-01:ssh",
  "device_id": "dev_ubuntu_01",
  "device_name": "ubuntu-web-01",
  "summary": "Repeated SSH authentication failures from one source.",
  "rule_id": "AUTH-SSH-004",
  "confidence": 0.96,
  "disposition": "alerted"
}
```

Do not return raw log lines by default. Redact usernames, secrets, tokens, session IDs, personal data and sensitive command arguments before exposing event summaries.

### 6.4 SecurityAlert

```ts
interface SecurityAlert {
  id: string;
  title: string;
  severity: Severity;
  status: 'new' | 'investigating' | 'resolved' | 'suppressed';
  first_seen: string;
  last_seen: string;
  device_name: string;
  source_ip: string;
  event_count: number;
  rule_id: string;
  confidence: number;
  description: string;
}
```

Example:

```json
{
  "id": "alrt_ssh_0007",
  "title": "SSH brute-force pattern",
  "severity": "high",
  "status": "new",
  "first_seen": "2026-12-23T12:05:00Z",
  "last_seen": "2026-12-23T12:27:11Z",
  "device_name": "ubuntu-web-01",
  "source_ip": "198.51.100.24",
  "event_count": 42,
  "rule_id": "AUTH-SSH-004",
  "confidence": 0.96,
  "description": "Repeated authentication failures exceeded the configured threshold."
}
```

### 6.5 Incident

```ts
interface Incident {
  id: string;
  title: string;
  severity: Severity;
  status: 'open' | 'investigating' | 'contained' | 'resolved';
  started_at: string;
  updated_at: string;
  affected_devices: number;
  alert_count: number;
  source_ips: string[];
  attack_stage: string;
  risk_score: number; // recommended 0..100
  summary: string;
  timeline: Array<{
    timestamp: string;
    label: string;
    detail: string;
    severity: Severity;
  }>;
}
```

Example:

```json
{
  "id": "inc_2026_0042",
  "title": "Suspicious authentication campaign",
  "severity": "high",
  "status": "investigating",
  "started_at": "2026-12-23T12:05:00Z",
  "updated_at": "2026-12-23T12:27:11Z",
  "affected_devices": 1,
  "alert_count": 3,
  "source_ips": ["198.51.100.24"],
  "attack_stage": "Credential Access",
  "risk_score": 82,
  "summary": "Multiple authentication-related detections were correlated for one protected host.",
  "timeline": [
    {
      "timestamp": "2026-12-23T12:05:00Z",
      "label": "First authentication failures",
      "detail": "The host agent reported repeated SSH authentication failures.",
      "severity": "medium"
    },
    {
      "timestamp": "2026-12-23T12:27:11Z",
      "label": "Detection threshold reached",
      "detail": "Rule AUTH-SSH-004 generated a high-severity alert.",
      "severity": "high"
    }
  ]
}
```

### 6.6 TrafficRecord

```ts
interface TrafficRecord {
  id: string;
  timestamp: string;
  source_ip: string;
  destination_ip: string;
  destination_port: number;
  protocol: 'TCP' | 'UDP' | 'ICMP';
  direction: 'inbound' | 'outbound';
  bytes: number;
  verdict: 'allowed' | 'blocked' | 'flagged';
  device_name: string;
  country: string;
}
```

Example:

```json
{
  "id": "flow_00091",
  "timestamp": "2026-12-23T12:28:00Z",
  "source_ip": "198.51.100.24",
  "destination_ip": "10.20.0.11",
  "destination_port": 22,
  "protocol": "TCP",
  "direction": "inbound",
  "bytes": 1840,
  "verdict": "flagged",
  "device_name": "edge-gateway-01",
  "country": "Unknown"
}
```

Only return gateway flow data observed by a configured gateway agent. Avoid claiming full packet visibility if the agent collects metadata/flow summaries only.

### 6.7 SystemLog

```ts
interface SystemLog {
  id: string;
  timestamp: string;
  level: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';
  service: string;
  hostname: string;
  message: string;
  source: 'journald' | 'nginx' | 'auth' | 'syslog';
}
```

Example:

```json
{
  "id": "log_00291",
  "timestamp": "2026-12-23T12:28:00Z",
  "level": "WARN",
  "service": "sshd",
  "hostname": "ubuntu-web-01",
  "message": "Authentication failure event observed; sensitive fields redacted.",
  "source": "auth"
}
```

### 6.8 Recommendation

```ts
interface Recommendation {
  id: string;
  title: string;
  severity: Severity;
  category: string;
  confidence: number; // 0..1
  rationale: string;
  suggested_action: string;
  status: 'pending' | 'accepted' | 'dismissed';
  created_at: string;
  related_incident_id?: string;
}
```

Recommendation rationale should be explainable and evidence-linked. Clearly distinguish deterministic rule output from ML/anomaly-model output; do not represent a recommendation as an executed response.

### 6.9 Policy

```ts
interface Policy {
  id: string;
  name: string;
  description: string;
  category: string;
  enabled: boolean;
  severity: Severity;
  updated_at: string;
  version: number;
  scope: 'all' | 'host' | 'gateway';
  rule_count: number;
}
```

### 6.10 ResponseAction

```ts
interface ResponseAction {
  id: string;
  action: string;
  target: string;
  status: 'completed' | 'pending' | 'failed' | 'awaiting_approval';
  initiated_by: string;
  initiated_at: string;
  completed_at?: string;
  reason: string;
}
```

Example:

```json
{
  "id": "rsp_00014",
  "action": "Request source IP block",
  "target": "edge-gateway-01 / 198.51.100.24",
  "status": "awaiting_approval",
  "initiated_by": "analyst@example.test",
  "initiated_at": "2026-12-23T12:29:00Z",
  "reason": "Analyst requested review after correlated SSH abuse detection."
}
```

The UI must display action status and actor. The backend must record approver, execution result, target, timestamps and audit metadata in the detailed response.

### 6.11 AnalyticsSummary

```ts
interface AnalyticsSummary {
  total_events: number;
  events_change_pct: number;
  critical_alerts: number;
  active_incidents: number;
  protected_devices: number;
  online_devices: number;
  mean_time_to_detect_sec: number;
  blocked_connections: number;
  series: Array<{
    label: string;
    events: number;
    blocked: number;
    alerts: number;
  }>;
  severity_distribution: Array<{
    severity: Severity;
    count: number;
  }>;
}
```

Specify the reporting window in API query params or return it in a future `period` field. Counts should be integers; percentage change can be negative or positive. Define whether `blocked_connections` is gateway-only.

### 6.12 UserProfile

```ts
interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'analyst' | 'viewer';
  organization: string;
}
```

Never return password hashes, MFA secrets, session tokens or internal identity-provider credentials.

### 6.13 AgentReleaseManifest

```ts
type AgentPackageFormat = 'deb' | 'rpm' | 'tar.gz';
type AgentArchitecture = 'x86_64' | 'aarch64';

interface AgentReleaseAsset {
  format: AgentPackageFormat;
  architecture: AgentArchitecture;
  filename: string;
  size_bytes: number | null;
  sha256: string | null; // 64 hex chars
  download_url: string | null; // HTTPS only
  signature_url: string | null; // HTTPS only
  published: boolean;
}

interface AgentReleaseManifest {
  product: 'sentinel-agent';
  version: string;
  channel: 'stable' | 'beta' | 'alpha';
  released_at: string | null;
  minimum_control_plane_version: string;
  assets: AgentReleaseAsset[];
  notes: string;
}
```

Example (metadata only; no fake binary links):

```json
{
  "product": "sentinel-agent",
  "version": "0.1.0-alpha",
  "channel": "alpha",
  "released_at": null,
  "minimum_control_plane_version": "0.1.0",
  "assets": [
    {
      "format": "deb",
      "architecture": "x86_64",
      "filename": "sentinel-agent_0.1.0-alpha_amd64.deb",
      "size_bytes": null,
      "sha256": null,
      "download_url": null,
      "signature_url": null,
      "published": false
    }
  ],
  "notes": "Preview release metadata. Installer package is not published yet."
}
```

Rules:
- One agent product/package supports both Host and Gateway modes; mode is selected at configuration/enrollment time.
- Publish immutable artifacts from a trusted build pipeline.
- Compute SHA-256 from the exact published artifact and sign it with a protected release key.
- Use HTTPS URLs, safe filenames and detached signatures.
- If `published=false`, do not provide a usable download URL or checksum.
- Never put enrollment credentials in release metadata or URLs.

---

## 7. Request DTOs for recommended write endpoints

```ts
interface AlertUpdateRequest {
  status: 'investigating' | 'resolved';
  analyst_note?: string; // max 2000 chars
}

interface IncidentUpdateRequest {
  status: 'open' | 'investigating' | 'contained' | 'resolved';
  analyst_note?: string;
  version: number; // optimistic concurrency
}

interface PolicyCreate {
  name: string; // 2..100 chars
  description: string; // max 1000 chars
  category: string;
  severity: Severity;
  scope: 'all' | 'host' | 'gateway';
  enabled: boolean;
  rule_definition: Record<string, unknown>; // validate against strict backend schema; never execute arbitrary code
}

interface PolicyUpdate extends Partial<PolicyCreate> {
  expected_version: number;
}

interface PolicySimulationRequest {
  rule_id: string;
  event: {
    source_ip?: string;
    destination_ip?: string;
    destination_port?: number;
    event_type?: string;
    attempts?: number;
    device_id?: string;
  };
}

interface PolicySimulationResult {
  matched: boolean;
  rule_id: string;
  explanation: string;
  matched_conditions: string[];
  evaluated_at: string;
  simulation_only: true;
}

interface ResponseActionCreate {
  action_type: string; // backend allowlist only
  target_device_id: string;
  target_value?: string; // e.g. validated IP; no shell command
  related_incident_id?: string;
  reason: string; // required, bounded
  idempotency_key: string;
}

interface WorkspaceSettings {
  workspace_id: string;
  organization_name: string;
  environment: 'development' | 'staging' | 'production';
  timezone: string;
}

interface NotificationPreferences {
  critical_high_alerts: boolean;
  weekly_security_summary: boolean;
  channels: Array<'in_app' | 'email' | 'webhook'>;
}

interface SecurityPreferencesUpdate {
  require_step_up_for_response: boolean;
  session_idle_timeout_minutes: number;
}
```

All write requests must be validated again by FastAPI/Pydantic. UI validation is for usability only.

---

## 8. Authentication and authorization

### Browser session recommendation

Prefer server-managed session cookies:

- `HttpOnly; Secure; SameSite=Lax` (or stricter where compatible).
- CSRF cookie/header pair for state-changing requests; current Axios client is configured for cookie `sentinel_csrf` and header `X-CSRF-Token`.
- Exact allowlisted CORS origins; never combine wildcard origin with credentials.
- Rotate session identifiers after login/privilege changes; revoke on logout.
- Rate-limit login, password reset and sensitive actions.
- Avoid long-lived bearer tokens in browser storage.

Current frontend API service uses `withCredentials: true`, `withXSRFToken: true`, cookie name `sentinel_csrf`, header `X-CSRF-Token`.

### Roles

Initial frontend role values:

- `admin`: workspace and security administration, user management, policy management, approval where authorized.
- `analyst`: triage events/alerts/incidents, create recommendations/response requests within permission policy.
- `viewer`: read-only dashboard access.

Backend authorization must be resource- and tenant-scoped, not only role-name based. Consider permission scopes such as `devices:read`, `alerts:triage`, `incidents:update`, `policies:write`, `response:request`, `response:approve`, `settings:admin`, `audit:read`.

### Suggested auth endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/login` | Authenticate user; set secure session cookie |
| GET | `/auth/me` | Return current user and session metadata |
| POST | `/auth/logout` | Revoke session and clear cookie |
| POST | `/auth/refresh` | Rotate/refresh session if required |
| POST | `/auth/forgot-password` | Generic password reset request response |
| POST | `/auth/reset-password` | Redeem one-time reset token |

Login request:

```json
{ "email": "analyst@example.test", "password": "user-supplied-password" }
```

Login response data:

```json
{
  "user": {
    "id": "usr_1001",
    "name": "Security Analyst",
    "email": "analyst@example.test",
    "role": "analyst",
    "organization": "Example Organization"
  },
  "session": {
    "authenticated": true,
    "expires_at": "2026-12-23T20:30:00Z",
    "csrf_required": true
  }
}
```

The session cookie is set with `Set-Cookie`; do not include its value in JSON.

---

## 9. Real-time API: WebSocket or SSE

Current frontend uses TanStack Query polling. Poll intervals in `src/hooks/useApi.ts`:

| Resource | Current interval |
|---|---:|
| Dashboard summary | 30 sec |
| Devices | 30 sec |
| Agents | 30 sec |
| Events | 15 sec |
| Alerts | 20 sec |
| Incidents | 20 sec |
| Gateway traffic | 15 sec |
| Logs | 15 sec |
| Analytics, recommendations, policies, response actions | on query/refetch; no fixed interval |

When backend real-time transport is ready, add authenticated WebSocket (or SSE) at a documented path such as `/api/v1/ws`. Do not expose an unauthenticated socket.

Suggested message envelope:

```ts
interface RealtimeMessage<T> {
  event_id: string;
  type:
    | 'event.created'
    | 'alert.created'
    | 'alert.updated'
    | 'incident.created'
    | 'incident.updated'
    | 'device.heartbeat'
    | 'agent.health'
    | 'response.action.updated';
  occurred_at: string;
  data: T;
}
```

Example:

```json
{
  "event_id": "msg_01JABC123",
  "type": "alert.created",
  "occurred_at": "2026-12-23T12:30:00Z",
  "data": {
    "id": "alrt_ssh_0007",
    "title": "SSH brute-force pattern",
    "severity": "high",
    "status": "new"
  }
}
```

Frontend requirements:

- Validate every incoming message with Zod before updating query cache.
- Deduplicate by `event_id`.
- Reconnect with bounded exponential backoff and jitter.
- Handle expired sessions and authorization errors.
- Refresh affected TanStack Query keys after messages.
- Do not assume a message is trustworthy just because it came over WebSocket.
- Provide polling fallback if the socket is unavailable.

---

## 10. Agent-to-control-plane API (not browser endpoints)

These endpoints are for the installed SentinelAI Agent, not for React. They require separate device identity and authentication (for example, certificate-bound credentials or a securely provisioned agent credential). Never reuse a human browser session for agent authentication.

Suggested agent API surface for backend/agent teams to agree on:

| Method | Path | Purpose | Response |
|---|---|---|---|
| POST | `/agent/v1/enroll` | Exchange one-time enrollment credential for agent identity | `AgentEnrollmentResponse` |
| POST | `/agent/v1/heartbeat` | Report health, version, buffer and capabilities | `{ accepted: true, server_time }` |
| POST | `/agent/v1/events/batch` | Upload normalized buffered telemetry | `{ accepted_count, rejected_count, next_sequence }` |
| GET | `/agent/v1/config` | Fetch assigned agent configuration | `AgentConfig` |
| GET | `/agent/v1/policies` | Fetch policies applicable to this agent/mode | `AgentPolicyBundle` |
| POST | `/agent/v1/policies/ack` | Acknowledge applied policy version | `{ acknowledged: true }` |
| POST | `/agent/v1/response/result` | Report result of an authorized response task | `{ accepted: true }` |

Enrollment request (one-time credential must be short-lived, single-use and delivered securely):

```json
{
  "enrollment_credential": "<short-lived-secret>",
  "hostname": "ubuntu-web-01",
  "platform": "linux-amd64",
  "agent_version": "0.1.0-alpha",
  "requested_mode": "host",
  "capabilities": ["host_auth", "journald", "process"]
}
```

Enrollment response data (illustrative; exact credential mechanism must be selected by the backend/security design):

```json
{
  "agent_id": "agt_1001",
  "device_id": "dev_ubuntu_01",
  "mode": "host",
  "heartbeat_interval_sec": 30,
  "server_time": "2026-12-23T12:30:00Z",
  "credential_expires_at": "2026-12-30T12:30:00Z"
}
```

Do not expose agent credentials to the dashboard after enrollment. Prefer mutual TLS or short-lived, rotated credentials with revocation support. Agent event ingestion must be idempotent by agent ID + sequence/event ID and support retry/batch acknowledgements.

### Host vs Gateway mode configuration

Both modes are selected in the same installed package. Host mode configures host telemetry collectors. Gateway mode configures network interface/flow visibility and the explicitly approved enforcement integration. Merely setting `mode=gateway` does not make a machine a network gateway or guarantee visibility of forwarded traffic.

The deployment UI currently shows a command template with a control-plane placeholder. In production, backend should provide a verified control-plane URL and a safe enrollment flow. Do not place long-lived enrollment secrets in copied shell commands, static source, query strings or download URLs. If a bootstrap command is required, generate a short-lived, single-use credential server-side and display it only to an authorized user once, with clear expiry and revocation.

---

## 11. Frontend security checklist

### Input and output

- Validate all user input on client and server (Zod + Pydantic).
- Bound all strings, arrays, pagination values, numeric ranges and date windows.
- Normalize and validate IPv4/IPv6 addresses, hostnames, IDs and enums server-side.
- Render untrusted values as text. Do not use `dangerouslySetInnerHTML` for logs, event messages, alert descriptions or analyst notes.
- If rich text is ever required, use a maintained sanitizer with a strict allowlist; never trust API HTML.
- Avoid placing sensitive filters or secrets in URLs.
- Use safe error messages; do not display raw server exceptions.

### Browser/session

- No passwords, API keys, agent credentials, enrollment tokens or access tokens in localStorage/sessionStorage.
- Use Secure, HttpOnly, SameSite cookies and CSRF protections.
- Enforce CSP, HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, clickjacking protection (`frame-ancestors`), and a restrictive Permissions Policy at hosting/server level.
- Restrict CORS to exact trusted dashboard origins.
- Use HTTPS for API, WebSocket and downloads.
- Do not log credentials or sensitive response bodies to console/analytics.

### API and authorization

- Validate response envelopes and resource DTOs at runtime.
- Enforce tenant/workspace scoping for every resource lookup.
- Apply role/permission checks server-side on every endpoint.
- Rate-limit authentication, search, export, simulation and response actions.
- Audit policy changes, approvals, response execution, suppression and account/security changes.
- Use idempotency keys for retried writes and optimistic concurrency/version checks for mutable resources.
- Treat agent-provided telemetry as untrusted input; validate and normalize before detection/storage.

### Cybersecurity-specific UX

- Clearly label demo/simulated data.
- Distinguish `observed`, `alerted`, `blocked`, and `allowed`; do not label a detection as blocked unless enforcement confirms it.
- Distinguish recommendation from action request, approval and completed execution.
- Show evidence, timestamps, confidence and detection source/rule ID where available.
- Never claim full packet inspection if only flow metadata is collected.
- For dangerous actions, require confirmation, permissions and backend approval workflow.

---

## 12. Backend implementation guidance (FastAPI)

Recommended backend layering:

```text
app/
  api/v1/routers/       # HTTP route definitions
  schemas/              # Pydantic request/response models
  services/             # Business logic
  repositories/         # Database access
  security/             # Auth, RBAC, CSRF, agent identity
  middleware/           # Request ID, logging, rate limits
  realtime/             # WebSocket/SSE publisher
```

Implementation expectations:

1. Define Pydantic models from section 6 and keep OpenAPI as the backend source of truth.
2. Add a common response helper/middleware for `data`, `meta`, `error` envelope and request IDs.
3. Add explicit response models to every FastAPI route (`response_model=...`).
4. Use UTC ISO-8601 timestamps.
5. Add database indexes for timestamp, tenant/workspace ID, device/agent ID, severity, status and event identifiers as appropriate.
6. Use cursor pagination for high-volume event/log/flow streams.
7. Apply tenant scoping before returning rows; never fetch by ID and authorize afterward without a scoped query.
8. Keep audit records immutable or tamper-evident for high-risk operations.
9. Generate OpenAPI and share it with the frontend team. Prefer generating TypeScript types from OpenAPI rather than hand-maintaining duplicate DTOs.
10. Add integration tests for success, validation, 401, 403, 404, 409, pagination, cross-tenant access denial and audit side effects.

### Suggested FastAPI response helper shape

```py
from datetime import datetime, timezone
from typing import Any
from pydantic import BaseModel

class ApiMeta(BaseModel):
    request_id: str
    generated_at: datetime
    source: str = "api"
    page: int | None = None
    page_size: int | None = None
    total: int | None = None
    has_more: bool | None = None
    next_cursor: str | None = None

class ApiError(BaseModel):
    code: str
    message: str
    details: dict[str, list[str]] | None = None

class ApiEnvelope(BaseModel):
    data: Any | None
    meta: ApiMeta
    error: ApiError | None = None

# In production, request_id should come from trusted middleware/context.
def success(data: Any, request_id: str, **pagination: Any) -> dict[str, Any]:
    return {
        "data": data,
        "meta": {
            "request_id": request_id,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "source": "api",
            **pagination,
        },
        "error": None,
    }
```

This is a shape example, not a complete production implementation. Use typed response models for each endpoint rather than leaving every route as untyped `Any`.

---

## 13. Frontend integration workflow

1. Backend team implements `/auth/login`, `/auth/me`, `/dashboard/summary`, `/devices`, `/agents`, `/events`, `/alerts`, `/incidents`, `/gateway/traffic`, `/logs`, `/analytics/summary`, `/intelligence/recommendations`, `/policies`, `/response/actions`, `/agents/releases/latest`.
2. Backend shares generated OpenAPI JSON and sample success/error payloads.
3. Frontend team compares OpenAPI with `src/types/api.ts`; update DTOs only through an agreed contract change.
4. Run backend locally with exact CORS and cookie/CSRF configuration.
5. Set `VITE_DEMO_MODE=false` and `VITE_API_BASE_URL` in local `.env`.
6. Test each route in the browser, including empty, loading, error and unauthorized states.
7. Implement recommended write endpoints before enabling UI controls that currently only toast or update local state.
8. Add WebSocket/SSE after stable REST integration; retain polling fallback.
9. Add end-to-end tests for analyst workflow: login -> view dashboard -> inspect event -> triage alert -> investigate incident -> request response -> approve -> verify execution result.
10. Publish real signed agent releases only after packaging, signing, checksum verification and enrollment workflow are ready.

---

## 14. Current limitations / implementation status

The following must be understood by both teams so demo UI is not mistaken for production functionality:

- Demo data is local in `src/data/mock.ts`; demo mode returns a shared envelope with `meta.source="demo"`.
- API mode currently calls GET endpoints listed in section 5.1, plus login and release manifest.
- The frontend does not yet wire alert triage, incident updates/notes, recommendation accept/dismiss, policy CRUD, response approvals/execution, settings persistence, integration management, or report export to backend write endpoints.
- `/register` and `/forgot-password` currently redirect to `/login`.
- `/agents/:id` currently reuses device detail; implement a dedicated agent detail page.
- Device/incident detail pages should fetch the requested resource by ID instead of relying only on list-level demo data.
- Policy simulator is local, illustrative and non-enforcing. Add `/policies/simulate` only when the backend has a safe deterministic simulation service.
- Agent binaries are not published. Release entries intentionally have `published=false`, null URLs and null checksums. Do not enable download buttons until real artifacts are available.
- The deployment command is a configuration template, not proof that the agent CLI currently implements that exact command. Backend and agent developers must finalize the CLI contract together.
- Polling is used for live-feeling demo updates. No production WebSocket transport is currently connected.
- Settings/security toggles in the UI are not a substitute for identity-provider or backend enforcement.

---

## 15. Acceptance checklist before production

### Contract
- [ ] Every endpoint has a Pydantic request/response model and OpenAPI definition.
- [ ] All success and error responses follow the common envelope.
- [ ] Enum values and nullability match the frontend DTOs.
- [ ] Pagination/filtering limits are documented and tested.
- [ ] Timestamps are UTC ISO-8601.

### Security
- [ ] Cookie/session and CSRF flow tested in browser.
- [ ] CORS allowlists exact frontend origins.
- [ ] Every endpoint enforces tenant scope and RBAC.
- [ ] No secrets or raw sensitive logs leak to browser.
- [ ] Response actions require approvals/step-up where policy requires.
- [ ] Agent credentials are separate from human sessions and can be rotated/revoked.
- [ ] Signed release artifacts and checksums verified independently.

### Frontend
- [ ] All routes tested at desktop, tablet and mobile widths.
- [ ] Loading, empty, error, offline and forbidden states implemented.
- [ ] Runtime schema validation covers all API DTOs and real-time messages.
- [ ] No untrusted HTML rendering.
- [ ] No secrets in source, env bundle, URL or browser storage.
- [ ] Demo data visibly labelled.
- [ ] Typecheck, production build and browser E2E tests pass.

### Agent / intelligence pipeline
- [ ] Host mode telemetry source and event schema agreed.
- [ ] Gateway mode visibility and enforcement integration verified on a real gateway.
- [ ] Event ingestion supports batching, retries, idempotency and durable buffering.
- [ ] Detection, correlation and incident lifecycle are backend-owned.
- [ ] Response execution is allowlisted, auditable and approval-governed.

---

## 16. Contract ownership

- **Frontend owner:** route behaviour, DTO consumption, runtime validation, responsive UI, loading/error/empty states, and secure browser integration.
- **Backend owner:** API paths, Pydantic schemas, authentication, authorization, tenant isolation, data correctness, pagination, audit trail, detection/correlation, response governance and real-time publishing.
- **Agent owner:** Host/Gateway collection, local durable buffer, agent identity, heartbeat, event batching, policy sync and execution-result reporting.
- **Joint ownership:** enum values, event schema, enrollment flow, release manifest, version compatibility, error codes and OpenAPI change process.

**Change rule:** do not silently rename fields or change enum values. Update OpenAPI, this guide, `src/types/api.ts`, mock fixtures and integration tests together.
