import { useMemo } from "react";
import { PickerModal } from "./PickerModal.tsx";
import type { PickerOption } from "./PickerModal.tsx";
import { useWorkflowStates } from "../../hooks/queries/useMetadata.ts";
import { useUpdateIssue } from "../../hooks/queries/mutations.ts";
import { stateIcon } from "../../lib/format.ts";
import { stateColor } from "../../lib/colors.ts";
import { colors } from "../../lib/colors.ts";

interface StatusPickerProps {
  readonly issueId: string;
  readonly teamId: string;
  readonly currentStateId: string;
  readonly onClose: () => void;
}

export function StatusPicker({
  issueId,
  teamId,
  currentStateId,
  onClose,
}: StatusPickerProps) {
  const { data: states, isLoading } = useWorkflowStates(teamId);
  const updateIssue = useUpdateIssue();

  const options: PickerOption[] = useMemo(() => {
    if (!states) return [];
    return states.map((s) => ({
      id: s.id,
      label: s.name,
      description: s.type,
      color: stateColor(s.type),
      icon: stateIcon(s.type),
      selected: s.id === currentStateId,
    }));
  }, [states, currentStateId]);

  if (isLoading) {
    return (
      <box position="absolute" top={4} left={10} right={10}>
        <text fg={colors.textDim}>Loading states...</text>
      </box>
    );
  }

  return (
    <PickerModal
      title="Change Status"
      options={options}
      onSelect={(opt) => {
        updateIssue.mutate({ id: issueId, input: { stateId: opt.id } });
        onClose();
      }}
      onCancel={onClose}
    />
  );
}
