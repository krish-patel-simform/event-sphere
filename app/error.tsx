"use client";

import { ErrorFallback } from "@/src/core/ui";

// Any page that crashes while rendering (outside the signed-in shell, e.g. /terms, /offline, the
// auth pages), and any page inside it whose own error page could not catch it. The root layout
// stays; only the page is replaced. Reports to Sentry (MON-1, ERR-1).
export default function AppError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <main className="grid flex-1 place-items-center bg-canvas p-4">
      <ErrorFallback error={error} retry={retry} boundary="app" />
    </main>
  );
}
