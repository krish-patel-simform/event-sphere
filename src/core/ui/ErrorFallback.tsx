"use client";

import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { captureError } from "../monitoring/capture";
import { buttonStyles } from "./Button";
import { StateMessage } from "./StateMessage";

/** Which error page caught it: a Sentry tag, so issues can be filtered by where they surfaced. */
export type ErrorBoundaryName = "global" | "app" | "app-shell";

/**
 * Next adds a `digest` to an error thrown on the SERVER (a Server Component, a page): its message
 * is hidden from the browser and the digest matches the server log. Such an error was already
 * reported on the server (onRequestError in instrumentation.ts).
 */
function digestOf(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("digest" in error)) {
    return undefined;
  }
  return typeof error.digest === "string" ? error.digest : undefined;
}

/**
 * What every error page (error.tsx, global-error.tsx) shows: what happened in plain words, a way
 * to try again, a way out, and a reference to quote. Reports the error to Sentry once (MON-1),
 * unless the server already did.
 */
export function ErrorFallback({
  error,
  retry,
  boundary,
}: {
  /** Whatever was thrown: Next 16 passes it as `unknown`. */
  error: unknown;
  /** Next's retry(): fetches and renders the failed part again. */
  retry: () => void;
  boundary: ErrorBoundaryName;
}) {
  const digest = digestOf(error);

  useEffect(() => {
    if (digest) return;
    captureError(error, { tags: { boundary } });
  }, [error, digest, boundary]);

  return (
    <div role="alert" className="mx-auto w-full max-w-xl">
      <StateMessage
        icon={TriangleAlert}
        title="Something went wrong"
        text="This page hit a problem on our side. Try again; if it keeps happening, quote the reference below when you contact us."
        action={
          <div className="mt-3 flex flex-col items-center gap-3">
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" onClick={retry} className={buttonStyles()}>
                Try again
              </button>
              <Link
                href="/events"
                className={buttonStyles({ variant: "secondary" })}
              >
                Browse events
              </Link>
            </div>
            {digest && (
              <p className="text-sm text-muted">
                Reference: <span className="font-mono">{digest}</span>
              </p>
            )}
          </div>
        }
      />
    </div>
  );
}
