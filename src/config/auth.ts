import { randomBytes, createHash } from "node:crypto";
import open from "open";

const LINEAR_AUTHORIZE_URL = "https://linear.app/oauth/authorize";
const LINEAR_TOKEN_URL = "https://api.linear.app/oauth/token";
const REDIRECT_HOST = "127.0.0.1";
const REDIRECT_PORT = 6247;
const REDIRECT_URI = `http://${REDIRECT_HOST}:${REDIRECT_PORT}/callback`;
const SCOPES = "read,write,issues:create,comments:create";

export interface OAuthTokens {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  scope: string;
}

interface PKCEPair {
  codeVerifier: string;
  codeChallenge: string;
}

function generatePKCE(): PKCEPair {
  // code_verifier: 43-128 chars from unreserved set
  const codeVerifier = randomBytes(32).toString("base64url");
  const codeChallenge = createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  return { codeVerifier, codeChallenge };
}

function generateState(): string {
  return randomBytes(16).toString("base64url");
}

function buildAuthorizeURL(clientId: string, state: string, codeChallenge: string): string {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: SCOPES,
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    prompt: "consent",
  });
  return `${LINEAR_AUTHORIZE_URL}?${params.toString()}`;
}

interface CallbackResult {
  code: string;
  state: string;
}

function startCallbackServer(): Promise<CallbackResult> & { close: () => void } {
  let resolvePromise: (result: CallbackResult) => void;
  let rejectPromise: (error: Error) => void;

  const promise = new Promise<CallbackResult>((resolve, reject) => {
    resolvePromise = resolve;
    rejectPromise = reject;
  });

  const server = Bun.serve({
    hostname: REDIRECT_HOST,
    port: REDIRECT_PORT,
    fetch(req) {
      const url = new URL(req.url);
      if (url.pathname !== "/callback") {
        return new Response("Not found", { status: 404 });
      }

      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      const error = url.searchParams.get("error");

      if (error) {
        const description = url.searchParams.get("error_description") ?? error;
        rejectPromise(new Error(`OAuth error: ${description}`));
        return new Response(errorPage(description), {
          headers: { "Content-Type": "text/html" },
        });
      }

      if (!code || !state) {
        rejectPromise(new Error("Missing code or state in callback"));
        return new Response("Missing code or state", { status: 400 });
      }

      resolvePromise({ code, state });
      return new Response(successPage(), {
        headers: { "Content-Type": "text/html" },
      });
    },
  });

  const enhanced = promise as Promise<CallbackResult> & { close: () => void };
  enhanced.close = () => server.stop();
  return enhanced;
}

function successPage(): string {
  return `<!DOCTYPE html><html><body style="font-family:system-ui;text-align:center;padding:60px">
    <h1>Authenticated!</h1>
    <p>You can close this window and return to the terminal.</p>
  </body></html>`;
}

function errorPage(message: string): string {
  return `<!DOCTYPE html><html><body style="font-family:system-ui;text-align:center;padding:60px">
    <h1>Authentication Failed</h1>
    <p>${message}</p>
  </body></html>`;
}

async function exchangeCode(
  clientId: string,
  code: string,
  codeVerifier: string,
): Promise<OAuthTokens> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: REDIRECT_URI,
    client_id: clientId,
    code_verifier: codeVerifier,
  });

  const response = await fetch(LINEAR_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Token exchange failed (${response.status}): ${text}`);
  }

  return (await response.json()) as OAuthTokens;
}

export async function refreshAccessToken(
  clientId: string,
  refreshToken: string,
): Promise<OAuthTokens> {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: clientId,
  });

  const response = await fetch(LINEAR_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Token refresh failed (${response.status}): ${text}`);
  }

  return (await response.json()) as OAuthTokens;
}

export async function startOAuthFlow(clientId: string): Promise<OAuthTokens> {
  const { codeVerifier, codeChallenge } = generatePKCE();
  const state = generateState();
  const authorizeURL = buildAuthorizeURL(clientId, state, codeChallenge);

  const callbackPromise = startCallbackServer();

  try {
    console.log("Opening browser for Linear authentication...");
    console.log(`If the browser doesn't open, visit:\n${authorizeURL}\n`);
    await open(authorizeURL);

    const result = await callbackPromise;

    if (result.state !== state) {
      throw new Error("OAuth state mismatch — possible CSRF attack");
    }

    const tokens = await exchangeCode(clientId, result.code, codeVerifier);
    return tokens;
  } finally {
    callbackPromise.close();
  }
}
