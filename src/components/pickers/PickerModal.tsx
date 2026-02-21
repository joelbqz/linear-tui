import { useState, useMemo } from "react";
import { useKeyboard } from "@opentui/react";
import { colors } from "../../lib/colors.ts";

interface PickerOption {
  id: string;
  label: string;
  description?: string;
  color?: string;
  icon?: string;
  selected?: boolean;
}

interface PickerModalProps {
  readonly title: string;
  readonly options: PickerOption[];
  readonly onSelect: (option: PickerOption) => void;
  readonly onCancel: () => void;
  readonly searchable?: boolean;
  readonly multiSelect?: boolean;
  readonly onToggle?: (option: PickerOption) => void;
}

export type { PickerOption };

export function PickerModal({
  title,
  options,
  onSelect,
  onCancel,
  searchable = false,
  multiSelect = false,
  onToggle,
}: PickerModalProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [searchMode, setSearchMode] = useState(false);

  const filteredOptions = useMemo(() => {
    if (!searchText) return options;
    const lower = searchText.toLowerCase();
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(lower) ||
        (o.description?.toLowerCase().includes(lower) ?? false),
    );
  }, [options, searchText]);

  const clampIndex = (idx: number) =>
    Math.max(0, Math.min(filteredOptions.length - 1, idx));

  useKeyboard((key) => {
    if (searchMode) {
      if (key.name === "escape") {
        setSearchMode(false);
        setSearchText("");
        return;
      }
      if (key.name === "backspace") {
        setSearchText((s) => s.slice(0, -1));
        setSelectedIndex(0);
        return;
      }
      if (key.name === "return" || key.name === "enter") {
        setSearchMode(false);
        return;
      }
      if (key.sequence && key.sequence.length === 1 && !key.ctrl && !key.meta) {
        setSearchText((s) => s + key.sequence);
        setSelectedIndex(0);
        return;
      }
      return;
    }

    switch (key.name) {
      case "escape":
        onCancel();
        break;
      case "j":
      case "down":
        setSelectedIndex((i) => clampIndex(i + 1));
        break;
      case "k":
      case "up":
        setSelectedIndex((i) => clampIndex(i - 1));
        break;
      case "enter":
      case "return": {
        const opt = filteredOptions[selectedIndex];
        if (opt) {
          if (multiSelect && onToggle) {
            onToggle(opt);
          } else {
            onSelect(opt);
          }
        }
        break;
      }
      case "space": {
        if (multiSelect && onToggle) {
          const opt = filteredOptions[selectedIndex];
          if (opt) onToggle(opt);
        }
        break;
      }
      case "/":
        if (searchable) {
          setSearchMode(true);
        }
        break;
    }
  });

  return (
    <box
      position="absolute"
      top={2}
      left={4}
      right={4}
      bottom={2}
      backgroundColor={colors.bg}
      border
      borderColor={colors.accent}
      flexDirection="column"
      padding={1}
    >
      {/* Title */}
      <text fg={colors.accent}>
        <strong>{title}</strong>
      </text>

      {/* Search bar */}
      {searchable && (
        <box height={1}>
          {searchMode ? (
            <text fg={colors.text}>
              /{searchText}
              <span fg={colors.accent}>_</span>
            </text>
          ) : searchText ? (
            <text fg={colors.textDim}>Filter: {searchText} (/ to edit)</text>
          ) : (
            <text fg={colors.textDim}>/ to search</text>
          )}
        </box>
      )}

      {/* Options */}
      <scrollbox flexGrow={1} focused>
        {filteredOptions.map((option, i) => {
          const isHighlighted = i === selectedIndex;
          return (
            <box
              key={option.id}
              height={1}
              flexDirection="row"
              gap={1}
              backgroundColor={isHighlighted ? colors.bgHighlight : undefined}
            >
              {multiSelect && (
                <text fg={option.selected ? colors.success : colors.textDim}>
                  {option.selected ? "[x]" : "[ ]"}
                </text>
              )}
              {option.icon && (
                <text fg={option.color ?? colors.text}>{option.icon}</text>
              )}
              <text fg={isHighlighted ? colors.textBright : colors.text}>
                {option.label}
              </text>
              {option.description && (
                <text fg={colors.textDim}>{option.description}</text>
              )}
            </box>
          );
        })}
        {filteredOptions.length === 0 && (
          <text fg={colors.textDim}>No matches</text>
        )}
      </scrollbox>

      {/* Hints */}
      <box height={1}>
        <text fg={colors.textDim}>
          {multiSelect
            ? "Enter/Space toggle | Esc confirm"
            : "Enter select | Esc cancel"}
          {searchable ? " | / search" : ""}
        </text>
      </box>
    </box>
  );
}
