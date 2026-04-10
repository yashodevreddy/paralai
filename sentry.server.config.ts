import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://88e72d27b14b58e29b24cd957824e429@o4511197245997057.ingest.us.sentry.io/4511197249732609",

  sampleRate: 1.0,
  tracesSampleRate: 0.2,
});
