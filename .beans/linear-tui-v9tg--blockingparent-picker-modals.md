---
# linear-tui-v9tg
title: Blocking/parent picker modals
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:30:27Z
updated_at: 2026-02-21T10:42:04Z
parent: linear-tui-39bt
---

Picker modals for managing relationships.

## BlockingPicker
- Shows issues in the same team/project
- Each item: identifier + title + toggle indicator
  - ● = this issue blocks it
  - ○ = no relation
- Search/filter within list
- Toggle with enter/space
- On toggle: creates or removes issueRelation via API
- Separate mode for "blocked by" (inverses the relation)

## ParentPicker
- Searchable list of issues (same team)
- Select to set as parent
- "(No Parent)" option to remove parent
- On select: calls updateIssue with parentId

## Files
- \`src/components/pickers/BlockingPicker.tsx\`
- \`src/components/pickers/ParentPicker.tsx\`

Implemented BlockingPicker and ParentPicker modals. Wired into IssueDetail with b shortcut for blocking relations.
