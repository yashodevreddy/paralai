const { withSentryConfig } = require("@sentry/nextjs");

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["mammoth", "pdf-parse", "pdfkit"],
  },
};

module.exports = withSentryConfig(nextConfig, {
  // Suppresses source map upload logs during build
  silent: true,

  // Upload source maps so Sentry can de-minify stack traces
  org: "paralai-in",
  project: "javascript-nextjs",

  // Only upload source maps when SENTRY_AUTH_TOKEN is set (i.e. in CI/prod, not local dev)
  ...(process.env.SENTRY_AUTH_TOKEN ? {} : { sourcemaps: { disable: true } }),
});
