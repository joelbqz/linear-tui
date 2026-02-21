import { parseFlags, resolveCliConfig, outputJson } from "../helpers.ts";
import { getTeams } from "../../api/metadata.ts";
import { padEnd } from "../../lib/format.ts";

export async function teamsCommand(args: string[]): Promise<void> {
  const { flags } = parseFlags(args);
  const { client } = await resolveCliConfig(flags);

  const teams = await getTeams(client);

  if (flags.json === true) {
    outputJson(
      teams.map((t) => ({
        id: t.id,
        key: t.key,
        name: t.name,
        description: t.description,
      })),
    );
    return;
  }

  if (teams.length === 0) {
    console.log("No teams found.");
    return;
  }

  const header = `${padEnd("Key", 10)} ${padEnd("Name", 30)} ${padEnd("Description", 40)}`;
  console.log(header);
  console.log("─".repeat(header.length));

  for (const team of teams) {
    const desc = team.description
      ? team.description.slice(0, 40)
      : "—";
    console.log(
      `${padEnd(team.key, 10)} ${padEnd(team.name, 30)} ${padEnd(desc, 40)}`,
    );
  }
}
