import { useState } from "react";
import AlertsHeader from "./AlertsHeader";
import AlertOverviewStats from "./AlertOverviewStats";
import AlertFilters, { DEFAULT_ALERT_FILTERS } from "./AlertFilters";
import AlertListTable from "./AlertListTable";
import AlertDetailsDrawer from "./AlertDetailsDrawer";

// ---------------------------------------------------------------------------
// SentinelAI — Alerts Page (assembled)
// Wires all Alerts components into the full page.
// No Navbar/Footer — rendered inside your existing app shell.
// ---------------------------------------------------------------------------

export default function AlertsPage() {
  const [activeTab, setActiveTab]       = useState("active");
  const [filters, setFilters]           = useState(DEFAULT_ALERT_FILTERS);
  const [refreshing, setRefreshing]     = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [drawerOpen, setDrawerOpen]     = useState(false);

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 900);
  }

  function handleViewAlert(alert) {
    setSelectedAlert(alert);
    setDrawerOpen(true);
  }

  function handleAction(key, alert) {
    if (key === "view") {
      setSelectedAlert(alert);
      setDrawerOpen(true);
    }
    // Wire "investigate", "incident", "related", etc. to your router
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <main className="mx-auto max-w-[1600px] space-y-4 p-4 sm:p-6">
        <AlertsHeader
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />

        <AlertOverviewStats />

        <AlertFilters
          filters={filters}
          onChange={setFilters}
          onClear={() => setFilters(DEFAULT_ALERT_FILTERS)}
        />

        <AlertListTable
          activeTab={activeTab}
          filters={filters}
          onViewAlert={handleViewAlert}
          onAction={handleAction}
        />
      </main>

      <AlertDetailsDrawer
        alert={selectedAlert}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onAction={handleAction}
      />
    </div>
  );
}
