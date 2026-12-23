import { useState } from "react";
import {
  X, AlertTriangle, Shield, ChevronDown, ChevronRight,
  CheckCheck, FolderSearch, Link2, FolderOpen,
  CheckCircle2, XCircle, Eye, Zap, FileText
} from "lucide-react";
import { SeverityBadge, AlertStatusBadge, ConfidenceBar, RiskScore } from "./AlertListTable";

// ---------------------------------------------------------------------------
// SentinelAI — Alert Details Drawer
// Component 5 of the Alerts page.
// Slides in from the right on row click or "View Alert" action.
// Status changes (acknowledge, resolve, dismiss) update optimistically.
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

function CollapseBlock({ title, icon: Icon, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-slate-800 bg-slate-950">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-medium text-slate-400 hover:text-slate-200"
      >
        <span className="flex items-center gap-2">
          {Icon && <Icon className="h-3.5 w-3.5 text-slate-600" />}
          {title}
        </span>
        {open
          ? <ChevronDown className="h-3.5 w-3.5" />
          : <ChevronRight className="h-3.5 w-3.5" />}
      </button>
      {open && (
        <div className="border-t border-slate-800 px-3.5 py-3">{children}</div>
      )}
    </div>
  );
}

const MOCK_EVIDENCE = `[2026-09-15 14:18:02] 203.0.113.4 → SSH/22 LOGIN_FAILED user=root
[2026-09-15 14:18:09] 203.0.113.4 → SSH/22 LOGIN_FAILED user=admin
[2026-09-15 14:18:17] 203.0.113.4 → SSH/22 LOGIN_FAILED user=ubuntu
[2026-09-15 14:18:24] 203.0.113.4 → SSH/22 LOGIN_FAILED user=deploy
[2026-09-15 14:19:02] 203.0.113.4 → SSH/22 LOGIN_SUCCESS user=root
[Rule triggered] ssh_brute_force_detection: 5 failed attempts + success within 60s`;

const DEFAULT_ALERT = {
  id: "ALRT-1042",
  name: "SSH brute-force attempt",
  summary: "Repeated failed SSH login attempts from an external IP followed by a successful login. Consistent with a credential-stuffing or brute-force attack leading to unauthorized access.",
  detectionReason: "5 consecutive SSH login failures from 203.0.113.4 within 60 seconds, followed by a successful root login — matches rule threshold for brute-force detection.",
  detectionRule: "ssh_brute_force_detection (v2.1)",
  triggeredEvents: 6,
  source: "203.0.113.4:49812",
  target: "10.0.1.13:22",
  host: "web-03.internal",
  agent: "AGT-002",
  timestamp: "2026-09-15 14:22:08",
  riskScore: 94,
  confidence: 94,
  attackStage: "Initial Access",
  severity: "Critical",
  status: "New",
  detectionType: "Brute Force",
  relatedEvents: [
    { id: "EVT-1038", type: "SSH", action: "LOGIN_FAILED", time: "14:18:02" },
    { id: "EVT-1039", type: "SSH", action: "LOGIN_FAILED", time: "14:18:09" },
    { id: "EVT-1040", type: "SSH", action: "LOGIN_FAILED", time: "14:18:17" },
    { id: "EVT-1041", type: "SSH", action: "LOGIN_SUCCESS", time: "14:19:02" },
  ],
  relatedAlerts: [
    { id: "ALRT-1030", name: "Lateral movement via SSH keys", severity: "Critical" },
  ],
  relatedIncident: { id: "INC-0482", name: "Coordinated brute-force → privilege escalation" },
};

const STATUS_FLOW = {
  New:           ["Acknowledge", "Resolve", "Dismiss"],
  Acknowledged:  ["Start Investigation", "Resolve", "Dismiss"],
  Investigating: ["Resolve", "Dismiss"],
  Resolved:      [],
  Dismissed:     [],
};

const STATUS_ACTIONS = {
  Acknowledge:        { key: "acknowledge", icon: CheckCheck,    next: "Acknowledged",  label: "Acknowledge",         tone: "normal" },
  "Start Investigation": { key: "investigate", icon: FolderSearch, next: "Investigating", label: "Start Investigation",  tone: "normal" },
  Resolve:            { key: "resolve",     icon: CheckCircle2, next: "Resolved",      label: "Resolve",              tone: "positive" },
  Dismiss:            { key: "dismiss",     icon: XCircle,      next: "Dismissed",     label: "Dismiss",              tone: "danger" },
};

const ACTION_TONE = {
  normal:   "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-slate-100",
  positive: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20",
  danger:   "border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20",
};

const SEV_COLOR = {
  Critical: "text-red-400", High: "text-orange-400",
  Medium: "text-amber-400", Low: "text-blue-400", Informational: "text-slate-500",
};

export default function AlertDetailsDrawer({
  alert: alertProp = DEFAULT_ALERT,
  open,
  onClose,
  onAction,
}) {
  const [localStatus, setLocalStatus] = useState(alertProp?.status ?? "New");
  const [toast, setToast] = useState(null);

  const alert = { ...alertProp, status: localStatus };
  const availableStatusActions = STATUS_FLOW[localStatus] ?? [];

  function handleStatusAction(actionLabel) {
    const cfg = STATUS_ACTIONS[actionLabel];
    if (!cfg) return;
    setLocalStatus(cfg.next);
    const messages = {
      Acknowledge: "Alert acknowledged.",
      "Start Investigation": "Investigation started.",
      Resolve: "Alert resolved.",
      Dismiss: "Alert dismissed.",
    };
    setToast(messages[actionLabel]);
    setTimeout(() => setToast(null), 2800);
    onAction?.(cfg.key, alert);
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      <div
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-lg flex-col border-l border-slate-800 bg-slate-900 shadow-2xl shadow-black/60 transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Toast notification */}
        {toast && (
          <div
            className="absolute left-4 right-4 top-4 z-10 border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-400"
            style={{ animation: "toastIn 0.2s ease-out" }}
          >
            <style>{`
              @keyframes toastIn { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
            `}</style>
            {toast}
          </div>
        )}

        {/* Drawer header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertTriangle className="h-4 w-4 shrink-0 text-slate-500" />
            <h2 className="truncate text-sm font-semibold text-slate-100">{alert.name}</h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <SeverityBadge severity={alert.severity} />
            <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-300">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Status bar */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-2.5">
          <AlertStatusBadge status={localStatus} />
          <span className="font-mono text-xs text-slate-600">{alert.id}</span>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">

          {/* Alert Summary */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
              Alert Summary
            </p>
            <p className="text-xs leading-relaxed text-slate-400">{alert.summary}</p>
          </div>

          {/* Core fields */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-600">Detection</p>
            <InfoRow label="Detection Reason" value={alert.detectionReason} />
            <InfoRow label="Detection Rule" value={alert.detectionRule} mono />
            <InfoRow label="Triggered Events" value={alert.triggeredEvents} />
            <InfoRow label="Attack Stage">
              <span className="border border-slate-700 bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                {alert.attackStage}
              </span>
            </InfoRow>
          </div>

          {/* Source / Target */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-600">Source & Target</p>
            <InfoRow label="Source" value={alert.source} mono />
            <InfoRow label="Target" value={alert.target} mono />
            <InfoRow label="Host" value={alert.host} mono />
            <InfoRow label="Agent" value={alert.agent} mono />
            <InfoRow label="Timestamp" value={alert.timestamp} mono />
            <InfoRow label="Risk Score">
              <RiskScore value={alert.riskScore} />
            </InfoRow>
            <InfoRow label="Confidence Score">
              <ConfidenceBar value={alert.confidence} />
            </InfoRow>
          </div>

          {/* Evidence */}
          <div className="border-b border-slate-800 px-5 py-4">
            <CollapseBlock title="Evidence" icon={FileText} defaultOpen>
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-400 whitespace-pre-wrap break-all">
                {MOCK_EVIDENCE}
              </pre>
            </CollapseBlock>
          </div>

          {/* Related Events */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
              Related Events ({alert.relatedEvents?.length ?? 0})
            </p>
            {!alert.relatedEvents?.length ? (
              <p className="text-xs text-slate-600">No related events.</p>
            ) : (
              <ul className="space-y-1.5">
                {alert.relatedEvents.map((ev) => (
                  <li key={ev.id} className="flex items-center justify-between border border-slate-800 bg-slate-950 px-3.5 py-2">
                    <div className="flex items-center gap-2">
                      <Zap className="h-3 w-3 text-cyan-400" />
                      <span className="font-mono text-xs text-slate-400">{ev.id}</span>
                      <span className="text-xs text-slate-500">{ev.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-slate-600">{ev.time}</span>
                      <span className="border border-slate-700 bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                        {ev.action}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Related Alerts */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
              Related Alerts
            </p>
            {!alert.relatedAlerts?.length ? (
              <p className="text-xs text-slate-600">No related alerts.</p>
            ) : (
              <ul className="space-y-2">
                {alert.relatedAlerts.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2 border border-slate-800 bg-slate-950 px-3.5 py-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <AlertTriangle className={`h-3.5 w-3.5 shrink-0 ${SEV_COLOR[a.severity] || "text-slate-400"}`} />
                      <span className="truncate text-xs text-slate-200">{a.name}</span>
                    </div>
                    <SeverityBadge severity={a.severity} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Related Incident */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
              Related Incident
            </p>
            {!alert.relatedIncident ? (
              <p className="text-xs text-slate-600">No related incident.</p>
            ) : (
              <div className="flex items-center gap-2 border border-slate-800 bg-slate-950 px-3.5 py-2.5">
                <FolderOpen className="h-3.5 w-3.5 shrink-0 text-orange-400" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-200">{alert.relatedIncident.name}</p>
                  <p className="font-mono text-[11px] text-slate-500">{alert.relatedIncident.id}</p>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Actions</p>

            {/* Status-change actions */}
            {availableStatusActions.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {availableStatusActions.map((label) => {
                  const cfg = STATUS_ACTIONS[label];
                  if (!cfg) return null;
                  return (
                    <button
                      key={cfg.key}
                      type="button"
                      onClick={() => handleStatusAction(label)}
                      className={`flex items-center gap-2 border px-3.5 py-2 text-xs font-medium transition-colors ${ACTION_TONE[cfg.tone]}`}
                    >
                      <cfg.icon className="h-3.5 w-3.5" />
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Navigation actions */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: "view",     icon: Eye,          label: "View Alert" },
                { key: "related",  icon: Link2,        label: "View Related Events" },
                { key: "incident", icon: FolderOpen,   label: "View Incident" },
                { key: "shield",   icon: Shield,       label: "View Related Alerts" },
              ].map((a) => (
                <button
                  key={a.key}
                  type="button"
                  onClick={() => onAction?.(a.key, alert)}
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
