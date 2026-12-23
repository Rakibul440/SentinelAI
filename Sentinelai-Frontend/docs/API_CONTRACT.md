# SentinelAI frontend API contract

All endpoint paths below are relative to `VITE_API_BASE_URL`. The current demo implementation returns these DTOs from `src/data/mock.ts` using the shared envelope in `src/types/api.ts`.

## Envelope

```ts
interface ApiMeta {
  request_id: string;
  generated_at: string;
  page?: number;
  page_size?: number;
  total?: number;
  has_more?: boolean;
  source: 'demo' | 'api';
}
interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}
interface ApiResponse<T> {
  data: T;
  meta: ApiMeta;
  error: ApiError | null;
}
```

## DTO ownership

`src/types/api.ts` is the frontend's initial API contract. Keep the backend OpenAPI models and these types synchronized. Recommended production practice: generate TypeScript types from the FastAPI OpenAPI schema to avoid drift.

| Endpoint | Response payload |
|---|---|
| `GET /dashboard/summary` | `AnalyticsSummary` |
| `GET /devices` | `Device[]` |
| `GET /agents` | `Agent[]` |
| `GET /events` | `SecurityEvent[]` |
| `GET /alerts` | `SecurityAlert[]` |
| `GET /incidents` | `Incident[]` |
| `GET /gateway/traffic` | `TrafficRecord[]` |
| `GET /logs` | `SystemLog[]` |
| `GET /analytics/summary` | `AnalyticsSummary` |
| `GET /intelligence/recommendations` | `Recommendation[]` |
| `GET /policies` | `Policy[]` |
| `GET /response/actions` | `ResponseAction[]` |

Pagination query parameters are not wired yet. Add a consistent backend convention (for example `?page=1&page_size=25`) before enabling pagination controls in the UI. For large event/log collections, cursor pagination is preferable to offset pagination.

## Important enum values

- Severity: `critical | high | medium | low | info`
- Health: `online | warning | offline | degraded`
- Agent mode: `host | gateway`
- Event disposition: `observed | alerted | blocked | allowed`
- Incident status: `open | investigating | contained | resolved`
- Response status: `completed | pending | failed | awaiting_approval`

Prefer stable machine enums from the backend, not display labels. Convert display labels in the UI layer.


## Agent release manifest

`GET /agents/releases/latest` returns the latest published SentinelAI Agent release. The frontend uses this contract on `/agents/deploy` and only enables downloads for assets marked as published with an HTTPS download URL.

```ts
interface AgentReleaseManifest {
  product: 'sentinel-agent';
  version: string;
  channel: 'stable' | 'beta' | 'alpha';
  released_at: string | null;
  minimum_control_plane_version: string;
  assets: Array<{
    format: 'deb' | 'rpm' | 'tar.gz';
    architecture: 'x86_64' | 'aarch64';
    filename: string;
    size_bytes: number | null;
    sha256: string | null; // 64 hexadecimal characters
    download_url: string | null; // HTTPS only
    signature_url: string | null; // HTTPS only
    published: boolean;
  }>;
  notes: string;
}
```

The demo manifest intentionally marks every binary as unpublished. Do not replace this with fake binaries or checksums. The backend should publish immutable release artifacts, SHA-256 digests and detached signatures from a trusted release pipeline. Downloads should be authorized or time-limited where appropriate; never include enrollment tokens in release URLs.
