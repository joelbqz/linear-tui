---
# linear-tui-7rmm
title: CLI argument parser & command router
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:29:01Z
updated_at: 2026-02-21T10:42:19Z
parent: linear-tui-1n34
---

Set up the CLI entry point with argument parsing and command routing.

## Design
- Parse process.argv manually or use a lightweight lib (e.g., \`minimist\` or hand-rolled)
- Route to command handlers based on first positional arg
- Support global flags: --json, --help, --version
- No subcommand → launch TUI (interactive mode)

## Command routing
\`\`\`
linear-tui              → launch TUI
linear-tui auth [sub]   → auth commands
linear-tui list [flags] → list issues
linear-tui view <id>    → view issue detail
linear-tui new [flags]  → create issue
linear-tui update <id>  → update issue
linear-tui teams        → list teams
linear-tui states <team>→ list workflow states
\`\`\`

## File
- \`src/cli/index.ts\` — entry point, arg parsing, router
- \`src/cli/commands/\` — one file per command

CLI argument parser (parseFlags) and command router implemented in src/cli/helpers.ts and src/cli/index.ts. Routes: auth, init, list, view, new, update, teams, states + TUI fallback.
