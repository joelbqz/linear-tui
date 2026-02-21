---
# linear-tui-20v3
title: Edit issue form component
status: completed
type: task
priority: normal
created_at: 2026-02-21T09:30:13Z
updated_at: 2026-02-21T10:44:14Z
parent: linear-tui-39bt
blocked_by:
    - linear-tui-cb0c
---

Full-screen form for editing an existing issue. Shares layout with CreateIssueForm but has different data-loading and submission logic.

## Differences from Create Form
- Pre-populate all fields from existing issue data (via `useIssue(id)` query hook)
- Track dirty fields — only send changed fields in the update
- Show original vs. modified values (optional dim hint)
- Use `useUpdateIssue()` mutation hook (optimistic update)
- Handle concurrent edits: if the API returns a conflict, show a warning

## Fields (same as create, pre-populated)
1. Title — current title
2. Description — current description (editable textarea)
3. Status — current workflow state
4. Priority — current priority
5. Assignee — current assignee
6. Labels — current labels (multi-select)
7. Parent — current parent issue

## Navigation
- Tab/Shift+Tab between fields
- Ctrl+S or Enter on last field to submit
- Esc to cancel (confirm if dirty fields exist)

## Entry Points
- `e` key from detail view
- Opens with issue ID in view stack props

## File
- `src/components/EditIssueForm.tsx` (or share a base `IssueForm.tsx` with create)

Implemented EditIssueForm with pre-populated fields, dirty tracking, and only-changed-fields submission. Wired into App.tsx with edit-issue view type, accessible via 'e' key from detail view.
