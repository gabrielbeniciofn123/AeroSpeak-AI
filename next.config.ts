import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false,
  poweredByHeader: false,
  webpack(config) {
    // Keep Windows builds usable on disks with little free space.
    if (process.platform === "win32") config.cache = { type: "memory" };
    return config;
  },
};

export default nextConfig;
