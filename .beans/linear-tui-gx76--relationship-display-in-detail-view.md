---
# linear-tui-gx76
title: Relationship display in detail view
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:30:04Z
updated_at: 2026-02-21T10:34:54Z
parent: linear-tui-yuhs
---

Show all issue relationships in the detail view.

## Sections
Each section is a list of related issues, or "(none)" if empty:

### Parent
- Single line: identifier + title, clickable (enter to navigate)

### Sub-issues
- Indented list of child issues
- Each shows: identifier, status dot, title
- Enter on a sub-issue navigates to its detail

### Blocking (issues this blocks)
- List of issues blocked by the current one
- Red/yellow indicator

### Blocked by
- List of issues blocking the current one
- Shows clear "BLOCKED" indicator if any exist

### Related
- Other related issues (general relation, duplicates)

## Navigation
- Arrow keys to move between relationship items
- Enter to navigate to that issue (push to view stack)

## File
- \`src/components/RelationshipSection.tsx\`

Implemented RelationshipSection showing parent, sub-issues, blocking, blocked-by, and related issues.
