// The round microphone button, and the box beside it that shows what you said and what the app is doing.
import type { CSSProperties } from "react";
import { useVoice } from "./VoiceProvider.tsx";

// The styles live here so an app does not have to add any CSS.
const corner: CSSProperties = {
  position: "fixed", right: 20, bottom: 20, left: 20, zIndex: 10,
  display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 12,
  pointerEvents: "none",                  // the empty space must not block taps on the app
};
const box: CSSProperties = {
  maxWidth: 360, padding: "12px 16px", borderRadius: 12,
  color: "#17261e", background: "white", boxShadow: "0 4px 24px rgb(0 0 0 / 25%)",
};
const button: CSSProperties = {
  display: "grid", placeItems: "center", flexShrink: 0, width: 64, height: 64,
  border: "3px solid white", borderRadius: "50%", color: "white",
  boxShadow: "0 4px 24px rgb(0 0 0 / 25%)", cursor: "pointer", pointerEvents: "auto",
};

export default function VoiceButton() {
  const { on, words, doing, reply, press } = useVoice();         // take what we need from the shelf
  const waiting = on && !words && !reply;                        // the microphone is on, but no words yet

  return (
    <div data-voice-ui style={corner}>
      <div aria-live="polite">
        {(words || doing || reply || waiting) && (
          <div style={box}>
            {words && <div>You: {words}</div>}
            {doing && <div style={{ opacity: 0.7 }}>{doing}</div>}
            {reply && <div style={{ fontWeight: "bold" }}>{reply}</div>}
            {waiting && <div>Listening…</div>}
          </div>
        )}
      </div>
      <button
        type="button"
        aria-label={on ? "Stop listening" : "Start listening"}
        style={{ ...button, background: on ? "#b3261e" : "#17261e" }}      // red while the microphone is on
        onClick={press}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
        </svg>
      </button>
    </div>
  );
}
