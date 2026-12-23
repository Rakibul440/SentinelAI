# SentinelAI Frontend

A responsive, dark-first security operations interface for the finalized SentinelAI architecture. The frontend is built around one SentinelAI Agent package with Host and Gateway operating modes, a centralized Intelligence Server, and a browser dashboard that consumes the server API.

## Technology

- React `19.3.1` + TypeScript `7.1.2`
- Vite `8.4.5` + `@vitejs/plugin-react` `6.4.0`
- Tailwind CSS `4.3.5` through `@tailwindcss/vite` (utility-first layout and shared component primitives; custom CSS is reserved for the design system, SVG choreography and responsive visual details)
- React Router DOM for routes
- TanStack Query for server state and polling
- Zustand for lightweight UI state
- Axios for API requests
- Zod for input validation
- Motion for landing-page motion
- Lucide React for icons
- React Helmet Async for route metadata
- Sonner for notifications

Use Node.js `22.12+` (Node 22 LTS is recommended). Core package versions were checked against the npm latest tags on 23 December 2026.

## Run locally

```bash
cp .env.example .env
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

Build and preview:

```bash
npm run typecheck
npm run build
npm run preview
```

## Demo data and API integration

Demo mode is enabled by default:

```env
VITE_DEMO_MODE=true
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_APP_NAME=SentinelAI
```

When the FastAPI server is ready, set `VITE_DEMO_MODE=false` and set `VITE_API_BASE_URL` to the deployed API base URL. API calls are centralized in `src/services/api.ts`; React Query hooks are in `src/hooks/useApi.ts`.

All demo fixtures implement the same response types used by the API layer. The frontend response contract is:

```json
{
  "data": {},
  "meta": {
    "request_id": "req_01H...",
    "generated_at": "2026-12-23T10:30:00.000Z",
    "page": 1,
    "page_size": 25,
    "total": 250,
    "has_more": true,
    "source": "api"
  },
  "error": null
}
```

`meta.page`, `meta.page_size`, `meta.total` and `meta.has_more` are optional for non-paginated endpoints. `source` must be `demo` or `api`. For failures, return a stable `error` object and a suitable HTTP status:

```json
{
  "data": null,
  "meta": {
    "request_id": "req_01H...",
    "generated_at": "2026-12-23T10:30:00.000Z",
    "source": "api"
  },
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request could not be validated.",
    "details": { "field": ["A safe, user-displayable validation message."] }
  }
}
```

The authoritative TypeScript DTOs are in `src/types/api.ts`. Each resource endpoint should return the corresponding DTO inside `data`:

| Frontend resource | Proposed API endpoint | `data` type |
|---|---|---|
| Dashboard summary | `GET /dashboard/summary` | `AnalyticsSummary` |
| Devices | `GET /devices` | `Device[]` |
| Agents | `GET /agents` | `Agent[]` |
| Events | `GET /events` | `SecurityEvent[]` |
| Alerts | `GET /alerts` | `SecurityAlert[]` |
| Incidents | `GET /incidents` | `Incident[]` |
| Gateway flows | `GET /gateway/traffic` | `TrafficRecord[]` |
| Logs | `GET /logs` | `SystemLog[]` |
| Analytics | `GET /analytics/summary` | `AnalyticsSummary` |
| Recommendations | `GET /intelligence/recommendations` | `Recommendation[]` |
| Policies | `GET /policies` | `Policy[]` |
| Response actions | `GET /response/actions` | `ResponseAction[]` |
| Login | `POST /auth/login` | `{ user, session }` |

These are the first-pass frontend contract paths. Align route names, enum values and pagination semantics with the FastAPI router before connecting production data. Do not silently coerce different backend values in the UI.

## Routes

| Route | Purpose |
|---|---|
| `/` | Public landing page and animated SVG hero |
| `/login` | Sign-in screen (demo session in demo mode) |
| `/dashboard` | Security posture overview |
| `/monitoring` | Live normalized security event stream |
| `/devices` | Protected Linux devices |
| `/devices/:id` | Device details and health |
| `/agents` | Agent inventory and buffer health |
| `/agents/deploy` | Host/Gateway onboarding guide |
| `/alerts` | Alert triage |
| `/incidents` | Correlated incident queue |
| `/incidents/:id` | Incident evidence timeline |
| `/traffic` | Gateway flow inspection |
| `/logs` | Normalized host and service logs |
| `/analytics` | Security metrics |
| `/recommendations` | Explainable AI recommendations |
| `/response` | Governed response action queue |
| `/policies` | Detection and enforcement policies |
| `/policies/simulator` | Local, non-executing policy simulation |
| `/settings/*` | Workspace, profile, security, notifications and integrations |

## Project structure

```text
src/
  components/
    common/       Logo, route SEO
    layout/       Dashboard shell, sidebar, topbar
    ui/           Reusable buttons, panels, badges, tables, inputs
    visual/       Animated landing-page SVG illustration
  data/           Typed demo fixtures
  hooks/          React Query resource hooks
  lib/            Environment, formatting, validation utilities
  pages/          Route-level pages
  services/       Axios API client and demo/API switch
  store/          Zustand UI state
  types/          Backend response DTOs
  App.tsx
  main.tsx
  styles.css
```

## Security design notes

- The browser only talks to the Intelligence Server. It does not connect directly to protected Linux agents or execute host commands.
- Demo data is explicitly labeled. Demo actions are not executed against infrastructure.
- User-controlled inputs are length-limited and validated with Zod. Search values have control characters removed. React renders text as text; no `dangerouslySetInnerHTML` is used.
- Do not store access tokens, API keys, enrollment secrets or passwords in `localStorage`, `sessionStorage`, URLs or frontend source code.
- The Axios client uses credentialed requests and an XSRF cookie/header configuration. The backend must issue an appropriate CSRF cookie and validate it for state-changing requests.
- Use `Secure`, `HttpOnly` and appropriate `SameSite` cookie attributes for production session cookies. Configure CORS to exact trusted origins, not `*` with credentials.
- Enforce authorization, tenant scoping, validation, rate limits, audit logging and response approvals on the backend. Frontend controls are not security boundaries.
- `public/_headers` defines baseline security headers for Cloudflare Pages/static hosting. Review the CSP if adding OAuth popups, external assets, analytics or other integrations.
- Dashboard and application routes are marked `noindex,nofollow`; the public landing page is indexable.
- Sensitive details should be redacted server-side before sending telemetry to the browser.

## Real-time integration plan

Polling is currently used for the live-feeling demo. Replace or augment it with authenticated WebSocket/SSE channels for:

- `event.created`
- `alert.created` / `alert.updated`
- `incident.created` / `incident.updated`
- `device.heartbeat`
- `agent.health`
- `response.action.updated`

Validate every incoming message against a runtime schema before updating query cache. Reconnect with bounded exponential backoff, handle expired sessions, and never trust event payloads solely because they arrived over a socket.

## Visual system

- Carbon black, charcoal, graphite and silver surfaces.
- Amber is reserved for warnings, attention states and signal highlights.
- Green indicates healthy/approved; red indicates critical/high-risk states; blue-gray is informational.
- Display typography uses an Impact-style condensed system stack; body copy uses Inter; telemetry uses DM Mono.
- Component corner radii stay between 2px and 5px.
- Responsive layouts cover mobile, tablet and desktop; reduced-motion preferences are respected.


## Agent downloads and release publishing

The public landing page and `/agents/deploy` link to the same SentinelAI Agent package. The deployment screen supports `.deb`, `.rpm`, and `.tar.gz` assets for `x86_64` and `aarch64`, then lets an operator select Host or Gateway mode during configuration. These are package formats for one agent product, not separate Host/Gateway installers.

In demo mode, release metadata is typed but all assets are intentionally marked unpublished, so download controls remain disabled until real signed artifacts exist. In API mode, implement `GET /api/v1/agents/releases/latest` using the schema in `docs/API_CONTRACT.md`. Return HTTPS URLs, SHA-256 checksums and signature URLs only for verified published assets. The frontend validates URL schemes, filenames and checksum shape before rendering links.

Do not put enrollment tokens, API secrets or private signing material in the frontend. Issue short-lived enrollment credentials through an authenticated backend workflow after the agent package has been installed.
