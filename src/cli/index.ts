const args = process.argv.slice(2);
const command = args[0];

async function main(): Promise<void> {
  if (command === "--help" || command === "-h") {
    printHelp();
    return;
  }

  if (command === "--version" || command === "-v") {
    console.log("linear-tui 0.1.0");
    return;
  }

  if (command === "auth") {
    const { authCommand } = await import("./commands/auth.ts");
    await authCommand(args.slice(1));
    return;
  }

  if (command === "init") {
    const { initCommand } = await import("./commands/init.ts");
    await initCommand();
    return;
  }

  if (command === "list" || command === "ls") {
    const { listCommand } = await import("./commands/list.ts");
    await listCommand(args.slice(1));
    return;
  }

  if (command === "view" || command === "show") {
    const { viewCommand } = await import("./commands/view.ts");
    await viewCommand(args.slice(1));
    return;
  }

  if (command === "new" || command === "create") {
    const { newCommand } = await import("./commands/new.ts");
    await newCommand(args.slice(1));
    return;
  }

  if (command === "update" || command === "edit") {
    const { updateCommand } = await import("./commands/update.ts");
    await updateCommand(args.slice(1));
    return;
  }

  if (command === "teams") {
    const { teamsCommand } = await import("./commands/teams.ts");
    await teamsCommand(args.slice(1));
    return;
  }

  if (command === "states") {
    const { statesCommand } = await import("./commands/states.ts");
    await statesCommand(args.slice(1));
    return;
  }

  // No subcommand — launch TUI
  if (!command) {
    const { launchTUI } = await import("../tui.tsx");
    await launchTUI();
    return;
  }

  console.error(`Unknown command: ${command}`);
  console.error('Run "linear-tui --help" for usage.');
  process.exit(1);
}

function printHelp(): void {
  console.log(`linear-tui — Terminal UI for Linear

Usage:
  linear-tui              Launch the TUI
  linear-tui --help       Show this help message
  linear-tui --version    Show version

Commands:
  init                    Configure workspace, team, and project
  auth                    Show authenticated workspaces
  auth login              Authenticate via OAuth (browser)
  auth login --api-key <key>  Authenticate with a personal API key
  auth logout <slug>      Log out of a workspace
  auth logout --all       Log out of all workspaces

  list [flags]            List issues (alias: ls)
    --team <key>          Filter by team
    --status <name>       Filter by status
    --assignee <name|me>  Filter by assignee
    --label <name>        Filter by label
    --priority <0-4>      Filter by priority
    --limit <n>           Max results (default 25)
    --all                 Fetch all pages
    --json                JSON output

  view <issue-id> [flags] View issue detail (alias: show)
    --comments            Include comments
    --json                JSON output

  new [flags]             Create a new issue (alias: create)
    --title <title>       Issue title (required)
    --team <key>          Team (defaults to config)
    --description <text>  Description
    --status <name>       Workflow state
    --priority <0-4>      Priority
    --assignee <name|me>  Assignee
    --label <name>        Label
    --parent <id>         Parent issue
    --json                JSON output

  update <issue-id> [flags]  Update an issue (alias: edit)
    --title <title>       New title
    --status <name>       New status
    --priority <0-4>      New priority
    --assignee <name|me>  New assignee
    --add-label <name>    Add a label
    --remove-label <name> Remove a label
    --parent <id>         Set parent
    --remove-parent       Remove parent
    --json                JSON output

  teams [flags]           List available teams
    --json                JSON output

  states [team] [flags]   List workflow states for a team
    --json                JSON output`);
}

main();
