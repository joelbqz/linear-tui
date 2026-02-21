export function priorityIcon(priority: number): string {
  switch (priority) {
    case 1: return "!!!";
    case 2: return "!! ";
    case 3: return "!  ";
    case 4: return "·  ";
    default: return "   ";
  }
}

export function stateIcon(stateType: string): string {
  switch (stateType) {
    case "backlog": return "○";
    case "unstarted": return "◎";
    case "triage": return "◬";
    case "started": return "●";
    case "completed": return "✓";
    case "canceled": return "✕";
    default: return "○";
  }
}

export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - 1) + "…";
}

export function relativeDate(date: Date): string {
  const now = Date.now();
  const diff = now - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 30) return date.toLocaleDateString();
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return "just now";
}

export function padEnd(str: string, len: number): string {
  if (str.length >= len) return str.slice(0, len);
  return str + " ".repeat(len - str.length);
}
