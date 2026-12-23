import { Link2, Eye, ArrowRight } from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Alert Detail Related Events
// Component 5 of the Alert Details page.
// Table of events that triggered or correlated with this alert.
// ---------------------------------------------------------------------------

const SEV_STYLES = {
  Critical:      "border-red-500/40 bg-red-500/10 text-red-400",
  High:          "border-orange-400/40 bg-orange-400/10 text-orange-400",
  Medium:        "border-amber-400/40 bg-amber-400/10 text-amber-400",
  Low:           "border-blue-400/40 bg-blue-400/10 text-blue-400",
  Informational: "border-slate-700 bg-slate-800/40 text-slate-500",
};

const DS_STYLES = {
  Normal:               "text-slate-500",
  Suspicious:           "text-amber-400",
  Detected:             "text-orange-400",
  Correlated:           "text-red-400",
  "Part of Attack Chain": "text-red-400",
};

const DEFAULT_EVENTS = [
  { id: "EVT-1038", timestamp: "14:18:02", type: "SSH", severity: "High",   source: "203.0.113.4", action: "LOGIN_FAILED",  detectionStatus: "Suspicious" },
  { id: "EVT-1039", timestamp: "14:18:09", type: "SSH", severity: "High",   source: "203.0.113.4", action: "LOGIN_FAILED",  detectionStatus: "Suspicious" },
  { id: "EVT-1040", timestamp: "14:18:17", type: "SSH", severity: "High",   source: "203.0.113.4", action: "LOGIN_FAILED",  detectionStatus: "Suspicious" },
  { id: "EVT-1041", timestamp: "14:18:24", type: "SSH", severity: "High",   source: "203.0.113.4", action: "LOGIN_FAILED",  detectionStatus: "Suspicious" },
  { id: "EVT-1042", timestamp: "14:18:31", type: "SSH", severity: "High",   source: "203.0.113.4", action: "LOGIN_FAILED",  detectionStatus: "Suspicious" },
  { id: "EVT-1043", timestamp: "14:19:02", type: "SSH", severity: "Critical", source: "203.0.113.4", action: "LOGIN_SUCCESS", detectionStatus: "Detected" },
];

export default function AlertDetailRelatedEvents({ events = DEFAULT_EVENTS, onViewEvent }) {
  const isEmpty = events.length === 0;

  return (
    <section className="border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
        <div className="flex items-center gap-2">
          <Link2 className="h-4 w-4 text-slate-500" />
          <h2 className="text-sm font-medium text-slate-200">Related Events</h2>
          <span className="border border-slate-700 bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
            {events.length}
          </span>
        </div>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <Link2 className="h-5 w-5 text-slate-700" />
          <p className="text-sm text-slate-500">No related events found.</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800">
                <tr className="text-slate-500">
                  <th className="px-5 py-2.5 font-medium">Event ID</th>
                  <th className="px-5 py-2.5 font-medium">Timestamp</th>
                  <th className="px-5 py-2.5 font-medium">Event Type</th>
                  <th className="px-5 py-2.5 font-medium">Severity</th>
                  <th className="px-5 py-2.5 font-medium">Source</th>
                  <th className="px-5 py-2.5 font-medium">Action</th>
                  <th className="px-5 py-2.5 font-medium">Detection Status</th>
                  <th className="px-5 py-2.5 font-medium text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {events.map((ev) => (
                  <tr key={ev.id} className="transition-colors hover:bg-slate-800/20">
                    <td className="px-5 py-2.5 font-mono text-slate-400">{ev.id}</td>
                    <td className="px-5 py-2.5 font-mono text-slate-500">{ev.timestamp}</td>
                    <td className="px-5 py-2.5 text-slate-300">{ev.type}</td>
                    <td className="px-5 py-2.5">
                      <span className={`inline-flex items-center border px-2 py-0.5 text-xs font-medium ${SEV_STYLES[ev.severity] || SEV_STYLES.Informational}`}>
                        {ev.severity}
                      </span>
                    </td>
                    <td className="px-5 py-2.5 font-mono text-slate-400">{ev.source}</td>
                    <td className="px-5 py-2.5 font-mono text-slate-400">{ev.action}</td>
                    <td className={`px-5 py-2.5 text-xs font-medium ${DS_STYLES[ev.detectionStatus] || DS_STYLES.Normal}`}>
                      {ev.detectionStatus}
                    </td>
                    <td className="px-5 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onViewEvent?.(ev)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
                      >
                        View <ArrowRight className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="divide-y divide-slate-800 md:hidden">
            {events.map((ev) => (
              <li key={ev.id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-slate-400">{ev.id}</span>
                  <span className={`inline-flex items-center border px-2 py-0.5 text-xs font-medium ${SEV_STYLES[ev.severity] || SEV_STYLES.Informational}`}>
                    {ev.severity}
                  </span>
                </div>
                <dl className="mt-2 grid grid-cols-2 gap-y-1 text-xs">
                  <dt className="text-slate-600">Time</dt>
                  <dd className="text-right font-mono text-slate-500">{ev.timestamp}</dd>
                  <dt className="text-slate-600">Type</dt>
                  <dd className="text-right text-slate-300">{ev.type}</dd>
                  <dt className="text-slate-600">Action</dt>
                  <dd className="text-right font-mono text-slate-400">{ev.action}</dd>
                  <dt className="text-slate-600">Detection</dt>
                  <dd className={`text-right text-xs font-medium ${DS_STYLES[ev.detectionStatus] || DS_STYLES.Normal}`}>
                    {ev.detectionStatus}
                  </dd>
                </dl>
                <button
                  type="button"
                  onClick={() => onViewEvent?.(ev)}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
                >
                  View Event <ArrowRight className="h-3 w-3" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
