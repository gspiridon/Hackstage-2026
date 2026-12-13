import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a phone on the same Wi-Fi open the dev server at http://<laptop-ip>:3000.
  // *.trycloudflare.com: the https tunnel TikTok's login redirects to (TikTok doesn't accept localhost).
  // Official artist photos come from globalrecords.com at full size (1-3 MB each): Next resizes them
  // for the card they fill, so the home page loads ~1-2 MB instead of ~25 MB. Only that host and path.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "globalrecords.com", pathname: "/wp-content/uploads/**" }],
    qualities: [75],
  },
  allowedDevOrigins: ["10.*.*.*", "192.168.*.*", "172.*.*.*", "*.trycloudflare.com"],
  // With BACKEND_URL set, /backend/* is proxied to FastAPI by the Next server, so a phone
  // only needs to reach port 3000 (use NEXT_PUBLIC_API_URL=/backend). No effect otherwise.
  async rewrites() {
    const backend = process.env.BACKEND_URL?.replace(/\/$/, "");
    return backend ? [{ source: "/backend/:path*", destination: `${backend}/:path*` }] : [];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
