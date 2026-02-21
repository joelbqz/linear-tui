---
# linear-tui-y2e6
title: Install React Query and configure QueryClient provider
status: completed
type: task
priority: normal
created_at: 2026-02-21T09:12:17Z
updated_at: 2026-02-21T10:14:06Z
parent: linear-tui-91ht
blocking:
    - linear-tui-7uzm
---

Set up TanStack Query in the project.

## Steps
- [x] `bun add @tanstack/react-query`
- [x] Create `src/providers/QueryProvider.tsx` — wraps children in `<QueryClientProvider>`
- [x] Configure QueryClient with defaults:
  - `staleTime: 30_000` (30s for issues)
  - `retry: 2`
  - `refetchOnWindowFocus: false` (not applicable in TUI)
- [x] Wrap `<App />` with `<QueryProvider>` in the TUI entry point
- [x] CLI commands do NOT use React Query — they call API functions directly

## File
- `src/providers/QueryProvider.tsx`

## Summary of Changes

Installed @tanstack/react-query. Created src/providers/QueryProvider.tsx with QueryClient (30s staleTime, 2 retries, no refetchOnWindowFocus). Wrapped App in tui.tsx entry point.
