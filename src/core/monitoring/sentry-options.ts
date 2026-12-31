import { SENTRY_DATA_COLLECTION } from "./sentry-data-collection";
import { scrubEvent } from "./scrub-event";

// The options the browser (instrumentation-client.ts) and the server (sentry.server.config.ts)
// share, so the two can never drift apart. Each file adds only what is its own.

const isDevelopment = process.env.NODE_ENV === "development";

export const SENTRY_BASE_OPTIONS = {
  // Public by design: it only lets a client SEND events to this project. The secret is
  // SENTRY_AUTH_TOKEN (source map upload at build time), which never reaches the browser.
  dsn: "https://0627b057e413d4b5fcc77f185817b14a@o4512694562062336.ingest.us.sentry.io/4512694595420160",

  // Vercel sets NEXT_PUBLIC_VERCEL_ENV (production / preview / development). Locally it is
  // missing, so the event says "development", and production issues stay apart from ours.
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.NODE_ENV,

  // Share of requests that are traced (timings, not errors: every error is always sent).
  // All of them locally; a tenth in production, which is enough to see slow pages and keeps the
  // free quota.
  tracesSampleRate: isDevelopment ? 1 : 0.1,

  // No personal data: see sentry-data-collection.ts and scrub-event.ts.
  dataCollection: SENTRY_DATA_COLLECTION,
  beforeSend: scrubEvent,
};
