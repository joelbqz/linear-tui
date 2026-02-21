import { useState, useEffect, useMemo } from "react";
import { useKeyboard, useRenderer, useTerminalDimensions } from "@opentui/react";
import { useViewStack } from "./hooks/useViewStack.ts";
import { AppContext } from "./hooks/useAppContext.ts";
import { findLocalConfig, resolveConfig, resolveIds } from "./config/local.ts";
import type { ResolvedConfig } from "./config/local.ts";
import { getClient } from "./config/client.ts";
import type { LinearClient } from "@linear/sdk";
import { colors } from "./lib/colors.ts";
import { keybindings } from "./lib/keybindings.ts";
import { IssueList } from "./components/IssueList.tsx";
import { PreviewPane } from "./components/PreviewPane.tsx";
import { IssueDetail } from "./components/IssueDetail.tsx";
import { CreateIssueForm } from "./components/CreateIssueForm.tsx";
import { EditIssueForm } from "./components/EditIssueForm.tsx";
import type { Issue } from "./types/linear.ts";

export function App() {
  const renderer = useRenderer();
  const [config, setConfig] = useState<ResolvedConfig | null>(null);
  const [client, setClient] = useState<LinearClient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const viewStack = useViewStack();
  const [showHelp, setShowHelp] = useState(false);
  const { width } = useTerminalDimensions();
  const showPreview = width >= 120;
  const [highlightedIssue, setHighlightedIssue] = useState<Issue | null>(null);

  // Load config on mount
  useEffect(() => {
    async function loadConfig() {
      try {
        const result = await findLocalConfig();
        const partial = resolveConfig({}, result?.config ?? null);
        if (partial) {
          const linearClient = await getClient(partial.workspace);
          const resolved = await resolveIds(linearClient, partial);
          setConfig(resolved);
          setClient(linearClient);
        } else {
          setError(
            'No .linear-tui.json found. Run "linear-tui init" to set up.',
          );
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load config");
      } finally {
        setLoading(false);
      }
    }
    loadConfig();
  }, []);

  // Global keyboard handling
  useKeyboard((key) => {
    if (showHelp) {
      if (key.name === "escape" || key.name === "?" || key.name === "q") {
        setShowHelp(false);
      }
      return;
    }

    if (key.name === "q" || (key.ctrl && key.name === "c")) {
      renderer.destroy();
      return;
    }

    if (key.name === "?") {
      setShowHelp(true);
      return;
    }

    if (key.name === "escape" || key.name === "backspace") {
      if (viewStack.canGoBack) {
        viewStack.pop();
      }
    }
  });

  const contextValue = useMemo(
    () =>
      config && client
        ? { config, navigation: viewStack, client }
        : null,
    [config, client, viewStack],
  );

  if (loading) {
    return (
      <box alignItems="center" justifyContent="center" flexGrow={1}>
        <text fg={colors.textDim}>Loading...</text>
      </box>
    );
  }

  if (error || !contextValue) {
    return (
      <box alignItems="center" justifyContent="center" flexGrow={1}>
        <box flexDirection="column" alignItems="center" gap={1}>
          <text fg={colors.error}>{error ?? "Configuration required"}</text>
          <text fg={colors.textDim}>
            Run "linear-tui init" to configure workspace and team.
          </text>
          <text fg={colors.textDim}>Press q to quit.</text>
        </box>
      </box>
    );
  }

  const { current } = viewStack;

  return (
    <AppContext.Provider value={contextValue}>
      <box flexGrow={1} flexDirection="column">
        {/* Main view area */}
        <box flexGrow={1}>
          {current.type === "issue-list" && (
            <box flexGrow={1} flexDirection="row">
              <IssueList
                width={showPreview ? width - 80 : width}
                onHighlight={setHighlightedIssue}
              />
              {showPreview && (
                <box width={80} border borderColor={colors.border}>
                  <PreviewPane issue={highlightedIssue} />
                </box>
              )}
            </box>
          )}
          {current.type === "issue-detail" && (
            <IssueDetail issueId={current.issueId} />
          )}
          {current.type === "create-issue" && (
            <CreateIssueForm />
          )}
          {current.type === "edit-issue" && (
            <EditIssueForm issueId={current.issueId} />
          )}
        </box>

        {/* Status bar */}
        <box
          height={1}
          backgroundColor={colors.bgSecondary}
          flexDirection="row"
          justifyContent="space-between"
          paddingX={1}
        >
          <text fg={colors.accent}>
            [{contextValue.config.workspace} / {contextValue.config.team}
            {contextValue.config.project
              ? ` / ${contextValue.config.project}`
              : ""}
            ]
          </text>
          <text fg={colors.textDim}>? help | q quit</text>
        </box>

        {/* Help overlay */}
        {showHelp && <HelpOverlay />}
      </box>
    </AppContext.Provider>
  );
}

function HelpOverlay() {
  const grouped = {
    global: keybindings.filter((k) => k.context === "global"),
    list: keybindings.filter((k) => k.context === "list"),
    detail: keybindings.filter((k) => k.context === "detail"),
    modal: keybindings.filter((k) => k.context === "modal"),
  };

  return (
    <box
      position="absolute"
      top={0}
      left={0}
      right={0}
      bottom={1}
      backgroundColor={colors.bg}
      flexDirection="column"
      padding={2}
      gap={1}
    >
      <text fg={colors.accent}>
        <strong>Keyboard Shortcuts</strong>
      </text>
      <text fg={colors.textDim}>Press ? or Esc to close</text>
      <box height={1} />

      {Object.entries(grouped).map(([context, bindings]) => (
        <box key={context} flexDirection="column" gap={0}>
          <text fg={colors.accentSecondary}>
            <strong>{context.charAt(0).toUpperCase() + context.slice(1)}</strong>
          </text>
          {bindings.map((b) => (
            <box key={b.key + b.context} flexDirection="row">
              <text fg={colors.info} width={14}>
                {b.key}
              </text>
              <text fg={colors.text}>{b.description}</text>
            </box>
          ))}
          <box height={1} />
        </box>
      ))}
    </box>
  );
}
