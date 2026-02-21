---
# linear-tui-91ht
title: React Query Data Layer
status: completed
type: epic
priority: normal
created_at: 2026-02-21T09:12:00Z
updated_at: 2026-02-21T10:15:54Z
parent: linear-tui-q503
blocking:
    - linear-tui-rhik
    - linear-tui-39bt
    - linear-tui-yuhs
blocked_by:
    - linear-tui-ppmo
---

State management and data-fetching layer using @tanstack/react-query (TanStack Query).

## Why
Without a shared data layer, components use local useState/useEffect, leading to:
- Stale data after mutations (e.g., changing status in detail view doesn't update list)
- Redundant API fetches
- Prop drilling for shared data
- No optimistic updates

## Scope
- QueryClient setup and provider
- Query hooks for all read operations
- Mutation hooks with optimistic updates and cache invalidation
- Shared between TUI components (not used by CLI commands, which are one-shot)

## Architecture
- `src/hooks/queries/` — all query and mutation hooks
- QueryClient wraps `<App />` in the TUI entry point
- CLI commands call API functions directly (no React Query)
- Stale time for metadata (teams, states, labels): 5 minutes
- Stale time for issues: 30 seconds
- Mutations invalidate affected queries automatically

## Summary of Changes

All 3 children completed: React Query installed and configured, query hooks for reads, mutation hooks with optimistic updates.
