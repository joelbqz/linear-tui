---
# linear-tui-m04o
title: Relationship & sub-issue API functions
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:28:29Z
updated_at: 2026-02-21T10:10:11Z
parent: linear-tui-ppmo
blocked_by:
    - linear-tui-lavb
---

API functions for managing issue relationships.

## Functions (src/api/relations.ts)

### \`getIssueRelations(issueId)\`
- Returns: IssueRelation[] with { id, type, relatedIssue: { id, identifier, title, state } }
- Includes both directions: relations where this issue is source OR target
- Uses SDK: issue.relations() + issue.inverseRelations()

### \`createRelation(issueId, relatedIssueId, type)\`
- type: 'blocks' | 'blocked_by' | 'related' | 'duplicate'
- Maps to SDK: \`client.createIssueRelation({ issueId, relatedIssueId, type })\`
- Linear relation types: blocks, duplicate, related

### \`deleteRelation(relationId)\`
- Uses SDK: \`client.deleteIssueRelation(relationId)\`

### \`getChildren(issueId)\`
- Returns: Issue[] (sub-issues where parent = this issue)
- Uses SDK: issue.children()

### \`setParent(issueId, parentId | null)\`
- Uses SDK: \`client.updateIssue(issueId, { parentId })\`

## Types (src/types/relation.ts)
- \`IssueRelation\` interface
- \`RelationType\` enum

## Summary of Changes

Created `src/api/relations.ts` with:
- `getIssueRelations(client, issueId)` — both directions (relations + inverse)
- `getChildren(client, issueId)` — sub-issues
- `setParent(client, issueId, parentId)` — set/clear parent
- Re-exports `addRelation`, `removeRelation`, `IssueRelationType` from issues.ts

Core relation CRUD was already in issues.ts; this adds the dedicated query helpers.
