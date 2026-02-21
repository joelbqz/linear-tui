import { useCallback } from "react";
import { useKeyboard } from "@opentui/react";

interface KeyEvent {
  name: string;
  ctrl: boolean;
  shift: boolean;
  meta: boolean;
  option: boolean;
  eventType: "press" | "release" | "repeat";
}

export type KeyHandler = () => void;

export interface KeymapHandlers {
  [key: string]: KeyHandler | undefined;
}

/**
 * Map key names to handler callbacks.
 * Components define handlers; this hook matches key events to them.
 *
 * Supports modifiers: "ctrl+c", "shift+tab"
 * Supports aliases: "j" and "down" can map to the same handler.
 */
export function useKeymap(
  handlers: KeymapHandlers,
  options?: { enabled?: boolean },
): void {
  const enabled = options?.enabled ?? true;

  const handler = useCallback(
    (key: KeyEvent) => {
      if (!enabled) return;

      // Build lookup key from modifiers
      const parts: string[] = [];
      if (key.ctrl) parts.push("ctrl");
      if (key.shift) parts.push("shift");
      if (key.meta) parts.push("alt");
      parts.push(key.name);
      const combo = parts.join("+");

      // Try exact combo first, then plain name
      const fn = handlers[combo] ?? (parts.length === 1 ? undefined : handlers[key.name]);
      fn?.();
    },
    [handlers, enabled],
  );

  useKeyboard(handler);
}
