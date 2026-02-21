import { useState, useCallback, useMemo } from "react";
import type { ViewState } from "../types/views.ts";

export interface ViewStackActions {
  push: (view: ViewState) => void;
  pop: () => void;
  replace: (view: ViewState) => void;
  reset: (view: ViewState) => void;
}

export interface ViewStackState {
  current: ViewState;
  canGoBack: boolean;
  stack: ReadonlyArray<ViewState>;
}

export function useViewStack(
  initialView: ViewState = { type: "issue-list" },
): ViewStackState & ViewStackActions {
  const [stack, setStack] = useState<ViewState[]>([initialView]);

  const push = useCallback((view: ViewState) => {
    setStack(s => [...s, view]);
  }, []);

  const pop = useCallback(() => {
    setStack(s => (s.length > 1 ? s.slice(0, -1) : s));
  }, []);

  const replace = useCallback((view: ViewState) => {
    setStack(s => [...s.slice(0, -1), view]);
  }, []);

  const reset = useCallback((view: ViewState) => {
    setStack([view]);
  }, []);

  return useMemo(() => ({
    current: stack[stack.length - 1]!,
    canGoBack: stack.length > 1,
    stack,
    push,
    pop,
    replace,
    reset,
  }), [stack, push, pop, replace, reset]);
}
