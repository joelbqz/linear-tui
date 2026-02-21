import { type LinearClient, IssueRelationType } from "@linear/sdk";
import type {
  Issue,
  IssueSummary,
  IssueRelation,
  IssueFilter,
  CreateIssueInput,
  UpdateIssueInput,
  PageInfo,
  WorkflowState,
  User,
  Label,
} from "../types/linear.ts";

async function toWorkflowState(
  statePromise: unknown,
): Promise<WorkflowState | null> {
  const s = await (statePromise as Promise<{ id: string; name: string; color: string; type: string; position: number } | undefined>);
  if (!s) return null;
  return { id: s.id, name: s.name, color: s.color, type: s.type, position: s.position };
}

async function toUser(
  userPromise: Promise<{ id: string; name: string; displayName: string; email: string; avatarUrl?: string | null } | undefined>,
): Promise<User | null> {
  const u = await userPromise;
  if (!u) return null;
  return { id: u.id, name: u.name, displayName: u.displayName, email: u.email, avatarUrl: u.avatarUrl ?? null };
}

async function toIssueSummary(
  issue: { id: string; identifier: string; title: string; state: Promise<unknown> },
): Promise<IssueSummary> {
  const s = await (issue.state as Promise<{ id: string; name: string; color: string; type: string; position: number } | undefined>);
  return {
    id: issue.id,
    identifier: issue.identifier,
    title: issue.title,
    state: s ? { id: s.id, name: s.name, color: s.color, type: s.type, position: s.position } : null,
  };
}

async function toIssue(sdkIssue: {
  id: string;
  identifier: string;
  title: string;
  description?: string | null;
  priority: number;
  priorityLabel: string;
  number: number;
  url: string;
  createdAt: Date;
  updatedAt: Date;
  stateId: string;
  state: Promise<unknown>;
  assigneeId?: string;
  assignee: Promise<unknown>;
  labelIds: string[];
  labels: (vars?: unknown) => Promise<{ nodes: Array<{ id: string; name: string; color: string }> }>;
  parentId?: string;
  parent: Promise<unknown>;
  children: (vars?: unknown) => Promise<{ nodes: Array<{ id: string; identifier: string; title: string; state: Promise<unknown> }> }>;
  relations: (vars?: unknown) => Promise<{ nodes: Array<{ id: string; type: string; relatedIssue: Promise<unknown> }> }>;
  projectId?: string;
  teamId: string;
  dueDate?: string | null;
  estimate?: number | null;
}): Promise<Issue> {
  const [state, assignee, labelsConn, parentResult] = await Promise.all([
    toWorkflowState(sdkIssue.state as Promise<{ id: string; name: string; color: string; type: string; position: number } | undefined>),
    toUser(sdkIssue.assignee as Promise<{ id: string; name: string; displayName: string; email: string; avatarUrl?: string | null } | undefined>),
    sdkIssue.labels(),
    sdkIssue.parent as Promise<{ id: string; identifier: string; title: string; state: Promise<unknown> } | undefined>,
  ]);

  const labels: Label[] = labelsConn.nodes.map(l => ({
    id: l.id, name: l.name, color: l.color,
  }));

  const parent = parentResult ? await toIssueSummary(parentResult) : null;

  return {
    id: sdkIssue.id,
    identifier: sdkIssue.identifier,
    title: sdkIssue.title,
    description: sdkIssue.description ?? null,
    priority: sdkIssue.priority,
    priorityLabel: sdkIssue.priorityLabel,
    number: sdkIssue.number,
    url: sdkIssue.url,
    createdAt: sdkIssue.createdAt,
    updatedAt: sdkIssue.updatedAt,
    stateId: sdkIssue.stateId,
    state,
    assigneeId: sdkIssue.assigneeId ?? null,
    assignee,
    labelIds: sdkIssue.labelIds,
    labels,
    parentId: sdkIssue.parentId ?? null,
    parent,
    // Defer children/relations loading — these are expensive
    children: [],
    relations: [],
    projectId: sdkIssue.projectId ?? null,
    teamId: sdkIssue.teamId,
    dueDate: sdkIssue.dueDate ?? null,
    estimate: sdkIssue.estimate ?? null,
  };
}

export async function getIssues(
  client: LinearClient,
  filter: IssueFilter,
): Promise<{ issues: Issue[]; pageInfo: PageInfo }> {
  const sdkFilter: Record<string, unknown> = {};

  if (filter.teamId) {
    sdkFilter["team"] = { id: { eq: filter.teamId } };
  }
  if (filter.assigneeId) {
    sdkFilter["assignee"] = { id: { eq: filter.assigneeId } };
  }
  if (filter.stateId) {
    sdkFilter["state"] = { id: { eq: filter.stateId } };
  }
  if (filter.labelIds && filter.labelIds.length > 0) {
    sdkFilter["labels"] = { id: { in: filter.labelIds } };
  }
  if (filter.projectId) {
    sdkFilter["project"] = { id: { eq: filter.projectId } };
  }
  if (filter.search) {
    sdkFilter["searchableContent"] = { contains: filter.search };
  }

  const connection = await client.issues({
    filter: sdkFilter,
    first: filter.first ?? 50,
    after: filter.after,
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const issues = await Promise.all(connection.nodes.map((n: any) => toIssue(n)));

  return {
    issues,
    pageInfo: {
      hasNextPage: connection.pageInfo.hasNextPage,
      endCursor: connection.pageInfo.endCursor ?? null,
    },
  };
}

export async function getIssue(
  client: LinearClient,
  idOrKey: string,
): Promise<Issue> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sdkIssue: any = await client.issue(idOrKey);
  const issue = await toIssue(sdkIssue);

  // Load children and relations for detail view
  const [childrenConn, relationsConn] = await Promise.all([
    sdkIssue.children(),
    sdkIssue.relations(),
  ]);

  issue.children = await Promise.all(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    childrenConn.nodes.map((c: any) => toIssueSummary(c)),
  );

  issue.relations = await Promise.all(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    relationsConn.nodes.map(async (r: any): Promise<IssueRelation> => {
      const related = await toIssueSummary(await r.relatedIssue);
      return { id: r.id, type: r.type, relatedIssue: related };
    }),
  );

  return issue;
}

export async function createIssue(
  client: LinearClient,
  input: CreateIssueInput,
): Promise<Issue> {
  const payload = await client.createIssue(input);
  if (!payload.success) {
    throw new Error("Failed to create issue");
  }
  const sdkIssue = await payload.issue;
  if (!sdkIssue) {
    throw new Error("Issue not returned after creation");
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return toIssue(sdkIssue as any);
}

export async function updateIssue(
  client: LinearClient,
  id: string,
  input: UpdateIssueInput,
): Promise<Issue> {
  const payload = await client.updateIssue(id, input);
  if (!payload.success) {
    throw new Error("Failed to update issue");
  }
  const sdkIssue = await payload.issue;
  if (!sdkIssue) {
    throw new Error("Issue not returned after update");
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return toIssue(sdkIssue as any);
}

export async function deleteIssue(
  client: LinearClient,
  id: string,
): Promise<void> {
  const payload = await client.archiveIssue(id);
  if (!payload.success) {
    throw new Error("Failed to archive issue");
  }
}

export { IssueRelationType };

export async function addRelation(
  client: LinearClient,
  issueId: string,
  relatedIssueId: string,
  type: IssueRelationType,
): Promise<void> {
  const payload = await client.createIssueRelation({ issueId, relatedIssueId, type });
  if (!payload.success) {
    throw new Error("Failed to create issue relation");
  }
}

export async function removeRelation(
  client: LinearClient,
  relationId: string,
): Promise<void> {
  const payload = await client.deleteIssueRelation(relationId);
  if (!payload.success) {
    throw new Error("Failed to delete issue relation");
  }
}
