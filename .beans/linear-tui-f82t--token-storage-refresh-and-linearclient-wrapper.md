---
# linear-tui-f82t
title: Token storage, refresh, and LinearClient wrapper
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:28:01Z
updated_at: 2026-02-21T10:03:23Z
parent: linear-tui-ze4s
blocking:
    - linear-tui-eiug
    - linear-tui-yjtk
blocked_by:
    - linear-tui-x9pb
---

Secure token persistence and automatic refresh, plus a LinearClient factory.

## Token Storage (multi-workspace)
- Store at \`~/.config/linear-tui/auth.json\`
- Structure: keyed by workspace slug (org name from OAuth)
\`\`\`json
{
  "workspaces": {
    "my-company": {
      "access_token": "...",
      "refresh_token": "...",
      "expires_at": "...",
      "scope": "read,write",
      "workspace_name": "My Company",
      "workspace_id": "..."
    },
    "side-project": { ... }
  }
}
\`\`\`
- File permissions: 0600 (owner read/write only)
- Functions:
  - \`saveTokens(workspaceSlug, tokens)\`
  - \`loadTokens(workspaceSlug)\`
  - \`clearTokens(workspaceSlug)\`
  - \`listWorkspaces()\` — returns all authenticated workspaces

## Token Refresh
- Check expiry before each API call (access tokens valid 24h)
- POST to \`https://api.linear.app/oauth/token\` with:
  - grant_type=refresh_token, refresh_token, client_id
- Update stored tokens with new access_token + refresh_token
- Function: \`refreshAccessToken()\`

## LinearClient Wrapper
- \`getClient(workspaceSlug?)\` — returns LinearClient for the given workspace
- If no slug provided, reads from local \`.linear-tui.json\` config
- Auto-refreshes token if expired before returning client
- Throws clear error if not authenticated (directs user to \`linear-tui auth login\`)

## Files
- \`src/config/store.ts\` — token storage (read/write/clear, multi-workspace)
- \`src/config/client.ts\` — LinearClient factory with auto-refresh

## Summary of Changes

Created `src/config/store.ts`:
- Multi-workspace auth store at `~/.config/linear-tui/auth.json`
- Supports both OAuth and API key credential types
- File permissions set to 0600
- Functions: saveTokens, loadTokens, clearTokens, clearAllTokens, listWorkspaces

Created `src/config/client.ts`:
- `getClient(workspaceSlug?)` factory with resolution order: LINEAR_API_KEY env → stored api_key → stored OAuth (auto-refresh)
- 5-minute refresh buffer before token expiry
- Clear error messages directing to auth/init commands
