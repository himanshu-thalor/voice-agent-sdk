// Works on what you asked for, until it is done or needs an answer from you. No React here.
// The LLM splits your sentence into small requests. For each one Xor picks what to do, and this file does it on the page.
import { fill, tap } from "./act.ts";
import { findWay, whereAmI, wordsToKnow, type AppMap } from "./appMap.ts";
import { askHelper } from "./askHelper.ts";
import { decide, listChoices, NONE, STOP, VERY_SURE, type Choice, type Request } from "./choices.ts";
import { readQuestion, readScreen } from "./readScreen.ts";

interface Question {
  text: string;
  choices: Choice[];
  needed?: number;      // how sure Xor must be about your answer
  onlyYes?: boolean;    // it is about a button that matters, so only a clear yes counts
}

export interface Progress {
  doing?: string;                               // what the app is doing now, for the box beside the button
  heard?: string;                               // your sentence, with misheard words repaired
  guesses?: { text: string; sure: number }[];   // what Xor thought, for the debug panel
}

const YES = "Yes, go ahead";                    // without the button's name, or a stray word from it would sound like a yes
const OTHER: Choice = { do: "none", name: "", text: "This is not an answer to the question. The user asks for something else, or it is not clear" };
const SEE = "The user only wants to open or see something";
const CHANGE = "The user wants to add, order, choose or change something";
const NO: Choice = { do: "stop", name: "no", text: "The user says no, or wants to wait" };

const isScreen = (choice: Choice) => choice.opens || (choice.do === "open" && !choice.thing);      // it only opens a screen
const titleOfScreen = () => document.querySelector<HTMLElement>("h1")?.innerText.trim() || document.title;
const wordsOnPage = () => (document.querySelector("main") ?? document.body).innerText.replace(/\s+/g, " ").slice(0, 150);
const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} or ${names.at(-1)}`);

export function createAgent(map: AppMap, show: (progress: Progress) => void) {
  let left: Request[] = [];                     // what is still to do, the first one is being done now
  let did: string[] = [];                       // what was done for your last sentence
  let gaveUp = false;                           // true when something for your last sentence could not be done
  let tried: string[] = [];                     // what was already chosen for this request, so it cannot go round in circles
  let waiting: Question | null = null;          // what we asked you
  let newest = 0;                               // goes up when you speak, so older work knows it must stop

  // You started talking or touched the screen: stop, but remember what was left.
  function pause() {
    newest++;
    show({ doing: "" });
  }

  // You tapped something yourself, so your finger decides. Forget our question and what was left, or it could be done twice.
  function touched(name: string) {
    pause();
    waiting = null;
    left = [];
    tried = [];
    did = [...did, `The user tapped "${name}" by hand.`].slice(-10);
  }

  // You finished a sentence. Gives back what to say, or nothing if you started talking again.
  // unsure: our own voice may be in it, so if it does not clearly answer our question, act as if nothing was said.
  async function hear(said: string, unsure = false): Promise<string> {
    const mine = ++newest;
    const old = () => mine !== newest;
    show({ doing: "Thinking…" });

    // First, was this the answer to a question?
    const question = questionOnPage() ?? waiting;
    waiting = null;
    if (question) {
      const state = `The app asked: "${question.text}" The user answered: "${said}"`;
      const decision = await askXor(state, [...question.choices, STOP, OTHER], question.needed);
      if (old()) return "";
      if ("act" in decision) {
        if (decision.act.do === "stop") return stop();
        if (decision.act.ask) return askFirst(decision.act);                 // you chose it, but it still needs a clear yes
        did.push(`The user answered: "${said}".`);
        await carryOut(decision.act);
        return work(said, old);                                              // go on with what was left
      }
      if (unsure) {
        waiting = question;
        show({ doing: "" });
        return "";
      }
      if (questionOnPage()) return ask(question);                            // the app cannot go on without an answer
    }

    // Then it is something new. The LLM also gets what was left, so "and a coffee too" adds to it.
    const names = wordsToKnow(map, readScreen().map((control) => control.name));
    const answer = await askHelper("split", { said, names, before: did.join(" "), left: left.map((request) => request.say).join("; ") });
    if (old()) return "";
    show({ heard: answer.heard });
    left = answer.requests.length > 0 ? answer.requests : [{ say: answer.heard }];
    did = [];
    tried = [];
    gaveUp = false;
    return work(answer.heard, old);
  }

  // Does the small requests one by one.
  async function work(said: string, old: () => boolean): Promise<string> {
    while (left.length > 0 && !old()) {
      const question = questionOnPage();
      if (question) return ask(question);                                    // the app asks something, and only you can answer

      const request = left[0];
      show({ doing: `${request.say}…` });
      const choices = listChoices(readScreen(), map, request).filter((choice) => !tried.includes(choice.text));
      let decision = await askXor(`Screen: ${titleOfScreen()}. The user said: "${request.say}"`, [...choices, STOP, NONE]);
      // "Add Samosa or Cart?" is a silly question when you want to add something. Opening a screen changes nothing, so take the likeliest.
      if ("ask" in decision && decision.ask.some(isScreen) && !decision.ask.every(isScreen) && await wantsChange()) decision = { act: decision.ask[0] };
      if (old()) return "";

      if ("ask" in decision) {
        if (decision.ask.length > 0) return askWhich(decision.ask);
        failed(`Nothing here fits "${request.say}", so it was not done.`);
        break;
      }
      if (decision.act.do === "stop") return stop();
      if (decision.act.ask) return askFirst(decision.act);
      await carryOut(decision.act);
    }
    return reply(said, old);
  }

  function stop() {
    left = [];
    return "Okay, I stopped.";
  }

  // ---- Doing one thing on the page. Each one ends with done(), with failed(), or with neither: then Xor looks again ----

  async function carryOut(choice: Choice) {
    const { control, name } = choice;
    tried.push(choice.text);
    if (choice.do === "open") return openScreen(choice);

    const same = readScreen().find((item) => item.element === control?.element && item.name === control.name);
    if (!same) return failed(`${name} is not on the screen any more.`);
    if (same.off) return failed(`${name} cannot be used now. The screen says: ${same.about}`);

    if (choice.do === "write") {
      const text = left[0].text || left[0].say;
      await fill(same.element, text);
      did.push(`Typed "${text}" in "${name}".`);
      return choice.looks ? undefined : done();                              // after a search, choose from what it found
    }
    if (choice.do === "set") {
      const option = [...(same.element as HTMLSelectElement).options].find((item) => item.text === choice.value);
      if (!option) return failed(`${name} cannot be set to ${choice.value} any more.`);
      await fill(same.element, option.value);
      did.push(`Changed ${name}.`);
      return done();
    }
    await tap(same.element);
    did.push(`Tapped "${name}".`);
    if (questionOnPage()) return;                                            // the app asks something first
    return choice.opens ? opened() : done();
  }

  // Follows the map to another screen, one button at a time. The real page is read again after every tap.
  async function openScreen({ screen = "", thing, name }: Choice) {
    const title = map.places.find((place) => place.id === screen)!.title;
    const used: string[] = [];
    const mine = newest;
    while (true) {
      const controls = readScreen();
      const ids = controls.map((control) => control.id);
      if (whereAmI(map, ids) === screen) break;

      const next = findWay(map, ids, screen)?.[0];
      const button = controls.find((control) => control.id === next?.id);
      if (!button || button.off || used.includes(button.id)) return failed(`I could not get to ${thing ? name : title}. The screen says: ${wordsOnPage()}`);
      if (mine !== newest) return;                                           // you spoke or touched the screen: do not go further
      used.push(button.id);
      await tap(button.element);
    }
    did.push(`Opened "${titleOfScreen()}".`);
    if (!thing) return opened();
  }

  // A screen was opened. That is all for "open my cart", but not for "add a chair to my cart": then Xor looks again, from here.
  async function opened() {
    const mine = newest;
    const more = await wantsChange();
    if (mine === newest && !more) done();
  }

  async function wantsChange() {
    const { sure } = await askHelper("decide", { state: `Screen: ${titleOfScreen()}. The user said: "${left[0]?.say}"`, choices: [SEE, CHANGE] });
    return sure[1] >= VERY_SURE;
  }

  function done() {
    left = left.slice(1);
    tried = [];
  }

  function failed(why: string) {
    did.push(why);
    gaveUp = true;
    left = [];                                                               // the rest may depend on it, so do not go on
  }

  // ---- Talking to you ----

  function questionOnPage(): Question | null {
    const open = readQuestion();
    return open && { text: open.text, choices: listChoices(open.buttons, { places: [], controls: [], names: [] }, { say: "" }), needed: VERY_SURE };
  }

  function ask(question: Question) {
    waiting = question;
    did.push(`The app asked: "${question.text}"`);
    return `${question.text} You can say: ${list(question.choices.map((choice) => choice.name))}.`;
  }

  // Xor could not decide, so you do. The numbers let you say "the second one".
  function askWhich(choices: Choice[]) {
    const words = choices.map((choice) => choice.name.split(" "));
    let same = 0;                                                            // "Add Idli", "Add Dosa" -> "Idli", "Dosa"
    while (words.length > 1 && words.every((name) => name.length > same + 1 && name[same] === words[0][same])) same++;
    const names = words.map((name) => name.slice(same).join(" "));
    const text = choices.length > 1 ? `Which one: ${list(names)}?` : `Did you mean ${names[0]}?`;
    did.push(`The app asked: "${text}"`);
    waiting = { text, choices: [...choices.map((choice, index) => ({ ...choice, text: `Choice ${index + 1}: ${choice.text}` })), NO], needed: 0.5 };
    return text;
  }

  // For a button that matters, like paying: only with a clear yes from you.
  function askFirst(choice: Choice) {
    const text = `Shall I tap "${choice.control?.name}"?`;
    waiting = { text, choices: [{ ...choice, ask: false, text: YES }, NO], needed: 0.85, onlyYes: true };
    return text;
  }

  async function reply(said: string, old: () => boolean) {
    if (old()) return "";
    // After a failure the title is left out. "Your cart is empty" is no reason, but the LLM would make it one.
    const facts = did.join(" ") + (gaveUp ? "" : ` The open screen is "${titleOfScreen()}".`);
    const answer = await askHelper("reply", { said, facts }).catch(() => ({ say: did.join(" ") }));
    return old() ? "" : answer.say;
  }

  async function askXor(state: string, choices: Choice[], needed?: number) {
    const { sure } = await askHelper("decide", { state, choices: choices.map((choice) => choice.text) }) as { sure: number[] };
    show({ guesses: choices.map((choice, index) => ({ text: choice.text, sure: sure[index] })).sort((a, b) => b.sure - a.sure).slice(0, 3) });
    return decide(choices, sure, needed);
  }

  const needsYes = () => Boolean(waiting?.onlyYes);

  return { hear, pause, touched, needsYes };
}
