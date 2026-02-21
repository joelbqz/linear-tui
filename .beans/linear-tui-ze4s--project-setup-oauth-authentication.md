---
# linear-tui-ze4s
title: Project Setup & OAuth Authentication
status: completed
type: epic
priority: normal
created_at: 2026-02-21T08:27:19Z
updated_at: 2026-02-21T10:04:33Z
parent: linear-tui-q503
blocking:
    - linear-tui-ppmo
    - linear-tui-zm3h
---

Foundation: install dependencies, set up project structure, and implement OAuth 2.0 authentication with PKCE.

## Scope
- Install @linear/sdk, add CLI entry point (bin field in package.json)
- Project directory structure (src/api/, src/components/, src/hooks/, src/cli/, src/config/)
- OAuth 2.0 with PKCE flow (no client_secret needed for CLI apps)
- Secure token storage (~/.config/linear-tui/credentials.json)
- Token refresh logic
- LinearClient initialization from stored token

## Tasks
- [x] Install dependencies & scaffold directories
- [x] Implement OAuth PKCE flow with local HTTP callback server
- [x] Token storage & refresh
- [x] LinearClient wrapper with auto-refresh
- [x] `linear-tui auth` CLI command

## Summary of Changes

All 5 child tasks completed:
1. Dependencies installed (@linear/sdk, open), project scaffolded with full directory structure
2. OAuth 2.0 PKCE flow in src/config/auth.ts
3. Multi-workspace token storage in src/config/store.ts (supports OAuth + API key)
4. LinearClient factory in src/config/client.ts with auto-refresh
5. Auth CLI command in src/cli/commands/auth.ts with login, logout, status, and --api-key flag
