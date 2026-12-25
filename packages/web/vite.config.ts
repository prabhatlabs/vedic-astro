import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { LOCAL_BACKEND } from "./src/backend.ts";

function apiProxy() {
  const target = process.env.WEB_PROXY_TARGET || LOCAL_BACKEND;
  return {
    "/v1": { target, changeOrigin: true },
    "/health": { target, changeOrigin: true },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: apiProxy(),
  },
  preview: {
    proxy: apiProxy(),
  },
});
