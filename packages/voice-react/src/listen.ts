// Turns speech into text with Deepgram. No React here.
// Your voice goes from the microphone straight to Deepgram, and the words come back while you speak.

import { askHelper } from "./askHelper.ts";

// What the listener tells us while it works.
export interface ListenEvents {
  onWords: (words: string, saidAt: number) => void;   // called again and again as you speak. saidAt: when you said the first word
  onSentence: (sentence: string) => void; // you finished a sentence
  onProblem: (message: string) => void;   // something went wrong
  onEnd: () => void;                      // it stopped listening
}

// Any listener must look like this: start it, and get back a function that stops it.
// names are words from the app that it should expect to hear, like the names of products.
export type Listen = (events: ListenEvents, names: string[]) => () => void;

// api.in is Deepgram's server in India. It answers faster from here than the main one, api.deepgram.com.
const DEEPGRAM = "wss://api.in.deepgram.com/v1/listen?" + new URLSearchParams({
  model: "nova-3",
  language: "en-IN",                      // English as it is spoken in India
  smart_format: "true",                   // "first fifty" becomes "FIRST50"
  interim_results: "true",                // send words while you are still speaking
  utterance_end_ms: "2000",               // quiet for 2 seconds: the sentence is finished
});

// The browser's error names, in words a person can use.
const problems: Record<string, string> = {
  NotAllowedError: "Allow the microphone in your browser, then tap again.",
  NotFoundError: "No microphone found. Connect one, then tap again.",
};

export const listenWithDeepgram: Listen = (events, names) => {
  let microphone: MediaStream | undefined;
  let line: WebSocket | undefined;                   // the open line to Deepgram, like a phone call
  let stopped = false;                               // true once you tap to stop
  let sure: string[] = [];                           // pieces of your sentence that will not change any more
  let guess = "";                                    // the newest piece, which can still change
  let began = 0;                                     // when the recording started
  let saidAt: number | undefined;                    // when you said the first word of this sentence

  // Sends sound to Deepgram. If the line is not open yet, the sound waits, so your first words are not lost.
  const waiting: (Blob | string)[] = [];
  function send(piece: Blob | string) {
    if (line?.readyState === WebSocket.OPEN) line.send(piece);
    else waiting.push(piece);
  }

  function turnOffMicrophone() {
    microphone?.getTracks().forEach((track) => track.stop());
  }

  async function start() {
    microphone = await navigator.mediaDevices.getUserMedia({ audio: true });   // asks you the first time
    if (stopped) return finish();

    const recorder = new MediaRecorder(microphone, { mimeType: "audio/webm;codecs=opus" });
    recorder.onstart = () => { began = performance.now(); };
    recorder.ondataavailable = (event) => send(event.data);
    recorder.onstop = () => send('{"type":"CloseStream"}');                    // "that was all, send the last words"
    recorder.start(80);                                                        // a piece of sound every 80 ms

    const { key } = await askHelper("speech-key");                             // it works for 30 seconds. The real key stays with the helper
    line = new WebSocket(DEEPGRAM + names.map((name) => `&keyterm=${encodeURIComponent(name)}`).join(""), ["bearer", key]);
    line.onopen = () => waiting.forEach(send);
    line.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === "UtteranceEnd") endSentence();                      // you were quiet for 2 seconds
      if (message.type !== "Results") return;
      const { transcript, words } = message.channel.alternatives[0];
      guess = transcript;
      if (guess) {
        saidAt ??= began + words[0].start * 1000;                              // Deepgram counts in seconds from the start
        events.onWords([...sure, guess].join(" "), saidAt);                    // the sentence so far
      }
      if (message.is_final && guess) sure.push(guess);
      if (message.is_final) guess = "";
    };
    line.onclose = () => finish("Deepgram stopped listening. Tap to try again.");
  }

  function endSentence() {
    const sentence = [...sure, guess].filter(Boolean).join(" ");
    sure = [];
    guess = "";
    saidAt = undefined;
    if (sentence) events.onSentence(sentence);
  }

  function finish(problem = "") {
    turnOffMicrophone();
    if (stopped) endSentence();                      // you tapped to stop, so that was the whole sentence
    else if (problem) events.onProblem(problem);     // the line dropped: do not use half a sentence
    events.onEnd();
  }

  start().catch((error) => finish(problems[error.name] ?? error.message));

  return () => {
    stopped = true;
    turnOffMicrophone();                             // this also stops the recorder, which ends the call
  };
};
