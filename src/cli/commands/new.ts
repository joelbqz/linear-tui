import { parseFlags, resolveCliConfig, outputJson } from "../helpers.ts";
import { createIssue } from "../../api/issues.ts";
import type { CreateIssueInput } from "../../types/linear.ts";

export async function newCommand(args: string[]): Promise<void> {
  const { flags } = parseFlags(args);

  if (typeof flags.title !== "string" || !flags.title) {
    console.error("Usage: linear-tui new --title <title> [flags]");
    console.error("");
    console.error("Required:");
    console.error("  --title <title>          Issue title");
    console.error("");
    console.error("Optional:");
    console.error("  --team <key>             Team (defaults to config)");
    console.error("  --description <text>     Description");
    console.error("  --status <name>          Workflow state name");
    console.error("  --priority <0-4>         Priority (0=none, 1=urgent, 2=high, 3=medium, 4=low)");
    console.error("  --assignee <name|me>     Assignee");
    console.error("  --label <name>           Label (can be repeated)");
    console.error("  --parent <id>            Parent issue ID");
    console.error("  --project <name>         Project");
    console.error("  --json                   JSON output");
    process.exit(1);
  }

  const { config, client } = await resolveCliConfig(flags);

  const teamId =
    (typeof flags.team === "string" ? flags.team : null) ?? config.team;

  const input: CreateIssueInput = {
    title: flags.title as string,
    teamId,
  };

  if (typeof flags.description === "string") {
    input.description = flags.description;
  }

  if (typeof flags.priority === "string") {
    input.priority = parseInt(flags.priority, 10);
  }

  if (typeof flags.status === "string") {
    const { getWorkflowStates } = await import("../../api/metadata.ts");
    const states = await getWorkflowStates(client, teamId);
    const match = states.find(
      (s) => s.name.toLowerCase() === (flags.status as string).toLowerCase(),
    );
    if (match) {
      input.stateId = match.id;
    } else {
      console.error(`Unknown status: ${flags.status}`);
      console.error(`Available: ${states.map((s) => s.name).join(", ")}`);
      process.exit(1);
    }
  }

  if (typeof flags.assignee === "string") {
    if (flags.assignee === "me") {
      const viewer = await client.viewer;
      input.assigneeId = viewer.id;
    } else {
      const { getMembers } = await import("../../api/metadata.ts");
      const members = await getMembers(client, teamId);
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
      } else {
        console.error(`No team member matching: ${flags.assignee}`);
        process.exit(1);
      }
    }
  }

  if (typeof flags.label === "string") {
    const { getLabels } = await import("../../api/metadata.ts");
    const labels = await getLabels(client, teamId);
    const match = labels.find(
      (l) =>
        l.name.toLowerCase() === (flags.label as string).toLowerCase(),
    );
    if (match) {
      input.labelIds = [match.id];
    } else {
      console.error(`Unknown label: ${flags.label}`);
      process.exit(1);
    }
  }

  if (typeof flags.parent === "string") {
    input.parentId = flags.parent;
  }

  if (typeof flags.project === "string") {
    const { getProjects } = await import("../../api/metadata.ts");
    const projects = await getProjects(client, teamId);
    const match = projects.find(
      (p) =>
        p.name.toLowerCase() === (flags.project as string).toLowerCase(),
    );
    if (match) {
      input.projectId = match.id;
    }
  } else if (config.project) {
    input.projectId = config.project;
  }

  const issue = await createIssue(client, input);

  if (flags.json === true) {
    outputJson({
      id: issue.id,
      identifier: issue.identifier,
      title: issue.title,
      url: issue.url,
    });
    return;
  }

  console.log(`Created ${issue.identifier}: ${issue.title}`);
  console.log(issue.url);
}
