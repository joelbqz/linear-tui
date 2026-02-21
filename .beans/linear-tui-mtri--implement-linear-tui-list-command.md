---
# linear-tui-mtri
title: Implement 'linear-tui list' command
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:29:01Z
updated_at: 2026-02-21T10:42:19Z
parent: linear-tui-1n34
---

List issues with filtering, formatted output.

## Usage
\`\`\`
linear-tui list [flags]
\`\`\`

## Flags
- --team <key|id> — filter by team (e.g., ENG)
- --status <name> — filter by status (e.g., "In Progress")
- --assignee <name|me> — filter by assignee ("me" = current user)
- --label <name> — filter by label
- --project <name> — filter by project
- --priority <1-4> — filter by priority
- --limit <n> — max results (default 25)
- --all — fetch all pages
- --json — JSON output

## Table Output (default)
\`\`\`
ID         Status        Priority  Title                      Assignee
ENG-123    In Progress   High      Fix login bug              Joel
ENG-124    Todo          Medium    Add dark mode              Unassigned
\`\`\`

## JSON Output
Array of issue objects with all fields.

## File
- \`src/cli/commands/list.ts\`


## Config Integration
- `--team` is optional if `.linear-tui.json` provides a default
- `--project` is optional if `.linear-tui.json` provides a default
- Workspace resolved from `.linear-tui.json` (selects which auth token to use)
- CLI flags override config values
- If neither flag nor config provides team: error with "Specify --team or run `linear-tui init`"

Implemented list command with --team, --status, --assignee, --label, --priority, --limit, --all, --json flags. Table and JSON output.
