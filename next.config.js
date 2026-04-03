/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["mammoth", "pdf-parse", "pdfkit"],
  },
};

module.exports = nextConfig;
