import type { NextConfig } from "next";

/**
 * Static export so the site can be hosted anywhere (GitHub Pages, Vercel, any static host).
 *
 * NEXT_PUBLIC_BASE_PATH: set to "/<repo>" when served from https://<user>.github.io/<repo>/.
 * Leave empty when served from a custom domain or from Vercel.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default nextConfig;
