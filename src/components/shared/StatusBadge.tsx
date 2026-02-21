import type { WorkflowState } from "../../types/linear.ts";
import { stateColor } from "../../lib/colors.ts";
import { stateIcon } from "../../lib/format.ts";

interface StatusBadgeProps {
  readonly state: WorkflowState | null;
}

export function StatusBadge({ state }: StatusBadgeProps) {
  if (!state) {
    return <text fg="#565f89">○</text>;
  }

  return (
    <text fg={stateColor(state.type)}>
      {stateIcon(state.type)}
    </text>
  );
}
