---
# linear-tui-rhik
title: Issue List View
status: completed
type: epic
priority: normal
created_at: 2026-02-21T08:27:19Z
updated_at: 2026-02-21T10:31:49Z
parent: linear-tui-q503
blocked_by:
    - linear-tui-zm3h
    - linear-tui-ppmo
    - linear-tui-91ht
---

The main list view showing issues in a scrollable, navigable list.

## Features
- Scrollable list of issues with keyboard navigation
- Columns: ID (e.g. ENG-123), status icon/color, title, priority, assignee, labels
- Active row highlighting
- Two-column layout: list + preview pane (when terminal ≥ 120 cols wide)
- Filter bar (/ key) — filter issues client-side by text
- Status/priority/team filtering
- Loading state with spinner
- Empty state
- Pagination (load more on scroll or key)

## Components
- \`<IssueList />\` — main list container
- \`<IssueRow />\` — single issue row with columns
- \`<PreviewPane />\` — right-side preview of highlighted issue
- \`<FilterBar />\` — search/filter input
- \`<LoadingSpinner />\` — loading indicator

## Data Flow
- Fetch issues on mount (useEffect + useState)
- Store issues in state, filter client-side
- Cursor-based pagination for loading more
- Refresh on return from detail/edit views

## Summary
All 3 children completed: IssueList+IssueRow, PreviewPane, FilterBar. Full list view with navigation, search, two-column layout.
