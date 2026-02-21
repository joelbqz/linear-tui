export const colors = {
  // UI chrome
  bg: "#1a1b26",
  bgSecondary: "#24283b",
  bgHighlight: "#2f3549",
  border: "#565f89",
  borderFocused: "#7aa2f7",

  // Text
  text: "#c0caf5",
  textDim: "#565f89",
  textMuted: "#737aa2",
  textBright: "#ffffff",

  // Accent
  accent: "#7aa2f7",
  accentSecondary: "#bb9af7",

  // Status
  success: "#9ece6a",
  warning: "#e0af68",
  error: "#f7768e",
  info: "#7dcfff",

  // Priority
  priorityUrgent: "#f7768e",
  priorityHigh: "#ff9e64",
  priorityNormal: "#7aa2f7",
  priorityLow: "#565f89",

  // Workflow state types
  stateBacklog: "#565f89",
  stateUnstarted: "#737aa2",
  stateTriage: "#e0af68",
  stateStarted: "#7aa2f7",
  stateCompleted: "#9ece6a",
  stateCanceled: "#f7768e",
} as const;

export function priorityColor(priority: number): string {
  switch (priority) {
    case 1: return colors.priorityUrgent;
    case 2: return colors.priorityHigh;
    case 3: return colors.priorityNormal;
    case 4: return colors.priorityLow;
    default: return colors.textDim;
  }
}

export function stateColor(stateType: string): string {
  switch (stateType) {
    case "backlog": return colors.stateBacklog;
    case "unstarted": return colors.stateUnstarted;
    case "triage": return colors.stateTriage;
    case "started": return colors.stateStarted;
    case "completed": return colors.stateCompleted;
    case "canceled": return colors.stateCanceled;
    default: return colors.textDim;
  }
}
