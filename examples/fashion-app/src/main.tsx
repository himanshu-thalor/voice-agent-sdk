// Starts React and puts <App /> inside the "root" div in index.html.
import { createRoot } from "react-dom/client";
import { VoiceButton, VoiceProvider } from "@voice-native/react";
import App from "./App.tsx";
import "./style.css";
import appMap from "./voice.map.json";

createRoot(document.getElementById("root")!).render(
  <VoiceProvider appMap={appMap}>
    <App />
    <VoiceButton />
  </VoiceProvider>,
);
