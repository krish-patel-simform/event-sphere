import type { ErrorEvent } from "@sentry/nextjs";

// The last check before ANY event leaves for Sentry (`beforeSend`), on the browser and the server.
// Most events are built by our own code from safe descriptions, but Sentry also captures errors by
// itself (uncaught errors, unhandled rejections, Next's onRequestError): those never pass through
// our code, so this is the only place they can be cleaned. Plain function, no Sentry calls:
// unit tested in __tests__/scrub-event.test.ts.

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

/** A Drizzle error's message is "Failed query: <sql> params: <values>": the values are user data. */
const QUERY_ERROR_TYPES = new Set(["DrizzleQueryError"]);
const QUERY_ERROR_MESSAGE = "Database query failed";

function maskEmails(text: string | undefined): string | undefined {
  return text?.replace(EMAIL, "[email]");
}

export function scrubEvent(event: ErrorEvent): ErrorEvent {
  // Exceptions. A failed query's whole chain is replaced: its cause (the driver's error) can
  // repeat a value too ('invalid input syntax for type uuid: "…"'). The type, the stack and the
  // database tags we add (code, table, constraint) still say what went wrong.
  const exceptions = event.exception?.values ?? [];
  const isQueryFailure = exceptions.some(
    (exception) => exception.type && QUERY_ERROR_TYPES.has(exception.type),
  );
  for (const exception of exceptions) {
    exception.value = isQueryFailure
      ? QUERY_ERROR_MESSAGE
      : maskEmails(exception.value);
  }

  event.message = maskEmails(event.message);
  if (event.logentry) {
    event.logentry.message = maskEmails(event.logentry.message);
  }

  // Breadcrumbs: console lines and fetch URLs recorded before the error.
  for (const breadcrumb of event.breadcrumbs ?? []) {
    breadcrumb.message = maskEmails(breadcrumb.message);
  }

  // The request. dataCollection already leaves these out; this makes sure, whatever a future
  // SDK default becomes.
  if (event.request) {
    delete event.request.cookies;
    delete event.request.data;
    delete event.request.query_string;
    if (event.request.headers) {
      delete event.request.headers.cookie;
      delete event.request.headers.Cookie;
      delete event.request.headers.authorization;
      delete event.request.headers.Authorization;
    }
  }

  // Only the user's id (set by setMonitoringUser), never an email, name or IP.
  if (event.user) {
    event.user = event.user.id === undefined ? {} : { id: event.user.id };
  }

  return event;
}
