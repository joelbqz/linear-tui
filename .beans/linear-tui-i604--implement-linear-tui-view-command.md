---
# linear-tui-i604
title: Implement 'linear-tui view' command
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:29:01Z
updated_at: 2026-02-21T10:42:19Z
parent: linear-tui-1n34
---

View full issue detail in terminal.

## Usage
\`\`\`
linear-tui view <id>
linear-tui view ENG-123
\`\`\`

## Flags
- --json — JSON output
- --comments — include comments

## Formatted Output
\`\`\`
ENG-123  Fix login bug
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Status:     In Progress
Priority:   High (2)
Assignee:   Joel
Labels:     bug, auth
Project:    Q1 Sprint
Team:       Engineering
Created:    2026-02-15
Updated:    2026-02-20

Description:
  The login form throws an error when...

Sub-issues:
  ENG-124  [Todo]  Investigate root cause
  ENG-125  [Done]  Add error logging

Blocking:
  ENG-130  [Todo]  Deploy auth fix (blocked by this)

Blocked by:
  (none)

Related:
  ENG-140  [In Progress]  Auth refactor
\`\`\`

## File
- \`src/cli/commands/view.ts\`


## Config Integration
- Workspace resolved from `.linear-tui.json` (selects which auth token to use)
- CLI flags override config values
- Issue ID is always required as a positional argument

Implemented view command with formatted and JSON output. Shows full issue detail including relationships, comments (--comments flag).
