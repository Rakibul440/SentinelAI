import { useState } from "react";
import { ClipboardList, CheckSquare, Clock, User, ChevronDown, ChevronRight, Save } from "lucide-react";

// ---------------------------------------------------------------------------
// SentinelAI — Alert Detail Investigation
// Component 8 of the Alert Details page.
// Editable analyst notes, recommended actions checklist,
// and a vertical timeline of investigation history.
// ---------------------------------------------------------------------------

const STATUS_STYLES = {
  "Not Started":  "border-slate-700 bg-slate-800/40 text-slate-500",
  "In Progress":  "border-amber-400/40 bg-amber-400/10 text-amber-400",
  Completed:      "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
};

const DEFAULT_INVESTIGATION = {
  status: "In Progress",
  analystNotes: "Confirmed brute-force from 203.0.113.4 — external IP with no prior history. Root login successful at 14:19:02. Checked for lateral movement — SSH keys may have been added. Escalating to incident.",
  recommendedActions: [
    { id: 1, text: "Block source IP 203.0.113.4 at the firewall", done: true },
    { id: 2, text: "Revoke root SSH access on web-03.internal", done: true },
    { id: 3, text: "Audit SSH authorized_keys for unauthorized entries", done: false },
    { id: 4, text: "Check for lateral movement from web-03 to other hosts", done: false },
    { id: 5, text: "Reset root credentials on all affected hosts", done: false },
    { id: 6, text: "Enable fail2ban or equivalent on all SSH-exposed hosts", done: false },
  ],
  history: [
    { id: 1, timestamp: "2026-09-15 14:22:08", analyst: "System",         action: "Alert ALRT-1042 created automatically by detection engine." },
    { id: 2, timestamp: "2026-09-15 14:25:31", analyst: "Rakibul Islam",  action: "Alert acknowledged. Starting investigation." },
    { id: 3, timestamp: "2026-09-15 14:31:02", analyst: "Rakibul Islam",  action: "Confirmed brute-force. Blocked source IP at firewall." },
    { id: 4, timestamp: "2026-09-15 14:35:18", analyst: "Rakibul Islam",  action: "Revoked root SSH access on web-03.internal. Escalated to INC-0482." },
  ],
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
        {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
      </button>
      {open && <div className="border-t border-slate-800">{children}</div>}
    </div>
  );
}

export default function AlertDetailInvestigation({ investigation = DEFAULT_INVESTIGATION }) {
  const [notes, setNotes]     = useState(investigation.analystNotes);
  const [saved, setSaved]     = useState(false);
  const [actions, setActions] = useState(investigation.recommendedActions);

  function saveNotes() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function toggleAction(id) {
    setActions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, done: !a.done } : a))
    );
  }

  const doneCount = actions.filter((a) => a.done).length;

  return (
    <section className="border border-slate-800 bg-slate-900">
      <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-3">
        <ClipboardList className="h-4 w-4 text-slate-500" />
        <h2 className="text-sm font-medium text-slate-200">Investigation</h2>
      </div>

      <div className="space-y-4 p-5">
        {/* Investigation Status */}
        <div className="flex items-center justify-between border border-slate-800 bg-slate-950 px-4 py-3">
          <span className="text-xs font-medium text-slate-500">Investigation Status</span>
          <span className={`inline-flex items-center border px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[investigation.status] || STATUS_STYLES["Not Started"]}`}>
            {investigation.status}
          </span>
        </div>

        {/* Analyst Notes */}
        <CollapseBlock title="Analyst Notes" icon={User}>
          <div className="p-3.5 space-y-2">
            <textarea
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add investigation notes..."
              className="w-full resize-none border border-slate-800 bg-slate-900 px-3 py-2.5 text-xs text-slate-300 placeholder:text-slate-600 outline-none transition-colors focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={saveNotes}
                className={`flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
                  saved
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                    : "border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600 hover:text-slate-100"
                }`}
              >
                <Save className="h-3.5 w-3.5" />
                {saved ? "Saved" : "Save Notes"}
              </button>
            </div>
          </div>
        </CollapseBlock>

        {/* Recommended Actions */}
        <CollapseBlock title={`Recommended Actions (${doneCount}/${actions.length})`} icon={CheckSquare}>
          <ul className="divide-y divide-slate-800/60">
            {actions.map((a) => (
              <li
                key={a.id}
                onClick={() => toggleAction(a.id)}
                className="flex cursor-pointer items-start gap-3 px-3.5 py-2.5 transition-colors hover:bg-slate-800/30"
              >
                <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
                  a.done ? "border-emerald-500 bg-emerald-500" : "border-slate-700 bg-slate-900"
                }`}>
                  {a.done && (
                    <svg className="h-2.5 w-2.5 text-slate-950" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6l2.5 2.5L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
                    </svg>
                  )}
                </span>
                <span className={`text-xs leading-relaxed ${a.done ? "text-slate-600 line-through" : "text-slate-300"}`}>
                  {a.text}
                </span>
              </li>
            ))}
          </ul>
          <div className="border-t border-slate-800 px-3.5 py-2">
            <div className="h-1.5 w-full overflow-hidden bg-slate-800">
              <div
                className="h-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${(doneCount / actions.length) * 100}%` }}
              />
            </div>
            <p className="mt-1 text-right text-[10px] text-slate-600">
              {doneCount}/{actions.length} completed
            </p>
          </div>
        </CollapseBlock>

        {/* Investigation History */}
        <CollapseBlock title="Investigation History" icon={Clock}>
          <ul className="relative px-3.5 py-3">
            <div className="absolute left-[1.875rem] top-3 bottom-3 w-px bg-slate-800" />
            {investigation.history.map((h, i) => (
              <li key={h.id} className="relative flex gap-4 pb-4 last:pb-0">
                <span className="relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-slate-700 bg-slate-900 font-mono text-[10px] text-slate-500">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-600">{h.timestamp}</span>
                    <span className="text-[11px] font-medium text-cyan-400">{h.analyst}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">{h.action}</p>
                </div>
              </li>
            ))}
          </ul>
        </CollapseBlock>
      </div>
    </section>
  );
}
