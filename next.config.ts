import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // a self-contained server in .next/standalone, used by the Docker image (see deploy/)
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    return [
      {
        // HSTS is set by nginx (deploy/nginx)
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        /* files in public/ have no hash in their name, so a week — not a
           year — and the old copy is served while a newer one is fetched */
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
      },
    ];
  },
};

export default nextConfig;
