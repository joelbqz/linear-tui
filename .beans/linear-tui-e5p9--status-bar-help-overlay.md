---
# linear-tui-e5p9
title: Status bar & help overlay
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:29:25Z
updated_at: 2026-02-21T10:12:39Z
parent: linear-tui-zm3h
blocked_by:
    - linear-tui-4fsw
---

Bottom status bar and help modal.

## Status Bar
- Fixed at bottom of screen
- Shows: current view name, key hints for current context
- Example: "List | ↑↓ navigate  enter view  c create  / search  ? help"
- Uses dim text for hints

## Help Overlay
- Triggered by ? key
- Modal overlay (centered box with border)
- Lists all keybindings grouped by context
- Esc to close

## Components
- \`src/components/StatusBar.tsx\`
- \`src/components/HelpOverlay.tsx\`


## Scope Display
- Status bar format: "[Workspace / Team / Project] List | ↑↓ navigate  enter view  c create  P project  T team  ? help"
- Scope shown in bold or highlighted

## Summary of Changes

Already implemented in App.tsx during the app shell task:
- Status bar at bottom with [workspace / team / project] scope display + key hints
- Help overlay triggered by ? key, shows all keybindings grouped by context
- Uses keybinding data from src/lib/keybindings.ts
- Inline in App.tsx rather than separate components (simple enough to keep together)
