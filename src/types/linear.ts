/** Lean domain types for display — not full SDK objects */

export interface Issue {
  id: string;
  identifier: string;
  title: string;
  description: string | null;
  priority: number; // 0=None, 1=Urgent, 2=High, 3=Normal, 4=Low
  priorityLabel: string;
  number: number;
  url: string;
  createdAt: Date;
  updatedAt: Date;
  stateId: string;
  state: WorkflowState | null;
  assigneeId: string | null;
  assignee: User | null;
  labelIds: string[];
  labels: Label[];
  parentId: string | null;
  parent: IssueSummary | null;
  children: IssueSummary[];
  relations: IssueRelation[];
  projectId: string | null;
  teamId: string;
  dueDate: string | null;
  estimate: number | null;
}

/** Minimal issue reference for parent/child/relation display */
export interface IssueSummary {
  id: string;
  identifier: string;
  title: string;
  state: WorkflowState | null;
}

export interface IssueRelation {
  id: string;
  type: string;
  relatedIssue: IssueSummary;
}

export interface Team {
  id: string;
  name: string;
  key: string;
  color: string | null;
  description: string | null;
}

export interface WorkflowState {
  id: string;
  name: string;
  color: string;
  type: string; // "triage" | "backlog" | "unstarted" | "started" | "completed" | "canceled"
  position: number;
}

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface User {
  id: string;
  name: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
}

export interface Project {
  id: string;
  name: string;
  state: string;
  color: string;
  description: string;
}

export interface IssueFilter {
  teamId?: string;
  assigneeId?: string;
  stateId?: string;
  labelIds?: string[];
  projectId?: string;
  search?: string;
  first?: number;
  after?: string;
}

export interface CreateIssueInput {
  title: string;
  description?: string;
  teamId: string;
  stateId?: string;
  priority?: number;
  assigneeId?: string;
  labelIds?: string[];
  parentId?: string;
  projectId?: string;
  estimate?: number;
  dueDate?: string;
}

export interface UpdateIssueInput {
  title?: string;
  description?: string;
  stateId?: string;
  priority?: number;
  assigneeId?: string | null;
  labelIds?: string[];
  parentId?: string | null;
  projectId?: string | null;
  estimate?: number | null;
  dueDate?: string | null;
}

export interface PageInfo {
  hasNextPage: boolean;
  endCursor: string | null;
}
