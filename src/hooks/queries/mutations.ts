import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAppContext } from "../useAppContext.ts";
import {
  createIssue,
  updateIssue,
  deleteIssue,
  addRelation,
  removeRelation,
} from "../../api/issues.ts";
import type {
  CreateIssueInput,
  UpdateIssueInput,
  Issue,
} from "../../types/linear.ts";
import { IssueRelationType } from "../../api/issues.ts";

export { IssueRelationType };

export function useCreateIssue() {
  const { client } = useAppContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateIssueInput) => createIssue(client, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
    },
  });
}

export function useUpdateIssue() {
  const { client } = useAppContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateIssueInput }) =>
      updateIssue(client, id, input),
    onMutate: async ({ id, input }) => {
      // Cancel in-flight queries
      await queryClient.cancelQueries({ queryKey: ["issue", id] });

      // Snapshot for rollback
      const previous = queryClient.getQueryData<Issue>(["issue", id]);

      // Optimistic update
      if (previous) {
        queryClient.setQueryData<Issue>(["issue", id], {
          ...previous,
          ...input,
        } as Issue);
      }

      return { previous };
    },
    onError: (_err, { id }, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["issue", id], context.previous);
      }
    },
    onSettled: (_data, _error, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["issue", id] });
      queryClient.invalidateQueries({ queryKey: ["issues"] });
    },
  });
}

export function useDeleteIssue() {
  const { client } = useAppContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteIssue(client, id),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
    },
  });
}

export function useCreateRelation() {
  const { client } = useAppContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      issueId,
      relatedIssueId,
      type,
    }: {
      issueId: string;
      relatedIssueId: string;
      type: IssueRelationType;
    }) => addRelation(client, issueId, relatedIssueId, type),
    onSettled: (_data, _error, { issueId, relatedIssueId }) => {
      queryClient.invalidateQueries({ queryKey: ["issue", issueId] });
      queryClient.invalidateQueries({ queryKey: ["issue", relatedIssueId] });
    },
  });
}

export function useDeleteRelation() {
  const { client } = useAppContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (relationId: string) => removeRelation(client, relationId),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
    },
  });
}
