import { createCliRenderer } from "@opentui/core";
import { createRoot } from "@opentui/react";
import { QueryProvider } from "./providers/QueryProvider.tsx";
import { App } from "./App.tsx";

export async function launchTUI(): Promise<void> {
  const renderer = await createCliRenderer({ exitOnCtrlC: false });
  createRoot(renderer).render(
    <QueryProvider>
      <App />
    </QueryProvider>,
  );
}
