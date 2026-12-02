import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Test sur téléphone (même Wi‑Fi) : sans ça, Next bloque le JS client
   * et les taps semblent morts. IP = celle de ta machine dans l’URL phone.
   * Relance `npm run dev` après changement.
   */
  allowedDevOrigins: ["172.20.10.3", "172.24.208.1"],
  cacheComponents: true,
  partialPrefetching: true,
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
