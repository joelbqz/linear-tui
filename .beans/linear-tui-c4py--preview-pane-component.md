---
# linear-tui-c4py
title: Preview pane component
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:29:45Z
updated_at: 2026-02-21T10:31:49Z
parent: linear-tui-rhik
---

Right-side preview showing highlighted issue details.

## Design
- Shows when terminal >= 120 cols
- Max width: 80 chars
- Displays: title, status, priority, assignee, labels, truncated description
- Updates reactively as user navigates the list

## Component
\`\`\`tsx
<PreviewPane issue={highlightedIssue} />
\`\`\`

## Layout
- Title at top (bold)
- Metadata fields as key: value pairs
- Description preview (first ~20 lines)
- Relationship summary (count of sub-issues, blocking, blocked-by)

## File
- \`src/components/PreviewPane.tsx\`

## Summary
Created PreviewPane showing title, status, priority, assignee, labels, updated date, description preview (20 lines), and relationship counts. Wired into App.tsx two-column layout.
