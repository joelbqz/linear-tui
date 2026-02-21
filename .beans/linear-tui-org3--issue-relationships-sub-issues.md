---
# linear-tui-org3
title: Issue Relationships & Sub-issues
status: scrapped
type: epic
priority: normal
created_at: 2026-02-21T08:27:20Z
updated_at: 2026-02-21T09:11:07Z
parent: linear-tui-q503
blocked_by:
    - linear-tui-ppmo
    - linear-tui-yuhs
---

Deep support for issue relationships — the key differentiator requested.

## Relationship Types (from Linear API)
- **blocks** — this issue blocks another
- **blocked-by** — this issue is blocked by another
- **related** — general relation
- **duplicate** — marks as duplicate
- **parent/child** — hierarchical (sub-issues)

## Features

### In Detail View
- Show all relationships grouped by type
- Each related issue shows: ID, title, status
- Navigate to any related issue (enter)
- Visual indicator for blocked issues (e.g., red icon)

### Blocking Picker (\`b\` key)
- Show all issues in team/project
- Toggle blocking/blocked-by status
- Search within picker
- Show current blocking state (● blocking, ○ not)

### Sub-issues
- In detail view, show sub-issues as indented list
- In list view, optionally show as tree hierarchy
- Create sub-issue from detail view (auto-sets parent)

### CLI Support
- \`linear-tui view <id>\` shows relationships section
- \`linear-tui new --parent <id>\` creates sub-issue
- \`linear-tui update <id> --add-blocking <id>\` adds blocking relation
- \`linear-tui update <id> --add-blocked-by <id>\` adds blocked-by relation
- \`linear-tui update <id> --remove-relation <relation-id>\` removes relation

## API Layer
- \`getIssueRelations(issueId)\` — all relations for an issue
- \`createRelation(issueId, relatedId, type)\` — create relationship
- \`deleteRelation(relationId)\` — remove relationship
- Relation types: blocks, blockedBy, related, duplicate

## Reasons for Scrapping

This epic has zero child tasks. All its actual work is already tracked under other epics:
- `linear-tui-m04o` (Relationship & sub-issue API functions) under API Layer
- `linear-tui-gx76` (Relationship display in detail view) under Issue Detail View
- `linear-tui-v9tg` (Blocking/parent picker modals) under Create & Edit Views

The epic was redundant — it duplicated descriptions that exist elsewhere.
