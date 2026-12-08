import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    // His Sheet edits show up within ~10 minutes, or at once via /api/refresh.
    listings: { stale: 300, revalidate: 600, expire: 60 * 60 * 24 * 7 },
  },
  images: {
    // Only these two sources may be resized: the sample photos and the Drive proxy.
    localPatterns: [
      { pathname: "/seed/**", search: "" },
      { pathname: "/api/img/**", search: "" },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 828, 1080, 1440, 1920],
    imageSizes: [96, 160, 256],
    qualities: [55, 70],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
};

export default nextConfig;
