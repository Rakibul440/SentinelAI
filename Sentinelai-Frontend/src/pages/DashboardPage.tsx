import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Ban,
  CircleAlert,
  Clock3,
  Server,
  ShieldAlert,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/common/Seo';
import { Badge } from '../components/ui/Badge';
import { DataTable } from '../components/ui/DataTable';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { StatCard } from '../components/ui/StatCard';
import { useDashboard, useDevices, useEvents, useIncidents } from '../hooks/useApi';
import { number, timeAgo } from '../lib/format';

function ActivityChart({
  series,
}: {
  series: { label: string; events: number; blocked: number; alerts: number }[];
}) {
  const max = Math.max(...series.map((item) => item.events), 1);
  return (
    <div className="chart-wrap">
      <div className="chart-legend">
        <span>
          <i className="legend-silver" /> Events
        </span>
        <span>
          <i className="legend-amber" /> Blocked
        </span>
        <span>
          <i className="legend-line" /> Alerts
        </span>
      </div>
      <div className="bar-chart">
        {series.map((item, index) => (
          <div className="bar-column" key={item.label}>
            <div className="bar-pair">
              <div
                className="bar-event"
                style={{ height: `${Math.max(8, (item.events / max) * 100)}%` }}
                title={`${item.events} events`}
              />
              <div
                className="bar-blocked"
                style={{ height: `${Math.max(4, (item.blocked / max) * 100)}%` }}
                title={`${item.blocked} blocked`}
              />
            </div>
            <span>{index % 2 === 0 ? item.label : ''}</span>
          </div>
        ))}
      </div>
      <div className="chart-foot">
        <span>LAST 24 HOURS</span>
        <span>UPDATED JUST NOW</span>
      </div>
    </div>
  );
}
export function DashboardPage() {
  const dashboard = useDashboard();
  const devices = useDevices();
  const events = useEvents();
  const incidents = useIncidents();
  const stats = dashboard.data?.data;
  const deviceRows = devices.data?.data ?? [];
  const eventRows = events.data?.data ?? [];
  const incidentRows = incidents.data?.data ?? [];
  return (
    <>
      <Seo title="Security Overview" />
      <PageHeader
        eyebrow="SECURITY OPERATIONS / OVERVIEW"
        title="Security overview"
        description="A live operational picture of your protected Linux environment."
        actions={
          <>
            <Badge tone="success" dot>
              CONTROL PLANE HEALTHY
            </Badge>
            <span className="demo-pill">DEMO DATA</span>
          </>
        }
      />
      <div className="stats-grid">
        <StatCard
          label="Events processed"
          value={number(stats?.total_events ?? 0)}
          detail="Across host + gateway telemetry"
          trend={stats?.events_change_pct}
          icon={<Activity size={18} />}
        />
        <StatCard
          label="Critical alerts"
          value={String(stats?.critical_alerts ?? 0)}
          detail="Require analyst attention"
          icon={<ShieldAlert size={18} />}
          tone="amber"
        />
        <StatCard
          label="Active incidents"
          value={String(stats?.active_incidents ?? 0)}
          detail="Correlated investigations"
          icon={<CircleAlert size={18} />}
          tone="red"
        />
        <StatCard
          label="Protected devices"
          value={`${stats?.online_devices ?? 0}/${stats?.protected_devices ?? 0}`}
          detail="Agents reporting healthy state"
          icon={<Server size={18} />}
          tone="green"
        />
      </div>
      <div className="dashboard-grid-main">
        <Panel
          title="Event activity"
          subtitle="Security telemetry received over the last 24 hours"
          className="activity-panel"
        >
          <ActivityChart series={stats?.series ?? []} />
        </Panel>
        <Panel
          title="Threat severity"
          subtitle="Distribution of observed signals"
          action={
            <Link to="/analytics" className="panel-link">
              View analytics <ArrowRight size={13} />
            </Link>
          }
        >
          <div className="severity-breakdown">
            {(stats?.severity_distribution ?? []).map((item) => (
              <div className="severity-row" key={item.severity}>
                <div>
                  <Badge tone={item.severity}>{item.severity}</Badge>
                  <span>{number(item.count)}</span>
                </div>
                <div className="severity-track">
                  <i
                    className={`severity-fill severity-fill-${item.severity}`}
                    style={{
                      width: `${Math.min(100, (item.count / Math.max(...(stats?.severity_distribution ?? [{ count: 1 }]).map((x) => x.count))) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <div className="dashboard-grid-bottom">
        <Panel
          title="Recent security events"
          subtitle="Latest normalized events from the intelligence pipeline"
          action={
            <Link to="/monitoring" className="panel-link">
              Open event stream <ArrowRight size={13} />
            </Link>
          }
        >
          <DataTable
            rows={eventRows.slice(0, 5)}
            columns={[
              {
                key: 'severity',
                label: 'SEVERITY',
                render: (r) => (
                  <Badge tone={r.severity} dot>
                    {r.severity}
                  </Badge>
                ),
              },
              {
                key: 'event',
                label: 'EVENT',
                render: (r) => (
                  <div className="table-primary">
                    <b>{r.event_type}</b>
                    <small>{r.summary}</small>
                  </div>
                ),
              },
              {
                key: 'device',
                label: 'DEVICE',
                render: (r) => <span className="mono muted">{r.device_name}</span>,
              },
              {
                key: 'time',
                label: 'TIME',
                render: (r) => <span className="muted">{timeAgo(r.timestamp)}</span>,
              },
            ]}
          />
        </Panel>
        <Panel
          title="Protected infrastructure"
          subtitle="Agent health at a glance"
          action={
            <Link to="/devices" className="panel-link">
              All devices <ArrowRight size={13} />
            </Link>
          }
        >
          <div className="device-list">
            {deviceRows.slice(0, 4).map((device) => (
              <div className="device-row" key={device.id}>
                <span className="device-icon">
                  <Server size={15} />
                </span>
                <div className="device-main">
                  <b>{device.hostname}</b>
                  <small>
                    {device.ip_address} · {device.mode.toUpperCase()} MODE
                  </small>
                </div>
                <Badge tone={device.status} dot>
                  {device.status}
                </Badge>
              </div>
            ))}
          </div>
          <div className="mini-health">
            <div>
              <span>Mean time to detect</span>
              <b>
                <Clock3 size={13} /> {stats?.mean_time_to_detect_sec ?? 0}s
              </b>
            </div>
            <div>
              <span>Blocked connections</span>
              <b>
                <Ban size={13} /> {number(stats?.blocked_connections ?? 0)}
              </b>
            </div>
          </div>
        </Panel>
      </div>
      <Panel
        title="Active incident queue"
        subtitle="Correlated investigations requiring attention"
        action={
          <Link to="/incidents" className="panel-link">
            Incident center <ArrowRight size={13} />
          </Link>
        }
      >
        <div className="incident-queue">
          {incidentRows.slice(0, 3).map((incident) => (
            <Link className="incident-queue-row" to={`/incidents/${incident.id}`} key={incident.id}>
              <span className="incident-score">{incident.risk_score}</span>
              <div className="incident-queue-copy">
                <b>{incident.title}</b>
                <small>
                  {incident.id} · {incident.affected_devices} affected device ·{' '}
                  {timeAgo(incident.updated_at)}
                </small>
              </div>
              <Badge tone={incident.severity}>{incident.severity}</Badge>
              <ArrowUpRight size={15} />
            </Link>
          ))}
        </div>
      </Panel>
    </>
  );
}
