import { useQuery } from "@tanstack/react-query";
import { useAppContext } from "../useAppContext.ts";
import {
  getTeams,
  getWorkflowStates,
  getLabels,
  getMembers,
  getProjects,
} from "../../api/metadata.ts";

const METADATA_STALE_TIME = 5 * 60 * 1000; // 5 minutes

export function useTeams() {
  const { client } = useAppContext();
  return useQuery({
    queryKey: ["teams"] as const,
    queryFn: () => getTeams(client),
    staleTime: METADATA_STALE_TIME,
  });
}

export function useWorkflowStates(teamId: string) {
  const { client } = useAppContext();
  return useQuery({
    queryKey: ["workflowStates", teamId] as const,
    queryFn: () => getWorkflowStates(client, teamId),
    staleTime: METADATA_STALE_TIME,
    enabled: !!teamId,
  });
}

export function useLabels(teamId?: string) {
  const { client } = useAppContext();
  return useQuery({
    queryKey: ["labels", teamId] as const,
    queryFn: () => getLabels(client, teamId),
    staleTime: METADATA_STALE_TIME,
  });
}

export function useMembers(teamId: string) {
  const { client } = useAppContext();
  return useQuery({
    queryKey: ["members", teamId] as const,
    queryFn: () => getMembers(client, teamId),
    staleTime: METADATA_STALE_TIME,
    enabled: !!teamId,
  });
}

export function useProjects(teamId?: string) {
  const { client } = useAppContext();
  return useQuery({
    queryKey: ["projects", teamId] as const,
    queryFn: () => getProjects(client, teamId),
    staleTime: METADATA_STALE_TIME,
  });
}
