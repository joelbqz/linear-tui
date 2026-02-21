import { readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";

const CONFIG_FILENAME = ".linear-tui.json";

export interface LocalConfig {
  workspace: string;
  team: string;
  project?: string;
}

/**
 * Walk up from startDir looking for .linear-tui.json.
 * Returns the parsed config and its directory, or null if not found.
 */
export async function findLocalConfig(
  startDir: string = process.cwd(),
): Promise<{ config: LocalConfig; dir: string } | null> {
  let dir = startDir;

  // Walk up until we hit the filesystem root
  while (true) {
    const filePath = join(dir, CONFIG_FILENAME);
    try {
      const data = await readFile(filePath, "utf-8");
      const config = JSON.parse(data) as LocalConfig;
      return { config, dir };
    } catch {
      // File doesn't exist, try parent
    }

    const parent = dirname(dir);
    if (parent === dir) break; // Reached root
    dir = parent;
  }

  return null;
}

/**
 * Write .linear-tui.json to the given directory.
 */
export async function writeLocalConfig(
  dir: string,
  config: LocalConfig,
): Promise<string> {
  const filePath = join(dir, CONFIG_FILENAME);
  await writeFile(filePath, JSON.stringify(config, null, 2) + "\n", "utf-8");
  return filePath;
}

export interface ResolvedConfig {
  workspace: string;
  /** Team key (e.g. "ENG") — human-readable, used for display */
  team: string;
  /** Team UUID — used for all API calls */
  teamId: string;
  /** Project name — human-readable, used for display */
  project?: string;
  /** Project UUID — used for API calls */
  projectId?: string;
}

/**
 * Resolve config from CLI flags → local file → null.
 * Returns a partial config (without IDs). Call resolveIds() to fill in UUIDs.
 */
export function resolveConfig(flags: {
  workspace?: string;
  team?: string;
  project?: string;
}, localConfig: LocalConfig | null): { workspace: string; team: string; project?: string } | null {
  const workspace = flags.workspace ?? localConfig?.workspace;
  const team = flags.team ?? localConfig?.team;

  if (!workspace || !team) return null;

  return {
    workspace,
    team,
    project: flags.project ?? localConfig?.project,
  };
}

/**
 * Resolve team key and project name to UUIDs.
 */
export async function resolveIds(
  client: import("@linear/sdk").LinearClient,
  partial: { workspace: string; team: string; project?: string },
): Promise<ResolvedConfig> {
  // Resolve team key → ID
  const teams = await client.teams();
  const team = teams.nodes.find(
    (t) => t.key.toLowerCase() === partial.team.toLowerCase() || t.id === partial.team,
  );
  if (!team) {
    throw new Error(
      `Team "${partial.team}" not found. Available: ${teams.nodes.map((t) => t.key).join(", ")}`,
    );
  }

  // Resolve project name → ID (optional)
  let projectId: string | undefined;
  if (partial.project) {
    const projects = await client.projects({
      filter: { accessibleTeams: { id: { eq: team.id } } } as Record<string, unknown>,
    });
    const project = projects.nodes.find(
      (p) => p.name.toLowerCase() === partial.project!.toLowerCase() || p.id === partial.project,
    );
    if (project) {
      projectId = project.id;
    }
    // Don't throw if project not found — just omit it
  }

  return {
    workspace: partial.workspace,
    team: team.key,
    teamId: team.id,
    project: partial.project,
    projectId,
  };
}
