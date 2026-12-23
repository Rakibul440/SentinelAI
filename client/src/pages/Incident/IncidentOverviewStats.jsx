import { useEffect, useRef, useState } from "react";
import {
  FolderOpen, Flame, AlertOctagon,
  Search, CheckCircle2, ShieldAlert,
} from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Incident Overview Stats
// Component 2 of the Incidents page.
// 6 cards: Total, Critical, High Risk, Investigating, Resolved, Open.
// Critical card pulses red when count > 0. Count-up animation on mount.
// ---------------------------------------------------------------------------

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

function useCountUp(target, duration = 800) {
  const [value, setValue] = useState(prefersReducedMotion() ? target : 0);
  const raf = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) { setValue(target); return; }
    const start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    }
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);
  return value;
}

function StatCard({
  icon: Icon, label, value,
  accent, iconBg, iconBorder,
  pulse = false, highlight = false, subtext,
}) {
  const count = useCountUp(value);
  return (
    <div className={`group relative overflow-hidden border bg-slate-900 p-4 transition-colors hover:border-slate-700 ${
      highlight ? "border-red-500/30" : "border-slate-800"
    }`}>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      {highlight && <div className="absolute inset-y-0 left-0 w-0.5 bg-red-500" />}

      <div className="flex items-center justify-between">
        <span className={`flex h-8 w-8 items-center justify-center border ${iconBorder} ${iconBg} ${accent}`}>
          <Icon className="h-4 w-4" />
        </span>
        {pulse && value > 0 && (
          <span className="relative flex h-2 w-2">
            <span className="absolute h-2 w-2 rounded-full bg-red-500 motion-reduce:animate-none animate-ping opacity-75" />
            <span className="relative h-2 w-2 rounded-full bg-red-500" />
          </span>
        )}
      </div>

      <p className="mt-3 text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-0.5 font-mono text-2xl font-semibold tabular-nums ${
        value === 0 ? "text-slate-600" : accent
      }`}>
        {count}
      </p>
      {subtext && <p className="mt-1 text-xs text-slate-600">{subtext}</p>}
    </div>
  );
}

export default function IncidentOverviewStats({
  data = {
    total: 12,
    critical: 2,
    highRisk: 4,
    investigating: 5,
    resolved: 6,
    open: 7,
  },
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <StatCard
        icon={FolderOpen}
        label="Total Incidents"
        value={data.total}
        accent="text-slate-100"
        iconBg="bg-slate-800"
        iconBorder="border-slate-700"
        subtext="All time"
      />
      <StatCard
        icon={Flame}
        label="Critical"
        value={data.critical}
        accent="text-red-400"
        iconBg="bg-red-500/10"
        iconBorder="border-red-500/30"
        pulse
        highlight={data.critical > 0}
        subtext={data.critical > 0 ? "Immediate action needed" : "None active"}
      />
      <StatCard
        icon={AlertOctagon}
        label="High Risk"
        value={data.highRisk}
        accent="text-orange-400"
        iconBg="bg-orange-400/10"
        iconBorder="border-orange-400/30"
        subtext="Risk score ≥ 70"
      />
      <StatCard
        icon={Search}
        label="Investigating"
        value={data.investigating}
        accent="text-amber-400"
        iconBg="bg-amber-400/10"
        iconBorder="border-amber-400/30"
        subtext="Active investigation"
      />
      <StatCard
        icon={CheckCircle2}
        label="Resolved"
        value={data.resolved}
        accent="text-emerald-400"
        iconBg="bg-emerald-500/10"
        iconBorder="border-emerald-500/30"
        subtext="Closed successfully"
      />
      <StatCard
        icon={ShieldAlert}
        label="Open Incidents"
        value={data.open}
        accent={data.open > 0 ? "text-amber-400" : "text-emerald-400"}
        iconBg={data.open > 0 ? "bg-amber-400/10" : "bg-emerald-500/10"}
        iconBorder={data.open > 0 ? "border-amber-400/30" : "border-emerald-500/30"}
        subtext={data.open === 0 ? "No active incidents." : "New + investigating"}
      />
    </div>
  );
}
