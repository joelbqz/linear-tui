---
# linear-tui-qprg
title: Implement 'linear-tui new' command
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:29:01Z
updated_at: 2026-02-21T10:42:19Z
parent: linear-tui-1n34
---

Create a new issue from CLI flags.

## Usage
\`\`\`
linear-tui new --title "Fix bug" --team ENG [flags]
\`\`\`

## Flags
- --title <text> — issue title (required)
- --team <key|id> — team (required)
- --description <text> — description (markdown)
- --status <name> — workflow state name
- --priority <0-4> — priority (0=none, 1=urgent, 2=high, 3=medium, 4=low)
- --assignee <name|me> — assignee
- --label <name> — label (repeatable)
- --parent <id> — parent issue (makes this a sub-issue)
- --project <name> — project
- --json — JSON output

## Output
\`\`\`
Created ENG-126: Fix bug
https://linear.app/team/issue/ENG-126
\`\`\`

## File
- \`src/cli/commands/new.ts\`


## Config Integration
- `--team` is optional if `.linear-tui.json` provides a default
- `--project` is optional if `.linear-tui.json` provides a default
- Workspace resolved from `.linear-tui.json` (selects which auth token to use)
- CLI flags override config values
- If neither flag nor config provides team: error with "Specify --team or run `linear-tui init`"

Implemented new command with --title, --team, --description, --status, --priority, --assignee, --label, --parent, --project, --json flags.
