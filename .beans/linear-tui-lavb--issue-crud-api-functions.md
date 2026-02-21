---
# linear-tui-lavb
title: Issue CRUD API functions
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:28:29Z
updated_at: 2026-02-21T10:09:21Z
parent: linear-tui-ppmo
blocking:
    - linear-tui-m04o
    - linear-tui-xqxj
---

Core API functions for issue create, read, update, delete.

## Functions (src/api/issues.ts)

### \`getIssues(options)\`
- Params: { teamId?, assigneeId?, stateId?, labelIds?, projectId?, search?, first?, after? }
- Returns: { issues: Issue[], pageInfo: { hasNextPage, endCursor } }
- Uses SDK: \`client.issues({ filter, first, after })\`

### \`getIssue(idOrKey)\`
- Params: issue UUID or shorthand like ENG-123
- Returns: full Issue with relations loaded
- Uses SDK: \`client.issue(id)\` then load relations

### \`createIssue(input)\`
- Params: { title, description?, teamId, stateId?, priority?, assigneeId?, labelIds?, parentId?, projectId? }
- Returns: created Issue
- Uses SDK: \`client.createIssue(input)\`

### \`updateIssue(id, input)\`
- Params: issue ID + partial update fields
- Returns: updated Issue
- Uses SDK: \`client.updateIssue(id, input)\`

### \`deleteIssue(id)\`
- Archives the issue (Linear doesn't hard-delete)
- Uses SDK: \`client.archiveIssue(id)\`

## Types (src/types/issue.ts)
- \`Issue\` interface with all fields we display
- \`IssueFilter\` for query params
- \`CreateIssueInput\`, \`UpdateIssueInput\`

## Summary of Changes

Created `src/api/issues.ts` with all issue CRUD functions:
- `getIssues(client, filter)` — paginated list with team/assignee/state/label/project/search filters
- `getIssue(client, idOrKey)` — full detail with children and relations loaded
- `createIssue(client, input)` — create with all fields
- `updateIssue(client, id, input)` — partial update
- `deleteIssue(client, id)` — archive
- `addRelation(client, issueId, relatedId, type)` — typed with IssueRelationType enum
- `removeRelation(client, relationId)` — remove relation

Created `src/types/linear.ts` with lean domain types: Issue, IssueSummary, IssueRelation, Team, WorkflowState, Label, User, Project, IssueFilter, CreateIssueInput, UpdateIssueInput, PageInfo.

All SDK objects mapped to clean interfaces with parallel loading for state/assignee/labels.
