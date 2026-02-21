---
# linear-tui-zdn8
title: Error handling, rate limiting, and resilience
status: completed
type: task
priority: normal
created_at: 2026-02-21T09:30:01Z
updated_at: 2026-02-21T10:15:49Z
parent: linear-tui-zm3h
blocked_by:
    - linear-tui-4fsw
---

Error handling strategy for both TUI and CLI modes.

## Network Errors (TUI)
- Show inline error banner at top of current view (not a modal — don't block navigation)
- Auto-retry with exponential backoff (handled by React Query's retry config)
- Banner shows: "Failed to load issues. Retrying..." or "Network error. Press r to retry."

## Network Errors (CLI)
- Print to stderr: `Error: Could not connect to Linear API`
- Exit code 1
- Include suggestion: `Check your network connection and try again`

## Rate Limiting
- Linear API returns 429 with Retry-After header
- API layer should catch 429, wait for Retry-After duration, then retry
- TUI: show subtle "Rate limited, waiting..." in status bar
- CLI: print warning to stderr, wait, continue

## Token Expiry Mid-Session
- OAuth tokens expire after ~24 hours
- `getClient()` already handles refresh before each call (see token storage task)
- If refresh fails (revoked token): show auth error, prompt `linear-tui auth login`
- TUI: modal with "Session expired. Please re-authenticate."

## React ErrorBoundary
- OpenTUI provides `<ErrorBoundary>` — wrap each view in one
- On error: show the error message and a "press any key to go back" prompt
- Don't crash the entire TUI for a single view error

## Files
- `src/components/shared/ErrorBanner.tsx`
- `src/lib/errors.ts` — error classification (network, auth, rate limit, unknown)
- Error boundary integration in `App.tsx`

## Summary of Changes

Created src/lib/errors.ts with classifyError() and src/components/shared/ErrorBanner.tsx for inline error display.
