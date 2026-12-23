import { useState } from "react";
import { FileText, ChevronDown, ChevronRight, Copy, Check } from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Alert Detail Evidence
// Component 7 of the Alert Details page.
// Collapsible blocks for raw event, normalized event, log source info,
// and relevant log entries. Each code block has a copy button.
// ---------------------------------------------------------------------------

const RAW_EVENT = `{"timestamp":"2026-09-15T14:19:02Z","host":"web-03.internal","agent_id":"AGT-002","type":"authentication","src_ip":"203.0.113.4","src_port":49812,"dst_ip":"10.0.1.13","dst_port":22,"user":"root","action":"LOGIN_SUCCESS","severity":"critical","pid":8821,"process":"sshd","attempts":5}`;

const NORMALIZED_EVENT = `{
  "event_id": "EVT-1043",
  "timestamp": "2026-09-15 14:19:02",
  "agent_id": "AGT-002",
  "hostname": "web-03.internal",
  "event_type": "Authentication",
  "src_ip": "203.0.113.4",
  "src_port": 49812,
  "dst_ip": "10.0.1.13",
  "dst_port": 22,
  "user": "root",
  "process": "sshd",
  "action": "LOGIN_SUCCESS",
  "severity": "Critical",
  "detection_status": "Detected",
  "prior_failures": 5
}`;

const LOG_ENTRIES = `Sep 15 14:18:02 web-03 sshd[8821]: Failed password for root from 203.0.113.4 port 49801 ssh2
Sep 15 14:18:09 web-03 sshd[8821]: Failed password for admin from 203.0.113.4 port 49804 ssh2
Sep 15 14:18:17 web-03 sshd[8821]: Failed password for ubuntu from 203.0.113.4 port 49807 ssh2
Sep 15 14:18:24 web-03 sshd[8821]: Failed password for deploy from 203.0.113.4 port 49809 ssh2
Sep 15 14:18:31 web-03 sshd[8821]: Failed password for root from 203.0.113.4 port 49811 ssh2
Sep 15 14:19:02 web-03 sshd[8821]: Accepted password for root from 203.0.113.4 port 49812 ssh2
Sep 15 14:19:02 web-03 sshd[8821]: pam_unix(sshd:session): session opened for user root by (uid=0)`;

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="flex items-center gap-1 border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
    >
      {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function CodeBlock({ title, content, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-slate-800 bg-slate-950">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
      >
        <span>{title}</span>
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          {open && <CopyButton text={content} />}
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </div>
      </button>
      {open && (
        <div className="border-t border-slate-800 p-3.5">
          <pre className="overflow-x-auto whitespace-pre-wrap break-all font-mono text-[11px] leading-relaxed text-slate-400">
            {content}
          </pre>
        </div>
      )}
    </div>
  );
}

export default function AlertDetailEvidence({
  rawEvent = RAW_EVENT,
  normalizedEvent = NORMALIZED_EVENT,
  logSource = "Auth Log — /var/log/auth.log",
  logEntries = LOG_ENTRIES,
}) {
  return (
    <section className="border border-slate-800 bg-slate-900">
      <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-3">
        <FileText className="h-4 w-4 text-slate-500" />
        <h2 className="text-sm font-medium text-slate-200">Evidence</h2>
      </div>

      <div className="space-y-3 p-5">
        {/* Log Source */}
        <div className="flex items-center gap-3 border border-slate-800 bg-slate-950 px-4 py-2.5">
          <FileText className="h-3.5 w-3.5 shrink-0 text-slate-600" />
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-600">Log Source</p>
            <p className="font-mono text-xs text-slate-300">{logSource}</p>
          </div>
        </div>

        <CodeBlock title="Relevant Log Entries" content={logEntries} defaultOpen={true} />
        <CodeBlock title="Normalized Event" content={normalizedEvent} defaultOpen={false} />
        <CodeBlock title="Raw Event" content={rawEvent} defaultOpen={false} />
      </div>
    </section>
  );
}
