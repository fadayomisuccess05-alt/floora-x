import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      // Apex domain -> www
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "floora-x.com",
          },
        ],
        destination: "https://www.floora-x.com/:path*",
        permanent: true,
      },
      // Vercel deployment domain -> www
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "floora-x.vercel.app",
          },
        ],
        destination: "https://www.floora-x.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
