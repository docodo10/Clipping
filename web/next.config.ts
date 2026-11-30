import type { NextConfig } from "next";

/**
 * Site entièrement statique : `next build` écrit le site dans out/, prêt pour GitHub Pages ou n'importe quel hébergeur.
 * NEXT_PUBLIC_BASE_PATH sert quand le site vit dans un sous-dossier (ex. /Clipping/brickops).
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  agentRules: false,
};

export default nextConfig;
