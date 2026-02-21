import { LinearClient } from "@linear/sdk";
import { startOAuthFlow } from "../../config/auth.ts";
import {
  saveTokens,
  clearTokens,
  clearAllTokens,
  listWorkspaces,
} from "../../config/store.ts";
import type { OAuthCredentials, ApiKeyCredentials } from "../../config/store.ts";

const CLIENT_ID = process.env["LINEAR_CLIENT_ID"] ?? "";

export async function authCommand(args: string[]): Promise<void> {
  const subcommand = args[0];

  if (!subcommand || subcommand === "status") {
    await showStatus();
    return;
  }

  if (subcommand === "login") {
    await login(args.slice(1));
    return;
  }

  if (subcommand === "logout") {
    await logout(args.slice(1));
    return;
  }

  console.error(`Unknown auth subcommand: ${subcommand}`);
  console.error('Usage: linear-tui auth [login|logout|status]');
  process.exit(1);
}

async function showStatus(): Promise<void> {
  const workspaces = await listWorkspaces();

  if (workspaces.length === 0) {
    console.log("No authenticated workspaces.");
    console.log('Run "linear-tui auth login" to authenticate.');
    return;
  }

  console.log("Authenticated workspaces:\n");

  for (const { slug, credentials } of workspaces) {
    if (credentials.auth_type === "api_key") {
      const masked = credentials.api_key.slice(0, 12) + "...";
      console.log(`  ${slug}`);
      console.log(`    Type: API key (${masked})`);
    } else {
      const expired = new Date(credentials.expires_at) < new Date();
      const status = expired ? "expired" : "valid";
      console.log(`  ${slug} — ${credentials.workspace_name}`);
      console.log(`    Type: OAuth | Token: ${status}`);
    }
    console.log();
  }
}

async function login(args: string[]): Promise<void> {
  // Check for --api-key flag
  const apiKeyIndex = args.indexOf("--api-key");
  if (apiKeyIndex !== -1) {
    const apiKey = args[apiKeyIndex + 1];
    if (!apiKey) {
      console.error("Usage: linear-tui auth login --api-key <key>");
      process.exit(1);
    }
    await loginWithApiKey(apiKey);
    return;
  }

  await loginWithOAuth();
}

async function loginWithApiKey(apiKey: string): Promise<void> {
  // Validate the key by making a test request
  console.log("Validating API key...");
  const client = new LinearClient({ apiKey });

  let viewer;
  try {
    viewer = await client.viewer;
  } catch {
    console.error("Invalid API key — could not authenticate with Linear.");
    process.exit(1);
  }

  const org = await viewer.organization;
  const slug = org.urlKey;

  const credentials: ApiKeyCredentials = {
    auth_type: "api_key",
    api_key: apiKey,
  };
  await saveTokens(slug, credentials);

  console.log(`Authenticated as ${viewer.displayName} in ${org.name} (${slug})`);
}

async function loginWithOAuth(): Promise<void> {
  if (!CLIENT_ID) {
    console.error(
      "LINEAR_CLIENT_ID environment variable is required for OAuth login.\n" +
        "Set it to your Linear OAuth app's client ID, or use:\n" +
        "  linear-tui auth login --api-key <your-personal-api-key>",
    );
    process.exit(1);
  }

  const tokens = await startOAuthFlow(CLIENT_ID);

  // Fetch workspace info using the new token
  const client = new LinearClient({ accessToken: tokens.access_token });
  const viewer = await client.viewer;
  const org = await viewer.organization;
  const slug = org.urlKey;

  const credentials: OAuthCredentials = {
    auth_type: "oauth",
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    expires_at: new Date(Date.now() + tokens.expires_in * 1000).toISOString(),
    scope: tokens.scope,
    workspace_name: org.name,
    workspace_id: org.id,
  };
  await saveTokens(slug, credentials);

  console.log(`Authenticated as ${viewer.displayName} in ${org.name} (${slug})`);
}

async function logout(args: string[]): Promise<void> {
  if (args.includes("--all")) {
    await clearAllTokens();
    console.log("Logged out of all workspaces.");
    return;
  }

  const slug = args[0];
  if (!slug) {
    console.error("Usage: linear-tui auth logout <workspace-slug>");
    console.error("       linear-tui auth logout --all");
    process.exit(1);
  }

  await clearTokens(slug);
  console.log(`Logged out of workspace: ${slug}`);
}
