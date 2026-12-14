import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          "query-vendor": ["@tanstack/react-query", "@tanstack/react-virtual"],
          "validation-vendor": ["zod"],
        },
      },
    },
  },
  test: { exclude: ["e2e/**", "node_modules/**", "dist/**"] },
});
