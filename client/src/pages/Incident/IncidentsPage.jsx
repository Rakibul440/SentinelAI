import { useState } from "react";
import IncidentsHeader        from "./IncidentsHeader";
import IncidentOverviewStats  from "./IncidentOverviewStats";
import IncidentFilters, { DEFAULT_INCIDENT_FILTERS } from "./IncidentFilters";
import IncidentListTable      from "./IncidentListTable";
import IncidentDetailsDrawer  from "./IncidentDetailsDrawer";

// ---------------------------------------------------------------------------
// SentinelAI — Incidents Page (assembled)
// Wires all Incidents components into the full page.
// No Navbar/Footer — rendered inside your existing app shell.
// ---------------------------------------------------------------------------

const DEFAULT_INCIDENT = {
  id: "INC-0482",
  name: "Coordinated brute-force → privilege escalation",
  attackType: "Attack Chain",
  severity: "Critical",
  status: "Investigating",
  riskScore: 91,
  confidence: 89,
  firstSeen: "2026-09-15 14:02",
  lastSeen: "2026-09-15 14:35",
  stageIndex: 3,
  affectedHosts: ["web-03.internal", "app-02.internal"],
  sourceIps: ["203.0.113.4", "10.0.1.13"],
  relatedAgents: ["AGT-002", "AGT-004"],
  summary: "A coordinated attack chain originating from 203.0.113.4 — SSH brute-force against web-03 led to root access, followed by lateral movement to app-02 using harvested SSH keys. Privilege escalation detected on both hosts.",
  detectionRules: ["ssh_brute_force_detection v2.1", "lateral_movement_ssh_keys v1.0", "privilege_escalation_sudo v1.3"],
  mitreTechniques: [
    { id: "T1110.001", name: "Password Guessing", tactic: "Credential Access" },
    { id: "T1021.004", name: "SSH",               tactic: "Lateral Movement" },
    { id: "T1548.003", name: "Sudo and Sudo Caching", tactic: "Privilege Escalation" },
  ],
  relatedAlerts: [
    { id: "ALRT-1042", name: "SSH brute-force attempt", severity: "Critical" },
    { id: "ALRT-1030", name: "Lateral movement via SSH keys", severity: "Critical" },
  ],
  relatedEventsCount: 12,
};

export default function IncidentsPage() {
  const [activeTab, setActiveTab]           = useState("active");
  const [filters, setFilters]               = useState(DEFAULT_INCIDENT_FILTERS);
  const [refreshing, setRefreshing]         = useState(false);
  const [selectedIncident, setSelected]     = useState(DEFAULT_INCIDENT);
  const [drawerOpen, setDrawerOpen]         = useState(false);

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 900);
  }

  function handleViewIncident(incident) {
    setSelected(incident);
    setDrawerOpen(true);
  }

  function handleAction(key, incident) {
    if (key === "view") {
      setSelected(incident);
      setDrawerOpen(true);
    }
    // Wire timeline, graph, alerts, events to your router as needed
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <main className="mx-auto max-w-[1600px] space-y-4 p-4 sm:p-6">
        <IncidentsHeader
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />

        <IncidentOverviewStats />

        <IncidentFilters
          filters={filters}
          onChange={setFilters}
          onClear={() => setFilters(DEFAULT_INCIDENT_FILTERS)}
        />

        <IncidentListTable
          activeTab={activeTab}
          filters={filters}
          onViewIncident={handleViewIncident}
          onAction={handleAction}
        />
      </main>

      <IncidentDetailsDrawer
        incident={DEFAULT_INCIDENT}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onAction={handleAction}
      />
    </div>
  );
}
