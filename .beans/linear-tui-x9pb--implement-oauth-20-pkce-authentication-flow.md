---
# linear-tui-x9pb
title: Implement OAuth 2.0 PKCE authentication flow
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:28:01Z
updated_at: 2026-02-21T10:02:41Z
parent: linear-tui-ze4s
blocking:
    - linear-tui-f82t
blocked_by:
    - linear-tui-kg4s
---

Implement the full OAuth 2.0 authorization code flow with PKCE for CLI apps.

## OAuth Flow
1. Generate PKCE code_verifier (random 43-128 chars) and code_challenge (S256 hash)
2. Open browser to \`https://linear.app/oauth/authorize\` with:
   - client_id, redirect_uri (http://localhost:PORT/callback), response_type=code
   - scope=read,write, state (CSRF), code_challenge, code_challenge_method=S256
3. Start temporary local HTTP server on localhost:PORT to receive callback
4. Exchange authorization code for tokens at \`https://api.linear.app/oauth/token\`
   - Send code, redirect_uri, client_id, code_verifier, grant_type=authorization_code
5. Receive access_token + refresh_token
6. Store tokens securely

## Files
- \`src/config/auth.ts\` — OAuth flow implementation
  - \`startOAuthFlow()\` — full flow orchestration
  - \`generatePKCE()\` — code_verifier + code_challenge
  - \`startCallbackServer()\` — temporary HTTP server
  - \`exchangeCode(code, codeVerifier)\` — token exchange

## Notes
- client_id will be configured (env var or config file)
- PKCE means no client_secret needed (safe for CLI distribution)
- Use Bun's built-in HTTP server for the callback
- Scopes needed: read, write (for full CRUD)

## Summary of Changes

Implemented `src/config/auth.ts` with:
- `generatePKCE()` — code_verifier + SHA256 code_challenge
- `startCallbackServer()` — temporary Bun HTTP server on 127.0.0.1:6247
- `exchangeCode()` — token exchange via form-encoded POST
- `refreshAccessToken()` — token refresh flow
- `startOAuthFlow(clientId)` — full orchestration: PKCE gen → open browser → await callback → verify state → exchange code

All parameters per Linear OAuth docs. Uses `application/x-www-form-urlencoded` content type. Scopes: read,write,issues:create,comments:create.
