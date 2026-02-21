---
# linear-tui-yuhs
title: Issue Detail View
status: completed
type: epic
priority: normal
created_at: 2026-02-21T08:27:19Z
updated_at: 2026-02-21T10:34:58Z
parent: linear-tui-q503
blocked_by:
    - linear-tui-91ht
    - linear-tui-ppmo
    - linear-tui-zm3h
---

Full issue detail view with all metadata, relationships, and description.

## Features
- Scrollable detail view (scrollbox)
- Header: issue ID, title, status badge, priority badge
- Metadata section: assignee, labels, project, team, created/updated dates
- Description rendered as markdown (\`<markdown>\` component)
- Relationships section:
  - Parent issue (clickable — navigate to it)
  - Sub-issues list (clickable)
  - Blocking issues (issues this blocks)
  - Blocked-by issues (issues blocking this)
  - Related issues
- Comments section (optional, toggleable)
- Action keys: s (status), p (priority), a (assignee), l (labels), b (blocking), e (edit)

## Components
- \`<IssueDetail />\` — main detail container
- \`<MetadataSection />\` — key-value pairs for metadata
- \`<RelationshipSection />\` — lists of related issues
- \`<CommentList />\` — issue comments

## Navigation
- Enter on a related issue navigates to its detail
- Esc/backspace goes back to list
- Keyboard shortcuts trigger pickers as modals

Issue Detail View epic completed: IssueDetail, RelationshipSection, CommentList components all implemented and wired into App.tsx.
