import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The floating dev badge covered the sidebar footer during development.
  devIndicators: false,
  // Some browsers request /favicon.ico on their own; serve our SVG icon instead of a 404.
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/icon.svg" }];
  },
};

export default nextConfig;
