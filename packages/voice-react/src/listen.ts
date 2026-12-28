// Turns speech into text with Deepgram. No React here.
// Your voice goes from the microphone straight to Deepgram, and the words come back while you speak.

// What the listener tells us while it works.
export interface ListenEvents {
  onWords: (words: string) => void;       // called again and again as you speak
  onProblem: (message: string) => void;   // something went wrong
  onEnd: () => void;                      // it stopped listening
}

// Any listener must look like this: start it, and get back a function that stops it.
export type Listen = (events: ListenEvents) => () => void;

// api.in is Deepgram's server in India. It answers faster from here than the main one, api.deepgram.com.
const DEEPGRAM = "wss://api.in.deepgram.com/v2/listen?" + new URLSearchParams({
  model: "flux-general-en",               // Deepgram's model for live talking, in English with any accent
  eot_timeout_ms: "2000",                 // quiet for 2 seconds: your next words start a new sentence
  eot_threshold: "1",                     // never end a sentence sooner than that
});

// The browser's error names, in words a person can use.
const problems: Record<string, string> = {
  NotAllowedError: "Allow the microphone in your browser, then tap again.",
  NotFoundError: "No microphone found. Connect one, then tap again.",
};

// Asks our helper for a key that works for 30 seconds. The real key never reaches the browser.
async function getShortKey() {
  const response = await fetch("/voice-api/speech-key", { method: "POST" });
  const answer = await response.json().catch(() => ({ problem: "The voice helper is not running." }));
  if (answer.problem) throw new Error(answer.problem);
  return answer.key as string;
}

export const listenWithDeepgram: Listen = (events) => {
  let microphone: MediaStream | undefined;
  let line: WebSocket | undefined;                   // the open line to Deepgram, like a phone call
  let stopped = false;                               // true once you tap to stop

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
    recorder.ondataavailable = (event) => send(event.data);
    recorder.onstop = () => send('{"type":"CloseStream"}');                    // "that was all, send the last words"
    recorder.start(80);                                                        // a piece of sound every 80 ms

    line = new WebSocket(DEEPGRAM, ["bearer", await getShortKey()]);
    line.onopen = () => waiting.forEach(send);
    line.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.transcript) events.onWords(message.transcript);              // the sentence so far
    };
    line.onclose = () => finish("Deepgram stopped listening. Tap to try again.");
  }

  function finish(problem = "") {
    turnOffMicrophone();
    if (problem && !stopped) events.onProblem(problem);
    events.onEnd();
  }

  start().catch((error) => finish(problems[error.name] ?? error.message));

  return () => {
    stopped = true;
    turnOffMicrophone();                             // this also stops the recorder, which ends the call
  };
};
