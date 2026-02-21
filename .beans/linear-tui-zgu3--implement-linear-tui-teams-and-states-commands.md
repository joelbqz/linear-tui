---
# linear-tui-zgu3
title: Implement 'linear-tui teams' and 'states' commands
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:29:01Z
updated_at: 2026-02-21T10:42:19Z
parent: linear-tui-1n34
---

Helper commands for discovering teams and workflow states.

## \`linear-tui teams\`
- List all teams the user has access to
- Output: table with key, name, member count
- --json flag

## \`linear-tui states <team-key>\`
- List workflow states for a team
- Output: table with name, type (backlog/unstarted/started/completed/cancelled), color
- --json flag

## Files
- \`src/cli/commands/teams.ts\`
- \`src/cli/commands/states.ts\`


## Config Integration
- Workspace resolved from `.linear-tui.json` (selects which auth token to use)
- `states` command: `--team` optional if config provides default
- CLI flags override config values

Implemented teams and states commands with table and JSON output.
