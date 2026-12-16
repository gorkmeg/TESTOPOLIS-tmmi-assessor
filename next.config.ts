import type { NextConfig } from "next";

/**
 * TESTOPOLIS is shipped as a fully static site (`next build` -> `out/`), so the
 * learner opens it from a link with nothing to install (SENG 440 technical condition).
 * Set NEXT_PUBLIC_BASE_PATH (e.g. "/repo-name") when hosting under a sub-path such as GitHub Pages.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: basePath || undefined,
  images: { unoptimized: true },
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
