import type * as Sentry from "@sentry/nextjs";

type DataCollection = NonNullable<
  NonNullable<Parameters<typeof Sentry.init>[0]>["dataCollection"]
>;

/**
 * What Sentry may collect, for the browser (instrumentation-client.ts) and the server
 * (sentry.server.config.ts). Sentry's defaults collect all of it; here personal data is OFF:
 * - userInfo: no IP address or user fields filled in automatically (we set only `user.id`).
 * - httpBodies: no request/response bodies (a login body holds the password).
 * - cookies: our auth tokens live in cookies.
 * - httpHeaders: kept for debugging (user agent, content type), but never the cookie or
 *   authorization headers.
 * - urlQueryParams: a search box can hold a name or an email.
 * - databaseQueryData: the values bound to a query (`where email = $1`) are user data. The query
 *   text itself, with placeholders, is still sent.
 */
export const SENTRY_DATA_COLLECTION: DataCollection = {
  userInfo: false,
  httpBodies: [],
  cookies: false,
  httpHeaders: {
    request: { deny: ["cookie", "authorization"] },
    response: { deny: ["set-cookie"] },
  },
  urlQueryParams: false,
  databaseQueryData: false,
};
