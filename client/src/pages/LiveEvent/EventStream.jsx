import { useEffect, useRef, useState } from "react";
import {
  Shield, Wifi, Globe, Cpu, FileText, ShieldAlert,
  Network, Settings, MoreHorizontal, Eye, Link2,
  AlertTriangle, FolderOpen, Plus
} from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Event Stream
// Component 4 of the Live Events page.
// Simulates a live-scrolling event feed. New rows flash cyan on entry.
// Paused when paused=true — events buffer but don't render.
// All 8 event types, all 5 detection statuses, 9 table columns.
// ---------------------------------------------------------------------------

// ── Event type config ──────────────────────────────────────────────────────
const EVENT_TYPE_CONFIG = {
  Authentication:      { icon: Shield,      color: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/20" },
  SSH:                 { icon: Wifi,        color: "text-cyan-400",   bg: "bg-cyan-500/10",   border: "border-cyan-500/20" },
  "Web Request":       { icon: Globe,       color: "text-slate-400",  bg: "bg-slate-700/30",  border: "border-slate-700" },
  "Process Activity":  { icon: Cpu,         color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" },
  "File Activity":     { icon: FileText,    color: "text-amber-400",  bg: "bg-amber-400/10",  border: "border-amber-400/20" },
  "Privilege Escalation": { icon: ShieldAlert, color: "text-red-400", bg: "bg-red-500/10",    border: "border-red-500/20" },
  "Network Activity":  { icon: Network,     color: "text-emerald-400",bg: "bg-emerald-500/10",border: "border-emerald-500/20" },
  "System Activity":   { icon: Settings,    color: "text-slate-400",  bg: "bg-slate-700/30",  border: "border-slate-700" },
};

// ── Detection status config ────────────────────────────────────────────────
const STATUS_CONFIG = {
  Normal:              { text: "text-slate-500",   badge: "border-slate-700 bg-slate-800/40 text-slate-500" },
  Suspicious:          { text: "text-amber-400",   badge: "border-amber-400/30 bg-amber-400/10 text-amber-400" },
  Detected:            { text: "text-orange-400",  badge: "border-orange-400/30 bg-orange-400/10 text-orange-400" },
  Correlated:          { text: "text-red-400",     badge: "border-red-500/30 bg-red-500/10 text-red-400" },
  "Part of Attack Chain": { text: "text-red-400",  badge: "border-red-500/40 bg-red-500/15 text-red-400" },
};

const SEVERITY_STYLES = {
  Critical:     "border-red-500/40 bg-red-500/10 text-red-400",
  High:         "border-orange-400/40 bg-orange-400/10 text-orange-400",
  Medium:       "border-amber-400/40 bg-amber-400/10 text-amber-400",
  Low:          "border-blue-400/40 bg-blue-400/10 text-blue-400",
  Informational:"border-slate-700 bg-slate-800/40 text-slate-500",
};

function EventTypePill({ type }) {
  const cfg = EVENT_TYPE_CONFIG[type] || EVENT_TYPE_CONFIG["System Activity"];
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-xs font-medium ${cfg.bg} ${cfg.border} ${cfg.color}`}>
      <Icon className="h-3 w-3 shrink-0" />
      {type}
    </span>
  );
}

function SeverityBadge({ severity }) {
  return (
    <span className={`inline-flex items-center border px-2 py-0.5 text-xs font-medium ${SEVERITY_STYLES[severity] || SEVERITY_STYLES.Informational}`}>
      {severity}
    </span>
  );
}

function DetectionStatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Normal;
  return (
    <span className={`inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-medium ${cfg.badge}`}>
      {status === "Part of Attack Chain" && <Link2 className="h-2.5 w-2.5 shrink-0" />}
      {status}
    </span>
  );
}

function EventActionMenu({ event, onAction }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    function h(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen(o => !o)}
        className="flex h-7 w-7 items-center justify-center border border-slate-800 bg-slate-900 text-slate-500 transition-colors hover:border-slate-700 hover:text-slate-300">
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-1 w-44 border border-slate-800 bg-slate-900 py-1 shadow-xl shadow-black/40"
          style={{ animation: "fadeSlideIn 0.15s ease-out" }}>
          <style>{`@keyframes fadeSlideIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}`}</style>
          {[
            { key: "view", icon: Eye, label: "View Event" },
            { key: "related", icon: Link2, label: "View Related Events" },
            { key: "alert", icon: AlertTriangle, label: "View Alert" },
            { key: "incident", icon: FolderOpen, label: "View Incident" },
            { key: "investigate", icon: Plus, label: "Add to Investigation" },
          ].map(a => (
            <button key={a.key} type="button"
              onClick={() => { onAction?.(a.key, event); setOpen(false); }}
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-slate-300 transition-colors hover:bg-slate-800/50 hover:text-slate-100">
              <a.icon className="h-3.5 w-3.5 text-slate-500" />
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Mock event generator ───────────────────────────────────────────────────
const TYPES = Object.keys(EVENT_TYPE_CONFIG);
const SEVS = ["Critical","High","Medium","Low","Informational"];
const STATUSES = ["Normal","Normal","Normal","Suspicious","Detected","Correlated","Part of Attack Chain"];
const AGENTS = ["AGT-001","AGT-002","AGT-003","AGT-004"];
const HOSTS = ["web-01.internal","web-03.internal","db-01.internal","app-02.internal"];
const IPS = ["203.0.113.4","198.51.100.7","10.0.1.11","10.0.4.22","192.0.2.55"];
const USERS = ["root","nginx","admin","deploy","postgres","—"];
const ACTIONS = ["LOGIN_SUCCESS","LOGIN_FAILED","FILE_READ","PROCESS_EXEC","CONN_OPEN","SUDO","GET /api/health","PORT_SCAN"];

let _id = 1000;
function makeEvent() {
  const type = TYPES[Math.floor(Math.random() * TYPES.length)];
  const sev = type === "Privilege Escalation" ? "Critical"
    : SEVS[Math.floor(Math.random() * SEVS.length)];
  const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
  return {
    id: `EVT-${++_id}`,
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
    type,
    severity: sev,
    agent: AGENTS[Math.floor(Math.random() * AGENTS.length)],
    host: HOSTS[Math.floor(Math.random() * HOSTS.length)],
    sourceIp: IPS[Math.floor(Math.random() * IPS.length)],
    user: USERS[Math.floor(Math.random() * USERS.length)],
    action: ACTIONS[Math.floor(Math.random() * ACTIONS.length)],
    detectionStatus: status,
    _new: true,
  };
}

function generateSeed(n = 18) {
  return Array.from({ length: n }, () => ({ ...makeEvent(), _new: false })).reverse();
}

// ── Component ──────────────────────────────────────────────────────────────
export default function EventStream({
  paused = false,
  filters = {},
  onViewEvent,
  onAction,
  maxRows = 120,
}) {
  const [events, setEvents] = useState(generateSeed);
  const [newIds, setNewIds] = useState(new Set());
  const buffer = useRef([]);
  const tbodyRef = useRef(null);

  // Simulate live stream
  useEffect(() => {
    const id = setInterval(() => {
      const ev = makeEvent();
      if (paused) { buffer.current.push(ev); return; }
      setEvents(prev => [ev, ...prev].slice(0, maxRows));
      setNewIds(ids => { const s = new Set(ids); s.add(ev.id); return s; });
      setTimeout(() => setNewIds(ids => { const s = new Set(ids); s.delete(ev.id); return s; }), 900);
    }, 1100);
    return () => clearInterval(id);
  }, [paused, maxRows]);

  // Flush buffer on resume
  useEffect(() => {
    if (!paused && buffer.current.length > 0) {
      const flushed = [...buffer.current].reverse();
      buffer.current = [];
      setEvents(prev => [...flushed, ...prev].slice(0, maxRows));
      const ids = new Set(flushed.map(e => e.id));
      setNewIds(ids);
      setTimeout(() => setNewIds(new Set()), 900);
    }
  }, [paused, maxRows]);

  // Apply filters
  const visible = events.filter(ev => {
    if (filters.search && ![ev.type, ev.host, ev.sourceIp, ev.user, ev.action, ev.id]
      .join(" ").toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.host && !ev.host.includes(filters.host)) return false;
    if (filters.agent && !ev.agent.includes(filters.agent)) return false;
    if (filters.eventType && filters.eventType !== "All Types" && ev.type !== filters.eventType) return false;
    if (filters.severity && filters.severity !== "All Severities" && ev.severity !== filters.severity) return false;
    if (filters.sourceIp && !ev.sourceIp.includes(filters.sourceIp)) return false;
    if (filters.user && !ev.user.toLowerCase().includes(filters.user.toLowerCase())) return false;
    if (filters.detectionStatus && filters.detectionStatus !== "All Statuses" && ev.detectionStatus !== filters.detectionStatus) return false;
    return true;
  });

  return (
    <section className="border border-slate-800 bg-slate-900">
      <style>{`
        @keyframes rowFlash {
          0%  { background-color: rgba(34,211,238,0.12); }
          100%{ background-color: transparent; }
        }
        .sentinel-row-new { animation: rowFlash 0.9s ease-out forwards; }
        @media (prefers-reduced-motion: reduce) { .sentinel-row-new { animation: none; } }
      `}</style>

      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 sm:px-5">
        <h2 className="text-sm font-medium text-slate-200">Event Stream</h2>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-slate-600">{visible.length.toLocaleString()} events</span>
          {paused && (
            <span className="border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-xs font-medium text-amber-400">
              Stream paused — buffering {buffer.current.length}
            </span>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center">
          <Shield className="h-6 w-6 text-slate-700" />
          <p className="text-sm text-slate-500">
            {Object.values(filters).some(Boolean) ? "No events match your filters." : "Waiting for incoming events..."}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto xl:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800">
                <tr className="text-slate-500">
                  <th className="px-4 py-2.5 font-medium">Timestamp</th>
                  <th className="px-4 py-2.5 font-medium">Event Type</th>
                  <th className="px-4 py-2.5 font-medium">Severity</th>
                  <th className="px-4 py-2.5 font-medium">Agent</th>
                  <th className="px-4 py-2.5 font-medium">Host</th>
                  <th className="px-4 py-2.5 font-medium">Source IP</th>
                  <th className="px-4 py-2.5 font-medium">User</th>
                  <th className="px-4 py-2.5 font-medium">Action</th>
                  <th className="px-4 py-2.5 font-medium">Detection Status</th>
                  <th className="px-4 py-2.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody ref={tbodyRef} className="divide-y divide-slate-800/50">
                {visible.map(ev => (
                  <tr
                    key={ev.id}
                    className={`transition-colors hover:bg-slate-800/20 ${newIds.has(ev.id) ? "sentinel-row-new" : ""}`}
                    onClick={() => onViewEvent?.(ev)}
                    style={{ cursor: "pointer" }}
                  >
                    <td className="px-4 py-2.5 font-mono text-slate-500">{ev.timestamp}</td>
                    <td className="px-4 py-2.5"><EventTypePill type={ev.type} /></td>
                    <td className="px-4 py-2.5"><SeverityBadge severity={ev.severity} /></td>
                    <td className="px-4 py-2.5 font-mono text-slate-500">{ev.agent}</td>
                    <td className="px-4 py-2.5 text-slate-400">{ev.host}</td>
                    <td className="px-4 py-2.5 font-mono text-slate-400">{ev.sourceIp}</td>
                    <td className="px-4 py-2.5 font-mono text-slate-500">{ev.user}</td>
                    <td className="px-4 py-2.5 font-mono text-slate-400">{ev.action}</td>
                    <td className="px-4 py-2.5"><DetectionStatusBadge status={ev.detectionStatus} /></td>
                    <td className="px-4 py-2.5 text-right" onClick={e => e.stopPropagation()}>
                      <EventActionMenu event={ev} onAction={onAction} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile stacked cards */}
          <ul className="divide-y divide-slate-800 xl:hidden">
            {visible.slice(0, 40).map(ev => (
              <li key={ev.id}
                className={`px-4 py-3 ${newIds.has(ev.id) ? "sentinel-row-new" : ""}`}
                onClick={() => onViewEvent?.(ev)}
              >
                <div className="flex items-start justify-between gap-2">
                  <EventTypePill type={ev.type} />
                  <div className="flex items-center gap-2 shrink-0" onClick={e => e.stopPropagation()}>
                    <SeverityBadge severity={ev.severity} />
                    <EventActionMenu event={ev} onAction={onAction} />
                  </div>
                </div>
                <dl className="mt-2 grid grid-cols-2 gap-y-1 text-xs">
                  <dt className="text-slate-600">Time</dt>
                  <dd className="text-right font-mono text-slate-500">{ev.timestamp.split(" ")[1]}</dd>
                  <dt className="text-slate-600">Host</dt>
                  <dd className="text-right text-slate-400">{ev.host}</dd>
                  <dt className="text-slate-600">Source IP</dt>
                  <dd className="text-right font-mono text-slate-400">{ev.sourceIp}</dd>
                  <dt className="text-slate-600">Action</dt>
                  <dd className="text-right font-mono text-slate-400">{ev.action}</dd>
                </dl>
                <div className="mt-2">
                  <DetectionStatusBadge status={ev.detectionStatus} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
