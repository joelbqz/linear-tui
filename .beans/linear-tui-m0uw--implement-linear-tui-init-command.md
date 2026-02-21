---
# linear-tui-m0uw
title: Implement 'linear-tui init' command
status: scrapped
type: task
priority: high
created_at: 2026-02-21T08:43:31Z
updated_at: 2026-02-21T09:11:21Z
parent: linear-tui-1n34
---

Interactive setup command that creates \`.linear-tui.json\` in the current directory.

## Flow
1. List authenticated workspaces from ~/.config/linear-tui/auth.json
   - If none: prompt to run \`linear-tui auth login\` first, then retry
   - If one: auto-select it
   - If multiple: prompt user to choose
2. Fetch teams for the selected workspace
   - Prompt user to select a team
3. Fetch projects for the selected team
   - Prompt user to select a project (or skip)
4. Write \`.linear-tui.json\` to current directory

## Output File
\`\`\`json
{
  "workspace": "my-company",
  "team": "ENG",
  "project": "Q1 Sprint"
}
\`\`\`

## Non-interactive Mode
Support flags for scripting:
\`\`\`
linear-tui init --workspace my-company --team ENG --project "Q1 Sprint"
\`\`\`

## File
- \`src/cli/commands/init.ts\`

## Reasons for Scrapping

This ticket duplicates `linear-tui-1tpt` (Local config file & workspace/team/project scoping), which already describes the `linear-tui init` command, its interactive flow, output file format, non-interactive mode, and the target file `src/cli/commands/init.ts`. The init command is fundamentally about config/scoping, not about CLI-for-agents. All init command work is consolidated into `linear-tui-1tpt`.
