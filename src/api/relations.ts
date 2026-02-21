import type { LinearClient } from "@linear/sdk";
import type { IssueSummary, IssueRelation, Issue } from "../types/linear.ts";
import { getIssue } from "./issues.ts";
export { addRelation, removeRelation, IssueRelationType } from "./issues.ts";

/**
 * Get all relations for an issue (both directions).
 */
export async function getIssueRelations(
  client: LinearClient,
  issueId: string,
): Promise<IssueRelation[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sdkIssue: any = await client.issue(issueId);
  const [relationsConn, inverseConn] = await Promise.all([
    sdkIssue.relations(),
    sdkIssue.inverseRelations(),
  ]);

  const toRelation = async (r: { id: string; type: string; relatedIssue: Promise<unknown> }): Promise<IssueRelation> => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const related: any = await r.relatedIssue;
    const state = await related.state;
    const summary: IssueSummary = {
      id: related.id,
      identifier: related.identifier,
      title: related.title,
      state: state ? { id: state.id, name: state.name, color: state.color, type: state.type, position: state.position } : null,
    };
    return { id: r.id, type: r.type, relatedIssue: summary };
  };

  const relations = await Promise.all(relationsConn.nodes.map(toRelation));
  const inverse = await Promise.all(inverseConn.nodes.map(toRelation));

  return [...relations, ...inverse];
}

/**
 * Get child (sub) issues.
 */
export async function getChildren(
  client: LinearClient,
  issueId: string,
): Promise<IssueSummary[]> {
  const issue = await getIssue(client, issueId);
  return issue.children;
}

/**
 * Set or clear the parent of an issue.
 */
export async function setParent(
  client: LinearClient,
  issueId: string,
  parentId: string | null,
): Promise<void> {
  const payload = await client.updateIssue(issueId, { parentId });
  if (!payload.success) {
    throw new Error("Failed to update issue parent");
  }
}
