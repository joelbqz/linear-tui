---
# linear-tui-y8r8
title: Comments section in detail view
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:30:04Z
updated_at: 2026-02-21T10:34:54Z
parent: linear-tui-yuhs
---

Optional comments display in issue detail.

## Design
- Collapsible section at bottom of detail view
- Toggle with \`c\` key
- Each comment shows: author name, date, body (markdown rendered)
- Comments ordered chronologically

## Data
- Fetch via API: issue.comments()
- Lazy-load (only fetch when section is expanded)

## File
- \`src/components/CommentList.tsx\`

Implemented CommentList with lazy-loading comments toggled by c key.
