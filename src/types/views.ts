export type ViewType =
  | "issue-list"
  | "issue-detail"
  | "create-issue"
  | "edit-issue"
  | "help";

export interface IssueListView {
  type: "issue-list";
}

export interface IssueDetailView {
  type: "issue-detail";
  issueId: string;
}

export interface CreateIssueView {
  type: "create-issue";
}

export interface EditIssueView {
  type: "edit-issue";
  issueId: string;
}

export interface HelpView {
  type: "help";
}

export type ViewState =
  | IssueListView
  | IssueDetailView
  | CreateIssueView
  | EditIssueView
  | HelpView;
