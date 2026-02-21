import { colors } from "../lib/colors.ts";

interface FilterBarProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly matchCount: number;
  readonly totalCount: number;
}

export function FilterBar({ value, onChange, matchCount, totalCount }: FilterBarProps) {
  return (
    <box height={1} flexDirection="row" backgroundColor={colors.bgSecondary} paddingX={1} gap={1}>
      <text fg={colors.accent}>/</text>
      <input
        value={value}
        onChange={onChange}
        focused
        placeholder="Filter issues..."
        textColor={colors.text}
        backgroundColor={colors.bgSecondary}
        flexGrow={1}
      />
      <text fg={colors.textDim}>
        {matchCount} of {totalCount}
      </text>
    </box>
  );
}
