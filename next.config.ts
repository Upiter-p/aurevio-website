import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Test deployments must never compete with the canonical production site in search.
  async headers() {
    return process.env.VERCEL_ENV === "preview" ? [{source:"/:path*",headers:[{key:"X-Robots-Tag",value:"noindex, nofollow"}]}] : [];
  },
};

export default nextConfig;
