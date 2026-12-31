import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyles, StateMessage } from "@/src/core/ui";

export const metadata: Metadata = { title: "Page not found" };

// An unknown URL (and any page that calls notFound() later). Not reported to Sentry: a wrong
// link is not a bug in the app (ERR-4).
export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center bg-canvas p-4">
      <StateMessage
        icon={SearchX}
        title="Page not found"
        text="This page does not exist or has been moved. The event list is a good place to start."
        action={
          <Link href="/events" className={`${buttonStyles()} mt-3`}>
            Browse events
          </Link>
        }
      />
    </main>
  );
}
