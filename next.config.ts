import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The markdown documents are read at build time; make sure they ship with the server output too.
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
  poweredByHeader: false,
};

export default nextConfig;
