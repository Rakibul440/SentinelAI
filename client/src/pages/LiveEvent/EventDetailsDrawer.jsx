import { useState } from "react";
import { X, Shield, AlertTriangle, FolderOpen, Link2, Plus, Eye, ChevronDown, ChevronRight } from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Event Details Drawer
// Component 5 of the Live Events page.
// Slides in from the right when a row is clicked or "View Event" is chosen.
// Shows all detail fields, toggleable raw/normalized event blocks,
// and related alerts/incident.
// ---------------------------------------------------------------------------

const SEV_STYLES = {
  Critical: "border-red-500/40 bg-red-500/10 text-red-400",
  High: "border-orange-400/40 bg-orange-400/10 text-orange-400",
  Medium: "border-amber-400/40 bg-amber-400/10 text-amber-400",
  Low: "border-blue-400/40 bg-blue-400/10 text-blue-400",
  Informational: "border-slate-700 bg-slate-800/40 text-slate-500",
};

const STATUS_STYLES = {
  Normal: "border-slate-700 bg-slate-800/40 text-slate-500",
  Suspicious: "border-amber-400/30 bg-amber-400/10 text-amber-400",
  Detected: "border-orange-400/30 bg-orange-400/10 text-orange-400",
  Correlated: "border-red-500/30 bg-red-500/10 text-red-400",
  "Part of Attack Chain": "border-red-500/40 bg-red-500/15 text-red-400",
};

function InfoRow({ label, value, mono = false }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-800/60 py-2.5 last:border-b-0">
      <span className="shrink-0 text-xs text-slate-600">{label}</span>
      <span className={`max-w-[60%] break-all text-right text-xs ${mono ? "font-mono text-slate-400" : "text-slate-300"}`}>
        {value || "—"}
      </span>
    </div>
  );
}

function CollapseBlock({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-slate-800 bg-slate-950">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-medium text-slate-400 hover:text-slate-200"
      >
        {title}
        {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
      </button>
      {open && (
        <div className="border-t border-slate-800 px-3.5 py-3">
          {children}
        </div>
      )}
    </div>
  );
}

const MOCK_RAW = `{"timestamp":"2026-09-15T14:22:08Z","host":"web-03.internal","agent_id":"AGT-002","type":"authentication","src_ip":"203.0.113.4","user":"root","action":"LOGIN_FAILED","severity":"critical","pid":8821,"process":"sshd","dest_port":22}`;

const MOCK_NORMALIZED = `{
  "event_id": "EVT-1042",
  "timestamp": "2026-09-15 14:22:08",
  "agent_id": "AGT-002",
  "hostname": "web-03.internal",
  "event_type": "Authentication",
  "source_ip": "203.0.113.4",
  "destination": "10.0.1.13:22",
  "user": "root",
  "process": "sshd",
  "action": "LOGIN_FAILED",
  "severity": "Critical",
  "detection_status": "Detected"
}`;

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

export default function EventDetailsDrawer({ event = DEFAULT_EVENT, open, onClose, onAction }) {
  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} />
      )}
      <div className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-lg flex-col border-l border-slate-800 bg-slate-900 shadow-2xl shadow-black/60 transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Shield className="h-4 w-4 text-slate-500" />
            <h2 className="font-mono text-sm font-semibold text-slate-100">{event.id}</h2>
            <span className={`inline-flex items-center border px-2 py-0.5 text-xs font-medium ${SEV_STYLES[event.severity] || SEV_STYLES.Informational}`}>
              {event.severity}
            </span>
          </div>
          <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-300">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Detection status banner */}
        <div className={`border-b border-slate-800 px-5 py-2 text-xs font-medium ${event.detectionStatus === "Normal" ? "text-slate-500" : "text-amber-400"}`}>
          <span className={`inline-flex items-center border px-2 py-0.5 text-xs ${STATUS_STYLES[event.detectionStatus] || STATUS_STYLES.Normal}`}>
            {event.detectionStatus === "Part of Attack Chain" && <Link2 className="mr-1 h-2.5 w-2.5" />}
            {event.detectionStatus}
          </span>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">

          {/* Event information */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-600">Event Information</p>
            <InfoRow label="Event ID" value={event.id} mono />
            <InfoRow label="Timestamp" value={event.timestamp} mono />
            <InfoRow label="Agent ID" value={event.agentId} mono />
            <InfoRow label="Hostname" value={event.hostname} mono />
            <InfoRow label="Event Type" value={event.type} />
            <InfoRow label="Source IP" value={event.sourceIp} mono />
            <InfoRow label="Destination" value={event.destination} mono />
            <InfoRow label="User" value={event.user} mono />
            <InfoRow label="Process" value={event.process} mono />
            <InfoRow label="Action" value={event.action} mono />
            <InfoRow label="Detection" value={event.detection} />
          </div>

          {/* Raw + Normalized event blocks */}
          <div className="space-y-2 border-b border-slate-800 px-5 py-4">
            <CollapseBlock title="Raw Event">
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-400 whitespace-pre-wrap break-all">
                {MOCK_RAW}
              </pre>
            </CollapseBlock>
            <CollapseBlock title="Normalized Event" defaultOpen>
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-400 whitespace-pre-wrap">
                {MOCK_NORMALIZED}
              </pre>
            </CollapseBlock>
          </div>

          {/* Related Alerts */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Related Alerts</p>
            {(!event.relatedAlerts || event.relatedAlerts.length === 0) ? (
              <p className="text-xs text-slate-600">No related alerts.</p>
            ) : (
              <ul className="space-y-2">
                {event.relatedAlerts.map(a => (
                  <li key={a.id} className="flex items-center justify-between gap-2 border border-slate-800 bg-slate-950 px-3.5 py-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                      <span className="truncate text-xs text-slate-200">{a.name}</span>
                    </div>
                    <span className={`shrink-0 inline-flex items-center border px-2 py-0.5 text-xs ${SEV_STYLES[a.severity] || SEV_STYLES.Informational}`}>
                      {a.severity}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Related Incident */}
          <div className="border-b border-slate-800 px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Related Incident</p>
            {!event.relatedIncident ? (
              <p className="text-xs text-slate-600">No related incident.</p>
            ) : (
              <div className="flex items-center gap-2 border border-slate-800 bg-slate-950 px-3.5 py-2.5">
                <FolderOpen className="h-3.5 w-3.5 shrink-0 text-orange-400" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-200">{event.relatedIncident.name}</p>
                  <p className="font-mono text-[11px] text-slate-500">{event.relatedIncident.id}</p>
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Actions</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                { key: "view", icon: Eye, label: "View Event" },
                { key: "related", icon: Link2, label: "View Related Events" },
                { key: "alert", icon: AlertTriangle, label: "View Alert" },
                { key: "incident", icon: FolderOpen, label: "View Incident" },
                { key: "investigate", icon: Plus, label: "Add to Investigation" },
              ].map(a => (
                <button key={a.key} type="button"
                  onClick={() => onAction?.(a.key, event)}
                  className="flex items-center gap-2 border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:bg-slate-800/40 hover:text-slate-100">
                  <a.icon className="h-3.5 w-3.5 text-slate-500" />
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
