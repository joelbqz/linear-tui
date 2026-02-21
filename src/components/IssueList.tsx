import { useState, useMemo, useCallback } from "react";
import { useKeyboard, useRenderer } from "@opentui/react";
import { useAppContext } from "../hooks/useAppContext.ts";
import { useIssues } from "../hooks/queries/useIssues.ts";
import { IssueRow } from "./IssueRow.tsx";
import { FilterBar } from "./FilterBar.tsx";
import { ErrorBanner } from "./shared/ErrorBanner.tsx";
import { StatusPicker } from "./pickers/StatusPicker.tsx";
import { PriorityPicker } from "./pickers/PriorityPicker.tsx";
import { AssigneePicker } from "./pickers/AssigneePicker.tsx";
import { LabelPicker } from "./pickers/LabelPicker.tsx";
import { colors } from "../lib/colors.ts";
import type { Issue } from "../types/linear.ts";

type ActivePicker = "status" | "priority" | "assignee" | "labels" | null;

interface IssueListProps {
  readonly width?: number;
  readonly onHighlight?: (issue: Issue | null) => void;
}

export function IssueList({ width, onHighlight }: IssueListProps) {
  const { config, navigation } = useAppContext();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [filterMode, setFilterMode] = useState(false);
  const [filterText, setFilterText] = useState("");
  const [activePicker, setActivePicker] = useState<ActivePicker>(null);

  const { data, isLoading, error, refetch, fetchNextPage, hasNextPage } =
    useIssues({
      teamId: config.teamId,
      projectId: config.projectId,
    });

  const allIssues = useMemo(
    () => data?.pages.flatMap((p) => p.issues) ?? [],
    [data],
  );

  const filteredIssues = useMemo(() => {
    if (!filterText) return allIssues;
    const lower = filterText.toLowerCase();
    return allIssues.filter(
      (i) =>
        i.title.toLowerCase().includes(lower) ||
        i.identifier.toLowerCase().includes(lower),
    );
  }, [allIssues, filterText]);

  const clampIndex = useCallback(
    (idx: number) => Math.max(0, Math.min(filteredIssues.length - 1, idx)),
    [filteredIssues.length],
  );

  const renderer = useRenderer();

  useKeyboard((key) => {
    if (activePicker) return; // Let picker handle input

    if (filterMode) {
      if (key.name === "escape") {
        setFilterMode(false);
        setFilterText("");
      }
      return; // Let FilterBar handle input
    }

    switch (key.name) {
      case "j":
      case "down":
        setSelectedIndex((i) => {
          const next = clampIndex(i + 1);
          onHighlight?.(filteredIssues[next] ?? null);
          return next;
        });
        break;
      case "k":
      case "up":
        setSelectedIndex((i) => {
          const next = clampIndex(i - 1);
          onHighlight?.(filteredIssues[next] ?? null);
          return next;
        });
        break;
      case "enter": {
        const issue = filteredIssues[selectedIndex];
        if (issue) {
          navigation.push({ type: "issue-detail", issueId: issue.id });
        }
        break;
      }
      case "c":
        navigation.push({ type: "create-issue" });
        break;
      case "/":
        setFilterMode(true);
        break;
      case "r":
        refetch();
        break;
      case "y": {
        const issue = filteredIssues[selectedIndex];
        if (issue) {
          renderer.copyToClipboardOSC52(issue.identifier);
        }
        break;
      }
      case "g":
        setSelectedIndex(0);
        onHighlight?.(filteredIssues[0] ?? null);
        break;
      case "G":
      case "end":
        setSelectedIndex(clampIndex(filteredIssues.length - 1));
        onHighlight?.(filteredIssues[filteredIssues.length - 1] ?? null);
        if (hasNextPage) fetchNextPage();
        break;
      case "s": {
        const issue = filteredIssues[selectedIndex];
        if (issue) setActivePicker("status");
        break;
      }
      case "p": {
        const issue = filteredIssues[selectedIndex];
        if (issue) setActivePicker("priority");
        break;
      }
      case "a": {
        const issue = filteredIssues[selectedIndex];
        if (issue) setActivePicker("assignee");
        break;
      }
      case "l": {
        const issue = filteredIssues[selectedIndex];
        if (issue) setActivePicker("labels");
        break;
      }
    }
  });

  if (error) {
    return <ErrorBanner error={error} onRetry={() => refetch()} />;
  }

  if (isLoading) {
    return (
      <box flexGrow={1} alignItems="center" justifyContent="center">
        <text fg={colors.textDim}>Loading issues...</text>
      </box>
    );
  }

  if (filteredIssues.length === 0) {
    return (
      <box flexGrow={1} alignItems="center" justifyContent="center" flexDirection="column" gap={1}>
        <text fg={colors.textDim}>
          {allIssues.length === 0
            ? "No issues found"
            : `No issues matching "${filterText}"`}
        </text>
        <text fg={colors.textDim}>
          Press c to create an issue, / to search
        </text>
      </box>
    );
  }

  const selectedIssue = filteredIssues[selectedIndex] ?? null;

  const closePicker = () => {
    setActivePicker(null);
    refetch();
  };

  return (
    <box flexGrow={1} flexDirection="column">
      {filterMode && (
        <FilterBar
          value={filterText}
          onChange={setFilterText}
          matchCount={filteredIssues.length}
          totalCount={allIssues.length}
        />
      )}
      <scrollbox flexGrow={1} focused={!activePicker}>
        {filteredIssues.map((issue, i) => (
          <IssueRow
            key={issue.id}
            issue={issue}
            isSelected={i === selectedIndex}
            width={width}
          />
        ))}
        {hasNextPage && (
          <box height={1} justifyContent="center">
            <text fg={colors.textDim}>
              Press G to load more...
            </text>
          </box>
        )}
      </scrollbox>

      {/* Picker overlays */}
      {activePicker === "status" && selectedIssue && (
        <StatusPicker
          issueId={selectedIssue.id}
          teamId={selectedIssue.teamId}
          currentStateId={selectedIssue.stateId}
          onClose={closePicker}
        />
      )}
      {activePicker === "priority" && selectedIssue && (
        <PriorityPicker
          issueId={selectedIssue.id}
          currentPriority={selectedIssue.priority}
          onClose={closePicker}
        />
      )}
      {activePicker === "assignee" && selectedIssue && (
        <AssigneePicker
          issueId={selectedIssue.id}
          teamId={selectedIssue.teamId}
          currentAssigneeId={selectedIssue.assigneeId}
          onClose={closePicker}
        />
      )}
      {activePicker === "labels" && selectedIssue && (
        <LabelPicker
          issueId={selectedIssue.id}
          teamId={selectedIssue.teamId}
          currentLabelIds={selectedIssue.labelIds}
          onClose={closePicker}
        />
      )}
    </box>
  );
}
