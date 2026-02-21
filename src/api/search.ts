import type { LinearClient } from "@linear/sdk";
import type { Issue, IssueFilter } from "../types/linear.ts";
import { getIssues } from "./issues.ts";

export { searchIssues } from "./metadata.ts";

export interface UserFacingFilter {
  team?: string;     // team ID
  status?: string;   // state ID
  priority?: number; // 0-4
  assignee?: string; // user ID
  label?: string;    // label ID
  search?: string;   // text search
  project?: string;  // project ID
}

/**
 * Converts user-facing filter options into an IssueFilter for the SDK.
 */
export function buildFilter(options: UserFacingFilter): IssueFilter {
  const filter: IssueFilter = {};

  if (options.team) filter.teamId = options.team;
  if (options.status) filter.stateId = options.status;
  if (options.assignee) filter.assigneeId = options.assignee;
  if (options.label) filter.labelIds = [options.label];
  if (options.search) filter.search = options.search;
  if (options.project) filter.projectId = options.project;

  return filter;
}

/**
 * Search and filter issues using user-facing options.
 */
export async function filterIssues(
  client: LinearClient,
  options: UserFacingFilter,
  pagination?: { first?: number; after?: string },
): Promise<{ issues: Issue[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } }> {
  const filter = buildFilter(options);
  return getIssues(client, { ...filter, ...pagination });
}
