// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  nitro: {
    // NITRO_PRESET=node-server for Homedroid local SSR; defaults to cloudflare-pages for production.
    preset: process.env.NITRO_PRESET || "cloudflare-pages",
    routeRules: {
      "/assets/**": {
        headers: {
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      },
      "/fonts/**": {
        headers: {
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      },
      "/images/**": {
        headers: {
          "Cache-Control": "public, max-age=604800, stale-while-revalidate=86400",
        },
      },
      "/lottie/**": {
        headers: {
          "Cache-Control": "public, max-age=604800, stale-while-revalidate=86400",
        },
      },
      "/favicon.svg": {
        headers: {
          "Cache-Control": "public, max-age=604800",
        },
      },
    },
  },
  vite: {
    server: { allowedHosts: [".trycloudflare.com"] },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
