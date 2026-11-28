import type { NextConfig } from "next";

// The FastAPI backend (see /backend). The browser only ever talks to this
// Next.js origin: /api/* and /uploads/* are proxied through, so there's no
// CORS to manage and the backend can stay on a private address.
const BACKEND_URL = (
  process.env.BACKEND_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` },
      {
        source: "/uploads/:path*",
        destination: `${BACKEND_URL}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
