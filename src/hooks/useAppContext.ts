import { createContext, useContext } from "react";
import type { LinearClient } from "@linear/sdk";
import type { ResolvedConfig } from "../config/local.ts";
import type { ViewStackActions } from "./useViewStack.ts";

export interface AppContextValue {
  config: ResolvedConfig;
  navigation: ViewStackActions;
  client: LinearClient;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used within AppContext.Provider");
  }
  return ctx;
}
