import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["*.freebuff.site", "*.agent37.app"],
  /* config options here */
  basePath: process.env.GITHUB_PAGES ? "/invitation-numerique" : "",
  output: process.env.GITHUB_PAGES ? "export" : undefined,
  cacheComponents: process.env.GITHUB_PAGES ? false : true,
  partialPrefetching: process.env.GITHUB_PAGES ? false : true,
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
