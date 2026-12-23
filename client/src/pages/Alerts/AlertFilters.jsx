import { useState } from "react";
import { Search, SlidersHorizontal, X, ChevronDown } from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Alert Filters
// Component 3 of the Alerts page.
// Search always visible. 7 filter dropdowns collapse behind a toggle on
// mobile. Active filter badge count shown on toggle button.
// ---------------------------------------------------------------------------

const SEVERITIES = ["All Severities", "Critical", "High", "Medium", "Low", "Informational"];
const STATUSES = ["All Statuses", "New", "Acknowledged", "Investigating", "Resolved", "Dismissed"];
const DETECTION_TYPES = [
  "All Types",
  "Brute Force",
  "Anomaly Detection",
  "Privilege Escalation",
  "Data Exfiltration",
  "Lateral Movement",
  "Reconnaissance",
  "Malware",
  "Policy Violation",
];
const TIME_RANGES = [
  "Last 1 hour",
  "Last 6 hours",
  "Last 24 hours",
  "Last 7 days",
  "Last 30 days",
  "Custom",
];

const selectCls =
  "w-full appearance-none border border-slate-800 bg-slate-950 px-3 py-2 pr-7 text-xs text-slate-300 outline-none transition-colors focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 cursor-pointer";
const inputCls =
  "w-full border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-300 placeholder:text-slate-600 outline-none transition-colors focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30";

function SelectField({ label, options, value, onChange }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] font-medium uppercase tracking-wider text-slate-600">
        {label}
      </label>
      <div className="relative">
        <select
          className={selectCls}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-600" />
      </div>
    </div>
  );
}

function TextField({ label, placeholder, value, onChange }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] font-medium uppercase tracking-wider text-slate-600">
        {label}
      </label>
      <input
        type="text"
        className={inputCls}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export const DEFAULT_ALERT_FILTERS = {
  search: "",
  severity: "All Severities",
  status: "All Statuses",
  detectionType: "All Types",
  host: "",
  agent: "",
  sourceIp: "",
  timeRange: "Last 24 hours",
};

export default function AlertFilters({
  filters = DEFAULT_ALERT_FILTERS,
  onChange,
  onClear,
}) {
  const [expanded, setExpanded] = useState(false);

  const set = (key) => (val) => onChange?.({ ...filters, [key]: val });

  const activeCount = [
    filters.host,
    filters.agent,
    filters.sourceIp,
    filters.severity !== "All Severities" ? filters.severity : "",
    filters.status !== "All Statuses" ? filters.status : "",
    filters.detectionType !== "All Types" ? filters.detectionType : "",
  ].filter(Boolean).length;

  return (
    <div className="border border-slate-800 bg-slate-900">
      {/* Always-visible top bar */}
      <div className="flex items-center gap-3 px-4 py-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
          <input
            type="text"
            placeholder="Search alerts by name, host, IP, rule..."
            value={filters.search}
            onChange={(e) => set("search")(e.target.value)}
            className="w-full border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-sm text-slate-300 placeholder:text-slate-600 outline-none transition-colors focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => set("search")("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Time Range — always visible on desktop */}
        <div className="relative hidden sm:block">
          <select
            className="appearance-none border border-slate-800 bg-slate-950 py-2 pl-3 pr-8 text-sm text-slate-300 outline-none transition-colors focus:border-cyan-500 cursor-pointer"
            value={filters.timeRange}
            onChange={(e) => set("timeRange")(e.target.value)}
          >
            {TIME_RANGES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-600" />
        </div>

        {/* Filter toggle */}
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className={`relative flex items-center gap-2 border px-3 py-2 text-sm font-medium transition-colors ${
            expanded || activeCount > 0
              ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-400"
              : "border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Filters</span>
          {activeCount > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center bg-cyan-500 px-1 text-[10px] font-bold text-slate-950">
              {activeCount}
            </span>
          )}
        </button>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="hidden items-center gap-1 text-xs text-slate-500 hover:text-slate-300 sm:flex"
          >
            <X className="h-3 w-3" /> Clear
          </button>
        )}
      </div>

      {/* Expandable filters */}
      {expanded && (
        <div className="border-t border-slate-800 px-4 py-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
            <SelectField
              label="Severity"
              options={SEVERITIES}
              value={filters.severity}
              onChange={set("severity")}
            />
            <SelectField
              label="Status"
              options={STATUSES}
              value={filters.status}
              onChange={set("status")}
            />
            <SelectField
              label="Detection Type"
              options={DETECTION_TYPES}
              value={filters.detectionType}
              onChange={set("detectionType")}
            />
            <TextField
              label="Host"
              placeholder="e.g. web-03"
              value={filters.host}
              onChange={set("host")}
            />
            <TextField
              label="Agent"
              placeholder="e.g. AGT-002"
              value={filters.agent}
              onChange={set("agent")}
            />
            <TextField
              label="Source IP"
              placeholder="e.g. 203.0.113.4"
              value={filters.sourceIp}
              onChange={set("sourceIp")}
            />
            <SelectField
              label="Time Range"
              options={TIME_RANGES}
              value={filters.timeRange}
              onChange={set("timeRange")}
            />
          </div>

          {activeCount > 0 && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={onClear}
                className="text-xs text-slate-500 hover:text-slate-300"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
