import { useState, useMemo, useEffect } from "react";
import { useKeyboard } from "@opentui/react";
import { useAppContext } from "../hooks/useAppContext.ts";
import { useIssue } from "../hooks/queries/useIssue.ts";
import { useUpdateIssue } from "../hooks/queries/mutations.ts";
import { useWorkflowStates, useLabels, useMembers } from "../hooks/queries/useMetadata.ts";
import { colors } from "../lib/colors.ts";
import type { UpdateIssueInput } from "../types/linear.ts";

type Field = "title" | "description" | "status" | "priority" | "assignee" | "labels";

const FIELDS: Field[] = ["title", "description", "status", "priority", "assignee", "labels"];
const PRIORITIES = ["No Priority", "Urgent", "High", "Medium", "Low"];

interface EditIssueFormProps {
  readonly issueId: string;
}

export function EditIssueForm({ issueId }: EditIssueFormProps) {
  const { navigation } = useAppContext();
  const { data: issue, isLoading } = useIssue(issueId);
  const updateIssue = useUpdateIssue();

  const [focusedField, setFocusedField] = useState<Field>("title");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [stateId, setStateId] = useState<string | null>(null);
  const [priority, setPriority] = useState(0);
  const [assigneeId, setAssigneeId] = useState<string | null>(null);
  const [selectedLabelIds, setSelectedLabelIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  // Pre-populate fields when issue loads
  useEffect(() => {
    if (issue && !initialized) {
      setTitle(issue.title);
      setDescription(issue.description ?? "");
      setStateId(issue.stateId);
      setPriority(issue.priority);
      setAssigneeId(issue.assigneeId);
      setSelectedLabelIds(issue.labelIds);
      setInitialized(true);
    }
  }, [issue, initialized]);

  const teamId = issue?.teamId ?? "";
  const { data: states } = useWorkflowStates(teamId);
  const { data: labels } = useLabels(teamId);
  const { data: members } = useMembers(teamId);

  const [selectIndex, setSelectIndex] = useState<Record<Field, number>>({
    title: 0, description: 0, status: 0, priority: 0, assignee: 0, labels: 0,
  });

  // Track dirty fields
  const isDirty = useMemo(() => {
    if (!issue) return false;
    return (
      title !== issue.title ||
      description !== (issue.description ?? "") ||
      stateId !== issue.stateId ||
      priority !== issue.priority ||
      assigneeId !== issue.assigneeId ||
      selectedLabelIds.length !== issue.labelIds.length ||
      selectedLabelIds.some((id) => !issue.labelIds.includes(id))
    );
  }, [issue, title, description, stateId, priority, assigneeId, selectedLabelIds]);

  const currentStateName = useMemo(() => {
    if (!stateId || !states) return "Unknown";
    return states.find((s) => s.id === stateId)?.name ?? "Unknown";
  }, [stateId, states]);

  const currentAssigneeName = useMemo(() => {
    if (!assigneeId || !members) return "Unassigned";
    return members.find((m) => m.id === assigneeId)?.displayName ?? "Unassigned";
  }, [assigneeId, members]);

  const currentLabelNames = useMemo(() => {
    if (selectedLabelIds.length === 0 || !labels) return "None";
    return labels
      .filter((l) => selectedLabelIds.includes(l.id))
      .map((l) => l.name)
      .join(", ");
  }, [selectedLabelIds, labels]);

  async function handleSubmit() {
    if (!issue || !isDirty) {
      navigation.pop();
      return;
    }

    if (!title.trim()) {
      setError("Title is required");
      setFocusedField("title");
      return;
    }

    setSubmitting(true);
    setError(null);

    const input: UpdateIssueInput = {};
    if (title !== issue.title) input.title = title.trim();
    if (description !== (issue.description ?? "")) {
      input.description = description.trim();
    }
    if (stateId !== issue.stateId) input.stateId = stateId ?? undefined;
    if (priority !== issue.priority) input.priority = priority;
    if (assigneeId !== issue.assigneeId) input.assigneeId = assigneeId;
    if (
      selectedLabelIds.length !== issue.labelIds.length ||
      selectedLabelIds.some((id) => !issue.labelIds.includes(id))
    ) {
      input.labelIds = selectedLabelIds;
    }

    try {
      await updateIssue.mutateAsync({ id: issue.id, input });
      navigation.pop();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update issue");
      setSubmitting(false);
    }
  }

  useKeyboard((key) => {
    if (submitting) return;

    if (key.name === "tab") {
      const idx = FIELDS.indexOf(focusedField);
      if (key.shift) {
        setFocusedField(FIELDS[(idx - 1 + FIELDS.length) % FIELDS.length]!);
      } else {
        setFocusedField(FIELDS[(idx + 1) % FIELDS.length]!);
      }
      return;
    }

    if (key.ctrl && key.name === "s") {
      handleSubmit();
      return;
    }

    if (focusedField === "status" && states) {
      if (key.name === "j" || key.name === "right" || key.name === "down") {
        const allStates = [null, ...states];
        const idx = stateId ? allStates.findIndex((s) => s?.id === stateId) : 0;
        const next = allStates[(idx + 1) % allStates.length];
        setStateId(next?.id ?? null);
        return;
      }
      if (key.name === "k" || key.name === "left" || key.name === "up") {
        const allStates = [null, ...states];
        const idx = stateId ? allStates.findIndex((s) => s?.id === stateId) : 0;
        const next = allStates[(idx - 1 + allStates.length) % allStates.length];
        setStateId(next?.id ?? null);
        return;
      }
    }

    if (focusedField === "priority") {
      if (key.name === "j" || key.name === "right" || key.name === "down") {
        setPriority((p) => (p + 1) % 5);
        return;
      }
      if (key.name === "k" || key.name === "left" || key.name === "up") {
        setPriority((p) => (p - 1 + 5) % 5);
        return;
      }
    }

    if (focusedField === "assignee" && members) {
      if (key.name === "j" || key.name === "right" || key.name === "down") {
        const allMembers = [null, ...members];
        const idx = assigneeId
          ? allMembers.findIndex((m) => m?.id === assigneeId)
          : 0;
        const next = allMembers[(idx + 1) % allMembers.length];
        setAssigneeId(next?.id ?? null);
        return;
      }
      if (key.name === "k" || key.name === "left" || key.name === "up") {
        const allMembers = [null, ...members];
        const idx = assigneeId
          ? allMembers.findIndex((m) => m?.id === assigneeId)
          : 0;
        const next = allMembers[(idx - 1 + allMembers.length) % allMembers.length];
        setAssigneeId(next?.id ?? null);
        return;
      }
    }

    if (focusedField === "labels" && labels) {
      if (key.name === "enter" || key.name === "space") {
        const idx = selectIndex.labels % labels.length;
        const label = labels[idx];
        if (label) {
          setSelectedLabelIds((prev) =>
            prev.includes(label.id)
              ? prev.filter((id) => id !== label.id)
              : [...prev, label.id],
          );
        }
        return;
      }
      if (key.name === "j" || key.name === "right" || key.name === "down") {
        setSelectIndex((prev) => ({
          ...prev,
          labels: (prev.labels + 1) % (labels.length || 1),
        }));
        return;
      }
      if (key.name === "k" || key.name === "left" || key.name === "up") {
        setSelectIndex((prev) => ({
          ...prev,
          labels: (prev.labels - 1 + (labels.length || 1)) % (labels.length || 1),
        }));
        return;
      }
    }
  });

  if (isLoading || !issue) {
    return (
      <box flexGrow={1} alignItems="center" justifyContent="center">
        <text fg={colors.textDim}>Loading issue...</text>
      </box>
    );
  }

  if (submitting) {
    return (
      <box flexGrow={1} alignItems="center" justifyContent="center">
        <text fg={colors.textDim}>Saving changes...</text>
      </box>
    );
  }

  return (
    <box flexGrow={1} flexDirection="column" padding={1} gap={1}>
      <text fg={colors.accent}>
        <strong>Edit {issue.identifier}</strong>
        {isDirty && <span fg={colors.warning}> (modified)</span>}
      </text>

      {error && <text fg={colors.error}>{error}</text>}

      {/* Title */}
      <FormField label="Title" focused={focusedField === "title"}>
        <input
          value={title}
          onChange={setTitle}
          placeholder="Issue title..."
          focused={focusedField === "title"}
        />
      </FormField>

      {/* Description */}
      <FormField label="Description" focused={focusedField === "description"}>
        <input
          value={description}
          onChange={setDescription}
          placeholder="Description..."
          focused={focusedField === "description"}
        />
      </FormField>

      {/* Status */}
      <FormField label="Status" focused={focusedField === "status"}>
        <text fg={focusedField === "status" ? colors.textBright : colors.text}>
          {currentStateName}
          {focusedField === "status" && (
            <span fg={colors.textDim}> (j/k to change)</span>
          )}
        </text>
      </FormField>

      {/* Priority */}
      <FormField label="Priority" focused={focusedField === "priority"}>
        <text fg={focusedField === "priority" ? colors.textBright : colors.text}>
          {PRIORITIES[priority]}
          {focusedField === "priority" && (
            <span fg={colors.textDim}> (j/k to change)</span>
          )}
        </text>
      </FormField>

      {/* Assignee */}
      <FormField label="Assignee" focused={focusedField === "assignee"}>
        <text fg={focusedField === "assignee" ? colors.textBright : colors.text}>
          {currentAssigneeName}
          {focusedField === "assignee" && (
            <span fg={colors.textDim}> (j/k to change)</span>
          )}
        </text>
      </FormField>

      {/* Labels */}
      <FormField label="Labels" focused={focusedField === "labels"}>
        <text fg={focusedField === "labels" ? colors.textBright : colors.text}>
          {currentLabelNames}
          {focusedField === "labels" && (
            <span fg={colors.textDim}> (j/k navigate, Enter toggle)</span>
          )}
        </text>
      </FormField>

      {/* Hints */}
      <box height={1}>
        <text fg={colors.textDim}>
          Tab next field | Shift+Tab prev | Ctrl+S save | Esc cancel
        </text>
      </box>
    </box>
  );
}

function FormField({
  label,
  focused,
  children,
}: {
  label: string;
  focused: boolean;
  children: React.ReactNode;
}) {
  return (
    <box flexDirection="column">
      <box flexDirection="row" gap={1}>
        <text fg={focused ? colors.accent : colors.textDim}>
          {focused ? ">" : " "} {label}
        </text>
      </box>
      <box paddingLeft={3}>{children}</box>
    </box>
  );
}
