// A small panel that shows what the voice part knows about the app. Only for us, not for users.
// To open it, add ?voice-debug to the end of the page address.
import { useEffect, useState, type CSSProperties } from "react";
import { findWay, whereAmI, type AppMap } from "./appMap.ts";
import { readScreen, type Control } from "./readScreen.ts";
import { useVoice } from "./VoiceProvider.tsx";

const panel: CSSProperties = {
  position: "fixed", left: 12, bottom: 12, zIndex: 9,
  width: 340, maxWidth: "70vw", maxHeight: "60vh", overflow: "auto", padding: "12px 16px", borderRadius: 12,
  font: "14px/1.5 system-ui, sans-serif", color: "white", background: "#17261e",
};

export default function DebugPanel({ map }: { map: AppMap }) {
  const { guesses = [] } = useVoice();
  const [controls, setControls] = useState<Control[]>([]);

  useEffect(() => {
    const look = () => setControls(readScreen());
    look();                                    // look now
    const timer = setInterval(look, 500);      // and again every half second
    return () => clearInterval(timer);         // stop looking when the panel closes
  }, []);

  const ids = controls.map((control) => control.id);
  const here = whereAmI(map, ids);
  const others = map.places.filter((place) => place.kind === "screen" && place.id !== here);
  const wayTo = (screen: string) => findWay(map, ids, screen)?.map((step) => `tap ${step.name}`).join(", then ");

  return (
    <div data-voice-ui style={panel} onPointerDown={(event) => event.stopPropagation()}>
      <strong>You are on: {here || "not sure"}</strong>
      {guesses.length > 0 && <p style={{ margin: "12px 0 0" }}><strong>From Xor: what you meant</strong></p>}
      {guesses.map((guess, index) => <div key={index}>{Math.round(guess.sure * 100)}% {guess.text}</div>)}
      <p style={{ margin: "12px 0 0" }}><strong>From the map: the other screens</strong></p>
      {others.map((place) => (
        <div key={place.id}>{place.id}: {wayTo(place.id) ?? "you have to choose the button"}</div>
      ))}
      <p style={{ margin: "12px 0 0" }}><strong>From the page: I can see {controls.length} things</strong></p>
      {controls.map((control, index) => (
        <div key={index}>
          {control.kind}: {control.name}
          {control.value && ` = ${control.value}`}
          {control.off && " (off)"}
        </div>
      ))}
    </div>
  );
}
