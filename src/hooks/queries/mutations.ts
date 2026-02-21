import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { InfiniteData } from "@tanstack/react-query";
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
  PageInfo,
} from "../../types/linear.ts";
import { IssueRelationType } from "../../api/issues.ts";

export { IssueRelationType };

type IssuesPage = { issues: Issue[]; pageInfo: PageInfo };
type IssuesData = InfiniteData<IssuesPage, string | undefined>;

/**
 * Apply an updater to every issue in every page of the infinite query cache.
 */
function updateIssueInList(
  data: IssuesData | undefined,
  id: string,
  updater: (issue: Issue) => Issue,
): IssuesData | undefined {
  if (!data) return data;
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      issues: page.issues.map((issue) =>
        issue.id === id ? updater(issue) : issue,
      ),
    })),
  };
}

/**
 * Remove an issue from every page of the infinite query cache.
 */
function removeIssueFromList(
  data: IssuesData | undefined,
  id: string,
): IssuesData | undefined {
  if (!data) return data;
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      issues: page.issues.filter((issue) => issue.id !== id),
    })),
  };
}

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
      // Cancel in-flight queries for both detail and list
      await queryClient.cancelQueries({ queryKey: ["issue", id] });
      await queryClient.cancelQueries({ queryKey: ["issues"], exact: false });

      // Snapshot for rollback
      const previousDetail = queryClient.getQueryData<Issue>(["issue", id]);
      const previousLists = queryClient.getQueriesData<IssuesData>({
        queryKey: ["issues"],
      });

      // Optimistic update on detail cache
      if (previousDetail) {
        queryClient.setQueryData<Issue>(["issue", id], {
          ...previousDetail,
          ...input,
        } as Issue);
      }

      // Optimistic update on all list caches
      queryClient.setQueriesData<IssuesData>(
        { queryKey: ["issues"] },
        (old) =>
          updateIssueInList(old, id, (issue) => ({
            ...issue,
            ...input,
          } as Issue)),
      );

      return { previousDetail, previousLists };
    },
    onError: (_err, { id }, context) => {
      // Rollback detail
      if (context?.previousDetail) {
        queryClient.setQueryData(["issue", id], context.previousDetail);
      }
      // Rollback all list caches
      if (context?.previousLists) {
        for (const [key, data] of context.previousLists) {
          queryClient.setQueryData(key, data);
        }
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
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["issues"], exact: false });

      const previousLists = queryClient.getQueriesData<IssuesData>({
        queryKey: ["issues"],
      });

      // Optimistically remove from all list caches
      queryClient.setQueriesData<IssuesData>(
        { queryKey: ["issues"] },
        (old) => removeIssueFromList(old, id),
      );

      return { previousLists };
    },
    onError: (_err, _id, context) => {
      if (context?.previousLists) {
        for (const [key, data] of context.previousLists) {
          queryClient.setQueryData(key, data);
        }
      }
    },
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
    onMutate: async ({ issueId, relatedIssueId, type }) => {
      await queryClient.cancelQueries({ queryKey: ["issue", issueId] });

      const previousDetail = queryClient.getQueryData<Issue>(["issue", issueId]);

      // Optimistically add the relation to the detail cache
      if (previousDetail) {
        const relationType =
          type === IssueRelationType.Blocks ? "blocks" : "related";
        queryClient.setQueryData<Issue>(["issue", issueId], {
          ...previousDetail,
          relations: [
            ...previousDetail.relations,
            {
              id: `optimistic-${Date.now()}`,
              type: relationType,
              relatedIssue: {
                id: relatedIssueId,
                identifier: "...",
                title: "Loading...",
                state: null,
              },
            },
          ],
        });
      }

      return { previousDetail };
    },
    onError: (_err, { issueId }, context) => {
      if (context?.previousDetail) {
        queryClient.setQueryData(["issue", issueId], context.previousDetail);
      }
    },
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
    mutationFn: ({
      relationId,
      issueId,
    }: {
      relationId: string;
      issueId: string;
    }) => removeRelation(client, relationId),
    onMutate: async ({ relationId, issueId }) => {
      await queryClient.cancelQueries({ queryKey: ["issue", issueId] });

      const previousDetail = queryClient.getQueryData<Issue>(["issue", issueId]);

      // Optimistically remove the relation from the detail cache
      if (previousDetail) {
        queryClient.setQueryData<Issue>(["issue", issueId], {
          ...previousDetail,
          relations: previousDetail.relations.filter(
            (r) => r.id !== relationId,
          ),
        });
      }

      return { previousDetail };
    },
    onError: (_err, { issueId }, context) => {
      if (context?.previousDetail) {
        queryClient.setQueryData(["issue", issueId], context.previousDetail);
      }
    },
    onSettled: (_data, _error, { issueId }) => {
      queryClient.invalidateQueries({ queryKey: ["issue", issueId] });
      queryClient.invalidateQueries({ queryKey: ["issues"] });
    },
  });
}
