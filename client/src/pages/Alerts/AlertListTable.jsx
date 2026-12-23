import { useState } from "react";
import {
  ChevronUp, ChevronDown, MoreHorizontal,
  Eye, CheckCheck, FolderSearch, Link2,
  FolderOpen, CheckCircle2, XCircle, Flame
} from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Alert List Table
// Component 4 of the Alerts page.
// Exports SeverityBadge, AlertStatusBadge, ConfidenceBar so AlertDetailsDrawer
// and AlertsPage can reuse them without redefining.
// ---------------------------------------------------------------------------

// ── Shared badge components ────────────────────────────────────────────────
const SEV_STYLES = {
  Critical:      "border-red-500/40 bg-red-500/10 text-red-400",
  High:          "border-orange-400/40 bg-orange-400/10 text-orange-400",
  Medium:        "border-amber-400/40 bg-amber-400/10 text-amber-400",
  Low:           "border-blue-400/40 bg-blue-400/10 text-blue-400",
  Informational: "border-slate-700 bg-slate-800/40 text-slate-500",
};

const STATUS_STYLES = {
  New:           "border-red-500/40 bg-red-500/10 text-red-400",
  Acknowledged:  "border-blue-400/40 bg-blue-400/10 text-blue-400",
  Investigating: "border-amber-400/40 bg-amber-400/10 text-amber-400",
  Resolved:      "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  Dismissed:     "border-slate-700 bg-slate-800/40 text-slate-500",
};

export function SeverityBadge({ severity }) {
  return (
    <span className={`inline-flex items-center border px-2 py-0.5 text-xs font-medium ${SEV_STYLES[severity] || SEV_STYLES.Informational}`}>
      {severity}
    </span>
  );
}

export function AlertStatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status] || STATUS_STYLES.Dismissed}`}>
      {status === "New" && (
        <span className="h-1.5 w-1.5 rounded-full bg-red-500 motion-reduce:animate-none animate-pulse" />
      )}
      {status}
    </span>
  );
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

export function RiskScore({ value }) {
  const color = value >= 70 ? "text-red-400" : value >= 40 ? "text-amber-400" : "text-emerald-400";
  return <span className={`font-mono text-sm font-semibold ${color}`}>{value}</span>;
}

// ── Per-row action menu ────────────────────────────────────────────────────
const ROW_ACTIONS = [
  { key: "view",        icon: Eye,          label: "View Alert",            tone: "normal" },
  { key: "acknowledge", icon: CheckCheck,   label: "Acknowledge",           tone: "normal" },
  { key: "investigate", icon: FolderSearch, label: "Start Investigation",   tone: "normal" },
  { key: "related",     icon: Link2,        label: "View Related Events",   tone: "normal" },
  { key: "incident",    icon: FolderOpen,   label: "View Incident",         tone: "normal" },
  { key: "resolve",     icon: CheckCircle2, label: "Resolve",               tone: "positive" },
  { key: "dismiss",     icon: XCircle,      label: "Dismiss",               tone: "danger" },
];

const ACTION_TONE = {
  normal:   "text-slate-300 hover:bg-slate-800/50 hover:text-slate-100",
  positive: "text-emerald-400 hover:bg-emerald-500/10",
  danger:   "text-red-400 hover:bg-red-500/10",
};

import { useEffect, useRef } from "react";

function AlertActionsMenu({ alert, onAction }) {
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
            const divider = i === 1 || i === 4;
            return (
              <div key={a.key}>
                {divider && <div className="my-1 border-t border-slate-800" />}
                <button
                  type="button"
                  onClick={() => { onAction?.(a.key, alert); setOpen(false); }}
                  className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-sm transition-colors ${ACTION_TONE[a.tone]}`}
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
const DEFAULT_ALERTS = [
  { id: "ALRT-1042", name: "SSH brute-force attempt", detectionType: "Brute Force", severity: "Critical", riskScore: 94, confidence: 94, host: "web-03.internal", sourceIp: "203.0.113.4", detectedAt: "2m ago", status: "New", relatedIncident: "INC-0482" },
  { id: "ALRT-1041", name: "Anomalous outbound traffic spike", detectionType: "Anomaly Detection", severity: "High", riskScore: 78, confidence: 81, host: "db-01.internal", sourceIp: "10.0.4.22", detectedAt: "18m ago", status: "Investigating", relatedIncident: "INC-0481" },
  { id: "ALRT-1039", name: "Unusual sudo escalation chain", detectionType: "Privilege Escalation", severity: "Medium", riskScore: 55, confidence: 67, host: "app-02.internal", sourceIp: "10.0.2.9", detectedAt: "41m ago", status: "Acknowledged", relatedIncident: null },
  { id: "ALRT-1037", name: "Repeated 404 path probing", detectionType: "Reconnaissance", severity: "Low", riskScore: 22, confidence: 38, host: "web-01.internal", sourceIp: "198.51.100.7", detectedAt: "2h ago", status: "Resolved", relatedIncident: null },
  { id: "ALRT-1035", name: "Large file transfer to external IP", detectionType: "Data Exfiltration", severity: "High", riskScore: 83, confidence: 76, host: "db-01.internal", sourceIp: "10.0.4.22", detectedAt: "3h ago", status: "New", relatedIncident: "INC-0481" },
  { id: "ALRT-1030", name: "Lateral movement via SSH keys", detectionType: "Lateral Movement", severity: "Critical", riskScore: 91, confidence: 89, host: "app-02.internal", sourceIp: "10.0.1.13", detectedAt: "5h ago", status: "Investigating", relatedIncident: "INC-0482" },
  { id: "ALRT-1021", name: "Cron job modification detected", detectionType: "Policy Violation", severity: "Medium", riskScore: 41, confidence: 55, host: "web-01.internal", sourceIp: "10.0.1.11", detectedAt: "1d ago", status: "Dismissed", relatedIncident: null },
];

// ── Main component ─────────────────────────────────────────────────────────
const SORT_KEYS = ["id", "name", "severity", "riskScore", "confidence", "detectedAt", "status"];

export default function AlertListTable({
  alerts = DEFAULT_ALERTS,
  activeTab = "active",
  filters = {},
  onAction,
  onViewAlert,
}) {
  const [sortKey, setSortKey] = useState("detectedAt");
  const [sortDir, setSortDir] = useState("desc");

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  // Tab filter
  const ACTIVE_STATUSES = ["New", "Acknowledged", "Investigating"];
  const tabFiltered = activeTab === "active"
    ? alerts.filter((a) => ACTIVE_STATUSES.includes(a.status))
    : alerts;

  // Search + field filters
  const filtered = tabFiltered.filter((a) => {
    if (filters.search && ![a.name, a.host, a.sourceIp, a.id, a.detectionType]
      .join(" ").toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.severity && filters.severity !== "All Severities" && a.severity !== filters.severity) return false;
    if (filters.status && filters.status !== "All Statuses" && a.status !== filters.status) return false;
    if (filters.detectionType && filters.detectionType !== "All Types" && a.detectionType !== filters.detectionType) return false;
    if (filters.host && !a.host.toLowerCase().includes(filters.host.toLowerCase())) return false;
    if (filters.agent && !a.sourceIp.includes(filters.agent)) return false;
    if (filters.sourceIp && !a.sourceIp.includes(filters.sourceIp)) return false;
    return true;
  });

  // Sort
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
          <button
            type="button"
            onClick={() => toggleSort(k)}
            className="flex items-center gap-1 text-slate-500 hover:text-slate-300"
          >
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
          {activeTab === "active" ? "Active Alerts" : "All Alerts"}
        </h2>
        <span className="font-mono text-xs text-slate-600">
          {sorted.length.toLocaleString()} alert{sorted.length !== 1 ? "s" : ""}
        </span>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center gap-2 py-14 text-center">
          <Flame className="h-6 w-6 text-slate-700" />
          <p className="text-sm text-slate-500">
            {Object.values(filters).some(Boolean)
              ? "No alerts match your filters."
              : "No active alerts."}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto xl:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-xs">
                <tr>
                  <Th label="Alert ID" k="id" />
                  <Th label="Alert Name" k="name" />
                  <Th label="Detection Type" k="detectionType" sortable={false} />
                  <Th label="Severity" k="severity" />
                  <Th label="Risk Score" k="riskScore" />
                  <Th label="Confidence" k="confidence" />
                  <Th label="Host" k="host" sortable={false} />
                  <Th label="Source IP" k="sourceIp" sortable={false} />
                  <Th label="Detected At" k="detectedAt" />
                  <Th label="Status" k="status" />
                  <Th label="Incident" k="relatedIncident" sortable={false} />
                  <th className="px-4 py-2.5 text-right text-xs font-medium text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {sorted.map((a) => (
                  <tr
                    key={a.id}
                    onClick={() => onViewAlert?.(a)}
                    className={`cursor-pointer transition-colors hover:bg-slate-800/30 ${
                      a.severity === "Critical" ? "border-l-2 border-l-red-500/60" : ""
                    }`}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{a.id}</td>
                    <td className="px-4 py-3 font-medium text-slate-200">{a.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">{a.detectionType}</td>
                    <td className="px-4 py-3"><SeverityBadge severity={a.severity} /></td>
                    <td className="px-4 py-3"><RiskScore value={a.riskScore} /></td>
                    <td className="px-4 py-3"><ConfidenceBar value={a.confidence} /></td>
                    <td className="px-4 py-3 text-xs text-slate-400">{a.host}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">{a.sourceIp}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{a.detectedAt}</td>
                    <td className="px-4 py-3"><AlertStatusBadge status={a.status} /></td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {a.relatedIncident ? (
                        <span className="text-cyan-400">{a.relatedIncident}</span>
                      ) : (
                        <span className="text-slate-700">—</span>
                      )}
                    </td>
                    <td
                      className="px-4 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <AlertActionsMenu alert={a} onAction={onAction} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile stacked cards */}
          <ul className="divide-y divide-slate-800 xl:hidden">
            {sorted.map((a) => (
              <li
                key={a.id}
                className={`px-4 py-3.5 ${a.severity === "Critical" ? "border-l-2 border-l-red-500/60" : ""}`}
                onClick={() => onViewAlert?.(a)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-200">{a.name}</p>
                    <p className="mt-0.5 font-mono text-xs text-slate-600">{a.id}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <SeverityBadge severity={a.severity} />
                    <AlertActionsMenu alert={a} onAction={onAction} />
                  </div>
                </div>
                <dl className="mt-2.5 grid grid-cols-2 gap-y-1.5 text-xs">
                  <dt className="text-slate-600">Detection Type</dt>
                  <dd className="text-right text-slate-400">{a.detectionType}</dd>
                  <dt className="text-slate-600">Host</dt>
                  <dd className="text-right text-slate-400">{a.host}</dd>
                  <dt className="text-slate-600">Source IP</dt>
                  <dd className="text-right font-mono text-slate-400">{a.sourceIp}</dd>
                  <dt className="text-slate-600">Risk Score</dt>
                  <dd className="text-right"><RiskScore value={a.riskScore} /></dd>
                  <dt className="text-slate-600">Confidence</dt>
                  <dd className="flex justify-end"><ConfidenceBar value={a.confidence} /></dd>
                  <dt className="text-slate-600">Detected</dt>
                  <dd className="text-right font-mono text-slate-500">{a.detectedAt}</dd>
                  {a.relatedIncident && (
                    <>
                      <dt className="text-slate-600">Incident</dt>
                      <dd className="text-right font-mono text-cyan-400">{a.relatedIncident}</dd>
                    </>
                  )}
                </dl>
                <div className="mt-3">
                  <AlertStatusBadge status={a.status} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
