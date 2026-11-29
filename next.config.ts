import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: process.cwd(),

  // /api/source/[slug] reads .tsx files from disk at request time. Next's tracer
  // can't see a dynamic readFile path, so include the library explicitly —
  // otherwise the route 404s once deployed.
  outputFileTracingIncludes: {
    "/api/source/[slug]": ["./components/library/**/*.tsx"],
  },
};

export default nextConfig;
