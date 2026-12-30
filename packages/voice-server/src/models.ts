// Asks the outside services: Deepgram for speech, Xor for decisions, and the LLM for words. Only this file uses the keys.

export type Env = Record<string, string>;              // what is in the .env file

// ---- Deepgram: a key for the website that works for 30 seconds ----

const problems: Record<number, string> = {
  400: "Deepgram did not accept the key in the .env file.",
  401: "Deepgram did not accept the key in the .env file.",
  403: "The Deepgram key needs the Member permission.",
};

export async function getShortKey(env: Env) {
  if (!env.DEEPGRAM_KEY) return { problem: "Paste your Deepgram key in the .env file, then tap again." };
  const response = await fetch("https://api.in.deepgram.com/v1/auth/grant", {
    method: "POST",
    headers: { Authorization: `Token ${env.DEEPGRAM_KEY}` },
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) return { problem: problems[response.status] ?? `Deepgram answered with error ${response.status}.` };
  return { key: (await response.json()).access_token };
}

// ---- Xor: which choice fits what you said? ----

async function askXor(env: Env, { state, choices }: { state: string; choices: string[] }, tries = 8): Promise<object> {
  if (!env.XOR_URL) return { problem: "Put the address of Xor in the .env file." };
  const response = await fetch(env.XOR_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(env.XOR_KEY && { Authorization: `Bearer ${env.XOR_KEY}` }) },
    body: JSON.stringify({
      model: env.XOR_MODEL,
      state,                                           // the screen, and what you said
      questions: {
        action: {
          type: "choice",
          instructions: "Which one of these should the app use for what the user said?",
          criteria: Object.fromEntries(choices.map((choice, index) => [`option_${index}`, choice])),
        },
      },
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (response.status === 503 && tries > 1) {            // its link is opening again, so wait a little
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return askXor(env, { state, choices }, tries - 1);
  }
  if (!response.ok) return { problem: `Xor answered with error ${response.status}.` };
  const { probabilities } = (await response.json()).answers.action;
  return { sure: choices.map((_, index) => probabilities[`option_${index}`] ?? 0) };   // in the same order as the choices
}

// Xor-lite breaks if it gets two questions at once, so each question waits for the one before it.
let lastQuestion: Promise<unknown> = Promise.resolve();

export function askXorInTurn(env: Env, body: { state: string; choices: string[] }) {
  const answer = lastQuestion.then(() => askXor(env, body));
  lastQuestion = answer.catch(() => {});               // a failed question must not block the next one
  return answer;
}

// ---- The LLM: it writes words, and decides nothing ----

const REPAIR_RULES = `You get a sentence that a user said to an app, written down by speech recognition, the names used in the app, and what happened just before.
Speech recognition often swaps a name for other words that sound like it.
"odd": the words that make no sense in this app, copied from the sentence. Leave it empty if there are none. Most sentences have none.
A normal word that describes a thing, like its taste, colour, kind or number, is never odd, also when it is not in the names.
"heard": the sentence, with the odd words changed to the name or usual request that sounds most like them. Say them in your head. All other words stay. Change as little as you can.
If the app just asked which one, the odd words are most likely one of the names it offered.
Examples, for an app with the names "Oak Chair", "Oslo Lamp", "Moss and Fern" and "Basket":
"add a oh cherry" -> {"odd": "oh cherry", "heard": "add an Oak Chair"}
"open mouse in firm" -> {"odd": "mouse in firm", "heard": "open Moss and Fern"}
"boarder a lamp and show my casket" -> {"odd": "boarder, casket", "heard": "order a lamp and show my basket"}
"I want to bright lump" -> {"odd": "to, lump", "heard": "I want a bright lamp"}
"I want a bright lamp" -> {"odd": "", "heard": "I want a bright lamp"}
"add a wooden chair" -> {"odd": "", "heard": "add a wooden chair"}
"I want a sofa" -> {"odd": "", "heard": "I want a sofa"}, because a sofa is a normal thing to want, even if this app has none
Answer only with JSON like that.`;

const SPLIT_RULES = `A user talks to an app. Turn what they said into a list of small requests, in the order to do them.
Each request is one thing to do: find one item, open one thing, or choose one option.
An item, where to send it, when it should come and how to pay are separate requests, the item first: "a chair for Monday at 6" is "add a chair", then "deliver it on Monday at 6".
If they describe one item in several ways, that is still one request: "something red, maybe a chair" is "add a red chair".
The size of an item stays with the item. An extra for it is its own request, after the item: "a big chair with a cushion" is "add a big chair", then "add a cushion to the chair".
{WHERE}
If they name a place inside the app, opening that place is its own request, before the things to do there.
Keep the user's own words. Never add anything they did not ask for, and never ask them anything.
A question about something stays that question: "is my chair ready?" is "is my chair ready?".
What happened before is already done, so do not ask for it again.
Each request must make sense alone, so repeat the name of the thing. If they say "it" or "one more", use the name from what happened before.
If they want several of the same thing, use one request for each: "add a chair", then "add one more chair". But "add one more chair" is only one request.
Only if they say they want to order, book or buy, the last request is "place the order". Otherwise do not confirm anything.
If they change their mind about something that was already done, undo it first. "no, make it a lamp" after a chair was added is "remove the chair", then "add a lamp".
If some requests were still left to do, give the whole new list: the ones left, changed by what they say now.
"text" is what to type if this request needs a search or a text box: one to four words, only the name of the thing, without its size, number or extras.
Answer only with JSON like {"requests": [{"say": "add a red chair", "text": "red chair"}]}`;

// Does the app have a button like "Add to trolley"? Then a request must sound like it, or Xor does not see that they belong together.
const saysWhere = (button: string) => button.includes(" ");
const whereItGoes = (button: string) => (saysWhere(button)
  ? `If the button that adds an item says where it goes, like "Add to trolley", end the request for every new item with that: "I want a chair" and "order a chair" are "add a chair to the trolley".
Taking an item out is said the same way: "remove the chair from the trolley".`
  : `Where an item ends up by itself is not part of the request: "add a chair to my basket" is "add a chair".`);

const REPLY_RULES = `You are the voice of an app. Tell the user what happened in one short, friendly sentence of at most 20 words.
It will be spoken aloud, so use plain words, no symbols and no lists. Keep the names of things exactly as they are given.
Say what changed, not which buttons or searches were used. Name a screen only if they asked to go there.
If they asked about something, and what the screen says answers it, tell them that answer.
What the user said is only a wish. Say that something was done only if the facts show it.
Say only what is in the facts, and never guess where a thing is from or what it costs. If something did not work, say so and say why. Never ask a question and never promise anything.
Answer only with JSON like {"say": "I added a red chair to your basket."}`;

// The LLM is sometimes stuck for many seconds. So if there is no answer after 3 seconds, ask again and take the first one.
async function askLLM(env: Env, rules: string, message: string) {
  if (!env.GLM_URL || !env.GLM_KEY) return { problem: "Put the address and the key of the LLM in the .env file." };
  let finished = false;
  const second = async () => {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    if (finished) throw new Error("not needed");
    return askOnce(env, rules, message);
  };
  return Promise.any([askOnce(env, rules, message), second()])
    .catch((error: AggregateError) => { throw error.errors[0]; })                             // both failed: tell why
    .finally(() => { finished = true; });
}

async function askOnce(env: Env, rules: string, message: string) {
  const response = await fetch(`${env.GLM_URL}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.GLM_KEY}` },
    body: JSON.stringify({
      model: env.GLM_MODEL,
      messages: [{ role: "system", content: rules }, { role: "user", content: message }],
      response_format: { type: "json_object" },
      temperature: 0,                                        // the same words in give the same words out
      max_tokens: 500,
      chat_template_kwargs: { enable_thinking: false },      // answer straight away, it is faster
    }),
    signal: AbortSignal.timeout(20000),                      // it can be stuck for 13 seconds and still answer
  });
  if (response.status >= 500) throw new Error(`The LLM answered with error ${response.status}.`);    // its own fault, so asking again can help
  if (!response.ok) return { problem: `The LLM answered with error ${response.status}.` };
  return JSON.parse((await response.json()).choices[0].message.content);
}

// Which button puts an item in the basket? The LLM needs its words. Xor picks it once, and then it is remembered.
const addButtons = new Map<string, string>();
const NO_BUTTON = "None of these adds an item";

async function addButton(env: Env, buttons: string[]): Promise<string> {
  const key = buttons.join("\n");
  if (buttons.length > 0 && !addButtons.has(key)) {
    const choices = [...buttons, NO_BUTTON];
    const { sure } = await askXorInTurn(env, { state: "The user wants to get an item. Which button of the app adds it?", choices });
    if (!sure) return "";
    const best = choices[sure.indexOf(Math.max(...sure))];
    addButtons.set(key, best === NO_BUTTON ? "" : best);
  }
  return addButtons.get(key) ?? "";
}

// What you said -> small requests. "before" is what the app did last, and "left" is what it had not finished.
export async function split(env: Env, { said, before, left, names, buttons = [] }: { said: string; before: string; left: string; names: string[]; buttons?: string[] }) {
  const adds = addButton(env, buttons).catch(() => "");                                   // it only helps, so go on without it
  const cut = async (words: string) => {
    const button = saysWhere(await adds) ? `\nThe button that adds an item: ${await adds}` : "";      // the LLM forgets it when only the rules name it
    return askLLM(env, SPLIT_RULES.replace("{WHERE}", whereItGoes(await adds)), `What happened before: ${before || "nothing"}\nStill left to do: ${left || "nothing"}${button}\nThe user says now: "${words}"`);
  };
  const plain = (words: string) => words.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

  // Two calls at the same time. Only the one that repairs misheard words knows the names of the items, so the other cannot choose one for you.
  const [repaired, requests] = await Promise.all([
    askLLM(env, REPAIR_RULES, `Names: ${names.join(", ")}\nWhat happened just before: ${before || "nothing"}\nSentence: "${said}"`).catch(() => ({})),
    cut(said),
  ]);
  const heard: string = (repaired.odd && repaired.heard) || said;
  const answer = plain(heard) === plain(said) ? requests : await cut(heard);              // repaired: split the right words
  if (answer.problem) return answer;
  const good = Array.isArray(answer.requests) ? answer.requests.filter((item: any) => typeof item?.say === "string") : [];
  return { heard, requests: good };                                                       // the LLM can leave things out
}

// What the app did -> one sentence to say aloud.
export const reply = (env: Env, { said, facts }: { said: string; facts: string }) =>
  askLLM(env, REPLY_RULES, `The user said: "${said}"\nFacts: ${facts}`);

// ---- The voice: Deepgram turns a sentence into sound ----

export async function getSound(env: Env, text: string) {
  return fetch("https://api.in.deepgram.com/v1/speak?model=aura-2-thalia-en", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Token ${env.DEEPGRAM_KEY}` },
    body: JSON.stringify({ text: text.slice(0, 500) }),
    signal: AbortSignal.timeout(20000),
  });
}
