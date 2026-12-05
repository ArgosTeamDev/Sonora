import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "node:path";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/icon-192.png", "icons/icon-512.png"],
      manifest: {
        id: "/",
        name: "Sonora",
        short_name: "Sonora",
        description: "Califica y reseña la música que escuchas día a día.",
        lang: "es",
        dir: "ltr",
        theme_color: "#0f131c",
        background_color: "#0f131c",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        categories: ["music", "social", "entertainment"],
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          {
            src: "icons/maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // Hash routing means one HTML shell handles every route, so a full
        // precache is enough — no server-side rewrite rules needed offline.
        globPatterns: ["**/*.{js,css,html,png,svg,jpg,webmanifest}"],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // Lecturas de la API (todas van por GET /api/gateway?action=...).
            // NetworkFirst: con conexión siempre llegan datos frescos; sin ella
            // se muestra lo último que se vio en vez de una pantalla de error.
            urlPattern: ({ url, request }) =>
              request.method === "GET" && url.pathname.endsWith("/api/gateway"),
            handler: "NetworkFirst",
            options: {
              cacheName: "sonora-api",
              networkTimeoutSeconds: 8,
              expiration: { maxEntries: 150, maxAgeSeconds: 7 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // Portadas de Deezer / iTunes / Cover Art Archive: no cambian nunca,
            // así que se sirven desde caché y no se vuelven a descargar.
            urlPattern: ({ request, sameOrigin }) =>
              !sameOrigin && request.destination === "image",
            handler: "CacheFirst",
            options: {
              cacheName: "sonora-covers",
              expiration: {
                maxEntries: 300,
                maxAgeSeconds: 30 * 24 * 60 * 60,
                purgeOnQuotaError: true,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@project/shared": path.resolve(__dirname, "../../packages/shared/src"),
    },
  },
  server: {
    proxy: {
      "/api": "http://localhost:4000",
    },
  },
});
