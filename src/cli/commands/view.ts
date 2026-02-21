import { parseFlags, resolveCliConfig, outputJson } from "../helpers.ts";
import { getIssue } from "../../api/issues.ts";
import { relativeDate, priorityIcon, stateIcon } from "../../lib/format.ts";

export async function viewCommand(args: string[]): Promise<void> {
  const { positional, flags } = parseFlags(args);

  const issueKey = positional[0];
  if (!issueKey) {
    console.error("Usage: linear-tui view <issue-id>");
    console.error("Example: linear-tui view ENG-123");
    process.exit(1);
  }

  const { client } = await resolveCliConfig(flags);
  const issue = await getIssue(client, issueKey);

  if (flags.json === true) {
    outputJson({
      id: issue.id,
      identifier: issue.identifier,
      title: issue.title,
      description: issue.description,
      status: issue.state?.name ?? "Unknown",
      statusType: issue.state?.type ?? "unknown",
      priority: issue.priority,
      priorityLabel: issue.priorityLabel,
      assignee: issue.assignee
        ? { name: issue.assignee.displayName, email: issue.assignee.email }
        : null,
      labels: issue.labels.map((l) => l.name),
      parentId: issue.parentId,
      parent: issue.parent
        ? { identifier: issue.parent.identifier, title: issue.parent.title }
        : null,
      children: issue.children.map((c) => ({
        identifier: c.identifier,
        title: c.title,
        status: c.state?.name ?? "Unknown",
      })),
      relations: issue.relations.map((r) => ({
        type: r.type,
        identifier: r.relatedIssue.identifier,
        title: r.relatedIssue.title,
      })),
      url: issue.url,
      createdAt: issue.createdAt.toISOString(),
      updatedAt: issue.updatedAt.toISOString(),
      dueDate: issue.dueDate,
      estimate: issue.estimate,
    });
    return;
  }

  // Formatted output
  console.log();
  console.log(`${issue.identifier}  ${issue.title}`);
  console.log("━".repeat(Math.min(60, issue.identifier.length + 2 + issue.title.length)));
  console.log();

  if (issue.state) {
    console.log(`Status:     ${stateIcon(issue.state.type)} ${issue.state.name}`);
  }
  console.log(`Priority:   ${priorityIcon(issue.priority).trim()} ${issue.priorityLabel}`);

  if (issue.assignee) {
    console.log(`Assignee:   ${issue.assignee.displayName}`);
  }
  if (issue.labels.length > 0) {
    console.log(`Labels:     ${issue.labels.map((l) => l.name).join(", ")}`);
  }
  if (issue.projectId) {
    console.log(`Project:    ${issue.projectId}`);
  }
  console.log(`Team:       ${issue.teamId}`);
  console.log(`Created:    ${relativeDate(issue.createdAt)}`);
  console.log(`Updated:    ${relativeDate(issue.updatedAt)}`);
  if (issue.dueDate) {
    console.log(`Due:        ${issue.dueDate}`);
  }
  if (issue.estimate !== null && issue.estimate !== undefined) {
    console.log(`Estimate:   ${issue.estimate}`);
  }

  if (issue.description) {
    console.log();
    console.log("Description:");
    console.log(issue.description);
  }

  if (issue.parent) {
    console.log();
    console.log("Parent:");
    const parentState = issue.parent.state
      ? `[${issue.parent.state.name}]`
      : "";
    console.log(`  ${issue.parent.identifier}  ${parentState}  ${issue.parent.title}`);
  }

  if (issue.children.length > 0) {
    console.log();
    console.log(`Sub-issues (${issue.children.length}):`);
    for (const child of issue.children) {
      const childState = child.state ? `[${child.state.name}]` : "";
      console.log(`  ${child.identifier}  ${childState}  ${child.title}`);
    }
  }

  const blocking = issue.relations.filter((r) => r.type === "blocks");
  const blockedBy = issue.relations.filter(
    (r) => r.type === "blocked_by" || r.type === "is_blocked_by",
  );
  const related = issue.relations.filter(
    (r) =>
      r.type === "related" || r.type === "duplicate" || r.type === "similar",
  );

  if (blocking.length > 0) {
    console.log();
    console.log(`Blocking (${blocking.length}):`);
    for (const r of blocking) {
      const rState = r.relatedIssue.state
        ? `[${r.relatedIssue.state.name}]`
        : "";
      console.log(
        `  ${r.relatedIssue.identifier}  ${rState}  ${r.relatedIssue.title}`,
      );
    }
  }

  if (blockedBy.length > 0) {
    console.log();
    console.log(`Blocked by (${blockedBy.length}):`);
    for (const r of blockedBy) {
      const rState = r.relatedIssue.state
        ? `[${r.relatedIssue.state.name}]`
        : "";
      console.log(
        `  ${r.relatedIssue.identifier}  ${rState}  ${r.relatedIssue.title}`,
      );
    }
  }

  if (related.length > 0) {
    console.log();
    console.log(`Related (${related.length}):`);
    for (const r of related) {
      const rState = r.relatedIssue.state
        ? `[${r.relatedIssue.state.name}]`
        : "";
      console.log(
        `  ${r.relatedIssue.identifier}  ${rState}  ${r.relatedIssue.title}`,
      );
    }
  }

  // Comments
  if (flags.comments === true) {
    const sdkIssue = await client.issue(issueKey);
    const commentsConn = await sdkIssue.comments();
    if (commentsConn.nodes.length > 0) {
      console.log();
      console.log(`Comments (${commentsConn.nodes.length}):`);
      for (const c of commentsConn.nodes) {
        const user = await c.user;
        const userName = user?.displayName ?? "Unknown";
        console.log();
        console.log(`  ${userName}  ${relativeDate(c.createdAt)}`);
        console.log(`  ${c.body}`);
      }
    }
  }

  console.log();
  console.log(issue.url);
  console.log();
}
