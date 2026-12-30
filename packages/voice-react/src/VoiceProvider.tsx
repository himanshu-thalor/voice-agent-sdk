// The manager. It wraps the whole app and connects the parts: listen, work on it, speak.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createAgent, type Progress } from "./agent.ts";
import { wordsToHear, wordsToKnow, type AppMap } from "./appMap.ts";
import DebugPanel from "./DebugPanel.tsx";
import { listenWithDeepgram, type Listen } from "./listen.ts";
import { nameOfTapped, readScreen } from "./readScreen.ts";
import { speak, withoutEcho, type Speech } from "./speak.ts";

// What the voice button can see and use.
interface Voice {
  on: boolean;            // is the microphone on?
  words: string;          // what you said
  doing: string;          // what the app is doing for you now
  reply: string;          // what the app says back
  guesses: Progress["guesses"];   // what Xor thought, for the debug panel
  press: () => void;      // the button was tapped
}

// Context is a shared shelf: the provider puts things on it, any part inside can take them.
const VoiceContext = createContext<Voice | null>(null);

export function useVoice() {
  const voice = useContext(VoiceContext);
  if (!voice) throw new Error("Put <VoiceButton /> inside <VoiceProvider>.");
  return voice;
}

interface Props {
  appMap: AppMap;         // voice.map.json, made by the plugin
  children: ReactNode;    // the app that is wrapped
  listen?: Listen;        // another speech tool, if you do not want Deepgram
}

// Our own errors are written for you. Any other error is a fault in the code, so it goes to the console.
function inPlainWords(error: Error) {
  if (error.name === "Error") return error.message;
  console.error(error);
  return "Something went wrong. Please say it again.";
}

const debug = new URLSearchParams(location.search).has("voice-debug");      // ?voice-debug at the end of the page address

export default function VoiceProvider({ appMap, children, listen = listenWithDeepgram }: Props) {
  const [on, setOn] = useState(false);
  const [words, setWords] = useState("");
  const [doing, setDoing] = useState("");
  const [reply, setReply] = useState("");
  const [guesses, setGuesses] = useState<Progress["guesses"]>();
  const [agent] = useState(() => createAgent(appMap, (progress) => {
    if (progress.doing !== undefined) setDoing(progress.doing);
    if (progress.heard) setWords(progress.heard);
    if (progress.guesses) setGuesses(progress.guesses);
  }));

  const stopListening = useRef(() => {});                // the function that turns the microphone off
  const speech = useRef<Speech | null>(null);            // what the app said last, or is saying now
  const echo = useRef<string | null>(null);              // what the app was saying when you started this sentence

  // Stop talking and stop working, because you want something.
  function hush() {
    speech.current?.stop();
    agent.pause();
  }

  // You used the app by hand. Our own taps are not trusted events, so they do not count.
  function onClick(event: MouseEvent) {
    const name = nameOfTapped(event.target);
    if (event.isTrusted && name !== undefined) agent.touched(name);
  }

  useEffect(() => {
    window.addEventListener("pointerdown", hush);        // you touched the screen, maybe only to scroll
    window.addEventListener("click", onClick, true);     // true: before the app changes the button
    return () => {
      window.removeEventListener("pointerdown", hush);
      window.removeEventListener("click", onClick, true);
      stopListening.current();                           // the app closed: turn everything off
      hush();
    };
  }, []);

  function onWords(heard: string, saidAt: number) {
    echo.current ??= speech.current?.wasTalking(saidAt) ? speech.current.text : "";      // the first word of a new sentence
    if (echo.current && agent.needsYes()) return;        // our own voice must not answer this one: wait for the whole sentence
    const text = withoutEcho(heard, echo.current);
    if (!text) return;                                   // the microphone only heard the app itself
    hush();
    setWords(text);
    setReply("");
  }

  async function onSentence(heard: string) {
    const ours = echo.current ?? "";
    const unsure = ours !== "" && agent.needsYes();
    const text = withoutEcho(heard, ours, unsure);
    echo.current = null;
    if (!text) return;
    const answer = await agent.hear(text, unsure).catch(inPlainWords);
    if (!answer) return;                                 // you said something else, so this is old
    setDoing("");
    setReply(answer);

    speech.current?.stop();
    speech.current = speak(answer);
  }

  // One tap turns it on. It stays on until the next tap.
  function press() {
    if (on) return stopListening.current();
    setOn(true);
    setWords("");
    setReply("");
    const names = wordsToHear(wordsToKnow(appMap, readScreen().map((control) => control.name)));
    stopListening.current = listen({ onWords, onSentence, onProblem: setReply, onEnd: () => setOn(false) }, names);
  }

  return (
    <VoiceContext value={{ on, words, doing, reply, guesses, press }}>
      {children}
      {debug && <DebugPanel map={appMap} />}
    </VoiceContext>
  );
}
