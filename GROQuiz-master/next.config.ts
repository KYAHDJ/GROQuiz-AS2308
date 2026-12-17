import type { NextConfig } from "next";

// For GitHub Pages the site lives at /<repo-name>, so the deploy workflow
// sets BASE_PATH. Locally (npm run dev) it stays empty.
const basePath = process.env.BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
