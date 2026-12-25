import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: false,
  // Ship the seeded SQLite database with every serverless function so the
  // Prisma client can find it at runtime (src/lib/prisma.ts clones it to /tmp).
  outputFileTracingIncludes: {
    "/**": ["./prisma/development.db"],
  },
  allowedDevOrigins: ["127.0.0.1", "localhost", "0.0.0.0", "*.space-z.ai", "*.a.run.app", "*.z.ai"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
