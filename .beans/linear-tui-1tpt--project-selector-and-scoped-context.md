---
# linear-tui-1tpt
title: Local config file & workspace/team/project scoping
status: completed
type: task
priority: high
created_at: 2026-02-21T08:38:18Z
updated_at: 2026-02-21T10:09:21Z
parent: linear-tui-zm3h
blocking:
    - linear-tui-4fsw
---

Local directory config file (\`.linear-tui.json\`) scopes workspace, team, and project for the current repo/directory. Global auth stores credentials per workspace.

## Local Config File: \`.linear-tui.json\`
Lives in the project root (like \`.gitignore\`). Can be checked into the repo so the whole team shares the same Linear context.

\`\`\`json
{
  "workspace": "my-company",
  "team": "ENG",
  "project": "Q1 Sprint"
}
\`\`\`

- **workspace** — slug matching a key in \`~/.config/linear-tui/auth.json\` (selects which OAuth token to use)
- **team** — team key (e.g., "ENG") — scopes workflow states, labels, members
- **project** — project name or ID (optional) — further scopes issue queries

## Initialization: \`linear-tui init\`
Interactive setup that creates \`.linear-tui.json\`:
1. Select workspace (from authenticated workspaces, or prompt to auth first)
2. Select team (fetched from that workspace)
3. Select project (optional, fetched from that team)
4. Writes \`.linear-tui.json\` to current directory

## Resolution Order
1. CLI flags (\`--workspace\`, \`--team\`, \`--project\`) override everything
2. \`.linear-tui.json\` in current directory (or parent directories, walking up)
3. If neither: prompt user (TUI) or error with instructions (CLI)

## TUI Behavior
- On launch, read \`.linear-tui.json\` to determine workspace + team + project
- If file missing: show init wizard (workspace → team → project pickers)
- Status bar shows: \`[My Company / ENG / Q1 Sprint]\`
- \`P\` key to switch project within the current team
- \`T\` key to switch team (resets project)

## Impact on Other Components
- IssueList: filtered by team + project
- CreateIssueForm: pre-fills team + project, scopes labels/states/members to team
- Pickers: all scoped to the configured team
- CLI commands: all read team/project from local config
- API layer: \`getClient()\` reads workspace from local config to pick the right auth token

## Files
- \`src/config/local.ts\` — read/write/find \`.linear-tui.json\`
- \`src/config/settings.ts\` — merged config resolution (flags → local → defaults)
- \`src/components/InitWizard.tsx\` — first-run setup TUI
- \`src/cli/commands/init.ts\` — \`linear-tui init\` command

## Summary of Changes

Created `src/config/local.ts` with:
- `findLocalConfig(startDir)` — walks up directories to find `.linear-tui.json`
- `writeLocalConfig(dir, config)` — writes config file
- `resolveConfig(flags, localConfig)` — resolution order: CLI flags → local file → null
- `LocalConfig` and `ResolvedConfig` interfaces

Created `src/cli/commands/init.ts` with interactive init wizard:
1. Select workspace (from authenticated workspaces)
2. Select team (fetched via API)
3. Select project (optional, fetched via API)
4. Writes `.linear-tui.json` to current directory

Wired `init` command into CLI router. Created `src/types/views.ts` with view state types.
