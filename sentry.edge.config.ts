import * as Sentry from "@sentry/nextjs";

// Env-gated (see sentry.server.config.ts for the rationale).
const dsn = process.env.SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    sampleRate: 1.0,
    tracesSampleRate: 0.2,
  });
}
