# CLAUDE.md

**IMPORTANT**: before you do anything else, run the `beans prime` command and heed its output.

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A terminal UI (TUI) application for Linear, built with React 19 and OpenTUI — a framework that uses a custom React reconciler to render components to the terminal.

## Commands

- `bun install` — install dependencies
- `bun dev` — run in watch mode (auto-reloads on file changes)
- `bun run src/index.tsx` — run once without watching

No test runner or linter is configured yet.

## Architecture

- **Runtime:** Bun (ES modules, native TypeScript)
- **UI Framework:** OpenTUI (`@opentui/core` + `@opentui/react`) — provides terminal rendering via a custom React reconciler
- **Entry point:** `src/index.tsx` — creates a CLI renderer, then mounts a React component tree into it

### OpenTUI Rendering Model

JSX maps to terminal primitives, not DOM elements:
- `<box>` — layout container (supports flexbox props: `alignItems`, `justifyContent`, `flexGrow`)
- `<text>` — text display (supports `attributes` like `TextAttributes.DIM`)
- `<ascii-font>` — styled ASCII text (e.g., `font="tiny"`)

Layout is powered by Yoga (flexbox engine). The rendering pipeline: `createCliRenderer()` → `createRoot(renderer)` → `.render(<App />)`.

### TSX Configuration

JSX import source is `@opentui/react` (not `react` or `react-dom`), configured in `tsconfig.json`. This means JSX automatically resolves to OpenTUI's reconciler — do not import from `react-dom`.

## Project Structure

```
src/
  index.tsx                  # Entry point: renderer setup + mount
  App.tsx                    # Root component: view routing, global keyboard handling
  types/
    linear.ts                # Linear API domain types (Issue, Team, WorkflowState, etc.)
    views.ts                 # View state enum and navigation types
  api/
    client.ts                # Linear API client (stubs during early dev, real calls later)
    queries.ts               # Query functions (fetchIssues, fetchIssue, etc.)
    mutations.ts             # Mutation functions (updateIssueStatus, etc.)
  hooks/                     # Custom hooks, one per file, named use*.ts
  components/
    views/                   # Full-screen views (IssueList, IssueDetail)
    pickers/                 # Modal overlays (StatusPicker, PriorityPicker)
    shared/                  # Reusable pieces (StatusBadge, KeyHint, Footer)
  lib/                       # Pure functions + constants (zero React imports)
    keybindings.ts           # Key binding definitions as data
    colors.ts                # Theme colors and text attribute helpers
    format.ts                # Date formatting, string truncation, etc.
```

## Coding Conventions

**Component rules:**
- One component per file, named export, file named after component
- Every component with props gets a `Readonly` interface named `[ComponentName]Props`
- Components render OpenTUI primitives only — never DOM elements
- Keep components focused: layout OR interaction, not both

**State management:**
- Derive, don't sync — use `useMemo` or inline computation, never `useEffect` to sync state
- `useEffect` is for genuine side effects only (subscriptions, data fetching, renderer interaction). Include a comment explaining why when used.
- Minimize state surface — store `selectedIndex: number`, derive `selectedItem` from list + index

**Keyboard handling:**
- Define bindings as data in `src/lib/keybindings.ts` (keys + description, `as const`)
- Wrap `useKeyboard` in a custom `useKeymap` hook — components supply handler callbacks, not key-matching code
- Help overlay is generated from the same keybinding data

**Data layer (React Query):**
- `@tanstack/react-query` manages all server state in the TUI (CLI commands call API functions directly)
- `src/api/` owns all Linear API interaction — components never call fetch/GraphQL directly
- Query hooks in `src/hooks/queries/` wrap API functions: `useIssues`, `useIssue`, `useTeams`, etc.
- Mutation hooks use optimistic updates: patch cache immediately, rollback on error, invalidate on settle
- During early dev, `api/client.ts` returns hardcoded fixture data with the same signatures as real calls

**View routing:**
- `App` owns a `viewState` and renders the corresponding view component
- Modal views (pickers, help) render on top of parent view; `App` manages stacking
- Navigation via a `useNavigation` hook with `push`, `pop`, `replace`

**TypeScript discipline:**
- No `as` casts, no `any`, no `!` non-null assertions without a justifying comment
- Use `import type` for type-only imports
- Prefer `interface` for object shapes, `type` for unions/intersections

**Styling:**
- Shared colors in `src/lib/colors.ts` as a flat object
- Use `TextAttributes` and built-in elements (`<b>`, `<i>`, `<u>`) directly — no wrapper components for styling

**General:**
- Hooks go in `src/hooks/`, one per file
- Pure utilities in `src/lib/` — no React imports allowed
- Shared types in `src/types/`; component-specific props stay in the component file

## Reference Application

`app-for-reference/` contains the **beans** TUI — a Go/Bubbletea terminal issue tracker. Use it as inspiration for patterns and functionality when building this app:

- **Feature scope:** List views, detail views, create/edit modals, picker components (status, priority, tags, type), keyboard shortcut help, search/filtering
- **UI patterns:** `internal/tui/` has the main TUI model with views for list, detail, and modals; `internal/ui/` has reusable primitives (styled tree rendering, shared styles)
- **Architecture:** Separate packages for core domain logic (`beancore`), configuration (`config`), GraphQL API (`graph`), search, and output formatting — good model for separating concerns in our React/OpenTUI version
- **Keyboard-driven navigation:** Keybinding definitions in `tui/keys.go`, contextual help overlay in `tui/help.go`

This is a different tech stack (Go/Bubbletea vs TypeScript/React/OpenTUI), so adapt the patterns to React idioms — components, hooks, and props rather than Elm-style message passing.
