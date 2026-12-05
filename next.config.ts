import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: {
      bodySizeLimit: "4.5mb",
      allowedOrigins: [
        "localhost:3000",
        "localhost:3001",
        "potential-tribble-7vgr5xqvjvq4fxjjq-3000.app.github.dev",
      ],
    },
  },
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
