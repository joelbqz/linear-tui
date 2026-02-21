---
# linear-tui-nyao
title: Implement 'linear-tui update' command
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:29:01Z
updated_at: 2026-02-21T10:42:19Z
parent: linear-tui-1n34
---

Update an existing issue from CLI flags.

## Usage
\`\`\`
linear-tui update <id> [flags]
\`\`\`

## Flags
- --title <text> — new title
- --description <text> — new description
- --status <name> — new status
- --priority <0-4> — new priority
- --assignee <name|me> — new assignee
- --add-label <name> — add label
- --remove-label <name> — remove label
- --parent <id> — set parent issue
- --remove-parent — remove parent
- --add-blocking <id> — add blocking relation
- --add-blocked-by <id> — add blocked-by relation
- --remove-relation <id> — remove a relation
- --json — JSON output

## Output
\`\`\`
Updated ENG-126: Fix bug
  Status: Todo → In Progress
  Priority: None → High
\`\`\`

## File
- \`src/cli/commands/update.ts\`


## Config Integration
- Workspace resolved from `.linear-tui.json` (selects which auth token to use)
- CLI flags override config values
- Issue ID is always required as a positional argument

Implemented update command with field updates, label add/remove, parent management, and relation management flags.
