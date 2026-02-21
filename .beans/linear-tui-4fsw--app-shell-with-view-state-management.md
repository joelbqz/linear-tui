---
# linear-tui-4fsw
title: App shell with view state management
status: completed
type: task
priority: normal
created_at: 2026-02-21T08:29:25Z
updated_at: 2026-02-21T10:12:01Z
parent: linear-tui-zm3h
blocking:
    - linear-tui-2wwa
    - linear-tui-lsys
    - linear-tui-e5p9
    - linear-tui-zdn8
blocked_by:
    - linear-tui-1tpt
---

Root App component with view state routing.

## View States
- \`list\` — issue list (default)
- \`detail\` — issue detail
- \`create\` — create issue form
- \`edit\` — edit issue form
- \`help\` — help overlay (rendered on top of current view)
- Picker states (modal overlays): status, priority, assignee, label, parent, blocking

## View Stack
- Maintain a stack of views for back navigation
- Push new view on enter/action, pop on esc/backspace
- Each stack entry: { view, props } (e.g., { view: 'detail', props: { issueId: '...' } })

## App Component Structure
\`\`\`tsx
<App>
  <box flexGrow={1} flexDirection="column">
    {/* Current view */}
    {currentView === 'list' && <IssueList />}
    {currentView === 'detail' && <IssueDetail issue={...} />}
    {currentView === 'create' && <CreateIssueForm />}
    
    {/* Status bar at bottom */}
    <StatusBar />
    
    {/* Modal overlays */}
    {showHelp && <HelpOverlay />}
    {showPicker && <PickerModal />}
  </box>
</App>
\`\`\`

## Files
- \`src/components/App.tsx\`
- \`src/hooks/useViewStack.ts\`


## Workspace/Team/Project Scoping
- App reads `.linear-tui.json` on launch to determine workspace, team, project
- If no config: show InitWizard (workspace → team → project selection)
- Workspace determines which OAuth token to use (multi-account)
- Pass { workspace, team, project } through React context
- Status bar shows: `[Workspace / Team / Project]`
- `P` key switches project, `T` key switches team

## Summary of Changes

Created `src/hooks/useViewStack.ts`:
- push/pop/replace/reset navigation with view stack
- Tracks canGoBack, current view, full stack

Created `src/hooks/useAppContext.ts`:
- AppContext with ResolvedConfig and ViewStackActions
- useAppContext hook with error boundary

Created `src/lib/keybindings.ts`:
- Keybinding data (key + description + context) for global/list/detail/modal

Created `src/lib/colors.ts`:
- Tokyo Night-inspired theme colors
- priorityColor() and stateColor() helpers

Updated `src/App.tsx`:
- Loads .linear-tui.json config on mount
- View routing for issue-list, issue-detail, create-issue
- Global keyboard: q=quit, ?=help, esc=back
- Status bar showing [workspace / team / project] + key hints
- Help overlay generated from keybinding data
- AppContext.Provider wraps view tree

Updated `src/tui.tsx`:
- exitOnCtrlC: false for custom Ctrl+C handling
