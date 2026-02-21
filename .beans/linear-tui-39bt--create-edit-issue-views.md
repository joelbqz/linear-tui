---
# linear-tui-39bt
title: Create & Edit Issue Views
status: completed
type: epic
priority: normal
created_at: 2026-02-21T08:27:19Z
updated_at: 2026-02-21T10:42:08Z
parent: linear-tui-q503
blocked_by:
    - linear-tui-zm3h
    - linear-tui-ppmo
    - linear-tui-91ht
---

Forms for creating and editing Linear issues within the TUI.

## Create Issue
- Modal or full-screen form
- Fields: title (text input), description (textarea), team (select), status (select), priority (select), assignee (select), labels (multi-select), parent issue (select)
- Team selection populates available statuses, labels, members
- Submit creates issue via API, navigates to detail or back to list
- Cancel (esc) returns to previous view

## Edit Issue
- Same form layout, pre-populated with current values
- Only changed fields sent in update
- Can also be accessed field-by-field via pickers from detail view

## Components
- \`<CreateIssueForm />\` — full create form
- \`<EditIssueForm />\` — edit form (shared layout with create)
- \`<FieldInput />\` — reusable form field wrapper

## Pickers (modal overlays, shared with detail view actions)
- \`<StatusPicker />\` — list of workflow states with colors
- \`<PriorityPicker />\` — list of priorities with icons
- \`<AssigneePicker />\` — list of team members
- \`<LabelPicker />\` — multi-select label list
- \`<ParentPicker />\` — searchable issue list for parent selection
- \`<BlockingPicker />\` — manage blocking/blocked-by relationships

Create & Edit Issue Views epic completed: CreateIssueForm, all picker modals (Status, Priority, Assignee, Label, Parent, Blocking), wired into both IssueList and IssueDetail views.
