import { useState } from "react";
import {
  X, FolderOpen, AlertTriangle, Link2, Radio,
  GitBranch, Network, Search, CheckCircle2, XCircle,
  Eye, FileText, Plus, Shield
} from "lucide-react";
import { IncidentSeverityBadge, IncidentStatusBadge, RiskScore, ConfidenceBar, StageTracker } from "./IncidentListTable";

// ---------------------------------------------------------------------------
// SentinelAI — Incident Details Drawer
// Component 5 of the Incidents page.
// Slides in from the right on row click. Status-aware investigation actions
// with optimistic updates + toast messages.
// ---------------------------------------------------------------------------

function InfoRow({ label, value, mono = false, children }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-800/60 py-2.5 last:border-b-0">
      <span className="shrink-0 text-xs text-slate-600">{label}</span>
      {children ?? (
        <span className={`max-w-[60%] break-all text-right text-xs ${mono ? "font-mono text-slate-400" : "text-slate-300"}`}>
          {value || "—"}
        </span>
      )}
    </div>
  );
}

const STATUS_ACTIONS = {
  New:          ["investigate", "resolve", "close"],
  Investigating:["resolve", "close"],
  Contained:    ["resolve", "close"],
  Resolved:     ["close"],
  Closed:       [],
};

const ACTIONS_CONFIG = [
  { key: "investigate", icon: Search,       label: "Mark as Investigating", next: "Investigating", toast: "Incident is under investigation.", tone: "normal" },
  { key: "resolve",     icon: CheckCircle2, label: "Mark as Resolved",      next: "Resolved",      toast: "Incident resolved successfully.", tone: "positive" },
  { key: "close",       icon: XCircle,      label: "Close Incident",        next: "Closed",        toast: "Incident closed.",                tone: "danger" },
];

const NAV_ACTIONS = [
  { key: "view",      icon: Eye,           label: "View Incident" },
  { key: "timeline",  icon: GitBranch,     label: "View Timeline" },
  { key: "graph",     icon: Network,       label: "View Attack Graph" },
  { key: "alerts",    icon: AlertTriangle, label: "View Related Alerts" },
  { key: "events",    icon: Link2,         label: "View Events" },
  { key: "note",      icon: Plus,          label: "Add Analyst Note" },
];

const TONE_BTN = {
  normal:   "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-slate-100",
  positive: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20",
  danger:   "border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20",
};

const SEV_COLOR = {
  Critical: "text-red-400", High: "text-orange-400",
  Medium:   "text-amber-400", Low: "text-blue-400",
};

const DEFAULT_INCIDENT = {
  id: "INC-0482",
  name: "Coordinated brute-force → privilege escalation",
  attackType: "Attack Chain",
  severity: "Critical",
  status: "Investigating",
  riskScore: 91,
  confidence: 89,
  firstSeen: "2026-09-15 14:02",
  lastSeen: "2026-09-15 14:35",
  stageIndex: 3,
  affectedHosts: ["web-03.internal", "app-02.internal"],
  sourceIps: ["203.0.113.4", "10.0.1.13"],
  relatedAgents: ["AGT-002", "AGT-004"],
  summary: "A coordinated attack chain originating from 203.0.113.4 — SSH brute-force against web-03 led to root access, followed by lateral movement to app-02 using harvested SSH keys. Privilege escalation detected on both hosts.",
  detectionRules: ["ssh_brute_force_detection v2.1", "lateral_movement_ssh_keys v1.0", "privilege_escalation_sudo v1.3"],
  mitreTechniques: [
    { id: "T1110.001", name: "Password Guessing", tactic: "Credential Access" },
    { id: "T1021.004", name: "SSH",               tactic: "Lateral Movement" },
    { id: "T1548.003", name: "Sudo and Sudo Caching", tactic: "Privilege Escalation" },
  ],
  relatedAlerts: [
    { id: "ALRT-1042", name: "SSH brute-force attempt", severity: "Critical" },
    { id: "ALRT-1030", name: "Lateral movement via SSH keys", severity: "Critical" },
  ],
  relatedEventsCount: 12,
};

export default function IncidentDetailsDrawer({ incident = DEFAULT_INCIDENT, open, onClose, onAction }) {
  const [status, setStatus] = useState(incident?.status ?? "New");
  const [toast, setToast]   = useState(null);
  const [toastKey, setToastKey] = useState(0);

  const availableStatusActions = STATUS_ACTIONS[status] ?? [];

  function handleStatusAction(cfg) {
    if (cfg.next) setStatus(cfg.next);
    setToast(cfg.toast);
    setToastKey((k) => k + 1);
    setTimeout(() => setToast(null), 3000);
    onAction?.(cfg.key, { ...incident, status });
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} />
      )}

      <div className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-lg flex-col border-l border-slate-800 bg-slate-900 shadow-2xl shadow-black/60 transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}>
        <style>{`
          @keyframes toastIn { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
          .sentinel-toast { animation: toastIn 0.2s ease-out; }
          @media (prefers-reduced-motion: reduce) { .sentinel-toast { animation: none; } }
        `}</style>

        {/* Toast */}
        {toast && (
          <div key={toastKey} className="sentinel-toast border-b border-emerald-500/20 bg-emerald-500/5 px-5 py-2.5 text-xs font-medium text-emerald-400">
            {toast}
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <FolderOpen className="h-4 w-4 shrink-0 text-slate-500" />
            <h2 className="truncate text-sm font-semibold text-slate-100">{incident.name}</h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <IncidentSeverityBadge severity={incident.severity} />
            <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-300">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Status bar */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-2.5">
          <IncidentStatusBadge status={status} />
          <span className="font-mono text-xs text-slate-600">{incident.id}</span>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">

          {/* Summary */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">Incident Summary</p>
            <p className="text-xs leading-relaxed text-slate-400">{incident.summary}</p>
          </div>

          {/* Core metrics */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-600">Overview</p>
            <InfoRow label="Attack Type"  value={incident.attackType} />
            <InfoRow label="Risk Score"><RiskScore value={incident.riskScore} /></InfoRow>
            <InfoRow label="Confidence"><ConfidenceBar value={incident.confidence} /></InfoRow>
            <InfoRow label="First Seen"   value={incident.firstSeen} mono />
            <InfoRow label="Last Seen"    value={incident.lastSeen}  mono />
            <InfoRow label="Attack Stage">
              <StageTracker currentIndex={incident.stageIndex} />
            </InfoRow>
          </div>

          {/* Affected Hosts */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Affected Hosts</p>
            <div className="flex flex-wrap gap-2">
              {incident.affectedHosts.map((h) => (
                <span key={h} className="flex items-center gap-1.5 border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
                  <Radio className="h-3 w-3 text-emerald-400" />
                  {h}
                </span>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {incident.sourceIps.map((ip) => (
                <span key={ip} className="border border-red-500/20 bg-red-500/5 px-2.5 py-1 font-mono text-xs text-red-400">{ip}</span>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {incident.relatedAgents.map((ag) => (
                <span key={ag} className="border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-400">{ag}</span>
              ))}
            </div>
          </div>

          {/* MITRE ATT&CK */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">MITRE ATT&CK Techniques</p>
            <ul className="space-y-2">
              {incident.mitreTechniques.map((t) => (
                <li key={t.id} className="flex items-center justify-between border border-slate-800 bg-slate-950 px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-medium text-slate-200">{t.name}</p>
                    <p className="text-[11px] text-slate-500">{t.tactic}</p>
                  </div>
                  <span className="border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] text-cyan-400">{t.id}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Detection Rules */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Detection Rules</p>
            <div className="flex flex-wrap gap-2">
              {incident.detectionRules.map((r) => (
                <span key={r} className="flex items-center gap-1.5 border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-xs text-slate-400">
                  <Shield className="h-3 w-3 text-slate-600" />{r}
                </span>
              ))}
            </div>
          </div>

          {/* Related Alerts */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
              Related Alerts ({incident.relatedAlerts.length})
            </p>
            {incident.relatedAlerts.length === 0 ? (
              <p className="text-xs text-slate-600">No related alerts found.</p>
            ) : (
              <ul className="space-y-2">
                {incident.relatedAlerts.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2 border border-slate-800 bg-slate-950 px-3.5 py-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <AlertTriangle className={`h-3.5 w-3.5 shrink-0 ${SEV_COLOR[a.severity] || "text-slate-400"}`} />
                      <div className="min-w-0">
                        <p className="truncate text-xs text-slate-200">{a.name}</p>
                        <p className="font-mono text-[11px] text-slate-600">{a.id}</p>
                      </div>
                    </div>
                    <IncidentSeverityBadge severity={a.severity} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Related Events count */}
          <div className="border-b border-slate-800 px-5 py-4">
            <div className="flex items-center justify-between border border-slate-800 bg-slate-950 px-4 py-3">
              <div className="flex items-center gap-2">
                <Link2 className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-xs text-slate-400">Related Events</span>
              </div>
              <span className="font-mono text-sm font-semibold text-slate-100">{incident.relatedEventsCount}</span>
            </div>
          </div>

          {/* Investigation Actions */}
          <div className="px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Investigation Actions</p>

            {/* Status-change actions */}
            {availableStatusActions.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {ACTIONS_CONFIG.filter((a) => availableStatusActions.includes(a.key)).map((a) => (
                  <button
                    key={a.key}
                    type="button"
                    onClick={() => handleStatusAction(a)}
                    className={`flex items-center gap-2 border px-3.5 py-2 text-xs font-medium transition-colors ${TONE_BTN[a.tone]}`}
                  >
                    <a.icon className="h-3.5 w-3.5" />
                    {a.label}
                  </button>
                ))}
              </div>
            )}

            {/* Navigation actions */}
            <div className="grid grid-cols-2 gap-2">
              {NAV_ACTIONS.map((a) => (
                <button
                  key={a.key}
                  type="button"
                  onClick={() => onAction?.(a.key, incident)}
                  className="flex items-center gap-2 border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:bg-slate-800/40 hover:text-slate-100"
                >
                  <a.icon className="h-3.5 w-3.5 text-slate-500" />
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
