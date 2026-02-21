---
# linear-tui-89b6
title: IssueDetail component with metadata and markdown
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:30:04Z
updated_at: 2026-02-21T10:34:54Z
parent: linear-tui-yuhs
---

Full issue detail view.

## Layout (top to bottom in scrollbox)
1. **Header**: identifier + title (bold), status badge, priority badge
2. **Metadata**: key-value grid — assignee, labels, project, team, created, updated
3. **Description**: rendered via \`<markdown>\` component
4. **Relationships**: see separate task
5. **Comments**: optional section

## Scrolling
- Wrap in \`<scrollbox>\` for vertical scrolling
- j/k to scroll content

## Keyboard actions (context: detail)
- s → status picker
- p → priority picker  
- a → assignee picker
- l → label picker
- b → blocking picker
- e → edit form
- esc → back to list

## File
- \`src/components/IssueDetail.tsx\`

Implemented IssueDetail component with header, metadata, description, relationships, comments, and keyboard hints.
