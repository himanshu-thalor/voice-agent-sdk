// Starts React and puts <App /> inside the "root" div in index.html.
import { createRoot } from "react-dom/client";
import { VoiceButton, VoiceProvider } from "@voice-native/react";   // our voice library
import App from "./App.tsx";
import "./style.css";

createRoot(document.getElementById("root")!).render(
  <VoiceProvider>
    <App />
    {/* Shown only with "npm run dev". The live website has no helper to keep the key secret. */}
    {import.meta.env.DEV && <VoiceButton />}
  </VoiceProvider>,
);
