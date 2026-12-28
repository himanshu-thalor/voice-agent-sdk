// Says a sentence aloud. No React here.
// The page plays the sound itself, so Chrome can take it out of what the microphone hears.

export interface Speech {
  text: string;
  stop: () => void;
  wasTalking: (at: number) => boolean;     // could the microphone hear it at this moment?
}

export function speak(text: string): Speech {
  let from = Infinity, to = Infinity;           // when the sound started and ended
  const audio = new Audio(`/voice-api/sound?text=${encodeURIComponent(text)}`);      // our helper asks Deepgram for the sound
  audio.onplaying = () => { from = Math.min(from, performance.now()); };
  audio.onended = audio.onpause = audio.onerror = () => { to = Math.min(to, performance.now()); };
  audio.play().catch(() => {});                 // no sound? The words are still on the screen
  return { text, stop: () => audio.pause(), wasTalking: (at) => at > from - 300 && at < to + 500 };      // a little wider, sound takes time
}

const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").split(/\s+/);

// The microphone may still hear some of our own voice. This takes it out: it compares the words from the start,
// and stops at the first word we did not say about then. "did you mean the red the second one" -> "the second one"
// everywhere: take out all words we said, wherever they are. For a question where only a clear yes counts.
export function withoutEcho(heard: string, spoken: string, everywhere = false): string {
  const ours = plain(spoken);
  const words = heard.split(/\s+/);
  if (everywhere) return words.filter((word) => !ours.includes(plain(word)[0])).join(" ");

  let same = 0;
  while (same < words.length && ours.slice(Math.max(0, same - 2), same + 3).includes(plain(words[same])[0])) same++;
  // Only a few words, and not from our first word on? Then you gave one of the names we offered, like "Blue Shirt".
  if (same < 5 && plain(words[0])[0] !== ours[0]) same = 0;
  return words.slice(same).join(" ");
}
