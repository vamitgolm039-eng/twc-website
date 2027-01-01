import type { NextConfig } from "next";

// Content Security Policy: the outside services pages may load from. Anything else (e.g. an injected script
// from another site) is blocked by the browser. When adding a new service (e.g. Paystack), add its address here.
const dev = process.env.NODE_ENV !== "production";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://vercel.live`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co https://i.ytimg.com https://vercel.com https://vercel.live",
  "media-src 'self' blob: https://*.supabase.co",
  "font-src 'self' data: https://vercel.live",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://vercel.live wss://ws-us3.pusher.com",
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://open.spotify.com https://www.google.com https://maps.google.com https://vercel.live",
  "object-src 'none'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [40, 75, 85, 90],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 2880, 3840], // 2880: full-screen photos on sharp phone screens
    // Images uploaded from the admin dashboard live in Supabase Storage; YouTube covers come from i.ytimg.com.
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
    ],
  },
  // Old addresses that moved, so shared links keep working.
  async redirects() {
    return [{ source: "/frame", destination: "/invite#frame", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: csp },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(), browsing-topics=(), usb=(), payment=(self)" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
