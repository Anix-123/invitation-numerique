import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.GITHUB_PAGES === "1" ? "export" : undefined,
  basePath: process.env.GITHUB_PAGES === "1" ? "/invitation-numerique" : "",
  assetPrefix: process.env.GITHUB_PAGES === "1" ? "/invitation-numerique/" : "",
  images: { unoptimized: true },
};

export default nextConfig;
