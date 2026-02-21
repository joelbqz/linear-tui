---
# linear-tui-eiug
title: Implement 'linear-tui auth' CLI command
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:28:01Z
updated_at: 2026-02-21T10:04:21Z
parent: linear-tui-ze4s
blocked_by:
    - linear-tui-f82t
---

CLI command to authenticate or check auth status. Supports multiple workspaces.

## Behavior
- \`linear-tui auth\` — show all authenticated workspaces
  - Table: workspace name, slug, user email, token status (valid/expired)
- \`linear-tui auth login\` — start OAuth flow for a new workspace
  - Opens browser, waits for callback
  - Detects workspace slug from the authenticated user's org
  - Stores tokens keyed by workspace slug
  - Prints success: "Authenticated as Joel in My Company (my-company)"
- \`linear-tui auth logout <workspace-slug>\` — clear tokens for a specific workspace
- \`linear-tui auth logout --all\` — clear all tokens
- \`linear-tui auth status\` — same as no args

## File
- \`src/cli/commands/auth.ts\`

## Summary of Changes

Created `src/cli/commands/auth.ts` with full auth command:
- `auth` / `auth status` — lists all authenticated workspaces with type and token status
- `auth login` — starts OAuth PKCE flow, detects workspace from org, stores tokens
- `auth login --api-key <key>` — validates API key, detects workspace, stores it
- `auth logout <slug>` — clears credentials for a workspace
- `auth logout --all` — clears all credentials

Wired into CLI router in `src/cli/index.ts`. Updated --help output with auth commands.
