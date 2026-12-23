import { ArrowRight, Server, Radio, User, Cpu, Network } from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Alert Detail Source & Target
// Component 4 of the Alert Details page.
// Visual source → target connection row + full field breakdown beneath.
// ---------------------------------------------------------------------------

const DEFAULT = {
  sourceIp: "203.0.113.4",
  sourcePort: "49812",
  destinationIp: "10.0.1.13",
  destinationPort: "22",
  host: "web-03.internal",
  agent: "AGT-002",
  user: "root",
  process: "sshd",
};

function Field({ icon: Icon, label, value, mono = false }) {
  return (
    <div className="flex items-center gap-3 border border-slate-800 bg-slate-950 px-4 py-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-slate-800 bg-slate-900 text-slate-500">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-600">{label}</p>
        <p className={`truncate text-xs ${mono ? "font-mono text-slate-300" : "text-slate-300"}`}>
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

export default function AlertDetailSourceTarget({ data = DEFAULT }) {
  const { sourceIp, sourcePort, destinationIp, destinationPort, host, agent, user, process: proc } = data;

  return (
    <section className="border border-slate-800 bg-slate-900">
      <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-3">
        <Network className="h-4 w-4 text-slate-500" />
        <h2 className="text-sm font-medium text-slate-200">Source & Target</h2>
      </div>

      <div className="p-5 space-y-4">
        {/* Visual connection diagram */}
        <div className="flex items-center gap-2 border border-slate-800 bg-slate-950 p-4">
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-600">Source</p>
            <p className="mt-1 font-mono text-sm font-semibold text-red-400">{sourceIp}</p>
            <p className="font-mono text-xs text-slate-600">:{sourcePort}</p>
          </div>
          <div className="flex shrink-0 flex-col items-center gap-1 px-4">
            <div className="flex items-center gap-1">
              <div className="h-px w-8 bg-slate-700 sm:w-16" />
              <ArrowRight className="h-4 w-4 text-cyan-500" />
              <div className="h-px w-8 bg-slate-700 sm:w-16" />
            </div>
            <span className="border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-500">
              SSH / TCP
            </span>
          </div>
          <div className="flex-1 min-w-0 text-right">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-600">Target</p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-200">{destinationIp}</p>
            <p className="font-mono text-xs text-slate-600">:{destinationPort}</p>
          </div>
        </div>

        {/* Field grid */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <Field icon={Server}  label="Host"    value={host}  mono />
          <Field icon={Radio}   label="Agent"   value={agent} mono />
          <Field icon={User}    label="User"    value={user}  mono />
          <Field icon={Cpu}     label="Process" value={proc}  mono />
        </div>

        {/* Full network detail */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: "Source IP",   value: sourceIp },
            { label: "Source Port", value: sourcePort },
            { label: "Dest IP",     value: destinationIp },
            { label: "Dest Port",   value: destinationPort },
          ].map(({ label, value }) => (
            <div key={label} className="border border-slate-800 bg-slate-950 px-3 py-2.5">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-600">{label}</p>
              <p className="mt-0.5 font-mono text-xs text-slate-300">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
