import { useMemo, useState } from 'react';
import {
  Blocks,
  Download,
  Filter,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Seo } from '../components/common/Seo';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { DataTable, type TableColumn } from '../components/ui/DataTable';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { SearchInput } from '../components/ui/SearchInput';
import {
  useAgents,
  useAlerts,
  useEvents,
  useIncidents,
  useLogs,
  usePolicies,
  useRecommendations,
  useResponseActions,
  useTraffic,
  useDevices,
  useAnalytics,
} from '../hooks/useApi';
import { bytes, number, timeAgo } from '../lib/format';
import type { Severity } from '../types/api';

export type ModuleKey =
  | 'monitoring'
  | 'devices'
  | 'agents'
  | 'alerts'
  | 'incidents'
  | 'traffic'
  | 'logs'
  | 'analytics'
  | 'recommendations'
  | 'response'
  | 'policies';

type ViewRow = {
  id: string;
  primary: string;
  secondary: string;
  status: string;
  tone: Severity | 'online' | 'warning' | 'offline' | 'degraded' | 'success' | 'neutral' | 'info';
  meta1: string;
  meta2: string;
  meta3: string;
  timestamp: string;
  search: string;
};
const definitions: Record<
  ModuleKey,
  {
    title: string;
    eyebrow: string;
    description: string;
    singular: string;
    columns: [string, string, string, string, string];
    empty: string;
  }
> = {
  monitoring: {
    title: 'Live monitoring',
    eyebrow: 'DETECTION / EVENT STREAM',
    description: 'Normalized security events arriving from Host and Gateway agents.',
    singular: 'Event',
    columns: ['EVENT', 'SEVERITY', 'DEVICE', 'SOURCE / RULE', 'OBSERVED'],
    empty: 'No security events found',
  },
  devices: {
    title: 'Protected devices',
    eyebrow: 'INFRASTRUCTURE / INVENTORY',
    description: 'Linux systems reporting telemetry into the SentinelAI control plane.',
    singular: 'Device',
    columns: ['DEVICE', 'MODE', 'HEALTH', 'AGENT VERSION', 'LAST SEEN'],
    empty: 'No devices found',
  },
  agents: {
    title: 'Agent management',
    eyebrow: 'INFRASTRUCTURE / AGENTS',
    description: 'Manage installed SentinelAI agent instances, capabilities and buffer health.',
    singular: 'Agent',
    columns: ['AGENT', 'MODE', 'HEALTH', 'BUFFER / POLICY', 'LAST HEARTBEAT'],
    empty: 'No agents found',
  },
  alerts: {
    title: 'Security alerts',
    eyebrow: 'DETECTION / TRIAGE',
    description: 'Rule and anomaly signals requiring analyst review and disposition.',
    singular: 'Alert',
    columns: ['ALERT', 'SEVERITY', 'STATUS', 'DEVICE / SOURCE', 'LAST SEEN'],
    empty: 'No alerts found',
  },
  incidents: {
    title: 'Incident center',
    eyebrow: 'INVESTIGATION / CORRELATION',
    description:
      'Related alerts grouped into incident timelines with affected assets and risk context.',
    singular: 'Incident',
    columns: ['INCIDENT', 'SEVERITY', 'STATUS', 'ATTACK STAGE', 'UPDATED'],
    empty: 'No incidents found',
  },
  traffic: {
    title: 'Network traffic',
    eyebrow: 'GATEWAY / FLOW INSPECTION',
    description: 'Observed network flows and policy verdicts from Gateway-mode agents.',
    singular: 'Flow',
    columns: ['SOURCE', 'DESTINATION', 'PROTOCOL', 'VERDICT', 'TIME'],
    empty: 'No traffic records found',
  },
  logs: {
    title: 'System logs',
    eyebrow: 'TELEMETRY / RAW CONTEXT',
    description:
      'Parsed log records normalized from journald, authentication, Nginx and syslog sources.',
    singular: 'Log',
    columns: ['MESSAGE', 'LEVEL', 'SERVICE', 'HOST / SOURCE', 'TIMESTAMP'],
    empty: 'No system logs found',
  },
  analytics: {
    title: 'Security analytics',
    eyebrow: 'INTELLIGENCE / TRENDS',
    description:
      'Historical activity, threat distribution and detection performance across your environment.',
    singular: 'Metric',
    columns: ['METRIC', 'VALUE', 'PERIOD', 'CHANGE', 'SIGNAL'],
    empty: 'No analytics data found',
  },
  recommendations: {
    title: 'AI recommendations',
    eyebrow: 'INTELLIGENCE / GUIDANCE',
    description:
      'Explainable, evidence-linked recommendations generated from correlated security context.',
    singular: 'Recommendation',
    columns: ['RECOMMENDATION', 'PRIORITY', 'CATEGORY', 'CONFIDENCE', 'CREATED'],
    empty: 'No recommendations found',
  },
  response: {
    title: 'Response center',
    eyebrow: 'CONTROL / RESPONSE ACTIONS',
    description: 'Track governed response actions initiated by policy, automation or an analyst.',
    singular: 'Action',
    columns: ['ACTION', 'TARGET', 'STATUS', 'INITIATED BY', 'CREATED'],
    empty: 'No response actions found',
  },
  policies: {
    title: 'Security policies',
    eyebrow: 'CONTROL / DETECTION RULES',
    description: 'Review detection and enforcement policy versions, scope and enabled state.',
    singular: 'Policy',
    columns: ['POLICY', 'CATEGORY', 'SEVERITY', 'SCOPE / RULES', 'UPDATED'],
    empty: 'No policies found',
  },
};

export function ResourcePage({ module }: { module: ModuleKey }) {
  const nav = useNavigate();
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('all');
  const qDevices = useDevices(module === 'devices');
  const qAgents = useAgents(module === 'agents');
  const qEvents = useEvents(module === 'monitoring');
  const qAlerts = useAlerts(module === 'alerts');
  const qIncidents = useIncidents(module === 'incidents');
  const qTraffic = useTraffic(module === 'traffic');
  const qLogs = useLogs(module === 'logs');
  const qAnalytics = useAnalytics(module === 'analytics');
  const qRecs = useRecommendations(module === 'recommendations');
  const qResponse = useResponseActions(module === 'response');
  const qPolicies = usePolicies(module === 'policies');
  const sources: Record<ModuleKey, ViewRow[]> = {
    monitoring: (qEvents.data?.data ?? []).map((r) => ({
      id: r.id,
      primary: r.event_type,
      secondary: r.summary,
      status: r.severity,
      tone: r.severity,
      meta1: r.device_name,
      meta2: `${r.source_ip} · ${r.rule_id}`,
      meta3: r.disposition,
      timestamp: timeAgo(r.timestamp),
      search: `${r.event_type} ${r.summary} ${r.source_ip} ${r.device_name} ${r.rule_id}`,
    })),
    devices: (qDevices.data?.data ?? []).map((r) => ({
      id: r.id,
      primary: r.hostname,
      secondary: `${r.os} · ${r.ip_address}`,
      status: r.status,
      tone: r.status,
      meta1: r.mode.toUpperCase(),
      meta2: `v${r.agent_version}`,
      meta3: `${r.events_24h.toLocaleString()} events / 24h`,
      timestamp: timeAgo(r.last_seen),
      search: `${r.hostname} ${r.ip_address} ${r.mode} ${r.os}`,
    })),
    agents: (qAgents.data?.data ?? []).map((r) => ({
      id: r.id,
      primary: r.hostname,
      secondary: `${r.install_id} · ${r.platform}`,
      status: r.status,
      tone: r.status,
      meta1: r.mode.toUpperCase(),
      meta2: `${r.buffer_state.replace('_', ' ')} · ${r.policy_version}`,
      meta3: `${r.capabilities.length} capabilities`,
      timestamp: timeAgo(r.last_seen),
      search: `${r.hostname} ${r.install_id} ${r.mode} ${r.buffer_state}`,
    })),
    alerts: (qAlerts.data?.data ?? []).map((r) => ({
      id: r.id,
      primary: r.title,
      secondary: r.description,
      status: r.severity,
      tone: r.severity,
      meta1: r.status.replace('_', ' '),
      meta2: `${r.device_name} · ${r.source_ip}`,
      meta3: `${r.event_count} events · ${r.confidence}% confidence`,
      timestamp: timeAgo(r.last_seen),
      search: `${r.title} ${r.device_name} ${r.source_ip} ${r.status}`,
    })),
    incidents: (qIncidents.data?.data ?? []).map((r) => ({
      id: r.id,
      primary: r.title,
      secondary: r.summary,
      status: r.severity,
      tone: r.severity,
      meta1: r.status,
      meta2: `${r.attack_stage} · ${r.affected_devices} device(s)`,
      meta3: `Risk score ${r.risk_score} · ${r.alert_count} alerts`,
      timestamp: timeAgo(r.updated_at),
      search: `${r.id} ${r.title} ${r.attack_stage} ${r.status}`,
    })),
    traffic: (qTraffic.data?.data ?? []).map((r) => ({
      id: r.id,
      primary: r.source_ip,
      secondary: `${r.direction.toUpperCase()} · ${r.country}`,
      status: r.verdict,
      tone: r.verdict === 'blocked' ? 'high' : r.verdict === 'flagged' ? 'warning' : 'success',
      meta1: `${r.destination_ip}:${r.destination_port}`,
      meta2: `${r.protocol} · ${r.device_name}`,
      meta3: bytes(r.bytes),
      timestamp: timeAgo(r.timestamp),
      search: `${r.source_ip} ${r.destination_ip} ${r.device_name} ${r.verdict}`,
    })),
    logs: (qLogs.data?.data ?? []).map((r) => ({
      id: r.id,
      primary: r.message,
      secondary: r.hostname,
      status: r.level,
      tone: r.level === 'ERROR' ? 'critical' : r.level === 'WARN' ? 'warning' : 'info',
      meta1: r.service,
      meta2: `${r.source.toUpperCase()} · ${r.hostname}`,
      meta3: r.id,
      timestamp: timeAgo(r.timestamp),
      search: `${r.message} ${r.hostname} ${r.service} ${r.level}`,
    })),
    analytics: (() => {
      const d = qAnalytics.data?.data;
      return d
        ? [
            {
              id: 'metric-events',
              primary: 'Events processed',
              secondary: 'Normalized events ingested in the reporting window',
              status: '+12.8%',
              tone: 'success',
              meta1: number(d.total_events),
              meta2: 'Last 24 hours',
              meta3: 'Telemetry throughput',
              timestamp: 'Live',
              search: 'events processed',
            },
            {
              id: 'metric-alerts',
              primary: 'Critical alerts',
              secondary: 'Open critical detections requiring analyst attention',
              status: String(d.critical_alerts),
              tone: 'critical',
              meta1: String(d.critical_alerts),
              meta2: 'Current',
              meta3: 'Severity distribution',
              timestamp: 'Live',
              search: 'critical alerts',
            },
            {
              id: 'metric-mttd',
              primary: 'Mean time to detect',
              secondary: 'Average detection latency from event observation',
              status: `${d.mean_time_to_detect_sec}s`,
              tone: 'info',
              meta1: `${d.mean_time_to_detect_sec} sec`,
              meta2: 'Last 24 hours',
              meta3: 'Detection performance',
              timestamp: 'Live',
              search: 'mean time to detect',
            },
            {
              id: 'metric-blocks',
              primary: 'Blocked connections',
              secondary: 'Connections denied by gateway policy',
              status: number(d.blocked_connections),
              tone: 'warning',
              meta1: number(d.blocked_connections),
              meta2: 'Last 24 hours',
              meta3: 'Gateway enforcement',
              timestamp: 'Live',
              search: 'blocked connections',
            },
          ]
        : [];
    })(),
    recommendations: (qRecs.data?.data ?? []).map((r) => ({
      id: r.id,
      primary: r.title,
      secondary: r.rationale,
      status: r.severity,
      tone: r.severity,
      meta1: r.category,
      meta2: `${r.confidence}% confidence`,
      meta3: r.status,
      timestamp: timeAgo(r.created_at),
      search: `${r.title} ${r.category} ${r.rationale}`,
    })),
    response: (qResponse.data?.data ?? []).map((r) => ({
      id: r.id,
      primary: r.action,
      secondary: r.reason,
      status: r.status,
      tone: r.status === 'completed' ? 'success' : r.status === 'failed' ? 'critical' : 'warning',
      meta1: r.target,
      meta2: r.initiated_by,
      meta3: r.id,
      timestamp: timeAgo(r.initiated_at),
      search: `${r.action} ${r.target} ${r.status}`,
    })),
    policies: (qPolicies.data?.data ?? []).map((r) => ({
      id: r.id,
      primary: r.name,
      secondary: r.description,
      status: r.severity,
      tone: r.severity,
      meta1: r.category,
      meta2: `${r.scope.toUpperCase()} · ${r.rule_count} rules`,
      meta3: r.enabled ? 'Enabled' : 'Disabled',
      timestamp: timeAgo(r.updated_at),
      search: `${r.name} ${r.description} ${r.category} ${r.scope}`,
    })),
  };
  const rows = sources[module] ?? [];
  const definition = definitions[module];
  const filtered = useMemo(
    () =>
      rows.filter(
        (r) =>
          `${r.primary} ${r.secondary} ${r.meta1} ${r.meta2} ${r.meta3} ${r.search}`
            .toLowerCase()
            .includes(search.toLowerCase()) &&
          (severity === 'all' || r.tone === severity || r.status === severity),
      ),
    [rows, search, severity],
  );
  const columns: TableColumn<ViewRow>[] = [
    {
      key: 'primary',
      label: definition.columns[0],
      render: (r) => (
        <div className="table-primary">
          <b>{r.primary}</b>
          <small>{r.secondary}</small>
        </div>
      ),
    },
    {
      key: 'status',
      label: definition.columns[1],
      render: (r) => (
        <Badge tone={r.tone} dot>
          {r.status}
        </Badge>
      ),
    },
    {
      key: 'meta1',
      label: definition.columns[2],
      render: (r) => <span className="table-secondary">{r.meta1}</span>,
    },
    {
      key: 'meta2',
      label: definition.columns[3],
      render: (r) => <span className="table-secondary">{r.meta2}</span>,
    },
    {
      key: 'time',
      label: definition.columns[4],
      render: (r) => (
        <div className="table-primary">
          <b>{r.timestamp}</b>
          <small>{r.meta3}</small>
        </div>
      ),
    },
  ];
  const actions =
    module === 'devices' || module === 'agents' ? (
      <Button
        variant="primary"
        size="sm"
        icon={<Plus size={14} />}
        onClick={() => nav('/agents/deploy')}
      >
        Deploy agent
      </Button>
    ) : module === 'policies' ? (
      <Button
        size="sm"
        icon={<SlidersHorizontal size={14} />}
        onClick={() => nav('/policies/simulator')}
      >
        Policy simulator
      </Button>
    ) : module === 'analytics' ? (
      <Button
        size="sm"
        icon={<Download size={14} />}
        onClick={() => toast.success('Demo report prepared. Export is disabled in demo mode.')}
      >
        Export report
      </Button>
    ) : module === 'incidents' ? (
      <Button
        size="sm"
        icon={<Blocks size={14} />}
        onClick={() =>
          toast.message('Incidents are automatically correlated by the intelligence server.')
        }
      >
        Correlation info
      </Button>
    ) : null;
  const loading = [
    qDevices,
    qAgents,
    qEvents,
    qAlerts,
    qIncidents,
    qTraffic,
    qLogs,
    qAnalytics,
    qRecs,
    qResponse,
    qPolicies,
  ].some((q) => q.isLoading);
  const isLive = module === 'monitoring' || module === 'traffic' || module === 'logs';
  const activeFilters = search.trim().length > 0 || severity !== 'all';

  function resetFilters() {
    setSearch('');
    setSeverity('all');
  }

  return (
    <>
      <Seo title={definition.title} />
      <PageHeader
        eyebrow={definition.eyebrow}
        title={definition.title}
        description={definition.description}
        actions={
          <>
            <>{actions}</>
            <span className="demo-pill">{isLive ? 'LIVE DEMO' : 'DEMO DATA'}</span>
          </>
        }
      />
      <div className="resource-page">
        <div className="resource-summary" aria-label="Resource summary">
          <div className="resource-summary-primary">
            <span className="resource-summary-icon">
              <Blocks size={15} />
            </span>
            <div>
              <small>ACTIVE VIEW</small>
              <strong>{definition.singular}</strong>
            </div>
          </div>
          <div>
            <small>AVAILABLE</small>
            <strong>{rows.length}</strong>
            <span>records</span>
          </div>
          <div>
            <small>VISIBLE</small>
            <strong>{filtered.length}</strong>
            <span>{activeFilters ? 'matched' : 'all records'}</span>
          </div>
          <div>
            <small>SOURCE</small>
            <strong className="resource-source">
              <i className="pulse-dot" />
              {isLive ? 'Streaming' : 'Snapshot'}
            </strong>
            <span>{isLive ? 'auto-refresh' : 'demo dataset'}</span>
          </div>
        </div>
        <Panel className="resource-panel">
          <div className="resource-toolbar">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={`Search ${definition.singular.toLowerCase()}s...`}
            />
            <label className="filter-select">
              <Filter size={14} />
              <select
                aria-label="Filter by severity or status"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
              >
                <option value="all">All levels</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
                <option value="warning">Warning</option>
                <option value="success">Success</option>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
              </select>
            </label>
            {activeFilters && (
              <button type="button" className="resource-reset" onClick={resetFilters}>
                <RotateCcw size={13} />
                Reset
              </button>
            )}
            <span className="result-count">
              {filtered.length} OF {rows.length}
            </span>
          </div>
          {loading && rows.length === 0 ? (
            <div className="loading-state" role="status">
              <span className="loader-line" />
              <strong>Loading sample telemetry</strong>
              <span>The latest records will appear here shortly.</span>
            </div>
          ) : (
            <DataTable
              rows={filtered}
              columns={columns}
              onRowClick={(row) => {
                if (module === 'incidents') nav(`/incidents/${row.id}`);
                else if (module === 'devices' || module === 'agents') nav(`/devices/${row.id}`);
                else if (module === 'alerts')
                  toast.message(`Alert ${row.id} selected`, {
                    description:
                      'Alert details and response workflow are available through the incident correlation view.',
                  });
                else
                  toast.message(`${row.primary} selected`, {
                    description: 'Detailed actions are available when the API is connected.',
                  });
              }}
              emptyTitle={definition.empty}
            />
          )}
          <div className="table-bottom">
            <span>
              Showing {filtered.length} of {rows.length} records
            </span>
            <span>
              <span className={isLive ? 'pulse-dot' : 'snapshot-dot'} />
              {isLive ? 'Auto-refresh enabled' : 'Demo snapshot'}
            </span>
          </div>
        </Panel>
      </div>
      {module === 'recommendations' && (
        <Panel
          title="How recommendations are generated"
          subtitle="Explainability and human oversight"
        >
          <div className="info-strip">
            <Sparkles size={17} />
            <p>
              Recommendations are linked to detection evidence and display confidence, rationale and
              a suggested action. In production, recommendations are advisory; no action is executed
              without the configured response policy and approval flow.
            </p>
          </div>
        </Panel>
      )}
      {module === 'response' && (
        <Panel
          title="Response safety boundary"
          subtitle="Actions are governed by the control plane"
        >
          <div className="info-strip amber-info">
            <ShieldCheck size={17} />
            <p>
              Demo actions are simulated. Production response execution must be authorized
              server-side, validated against policy and audited. The frontend never runs shell
              commands or directly controls protected hosts.
            </p>
          </div>
        </Panel>
      )}
    </>
  );
}
