export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type HealthStatus = 'online' | 'warning' | 'offline' | 'degraded';
export type AgentMode = 'host' | 'gateway';

export interface ApiMeta {
  request_id: string;
  generated_at: string;
  page?: number;
  page_size?: number;
  total?: number;
  has_more?: boolean;
  source: 'demo' | 'api';
}
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}
export interface ApiResponse<T> {
  data: T;
  meta: ApiMeta;
  error: ApiError | null;
}

export interface Device {
  id: string;
  hostname: string;
  ip_address: string;
  os: string;
  mode: AgentMode;
  status: HealthStatus;
  agent_version: string;
  last_seen: string;
  events_24h: number;
  cpu_percent: number;
  memory_percent: number;
  tags: string[];
}
export interface Agent extends Device {
  install_id: string;
  platform: string;
  policy_version: string;
  heartbeat_interval_sec: number;
  capabilities: string[];
  buffer_state: 'healthy' | 'near_capacity' | 'syncing';
}
export interface SecurityEvent {
  id: string;
  timestamp: string;
  severity: Severity;
  event_type: string;
  source_ip: string;
  destination: string;
  device_id: string;
  device_name: string;
  summary: string;
  rule_id: string;
  confidence: number;
  disposition: 'observed' | 'alerted' | 'blocked' | 'allowed';
}
export interface SecurityAlert {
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
export interface Incident {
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
  risk_score: number;
  summary: string;
  timeline: { timestamp: string; label: string; detail: string; severity: Severity }[];
}
export interface TrafficRecord {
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
export interface SystemLog {
  id: string;
  timestamp: string;
  level: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';
  service: string;
  hostname: string;
  message: string;
  source: 'journald' | 'nginx' | 'auth' | 'syslog';
}
export interface Recommendation {
  id: string;
  title: string;
  severity: Severity;
  category: string;
  confidence: number;
  rationale: string;
  suggested_action: string;
  status: 'pending' | 'accepted' | 'dismissed';
  created_at: string;
  related_incident_id?: string;
}
export interface Policy {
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
export interface ResponseAction {
  id: string;
  action: string;
  target: string;
  status: 'completed' | 'pending' | 'failed' | 'awaiting_approval';
  initiated_by: string;
  initiated_at: string;
  completed_at?: string;
  reason: string;
}
export interface AnalyticsSummary {
  total_events: number;
  events_change_pct: number;
  critical_alerts: number;
  active_incidents: number;
  protected_devices: number;
  online_devices: number;
  mean_time_to_detect_sec: number;
  blocked_connections: number;
  series: { label: string; events: number; blocked: number; alerts: number }[];
  severity_distribution: { severity: Severity; count: number }[];
}
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'analyst' | 'viewer';
  organization: string;
}

export type AgentPackageFormat = 'deb' | 'rpm' | 'tar.gz';
export type AgentArchitecture = 'x86_64' | 'aarch64';
export interface AgentReleaseAsset {
  format: AgentPackageFormat;
  architecture: AgentArchitecture;
  filename: string;
  size_bytes: number | null;
  sha256: string | null;
  download_url: string | null;
  signature_url: string | null;
  published: boolean;
}
export interface AgentReleaseManifest {
  product: 'sentinel-agent';
  version: string;
  channel: 'stable' | 'beta' | 'alpha';
  released_at: string | null;
  minimum_control_plane_version: string;
  assets: AgentReleaseAsset[];
  notes: string;
}
