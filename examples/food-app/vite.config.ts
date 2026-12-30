import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { voiceServer } from "../../packages/voice-server/src/index.ts";

export default defineConfig({
  plugins: [react(), voiceServer({ envFolder: "../..", ask: ["Place order", "Cancel this order"] })],   // where .env is, and the buttons voice must ask about first
  base: "./",      // look for files next to index.html, so it also works inside a folder on GitHub
});
