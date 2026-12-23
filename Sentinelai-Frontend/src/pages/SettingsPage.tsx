import { useState } from 'react';
import {
  Bell,
  Building2,
  Fingerprint,
  KeyRound,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { emailSchema } from '../lib/validation';
import { Seo } from '../components/common/Seo';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';

const tabs = [
  { to: '/settings', label: 'General', icon: SlidersHorizontal },
  { to: '/settings/profile', label: 'Profile', icon: UserRound },
  { to: '/settings/security', label: 'Security', icon: KeyRound },
  { to: '/settings/notifications', label: 'Notifications', icon: Bell },
  { to: '/settings/integrations', label: 'Integrations', icon: Building2 },
];
export function SettingsPage() {
  const location = useLocation();
  const kind = location.pathname.split('/')[2] || 'general';
  const [org, setOrg] = useState('Northstar Systems');
  const [name, setName] = useState('Security Analyst');
  const [email, setEmail] = useState('analyst@northstar.example');
  const [alerts, setAlerts] = useState(true);
  const [weekly, setWeekly] = useState(false);
  const [session, setSession] = useState(true);
  const titles: Record<string, [string, string]> = {
    general: ['Workspace settings', 'Manage workspace defaults and operating preferences.'],
    profile: ['Profile settings', 'Manage your analyst profile and contact details.'],
    security: ['Security settings', 'Configure session and access-control preferences.'],
    notifications: [
      'Notification preferences',
      'Choose which security updates should reach your team.',
    ],
    integrations: ['Integrations', 'Connect approved systems to your SentinelAI workspace.'],
  };
  const [title, description] = titles[kind] ?? titles.general;
  const safeLabelSchema = (max: number) =>
    z
      .string()
      .trim()
      .min(2)
      .max(max)
      .refine(
        (value) => !/[<>\u0000-\u001F\u007F]/.test(value),
        'Use plain text without control characters or markup.',
      );
  function saveProfile() {
    const parsedName = safeLabelSchema(80).safeParse(name);
    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedName.success) {
      toast.error('Enter a valid display name.');
      return;
    }
    if (!parsedEmail.success) {
      toast.error('Enter a valid email address.');
      return;
    }
    setName(parsedName.data);
    setEmail(parsedEmail.data);
    toast.success('Profile changes saved in this demo session.');
  }
  function saveGeneral() {
    const parsed = safeLabelSchema(100).safeParse(org);
    if (!parsed.success) {
      toast.error('Enter a valid organization name.');
      return;
    }
    setOrg(parsed.data);
    toast.success('Workspace settings saved in demo state.');
  }
  return (
    <>
      <Seo title={title} />
      <PageHeader
        eyebrow="ADMINISTRATION / CONFIGURATION"
        title={title}
        description={description}
      />
      <div className="settings-layout">
        <nav className="settings-nav">
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                end={item.to === '/settings'}
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `settings-nav-item ${isActive ? 'settings-nav-active' : ''}`
                }
              >
                <Icon size={15} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="settings-content">
          {kind === 'profile' ? (
            <Panel title="Personal information" subtitle="Workspace identity">
              <div className="settings-form">
                <label className="form-label">
                  Display name
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value.slice(0, 80))}
                    maxLength={80}
                  />
                </label>
                <label className="form-label">
                  Email address
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value.slice(0, 254))}
                    maxLength={254}
                    type="email"
                  />
                </label>
                <Button variant="primary" size="sm" onClick={saveProfile}>
                  Save profile
                </Button>
              </div>
            </Panel>
          ) : kind === 'security' ? (
            <>
              <Panel title="Session protection" subtitle="Browser-side security controls">
                <div className="settings-option">
                  <div>
                    <b>Require re-authentication for response actions</b>
                    <p>
                      Ask the control plane to verify the analyst session before sensitive
                      operations.
                    </p>
                  </div>
                  <button
                    className={`toggle ${session ? 'toggle-on' : ''}`}
                    onClick={() => setSession(!session)}
                    aria-pressed={session}
                  >
                    <i />
                  </button>
                </div>
                <div className="settings-option">
                  <div>
                    <b>Enforce multi-factor authentication</b>
                    <p>
                      Production setting; enforcement must be implemented by the identity provider.
                    </p>
                  </div>
                  <BadgeLike />
                </div>
              </Panel>
              <Panel title="Security boundary" subtitle="Important deployment notes">
                <div className="info-strip">
                  <ShieldCheck size={17} />
                  <p>
                    Never store long-lived access tokens, API keys or credentials in localStorage.
                    Use secure, HttpOnly, SameSite cookies or a backend-for-frontend session design
                    where appropriate.
                  </p>
                </div>
              </Panel>
            </>
          ) : kind === 'notifications' ? (
            <Panel title="Notification channels" subtitle="Demo preference controls">
              <div className="settings-option">
                <div>
                  <b>Critical and high severity alerts</b>
                  <p>Notify the team when a high-impact detection is created.</p>
                </div>
                <button
                  className={`toggle ${alerts ? 'toggle-on' : ''}`}
                  onClick={() => setAlerts(!alerts)}
                  aria-pressed={alerts}
                >
                  <i />
                </button>
              </div>
              <div className="settings-option">
                <div>
                  <b>Weekly security summary</b>
                  <p>Receive a weekly digest of incidents and device health.</p>
                </div>
                <button
                  className={`toggle ${weekly ? 'toggle-on' : ''}`}
                  onClick={() => setWeekly(!weekly)}
                  aria-pressed={weekly}
                >
                  <i />
                </button>
              </div>
              <Button
                size="sm"
                variant="primary"
                onClick={() => toast.success('Notification preferences saved in demo state.')}
              >
                Save preferences
              </Button>
            </Panel>
          ) : kind === 'integrations' ? (
            <>
              <Panel title="Connected services" subtitle="Available integration points">
                <div className="integration-row">
                  <span className="integration-icon">
                    <Building2 size={17} />
                  </span>
                  <div>
                    <b>SentinelAI Intelligence API</b>
                    <p>Primary event, incident and policy interface.</p>
                  </div>
                  <span className="connected-state">CORE</span>
                </div>
                <div className="integration-row">
                  <span className="integration-icon">
                    <Fingerprint size={17} />
                  </span>
                  <div>
                    <b>Identity provider</b>
                    <p>OIDC / SAML integration point. Not configured in demo.</p>
                  </div>
                  <span className="integration-state">NOT CONNECTED</span>
                </div>
                <div className="integration-row">
                  <span className="integration-icon">
                    <Bell size={17} />
                  </span>
                  <div>
                    <b>Notification webhook</b>
                    <p>Outbound notifications through a server-side integration.</p>
                  </div>
                  <span className="integration-state">NOT CONNECTED</span>
                </div>
              </Panel>
            </>
          ) : (
            <>
              <Panel title="Workspace profile" subtitle="Organization and environment">
                <div className="settings-form">
                  <label className="form-label">
                    Organization name
                    <input
                      value={org}
                      onChange={(e) => setOrg(e.target.value.slice(0, 100))}
                      maxLength={100}
                    />
                  </label>
                  <div className="form-readonly">
                    <span>Workspace ID</span>
                    <b className="mono">ws-northstar-001</b>
                  </div>
                  <div className="form-readonly">
                    <span>Environment</span>
                    <b>
                      <span className="pulse-dot" /> Demo / Development
                    </b>
                  </div>
                  <Button variant="primary" size="sm" onClick={saveGeneral}>
                    Save changes
                  </Button>
                </div>
              </Panel>
              <Panel title="Appearance" subtitle="SentinelAI interface">
                <div className="form-readonly">
                  <span>Theme</span>
                  <b>Carbon / Silver</b>
                </div>
                <div className="form-readonly">
                  <span>Accent</span>
                  <b>Signal amber</b>
                </div>
                <div className="form-readonly">
                  <span>Corner radius</span>
                  <b>2–5 px</b>
                </div>
              </Panel>
            </>
          )}
        </div>
      </div>
    </>
  );
}
function BadgeLike() {
  return <span className="connected-state">IDENTITY PROVIDER</span>;
}
