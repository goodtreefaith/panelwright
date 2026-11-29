import type { NextConfig } from "next";

/**
 * The site builds two ways:
 *   npm run build        full Next app (Vercel, any Node host)
 *   npm run build:static static export into ./out (GitHub Pages)
 *
 * GitHub Pages serves the repo from a subpath, so STATIC_EXPORT=1 adds the
 * matching basePath. Local dev and Vercel builds are unaffected.
 */
const isStatic = process.env.STATIC_EXPORT === "1";
const repo = "panelwright";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: process.cwd(),

  ...(isStatic
    ? {
        output: "export" as const,
        trailingSlash: true,
        images: { unoptimized: true },
        basePath: `/${repo}`,
        assetPrefix: `/${repo}`,
      }
    : {}),
};

export default nextConfig;
