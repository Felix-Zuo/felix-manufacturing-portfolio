import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: { root: process.cwd() },
  allowedDevOrigins: ["127.0.0.1"],
  async headers() {
    return [
      {
        source: "/portfolio/folio/:path*",
        headers: [{key:"Cache-Control",value:"public, max-age=86400, stale-while-revalidate=604800"}],
      },
      {
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
        source: "/media/:path*",
      },
      {
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
        source: "/evidence/:path*",
      },
    ];
  },
};

export default nextConfig;
