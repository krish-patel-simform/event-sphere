// Starts Sentry on the server (Node). Loaded by register() in instrumentation.ts: nothing else
// loads it. Uncaught errors and unhandled rejections are reported by the default integrations;
// errors our route() wrapper catches are reported by the wrapper (core/http/route-handler.ts).
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";
import { SENTRY_BASE_OPTIONS } from "./src/core/monitoring/sentry-options";

Sentry.init({
  ...SENTRY_BASE_OPTIONS,
});
