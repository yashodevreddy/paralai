import * as Sentry from "@sentry/nextjs";

// Env-gated so local dev errors don't pollute the production Issues list.
// Set SENTRY_DSN in Vercel (and optionally in .env.local if you want to test
// Sentry wiring locally). If the DSN is missing, Sentry.init becomes a no-op.
const dsn = process.env.SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    sampleRate: 1.0,
    tracesSampleRate: 0.2,
  });
}
