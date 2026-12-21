import type { NextConfig } from "next";

// Static export for GitHub Pages. The site is served from https://<user>.github.io/<repo>, so every URL needs that
// prefix: set NEXT_PUBLIC_BASE_PATH="/MoukhlijMatExtractWebSite" (the workflow does), or "" for a custom domain.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true, // /en/about/index.html, which GitHub Pages serves at /en/about/
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
