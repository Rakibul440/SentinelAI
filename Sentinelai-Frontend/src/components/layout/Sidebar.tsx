import { NavLink } from 'react-router-dom';
import {
  AlertOctagon,
  BarChart3,
  Boxes,
  Bug,
  ChevronLeft,
  CircleGauge,
  GitBranch,
  Network,
  Radar,
  Settings2,
  ShieldCheck,
  Sparkles,
  TerminalSquare,
  Workflow,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { useUIStore } from '../../store/uiStore';

const groups = [
  {
    label: 'WORKSPACE',
    items: [
      { to: '/dashboard', label: 'Overview', icon: CircleGauge },
      { to: '/monitoring', label: 'Live monitoring', icon: Radar },
      { to: '/devices', label: 'Protected devices', icon: Boxes },
      { to: '/agents', label: 'Agent management', icon: ShieldCheck },
    ],
  },
  {
    label: 'INVESTIGATE',
    items: [
      { to: '/alerts', label: 'Security alerts', icon: AlertOctagon, badge: '7' },
      { to: '/incidents', label: 'Incidents', icon: Bug, badge: '3' },
      { to: '/traffic', label: 'Network traffic', icon: Network },
      { to: '/logs', label: 'System logs', icon: TerminalSquare },
      { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'CONTROL',
    items: [
      { to: '/recommendations', label: 'AI recommendations', icon: Sparkles },
      { to: '/response', label: 'Response center', icon: Workflow },
      { to: '/policies', label: 'Security policies', icon: GitBranch },
    ],
  },
];
export function Sidebar() {
  const open = useUIStore((s) => s.mobileNavOpen);
  const setOpen = useUIStore((s) => s.setMobileNavOpen);
  return (
    <>
      {open && (
        <button
          className="mobile-scrim"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <Logo />
          <button
            className="icon-button sidebar-close"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            <ChevronLeft size={17} />
          </button>
        </div>
        <div className="workspace-switch">
          <div className="workspace-avatar">NS</div>
          <div>
            <b>Northstar Systems</b>
            <span>Enterprise workspace</span>
          </div>
          <span className="workspace-caret">⌄</span>
        </div>
        <nav className="side-nav" aria-label="Main navigation">
          {groups.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-group-label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''}`}
                  >
                    <Icon size={16} strokeWidth={1.8} />
                    <span>{item.label}</span>
                    {'badge' in item && <em>{item.badge}</em>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="agent-health">
            <span className="pulse-dot" />
            <div>
              <b>Control plane healthy</b>
              <small>All systems operational</small>
            </div>
          </div>
          <NavLink to="/settings" className="nav-item" onClick={() => setOpen(false)}>
            <Settings2 size={16} />
            <span>Settings</span>
          </NavLink>
          <div className="sidebar-version">
            <span>SentinelAI</span>
            <span>v1.4.2 · DEMO</span>
          </div>
        </div>
      </aside>
    </>
  );
}
