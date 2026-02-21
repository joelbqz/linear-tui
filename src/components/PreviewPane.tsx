import type { Issue } from "../types/linear.ts";
import { colors, priorityColor, stateColor } from "../lib/colors.ts";
import { priorityIcon, stateIcon, relativeDate, truncate } from "../lib/format.ts";

interface PreviewPaneProps {
  readonly issue: Issue | null;
}

export function PreviewPane({ issue }: PreviewPaneProps) {
  if (!issue) {
    return (
      <box flexGrow={1} alignItems="center" justifyContent="center">
        <text fg={colors.textDim}>No issue selected</text>
      </box>
    );
  }

  const descriptionLines = issue.description?.split("\n").slice(0, 20) ?? [];

  return (
    <box flexDirection="column" padding={1} gap={1} flexGrow={1}>
      {/* Title */}
      <text fg={colors.textBright}>
        <strong>{issue.identifier}</strong> {issue.title}
      </text>

      {/* Metadata */}
      <box flexDirection="column">
        <box flexDirection="row" gap={1}>
          <text fg={colors.textDim} width={10}>Status</text>
          {issue.state && (
            <text fg={stateColor(issue.state.type)}>
              {stateIcon(issue.state.type)} {issue.state.name}
            </text>
          )}
        </box>
        <box flexDirection="row" gap={1}>
          <text fg={colors.textDim} width={10}>Priority</text>
          <text fg={priorityColor(issue.priority)}>
            {priorityIcon(issue.priority).trim()} {issue.priorityLabel}
          </text>
        </box>
        {issue.assignee && (
          <box flexDirection="row" gap={1}>
            <text fg={colors.textDim} width={10}>Assignee</text>
            <text fg={colors.text}>{issue.assignee.displayName}</text>
          </box>
        )}
        {issue.labels.length > 0 && (
          <box flexDirection="row" gap={1}>
            <text fg={colors.textDim} width={10}>Labels</text>
            <text fg={colors.text}>
              {issue.labels.map((l) => l.name).join(", ")}
            </text>
          </box>
        )}
        <box flexDirection="row" gap={1}>
          <text fg={colors.textDim} width={10}>Updated</text>
          <text fg={colors.textMuted}>{relativeDate(issue.updatedAt)}</text>
        </box>
      </box>

      {/* Description preview */}
      {descriptionLines.length > 0 && (
        <box flexDirection="column">
          <text fg={colors.textDim}>
            <em>Description</em>
          </text>
          {descriptionLines.map((line, i) => (
            <text key={i} fg={colors.text}>
              {truncate(line, 76)}
            </text>
          ))}
        </box>
      )}

      {/* Relationship counts */}
      {(issue.children.length > 0 || issue.relations.length > 0 || issue.parentId) && (
        <box flexDirection="column">
          <text fg={colors.textDim}>
            <em>Relationships</em>
          </text>
          {issue.parentId && issue.parent && (
            <text fg={colors.textMuted}>
              Parent: {issue.parent.identifier}
            </text>
          )}
          {issue.children.length > 0 && (
            <text fg={colors.textMuted}>
              Sub-issues: {issue.children.length}
            </text>
          )}
          {issue.relations.length > 0 && (
            <text fg={colors.textMuted}>
              Relations: {issue.relations.length}
            </text>
          )}
        </box>
      )}
    </box>
  );
}
