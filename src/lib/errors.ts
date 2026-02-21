export type ErrorCategory = "network" | "auth" | "rate_limit" | "not_found" | "unknown";

export interface ClassifiedError {
  category: ErrorCategory;
  message: string;
  retryable: boolean;
  retryAfterMs?: number;
}

export function classifyError(error: unknown): ClassifiedError {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();

    if (msg.includes("429") || msg.includes("rate limit")) {
      const retryMatch = msg.match(/retry.after.*?(\d+)/i);
      const retryAfterMs = retryMatch ? parseInt(retryMatch[1]!, 10) * 1000 : 60_000;
      return {
        category: "rate_limit",
        message: "Rate limited by Linear API. Waiting to retry...",
        retryable: true,
        retryAfterMs,
      };
    }

    if (msg.includes("401") || msg.includes("unauthorized") || msg.includes("not authenticated")) {
      return {
        category: "auth",
        message: 'Session expired. Run "linear-tui auth login" to re-authenticate.',
        retryable: false,
      };
    }

    if (msg.includes("404") || msg.includes("not found")) {
      return {
        category: "not_found",
        message: "Resource not found.",
        retryable: false,
      };
    }

    if (msg.includes("fetch") || msg.includes("network") || msg.includes("econnrefused") || msg.includes("enotfound")) {
      return {
        category: "network",
        message: "Network error. Check your connection and try again.",
        retryable: true,
      };
    }

    return {
      category: "unknown",
      message: error.message,
      retryable: false,
    };
  }

  return {
    category: "unknown",
    message: String(error),
    retryable: false,
  };
}
