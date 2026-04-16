import pino from "pino";

// Single process-level logger. Server-only — don't import from client components.
// In dev: debug level, JSON lines (pipe through `npx pino-pretty` if desired).
// In prod (Vercel): info level, JSON lines land in Vercel's log drain.

const isDev = process.env.NODE_ENV !== "production";

export const logger = pino({
  level: process.env.LOG_LEVEL || (isDev ? "debug" : "info"),
  formatters: {
    // Emit level as a string (`"level":"info"`) instead of pino's default numeric code,
    // so log aggregators display the level correctly without a mapping layer.
    level: (label) => ({ level: label }),
  },
  base: { service: "paralai" },
});

// Build a request-scoped child logger keyed by the request ID that middleware.ts
// attaches to every inbound request. Falls back to "unknown" if the header was
// stripped (shouldn't happen, but don't crash logging over it).
export function getRequestLogger(request: {
  headers: { get(name: string): string | null };
}) {
  const requestId = request.headers.get("x-request-id") || "unknown";
  return logger.child({ requestId });
}
