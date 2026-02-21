---
# linear-tui-1n34
title: CLI Mode for Agents
status: completed
type: epic
priority: normal
created_at: 2026-02-21T08:27:19Z
updated_at: 2026-02-21T10:42:23Z
parent: linear-tui-q503
blocked_by:
    - linear-tui-ppmo
---

Non-interactive CLI commands for scripting and AI agent usage.

## Commands

### \`linear-tui list\`
- List issues assigned to me (default) or by filter
- Flags: --team, --status, --assignee, --label, --project, --limit, --json
- Output: table (default) or JSON
- Pagination: --all to fetch everything, otherwise first 25

### \`linear-tui view <id>\`
- Show full issue detail
- Display: title, status, priority, assignee, labels, description, sub-issues, blocking/blocked-by, comments
- Flags: --json, --comments (include comments)

### \`linear-tui new\`
- Create a new issue
- Flags: --title, --description, --team, --status, --priority, --assignee, --label, --parent, --project
- Required: --title, --team
- Output: created issue ID and URL

### \`linear-tui update <id>\`
- Update an existing issue
- Flags: --title, --description, --status, --priority, --assignee, --label, --add-label, --remove-label, --parent, --add-blocking, --add-blocked-by, --remove-relation
- Output: updated issue summary

### Additional commands
- \`linear-tui auth\` — run OAuth flow / show auth status
- \`linear-tui teams\` — list available teams
- \`linear-tui states <team>\` — list workflow states for a team

## Design
- Use Bun's process.argv or a lightweight arg parser
- --json flag on every command for machine-readable output
- Exit codes: 0 success, 1 error
- Stderr for errors, stdout for data


## Workspace & Project Scoping
- All commands read `.linear-tui.json` from current directory (walks up to find it)
- Global flags: `--workspace`, `--team`, `--project` override local config
- If no local config and no flags: error with "Run `linear-tui init` first"
- `linear-tui init` — interactive setup to create `.linear-tui.json`

## Multi-account Support
- `linear-tui auth login` can be run multiple times for different workspaces
- Workspace slug from `.linear-tui.json` selects which stored token to use
- `linear-tui auth` lists all authenticated workspaces

CLI Mode for Agents epic completed: argument parser, list, view, new, update, teams, states commands all implemented with --json support.
