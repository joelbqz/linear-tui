---
# linear-tui-kg4s
title: Install dependencies & scaffold project structure
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:28:01Z
updated_at: 2026-02-21T09:59:55Z
parent: linear-tui-ze4s
blocking:
    - linear-tui-x9pb
---

Install required packages and create the directory structure.

## Steps
- [x] \`bun add @linear/sdk\` — Linear TypeScript SDK
- [x] \`bun add open\` — open browser for OAuth flow
- [x] Add \`bin\` field to package.json: \`"bin": { "linear-tui": "./src/cli/index.ts" }\`
- [x] Create directory structure:
  - \`src/api/\` — Linear API abstraction layer
  - \`src/cli/\` — CLI entry point and command handlers
  - \`src/components/\` — OpenTUI React components
  - \`src/hooks/\` — custom React hooks
  - \`src/config/\` — configuration and auth token storage
  - \`src/types/\` — shared TypeScript interfaces
- [x] Create \`src/cli/index.ts\` as CLI entry point (arg parsing, routing to commands or TUI)
- [x] Verify \`bun run src/cli/index.ts --help\` works

## Entry Point Refactoring

The current entry point is `src/index.tsx` which directly launches the TUI. This must be refactored:

- [x] Extract TUI launch logic from `src/index.tsx` into a `launchTUI()` function (e.g., `src/tui.tsx`)
- [x] `src/cli/index.ts` becomes the single entry point (bin field points here)
- [x] CLI router calls `launchTUI()` when no subcommand is provided
- [x] `src/index.tsx` can be removed or kept as a dev shortcut that calls `launchTUI()` directly

## Summary of Changes

Installed `@linear/sdk` and `open` dependencies. Created full directory structure (`src/api/`, `src/cli/`, `src/components/`, `src/hooks/`, `src/config/`, `src/types/`, `src/lib/`). Extracted TUI launch into `src/tui.tsx` with `launchTUI()` export. Created `src/cli/index.ts` as CLI entry point with --help and --version flags, routing to TUI when no subcommand given. Updated `src/index.tsx` to be a dev shortcut. Added `bin` field and `start` script to package.json.
