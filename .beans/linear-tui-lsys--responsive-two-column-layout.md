---
# linear-tui-lsys
title: Responsive two-column layout
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:29:25Z
updated_at: 2026-02-21T10:14:06Z
parent: linear-tui-zm3h
blocked_by:
    - linear-tui-4fsw
---

Adapt layout based on terminal width.

## Rules
- Terminal < 120 cols: single column, list takes full width
- Terminal >= 120 cols: two columns — list (flex-grow) + preview pane (max 80 cols)

## Implementation
- Use \`useTerminalDimensions()\` hook from OpenTUI
- Pass \`showPreview\` prop to list view
- Preview pane shows summary of currently highlighted issue

## Components
- Logic lives in \`<App />\` — reads terminal width, passes layout mode down

## Summary of Changes

Added `useTerminalDimensions` to App.tsx. `showPreview = width >= 120` controls two-column layout. Issue list view renders preview pane box when wide enough. Single column on narrow terminals.
