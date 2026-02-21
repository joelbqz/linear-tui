---
# linear-tui-cb0c
title: Create issue form component
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:30:27Z
updated_at: 2026-02-21T10:42:04Z
parent: linear-tui-39bt
blocking:
    - linear-tui-20v3
---

Full-screen form for creating a new issue.

## Fields (top to bottom)
1. **Team** — \`<select>\` dropdown (required, loaded from API)
2. **Title** — \`<input>\` text field (required)
3. **Description** — \`<textarea>\` multi-line (optional)
4. **Status** — \`<select>\` (populated from team's workflow states)
5. **Priority** — \`<select>\` (None/Urgent/High/Medium/Low)
6. **Assignee** — \`<select>\` (team members)
7. **Labels** — multi-select or comma-separated
8. **Parent** — \`<input>\` with issue ID (optional)

## Navigation
- Tab/Shift+Tab to move between fields
- Enter on last field or Ctrl+S to submit
- Esc to cancel (confirm if form has data)

## Submission
- Call createIssue API
- Show success message with new issue identifier
- Navigate to detail view of created issue

## File
- \`src/components/CreateIssueForm.tsx\`


## Team/Project Scoping
- Team pre-filled from local config (can be changed)
- Project pre-filled from local config
- Status/label/assignee options scoped to the configured team

Implemented CreateIssueForm with tab-navigable fields: title, description, status, priority, assignee, labels. Supports Ctrl+S submit and Esc cancel. Wired into App.tsx.
