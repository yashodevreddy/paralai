import * as Sentry from "@sentry/nextjs";

// Client-side DSN must be NEXT_PUBLIC_* so it ships to the browser. DSNs are
// semi-public anyway (the browser sees them on every request Sentry makes),
// so there's no security cost. Env-gated so dev errors don't hit prod Sentry.
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,

    // Capture 100% of errors in production. Dial down if volume gets noisy.
    sampleRate: 1.0,

    // Performance monitoring — sample 20% of transactions to stay within free tier.
    tracesSampleRate: 0.2,

    // Replay is expensive on the free tier; disable for now.
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
  });
}
