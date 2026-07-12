import type { NextConfig } from "next";

// Baseline security headers applied to every response. Kept conservative so they
// don't fight Next/Appwrite; a strict CSP can be layered on later.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  // Pin the workspace root to this app; a stray parent lockfile otherwise makes
  // Turbopack infer the wrong root.
  turbopack: {
    root: import.meta.dirname,
  },
  images: {
    // Next 16: images.domains is deprecated; use remotePatterns.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
    ],
    // Next 16 defaults qualities to [75] only; allow a couple more for hero art.
    qualities: [60, 75, 90],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
