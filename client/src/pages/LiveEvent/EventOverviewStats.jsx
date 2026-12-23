import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Zap,
  ArrowDownToLine,
  CheckCircle2,
  AlertTriangle,
  Radio,
} from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Event Overview Stats
// Component 2 of the Live Events page.
// Events Per Minute ticks up live when streaming=true.
// Suspicious Events card pulses red when count > 0.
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

function StatCard({ icon: Icon, label, value, accent, iconBg, iconBorder, pulse, suffix, live, subtext }) {
  const count = useCountUp(typeof value === "number" ? value : 0);
  return (
    <div className="group relative overflow-hidden border border-slate-800 bg-slate-900 p-4 transition-colors hover:border-slate-700">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="flex items-center justify-between">
        <span className={`flex h-8 w-8 items-center justify-center border ${iconBorder} ${iconBg} ${accent}`}>
          <Icon className="h-4 w-4" />
        </span>
        {pulse && (
          <span className="relative flex h-2 w-2">
            <span className="absolute h-2 w-2 rounded-full bg-red-500 motion-reduce:animate-none animate-ping opacity-75" />
            <span className="relative h-2 w-2 rounded-full bg-red-500" />
          </span>
        )}
        {live && !pulse && (
          <span className="relative flex h-2 w-2">
            <span className="absolute h-2 w-2 rounded-full bg-emerald-500 motion-reduce:animate-none animate-ping opacity-75" />
            <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
          </span>
        )}
      </div>
      <p className="mt-3 text-xs font-medium text-slate-500">{label}</p>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span className={`font-mono text-2xl font-semibold tabular-nums ${accent}`}>
          {typeof value === "number" ? count.toLocaleString() : value}
        </span>
        {suffix && <span className="text-xs text-slate-600">{suffix}</span>}
      </div>
      {subtext && <p className="mt-1 text-xs text-slate-600">{subtext}</p>}
    </div>
  );
}

function LiveEPMCard({ epm, streaming }) {
  const [display, setDisplay] = useState(epm);
  useEffect(() => {
    if (!streaming || prefersReducedMotion()) return;
    const id = setInterval(() => {
      setDisplay((v) => Math.max(0, v + Math.floor(Math.random() * 5) - 2));
    }, 1800);
    return () => clearInterval(id);
  }, [streaming]);

  return (
    <div className="group relative overflow-hidden border border-slate-800 bg-slate-900 p-4 transition-colors hover:border-slate-700">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="flex items-center justify-between">
        <span className="flex h-8 w-8 items-center justify-center border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
          <Zap className="h-4 w-4" />
        </span>
        {streaming && (
          <span className="relative flex h-2 w-2">
            <span className="absolute h-2 w-2 rounded-full bg-cyan-400 motion-reduce:animate-none animate-ping opacity-75" />
            <span className="relative h-2 w-2 rounded-full bg-cyan-400" />
          </span>
        )}
      </div>
      <p className="mt-3 text-xs font-medium text-slate-500">Events Per Minute</p>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span className="font-mono text-2xl font-semibold tabular-nums text-cyan-400 transition-all duration-500">
          {display.toLocaleString()}
        </span>
        <span className="text-xs text-slate-600">/min</span>
      </div>
      <p className="mt-1 text-xs text-slate-600">
        {streaming ? "Incoming rate" : "Stream paused"}
      </p>
    </div>
  );
}

export default function EventOverviewStats({
  streaming = true,
  data = {
    eventsToday: 284213,
    epm: 142,
    eventsReceived: 284213,
    eventsProcessed: 283991,
    suspiciousEvents: 47,
    connectedAgents: 17,
  },
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <StatCard
        icon={CalendarDays}
        label="Events Today"
        value={data.eventsToday}
        accent="text-slate-100"
        iconBg="bg-slate-800"
        iconBorder="border-slate-700"
        subtext="Since midnight"
      />
      <LiveEPMCard epm={data.epm} streaming={streaming} />
      <StatCard
        icon={ArrowDownToLine}
        label="Events Received"
        value={data.eventsReceived}
        accent="text-blue-400"
        iconBg="bg-blue-500/10"
        iconBorder="border-blue-500/30"
        subtext="From all agents"
      />
      <StatCard
        icon={CheckCircle2}
        label="Events Processed"
        value={data.eventsProcessed}
        accent="text-emerald-400"
        iconBg="bg-emerald-500/10"
        iconBorder="border-emerald-500/30"
        subtext="Through pipeline"
      />
      <StatCard
        icon={AlertTriangle}
        label="Suspicious Events"
        value={data.suspiciousEvents}
        accent={data.suspiciousEvents > 0 ? "text-red-400" : "text-slate-600"}
        iconBg={data.suspiciousEvents > 0 ? "bg-red-500/10" : "bg-slate-800"}
        iconBorder={data.suspiciousEvents > 0 ? "border-red-500/30" : "border-slate-700"}
        pulse={data.suspiciousEvents > 0}
        subtext="Flagged for review"
      />
      <StatCard
        icon={Radio}
        label="Connected Agents"
        value={data.connectedAgents}
        accent="text-emerald-400"
        iconBg="bg-emerald-500/10"
        iconBorder="border-emerald-500/30"
        live={true}
        subtext="Sending heartbeats"
      />
    </div>
  );
}
