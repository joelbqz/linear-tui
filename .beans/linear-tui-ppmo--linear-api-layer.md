---
# linear-tui-ppmo
title: Linear API Layer
status: completed
type: epic
priority: normal
created_at: 2026-02-21T08:27:19Z
updated_at: 2026-02-21T10:10:11Z
parent: linear-tui-q503
blocking:
    - linear-tui-1n34
    - linear-tui-91ht
    - linear-tui-rhik
    - linear-tui-39bt
    - linear-tui-yuhs
blocked_by:
    - linear-tui-ze4s
---

Abstraction layer over @linear/sdk providing typed functions for all issue operations.

## Scope
- Issue CRUD (create, read, update, delete/archive)
- Relationship management (parent/child, sub-issues, blocking/blocked-by)
- Team, project, label, workflow state queries
- User/assignee queries
- Search & filtering
- Pagination helpers

## Key API Functions
- \`getIssues(filter)\` — list issues with cursor pagination
- \`getIssue(id)\` — single issue with all relations
- \`createIssue(input)\` — create with team, title, description, labels, assignee, parent, etc.
- \`updateIssue(id, input)\` — update any field
- \`deleteIssue(id)\` — archive/delete
- \`addRelation(issueId, relatedId, type)\` — blocking, blocked-by, duplicate, related
- \`removeRelation(relationId)\` — remove a relationship
- \`getTeams()\`, \`getWorkflowStates(teamId)\`, \`getLabels(teamId)\`, \`getMembers(teamId)\`
- \`searchIssues(query)\` — full-text search

## Notes
- Use the SDK's built-in pagination (nodes/pageInfo)
- All functions should handle token refresh transparently
- Return typed interfaces, not raw SDK objects

## Summary of Changes

All 4 child tasks completed:
1. Issue CRUD in src/api/issues.ts
2. Team/state/label/member queries in src/api/metadata.ts
3. Search & filter helpers in src/api/search.ts
4. Relation & sub-issue helpers in src/api/relations.ts

Types in src/types/linear.ts. All functions return lean domain types.
