import { mkdir, readFile, writeFile, chmod } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";

const CONFIG_DIR = join(homedir(), ".config", "linear-tui");
const AUTH_FILE = join(CONFIG_DIR, "auth.json");

export interface OAuthCredentials {
  auth_type: "oauth";
  access_token: string;
  refresh_token?: string;
  expires_at: string; // ISO 8601
  scope: string;
  workspace_name: string;
  workspace_id: string;
}

export interface ApiKeyCredentials {
  auth_type: "api_key";
  api_key: string;
}

export type WorkspaceCredentials = OAuthCredentials | ApiKeyCredentials;

interface AuthStore {
  workspaces: Record<string, WorkspaceCredentials>;
}

async function ensureConfigDir(): Promise<void> {
  await mkdir(CONFIG_DIR, { recursive: true });
}

async function readStore(): Promise<AuthStore> {
  try {
    const data = await readFile(AUTH_FILE, "utf-8");
    return JSON.parse(data) as AuthStore;
  } catch {
    return { workspaces: {} };
  }
}

async function writeStore(store: AuthStore): Promise<void> {
  await ensureConfigDir();
  await writeFile(AUTH_FILE, JSON.stringify(store, null, 2), "utf-8");
  await chmod(AUTH_FILE, 0o600);
}

export async function saveTokens(
  workspaceSlug: string,
  credentials: WorkspaceCredentials,
): Promise<void> {
  const store = await readStore();
  store.workspaces[workspaceSlug] = credentials;
  await writeStore(store);
}

export async function loadTokens(
  workspaceSlug: string,
): Promise<WorkspaceCredentials | undefined> {
  const store = await readStore();
  return store.workspaces[workspaceSlug];
}

export async function clearTokens(workspaceSlug: string): Promise<void> {
  const store = await readStore();
  delete store.workspaces[workspaceSlug];
  await writeStore(store);
}

export async function clearAllTokens(): Promise<void> {
  await writeStore({ workspaces: {} });
}

export async function listWorkspaces(): Promise<
  Array<{ slug: string; credentials: WorkspaceCredentials }>
> {
  const store = await readStore();
  return Object.entries(store.workspaces).map(([slug, credentials]) => ({
    slug,
    credentials,
  }));
}
