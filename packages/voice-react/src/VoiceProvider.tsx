// The manager. It wraps the whole app, starts and stops the listening, and remembers what you said.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { listenWithDeepgram, type Listen } from "./listen.ts";

export type Phase = "idle" | "listening";

// What the voice button can see and use.
interface Voice {
  phase: Phase;           // what the voice part is doing now
  words: string;          // what you said
  problem: string;        // what went wrong, if anything did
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
  children: ReactNode;    // the app that is wrapped
  listen?: Listen;        // another speech tool, if you do not want Deepgram
}

export default function VoiceProvider({ children, listen = listenWithDeepgram }: Props) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [words, setWords] = useState("");
  const [problem, setProblem] = useState("");
  const stopNow = useRef(() => {});              // the function that stops the listening

  useEffect(() => () => stopNow.current(), []);  // the app closed: turn the microphone off

  function startListening() {
    setWords("");                                // clear the last sentence
    setProblem("");
    setPhase("listening");
    stopNow.current = listen({
      onWords: (text) => setWords(text),         // new words arrived: show them
      onProblem: (message) => setProblem(message),
      onEnd: () => setPhase("idle"),             // finished: wait for the next tap
    });
  }

  function press() {
    if (phase === "listening") stopNow.current();   // you are done talking
    else startListening();
  }

  return (
    <VoiceContext value={{ phase, words, problem, press }}>
      {children}
    </VoiceContext>
  );
}
