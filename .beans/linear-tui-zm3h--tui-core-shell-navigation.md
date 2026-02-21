---
# linear-tui-zm3h
title: TUI Core Shell & Navigation
status: completed
type: epic
priority: normal
created_at: 2026-02-21T08:27:19Z
updated_at: 2026-02-21T10:15:55Z
parent: linear-tui-q503
blocking:
    - linear-tui-rhik
    - linear-tui-39bt
    - linear-tui-yuhs
blocked_by:
    - linear-tui-ze4s
---

The main TUI application shell: layout, routing between views, keyboard navigation, and help overlay.

## Scope
- App component with view state management (list, detail, create, pickers)
- Keyboard navigation system (useKeyboard hook)
- View stack (push/pop for navigating between views)
- Help overlay (? key) showing all keybindings
- Status bar (bottom) showing current context, key hints
- Responsive layout (single column vs two-column with preview pane at ≥120 cols)
- Error boundary / error display

## Keybindings (modeled after reference app)
- j/k or up/down — navigate list
- enter — view detail
- esc/backspace — go back
- q/ctrl+c — quit
- ? — help overlay
- / — search/filter
- c — create new issue
- e — edit issue (open fields)
- s — change status (picker)
- p — change priority (picker)
- a — change assignee (picker)
- l — change labels (picker)
- b — manage blocking relationships (picker)
- y — copy issue ID

## Components
- \`<App />\` — root, manages view state
- \`<StatusBar />\` — bottom bar with hints
- \`<HelpOverlay />\` — modal with keybindings
- \`<ViewStack />\` — manages view transitions

## Summary of Changes

All 6 children completed: app shell, status bar, help overlay, keyboard system, responsive layout, error handling, config scoping.
