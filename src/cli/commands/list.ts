import { parseFlags, resolveCliConfig, outputJson } from "../helpers.ts";
import { getIssues } from "../../api/issues.ts";
import { padEnd } from "../../lib/format.ts";
import type { Issue, IssueFilter } from "../../types/linear.ts";

export async function listCommand(args: string[]): Promise<void> {
  const { flags } = parseFlags(args);
  const { config, client } = await resolveCliConfig(flags);

  const filter: IssueFilter = {
    teamId: (typeof flags.team === "string" ? flags.team : null) ?? config.team,
    projectId: (typeof flags.project === "string" ? flags.project : null) ?? config.project,
    first: typeof flags.limit === "string" ? parseInt(flags.limit, 10) : 25,
  };

  if (typeof flags.status === "string") {
    const statusName = flags.status;
    const { getWorkflowStates } = await import("../../api/metadata.ts");
    const states = await getWorkflowStates(client, filter.teamId ?? config.team);
    const match = states.find(
      (s) => s.name.toLowerCase() === statusName.toLowerCase(),
    );
    if (match) filter.stateId = match.id;
  }

  if (typeof flags.assignee === "string") {
    const assigneeName = flags.assignee;
    if (assigneeName === "me") {
      const viewer = await client.viewer;
      filter.assigneeId = viewer.id;
    } else {
      const { getMembers } = await import("../../api/metadata.ts");
      const members = await getMembers(client, filter.teamId ?? config.team);
      const match = members.find(
        (m) =>
          m.displayName.toLowerCase().includes(assigneeName.toLowerCase()) ||
          m.name.toLowerCase().includes(assigneeName.toLowerCase()),
      );
      if (match) filter.assigneeId = match.id;
    }
  }

  if (typeof flags.label === "string") {
    const labelName = flags.label;
    const { getLabels } = await import("../../api/metadata.ts");
    const labels = await getLabels(client, filter.teamId ?? config.team);
    const match = labels.find(
      (l) => l.name.toLowerCase() === labelName.toLowerCase(),
    );
    if (match) filter.labelIds = [match.id];
  }

  if (typeof flags.priority === "string") {
    // Priority filter not directly in our filter type, but we could use search
    // For now, filter client-side after fetch
  }

  // Fetch issues
  const allIssues: Issue[] = [];
  let cursor: string | undefined;
  const fetchAll = flags.all === true;

  do {
    if (cursor) filter.after = cursor;
    const result = await getIssues(client, filter);
    allIssues.push(...result.issues);
    cursor = result.pageInfo.hasNextPage
      ? (result.pageInfo.endCursor ?? undefined)
      : undefined;
  } while (fetchAll && cursor);

  // Client-side priority filter
  let issues = allIssues;
  if (typeof flags.priority === "string") {
    const p = parseInt(flags.priority, 10);
    issues = issues.filter((i) => i.priority === p);
  }

  if (flags.json === true) {
    outputJson(
      issues.map((i) => ({
        id: i.id,
        identifier: i.identifier,
        title: i.title,
        status: i.state?.name ?? "Unknown",
        statusType: i.state?.type ?? "unknown",
        priority: i.priority,
        priorityLabel: i.priorityLabel,
        assignee: i.assignee?.displayName ?? null,
        labels: i.labels.map((l) => l.name),
        url: i.url,
        createdAt: i.createdAt.toISOString(),
        updatedAt: i.updatedAt.toISOString(),
      })),
    );
    return;
  }

  // Table output
  if (issues.length === 0) {
    console.log("No issues found.");
    return;
  }

  const header = `${padEnd("ID", 12)} ${padEnd("Status", 16)} ${padEnd("Priority", 10)} ${padEnd("Title", 40)} ${padEnd("Assignee", 20)}`;
  console.log(header);
  console.log("─".repeat(header.length));

  for (const issue of issues) {
    const row = `${padEnd(issue.identifier, 12)} ${padEnd(issue.state?.name ?? "—", 16)} ${padEnd(issue.priorityLabel, 10)} ${padEnd(issue.title, 40)} ${padEnd(issue.assignee?.displayName ?? "Unassigned", 20)}`;
    console.log(row);
  }

  console.log(`\n${issues.length} issue${issues.length === 1 ? "" : "s"}`);
}
