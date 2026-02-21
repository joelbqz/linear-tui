import { LinearClient } from "@linear/sdk";
import { loadTokens } from "./store.ts";
import { refreshAccessToken } from "./auth.ts";
import type { OAuthCredentials } from "./store.ts";
import { saveTokens } from "./store.ts";

const CLIENT_ID = process.env["LINEAR_CLIENT_ID"] ?? "";

// Buffer: refresh 5 minutes before expiry
const REFRESH_BUFFER_MS = 5 * 60 * 1000;

function isExpired(credentials: OAuthCredentials): boolean {
  const expiresAt = new Date(credentials.expires_at).getTime();
  return Date.now() > expiresAt - REFRESH_BUFFER_MS;
}

/**
 * Get an authenticated LinearClient for a workspace.
 *
 * Resolution order:
 * 1. LINEAR_API_KEY env var (bypass stored credentials entirely)
 * 2. Stored credentials for the given workspace slug
 *    - api_key: use directly
 *    - oauth: auto-refresh if expired, then use access_token
 */
export async function getClient(workspaceSlug?: string): Promise<LinearClient> {
  // Env var takes top precedence
  const envApiKey = process.env["LINEAR_API_KEY"];
  if (envApiKey) {
    return new LinearClient({ apiKey: envApiKey });
  }

  if (!workspaceSlug) {
    throw new Error(
      "No workspace specified and LINEAR_API_KEY not set.\n" +
        'Run "linear-tui init" to configure a workspace, or set LINEAR_API_KEY.',
    );
  }

  const credentials = await loadTokens(workspaceSlug);
  if (!credentials) {
    throw new Error(
      `Not authenticated for workspace "${workspaceSlug}".\n` +
        'Run "linear-tui auth login" to authenticate.',
    );
  }

  if (credentials.auth_type === "api_key") {
    return new LinearClient({ apiKey: credentials.api_key });
  }

  // OAuth: check expiry and refresh if needed
  if (credentials.refresh_token && isExpired(credentials)) {
    const tokens = await refreshAccessToken(CLIENT_ID, credentials.refresh_token);
    const refreshed: OAuthCredentials = {
      ...credentials,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token ?? credentials.refresh_token,
      expires_at: new Date(Date.now() + tokens.expires_in * 1000).toISOString(),
    };
    await saveTokens(workspaceSlug, refreshed);
    return new LinearClient({ accessToken: refreshed.access_token });
  }

  return new LinearClient({ accessToken: credentials.access_token });
}
