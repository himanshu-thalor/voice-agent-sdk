import react from "@vitejs/plugin-react";
import { voiceServer } from "@voice-native/server";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), voiceServer({ envFolder: "../..", ask: ["Place order"] })],   // the button voice must ask about first
  server: { port: 5174 },                                                          // the food app uses 5173
});
