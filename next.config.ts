import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The current site's URLs end in a slash; keeping them avoids redirects when the domain moves.
  trailingSlash: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 80],
    remotePatterns: [{ protocol: "https", hostname: "impalarealestate.com", pathname: "/r2/**" }],
  },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  // English lives at the root, Arabic under /ar. Both are rendered from app/[locale].
  async redirects() {
    return [
      { source: "/en/:path*", destination: "/:path*", permanent: true },
      // Prime homes used to have their own address; each one is now a project page.
      { source: "/prime/:slug/", destination: "/projects/:slug/", permanent: true },
      { source: "/ar/prime/:slug/", destination: "/ar/projects/:slug/", permanent: true },
      { source: "/off-plan/dubai/", destination: "/off-plan/?emirate=Dubai", permanent: true },
      { source: "/off-plan/abu-dhabi/", destination: "/off-plan/?emirate=Abu%20Dhabi", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/en" }],
      afterFiles: [
        { source: "/:path((?!ar(?:/|$)|en(?:/|$)|api/|_next/|.*\\.[a-z0-9]+$).*)", destination: "/en/:path" },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;
