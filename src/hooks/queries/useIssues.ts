import { useInfiniteQuery } from "@tanstack/react-query";
import { useAppContext } from "../useAppContext.ts";
import { getIssues } from "../../api/issues.ts";
import type { IssueFilter, Issue, PageInfo } from "../../types/linear.ts";

export function useIssues(filter: IssueFilter) {
  const { client } = useAppContext();

  return useInfiniteQuery<
    { issues: Issue[]; pageInfo: PageInfo },
    Error,
    { pages: Array<{ issues: Issue[]; pageInfo: PageInfo }> },
    readonly ["issues", IssueFilter],
    string | undefined
  >({
    queryKey: ["issues", filter] as const,
    queryFn: ({ pageParam }) =>
      getIssues(client, { ...filter, after: pageParam }),
    initialPageParam: undefined,
    getNextPageParam: (lastPage) =>
      lastPage.pageInfo.hasNextPage
        ? (lastPage.pageInfo.endCursor ?? undefined)
        : undefined,
  });
}
