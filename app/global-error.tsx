"use client";

import { ErrorFallback } from "@/src/core/ui";
import { THEME_INIT_SCRIPT } from "@/src/core/theme/theme";
import "./globals.css";

// Shown when the ROOT layout itself fails (the providers, the theme script). It replaces that
// layout, so it brings its own <html> and <body>, the global styles and the theme script (Next
// does not apply them here). Reports to Sentry (MON-1).
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <head>
        <title>Something went wrong · EventSphere</title>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="grid min-h-full place-items-center bg-canvas p-4 text-foreground">
        <ErrorFallback error={error} retry={retry} boundary="global" />
      </body>
    </html>
  );
}
