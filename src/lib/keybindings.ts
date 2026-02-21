export interface KeyBinding {
  key: string;
  description: string;
  context: "global" | "list" | "detail" | "modal";
}

export const keybindings = [
  // Global
  { key: "q", description: "Quit", context: "global" },
  { key: "?", description: "Toggle help", context: "global" },
  { key: "Esc", description: "Go back / close modal", context: "global" },

  // List view
  { key: "j / ↓", description: "Move down", context: "list" },
  { key: "k / ↑", description: "Move up", context: "list" },
  { key: "Enter", description: "View issue detail", context: "list" },
  { key: "c", description: "Create new issue", context: "list" },
  { key: "/", description: "Search / filter", context: "list" },
  { key: "s", description: "Change status", context: "list" },
  { key: "p", description: "Change priority", context: "list" },
  { key: "a", description: "Change assignee", context: "list" },
  { key: "l", description: "Change labels", context: "list" },
  { key: "y", description: "Copy issue ID", context: "list" },

  // Detail view
  { key: "e", description: "Edit issue", context: "detail" },
  { key: "s", description: "Change status", context: "detail" },
  { key: "p", description: "Change priority", context: "detail" },
  { key: "a", description: "Change assignee", context: "detail" },
  { key: "l", description: "Change labels", context: "detail" },
  { key: "b", description: "Manage blocking", context: "detail" },
  { key: "y", description: "Copy issue ID", context: "detail" },

  // Modal
  { key: "j / ↓", description: "Move down", context: "modal" },
  { key: "k / ↑", description: "Move up", context: "modal" },
  { key: "Enter", description: "Select", context: "modal" },
  { key: "Esc", description: "Cancel", context: "modal" },
] as const satisfies readonly KeyBinding[];
