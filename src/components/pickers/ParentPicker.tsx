import { useState, useMemo } from "react";
import { PickerModal } from "./PickerModal.tsx";
import type { PickerOption } from "./PickerModal.tsx";
import { useAppContext } from "../../hooks/useAppContext.ts";
import { useUpdateIssue } from "../../hooks/queries/mutations.ts";
import { useIssues } from "../../hooks/queries/useIssues.ts";

interface ParentPickerProps {
  readonly issueId: string;
  readonly currentParentId: string | null;
  readonly onClose: () => void;
}

export function ParentPicker({
  issueId,
  currentParentId,
  onClose,
}: ParentPickerProps) {
  const { config } = useAppContext();
  const updateIssue = useUpdateIssue();
  const { data } = useIssues({
    teamId: config.teamId,
    projectId: config.projectId,
    first: 100,
  });

  const allIssues = useMemo(
    () => data?.pages.flatMap((p) => p.issues) ?? [],
    [data],
  );

  const options: PickerOption[] = useMemo(() => {
    const opts: PickerOption[] = [
      {
        id: "__none__",
        label: "(No Parent)",
        icon: "○",
        selected: !currentParentId,
      },
    ];
    for (const issue of allIssues) {
      // Don't show the issue itself as a parent option
      if (issue.id === issueId) continue;
      opts.push({
        id: issue.id,
        label: `${issue.identifier} ${issue.title}`,
        selected: issue.id === currentParentId,
      });
    }
    return opts;
  }, [allIssues, currentParentId, issueId]);

  return (
    <PickerModal
      title="Set Parent Issue"
      options={options}
      searchable
      onSelect={(opt) => {
        const parentId = opt.id === "__none__" ? null : opt.id;
        updateIssue.mutate({ id: issueId, input: { parentId } });
        onClose();
      }}
      onCancel={onClose}
    />
  );
}
