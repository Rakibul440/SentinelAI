import { useState } from "react";
import {
  ArrowLeft, AlertTriangle, CheckCheck, FolderSearch,
  FolderPlus, CheckCircle2, XCircle, RefreshCw
} from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Alert Detail Header
// Component 1 of the Alert Details page.
// Sticky page header — alert ID, severity/status/score badges, and the
// primary action buttons that stay visible as you scroll the detail sections.
// Status changes are lifted to AlertDetailsPage via onStatusChange.
// ---------------------------------------------------------------------------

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

const STATUS_FLOW = {
  New:           ["acknowledge", "investigate", "resolve", "dismiss"],
  Acknowledged:  ["investigate", "resolve", "dismiss"],
  Investigating: ["resolve", "dismiss"],
  Resolved:      [],
  Dismissed:     [],
};

const ACTIONS = [
  { key: "acknowledge", icon: CheckCheck,    label: "Acknowledge",        tone: "normal" },
  { key: "investigate", icon: FolderSearch,  label: "Start Investigation", tone: "normal" },
  { key: "create",      icon: FolderPlus,    label: "Create Incident",     tone: "normal" },
  { key: "resolve",     icon: CheckCircle2,  label: "Resolve",             tone: "positive" },
  { key: "dismiss",     icon: XCircle,       label: "Dismiss",             tone: "danger" },
];

const ACTION_STYLES = {
  normal:   "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-slate-100",
  positive: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20",
  danger:   "border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20",
};

const STATUS_NEXT = {
  acknowledge: "Acknowledged",
  investigate: "Investigating",
  resolve:     "Resolved",
  dismiss:     "Dismissed",
};

const TOAST_MSGS = {
  acknowledge: "Alert successfully acknowledged.",
  investigate: "Alert is being investigated.",
  create:      "Incident created successfully.",
  resolve:     "Alert resolved.",
  dismiss:     "Alert dismissed.",
};

function RiskPill({ label, value, color }) {
  return (
    <div className="flex flex-col items-center border border-slate-800 bg-slate-900 px-3 py-1.5">
      <span className="text-[10px] font-medium text-slate-600">{label}</span>
      <span className={`font-mono text-sm font-semibold ${color}`}>{value}</span>
    </div>
  );
}

export default function AlertDetailHeader({
  alert = {},
  onBack,
  onAction,
  onStatusChange,
}) {
  const {
    id = "ALRT-1042",
    severity = "Critical",
    riskScore = 94,
    confidence = 94,
  } = alert;

  const [status, setStatus] = useState(alert.status || "New");
  const [toast, setToast] = useState(null);
  const [toastKey, setToastKey] = useState(0);

  const availableActions = STATUS_FLOW[status] ?? [];

  function handle(key) {
    if (STATUS_NEXT[key]) {
      const next = STATUS_NEXT[key];
      setStatus(next);
      onStatusChange?.(next);
    }
    const msg = TOAST_MSGS[key];
    if (msg) {
      setToast(msg);
      setToastKey((k) => k + 1);
      setTimeout(() => setToast(null), 2800);
    }
    onAction?.(key, alert);
  }

  const riskColor =
    riskScore >= 70 ? "text-red-400"
    : riskScore >= 40 ? "text-amber-400"
    : "text-emerald-400";

  const confColor =
    confidence >= 80 ? "text-red-400"
    : confidence >= 50 ? "text-amber-400"
    : "text-blue-400";

  return (
    <div className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/95 backdrop-blur-sm">
      <style>{`
        @keyframes toastIn {
          from { opacity:0; transform:translateY(-6px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes toastOut {
          from { opacity:1; }
          to   { opacity:0; }
        }
        .sentinel-toast { animation: toastIn 0.2s ease-out; }
        @media (prefers-reduced-motion: reduce) { .sentinel-toast { animation: none; } }
      `}</style>

      {/* Toast */}
      {toast && (
        <div
          key={toastKey}
          className="sentinel-toast border-b border-emerald-500/20 bg-emerald-500/8 px-4 py-2 text-center text-xs font-medium text-emerald-400"
        >
          {toast}
        </div>
      )}

      <div className="mx-auto max-w-[1600px] px-4 py-3 sm:px-6">
        {/* Top row — back + ID + badges */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-slate-500 transition-colors hover:text-slate-300"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Alerts</span>
          </button>

          <div className="h-4 w-px bg-slate-800" />

          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="h-4 w-4 shrink-0 text-slate-500" />
            <span className="font-mono text-sm font-semibold text-slate-100">{id}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            {/* Status */}
            <span className={`inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status] || STATUS_STYLES.New}`}>
              {status === "New" && (
                <span className="h-1.5 w-1.5 rounded-full bg-red-500 motion-reduce:animate-none animate-pulse" />
              )}
              {status}
            </span>

            {/* Severity */}
            <span className={`inline-flex items-center border px-2 py-0.5 text-xs font-medium ${SEV_STYLES[severity] || SEV_STYLES.Informational}`}>
              {severity}
            </span>

            {/* Risk + Confidence */}
            <div className="hidden items-center gap-1.5 sm:flex">
              <RiskPill label="Risk" value={riskScore} color={riskColor} />
              <RiskPill label="Confidence" value={`${confidence}%`} color={confColor} />
            </div>
          </div>
        </div>

        {/* Bottom row — action buttons */}
        {availableActions.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-800/60 pt-3">
            {ACTIONS.filter((a) => availableActions.includes(a.key)).map((a) => (
              <button
                key={a.key}
                type="button"
                onClick={() => handle(a.key)}
                className={`flex items-center gap-2 border px-3 py-1.5 text-xs font-medium transition-colors ${ACTION_STYLES[a.tone]}`}
              >
                <a.icon className="h-3.5 w-3.5" />
                {a.label}
              </button>
            ))}

            {/* Extra actions always available */}
            {["create", "view-incident", "timeline", "graph"].map((key) => {
              const extra = {
                "view-incident": { icon: FolderSearch, label: "View Incident" },
                timeline:        { icon: RefreshCw,    label: "View Attack Timeline" },
                graph:           { icon: RefreshCw,    label: "View Attack Graph" },
              }[key];
              if (!extra) return null;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onAction?.(key, alert)}
                  className="flex items-center gap-2 border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:border-slate-600 hover:text-slate-200"
                >
                  <extra.icon className="h-3.5 w-3.5" />
                  {extra.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
