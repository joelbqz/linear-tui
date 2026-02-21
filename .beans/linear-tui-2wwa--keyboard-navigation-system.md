---
# linear-tui-2wwa
title: Keyboard navigation system
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:29:25Z
updated_at: 2026-02-21T10:14:06Z
parent: linear-tui-zm3h
blocked_by:
    - linear-tui-4fsw
---

Global and context-specific keyboard handling.

## Design
- Use OpenTUI's \`useKeyboard\` hook
- Context-aware: different keys active depending on current view
- Global keys (always active): q/ctrl+c (quit), ? (help)
- View-specific keys registered per component

## Key Definitions
Define keybindings as data (for help overlay rendering):
\`\`\`ts
interface Keybinding {
  key: string;        // display string: "j/k", "enter", "?"
  description: string; // "Navigate up/down"
  context: string;    // "list", "detail", "global"
}
\`\`\`

## Files
- \`src/hooks/useKeyboard.ts\` — wrapper around OpenTUI useKeyboard with context
- \`src/config/keybindings.ts\` — keybinding definitions


## Additional Keybindings
- P — switch project (opens ProjectPicker from any view)
- T — switch team (opens TeamPicker, resets project scope)

## Summary of Changes

Created `src/hooks/useKeymap.ts` — maps key names to handler callbacks with modifier support (ctrl+c, shift+tab, etc.). Components supply handler objects, useKeymap does the matching.

Keybinding data already in `src/lib/keybindings.ts`. Global keyboard handling already in App.tsx (q=quit, ?=help, esc=back, ctrl+c=quit).
