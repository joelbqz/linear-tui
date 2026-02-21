---
# linear-tui-kwr2
title: Mutation hooks with optimistic updates
status: completed
type: task
priority: normal
created_at: 2026-02-21T09:12:38Z
updated_at: 2026-02-21T10:15:48Z
parent: linear-tui-91ht
blocked_by:
    - linear-tui-7uzm
---

React Query mutation hooks that optimistically update the cache before the API responds.

## Hooks (src/hooks/queries/mutations.ts)

### useUpdateIssue()
- Calls `updateIssue(id, input)` from API layer
- Optimistic update: immediately patches the issue in `['issue', id]` cache
- Also patches the issue in the `['issues', ...]` list cache (find by id, merge fields)
- On error: rollback to previous cache snapshot
- On settle: invalidate `['issue', id]` and `['issues']` queries

### useCreateIssue()
- Calls `createIssue(input)`
- On success: invalidate `['issues']` query to refetch list
- Returns created issue for navigation

### useDeleteIssue()
- Calls `deleteIssue(id)` (archive)
- Optimistic: remove from `['issues']` list cache
- On error: rollback

### useCreateRelation()
- Calls `createRelation(issueId, relatedId, type)`
- Optimistic: append relation to `['issue', issueId]` cache
- Invalidate both issues' queries on settle

### useDeleteRelation()
- Calls `deleteRelation(relationId)`
- Optimistic: remove from cache
- Invalidate affected issue queries on settle

## Pattern
```ts
const updateIssue = useUpdateIssue();

// In picker onSelect:
updateIssue.mutate(
  { id: issueId, input: { stateId: newStateId } },
  { onSuccess: () => { /* navigate or close picker */ } }
);
```

The list view, detail view, and preview pane all read from the same query cache, so optimistic updates propagate everywhere automatically.

## Summary of Changes

Created src/hooks/queries/mutations.ts:
- useCreateIssue, useUpdateIssue (optimistic), useDeleteIssue, useCreateRelation, useDeleteRelation
