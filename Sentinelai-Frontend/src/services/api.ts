import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import { API_BASE_URL, DEMO_MODE } from '../lib/env';
import {
  agents,
  alerts,
  analytics,
  devices,
  events,
  incidents,
  logs,
  policies,
  recommendations,
  responseActions,
  traffic,
} from '../data/mock';
import type {
  Agent,
  AgentReleaseManifest,
  AnalyticsSummary,
  ApiResponse,
  Device,
  Incident,
  Policy,
  Recommendation,
  ResponseAction,
  SecurityAlert,
  SecurityEvent,
  SystemLog,
  TrafficRecord,
} from '../types/api';
import { z } from 'zod';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12_000,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'sentinel_csrf',
  xsrfHeaderName: 'X-CSRF-Token',
  headers: { Accept: 'application/json' },
});

client.interceptors.request.use((config) => {
  // Production auth should use a Secure, HttpOnly session cookie where possible.
  // Never place credentials, bearer tokens or secrets in query strings or localStorage.
  return config;
});
client.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const safeMessage =
      status === 401
        ? 'Your session is no longer valid.'
        : status === 403
          ? 'You do not have permission to perform this action.'
          : status
            ? 'The server could not complete this request.'
            : 'Unable to reach the SentinelAI API.';
    return Promise.reject(new Error(safeMessage));
  },
);

const apiEnvelopeSchema = z
  .object({
    data: z.unknown(),
    meta: z
      .object({
        request_id: z.string().min(1).max(120),
        generated_at: z.string().min(20).max(40),
        page: z.number().int().positive().optional(),
        page_size: z.number().int().positive().optional(),
        total: z.number().int().nonnegative().optional(),
        has_more: z.boolean().optional(),
        source: z.enum(['demo', 'api']),
      })
      .strict(),
    error: z
      .object({
        code: z.string().min(1).max(80),
        message: z.string().min(1).max(300),
        details: z.record(z.string(), z.array(z.string().max(300))).optional(),
      })
      .strict()
      .nullable(),
  })
  .strict();

function parseApiEnvelope<T>(input: unknown): ApiResponse<T> {
  const parsed = apiEnvelopeSchema.safeParse(input);
  if (!parsed.success || parsed.data.error !== null || parsed.data.meta.source !== 'api') {
    throw new Error('The API returned a response that does not match the SentinelAI contract.');
  }
  return parsed.data as ApiResponse<T>;
}

const agentReleaseManifestSchema = z
  .object({
    product: z.literal('sentinel-agent'),
    version: z.string().min(1).max(40),
    channel: z.enum(['stable', 'beta', 'alpha']),
    released_at: z.string().datetime().nullable(),
    minimum_control_plane_version: z.string().min(1).max(40),
    assets: z
      .array(
        z
          .object({
            format: z.enum(['deb', 'rpm', 'tar.gz']),
            architecture: z.enum(['x86_64', 'aarch64']),
            filename: z.string().min(1).max(180),
            size_bytes: z.number().int().positive().nullable(),
            sha256: z
              .string()
              .regex(/^[a-fA-F0-9]{64}$/)
              .nullable(),
            download_url: z.string().url().nullable(),
            signature_url: z.string().url().nullable(),
            published: z.boolean(),
          })
          .strict(),
      )
      .max(24),
    notes: z.string().max(2000),
  })
  .strict();

function envelope<T>(data: T): ApiResponse<T> {
  const requestId =
    typeof globalThis.crypto?.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `demo-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  return {
    data,
    meta: { request_id: requestId, generated_at: new Date().toISOString(), source: 'demo' },
    error: null,
  };
}
async function request<T>(
  path: string,
  fallback: T,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<T>> {
  if (DEMO_MODE) return envelope(fallback);
  const response = await client.get<unknown>(path, config);
  return parseApiEnvelope<T>(response.data);
}

export const api = {
  dashboard: () => request('/dashboard/summary', analytics),
  devices: () => request<Device[]>('/devices', devices),
  agents: () => request<Agent[]>('/agents', agents),
  events: () => request<SecurityEvent[]>('/events', events),
  alerts: () => request<SecurityAlert[]>('/alerts', alerts),
  incidents: () => request<Incident[]>('/incidents', incidents),
  traffic: () => request<TrafficRecord[]>('/gateway/traffic', traffic),
  logs: () => request<SystemLog[]>('/logs', logs),
  analytics: () => request<AnalyticsSummary>('/analytics/summary', analytics),
  recommendations: () =>
    request<Recommendation[]>('/intelligence/recommendations', recommendations),
  policies: () => request<Policy[]>('/policies', policies),
  responseActions: () => request<ResponseAction[]>('/response/actions', responseActions),
  agentRelease: async () => {
    const demoManifest: AgentReleaseManifest = {
      product: 'sentinel-agent',
      version: '0.1.0-alpha',
      channel: 'alpha',
      released_at: null,
      minimum_control_plane_version: '0.1.0',
      assets: [
        {
          format: 'deb',
          architecture: 'x86_64',
          filename: 'sentinel-agent_0.1.0-alpha_amd64.deb',
          size_bytes: null,
          sha256: null,
          download_url: null,
          signature_url: null,
          published: false,
        },
        {
          format: 'deb',
          architecture: 'aarch64',
          filename: 'sentinel-agent_0.1.0-alpha_arm64.deb',
          size_bytes: null,
          sha256: null,
          download_url: null,
          signature_url: null,
          published: false,
        },
        {
          format: 'rpm',
          architecture: 'x86_64',
          filename: 'sentinel-agent-0.1.0-alpha.x86_64.rpm',
          size_bytes: null,
          sha256: null,
          download_url: null,
          signature_url: null,
          published: false,
        },
        {
          format: 'rpm',
          architecture: 'aarch64',
          filename: 'sentinel-agent-0.1.0-alpha.aarch64.rpm',
          size_bytes: null,
          sha256: null,
          download_url: null,
          signature_url: null,
          published: false,
        },
        {
          format: 'tar.gz',
          architecture: 'x86_64',
          filename: 'sentinel-agent-0.1.0-alpha-linux-x86_64.tar.gz',
          size_bytes: null,
          sha256: null,
          download_url: null,
          signature_url: null,
          published: false,
        },
        {
          format: 'tar.gz',
          architecture: 'aarch64',
          filename: 'sentinel-agent-0.1.0-alpha-linux-aarch64.tar.gz',
          size_bytes: null,
          sha256: null,
          download_url: null,
          signature_url: null,
          published: false,
        },
      ],
      notes: 'Preview release metadata only. No installer binaries have been published yet.',
    };
    if (DEMO_MODE) return envelope(demoManifest);
    const response = await client.get<unknown>('/agents/releases/latest');
    const parsed = parseApiEnvelope<unknown>(response.data);
    const manifest = agentReleaseManifestSchema.safeParse(parsed.data);
    if (!manifest.success)
      throw new Error('The API returned an invalid SentinelAI release manifest.');
    const validAssets = manifest.data.assets.every((asset) => {
      const validUrl = (value: string | null) =>
        value === null || (value.startsWith('https://') && value.length <= 2048);
      return (
        validUrl(asset.download_url) &&
        validUrl(asset.signature_url) &&
        /^[a-zA-Z0-9._+-]{1,180}$/.test(asset.filename) &&
        (asset.sha256 === null || /^[a-fA-F0-9]{64}$/.test(asset.sha256))
      );
    });
    if (!validAssets)
      throw new Error('The release manifest contains an unsafe or invalid asset reference.');
    return { ...parsed, data: manifest.data as AgentReleaseManifest };
  },
  async login(payload: { email: string; password: string }) {
    if (DEMO_MODE)
      return envelope({
        user: {
          id: 'usr-demo-01',
          name: 'Security Analyst',
          email: payload.email,
          role: 'admin' as const,
          organization: 'Northstar Systems',
        },
        session: { authenticated: true, mode: 'demo' as const },
      });
    const response = await client.post<unknown>('/auth/login', payload);
    return parseApiEnvelope<{
      user: {
        id: string;
        name: string;
        email: string;
        role: 'admin' | 'analyst' | 'viewer';
        organization: string;
      };
      session: { authenticated: boolean };
    }>(response.data);
  },
};
