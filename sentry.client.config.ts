import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://88e72d27b14b58e29b24cd957824e429@o4511197245997057.ingest.us.sentry.io/4511197249732609",

  // Capture 100% of errors in production. Dial down if volume gets noisy.
  sampleRate: 1.0,

  // Performance monitoring — sample 20% of transactions to stay within free tier.
  tracesSampleRate: 0.2,

  // Replay is expensive on the free tier; disable for now.
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 0,
});
