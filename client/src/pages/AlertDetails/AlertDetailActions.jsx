import { useState } from "react";
import {
  CheckCheck, FolderSearch, FolderPlus, FolderOpen,
  GitBranch, Network, CheckCircle2, XCircle
} from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Alert Detail Actions
// Component 9 of the Alert Details page.
// Right-column sticky actions panel — all 8 actions, status-aware,
// with optimistic status updates and toast messages.
// ---------------------------------------------------------------------------

const STATUS_FLOW = {
  New:           ["acknowledge", "investigate", "create", "resolve", "dismiss"],
  Acknowledged:  ["investigate", "create", "view-incident", "timeline", "graph", "resolve", "dismiss"],
  Investigating: ["create", "view-incident", "timeline", "graph", "resolve", "dismiss"],
  Resolved:      ["view-incident", "timeline", "graph"],
  Dismissed:     ["view-incident", "timeline", "graph"],
};

const ALL_ACTIONS = [
  {
    key: "acknowledge",
    icon: CheckCheck,
    label: "Acknowledge Alert",
    desc: "Mark as seen and under review",
    tone: "normal",
    nextStatus: "Acknowledged",
    toast: "Alert successfully acknowledged.",
  },
  {
    key: "investigate",
    icon: FolderSearch,
    label: "Start Investigation",
    desc: "Begin formal investigation workflow",
    tone: "normal",
    nextStatus: "Investigating",
    toast: "Alert is being investigated.",
  },
  {
    key: "create",
    icon: FolderPlus,
    label: "Create Incident",
    desc: "Escalate to a new incident",
    tone: "normal",
    toast: "Incident created successfully.",
  },
  {
    key: "view-incident",
    icon: FolderOpen,
    label: "View Incident",
    desc: "Open the related incident",
    tone: "normal",
  },
  {
    key: "timeline",
    icon: GitBranch,
    label: "View Attack Timeline",
    desc: "See the full attack timeline",
    tone: "normal",
  },
  {
    key: "graph",
    icon: Network,
    label: "View Attack Graph",
    desc: "Visualize the attack graph",
    tone: "normal",
  },
  {
    key: "resolve",
    icon: CheckCircle2,
    label: "Resolve Alert",
    desc: "Mark alert as resolved",
    tone: "positive",
    nextStatus: "Resolved",
    toast: "Alert resolved.",
  },
  {
    key: "dismiss",
    icon: XCircle,
    label: "Dismiss Alert",
    desc: "Dismiss as false positive",
    tone: "danger",
    nextStatus: "Dismissed",
    toast: "Alert dismissed.",
  },
];

const TONE_STYLES = {
  normal:   "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600 hover:bg-slate-800/40 hover:text-slate-100",
  positive: "border-emerald-500/30 bg-emerald-500/8 text-emerald-400 hover:bg-emerald-500/15",
  danger:   "border-red-500/30 bg-red-500/8 text-red-400 hover:bg-red-500/15",
};

const STATUS_BADGE = {
  New:           "border-red-500/40 bg-red-500/10 text-red-400",
  Acknowledged:  "border-blue-400/40 bg-blue-400/10 text-blue-400",
  Investigating: "border-amber-400/40 bg-amber-400/10 text-amber-400",
  Resolved:      "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  Dismissed:     "border-slate-700 bg-slate-800/40 text-slate-500",
};

export default function AlertDetailActions({
  initialStatus = "New",
  onAction,
}) {
  const [status, setStatus]   = useState(initialStatus);
  const [toast, setToast]     = useState(null);
  const [toastKey, setToastKey] = useState(0);

  const available = STATUS_FLOW[status] ?? [];
  const visibleActions = ALL_ACTIONS.filter((a) => available.includes(a.key));

  function handle(action) {
    if (action.nextStatus) setStatus(action.nextStatus);
    if (action.toast) {
      setToast(action.toast);
      setToastKey((k) => k + 1);
      setTimeout(() => setToast(null), 3000);
    }
    onAction?.(action.key);
  }

  return (
    <div className="border border-slate-800 bg-slate-900">
      <style>{`
        @keyframes toastSlide {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .sentinel-toast { animation: toastSlide 0.2s ease-out; }
        @media (prefers-reduced-motion: reduce) { .sentinel-toast { animation: none; } }
      `}</style>

      {/* Toast */}
      {toast && (
        <div key={toastKey}
          className="sentinel-toast border-b border-emerald-500/20 bg-emerald-500/8 px-4 py-2.5 text-xs font-medium text-emerald-400">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <h3 className="text-sm font-medium text-slate-200">Actions</h3>
        <span className={`inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[status]}`}>
          {status === "New" && (
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 motion-reduce:animate-none animate-pulse" />
          )}
          {status}
        </span>
      </div>

      {/* Action buttons */}
      <div className="p-3 space-y-2">
        {visibleActions.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-600">
            No further actions available for this alert.
          </p>
        ) : (
          visibleActions.map((a) => (
            <button
              key={a.key}
              type="button"
              onClick={() => handle(a)}
              className={`group flex w-full items-center gap-3 border px-3.5 py-2.5 text-left transition-all ${TONE_STYLES[a.tone]}`}
            >
              <a.icon className="h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-medium">{a.label}</p>
                <p className="text-[11px] text-slate-600 group-hover:text-slate-500">
                  {a.desc}
                </p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
