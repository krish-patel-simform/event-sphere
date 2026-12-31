import type { z } from "zod";
import { captureError } from "../monitoring/capture";
import type { ApiError } from "./base-api.service";

// Which failed API calls reach Sentry from the browser (MON-3, client side). Only the ones that
// mean a bug or an outage:
// - 5xx: the server broke. Its own event has the same requestId tag, so the two can be matched.
// - INVALID_RESPONSE: the server answered with a shape our Zod schema refuses (a contract bug).
// Never 4xx (wrong input, signed out, not found, sold out: the user is told, nothing is broken)
// and never "no connection" (offline is expected; ERR-3 handles it).

export function shouldReportApiFailure(error: ApiError): boolean {
  return error.status >= 500 || error.code === "INVALID_RESPONSE";
}

/** What a request was, without anything personal: the method and the path, no query string. */
export function endpointOf(
  method: string | undefined,
  url: string | undefined,
): string {
  const path = (url ?? "").split("?")[0];
  return `${(method ?? "get").toUpperCase()} ${path}`;
}

/**
 * Where the response did not match the schema: the paths and the kind of problem only
 * (`data.0.startAt: invalid_type`), never the values, which are the user's data.
 */
export function issueSummary(issues: readonly z.core.$ZodIssue[]): string[] {
  return issues
    .slice(0, 10)
    .map((issue) => `${issue.path.map(String).join(".")}: ${issue.code}`);
}

export function reportApiFailure(
  error: ApiError,
  request: { method?: string; url?: string },
  issues: readonly z.core.$ZodIssue[] = [],
): void {
  if (!shouldReportApiFailure(error)) return;
  captureError(error, {
    tags: {
      endpoint: endpointOf(request.method, request.url),
      status: String(error.status),
      code: error.code,
      ...(error.requestId && { requestId: error.requestId }),
    },
    ...(issues.length > 0 && {
      contexts: { response: { issues: issueSummary(issues) } },
    }),
  });
}
