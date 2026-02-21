---
# linear-tui-g74f
title: Filter bar and client-side search
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:29:45Z
updated_at: 2026-02-21T10:31:49Z
parent: linear-tui-rhik
---

Search/filter input for the list view.

## Trigger
- / key activates filter mode
- Shows text input at top of list
- Esc exits filter mode (clears filter)

## Behavior
- Client-side filtering: filter loaded issues by title/identifier match
- Debounced input (filter as user types)
- Shows match count: "3 of 25 issues"
- Empty filter shows all issues

## Future Enhancement
- Server-side search via Linear API (for searching beyond loaded page)
- Filter by status/priority via keyboard shortcuts (g s, g p)

## Files
- \`src/components/FilterBar.tsx\`
- \`src/hooks/useFilter.ts\`

## Summary
Created FilterBar component with input and match count display. Integrated into IssueList — / key activates, Esc deactivates. Client-side filtering by title/identifier.
