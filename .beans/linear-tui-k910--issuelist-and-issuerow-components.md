---
# linear-tui-k910
title: IssueList and IssueRow components
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:29:45Z
updated_at: 2026-02-21T10:31:49Z
parent: linear-tui-rhik
---

Main list component with scrollable, navigable issue rows.

## IssueList
- Uses \`<scrollbox>\` for scrollable container
- Tracks selected index in state
- j/k or up/down to navigate (via useKeyboard)
- enter to view detail (pushes detail view)
- Fetches issues on mount using API layer
- Shows loading spinner while fetching
- Shows empty state if no results

## IssueRow
- Single row showing issue summary
- Columns: identifier (ENG-123), status dot (colored), title, priority icon, assignee
- Active row: highlighted background
- Dim styling for completed/cancelled issues

## Props
- IssueList: { onSelectIssue, issues, loading, selectedIndex }
- IssueRow: { issue, isSelected }

## Files
- \`src/components/IssueList.tsx\`
- \`src/components/IssueRow.tsx\`


## Team/Project Scoping
- All issue fetches filter by teamId + projectId from context
- When team or project changes, refetch issue list
- Empty state should mention the current team/project scope

## Summary
Created IssueList with scrollbox, j/k navigation, enter to detail, c to create, / to filter, r to refresh, y to copy ID, g/G for top/bottom. Created IssueRow with identifier, status dot, priority icon, title, assignee. Created StatusBadge, format.ts utilities.
