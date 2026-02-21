---
# linear-tui-yjtk
title: Support personal API key authentication
status: completed
type: task
priority: high
created_at: 2026-02-21T09:29:41Z
updated_at: 2026-02-21T10:04:21Z
parent: linear-tui-ze4s
blocked_by:
    - linear-tui-f82t
---

Support Linear personal API keys as an alternative to OAuth PKCE.

## Why
- OAuth PKCE requires a registered OAuth app and distributing a client_id
- Personal API keys work immediately with no setup — critical for the CLI/agent use case
- Many CLI tools (gh, linear-cli) support API keys as the primary auth method
- Agents can set an env var or pass a flag — no browser flow needed

## Auth Methods
1. `linear-tui auth login` — OAuth PKCE flow (existing ticket)
2. `linear-tui auth login --api-key <key>` — store a personal API key
3. `LINEAR_API_KEY` env var — skip auth entirely, use directly

## Token Storage Changes
Update `~/.config/linear-tui/auth.json` to support both types:
```json
{
  "workspaces": {
    "my-company": {
      "auth_type": "oauth",
      "access_token": "...",
      "refresh_token": "...",
      "expires_at": "..."
    },
    "side-project": {
      "auth_type": "api_key",
      "api_key": "lin_api_..."
    }
  }
}
```

## Client Factory Changes
- `getClient()` checks auth_type and creates LinearClient accordingly
- API key auth: `new LinearClient({ apiKey })` — no refresh logic needed
- Env var takes precedence: if `LINEAR_API_KEY` is set, use it directly

## Files
- Update `src/config/store.ts` — handle both token types
- Update `src/config/client.ts` — branch on auth_type
- Update `src/cli/commands/auth.ts` — add --api-key flag

## Summary of Changes

API key support was built into the foundation from the start:
- `src/config/store.ts` — `ApiKeyCredentials` type with `auth_type: "api_key"` alongside OAuth
- `src/config/client.ts` — `getClient()` handles both types; env var `LINEAR_API_KEY` takes top precedence
- `src/cli/commands/auth.ts` — `auth login --api-key <key>` flag validates the key against Linear API, detects workspace slug, and stores credentials
