import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {
    root: __dirname,
  },
  // Ensure runtime JSON data is bundled into serverless functions on Vercel.
  outputFileTracingIncludes: {
    "/*": ["./data/**/*"],
    "/api/*": ["./data/**/*"],
    "/api/**/*": ["./data/**/*"],
    "/catalogue/*": ["./data/**/*"],
    "/browse/*": ["./data/**/*"],
    "/admin/*": ["./data/**/*"],
    "/admin/**/*": ["./data/**/*"],
  },
};

export default nextConfig;
