import type { NextConfig } from "next";
const config: NextConfig = {
  // STATIC_EXPORT=1 writes a plain static site to ./out for any static host.
  output: process.env.STATIC_EXPORT ? "export" : undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};
export default config;
