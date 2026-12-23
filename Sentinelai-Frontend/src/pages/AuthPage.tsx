import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Logo } from '../components/common/Logo';
import { Seo } from '../components/common/Seo';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { signInSchema } from '../lib/validation';
import { DEMO_MODE } from '../lib/env';

export function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('analyst@sentinelai.local');
  const [password, setPassword] = useState('SentinelDemo2026!');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const parsed = signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check your sign-in details.');
      return;
    }
    setBusy(true);
    try {
      await api.login(parsed.data);
      toast.success('Demo session opened');
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <Seo title="Sign in" />
      <div className="auth-side">
        <div className="auth-side-grid" />
        <div className="auth-side-content">
          <Logo />
          <div>
            <div className="eyebrow">INTELLIGENCE-LED DEFENSE</div>
            <h1>
              KNOW WHAT'S
              <br />
              <span>HAPPENING.</span>
            </h1>
            <p>One connected view across Linux hosts, gateway traffic and security incidents.</p>
          </div>
          <div className="auth-side-foot">
            <span>
              <ShieldCheck size={14} /> PRIVATE BY DESIGN
            </span>
            <span>SECURITY OPERATIONS PLATFORM</span>
          </div>
        </div>
      </div>
      <div className="auth-main">
        <Link to="/" className="back-home">
          <ArrowLeft size={14} /> Back to home
        </Link>
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <Logo />
          </div>
          <div className="eyebrow">SECURE ACCESS</div>
          <h2>Welcome back.</h2>
          <p className="auth-lead">Sign in to your SentinelAI workspace.</p>
          <form onSubmit={submit} noValidate>
            <label className="form-label">
              Work email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value.slice(0, 254))}
                maxLength={254}
                autoComplete="username"
                placeholder="you@company.com"
                required
              />
            </label>
            <label className="form-label">
              Password
              <div className="password-wrap">
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value.slice(0, 128))}
                  maxLength={128}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  aria-label={show ? 'Hide password' : 'Show password'}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={busy}
              className="auth-submit"
            >
              Sign in to workspace <LockKeyhole size={15} />
            </Button>
          </form>
          <div className="auth-demo-note">
            {DEMO_MODE && <span className="demo-pill">DEMO MODE</span>}
            <p>
              {DEMO_MODE
                ? 'Sample workspace access is enabled. This demo does not persist credentials or create a real server session.'
                : 'Credentials are sent to the configured API. Production deployments must enforce HTTPS, server-side authentication and session controls.'}
            </p>
          </div>
          <div className="auth-security">
            <ShieldCheck size={15} /> Prefer Secure, HttpOnly session cookies; never persist
            long-lived secrets in browser storage.
          </div>
        </div>
        <div className="auth-copyright">© 2026 SentinelAI · Secure operations workspace</div>
      </div>
    </div>
  );
}
