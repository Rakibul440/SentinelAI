import { Navigate, Route, Routes, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { ResourcePage } from './pages/ResourcePage';
import { IncidentDetailPage, DeviceDetailPage } from './pages/DetailPages';
import { SettingsPage } from './pages/SettingsPage';
import { DeployAgentPage, PolicySimulatorPage } from './pages/OperationsPages';

function NotFound() {
  return (
    <div className="not-found">
      <ShieldAlert size={30} />
      <div className="eyebrow">404 / ROUTE NOT FOUND</div>
      <h1>
        THIS SIGNAL
        <br />
        <span>DOES NOT EXIST.</span>
      </h1>
      <p>The page may have moved or the address may be incorrect.</p>
      <Link className="btn btn-primary" to="/dashboard">
        Return to dashboard
      </Link>
    </div>
  );
}
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<Navigate to="/login" replace />} />
      <Route path="/forgot-password" element={<Navigate to="/login" replace />} />
      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/monitoring" element={<ResourcePage module="monitoring" />} />
        <Route path="/devices" element={<ResourcePage module="devices" />} />
        <Route path="/devices/:id" element={<DeviceDetailPage />} />
        <Route path="/agents" element={<ResourcePage module="agents" />} />
        <Route path="/agents/deploy" element={<DeployAgentPage />} />
        <Route path="/agents/:id" element={<DeviceDetailPage />} />
        <Route path="/alerts" element={<ResourcePage module="alerts" />} />
        <Route path="/incidents" element={<ResourcePage module="incidents" />} />
        <Route path="/incidents/:id" element={<IncidentDetailPage />} />
        <Route path="/traffic" element={<ResourcePage module="traffic" />} />
        <Route path="/logs" element={<ResourcePage module="logs" />} />
        <Route path="/analytics" element={<ResourcePage module="analytics" />} />
        <Route path="/recommendations" element={<ResourcePage module="recommendations" />} />
        <Route path="/response" element={<ResourcePage module="response" />} />
        <Route path="/policies" element={<ResourcePage module="policies" />} />
        <Route path="/policies/simulator" element={<PolicySimulatorPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/settings/profile" element={<SettingsPage />} />
        <Route path="/settings/security" element={<SettingsPage />} />
        <Route path="/settings/notifications" element={<SettingsPage />} />
        <Route path="/settings/integrations" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
