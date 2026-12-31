"use client";

import { ErrorFallback } from "@/src/core/ui";

// A page inside the signed-in shell that crashes while rendering. The shell (side menu, top bar)
// is this group's layout, which sits ABOVE this file, so it stays: the user can still move to
// another page. Reports to Sentry (MON-1, ERR-1).
export default function AppShellError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <div className="py-8">
      <ErrorFallback error={error} retry={retry} boundary="app-shell" />
    </div>
  );
}
