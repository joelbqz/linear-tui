import type { LinearClient } from "@linear/sdk";
import type { Team, WorkflowState, Label, User, Project } from "../types/linear.ts";

export async function getTeams(client: LinearClient): Promise<Team[]> {
  const connection = await client.teams();
  return connection.nodes.map(t => ({
    id: t.id,
    name: t.name,
    key: t.key,
    color: t.color ?? null,
    description: t.description ?? null,
  }));
}

export async function getWorkflowStates(
  client: LinearClient,
  teamId: string,
): Promise<WorkflowState[]> {
  const connection = await client.workflowStates({
    filter: { team: { id: { eq: teamId } } },
  });
  return connection.nodes
    .map(s => ({
      id: s.id,
      name: s.name,
      color: s.color,
      type: s.type,
      position: s.position,
    }))
    .sort((a, b) => a.position - b.position);
}

export async function getLabels(
  client: LinearClient,
  teamId?: string,
): Promise<Label[]> {
  const filter = teamId
    ? { or: [{ team: { id: { eq: teamId } } }, { team: { null: true } }] }
    : undefined;

  const connection = await client.issueLabels({
    filter: filter as Record<string, unknown>,
  });
  return connection.nodes.map(l => ({
    id: l.id,
    name: l.name,
    color: l.color,
  }));
}

export async function getMembers(
  client: LinearClient,
  teamId: string,
): Promise<User[]> {
  // Fetch the team, then its members
  const team = await client.team(teamId);
  const memberships = await team.members();
  return memberships.nodes
    .filter(u => u.active)
    .map(u => ({
      id: u.id,
      name: u.name,
      displayName: u.displayName,
      email: u.email,
      avatarUrl: u.avatarUrl ?? null,
    }));
}

export async function getProjects(
  client: LinearClient,
  teamId?: string,
): Promise<Project[]> {
  const filter = teamId
    ? { accessibleTeams: { id: { eq: teamId } } }
    : undefined;

  const connection = await client.projects({
    filter: filter as Record<string, unknown>,
  });
  return connection.nodes.map(p => ({
    id: p.id,
    name: p.name,
    state: p.state,
    color: p.color,
    description: p.description,
  }));
}

export async function searchIssues(
  client: LinearClient,
  query: string,
  teamId?: string,
): Promise<{ id: string; identifier: string; title: string }[]> {
  const filter: Record<string, unknown> = {};
  if (teamId) {
    filter["team"] = { id: { eq: teamId } };
  }
  filter["searchableContent"] = { contains: query };

  const connection = await client.issues({ filter, first: 20 });
  return connection.nodes.map(i => ({
    id: i.id,
    identifier: i.identifier,
    title: i.title,
  }));
}
