/** @type {import('next').NextConfig} */
const nextConfig = {
  // Needed for pdf-parse in API routes
  serverExternalPackages: ["pdf-parse"],
  experimental: {
    serverComponentsExternalPackages: ["mongoose", "pdf-parse"],
  },
};

module.exports = nextConfig;
