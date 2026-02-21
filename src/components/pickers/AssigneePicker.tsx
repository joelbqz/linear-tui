import { useMemo } from "react";
import { PickerModal } from "./PickerModal.tsx";
import type { PickerOption } from "./PickerModal.tsx";
import { useMembers } from "../../hooks/queries/useMetadata.ts";
import { useUpdateIssue } from "../../hooks/queries/mutations.ts";
import { colors } from "../../lib/colors.ts";

interface AssigneePickerProps {
  readonly issueId: string;
  readonly teamId: string;
  readonly currentAssigneeId: string | null;
  readonly onClose: () => void;
}

export function AssigneePicker({
  issueId,
  teamId,
  currentAssigneeId,
  onClose,
}: AssigneePickerProps) {
  const { data: members, isLoading } = useMembers(teamId);
  const updateIssue = useUpdateIssue();

  const options: PickerOption[] = useMemo(() => {
    const opts: PickerOption[] = [
      {
        id: "__unassigned__",
        label: "Unassigned",
        icon: "○",
        selected: !currentAssigneeId,
      },
    ];
    if (members) {
      for (const m of members) {
        opts.push({
          id: m.id,
          label: m.displayName,
          description: m.email,
          icon: "●",
          selected: m.id === currentAssigneeId,
        });
      }
    }
    return opts;
  }, [members, currentAssigneeId]);

  if (isLoading) {
    return (
      <box position="absolute" top={4} left={10} right={10}>
        <text fg={colors.textDim}>Loading team members...</text>
      </box>
    );
  }

  return (
    <PickerModal
      title="Change Assignee"
      options={options}
      searchable
      onSelect={(opt) => {
        const assigneeId = opt.id === "__unassigned__" ? null : opt.id;
        updateIssue.mutate({ id: issueId, input: { assigneeId } });
        onClose();
      }}
      onCancel={onClose}
    />
  );
}
