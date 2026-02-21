import { createInterface } from "node:readline/promises";
import { getClient } from "../../config/client.ts";
import { listWorkspaces } from "../../config/store.ts";
import { writeLocalConfig } from "../../config/local.ts";
import { getTeams, getProjects } from "../../api/metadata.ts";

export async function initCommand(): Promise<void> {
  const workspaces = await listWorkspaces();
  if (workspaces.length === 0) {
    console.error(
      "No authenticated workspaces found.\n" +
        'Run "linear-tui auth login" first.',
    );
    process.exit(1);
  }

  const rl = createInterface({ input: process.stdin, output: process.stdout });

  try {
    // Step 1: Select workspace
    let workspaceSlug: string;
    if (workspaces.length === 1) {
      workspaceSlug = workspaces[0]!.slug;
      console.log(`Using workspace: ${workspaceSlug}`);
    } else {
      console.log("\nAvailable workspaces:");
      workspaces.forEach(({ slug }, i) => {
        console.log(`  ${i + 1}. ${slug}`);
      });
      const choice = await rl.question("\nSelect workspace (number): ");
      const index = parseInt(choice, 10) - 1;
      const selected = workspaces[index];
      if (!selected) {
        console.error("Invalid selection.");
        process.exit(1);
      }
      workspaceSlug = selected.slug;
    }

    // Step 2: Select team
    const client = await getClient(workspaceSlug);
    const teams = await getTeams(client);

    if (teams.length === 0) {
      console.error("No teams found in this workspace.");
      process.exit(1);
    }

    console.log("\nAvailable teams:");
    teams.forEach((team, i) => {
      console.log(`  ${i + 1}. ${team.key} — ${team.name}`);
    });
    const teamChoice = await rl.question("\nSelect team (number): ");
    const teamIndex = parseInt(teamChoice, 10) - 1;
    const selectedTeam = teams[teamIndex];
    if (!selectedTeam) {
      console.error("Invalid selection.");
      process.exit(1);
    }

    // Step 3: Select project (optional)
    const projects = await getProjects(client, selectedTeam.id);
    let projectName: string | undefined;

    if (projects.length > 0) {
      console.log("\nAvailable projects:");
      projects.forEach((project, i) => {
        console.log(`  ${i + 1}. ${project.name} (${project.state})`);
      });
      console.log(`  ${projects.length + 1}. (none)`);
      const projectChoice = await rl.question("\nSelect project (number, or press enter to skip): ");
      if (projectChoice) {
        const projectIndex = parseInt(projectChoice, 10) - 1;
        const selectedProject = projects[projectIndex];
        if (selectedProject) {
          projectName = selectedProject.name;
        }
      }
    }

    // Write config
    const config = {
      workspace: workspaceSlug,
      team: selectedTeam.key,
      ...(projectName ? { project: projectName } : {}),
    };

    const filePath = await writeLocalConfig(process.cwd(), config);
    console.log(`\nWrote ${filePath}`);
    console.log(JSON.stringify(config, null, 2));
  } finally {
    rl.close();
  }
}
