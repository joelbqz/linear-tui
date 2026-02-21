import { findLocalConfig, resolveConfig, resolveIds } from "../config/local.ts";
import { getClient } from "../config/client.ts";
import type { ResolvedConfig } from "../config/local.ts";
import type { LinearClient } from "@linear/sdk";

/**
 * Parse CLI flags from argv into a record.
 * Supports: --flag value, --flag=value, --bool-flag
 */
export function parseFlags(args: string[]): {
  positional: string[];
  flags: Record<string, string | boolean>;
} {
  const positional: string[] = [];
  const flags: Record<string, string | boolean> = {};
  let i = 0;

  while (i < args.length) {
    const arg = args[i]!;
    if (arg.startsWith("--")) {
      const eqIndex = arg.indexOf("=");
      if (eqIndex !== -1) {
        flags[arg.slice(2, eqIndex)] = arg.slice(eqIndex + 1);
      } else {
        const next = args[i + 1];
        if (next !== undefined && !next.startsWith("--")) {
          flags[arg.slice(2)] = next;
          i++;
        } else {
          flags[arg.slice(2)] = true;
        }
      }
    } else if (arg.startsWith("-") && arg.length === 2) {
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith("-")) {
        flags[arg.slice(1)] = next;
        i++;
      } else {
        flags[arg.slice(1)] = true;
      }
    } else {
      positional.push(arg);
    }
    i++;
  }

  return { positional, flags };
}

/**
 * Resolve config from CLI flags + local config file.
 * Exits with error if required config is missing.
 */
export async function resolveCliConfig(flags: Record<string, string | boolean>): Promise<{
  config: ResolvedConfig;
  client: LinearClient;
}> {
  const localResult = await findLocalConfig();
  const partial = resolveConfig(
    {
      workspace: typeof flags.workspace === "string" ? flags.workspace : undefined,
      team: typeof flags.team === "string" ? flags.team : undefined,
      project: typeof flags.project === "string" ? flags.project : undefined,
    },
    localResult?.config ?? null,
  );

  if (!partial) {
    console.error(
      "No workspace/team configured. Run 'linear-tui init' or provide --workspace and --team flags.",
    );
    process.exit(1);
  }

  const client = await getClient(partial.workspace);
  const config = await resolveIds(client, partial);
  return { config, client };
}

/**
 * Format output as JSON or table based on --json flag.
 */
export function outputJson(data: unknown): void {
  console.log(JSON.stringify(data, null, 2));
}
