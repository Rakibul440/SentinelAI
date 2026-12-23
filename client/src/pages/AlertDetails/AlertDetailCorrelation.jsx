import { Link2, AlertTriangle, FolderOpen, GitBranch } from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Alert Detail Correlation
// Component 6 of the Alert Details page.
// Shows how this alert connects to the broader threat picture —
// related alerts, related incident, correlation reason, attack chain.
// ---------------------------------------------------------------------------

const SEV_COLOR = {
  Critical: "text-red-400", High: "text-orange-400",
  Medium: "text-amber-400", Low: "text-blue-400",
};

const SEV_STYLES = {
  Critical:      "border-red-500/40 bg-red-500/10 text-red-400",
  High:          "border-orange-400/40 bg-orange-400/10 text-orange-400",
  Medium:        "border-amber-400/40 bg-amber-400/10 text-amber-400",
  Low:           "border-blue-400/40 bg-blue-400/10 text-blue-400",
  Informational: "border-slate-700 bg-slate-800/40 text-slate-500",
};

const CHAIN_STATUS = {
  "Part of Attack Chain":  { dot: "bg-red-500",    text: "text-red-400",    label: "Part of Attack Chain" },
  Correlated:              { dot: "bg-orange-400",  text: "text-orange-400", label: "Correlated" },
  Standalone:              { dot: "bg-slate-600",   text: "text-slate-500",  label: "Standalone" },
};

const DEFAULT = {
  relatedAlerts: [
    { id: "ALRT-1030", name: "Lateral movement via SSH keys", severity: "Critical" },
    { id: "ALRT-1035", name: "Large file transfer to external IP", severity: "High" },
  ],
  relatedEventsCount: 6,
  relatedIncident: {
    id: "INC-0482",
    name: "Coordinated brute-force → privilege escalation",
    severity: "Critical",
  },
  correlationReason:
    "This alert shares the same source IP (203.0.113.4) and target host (web-03.internal) with ALRT-1030. Combined with successful SSH login and subsequent privilege escalation events, the Correlation Engine has linked these alerts into incident INC-0482.",
  attackChainStatus: "Part of Attack Chain",
};

export default function AlertDetailCorrelation({ data = DEFAULT, onViewAlert, onViewIncident }) {
  const { relatedAlerts, relatedEventsCount, relatedIncident, correlationReason, attackChainStatus } = data;
  const chainCfg = CHAIN_STATUS[attackChainStatus] || CHAIN_STATUS.Standalone;

  return (
    <section className="border border-slate-800 bg-slate-900">
      <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-3">
        <GitBranch className="h-4 w-4 text-slate-500" />
        <h2 className="text-sm font-medium text-slate-200">Correlation</h2>
      </div>

      <div className="space-y-4 p-5">
        {/* Attack Chain Status */}
        <div className="flex items-center justify-between border border-slate-800 bg-slate-950 px-4 py-3">
          <span className="text-xs font-medium text-slate-500">Attack Chain Status</span>
          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${chainCfg.text}`}>
            <span className={`relative flex h-2 w-2`}>
              <span className={`absolute h-2 w-2 rounded-full ${chainCfg.dot} ${attackChainStatus === "Part of Attack Chain" ? "motion-reduce:animate-none animate-ping opacity-75" : ""}`} />
              <span className={`relative h-2 w-2 rounded-full ${chainCfg.dot}`} />
            </span>
            {chainCfg.label}
          </span>
        </div>

        {/* Correlation Reason */}
        <div className="border border-slate-800 bg-slate-950 px-4 py-3.5">
          <p className="mb-2 text-xs font-medium text-slate-500">Correlation Reason</p>
          <p className="text-xs leading-relaxed text-slate-400">{correlationReason}</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-2">
          <div className="border border-slate-800 bg-slate-950 px-4 py-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-600">Related Alerts</p>
            <p className="mt-1 font-mono text-xl font-semibold text-slate-100">{relatedAlerts.length}</p>
          </div>
          <div className="border border-slate-800 bg-slate-950 px-4 py-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-600">Related Events</p>
            <p className="mt-1 font-mono text-xl font-semibold text-slate-100">{relatedEventsCount}</p>
          </div>
        </div>

        {/* Related Alerts list */}
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">Related Alerts</p>
          {relatedAlerts.length === 0 ? (
            <p className="text-xs text-slate-600">No related alerts found.</p>
          ) : (
            <ul className="space-y-2">
              {relatedAlerts.map((a) => (
                <li
                  key={a.id}
                  onClick={() => onViewAlert?.(a)}
                  className="flex cursor-pointer items-center justify-between gap-2 border border-slate-800 bg-slate-950 px-3.5 py-2.5 transition-colors hover:border-slate-700"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertTriangle className={`h-3.5 w-3.5 shrink-0 ${SEV_COLOR[a.severity] || "text-slate-400"}`} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-200">{a.name}</p>
                      <p className="font-mono text-[11px] text-slate-600">{a.id}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 inline-flex items-center border px-2 py-0.5 text-xs font-medium ${SEV_STYLES[a.severity] || SEV_STYLES.Informational}`}>
                    {a.severity}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Related Incident */}
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">Related Incident</p>
          {!relatedIncident ? (
            <p className="text-xs text-slate-600">No related incident.</p>
          ) : (
            <div
              onClick={() => onViewIncident?.(relatedIncident)}
              className="flex cursor-pointer items-center gap-3 border border-slate-800 bg-slate-950 px-3.5 py-3 transition-colors hover:border-slate-700"
            >
              <FolderOpen className="h-4 w-4 shrink-0 text-orange-400" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-slate-200">{relatedIncident.name}</p>
                <p className="font-mono text-[11px] text-slate-500">{relatedIncident.id}</p>
              </div>
              <span className={`shrink-0 inline-flex items-center border px-2 py-0.5 text-xs font-medium ${SEV_STYLES[relatedIncident.severity] || SEV_STYLES.Informational}`}>
                {relatedIncident.severity}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
