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
  team: string;
  project?: string;
}

/**
 * Resolve config from CLI flags → local file → null.
 */
export function resolveConfig(flags: {
  workspace?: string;
  team?: string;
  project?: string;
}, localConfig: LocalConfig | null): ResolvedConfig | null {
  const workspace = flags.workspace ?? localConfig?.workspace;
  const team = flags.team ?? localConfig?.team;

  if (!workspace || !team) return null;

  return {
    workspace,
    team,
    project: flags.project ?? localConfig?.project,
  };
}
