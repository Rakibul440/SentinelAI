import { Bell, Command, Menu, Search } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useUIStore } from '../../store/uiStore';
const titles: Record<string, string> = {
  '/dashboard': 'Overview',
  '/monitoring': 'Live monitoring',
  '/devices': 'Protected devices',
  '/agents': 'Agent management',
  '/alerts': 'Security alerts',
  '/incidents': 'Incidents',
  '/traffic': 'Network traffic',
  '/logs': 'System logs',
  '/analytics': 'Analytics',
  '/recommendations': 'AI recommendations',
  '/response': 'Response center',
  '/policies': 'Security policies',
  '/settings': 'Settings',
};
export function Topbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const setMobile = useUIStore((s) => s.setMobileNavOpen);
  return (
    <header className="topbar">
      <button
        className="icon-button mobile-menu"
        onClick={() => setMobile(true)}
        aria-label="Open navigation"
      >
        <Menu size={18} />
      </button>
      <div className="topbar-context">
        <span className="topbar-root">SENTINELAI</span>
        <span className="crumb-divider">/</span>
        <span>{titles[location.pathname] || 'Workspace'}</span>
      </div>
      <div className="topbar-right">
        <button className="top-search" onClick={() => navigate('/monitoring')}>
          <Search size={14} />
          <span>Search anything</span>
          <kbd>
            <Command size={10} /> K
          </kbd>
        </button>
        <div className="topbar-divider" />
        <button
          className="icon-button notification-button"
          aria-label="Notifications"
          onClick={() => navigate('/alerts')}
        >
          <Bell size={17} />
          <i />
        </button>
        <div className="topbar-divider" />
        <button className="profile-button" onClick={() => navigate('/settings/profile')}>
          <span className="profile-avatar">SA</span>
          <span className="profile-name">
            Security Analyst<small>Administrator</small>
          </span>
          <span className="profile-caret">⌄</span>
        </button>
      </div>
    </header>
  );
}
