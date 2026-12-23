import { useState, useRef, useEffect } from "react";
import {
  ChevronUp, ChevronDown, MoreHorizontal, FolderOpen,
  Eye, GitBranch, Network, AlertTriangle, Radio,
  CheckCircle2, XCircle, Search, Link2
} from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Incident List Table
// Component 4 of the Incidents page.
// Exports IncidentSeverityBadge, IncidentStatusBadge, StageTracker
// so IncidentDetailsDrawer can reuse them.
// ---------------------------------------------------------------------------

// ── Shared badge components ────────────────────────────────────────────────
const SEV_STYLES = {
  Critical: "border-red-500/40 bg-red-500/10 text-red-400",
  High:     "border-orange-400/40 bg-orange-400/10 text-orange-400",
  Medium:   "border-amber-400/40 bg-amber-400/10 text-amber-400",
  Low:      "border-blue-400/40 bg-blue-400/10 text-blue-400",
};

const STATUS_STYLES = {
  New:          "border-red-500/40 bg-red-500/10 text-red-400",
  Investigating:"border-amber-400/40 bg-amber-400/10 text-amber-400",
  Contained:    "border-violet-400/40 bg-violet-400/10 text-violet-400",
  Resolved:     "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  Closed:       "border-slate-700 bg-slate-800/40 text-slate-500",
};

export function IncidentSeverityBadge({ severity }) {
  return (
    <span className={`inline-flex items-center border px-2 py-0.5 text-xs font-medium ${SEV_STYLES[severity] || SEV_STYLES.Low}`}>
      {severity}
    </span>
  );
}

export function IncidentStatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status] || STATUS_STYLES.Closed}`}>
      {status === "New" && (
        <span className="h-1.5 w-1.5 rounded-full bg-red-500 motion-reduce:animate-none animate-pulse" />
      )}
      {status}
    </span>
  );
}

export function RiskScore({ value }) {
  const color = value >= 70 ? "text-red-400" : value >= 40 ? "text-amber-400" : "text-emerald-400";
  return <span className={`font-mono text-sm font-semibold ${color}`}>{value}</span>;
}

export function ConfidenceBar({ value }) {
  const color = value >= 80 ? "bg-red-500" : value >= 50 ? "bg-amber-400" : "bg-blue-400";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-14 overflow-hidden bg-slate-800">
        <div className={`h-full ${color} transition-all duration-500`} style={{ width: `${value}%` }} />
      </div>
      <span className="font-mono text-xs text-slate-400">{value}%</span>
    </div>
  );
}

const STAGES = ["Recon", "Initial Access", "Escalation", "Lateral Move", "Exfiltration"];

export function StageTracker({ currentIndex }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center">
        {STAGES.map((stage, i) => {
          const done    = i < currentIndex;
          const current = i === currentIndex;
          return (
            <div key={stage} className="flex items-center">
              <span className={`relative flex h-2 w-2 shrink-0 ${done ? "bg-cyan-500" : current ? "bg-cyan-400" : "bg-slate-700"}`}>
                {current && (
                  <span className="absolute h-2 w-2 bg-cyan-400 motion-reduce:animate-none animate-ping" />
                )}
              </span>
              {i < STAGES.length - 1 && (
                <span className={`h-px w-4 sm:w-5 ${i < currentIndex ? "bg-cyan-500" : "bg-slate-700"}`} />
              )}
            </div>
          );
        })}
      </div>
      <span className="text-[10px] text-slate-500">{STAGES[currentIndex] ?? "—"}</span>
    </div>
  );
}

// ── Per-row action menu ────────────────────────────────────────────────────
const ROW_ACTIONS = [
  { key: "view",      icon: Eye,          label: "View Incident",       tone: "normal" },
  { key: "timeline",  icon: GitBranch,    label: "View Timeline",       tone: "normal" },
  { key: "graph",     icon: Network,      label: "View Attack Graph",   tone: "normal" },
  { key: "alerts",    icon: AlertTriangle,label: "View Related Alerts", tone: "normal" },
  { key: "events",    icon: Link2,        label: "View Events",         tone: "normal" },
  { key: "resolve",   icon: CheckCircle2, label: "Mark as Resolved",    tone: "positive" },
  { key: "close",     icon: XCircle,      label: "Close Incident",      tone: "danger" },
];

const TONE_CLS = {
  normal:   "text-slate-300 hover:bg-slate-800/50 hover:text-slate-100",
  positive: "text-emerald-400 hover:bg-emerald-500/10",
  danger:   "text-red-400 hover:bg-red-500/10",
};

function IncidentActionsMenu({ incident, onAction }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    function h(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-7 w-7 items-center justify-center border border-slate-800 bg-slate-900 text-slate-500 transition-colors hover:border-slate-700 hover:text-slate-300"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open && (
        <div
          className="absolute right-0 z-50 mt-1 w-48 border border-slate-800 bg-slate-900 py-1 shadow-xl shadow-black/40"
          style={{ animation: "fadeSlideIn 0.15s ease-out" }}
        >
          <style>{`@keyframes fadeSlideIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}`}</style>
          {ROW_ACTIONS.map((a, i) => {
            const divider = i === 4;
            return (
              <div key={a.key}>
                {divider && <div className="my-1 border-t border-slate-800" />}
                <button
                  type="button"
                  onClick={() => { onAction?.(a.key, incident); setOpen(false); }}
                  className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-sm transition-colors ${TONE_CLS[a.tone]}`}
                >
                  <a.icon className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  {a.label}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Mock data ──────────────────────────────────────────────────────────────
const DEFAULT_INCIDENTS = [
  { id: "INC-0482", name: "Coordinated brute-force → privilege escalation", attackType: "Attack Chain", severity: "Critical", riskScore: 91, confidence: 89, host: "web-03.internal", source: "203.0.113.4", stageIndex: 3, firstSeen: "14:02", lastSeen: "2m ago", status: "Investigating" },
  { id: "INC-0481", name: "Suspicious lateral movement across app tier",     attackType: "Attack Chain", severity: "High",     riskScore: 74, confidence: 72, host: "app-02.internal", source: "10.0.1.13",   stageIndex: 2, firstSeen: "12:47", lastSeen: "26m ago", status: "Investigating" },
  { id: "INC-0477", name: "Data staging before external transfer",           attackType: "File Activity",severity: "Medium",   riskScore: 52, confidence: 61, host: "db-01.internal",  source: "10.0.4.22",   stageIndex: 4, firstSeen: "Yesterday", lastSeen: "3h ago", status: "Contained" },
  { id: "INC-0471", name: "SSH brute-force — isolated attempt",              attackType: "Brute Force", severity: "Low",      riskScore: 24, confidence: 55, host: "web-01.internal", source: "198.51.100.7", stageIndex: 0, firstSeen: "2d ago",    lastSeen: "2d ago",   status: "Resolved" },
  { id: "INC-0469", name: "Repeated 404 path probing campaign",              attackType: "Web Attack",  severity: "Low",      riskScore: 18, confidence: 42, host: "web-01.internal", source: "192.0.2.88",  stageIndex: 0, firstSeen: "3d ago",    lastSeen: "3d ago",   status: "Closed" },
];

// ── Main component ─────────────────────────────────────────────────────────
export default function IncidentListTable({
  incidents = DEFAULT_INCIDENTS,
  activeTab = "active",
  filters = {},
  onAction,
  onViewIncident,
}) {
  const [sortKey, setSortKey] = useState("lastSeen");
  const [sortDir, setSortDir] = useState("desc");

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  const ACTIVE_STATUSES = ["New", "Investigating", "Contained"];
  const tabFiltered = activeTab === "active"
    ? incidents.filter((i) => ACTIVE_STATUSES.includes(i.status))
    : incidents;

  const filtered = tabFiltered.filter((inc) => {
    if (filters.search && ![inc.name, inc.host, inc.id, inc.attackType, inc.source]
      .join(" ").toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.severity   && filters.severity   !== "All Severities"  && inc.severity   !== filters.severity)   return false;
    if (filters.status     && filters.status     !== "All Statuses"    && inc.status     !== filters.status)     return false;
    if (filters.attackType && filters.attackType !== "All Types"       && inc.attackType !== filters.attackType) return false;
    if (filters.host       && !inc.host.toLowerCase().includes(filters.host.toLowerCase())) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortKey] ?? "";
    const bv = b[sortKey] ?? "";
    const cmp = typeof av === "number" ? av - bv : String(av).localeCompare(String(bv));
    return sortDir === "asc" ? cmp : -cmp;
  });

  function SortIcon({ k }) {
    if (sortKey !== k) return <ChevronUp className="h-3 w-3 opacity-20" />;
    return sortDir === "asc"
      ? <ChevronUp className="h-3 w-3 text-cyan-400" />
      : <ChevronDown className="h-3 w-3 text-cyan-400" />;
  }

  function Th({ label, k, sortable = true }) {
    return (
      <th className="px-4 py-2.5 font-medium">
        {sortable ? (
          <button type="button" onClick={() => toggleSort(k)}
            className="flex items-center gap-1 text-slate-500 hover:text-slate-300">
            {label}<SortIcon k={k} />
          </button>
        ) : (
          <span className="text-slate-500">{label}</span>
        )}
      </th>
    );
  }

  const isEmpty = sorted.length === 0;

  return (
    <section className="border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 sm:px-5">
        <h2 className="text-sm font-medium text-slate-200">
          {activeTab === "active" ? "Active Incidents" : "All Incidents"}
        </h2>
        <span className="font-mono text-xs text-slate-600">
          {sorted.length} incident{sorted.length !== 1 ? "s" : ""}
        </span>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center gap-2 py-14 text-center">
          <FolderOpen className="h-6 w-6 text-slate-700" />
          <p className="text-sm text-slate-500">
            {Object.values(filters).some(Boolean)
              ? "No incidents match your filters."
              : "No active incidents."}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto xl:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-xs">
                <tr>
                  <Th label="Incident ID"   k="id" />
                  <Th label="Incident Name" k="name" />
                  <Th label="Attack Type"   k="attackType" sortable={false} />
                  <Th label="Severity"      k="severity" />
                  <Th label="Risk Score"    k="riskScore" />
                  <Th label="Confidence"    k="confidence" />
                  <Th label="Affected Host" k="host" sortable={false} />
                  <Th label="Source"        k="source" sortable={false} />
                  <Th label="Attack Stages" k="stageIndex" sortable={false} />
                  <Th label="First Seen"    k="firstSeen" />
                  <Th label="Last Seen"     k="lastSeen" />
                  <Th label="Status"        k="status" />
                  <th className="px-4 py-2.5 text-right text-xs font-medium text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {sorted.map((inc) => (
                  <tr
                    key={inc.id}
                    onClick={() => onViewIncident?.(inc)}
                    className={`cursor-pointer transition-colors hover:bg-slate-800/30 ${
                      inc.severity === "Critical" ? "border-l-2 border-l-red-500/60" : ""
                    }`}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{inc.id}</td>
                    <td className="px-4 py-3 font-medium text-slate-200 max-w-[200px] truncate">{inc.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">{inc.attackType}</td>
                    <td className="px-4 py-3"><IncidentSeverityBadge severity={inc.severity} /></td>
                    <td className="px-4 py-3"><RiskScore value={inc.riskScore} /></td>
                    <td className="px-4 py-3"><ConfidenceBar value={inc.confidence} /></td>
                    <td className="px-4 py-3 text-xs text-slate-400">{inc.host}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">{inc.source}</td>
                    <td className="px-4 py-3"><StageTracker currentIndex={inc.stageIndex} /></td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{inc.firstSeen}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{inc.lastSeen}</td>
                    <td className="px-4 py-3"><IncidentStatusBadge status={inc.status} /></td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <IncidentActionsMenu incident={inc} onAction={onAction} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile stacked cards */}
          <ul className="divide-y divide-slate-800 xl:hidden">
            {sorted.map((inc) => (
              <li
                key={inc.id}
                onClick={() => onViewIncident?.(inc)}
                className={`px-4 py-3.5 ${inc.severity === "Critical" ? "border-l-2 border-l-red-500/60" : ""}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-200">{inc.name}</p>
                    <p className="mt-0.5 font-mono text-xs text-slate-600">{inc.id}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <IncidentSeverityBadge severity={inc.severity} />
                    <IncidentActionsMenu incident={inc} onAction={onAction} />
                  </div>
                </div>
                <div className="mt-2.5">
                  <StageTracker currentIndex={inc.stageIndex} />
                </div>
                <dl className="mt-2 grid grid-cols-2 gap-y-1.5 text-xs">
                  <dt className="text-slate-600">Attack Type</dt>
                  <dd className="text-right text-slate-400">{inc.attackType}</dd>
                  <dt className="text-slate-600">Host</dt>
                  <dd className="text-right text-slate-400">{inc.host}</dd>
                  <dt className="text-slate-600">Source</dt>
                  <dd className="text-right font-mono text-slate-400">{inc.source}</dd>
                  <dt className="text-slate-600">Risk Score</dt>
                  <dd className="text-right"><RiskScore value={inc.riskScore} /></dd>
                  <dt className="text-slate-600">First Seen</dt>
                  <dd className="text-right font-mono text-slate-500">{inc.firstSeen}</dd>
                  <dt className="text-slate-600">Last Seen</dt>
                  <dd className="text-right font-mono text-slate-500">{inc.lastSeen}</dd>
                </dl>
                <div className="mt-3"><IncidentStatusBadge status={inc.status} /></div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
