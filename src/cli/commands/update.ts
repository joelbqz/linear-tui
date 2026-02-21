import { parseFlags, resolveCliConfig, outputJson } from "../helpers.ts";
import { getIssue, updateIssue, addRelation, removeRelation } from "../../api/issues.ts";
import { IssueRelationType } from "@linear/sdk";
import type { UpdateIssueInput } from "../../types/linear.ts";

export async function updateCommand(args: string[]): Promise<void> {
  const { positional, flags } = parseFlags(args);

  const issueKey = positional[0];
  if (!issueKey) {
    console.error("Usage: linear-tui update <issue-id> [flags]");
    console.error("");
    console.error("Flags:");
    console.error("  --title <title>              New title");
    console.error("  --description <text>         New description");
    console.error("  --status <name>              New status");
    console.error("  --priority <0-4>             New priority");
    console.error("  --assignee <name|me>         New assignee");
    console.error("  --add-label <name>           Add a label");
    console.error("  --remove-label <name>        Remove a label");
    console.error("  --parent <id>                Set parent issue");
    console.error("  --remove-parent              Remove parent");
    console.error("  --add-blocking <id>          Add blocking relation");
    console.error("  --add-blocked-by <id>        Add blocked-by relation");
    console.error("  --remove-relation <id>       Remove a relation");
    console.error("  --json                       JSON output");
    process.exit(1);
  }

  const { config, client } = await resolveCliConfig(flags);

  // Fetch current issue to report changes
  const before = await getIssue(client, issueKey);
  const input: UpdateIssueInput = {};
  const changes: string[] = [];

  if (typeof flags.title === "string") {
    input.title = flags.title;
    changes.push(`Title: ${before.title} → ${flags.title}`);
  }

  if (typeof flags.description === "string") {
    input.description = flags.description;
    changes.push("Description updated");
  }

  if (typeof flags.status === "string") {
    const { getWorkflowStates } = await import("../../api/metadata.ts");
    const states = await getWorkflowStates(client, before.teamId);
    const match = states.find(
      (s) => s.name.toLowerCase() === (flags.status as string).toLowerCase(),
    );
    if (match) {
      input.stateId = match.id;
      changes.push(`Status: ${before.state?.name ?? "Unknown"} → ${match.name}`);
    } else {
      console.error(`Unknown status: ${flags.status}`);
      console.error(`Available: ${states.map((s) => s.name).join(", ")}`);
      process.exit(1);
    }
  }

  if (typeof flags.priority === "string") {
    const p = parseInt(flags.priority, 10);
    input.priority = p;
    const labels = ["No Priority", "Urgent", "High", "Medium", "Low"];
    changes.push(
      `Priority: ${before.priorityLabel} → ${labels[p] ?? String(p)}`,
    );
  }

  if (typeof flags.assignee === "string") {
    if (flags.assignee === "me") {
      const viewer = await client.viewer;
      input.assigneeId = viewer.id;
      changes.push(
        `Assignee: ${before.assignee?.displayName ?? "Unassigned"} → ${viewer.displayName}`,
      );
    } else {
      const { getMembers } = await import("../../api/metadata.ts");
      const members = await getMembers(client, before.teamId);
      const match = members.find(
        (m) =>
          m.displayName
            .toLowerCase()
            .includes((flags.assignee as string).toLowerCase()) ||
          m.name
            .toLowerCase()
            .includes((flags.assignee as string).toLowerCase()),
      );
      if (match) {
        input.assigneeId = match.id;
        changes.push(
          `Assignee: ${before.assignee?.displayName ?? "Unassigned"} → ${match.displayName}`,
        );
      } else {
        console.error(`No team member matching: ${flags.assignee}`);
        process.exit(1);
      }
    }
  }

  if (typeof flags["add-label"] === "string") {
    const { getLabels } = await import("../../api/metadata.ts");
    const labels = await getLabels(client, before.teamId);
    const match = labels.find(
      (l) =>
        l.name.toLowerCase() ===
        (flags["add-label"] as string).toLowerCase(),
    );
    if (match) {
      input.labelIds = [...before.labelIds, match.id];
      changes.push(`Added label: ${match.name}`);
    } else {
      console.error(`Unknown label: ${flags["add-label"]}`);
      process.exit(1);
    }
  }

  if (typeof flags["remove-label"] === "string") {
    const { getLabels } = await import("../../api/metadata.ts");
    const labels = await getLabels(client, before.teamId);
    const match = labels.find(
      (l) =>
        l.name.toLowerCase() ===
        (flags["remove-label"] as string).toLowerCase(),
    );
    if (match) {
      input.labelIds = before.labelIds.filter((id) => id !== match.id);
      changes.push(`Removed label: ${match.name}`);
    }
  }

  if (typeof flags.parent === "string") {
    input.parentId = flags.parent;
    changes.push(`Parent set to: ${flags.parent}`);
  }

  if (flags["remove-parent"] === true) {
    input.parentId = null;
    changes.push("Parent removed");
  }

  // Handle relation changes
  if (typeof flags["add-blocking"] === "string") {
    await addRelation(
      client,
      before.id,
      flags["add-blocking"],
      IssueRelationType.Blocks,
    );
    changes.push(`Added blocking: ${flags["add-blocking"]}`);
  }

  if (typeof flags["add-blocked-by"] === "string") {
    await addRelation(
      client,
      flags["add-blocked-by"],
      before.id,
      IssueRelationType.Blocks,
    );
    changes.push(`Added blocked by: ${flags["add-blocked-by"]}`);
  }

  if (typeof flags["remove-relation"] === "string") {
    await removeRelation(client, flags["remove-relation"]);
    changes.push(`Removed relation: ${flags["remove-relation"]}`);
  }

  // Apply field updates if any
  const hasFieldChanges = Object.keys(input).length > 0;
  let after = before;
  if (hasFieldChanges) {
    after = await updateIssue(client, before.id, input);
  }

  if (flags.json === true) {
    outputJson({
      id: after.id,
      identifier: after.identifier,
      title: after.title,
      status: after.state?.name ?? "Unknown",
      priority: after.priority,
      priorityLabel: after.priorityLabel,
      changes,
    });
    return;
  }

  if (changes.length === 0) {
    console.log("No changes specified.");
    return;
  }

  console.log(`Updated ${after.identifier}: ${after.title}`);
  for (const change of changes) {
    console.log(`  ${change}`);
  }
}
