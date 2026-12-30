// Starts React and puts <App /> inside the "root" div in index.html.
import { createRoot } from "react-dom/client";
import { VoiceButton, VoiceProvider } from "@voice-native/react";   // our voice library
import App from "./App.tsx";
import { ShopProvider } from "./shop.tsx";
import "./style.css";
import appMap from "./voice.map.json";                              // the app map, made by the plugin in vite.config.ts

createRoot(document.getElementById("root")!).render(
  <VoiceProvider appMap={appMap}>
    <ShopProvider>
      <App />
    </ShopProvider>
    {/* Shown only with "npm run dev". The live website has no helper to keep the key secret. */}
    {import.meta.env.DEV && <VoiceButton />}
  </VoiceProvider>,
);
