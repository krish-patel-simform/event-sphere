// Starts Sentry in the browser. Next runs this file before the app's own code.
// Uncaught errors and unhandled promise rejections are reported by Sentry's default
// integrations (MON-1, MON-2); API failures are reported by the API client (MON-3).
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";
import { SENTRY_BASE_OPTIONS } from "./src/core/monitoring/sentry-options";

Sentry.init({
  ...SENTRY_BASE_OPTIONS,
});

// Traces page navigations (App Router), so a slow page shows up in Sentry's performance view.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
