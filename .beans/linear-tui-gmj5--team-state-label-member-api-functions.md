---
# linear-tui-gmj5
title: Team, state, label, member API functions
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:28:29Z
updated_at: 2026-02-21T10:09:21Z
parent: linear-tui-ppmo
---

API functions for fetching metadata used by pickers and forms.

## Functions (src/api/metadata.ts)

### \`getTeams()\`
- Returns: Team[] with { id, name, key }
- Uses SDK: \`client.teams()\`

### \`getWorkflowStates(teamId)\`
- Returns: WorkflowState[] with { id, name, color, type }
- Ordered by position
- Uses SDK: \`client.workflowStates({ filter: { team: { id: { eq: teamId } } } })\`

### \`getLabels(teamId)\`
- Returns: Label[] with { id, name, color }
- Includes workspace-level labels + team-specific
- Uses SDK: \`client.issueLabels()\`

### \`getMembers(teamId)\`
- Returns: User[] with { id, name, displayName, email, avatarUrl }
- Uses SDK: team.members()

### \`getProjects(teamId?)\`
- Returns: Project[] with { id, name, state }
- Uses SDK: \`client.projects()\`

## Caching
- Cache team/state/label/member data for the session (these change rarely)
- Simple in-memory Map with TTL or manual invalidation

## Summary of Changes

Created `src/api/metadata.ts` with:
- `getTeams(client)` — all teams
- `getWorkflowStates(client, teamId)` — sorted by position
- `getLabels(client, teamId?)` — team + workspace labels
- `getMembers(client, teamId)` — active team members
- `getProjects(client, teamId?)` — projects accessible to team
- `searchIssues(client, query, teamId?)` — full-text search

All functions return our lean domain types from src/types/linear.ts.
