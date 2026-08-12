import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relatív base, hogy a FiveM NUI html/apps/<app-id>/ mappából működjön.
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: { outDir: "dist", assetsDir: "assets" },
});
