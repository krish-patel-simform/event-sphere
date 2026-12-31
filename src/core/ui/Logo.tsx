import { cn } from "./cn";

// The "Agenda E" mark: a letter E made of three schedule rows, with an amber "live" dot on the
// middle session. The same drawing as the static icon files (app/icon.svg, app/favicon.ico,
// app/apple-icon.png, public/icons/*.png): change it there too if it ever changes.
const BARS = [
  { x: 132, y: 140, width: 56, height: 232 }, // the spine
  { x: 132, y: 140, width: 248, height: 56 }, // top row
  { x: 132, y: 228, width: 176, height: 56 }, // middle row
  { x: 132, y: 316, width: 248, height: 56 }, // bottom row
] as const;

/** Fixed, like the dot in the icon files, so the logo and the browser tab look the same. */
const LIVE_DOT_COLOR = "#f5a524";

/** `onPanel` is for the navy brand panel; the default is for light/dark page backgrounds. */
export function Logo({
  onPanel = false,
  className,
}: {
  onPanel?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      {/* Decorative: the name next to it is the text a screen reader reads. */}
      <svg aria-hidden="true" viewBox="0 0 512 512" className="size-9 shrink-0">
        <rect
          width="512"
          height="512"
          rx="112"
          className={onPanel ? "fill-white" : "fill-brand"}
        />
        {BARS.map((bar) => (
          <rect
            key={`${bar.y}-${bar.width}`}
            {...bar}
            rx="28"
            className={onPanel ? "fill-panel" : "fill-brand-foreground"}
          />
        ))}
        <circle cx="360" cy="256" r="30" fill={LIVE_DOT_COLOR} />
      </svg>
      <span
        className={cn(
          "text-lg font-semibold",
          onPanel && "text-panel-foreground",
        )}
      >
        EventSphere
      </span>
    </span>
  );
}
