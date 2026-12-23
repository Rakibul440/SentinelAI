import { useState } from "react";
import LiveEventsHeader from "./LiveEventsHeader";
import EventOverviewStats from "./EventOverviewStats";
import EventFilters from "./EventFilters";
import EventStream from "./EventStream";
import EventDetailsDrawer from "./EventDetailsDrawer";

// ---------------------------------------------------------------------------
// SentinelAI — Live Events Page (assembled)
// Wires all Live Events components into the full page.
// No Navbar/Footer — rendered inside your existing app shell.
// ---------------------------------------------------------------------------

const DEFAULT_FILTERS = {
  search: "",
  host: "",
  agent: "",
  eventType: "All Types",
  severity: "All Severities",
  sourceIp: "",
  user: "",
  detectionStatus: "All Statuses",
  timeRange: "Last 15 min",
};

const DEFAULT_EVENT = {
  id: "EVT-1042",
  timestamp: "2026-09-15 14:22:08",
  agentId: "AGT-002",
  hostname: "web-03.internal",
  type: "Authentication",
  sourceIp: "203.0.113.4",
  destination: "10.0.1.13:22",
  user: "root",
  process: "sshd",
  action: "LOGIN_FAILED",
  severity: "Critical",
  detection: "Rule: SSH Brute Force Detection",
  detectionStatus: "Detected",
  relatedAlerts: [{ id: "ALRT-1042", name: "SSH brute-force attempt", severity: "Critical" }],
  relatedIncident: { id: "INC-0482", name: "Coordinated brute-force → privilege escalation" },
};

export default function LiveEventsPage() {
  const [paused, setPaused] = useState(false);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [eventCount, setEventCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  function handleTogglePause() {
    setPaused(p => !p);
  }

  function handleRefresh() {
    setRefreshKey(k => k + 1);
    setPaused(false);
  }

  function handleViewEvent(ev) {
    setSelectedEvent(ev);
    setDrawerOpen(true);
  }

  function handleAction(key, ev) {
    if (key === "view") {
      setSelectedEvent(ev);
      setDrawerOpen(true);
    }
    // Wire other keys to their respective pages via your router
  }

  function handleClearFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <main className="mx-auto max-w-[1600px] space-y-4 p-4 sm:p-6">
        <LiveEventsHeader
          streaming={true}
          paused={paused}
          eventCount={eventCount}
          onTogglePause={handleTogglePause}
          onRefresh={handleRefresh}
        />

        <EventOverviewStats streaming={!paused} />

        <EventFilters
          filters={filters}
          onChange={setFilters}
          onClear={handleClearFilters}
        />

        <EventStream
          key={refreshKey}
          paused={paused}
          filters={filters}
          onViewEvent={handleViewEvent}
          onAction={handleAction}
        />
      </main>

      <EventDetailsDrawer
        event={DEFAULT_EVENT}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onAction={handleAction}
      />
    </div>
  );
}
