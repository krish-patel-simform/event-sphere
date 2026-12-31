import { captureError } from "../monitoring/capture";
import { logger } from "./logger";
import { databaseContext, describeError } from "./safe-error";

/**
 * The one place a server-side failure that is handled (turned into a 503, a fallback value or a
 * skipped row) is reported. Services call this instead of `console.error`.
 *
 * `where` names the feature and the step, for example "[earnings] Stripe ledger failed:".
 * The log gets only `describeError(error)`, never the raw error: it can carry SQL values, emails
 * or Stripe request details. Sentry gets the error itself (for its stack and grouping) as a
 * WARNING, since the user was served a fallback; scrub-event.ts strips query values and emails
 * from it before it leaves.
 */
export function reportFailure(where: string, error: unknown): void {
  const description = describeError(error);
  logger.error(where, description);
  captureError(error, {
    level: "warning",
    tags: { where },
    contexts: databaseContext(description),
  });
}
