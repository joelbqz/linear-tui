import { useState } from "react";
import { useKeyboard, useRenderer } from "@opentui/react";
import { useAppContext } from "../hooks/useAppContext.ts";
import { useIssue } from "../hooks/queries/useIssue.ts";
import { RelationshipSection } from "./RelationshipSection.tsx";
import { CommentList } from "./CommentList.tsx";
import { ErrorBanner } from "./shared/ErrorBanner.tsx";
import { StatusPicker } from "./pickers/StatusPicker.tsx";
import { PriorityPicker } from "./pickers/PriorityPicker.tsx";
import { AssigneePicker } from "./pickers/AssigneePicker.tsx";
import { LabelPicker } from "./pickers/LabelPicker.tsx";
import { ParentPicker } from "./pickers/ParentPicker.tsx";
import { BlockingPicker } from "./pickers/BlockingPicker.tsx";
import { colors, priorityColor, stateColor } from "../lib/colors.ts";
import {
  priorityIcon,
  stateIcon,
  relativeDate,
} from "../lib/format.ts";

type ActivePicker = "status" | "priority" | "assignee" | "labels" | "parent" | "blocking" | null;

interface IssueDetailProps {
  readonly issueId: string;
}

export function IssueDetail({ issueId }: IssueDetailProps) {
  const { navigation } = useAppContext();
  const { data: issue, isLoading, error, refetch } = useIssue(issueId);
  const [showComments, setShowComments] = useState(false);
  const [activePicker, setActivePicker] = useState<ActivePicker>(null);
  const renderer = useRenderer();

  useKeyboard((key) => {
    // Don't handle keys when a picker is open
    if (activePicker) return;

    switch (key.name) {
      case "c":
        setShowComments((s) => !s);
        break;
      case "y":
        if (issue) {
          renderer.copyToClipboardOSC52(issue.identifier);
        }
        break;
      case "r":
        refetch();
        break;
      case "s":
        if (issue) setActivePicker("status");
        break;
      case "p":
        if (issue) setActivePicker("priority");
        break;
      case "a":
        if (issue) setActivePicker("assignee");
        break;
      case "l":
        if (issue) setActivePicker("labels");
        break;
      case "b":
        if (issue) setActivePicker("blocking");
        break;
      case "e":
        if (issue) {
          navigation.push({ type: "edit-issue", issueId: issue.id });
        }
        break;
    }
  });

  if (error) {
    return <ErrorBanner error={error} onRetry={() => refetch()} />;
  }

  if (isLoading || !issue) {
    return (
      <box flexGrow={1} alignItems="center" justifyContent="center">
        <text fg={colors.textDim}>Loading issue...</text>
      </box>
    );
  }

  const closePicker = () => {
    setActivePicker(null);
    refetch();
  };

  return (
    <box flexGrow={1}>
      <scrollbox flexGrow={1} focused={!activePicker}>
        <box flexDirection="column" padding={1} gap={1}>
          {/* Header */}
          <box flexDirection="column">
            <text fg={colors.textBright}>
              <strong>{issue.identifier}</strong> {issue.title}
            </text>
            <box flexDirection="row" gap={2}>
              {issue.state && (
                <text fg={stateColor(issue.state.type)}>
                  {stateIcon(issue.state.type)} {issue.state.name}
                </text>
              )}
              <text fg={priorityColor(issue.priority)}>
                {priorityIcon(issue.priority).trim()} {issue.priorityLabel}
              </text>
            </box>
          </box>

          {/* Metadata */}
          <box flexDirection="column">
            <text fg={colors.accent}>
              <strong>Details</strong>
            </text>
            {issue.assignee && (
              <MetadataRow label="Assignee" value={issue.assignee.displayName} />
            )}
            {issue.labels.length > 0 && (
              <MetadataRow
                label="Labels"
                value={issue.labels.map((l) => l.name).join(", ")}
              />
            )}
            <MetadataRow label="Team" value={issue.teamId} />
            {issue.projectId && (
              <MetadataRow label="Project" value={issue.projectId} />
            )}
            {issue.dueDate && (
              <MetadataRow label="Due" value={issue.dueDate} />
            )}
            {issue.estimate !== null && issue.estimate !== undefined && (
              <MetadataRow label="Estimate" value={String(issue.estimate)} />
            )}
            <MetadataRow label="Created" value={relativeDate(issue.createdAt)} />
            <MetadataRow label="Updated" value={relativeDate(issue.updatedAt)} />
          </box>

          {/* Description */}
          {issue.description && (
            <box flexDirection="column">
              <text fg={colors.accent}>
                <strong>Description</strong>
              </text>
              <text fg={colors.text}>{issue.description}</text>
            </box>
          )}

          {/* Relationships */}
          <RelationshipSection
            parent={issue.parent}
            children={issue.children}
            relations={issue.relations}
          />

          {/* Comments */}
          <CommentList issueId={issueId} expanded={showComments} />

          {/* Footer hints */}
          <box height={1}>
            <text fg={colors.textDim}>
              s status | p priority | a assignee | l labels | b blocking | c comments | y copy | Esc back
            </text>
          </box>
        </box>
      </scrollbox>

      {/* Picker overlays */}
      {activePicker === "status" && (
        <StatusPicker
          issueId={issue.id}
          teamId={issue.teamId}
          currentStateId={issue.stateId}
          onClose={closePicker}
        />
      )}
      {activePicker === "priority" && (
        <PriorityPicker
          issueId={issue.id}
          currentPriority={issue.priority}
          onClose={closePicker}
        />
      )}
      {activePicker === "assignee" && (
        <AssigneePicker
          issueId={issue.id}
          teamId={issue.teamId}
          currentAssigneeId={issue.assigneeId}
          onClose={closePicker}
        />
      )}
      {activePicker === "labels" && (
        <LabelPicker
          issueId={issue.id}
          teamId={issue.teamId}
          currentLabelIds={issue.labelIds}
          onClose={closePicker}
        />
      )}
      {activePicker === "parent" && (
        <ParentPicker
          issueId={issue.id}
          currentParentId={issue.parentId}
          onClose={closePicker}
        />
      )}
      {activePicker === "blocking" && (
        <BlockingPicker
          issueId={issue.id}
          mode="blocking"
          existingRelations={issue.relations}
          onClose={closePicker}
        />
      )}
    </box>
  );
}

function MetadataRow({ label, value }: { label: string; value: string }) {
  return (
    <box flexDirection="row" gap={1}>
      <text fg={colors.textDim} width={12}>
        {label}
      </text>
      <text fg={colors.text}>{value}</text>
    </box>
  );
}
