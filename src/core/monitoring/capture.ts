import * as Sentry from "@sentry/nextjs";

// The one door to Sentry for errors our own code catches (the route wrapper, reportFailure, the
// API client, the error pages). Errors nobody catches are reported by Sentry itself. Works on the
// browser and the server: @sentry/nextjs picks the right SDK. Without a started SDK (tests, a
// script) every call does nothing.

export type CaptureOptions = {
  /** "warning" for a failure the app handled with a fallback; "error" (default) for a bug. */
  level?: "error" | "warning";
  /** Searchable in Sentry: requestId, route, endpoint, where. Short values only, no user data. */
  tags?: Record<string, string>;
  /** Extra facts shown on the event, e.g. a database error's code and table. No user data. */
  contexts?: Record<string, Record<string, unknown>>;
};

export function captureError(
  error: unknown,
  options: CaptureOptions = {},
): void {
  // A thrown string or object may hold anything (a token, an email): Sentry would send it as the
  // message. Say only that it happened, as describeError does for the logs.
  const reported =
    error instanceof Error
      ? error
      : new Error("A value that is not an Error was thrown");

  Sentry.captureException(reported, {
    level: options.level ?? "error",
    tags: options.tags,
    contexts: options.contexts,
  });
}

/**
 * Who hit the errors from now on: the signed-in user's id, or nobody (guest, logged out). Only the
 * id, never an email or a name, so an issue can be matched to an account in our own database.
 */
export function setMonitoringUser(userId: string | null): void {
  Sentry.setUser(userId ? { id: userId } : null);
}
