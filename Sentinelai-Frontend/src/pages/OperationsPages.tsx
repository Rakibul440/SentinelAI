import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clipboard,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  FileArchive,
  HardDrive,
  Network,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { Seo } from '../components/common/Seo';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { useAgentRelease } from '../hooks/useApi';
import { bytes } from '../lib/format';
import type { AgentArchitecture, AgentPackageFormat } from '../types/api';

const ipSchema = z
  .string()
  .trim()
  .max(45)
  .refine((value) => {
    if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(value))
      return value.split('.').every((part) => Number(part) >= 0 && Number(part) <= 255);
    return /^[a-fA-F0-9:]{3,45}$/.test(value) && value.includes(':');
  }, 'Enter a valid IPv4 or IPv6 address.');
export function DeployAgentPage() {
  const [mode, setMode] = useState<'host' | 'gateway'>('host');
  const [architecture, setArchitecture] = useState<AgentArchitecture>('x86_64');
  const [format, setFormat] = useState<AgentPackageFormat>('deb');
  const [copied, setCopied] = useState(false);
  const releaseQuery = useAgentRelease();
  const release = releaseQuery.data?.data;
  const asset = release?.assets.find(
    (item) => item.format === format && item.architecture === architecture,
  );
  const command =
    mode === 'host'
      ? 'sudo sentinel-agent configure --mode host --control-plane https://YOUR-CONTROL-PLANE'
      : 'sudo sentinel-agent configure --mode gateway --control-plane https://YOUR-CONTROL-PLANE';
  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      toast.success('Command copied');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Clipboard access is unavailable in this browser.');
    }
  }
  const formats: { value: AgentPackageFormat; label: string; detail: string }[] = [
    { value: 'deb', label: '.DEB', detail: 'Ubuntu / Debian' },
    { value: 'rpm', label: '.RPM', detail: 'Fedora / RHEL' },
    { value: 'tar.gz', label: '.TAR.GZ', detail: 'Generic Linux archive' },
  ];
  return (
    <>
      <Seo
        title="Deploy SentinelAI agent"
        description="Download and deploy the signed SentinelAI Linux agent package."
      />
      <div className="detail-back">
        <Link to="/agents">
          <ArrowLeft size={14} /> Agent management
        </Link>
        <span>/</span>
        <span>Deploy agent</span>
      </div>
      <PageHeader
        eyebrow="INFRASTRUCTURE / ONBOARDING"
        title="Deploy an agent"
        description="One downloadable SentinelAI Agent package. Select Host or Gateway mode during configuration."
        actions={<Badge tone="info">{release?.version ?? 'RELEASE INFO'}</Badge>}
      />
      <div className="deploy-grid">
        <Panel
          title="Get the SentinelAI agent"
          subtitle="Choose a Linux package and system architecture"
        >
          <div className="release-status">
            <div className="release-status-icon">
              <Download size={17} />
            </div>
            <div>
              <b>
                {release?.product ?? 'sentinel-agent'} · {release?.version ?? 'Loading release'}
              </b>
              <span>
                {release?.channel?.toUpperCase() ?? 'RELEASE CHANNEL'} CHANNEL ·{' '}
                {release?.released_at
                  ? new Date(release.released_at).toLocaleDateString()
                  : 'PRE-RELEASE'}
              </span>
            </div>
            <Badge tone={asset?.published ? 'success' : 'warning'}>
              {asset?.published ? 'AVAILABLE' : 'NOT PUBLISHED'}
            </Badge>
          </div>
          <div className="release-controls">
            <div className="release-control-label">PACKAGE FORMAT</div>
            <div className="release-format-grid">
              {formats.map((item) => (
                <button
                  type="button"
                  key={item.value}
                  className={`release-format ${format === item.value ? 'release-format-active' : ''}`}
                  onClick={() => setFormat(item.value)}
                >
                  <FileArchive size={16} />
                  <b>{item.label}</b>
                  <span>{item.detail}</span>
                </button>
              ))}
            </div>
            <label className="form-label release-arch-label">
              SYSTEM ARCHITECTURE
              <select
                value={architecture}
                onChange={(event) => setArchitecture(event.target.value as AgentArchitecture)}
              >
                <option value="x86_64">x86_64 / AMD64</option>
                <option value="aarch64">ARM64 / AArch64</option>
              </select>
            </label>
          </div>
          <div className="release-asset">
            <div className="release-asset-main">
              <HardDrive size={17} />
              <div>
                <b>{asset?.filename ?? 'Package not available for this selection'}</b>
                <span>
                  {asset?.size_bytes ? bytes(asset.size_bytes) : 'Binary size pending'} · SHA-256{' '}
                  {asset?.sha256 ? 'verified in manifest' : 'pending publication'}
                </span>
              </div>
            </div>
            {asset?.published && asset.download_url ? (
              <a
                className="btn btn-primary btn-md"
                href={asset.download_url}
                target="_blank"
                rel="noopener noreferrer"
                download
              >
                <Download size={14} /> Download
              </a>
            ) : (
              <Button disabled variant="secondary">
                <Download size={14} /> Not available yet
              </Button>
            )}
          </div>
          {asset?.published && asset.sha256 && (
            <div className="checksum-row">
              <span>SHA-256 CHECKSUM</span>
              <code>{asset.sha256}</code>
            </div>
          )}
          {asset?.published && asset.signature_url && (
            <a
              className="signature-link"
              href={asset.signature_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ShieldCheck size={13} /> Verify package signature <ExternalLink size={11} />
            </a>
          )}
          {!asset?.published && (
            <div className="release-notice">
              <AlertTriangle size={16} />
              <p>
                <b>Installer binaries are not published yet.</b> This interface is connected to the
                typed release-manifest contract, but no real package or checksum is being
                fabricated. Once the signed release artifacts are uploaded and the backend publishes
                their URLs, the download button will activate automatically.
              </p>
            </div>
          )}
          {releaseQuery.isError && (
            <div className="form-error" role="alert">
              Release information could not be loaded. Retry later or check the control-plane API
              connection.
            </div>
          )}
        </Panel>
        <Panel
          title="Configure operating mode"
          subtitle="The same installed package supports both operating modes"
        >
          <div className="mode-selector">
            <button
              type="button"
              className={`mode-card ${mode === 'host' ? 'mode-selected' : ''}`}
              onClick={() => setMode('host')}
            >
              <Cpu size={19} />
              <b>Host mode</b>
              <span>
                Collect local authentication, system, process and service telemetry from this Linux
                server.
              </span>
              {mode === 'host' && <Check size={15} className="mode-check" />}
            </button>
            <button
              type="button"
              className={`mode-card ${mode === 'gateway' ? 'mode-selected' : ''}`}
              onClick={() => setMode('gateway')}
            >
              <Network size={19} />
              <b>Gateway mode</b>
              <span>
                Inspect gateway network flows and apply explicitly approved traffic policies.
              </span>
              {mode === 'gateway' && <Check size={15} className="mode-check" />}
            </button>
          </div>
          <div className="code-block">
            <div className="code-header">
              <span>
                <Terminal size={13} /> CONFIGURATION COMMAND
              </span>
              <button type="button" onClick={copy}>
                <Copy size={13} />
                {copied ? 'COPIED' : 'COPY'}
              </button>
            </div>
            <code>{command}</code>
            <p>
              Replace the control-plane placeholder with your verified HTTPS endpoint. Enrollment
              credentials must be provisioned separately by the backend.
            </p>
          </div>
          <div className="info-strip">
            <ShieldCheck size={17} />
            <p>
              Never embed enrollment tokens, API keys or secrets in frontend code, URLs,
              downloadable scripts or source control. Use short-lived, single-use enrollment
              credentials.
            </p>
          </div>
        </Panel>
      </div>
      <Panel
        title="Deployment checklist"
        subtitle="Complete these steps on the target Linux machine"
      >
        <div className="checklist">
          {[
            'Confirm supported Linux distribution and CPU architecture',
            'Download the package only from the trusted SentinelAI release endpoint',
            'Verify the SHA-256 checksum and package signature before installation',
            'Install the package using the distribution package manager',
            'Provision a short-lived enrollment token through the authenticated control plane',
            'Configure Host or Gateway mode and verify heartbeat, policy sync and event delivery',
          ].map((item, index) => (
            <div className="checklist-row" key={item}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <p>{item}</p>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}

export function PolicySimulatorPage() {
  const [rule, setRule] = useState('AUTH-SSH-004');
  const [source, setSource] = useState('185.220.101.42');
  const [attempts, setAttempts] = useState('42');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  function simulate() {
    setError('');
    const parsed = ipSchema.safeParse(source);
    const count = Number(attempts);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid source address.');
      return;
    }
    if (!Number.isInteger(count) || count < 1 || count > 10000) {
      setError('Attempt count must be an integer between 1 and 10,000.');
      return;
    }
    setResult(
      count >= 10 && rule === 'AUTH-SSH-004'
        ? 'MATCH — high-confidence suspicious authentication pattern.'
        : 'NO MATCH — configured threshold was not reached.',
    );
  }
  return (
    <>
      <Seo title="Policy simulator" />
      <PageHeader
        eyebrow="CONTROL / POLICY TESTING"
        title="Policy simulator"
        description="Safely test sample event attributes against demo detection logic. No policy is deployed and no response action is executed."
        actions={<Badge tone="warning">SIMULATION ONLY</Badge>}
      />
      <div className="simulator-layout">
        <Panel title="Sample event input" subtitle="Controlled test fields">
          <div className="settings-form">
            <label className="form-label">
              Detection rule
              <select value={rule} onChange={(e) => setRule(e.target.value)}>
                <option value="AUTH-SSH-004">AUTH-SSH-004 · SSH brute-force</option>
                <option value="NET-SCAN-002">NET-SCAN-002 · Port scan</option>
                <option value="HOST-PRIV-006">HOST-PRIV-006 · Privilege activity</option>
              </select>
            </label>
            <label className="form-label">
              Source IP address
              <input
                value={source}
                onChange={(e) => setSource(e.target.value.slice(0, 45))}
                maxLength={45}
                inputMode="decimal"
                autoComplete="off"
                spellCheck={false}
              />
            </label>
            <label className="form-label">
              Observed attempts
              <input
                value={attempts}
                onChange={(e) => setAttempts(e.target.value.replace(/[^0-9]/g, '').slice(0, 5))}
                inputMode="numeric"
                maxLength={5}
              />
            </label>
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <Button variant="primary" onClick={simulate}>
              <ShieldAlert size={14} /> Run simulation
            </Button>
          </div>
        </Panel>
        <Panel title="Simulation result" subtitle="Local demonstration only">
          {result ? (
            <div
              className={`simulation-result ${result.startsWith('MATCH') ? 'simulation-match' : ''}`}
            >
              <div className="simulation-result-icon">
                {result.startsWith('MATCH') ? <ShieldAlert size={22} /> : <ShieldCheck size={22} />}
              </div>
              <Badge tone={result.startsWith('MATCH') ? 'critical' : 'success'}>
                {result.startsWith('MATCH') ? 'RULE MATCHED' : 'NO MATCH'}
              </Badge>
              <h3>{result}</h3>
              <p>
                Rule: <b className="mono">{rule}</b> · Source: <b className="mono">{source}</b> ·
                Attempts: <b>{attempts}</b>
              </p>
              <small>
                Illustrative threshold logic only. The production detection engine remains
                authoritative.
              </small>
            </div>
          ) : (
            <div className="empty-state">
              <Clipboard size={22} />
              <strong>Waiting for test input</strong>
              <span>Submit the sample attributes to see a local simulation result.</span>
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
