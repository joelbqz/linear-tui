---
# linear-tui-y1xf
title: Picker modal components
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:30:27Z
updated_at: 2026-02-21T10:42:04Z
parent: linear-tui-39bt
---

Reusable picker modals for selecting status, priority, assignee, labels.

## Shared Picker Pattern
- Modal overlay (centered box with border + title)
- Scrollable list of options
- j/k to navigate, enter to select, esc to cancel
- Optional search/filter within picker

## StatusPicker
- Shows workflow states for the issue's team
- Each item: colored dot + state name + type label (backlog/started/etc)
- On select: calls updateIssue with new stateId

## PriorityPicker
- Fixed list: No Priority, Urgent, High, Medium, Low
- Each item: priority icon + name
- On select: calls updateIssue with new priority number

## AssigneePicker
- Team members list
- Each item: name (+ email dimmed)
- Includes "Unassigned" option
- On select: calls updateIssue with assigneeId

## LabelPicker
- Multi-select (toggle labels on/off)
- Each item: colored dot + label name + checkbox indicator
- Enter/space to toggle, esc to confirm and close
- On close: calls updateIssue with labelIds

## Files
- \`src/components/pickers/StatusPicker.tsx\`
- \`src/components/pickers/PriorityPicker.tsx\`
- \`src/components/pickers/AssigneePicker.tsx\`
- \`src/components/pickers/LabelPicker.tsx\`
- \`src/components/pickers/PickerModal.tsx\` — shared wrapper

Implemented picker modals: PickerModal (shared wrapper), StatusPicker, PriorityPicker, AssigneePicker, LabelPicker. Wired into IssueList and IssueDetail with s/p/a/l keyboard shortcuts.
