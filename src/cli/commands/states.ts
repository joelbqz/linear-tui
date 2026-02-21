import { parseFlags, resolveCliConfig, outputJson } from "../helpers.ts";
import { getWorkflowStates } from "../../api/metadata.ts";
import { padEnd, stateIcon } from "../../lib/format.ts";

export async function statesCommand(args: string[]): Promise<void> {
  const { positional, flags } = parseFlags(args);

  const { config, client } = await resolveCliConfig(flags);

  // Team from positional arg, --team flag, or config
  const teamId =
    positional[0] ??
    (typeof flags.team === "string" ? flags.team : null) ??
    config.team;

  if (!teamId) {
    console.error("Usage: linear-tui states <team-key>");
    console.error("Or set a default team with: linear-tui init");
    process.exit(1);
  }

  const states = await getWorkflowStates(client, teamId);

  if (flags.json === true) {
    outputJson(
      states.map((s) => ({
        id: s.id,
        name: s.name,
        type: s.type,
        color: s.color,
        position: s.position,
      })),
    );
    return;
  }

  if (states.length === 0) {
    console.log("No workflow states found.");
    return;
  }

  const header = `${padEnd("Name", 20)} ${padEnd("Type", 14)} ${padEnd("Color", 10)}`;
  console.log(header);
  console.log("─".repeat(header.length));

  for (const state of states) {
    const icon = stateIcon(state.type);
    console.log(
      `${padEnd(`${icon} ${state.name}`, 20)} ${padEnd(state.type, 14)} ${padEnd(state.color, 10)}`,
    );
  }
}
