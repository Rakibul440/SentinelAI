import { useState } from "react";
import { Radar, ChevronDown, ChevronRight, ExternalLink, Shield } from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Alert Detail Detection
// Component 3 of the Alert Details page.
// Shows the full detection rule context — what fired, why it fired,
// the raw detection logic, the attack stage, and the MITRE ATT&CK mapping.
// Detection Logic is a collapsible syntax-styled code block.
// ---------------------------------------------------------------------------

const DEFAULT_DETECTION = {
  rule: "ssh_brute_force_detection",
  ruleVersion: "v2.1",
  ruleDescription:
    "Detects repeated SSH authentication failures from the same source IP within a configurable time window, followed by a successful login. Designed to catch credential-stuffing and dictionary attacks against SSH services.",
  triggeredConditions: [
    "≥5 SSH LOGIN_FAILED events from the same source IP within 120 seconds",
    "Followed by SSH LOGIN_SUCCESS from the same source IP",
    "Target port: 22 (SSH)",
    "Source IP is not in the allowlist",
  ],
  detectionLogic: `rule ssh_brute_force_detection:
  meta:
    description: "SSH brute-force followed by successful login"
    severity: critical
    version: "2.1"

  events:
    failures = count(event.type == "SSH" AND
                     event.action == "LOGIN_FAILED" AND
                     event.src_ip == $src_ip)
               within(120s) >= 5

    success  = event.type == "SSH" AND
               event.action == "LOGIN_SUCCESS" AND
               event.src_ip == $src_ip

  condition:
    failures AND success`,
  attackStage: "Initial Access",
  mitre: {
    technique: "Brute Force",
    techniqueId: "T1110",
    subTechnique: "Password Guessing",
    subTechniqueId: "T1110.001",
    tactic: "Credential Access",
    url: "https://attack.mitre.org/techniques/T1110/001/",
  },
};

function CollapseBlock({ title, icon: Icon, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-slate-800 bg-slate-950">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
      >
        <span className="flex items-center gap-2">
          {Icon && <Icon className="h-3.5 w-3.5 text-slate-600" />}
          {title}
        </span>
        {open
          ? <ChevronDown className="h-3.5 w-3.5" />
          : <ChevronRight className="h-3.5 w-3.5" />}
      </button>
      {open && (
        <div className="border-t border-slate-800 px-3.5 py-3">
          {children}
        </div>
      )}
    </div>
  );
}

export default function AlertDetailDetection({ detection = DEFAULT_DETECTION }) {
  const {
    rule, ruleVersion, ruleDescription,
    triggeredConditions, detectionLogic,
    attackStage, mitre,
  } = detection;

  return (
    <section className="border border-slate-800 bg-slate-900">
      <style>{`
        @keyframes sectionFadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .sentinel-section { animation: sectionFadeIn 0.35s ease-out; }
        @media (prefers-reduced-motion: reduce) { .sentinel-section { animation: none; } }
      `}</style>

      <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-3">
        <Radar className="h-4 w-4 text-slate-500" />
        <h2 className="text-sm font-medium text-slate-200">Detection</h2>
      </div>

      <div className="sentinel-section space-y-4 p-5">

        {/* Rule header */}
        <div className="flex flex-wrap items-center gap-3 border border-slate-800 bg-slate-950 px-4 py-3.5">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-sm font-semibold text-cyan-400">{rule}</span>
              <span className="border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] text-cyan-400">
                {ruleVersion}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{ruleDescription}</p>
          </div>
        </div>

        {/* Triggered Conditions */}
        <div className="border border-slate-800 bg-slate-950 px-4 py-3.5">
          <p className="mb-3 text-xs font-medium text-slate-500">Triggered Conditions</p>
          <ul className="space-y-2">
            {triggeredConditions.map((cond, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border border-red-500/40 bg-red-500/10 font-mono text-[10px] text-red-400">
                  {i + 1}
                </span>
                {cond}
              </li>
            ))}
          </ul>
        </div>

        {/* Detection Logic */}
        <CollapseBlock title="Detection Logic" icon={Radar}>
          <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-400 whitespace-pre">
            <span className="text-slate-600">{/* syntax hints via color spans */}</span>
            {detectionLogic.split("\n").map((line, i) => {
              const isComment = line.trim().startsWith("//") || line.trim().startsWith("#");
              const isKey = /^\s*(rule|meta|events|condition|description|severity|version):?/.test(line);
              const isOperator = /\b(AND|OR|NOT|within|count|IF|THEN)\b/.test(line);
              return (
                <span key={i} className="block">
                  {isComment ? (
                    <span className="text-slate-600">{line}</span>
                  ) : isKey ? (
                    <span className="text-cyan-400">{line}</span>
                  ) : isOperator ? (
                    line.split(/\b(AND|OR|NOT|within|count|IF|THEN)\b/).map((part, j) =>
                      /^(AND|OR|NOT|within|count|IF|THEN)$/.test(part)
                        ? <span key={j} className="text-amber-400">{part}</span>
                        : <span key={j}>{part}</span>
                    )
                  ) : (
                    <span>{line}</span>
                  )}
                </span>
              );
            })}
          </pre>
        </CollapseBlock>

        {/* Attack Stage + MITRE */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Attack Stage */}
          <div className="border border-slate-800 bg-slate-950 px-4 py-3.5">
            <p className="mb-2 text-xs font-medium text-slate-500">Attack Stage</p>
            <span className="inline-flex items-center gap-1.5 border border-slate-700 bg-slate-800 px-3 py-1 text-sm font-medium text-slate-200">
              <Shield className="h-3.5 w-3.5 text-slate-500" />
              {attackStage}
            </span>
          </div>

          {/* MITRE ATT&CK */}
          <div className="border border-slate-800 bg-slate-950 px-4 py-3.5">
            <p className="mb-2 text-xs font-medium text-slate-500">MITRE ATT&CK</p>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs text-slate-500">{mitre.tactic}</span>
                <span className="text-slate-700">›</span>
                <span className="text-xs text-slate-300">{mitre.technique}</span>
                <span className="border border-slate-700 bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-cyan-400">
                  {mitre.techniqueId}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] text-slate-500">Sub-technique:</span>
                <span className="text-xs text-slate-400">{mitre.subTechnique}</span>
                <span className="border border-slate-700 bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-cyan-400">
                  {mitre.subTechniqueId}
                </span>
              </div>
              <a
                href={mitre.url}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300"
              >
                View on MITRE ATT&CK
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
