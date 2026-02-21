import type { IssueSummary, IssueRelation } from "../types/linear.ts";
import { colors, stateColor } from "../lib/colors.ts";
import { stateIcon } from "../lib/format.ts";

interface RelationshipSectionProps {
  readonly parent: IssueSummary | null;
  readonly children: IssueSummary[];
  readonly relations: IssueRelation[];
}

export function RelationshipSection({
  parent,
  children: childIssues,
  relations,
}: RelationshipSectionProps) {
  const blocking = relations.filter((r) => r.type === "blocks");
  const blockedBy = relations.filter(
    (r) => r.type === "blocked_by" || r.type === "is_blocked_by",
  );
  const related = relations.filter(
    (r) => r.type === "related" || r.type === "duplicate" || r.type === "similar",
  );

  const hasAny =
    parent || childIssues.length > 0 || relations.length > 0;

  if (!hasAny) return null;

  return (
    <box flexDirection="column" gap={1}>
      <text fg={colors.accent}>
        <strong>Relationships</strong>
      </text>

      {parent && (
        <box flexDirection="column">
          <text fg={colors.textDim}>Parent</text>
          <IssueSummaryRow issue={parent} />
        </box>
      )}

      {childIssues.length > 0 && (
        <box flexDirection="column">
          <text fg={colors.textDim}>Sub-issues ({childIssues.length})</text>
          {childIssues.map((child) => (
            <IssueSummaryRow key={child.id} issue={child} indent />
          ))}
        </box>
      )}

      {blocking.length > 0 && (
        <box flexDirection="column">
          <text fg={colors.warning}>Blocking ({blocking.length})</text>
          {blocking.map((r) => (
            <IssueSummaryRow key={r.id} issue={r.relatedIssue} indent />
          ))}
        </box>
      )}

      {blockedBy.length > 0 && (
        <box flexDirection="column">
          <text fg={colors.error}>Blocked by ({blockedBy.length})</text>
          {blockedBy.map((r) => (
            <IssueSummaryRow key={r.id} issue={r.relatedIssue} indent />
          ))}
        </box>
      )}

      {related.length > 0 && (
        <box flexDirection="column">
          <text fg={colors.textDim}>Related ({related.length})</text>
          {related.map((r) => (
            <IssueSummaryRow key={r.id} issue={r.relatedIssue} indent />
          ))}
        </box>
      )}
    </box>
  );
}

function IssueSummaryRow({
  issue,
  indent = false,
}: {
  issue: IssueSummary;
  indent?: boolean;
}) {
  const prefix = indent ? "  " : "";
  const stateClr = issue.state
    ? stateColor(issue.state.type)
    : colors.textDim;
  const icon = issue.state ? stateIcon(issue.state.type) : "○";

  return (
    <box flexDirection="row" gap={1}>
      <text fg={colors.text}>
        {prefix}
        <span fg={colors.accent}>{issue.identifier}</span>{" "}
        <span fg={stateClr}>{icon}</span>{" "}
        {issue.title}
      </text>
    </box>
  );
}
