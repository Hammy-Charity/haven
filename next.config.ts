import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components is off: member and admin pages read the sign-in cookie on
  // every request, and the public pages are small enough to render quickly.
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
