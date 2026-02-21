import type { Issue } from "../types/linear.ts";
import { colors, priorityColor } from "../lib/colors.ts";
import { priorityIcon, truncate, padEnd } from "../lib/format.ts";
import { StatusBadge } from "./shared/StatusBadge.tsx";

interface IssueRowProps {
  readonly issue: Issue;
  readonly isSelected: boolean;
  readonly width?: number;
}

export function IssueRow({ issue, isSelected, width = 80 }: IssueRowProps) {
  const bg = isSelected ? colors.bgHighlight : undefined;
  const idWidth = 10;
  const priorityWidth = 4;
  const statusWidth = 2;
  const assigneeWidth = 12;
  const padding = 4; // spaces between columns
  const titleWidth = Math.max(20, width - idWidth - priorityWidth - statusWidth - assigneeWidth - padding);

  const isDim = issue.state?.type === "completed" || issue.state?.type === "canceled";
  const titleColor = isDim ? colors.textDim : colors.text;

  return (
    <box
      height={1}
      flexDirection="row"
      backgroundColor={bg}
      gap={1}
    >
      <text fg={colors.accent} width={idWidth}>
        {padEnd(issue.identifier, idWidth)}
      </text>
      <StatusBadge state={issue.state} />
      <text fg={priorityColor(issue.priority)} width={priorityWidth}>
        {priorityIcon(issue.priority)}
      </text>
      <text fg={titleColor} flexGrow={1}>
        {truncate(issue.title, titleWidth)}
      </text>
      {issue.assignee && (
        <text fg={colors.textMuted} width={assigneeWidth}>
          {truncate(issue.assignee.displayName, assigneeWidth)}
        </text>
      )}
    </box>
  );
}
