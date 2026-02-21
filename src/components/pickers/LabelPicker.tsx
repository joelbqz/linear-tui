import { useState, useMemo } from "react";
import { PickerModal } from "./PickerModal.tsx";
import type { PickerOption } from "./PickerModal.tsx";
import { useLabels } from "../../hooks/queries/useMetadata.ts";
import { useUpdateIssue } from "../../hooks/queries/mutations.ts";
import { colors } from "../../lib/colors.ts";

interface LabelPickerProps {
  readonly issueId: string;
  readonly teamId: string;
  readonly currentLabelIds: string[];
  readonly onClose: () => void;
}

export function LabelPicker({
  issueId,
  teamId,
  currentLabelIds,
  onClose,
}: LabelPickerProps) {
  const { data: labels, isLoading } = useLabels(teamId);
  const updateIssue = useUpdateIssue();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(currentLabelIds),
  );

  const options: PickerOption[] = useMemo(() => {
    if (!labels) return [];
    return labels.map((l) => ({
      id: l.id,
      label: l.name,
      icon: "●",
      color: l.color,
      selected: selectedIds.has(l.id),
    }));
  }, [labels, selectedIds]);

  if (isLoading) {
    return (
      <box position="absolute" top={4} left={10} right={10}>
        <text fg={colors.textDim}>Loading labels...</text>
      </box>
    );
  }

  return (
    <PickerModal
      title="Toggle Labels"
      options={options}
      searchable
      multiSelect
      onSelect={() => {
        // On Esc (cancel acts as confirm for multi-select)
      }}
      onToggle={(opt) => {
        setSelectedIds((prev) => {
          const next = new Set(prev);
          if (next.has(opt.id)) {
            next.delete(opt.id);
          } else {
            next.add(opt.id);
          }
          return next;
        });
      }}
      onCancel={() => {
        // Submit changes on close
        const newLabelIds = Array.from(selectedIds);
        if (
          newLabelIds.length !== currentLabelIds.length ||
          newLabelIds.some((id) => !currentLabelIds.includes(id))
        ) {
          updateIssue.mutate({
            id: issueId,
            input: { labelIds: newLabelIds },
          });
        }
        onClose();
      }}
    />
  );
}
