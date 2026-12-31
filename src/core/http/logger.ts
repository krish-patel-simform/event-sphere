import "server-only";

// Server logs (BE-8). In production every entry is ONE JSON line ({"level","msg","time",...fields}),
// so Vercel's log search can filter by field (requestId, route, status). In development and
// tests it stays `console.x(message, fields)`: readable in the terminal, and the tests that check
// what was logged keep working.
//
// Never log a request body, a token or a raw error: pass describeError(error) instead. Keys that
// usually hold secrets or personal data are blanked anyway (top level only).

type Level = "info" | "warn" | "error";
type Fields = Record<string, unknown>;

const LEVEL_ORDER: Record<Level, number> = { info: 0, warn: 1, error: 2 };

const REDACTED_KEYS = new Set([
  "password",
  "token",
  "accesstoken",
  "refreshtoken",
  "secret",
  "authorization",
  "cookie",
  "email",
]);

/** LOG_LEVEL wins; otherwise tests show only warnings and errors (no line per request). */
function minimumLevel(): Level {
  const configured = process.env.LOG_LEVEL;
  if (
    configured === "info" ||
    configured === "warn" ||
    configured === "error"
  ) {
    return configured;
  }
  return process.env.NODE_ENV === "test" ? "warn" : "info";
}

function redact(fields: Fields): Fields {
  const safe: Fields = {};
  for (const [key, value] of Object.entries(fields)) {
    safe[key] = REDACTED_KEYS.has(key.toLowerCase()) ? "[redacted]" : value;
  }
  return safe;
}

const SINKS: Record<Level, (...args: unknown[]) => void> = {
  info: (...args) => console.log(...args),
  warn: (...args) => console.warn(...args),
  error: (...args) => console.error(...args),
};

function write(level: Level, message: string, fields: Fields): void {
  if (LEVEL_ORDER[level] < LEVEL_ORDER[minimumLevel()]) return;
  const safe = redact(fields);
  if (process.env.NODE_ENV === "production") {
    SINKS[level](
      JSON.stringify({
        level,
        msg: message,
        time: new Date().toISOString(),
        ...safe,
      }),
    );
  } else {
    SINKS[level](message, safe);
  }
}

export const logger = {
  info: (message: string, fields: Fields = {}) =>
    write("info", message, fields),
  warn: (message: string, fields: Fields = {}) =>
    write("warn", message, fields),
  error: (message: string, fields: Fields = {}) =>
    write("error", message, fields),
};
