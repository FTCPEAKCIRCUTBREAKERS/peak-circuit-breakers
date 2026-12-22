import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Set VITE_BASE=/repo-name/ when hosting under a subpath (for example GitHub Pages).
const base = process.env.VITE_BASE || "/";

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 3000,
    proxy: {
      "/api": "http://127.0.0.1:8787",
      "/uploads": "http://127.0.0.1:8787",
    },
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
  },
});
