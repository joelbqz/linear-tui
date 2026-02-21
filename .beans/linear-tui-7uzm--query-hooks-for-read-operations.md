---
# linear-tui-7uzm
title: Query hooks for read operations
status: completed
type: task
priority: normal
created_at: 2026-02-21T09:12:26Z
updated_at: 2026-02-21T10:15:47Z
parent: linear-tui-91ht
blocking:
    - linear-tui-kwr2
blocked_by:
    - linear-tui-y2e6
---

React Query hooks wrapping API layer read functions.

## Hooks (src/hooks/queries/)

### useIssues.ts
- `useIssues(filter: IssueFilter)` — paginated issue list
- Uses `useInfiniteQuery` for cursor-based pagination
- Query key: `['issues', filter]`
- Calls `getIssues(filter)` from API layer

### useIssue.ts
- `useIssue(idOrKey: string)` — single issue with relations
- Query key: `['issue', idOrKey]`
- Calls `getIssue(idOrKey)` from API layer
- Loads relations (children, blocking, blocked-by)

### useMetadata.ts
- `useTeams()` — query key: `['teams']`, staleTime: 5 min
- `useWorkflowStates(teamId)` — query key: `['workflowStates', teamId]`, staleTime: 5 min
- `useLabels(teamId)` — query key: `['labels', teamId]`, staleTime: 5 min
- `useMembers(teamId)` — query key: `['members', teamId]`, staleTime: 5 min
- `useProjects(teamId?)` — query key: `['projects', teamId]`, staleTime: 5 min

All metadata hooks use longer stale times since this data changes infrequently.

## Summary of Changes

Created src/hooks/queries/:
- useIssues.ts - useInfiniteQuery with cursor pagination
- useIssue.ts - useQuery for single issue
- useMetadata.ts - useTeams, useWorkflowStates, useLabels, useMembers, useProjects (5min staleTime)

All hooks get LinearClient from AppContext.
