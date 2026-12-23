import { useState } from "react";
import { Activity, PauseCircle, PlayCircle, RefreshCw, Radio } from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Live Events Header
// Component 1 of the Live Events page.
// Controls the stream state (live / paused) and exposes onRefresh.
// The `streaming` + `paused` state is lifted to LiveEventsPage so
// EventStream can read the same value — pass them down as props.
// ---------------------------------------------------------------------------

export default function LiveEventsHeader({
  streaming = true,
  paused = false,
  eventCount = 0,
  onTogglePause,
  onRefresh,
}) {
  const isLive = streaming && !paused;

  return (
    <div className="space-y-4">
      <style>{`
        @keyframes livePing {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes livePulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .sentinel-live-ping {
          animation: livePing 1.4s ease-out infinite;
        }
        .sentinel-live-label {
          animation: livePulse 1.4s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .sentinel-live-ping, .sentinel-live-label { animation: none; }
        }
      `}</style>

      <div className="border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          {/* Title block */}
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center border border-cyan-500/40 bg-cyan-500/10">
              <Radio className="h-4 w-4 text-cyan-400" />
            </span>
            <div>
              <h1 className="text-lg font-semibold text-slate-100">Live Events</h1>
              <p className="text-xs text-slate-500">
                Monitor security telemetry received from connected SentinelAI agents.
              </p>
            </div>
          </div>

          {/* Stream controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Live / Paused indicator */}
            <div className={`flex items-center gap-2 border px-3 py-1.5 ${
              isLive
                ? "border-red-500/30 bg-red-500/10"
                : paused
                ? "border-amber-400/30 bg-amber-400/10"
                : "border-slate-700 bg-slate-900"
            }`}>
              {isLive ? (
                <>
                  <span className="relative flex h-2 w-2">
                    <span className="sentinel-live-ping absolute h-2 w-2 rounded-full bg-red-500" />
                    <span className="relative h-2 w-2 rounded-full bg-red-500" />
                  </span>
                  <span className="sentinel-live-label text-xs font-bold tracking-widest text-red-400">
                    LIVE
                  </span>
                </>
              ) : paused ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  <span className="text-xs font-semibold text-amber-400">PAUSED</span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-slate-600" />
                  <span className="text-xs font-semibold text-slate-500">OFFLINE</span>
                </>
              )}
            </div>

            {/* Event counter */}
            {eventCount > 0 && (
              <div className="hidden items-center gap-1.5 sm:flex">
                <Activity className="h-3.5 w-3.5 text-slate-600" />
                <span className="font-mono text-xs text-slate-500">
                  {eventCount.toLocaleString()} events
                </span>
              </div>
            )}

            {/* Pause / Resume */}
            <button
              type="button"
              onClick={onTogglePause}
              className={`flex items-center gap-2 border px-3.5 py-2 text-sm font-medium transition-colors ${
                paused
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                  : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-slate-100"
              }`}
            >
              {paused ? (
                <>
                  <PlayCircle className="h-4 w-4" />
                  Resume Stream
                </>
              ) : (
                <>
                  <PauseCircle className="h-4 w-4" />
                  Pause Stream
                </>
              )}
            </button>

            {/* Refresh */}
            <button
              type="button"
              onClick={onRefresh}
              className="flex items-center gap-2 border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
          </div>
        </div>

        {/* Stream status banner */}
        {paused && (
          <div className="mt-3 flex items-center gap-2 border border-amber-400/20 bg-amber-400/5 px-4 py-2 text-xs font-medium text-amber-400">
            <PauseCircle className="h-3.5 w-3.5 shrink-0" />
            Event stream paused. New events are being buffered and will appear when you resume.
          </div>
        )}
        {!streaming && !paused && (
          <div className="mt-3 flex items-center gap-2 border border-red-500/20 bg-red-500/5 px-4 py-2 text-xs font-medium text-red-400">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            Unable to receive events. Check agent connectivity.
          </div>
        )}
      </div>
    </div>
  );
}
