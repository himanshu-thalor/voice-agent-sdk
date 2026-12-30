// Works on what you asked for, until it is done or needs an answer from you. No React here.
// The LLM splits your sentence into small requests. For each one Xor picks what to do, and this file does it on the page.
import { fill, tap } from "./act.ts";
import { buttonsOf, findWay, whereAmI, wordsToKnow, type AppMap } from "./appMap.ts";
import { askHelper } from "./askHelper.ts";
import { alike, bestFew, decide, ENOUGH, isAboutScreen, listChoices, MOST, NONE, STOP, VERY_SURE, type Choice, type Decision, type Request } from "./choices.ts";
import { readQuestion, readScreen } from "./readScreen.ts";

interface Question {
  text: string;
  choices: Choice[];
  needed?: number;      // how sure Xor must be about your answer
  onlyYes?: boolean;    // it is about a button that matters, so only a clear yes counts
  warning?: boolean;    // the app warns you about something, so nobody else may answer
}

export interface Progress {
  doing?: string;                               // what the app is doing now, for the box beside the button
  heard?: string;                               // your sentence, with misheard words repaired
  guesses?: { text: string; sure: number }[];   // what Xor thought, for the debug panel
}

const YES = "Yes, go ahead";                    // without the button's name, or a stray word from it would sound like a yes
const OTHER: Choice = { do: "none", name: "", text: "This is not an answer to the question. The user asks for something else, or it is not clear" };
const SEE = "The user only wants to open or see something";
const CHANGE = "The user wants to add, remove, order, choose or change something";
const ITEM = "The user names an item to add, buy or save";
const OPTION = "The user chooses an option, like how to pay, where to deliver or what to show";
const THIS = "The app shows what the user wants";
const ANOTHER = "The app shows something else";
const WHICH: Choice = { do: "none", name: "", text: "The user did not say which one" };
const UNSAID: Choice = { do: "none", name: "", text: "The user did not say that yet" };
const NO: Choice = { do: "stop", name: "no", text: "The user says no, or wants to wait" };

const isScreen = (choice: Choice) => choice.opens || (choice.do === "open" && !choice.thing);      // it only opens a screen
const titleOfScreen = () => document.querySelector<HTMLElement>("h1")?.innerText.trim() || document.title;
const wordsOnPage = () => (document.querySelector("main") ?? document.body).innerText.replace(/\s+/g, " ").slice(0, 150);
const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} or ${names.at(-1)}`);

// Without the words they all start with: "Add Idli", "Add Dosa" -> "Idli", "Dosa"
function shortNames(choices: Choice[]): string[] {
  const words = choices.map((choice) => choice.name.split(" "));
  let same = 0;
  while (words.length > 1 && words.every((name) => name.length > same + 1 && name[same] === words[0][same])) same++;
  return words.map((name) => name.slice(same).join(" "));
}

export function createAgent(map: AppMap, show: (progress: Progress) => void) {
  let left: Request[] = [];                     // what is still to do, the first one is being done now
  let did: string[] = [];                       // what was done for your last sentence
  let looking = false;                          // true when you only wanted to open or see something, so the answer can be on the page
  let gaveUp = false;                           // true when something for your last sentence could not be done
  let tried: string[] = [];                     // what was already chosen for this request, so it cannot go round in circles
  let picked: Choice[] = [];                    // the options chosen for this request, like "Size: M". A button may still be needed after them
  let lookFurther = false;                      // true when nothing fitted, so the things on other screens are listed too
  let wanted: Record<string, boolean> = {};     // is this product page about what you want now? By the title of the page
  let waiting: Question | null = null;          // what we asked you
  let tapping: Promise<unknown> = Promise.resolve();      // the tap that is happening now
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
    forget();
    did = [...did, `The user tapped "${name}" by hand.`].slice(-10);
  }

  // You finished a sentence. Gives back what to say, or nothing if you started talking again.
  // unsure: our own voice may be in it, so if it does not clearly answer our question, act as if nothing was said.
  async function hear(said: string, unsure = false): Promise<string> {
    const mine = ++newest;
    const old = () => mine !== newest;
    show({ doing: "Thinking…" });
    await tapping;                                                           // it was already tapped, so first write down that it is done
    if (old()) return "";

    // First, was this the answer to a question?
    const question = questionOnPage() ?? waiting;
    if (question) {
      const state = `The app asked: "${question.text}" The user answered: "${said}"`;
      const decision = await askXor(state, [...question.choices, STOP, OTHER], question.needed);
      if (old()) return "";                                                  // the question stays open
      waiting = null;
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
    const before = left;
    left = [...before, { say: said }];                                       // if you speak again before the LLM is done, this is not lost
    const answer = await askHelper("split", { said, names, buttons: buttonsOf(map), before: did.join(" "), left: before.map((request) => request.say).join("; ") })
      .catch((error) => { if (!old()) left = before; throw error; });        // you will say it again, so do not keep it twice
    if (old()) return "";
    show({ heard: answer.heard });
    left = answer.requests.length > 0 ? answer.requests : [{ say: answer.heard }];
    did = [];
    forget();
    gaveUp = false;
    return work(answer.heard, old);
  }

  // Does the small requests one by one.
  async function work(said: string, old: () => boolean): Promise<string> {
    while (left.length > 0 && !old()) {
      const question = questionOnPage();
      if (question) {                                                        // the app asks something
        const answer = await alreadySaid(question);
        if (old()) return "";
        if (!answer) return ask(question);
        await carryOut(answer);
        continue;
      }

      const request = left[0];
      show({ doing: `${request.say}…` });
      const title = titleOfScreen();
      const choices = listChoices(readScreen(), map, request, lookFurther, tried).filter((choice) => !(wanted[title] === false && isAboutScreen(choice, map)));
      const state = `Screen: ${title}. The user said: "${request.say}"`;
      const useful = choices.filter(stillUseful);
      if (picked.length > 0 && useful.length === 0) {                        // no button is left that could be needed
        done();
        continue;
      }
      let decision = picked.length > 0
        ? await askXor(`${state}. Already chosen: "${list(picked.map((choice) => choice.name))}"`, [...useful, ENOUGH])
        : await askXor(state, [...choices, STOP, NONE], undefined, request.say);
      // "Add Samosa or Cart?" is a silly question when you want to add something. Opening a screen changes nothing, so take the likeliest.
      if ("ask" in decision && decision.ask.some(isScreen) && !decision.ask.every(isScreen) && await wantsChange()) decision = { act: decision.ask[0] };
      if (old()) return "";

      if ("ask" in decision) {
        if (decision.ask.length > 0) return askWhich(decision.ask);
        if (picked.length > 0) {                                             // the option was all you asked for
          done();
          continue;
        }
        if (!lookFurther) {
          lookFurther = true;
          if (choices.length >= MOST) tried.push(...choices.map((choice) => choice.text));      // the list was cut, so now look at what was left out
          continue;
        }
        failed(`Nothing here fits "${request.say}", so it was not done.`);
        break;
      }
      if (decision.act.do === "stop") return stop();
      if (decision.act.ask) return askFirst(decision.act);
      if (request.text && !(title in wanted) && isAboutScreen(decision.act, map)) {      // "Add to bag" is right only on the page of the right product
        wanted[title] = await isWanted(request.text, title);
        if (old()) return "";
        if (!wanted[title]) continue;
      }
      await carryOut(decision.act);
    }
    return reply(said, old);
  }

  function stop() {
    left = [];
    return "Okay, I stopped.";
  }

  // ---- Doing one thing on the page. Each one ends with done(), with failed(), or with neither: then Xor looks again ----

  function carryOut(choice: Choice) {
    const work = doIt(choice);
    tapping = work.catch(() => {});
    return work;
  }

  async function doIt(choice: Choice) {
    looking = false;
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
      return chosen(choice);
    }
    await tap(same.element);
    did.push(`Tapped "${name}".`);
    if (questionOnPage()) return;                                            // the app asks something first
    if (same.kind === "choice") return chosen(choice);
    return choice.opens || choice.finds ? opened() : done();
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

  // A screen was opened, or a button filled in the search box. That is all for "open my cart", but not for "add a chair to my cart": then Xor looks again, from here.
  async function opened() {
    const mine = newest;
    const more = await wantsChange();
    if (mine !== newest || more) return;
    looking = true;
    done();
  }

  // An option was chosen. That is all for "pay with cash", but "add a shirt in size M" still needs a button: then Xor looks again.
  async function chosen(choice: Choice) {
    const mine = newest;
    const { sure } = await askHelper("decide", { state: `The user said: "${left[0]?.say}"`, choices: [ITEM, OPTION] });
    if (mine !== newest) return;
    if (sure[0] < VERY_SURE) return done();
    picked.push(choice);
  }

  // After an option: the buttons of this screen, and options of another kind. Not another size.
  const stillUseful = (choice: Choice) => choice.do === "tap" && !choice.screen && !(choice.family && picked.some((item) => item.family === choice.family));

  async function isWanted(thing: string, title: string) {
    const { sure } = await askHelper("decide", { state: `The user wants: "${thing}". The app shows: "${title}".`, choices: [THIS, ANOTHER] });
    return sure[0] >= sure[1];
  }

  async function wantsChange() {
    const { sure } = await askHelper("decide", { state: `Screen: ${titleOfScreen()}. The user said: "${left[0]?.say}"`, choices: [SEE, CHANGE] });
    return sure[1] >= VERY_SURE;
  }

  function done() {
    left = left.slice(1);
    forget();
  }

  // The next request starts fresh.
  function forget() {
    tried = [];
    picked = [];
    lookFurther = false;
    wanted = {};
  }

  function failed(why: string) {
    did.push(why);
    gaveUp = true;
    left = [];                                                               // the rest may depend on it, so do not go on
  }

  // ---- Talking to you ----

  function questionOnPage(): Question | null {
    const open = readQuestion();
    return open && { text: open.text, choices: listChoices(open.buttons, { places: [], controls: [], names: [] }, { say: "" }), needed: VERY_SURE, warning: open.warning };
  }

  // "Which size?" needs no answer when you said "a large pizza". But only you can answer a warning, like "Empty your cart?"
  async function alreadySaid(question: Question) {
    if (question.warning) return;
    const decision = await askXor(`The user said: "${left[0].say}" Then the app asked: "${question.text}"`, [...question.choices, UNSAID], question.needed);
    if ("act" in decision && decision.act.do === "tap" && !decision.act.ask) return decision.act;
  }

  function ask(question: Question) {
    waiting = question;
    did.push(`The app asked: "${question.text}"`);
    return `${question.text} You can say: ${list(question.choices.map((choice) => choice.name))}.`;
  }

  // Xor could not decide, so you do. The numbers let you say "the second one".
  function askWhich(choices: Choice[]) {
    const names = shortNames(choices);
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
    const facts = did.join(" ") + (gaveUp ? "" : ` The open screen is "${titleOfScreen()}".${looking ? ` It says: "${wordsOnPage()}"` : ""}`);
    const answer = await askHelper("reply", { said, facts }).catch(() => ({ say: did.join(" ") }));
    return old() ? "" : answer.say;
  }

  // said: what you want. With it, Xor is also asked if you said which one, when there are more that are alike.
  async function askXor(state: string, choices: Choice[], needed?: number, said?: string): Promise<Decision> {
    const sure = await votes(state, choices);
    const same = said && alike(choices, sure);
    const decision = decide(choices, sure, needed);
    const few = "ask" in decision && bestFew(choices, sure);                 // not clear yet, so maybe a second look helps
    const second = few ? decide(few, await votes(state, few), needed) : decision;
    if (!same || ("ask" in second ? second.ask.length > 0 : !same.includes(second.act))) return second;

    // It would take one of the things that are alike, or none of them. Did you really say which one?
    const names = shortNames(same).map((name, index): Choice => ({ ...same[index], text: name }));
    const third = decide([...same, WHICH], await votes(`The user said: "${said}"`, [...names, WHICH]));
    return "ask" in third ? { ask: same.slice(0, 3) } : third;
  }

  async function votes(state: string, choices: Choice[]): Promise<number[]> {
    const { sure } = await askHelper("decide", { state, choices: choices.map((choice) => choice.text) }) as { sure: number[] };
    show({ guesses: choices.map((choice, index) => ({ text: choice.text, sure: sure[index] })).sort((a, b) => b.sure - a.sure).slice(0, 3) });
    return sure;
  }

  const needsYes = () => Boolean(waiting?.onlyYes);

  return { hear, pause, touched, needsYes };
}
