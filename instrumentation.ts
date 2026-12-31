import * as Sentry from "@sentry/nextjs";

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  // Sentry first, so a failure in anything below is already reported. Sentry.init must run from
  // this file: nothing else loads sentry.server.config.ts. No Edge config: proxy.ts and every route
  // run on Node.
  await import("./sentry.server.config");

  const { sql } = await import("drizzle-orm");
  const { db } = await import("./src/db/dbClient");
  const { describeError } = await import("./src/core/http/safe-error");

  try {
    await db.execute(sql`select 1`);
    console.log("[db] connected to Neon");
  } catch (error) {
    // Not the raw error: it carries the driver's details (host, user, query). What failed and
    // where is enough, the same as for a failed request.
    console.error("[db] connection failed", describeError(error));
  }
}

// Server errors Next itself catches: Server Components, pages, and route handlers that throw
// past our route() wrapper. Errors the wrapper catches (turned into a 500) are NOT seen here.
// TODO(MON-3): report those from the wrapper itself (logUnexpected in core/http/route-handler.ts).
export const onRequestError = Sentry.captureRequestError;
