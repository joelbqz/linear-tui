import { useState, useMemo } from "react";
import { PickerModal } from "./PickerModal.tsx";
import type { PickerOption } from "./PickerModal.tsx";
import { useAppContext } from "../../hooks/useAppContext.ts";
import {
  useCreateRelation,
  useDeleteRelation,
  IssueRelationType,
} from "../../hooks/queries/mutations.ts";
import { useIssues } from "../../hooks/queries/useIssues.ts";
import type { IssueRelation } from "../../types/linear.ts";

interface BlockingPickerProps {
  readonly issueId: string;
  readonly mode: "blocking" | "blocked-by";
  readonly existingRelations: IssueRelation[];
  readonly onClose: () => void;
}

export function BlockingPicker({
  issueId,
  mode,
  existingRelations,
  onClose,
}: BlockingPickerProps) {
  const { config } = useAppContext();
  const createRelation = useCreateRelation();
  const deleteRelation = useDeleteRelation();
  const { data } = useIssues({
    teamId: config.teamId,
    projectId: config.projectId,
    first: 100,
  });

  const allIssues = useMemo(
    () => data?.pages.flatMap((p) => p.issues) ?? [],
    [data],
  );

  // Track which relations exist by related issue ID
  const relationMap = useMemo(() => {
    const map = new Map<string, string>();
    const relType = mode === "blocking" ? "blocks" : "is_blocked_by";
    for (const r of existingRelations) {
      if (r.type === relType || (mode === "blocked-by" && r.type === "blocked_by")) {
        map.set(r.relatedIssue.id, r.id);
      }
    }
    return map;
  }, [existingRelations, mode]);

  const [toggledIds, setToggledIds] = useState<Set<string>>(
    () => new Set(relationMap.keys()),
  );

  const options: PickerOption[] = useMemo(() => {
    const opts: PickerOption[] = [];
    for (const issue of allIssues) {
      if (issue.id === issueId) continue;
      opts.push({
        id: issue.id,
        label: `${issue.identifier} ${issue.title}`,
        selected: toggledIds.has(issue.id),
      });
    }
    return opts;
  }, [allIssues, toggledIds, issueId]);

  const title = mode === "blocking" ? "Manage Blocking" : "Manage Blocked By";

  return (
    <PickerModal
      title={title}
      options={options}
      searchable
      multiSelect
      onSelect={() => {}}
      onToggle={(opt) => {
        setToggledIds((prev) => {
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
        // Apply changes: add new relations, remove deleted ones
        const originalIds = new Set(relationMap.keys());

        // Relations to add
        for (const targetId of toggledIds) {
          if (!originalIds.has(targetId)) {
            const type =
              mode === "blocking"
                ? IssueRelationType.Blocks
                : IssueRelationType.Blocks; // reversed: "blocked by" means the other issue blocks this one
            if (mode === "blocking") {
              createRelation.mutate({
                issueId,
                relatedIssueId: targetId,
                type,
              });
            } else {
              createRelation.mutate({
                issueId: targetId,
                relatedIssueId: issueId,
                type,
              });
            }
          }
        }

        // Relations to remove
        for (const [targetId, relationId] of relationMap) {
          if (!toggledIds.has(targetId)) {
            deleteRelation.mutate({ relationId, issueId });
          }
        }

        onClose();
      }}
    />
  );
}
