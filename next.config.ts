import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    /**
     * Fase 1 usa fotografia de banco licenciada (ver ADR-012).
     * Na Fase 2 este host é substituído pelo bucket Cloudflare R2 (ADR-007).
     * Todo asset provisório está registrado em ASSETS.md.
     */
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
