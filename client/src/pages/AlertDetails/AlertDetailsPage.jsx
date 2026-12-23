import { useState } from "react";
import AlertDetailHeader       from "./AlertDetailHeader";
import AlertDetailSummary      from "./AlertDetailSummary";
import AlertDetailDetection    from "./AlertDetailDetection";
import AlertDetailSourceTarget from "./AlertDetailSourceTarget";
import AlertDetailRelatedEvents from "./AlertDetailRelatedEvents";
import AlertDetailCorrelation  from "./AlertDetailCorrelation";
import AlertDetailEvidence     from "./AlertDetailEvidence";
import AlertDetailInvestigation from "./AlertDetailInvestigation";
import AlertDetailActions      from "./AlertDetailActions";

// ---------------------------------------------------------------------------
// SentinelAI — Alert Details Page (assembled)
// Two-column layout on desktop:
//   Left (wider)  — Summary, Detection, Source/Target, Evidence, Events
//   Right         — Actions (sticky), Correlation, Investigation
// Stacks to single column on mobile.
// No Navbar/Footer — rendered inside your existing app shell.
// ---------------------------------------------------------------------------

const MOCK_ALERT = {
  id: "ALRT-1042",
  name: "SSH brute-force attempt",
  detectionType: "Brute Force",
  severity: "Critical",
  status: "Investigating",
  riskScore: 94,
  confidence: 94,
  description:
    "Multiple consecutive failed SSH authentication attempts from an external IP address, followed by a successful login. Consistent with a credential-stuffing or automated brute-force attack resulting in unauthorized root access.",
  detectionReason:
    "5 consecutive SSH LOGIN_FAILED events from 203.0.113.4 within 60 seconds, followed by LOGIN_SUCCESS for user 'root'.",
  firstDetected: "2026-09-15 14:18:02",
  lastDetected:  "2026-09-15 14:22:08",
};

export default function AlertDetailsPage({ alertId, onBack }) {
  const [status, setStatus] = useState(MOCK_ALERT.status);

  function handleAction(key) {
    // Wire to router / API calls as needed
    if (key === "view-incident") console.log("Navigate to INC-0482");
    if (key === "timeline")      console.log("Navigate to attack timeline");
    if (key === "graph")         console.log("Navigate to attack graph");
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <AlertDetailHeader
        alert={{ ...MOCK_ALERT, status }}
        onBack={onBack ?? (() => window.history.back())}
        onAction={handleAction}
        onStatusChange={setStatus}
      />

      <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Left column — main content */}
          <div className="space-y-4 lg:col-span-2">
            <AlertDetailSummary
              alert={{ ...MOCK_ALERT, status }}
            />
            <AlertDetailDetection />
            <AlertDetailSourceTarget />
            <AlertDetailEvidence />
            <AlertDetailRelatedEvents />
          </div>

          {/* Right column — actions + correlation + investigation */}
          <div className="space-y-4">
            {/* Actions panel — sticky on desktop */}
            <div className="lg:sticky lg:top-[5.5rem]">
              <AlertDetailActions
                initialStatus={status}
                onAction={handleAction}
              />
            </div>
            <AlertDetailCorrelation />
            <AlertDetailInvestigation />
          </div>
        </div>
      </div>
    </div>
  );
}
