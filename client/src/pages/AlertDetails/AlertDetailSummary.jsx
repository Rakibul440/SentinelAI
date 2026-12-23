import { AlertTriangle, Clock, Tag, FileSearch } from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Alert Detail Summary
// Component 2 of the Alert Details page.
// The first content section — gives the analyst the "what happened" picture
// before diving into detection rules and evidence below.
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

const DEFAULT_ALERT = {
  name: "SSH brute-force attempt",
  detectionType: "Brute Force",
  severity: "Critical",
  status: "Investigating",
  description:
    "Multiple consecutive failed SSH authentication attempts from an external IP address, followed by a successful login. This pattern is consistent with a credential-stuffing or automated brute-force attack that has resulted in unauthorized access to a production host.",
  detectionReason:
    "5 consecutive SSH LOGIN_FAILED events from 203.0.113.4 within 60 seconds, followed by a LOGIN_SUCCESS for user 'root' — matches the rule threshold for SSH brute-force detection (≥5 failures + success within 120s).",
  firstDetected: "2026-09-15 14:18:02",
  lastDetected:  "2026-09-15 14:22:08",
};

function MetaChip({ icon: Icon, label, value, valueClass = "text-slate-300" }) {
  return (
    <div className="flex items-center gap-2 border border-slate-800 bg-slate-950 px-3.5 py-2.5">
      <Icon className="h-3.5 w-3.5 shrink-0 text-slate-600" />
      <div className="min-w-0">
        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-600">{label}</p>
        <p className={`truncate text-xs font-medium ${valueClass}`}>{value}</p>
      </div>
    </div>
  );
}

export default function AlertDetailSummary({ alert = DEFAULT_ALERT }) {
  const {
    name, detectionType, severity, status,
    description, detectionReason, firstDetected, lastDetected,
  } = alert;

  return (
    <section className="border border-slate-800 bg-slate-900">
      <style>{`
        @keyframes sectionFadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .sentinel-section { animation: sectionFadeIn 0.3s ease-out; }
        @media (prefers-reduced-motion: reduce) { .sentinel-section { animation: none; } }
      `}</style>

      {/* Section header */}
      <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-3">
        <AlertTriangle className="h-4 w-4 text-slate-500" />
        <h2 className="text-sm font-medium text-slate-200">Alert Summary</h2>
      </div>

      <div className="sentinel-section p-5 space-y-5">
        {/* Alert name + badges */}
        <div className="flex flex-wrap items-start gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-slate-100">{name}</h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center border px-2 py-0.5 text-xs font-medium ${SEV_STYLES[severity] || SEV_STYLES.Informational}`}>
                {severity}
              </span>
              <span className={`inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status] || STATUS_STYLES.New}`}>
                {status === "New" && (
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500 motion-reduce:animate-none animate-pulse" />
                )}
                {status}
              </span>
              <span className="flex items-center gap-1.5 border border-slate-700 bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
                <Tag className="h-3 w-3 text-slate-600" />
                {detectionType}
              </span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="border border-slate-800 bg-slate-950 px-4 py-3.5">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <FileSearch className="h-3.5 w-3.5 text-slate-600" />
            Description
          </p>
          <p className="text-sm leading-relaxed text-slate-300">{description}</p>
        </div>

        {/* Detection Reason */}
        <div className="border border-slate-800 bg-slate-950 px-4 py-3.5">
          <p className="mb-1.5 text-xs font-medium text-slate-500">Detection Reason</p>
          <p className="text-xs leading-relaxed text-slate-400">{detectionReason}</p>
        </div>

        {/* Meta chips — timing + status */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <MetaChip
            icon={Clock}
            label="First Detected"
            value={firstDetected}
            valueClass="font-mono text-slate-300"
          />
          <MetaChip
            icon={Clock}
            label="Last Detected"
            value={lastDetected}
            valueClass="font-mono text-slate-300"
          />
          <MetaChip
            icon={AlertTriangle}
            label="Severity"
            value={severity}
            valueClass={
              severity === "Critical" ? "text-red-400"
              : severity === "High" ? "text-orange-400"
              : severity === "Medium" ? "text-amber-400"
              : "text-blue-400"
            }
          />
          <MetaChip
            icon={Tag}
            label="Status"
            value={status}
            valueClass={
              status === "New" ? "text-red-400"
              : status === "Acknowledged" ? "text-blue-400"
              : status === "Investigating" ? "text-amber-400"
              : status === "Resolved" ? "text-emerald-400"
              : "text-slate-500"
            }
          />
        </div>
      </div>
    </section>
  );
}
