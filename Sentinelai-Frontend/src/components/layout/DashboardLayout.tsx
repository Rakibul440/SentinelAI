import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function DashboardLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-shell">
        <Topbar />
        <main className="main-content">
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>© 2026 SentinelAI</span>
          <span>
            Intelligent cyber defense <i /> Demo environment — simulated telemetry
          </span>
        </footer>
      </div>
    </div>
  );
}
