import { useMemo } from "react";
import { PickerModal } from "./PickerModal.tsx";
import type { PickerOption } from "./PickerModal.tsx";
import { useUpdateIssue } from "../../hooks/queries/mutations.ts";
import { priorityIcon } from "../../lib/format.ts";
import { priorityColor } from "../../lib/colors.ts";

const PRIORITIES = [
  { value: 0, label: "No Priority" },
  { value: 1, label: "Urgent" },
  { value: 2, label: "High" },
  { value: 3, label: "Medium" },
  { value: 4, label: "Low" },
] as const;

interface PriorityPickerProps {
  readonly issueId: string;
  readonly currentPriority: number;
  readonly onClose: () => void;
}

export function PriorityPicker({
  issueId,
  currentPriority,
  onClose,
}: PriorityPickerProps) {
  const updateIssue = useUpdateIssue();

  const options: PickerOption[] = useMemo(
    () =>
      PRIORITIES.map((p) => ({
        id: String(p.value),
        label: p.label,
        icon: priorityIcon(p.value).trim() || "·",
        color: priorityColor(p.value),
        selected: p.value === currentPriority,
      })),
    [currentPriority],
  );

  return (
    <PickerModal
      title="Change Priority"
      options={options}
      onSelect={(opt) => {
        updateIssue.mutate({
          id: issueId,
          input: { priority: Number(opt.id) },
        });
        onClose();
      }}
      onCancel={onClose}
    />
  );
}
