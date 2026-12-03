import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  // GitHub Pages serves a project page under /<repo>/, not the domain root. `base` rewrites the
  // emitted asset URLs; local dev and the express server keep the plain "/" root.
  base: process.env.PAGES_BASE_PATH !== undefined
    ? `/${process.env.PAGES_BASE_PATH.replace(/^\/+|\/+$/g, "")}/`.replace(/\/+/g, "/")
    : "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    strictPort: false, // Will find next available port if 3000 is busy
    host: true,
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
