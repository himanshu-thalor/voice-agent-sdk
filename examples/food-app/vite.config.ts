import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  base: "./",      // look for files next to index.html, so it also works inside a folder on GitHub
});
