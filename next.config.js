const { withSentryConfig } = require("@sentry/nextjs");

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["mammoth", "pdf-parse", "pdfkit"],
  },
  async rewrites() {
    // Legacy crawlers and some browsers fetch /favicon.ico directly. Serve the
    // PNG from app/icon.tsx there so the request doesn't 404.
    return [{ source: "/favicon.ico", destination: "/icon" }];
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
