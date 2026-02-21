---
# linear-tui-xqxj
title: Search & filtering helpers
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:28:29Z
updated_at: 2026-02-21T10:10:11Z
parent: linear-tui-ppmo
blocked_by:
    - linear-tui-lavb
---

Search functionality and filter building utilities.

## Functions (src/api/search.ts)

### \`searchIssues(query, options?)\`
- Full-text search across issues
- Uses SDK: \`client.searchIssues(query)\` or \`client.issues({ filter })\`
- Options: { teamId?, limit? }
- Returns: Issue[]

### \`buildFilter(options)\`
- Converts user-facing filter options into Linear SDK filter format
- Input: { team?, status?, priority?, assignee?, label?, search? }
- Output: IssueFilter compatible with SDK

## Notes
- Linear API supports filtering by: state name, priority number, label name, assignee, team, project
- Priority mapping: 0=No priority, 1=Urgent, 2=High, 3=Medium, 4=Low
- Combine with issuesearch for text + filter queries

## Summary of Changes

Created `src/api/search.ts` with:
- `buildFilter(options)` — converts UserFacingFilter to IssueFilter
- `filterIssues(client, options, pagination?)` — search+filter with pagination
- Re-exports `searchIssues` from metadata.ts

Search and filtering was already partially implemented in getIssues() filter support. This adds the user-facing filter builder.
