import { classifyError } from "../../lib/errors.ts";
import { colors } from "../../lib/colors.ts";

interface ErrorBannerProps {
  readonly error: unknown;
  readonly onRetry?: () => void;
}

export function ErrorBanner({ error, onRetry }: ErrorBannerProps) {
  const classified = classifyError(error);

  return (
    <box
      height={1}
      backgroundColor={colors.error}
      paddingX={1}
      flexDirection="row"
      justifyContent="space-between"
    >
      <text fg={colors.textBright}>{classified.message}</text>
      {classified.retryable && onRetry && (
        <text fg={colors.textBright}>Press r to retry</text>
      )}
    </box>
  );
}
