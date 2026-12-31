import type { MetadataRoute } from "next";
import {
  PWA_BACKGROUND_COLOR,
  PWA_THEME_COLOR,
} from "@/src/core/pwa/pwa-colors";

// Next serves this at /manifest.webmanifest and adds <link rel="manifest"> to every page.
// Icons: the EventSphere "Agenda E" mark (our own design, the same drawing as src/core/ui/Logo.tsx).
// The files are static: public/icons/*.png here, and app/icon.svg, app/favicon.ico,
// app/apple-icon.png, which Next links by their file names.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EventSphere",
    // Shown under the home screen icon, where a long name is cut off. 11 characters fit.
    short_name: "EventSphere",
    description:
      "Plan, run and attend events in one place: registrations, schedules, live polls and updates.",
    // The app's identity for the browser. Fixed, so changing start_url later does not make the
    // browser treat the app as a different one.
    id: "/",
    // The page the installed app opens on. "/" would only redirect to /dashboard (see
    // app/page.tsx), so we point at a real page. /events is public (guests can browse it) and
    // it is the page we make available offline. /dashboard would also work, but it asks
    // /api/auth/me who the user is, which is never cached, so it has no offline version.
    start_url: "/events",
    // The pages the installed app stays inside. A link outside opens in a normal browser window.
    scope: "/",
    // Own window, no address bar or tabs: it feels like an app.
    display: "standalone",
    background_color: PWA_BACKGROUND_COLOR,
    theme_color: PWA_THEME_COLOR,
    lang: "en",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      // Android cuts its own shape (circle, squircle) out of this one, so it is a full navy square
      // with the E inside the safe zone. Without it Android shrinks the rounded icon onto a white disc.
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
