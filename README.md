# linear-tui

A terminal UI for [Linear](https://linear.app), built with React 19 and [OpenTUI](https://github.com/anomalyco/opentui).

Browse, create, and update issues without leaving your terminal. Includes both an interactive TUI and a non-interactive CLI for scripting and AI agents.

## Requirements

- [Bun](https://bun.sh) v1.1+
- A Linear account with an API key or OAuth app

## Install

```bash
git clone https://github.com/joelbqz/linear-tui.git
cd linear-tui
bun install
```

## Authentication

### Option A: Personal API key (simplest)

1. Go to [Linear Settings > API](https://linear.app/settings/api) and create a personal API key
2. Run:

```bash
bun start auth login --api-key <your-key>
```

### Option B: OAuth (browser-based)

Requires a Linear OAuth app with `CLIENT_ID` set:

```bash
LINEAR_CLIENT_ID=<your-client-id> bun start auth login
```

This opens your browser to authorize, then stores the token locally.

### Check auth status

```bash
bun start auth status
```

### Log out

```bash
bun start auth logout <workspace-slug>
bun start auth logout --all
```

## Setup

Configure which workspace, team, and project to use in the current directory:

```bash
bun start init
```

This creates a `.linear-tui.json` file:

```json
{
  "workspace": "my-company",
  "team": "ENG",
  "project": "Q1 Sprint"
}
```

## Interactive TUI

```bash
bun start
# or
bun dev  # with hot reload
```

### Keyboard shortcuts

| Key | Context | Action |
|-----|---------|--------|
| `j` / `k` | List | Navigate up/down |
| `Enter` | List | Open issue detail |
| `c` | List | Create new issue |
| `/` | List | Filter/search |
| `s` | List/Detail | Change status |
| `p` | List/Detail | Change priority |
| `a` | List/Detail | Change assignee |
| `l` | List/Detail | Change labels |
| `b` | Detail | Manage blocking relations |
| `e` | Detail | Edit issue |
| `y` | List/Detail | Copy issue ID |
| `r` | List/Detail | Refresh |
| `?` | Global | Toggle help |
| `Esc` | Global | Go back / close |
| `q` | Global | Quit |

## CLI Commands

All commands support `--json` for machine-readable output.

```bash
# List issues
bun start list
bun start list --status "In Progress" --assignee me --limit 10
bun start list --json

# View issue detail
bun start view ENG-123
bun start view ENG-123 --comments --json

# Create issue
bun start new --title "Fix login bug" --priority 2 --assignee me
bun start new --title "Sub-task" --parent ENG-123

# Update issue
bun start update ENG-123 --status "In Progress" --priority 1
bun start update ENG-123 --add-label bug --assignee me

# List teams and workflow states
bun start teams
bun start states
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `LINEAR_API_KEY` | Skip stored auth, use this API key directly |
| `LINEAR_CLIENT_ID` | OAuth app client ID (for `auth login` without `--api-key`) |

## License

MIT
