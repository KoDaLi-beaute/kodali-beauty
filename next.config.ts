import type { NextConfig } from "next";
const adminCacheHeaders = [
  { key: "Cache-Control", value: "private, no-store, max-age=0, must-revalidate" },
  { key: "Pragma", value: "no-cache" },
  { key: "Expires", value: "0" }
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/admin", headers: adminCacheHeaders },
      { source: "/admin/:path*", headers: adminCacheHeaders }
    ];
  }
};
export default nextConfig;
