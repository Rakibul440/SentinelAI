import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';

export const useDashboard = (enabled = true) =>
  useQuery({ queryKey: ['dashboard'], queryFn: api.dashboard, enabled, refetchInterval: 30_000 });
export const useDevices = (enabled = true) =>
  useQuery({ queryKey: ['devices'], queryFn: api.devices, enabled, refetchInterval: 30_000 });
export const useAgents = (enabled = true) =>
  useQuery({ queryKey: ['agents'], queryFn: api.agents, enabled, refetchInterval: 30_000 });
export const useEvents = (enabled = true) =>
  useQuery({ queryKey: ['events'], queryFn: api.events, enabled, refetchInterval: 15_000 });
export const useAlerts = (enabled = true) =>
  useQuery({ queryKey: ['alerts'], queryFn: api.alerts, enabled, refetchInterval: 20_000 });
export const useIncidents = (enabled = true) =>
  useQuery({ queryKey: ['incidents'], queryFn: api.incidents, enabled, refetchInterval: 20_000 });
export const useTraffic = (enabled = true) =>
  useQuery({ queryKey: ['traffic'], queryFn: api.traffic, enabled, refetchInterval: 15_000 });
export const useLogs = (enabled = true) =>
  useQuery({ queryKey: ['logs'], queryFn: api.logs, enabled, refetchInterval: 15_000 });
export const useAnalytics = (enabled = true) =>
  useQuery({ queryKey: ['analytics'], queryFn: api.analytics, enabled });
export const useRecommendations = (enabled = true) =>
  useQuery({ queryKey: ['recommendations'], queryFn: api.recommendations, enabled });
export const usePolicies = (enabled = true) =>
  useQuery({ queryKey: ['policies'], queryFn: api.policies, enabled });
export const useResponseActions = (enabled = true) =>
  useQuery({ queryKey: ['response-actions'], queryFn: api.responseActions, enabled });

export const useAgentRelease = (enabled = true) =>
  useQuery({
    queryKey: ['agent-release', 'latest'],
    queryFn: api.agentRelease,
    enabled,
    staleTime: 5 * 60_000,
    retry: 1,
  });
