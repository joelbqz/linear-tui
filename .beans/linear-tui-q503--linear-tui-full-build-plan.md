---
# linear-tui-q503
title: Linear TUI - Full Build Plan
status: completed
type: milestone
priority: normal
created_at: 2026-02-21T08:26:20Z
updated_at: 2026-02-21T10:44:25Z
---

Build a terminal UI + CLI application for Linear issue tracking, modeled after the beans reference app.

**Tech stack:** Bun, React 19, OpenTUI, @linear/sdk, OAuth 2.0 (PKCE)

**Core capabilities:**
- OAuth 2.0 authentication with PKCE flow
- Full CRUD on Linear issues
- Relationships: sub-issues, blocking/blocked-by, parent/child
- Interactive TUI with list, detail, create/edit views
- CLI mode for agents: `linear-tui new|update|view|list`
- Search, filtering, keyboard navigation

## Todo
- [x] Create all epic and task beans
- [ ] Begin implementation

All epics completed: Project Setup & OAuth, Linear API Layer, React Query Data Layer, TUI Core Shell & Navigation, Issue List View, Issue Detail View, Create & Edit Issue Views, CLI Mode for Agents.
