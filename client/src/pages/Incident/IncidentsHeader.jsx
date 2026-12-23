import { FolderOpen, RefreshCw } from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Incidents Page Header
// Component 1 of the Incidents page.
// Tab toggle between "Active Incidents" and "All Incidents" drives filtering
// in IncidentListTable — lift activeTab to IncidentsPage and pass down.
// ---------------------------------------------------------------------------

const TABS = [
  { key: "active", label: "Active Incidents" },
  { key: "all",   label: "All Incidents"    },
];

export default function IncidentsHeader({
  activeTab    = "active",
  onTabChange,
  onRefresh,
  refreshing   = false,
}) {
  return (
    <div className="space-y-4">
      <style>{`
        @keyframes spinOnce { to { transform: rotate(360deg); } }
        .sentinel-spin { animation: spinOnce 0.7s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .sentinel-spin { animation: none; } }
      `}</style>

      <div className="border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-4">

          {/* Title */}
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center border border-orange-400/40 bg-orange-400/10">
              <FolderOpen className="h-4 w-4 text-orange-400" />
            </span>
            <div>
              <h1 className="text-lg font-semibold text-slate-100">Incidents</h1>
              <p className="text-xs text-slate-500">
                Investigate and manage correlated security incidents.
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            {/* Sliding tab toggle */}
            <div className="relative grid grid-cols-2 border border-slate-800 bg-slate-900 p-1">
              <div
                className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] bg-slate-800 transition-transform duration-300 ease-out ${
                  activeTab === "all" ? "translate-x-full" : "translate-x-0"
                }`}
              />
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => onTabChange?.(t.key)}
                  className={`relative z-10 px-4 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === t.key
                      ? "text-slate-100"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Refresh */}
            <button
              type="button"
              onClick={onRefresh}
              className="flex items-center gap-2 border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "sentinel-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
