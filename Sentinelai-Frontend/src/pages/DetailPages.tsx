import {
  ArrowLeft,
  ArrowUpRight,
  Clock3,
  FileSearch,
  Fingerprint,
  Network,
  Server,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Seo } from '../components/common/Seo';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { useDevices, useIncidents } from '../hooks/useApi';
import { dateTime, number, timeAgo } from '../lib/format';
import { incidents as demoIncidents, devices as demoDevices } from '../data/mock';

export function IncidentDetailPage() {
  const { id = '' } = useParams();
  const query = useIncidents();
  const incident = (query.data?.data ?? demoIncidents).find((item) => item.id === id);
  if (!incident)
    return (
      <>
        <PageHeader
          title="Incident not found"
          description="This incident ID is not present in the current demo dataset."
          actions={
            <Link to="/incidents" className="btn btn-secondary btn-sm">
              <ArrowLeft size={14} /> Back to incidents
            </Link>
          }
        />
        <Panel>
          <div className="empty-state">
            <ShieldAlert size={22} />
            <strong>No incident matches {id}</strong>
            <span>Check the incident identifier and try again.</span>
          </div>
        </Panel>
      </>
    );
  return (
    <>
      <Seo title={`${incident.id} — ${incident.title}`} />
      <div className="detail-back">
        <Link to="/incidents">
          <ArrowLeft size={14} /> Incident center
        </Link>
        <span>/</span>
        <span>{incident.id}</span>
      </div>
      <PageHeader
        eyebrow="INVESTIGATION / INCIDENT DETAIL"
        title={incident.title}
        description={incident.summary}
        actions={
          <>
            <Badge tone={incident.severity} dot>
              {incident.severity}
            </Badge>
            <Badge
              tone={
                incident.status === 'contained'
                  ? 'success'
                  : incident.status === 'resolved'
                    ? 'success'
                    : 'warning'
              }
            >
              {incident.status}
            </Badge>
          </>
        }
      />
      <div className="incident-detail-grid">
        <Panel
          className="incident-overview"
          title="Incident overview"
          subtitle="Correlated intelligence context"
        >
          <div className="incident-score-large">
            <div>
              <span>RISK SCORE</span>
              <strong>
                {incident.risk_score}
                <small>/100</small>
              </strong>
            </div>
            <div className="risk-meter">
              <i style={{ width: `${incident.risk_score}%` }} />
            </div>
            <p>
              Risk score reflects the combined severity, confidence and scope of correlated signals.
            </p>
          </div>
          <div className="detail-metrics">
            <div>
              <span>Alert count</span>
              <b>{incident.alert_count}</b>
            </div>
            <div>
              <span>Affected devices</span>
              <b>{incident.affected_devices}</b>
            </div>
            <div>
              <span>Attack stage</span>
              <b>{incident.attack_stage}</b>
            </div>
            <div>
              <span>Source addresses</span>
              <b>{incident.source_ips.length}</b>
            </div>
          </div>
        </Panel>
        <Panel title="Incident context" subtitle="Key attributes">
          <div className="context-list">
            <div>
              <span>Incident ID</span>
              <b className="mono">{incident.id}</b>
            </div>
            <div>
              <span>First observed</span>
              <b>{dateTime(incident.started_at)}</b>
            </div>
            <div>
              <span>Last updated</span>
              <b>{timeAgo(incident.updated_at)}</b>
            </div>
            <div>
              <span>Source IPs</span>
              <b className="mono">{incident.source_ips.join(', ')}</b>
            </div>
          </div>
        </Panel>
      </div>
      <Panel
        title="Investigation timeline"
        subtitle="Chronological evidence correlated by the intelligence server"
      >
        <div className="timeline">
          {incident.timeline.map((item, index) => (
            <div className="timeline-item" key={`${item.timestamp}-${index}`}>
              <div className="timeline-marker">
                <i />
              </div>
              <div className="timeline-content">
                <div className="timeline-meta">
                  <Badge tone={item.severity}>{item.severity}</Badge>
                  <span>{dateTime(item.timestamp)}</span>
                </div>
                <b>{item.label}</b>
                <p>{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Recommended next steps" subtitle="Analyst-led investigation">
        <div className="next-step-grid">
          <div>
            <Fingerprint size={17} />
            <b>Validate source activity</b>
            <p>
              Review related authentication and network events before deciding whether to contain
              the source.
            </p>
          </div>
          <div>
            <FileSearch size={17} />
            <b>Preserve host evidence</b>
            <p>
              Collect relevant authentication records and process context from the affected Linux
              host.
            </p>
          </div>
          <div>
            <ShieldCheck size={17} />
            <b>Approve controlled response</b>
            <p>
              Use the response center for policy-governed actions. Execution remains server-side and
              audited.
            </p>
          </div>
        </div>
        <div className="panel-actions">
          <Link to="/response" className="btn btn-secondary btn-sm">
            Open response center <ArrowUpRight size={14} />
          </Link>
          <Link to="/logs" className="btn btn-secondary btn-sm">
            Review system logs <ArrowUpRight size={14} />
          </Link>
        </div>
      </Panel>
    </>
  );
}

export function DeviceDetailPage() {
  const { id = '' } = useParams();
  const query = useDevices();
  const device = (query.data?.data ?? demoDevices).find((item) => item.id === id);
  if (!device)
    return (
      <>
        <PageHeader
          title="Device not found"
          description="This device ID is not present in the current demo dataset."
          actions={
            <Link to="/devices" className="btn btn-secondary btn-sm">
              <ArrowLeft size={14} /> Back to devices
            </Link>
          }
        />
        <Panel>
          <div className="empty-state">
            <Server size={22} />
            <strong>No device matches {id}</strong>
            <span>Check the device identifier and try again.</span>
          </div>
        </Panel>
      </>
    );
  return (
    <>
      <Seo title={`${device.hostname} — Device details`} />
      <div className="detail-back">
        <Link to="/devices">
          <ArrowLeft size={14} /> Protected devices
        </Link>
        <span>/</span>
        <span>{device.hostname}</span>
      </div>
      <PageHeader
        eyebrow="INFRASTRUCTURE / DEVICE DETAIL"
        title={device.hostname}
        description={`${device.os} · ${device.ip_address} · ${device.mode.toUpperCase()} MODE`}
        actions={
          <Badge tone={device.status} dot>
            {device.status}
          </Badge>
        }
      />
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-icon">
              <Server size={18} />
            </span>
          </div>
          <div className="stat-value">{number(device.events_24h)}</div>
          <div className="stat-label">Events / 24 hours</div>
          <div className="stat-detail">Normalized telemetry from this device</div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-icon stat-amber">
              <ActivityIcon />
            </span>
          </div>
          <div className="stat-value">{device.cpu_percent}%</div>
          <div className="stat-label">CPU utilization</div>
          <div className="stat-detail">Latest reported host health sample</div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-icon stat-green">
              <Network size={18} />
            </span>
          </div>
          <div className="stat-value">{device.memory_percent}%</div>
          <div className="stat-label">Memory utilization</div>
          <div className="stat-detail">Latest reported host health sample</div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-icon">
              <Clock3 size={18} />
            </span>
          </div>
          <div className="stat-value small-value">{timeAgo(device.last_seen)}</div>
          <div className="stat-label">Last heartbeat</div>
          <div className="stat-detail">Agent v{device.agent_version}</div>
        </div>
      </div>
      <div className="detail-grid-two">
        <Panel title="Device configuration" subtitle="Inventory information">
          <div className="context-list">
            <div>
              <span>Device ID</span>
              <b className="mono">{device.id}</b>
            </div>
            <div>
              <span>Hostname</span>
              <b>{device.hostname}</b>
            </div>
            <div>
              <span>IP address</span>
              <b className="mono">{device.ip_address}</b>
            </div>
            <div>
              <span>Operating system</span>
              <b>{device.os}</b>
            </div>
            <div>
              <span>Agent version</span>
              <b>{device.agent_version}</b>
            </div>
            <div>
              <span>Operating mode</span>
              <b>{device.mode.toUpperCase()}</b>
            </div>
            <div>
              <span>Tags</span>
              <b>{device.tags.join(' · ')}</b>
            </div>
          </div>
        </Panel>
        <Panel title="Agent trust boundary" subtitle="Endpoint-side responsibilities">
          <div className="trust-list">
            <div>
              <ShieldCheck size={17} />
              <span>Local log collection and normalization</span>
            </div>
            <div>
              <ShieldCheck size={17} />
              <span>Durable event buffering and retry</span>
            </div>
            <div>
              <ShieldCheck size={17} />
              <span>Authenticated control-plane communication</span>
            </div>
            <div>
              <ShieldCheck size={17} />
              <span>Controlled response command validation</span>
            </div>
          </div>
          <p className="small-muted">
            The browser dashboard does not connect directly to the host or execute endpoint
            commands.
          </p>
        </Panel>
      </div>
    </>
  );
}
function ActivityIcon() {
  return <Clock3 size={18} />;
}
