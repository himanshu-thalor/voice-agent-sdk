// Lists everything the app could do now, in words Xor can read, and picks one from Xor's answer.
// The list comes from the open screen, and from what the app map knows about the other screens.
import { findWay, known, whereAmI, type AppMap } from "./appMap.ts";
import type { Control } from "./readScreen.ts";

// One small thing to do for you.
export interface Request {
  say: string;          // like "add a red chair"
  text?: string;        // what to type if it needs a search or a text box, like "red chair"
}

export interface Choice {
  do: "tap" | "set" | "write" | "open" | "stop" | "none";
  text: string;         // how we describe it to Xor
  name: string;         // how we say it to you
  control?: Control;    // the thing on this screen
  value?: string;       // for "set": what to set it to
  screen?: string;      // the screen this opens
  thing?: string;       // for "open": what to use there, if it is not only about the screen
  family?: string;      // choices with the same family are alike, like all sizes, or all "Add" buttons
  looks?: boolean;      // it only looks for something, so it changes nothing
  opens?: boolean;      // it only opens a screen, so it changes nothing either
  finds?: boolean;      // a button that only fills in the search box, so after it you still have to choose
  ask?: boolean;        // never do this without asking you first
}

// What to do with Xor's answer: do one thing, or ask you which of a few. An empty list means nothing fits.
export type Decision = { act: Choice } | { ask: Choice[] };

export const STOP: Choice = { do: "stop", name: "", text: "Stop or cancel, the user does not want anything now" };
export const NONE: Choice = { do: "none", name: "", text: "None of these fits, or it is not clear what the user wants" };
export const ENOUGH: Choice = { do: "none", name: "", text: "None of these buttons is needed for what the user said" };

export const MOST = 25;                  // a longer list makes Xor slow
const FEW = 6;                    // how many get a second look
const CLEAR = 0.6;                // a choice this likely needs no second look
const MOSTLY = 0.45;              // things that are alike must have this much together, before asking which one of them it is

const LIKELY = 0.3;               // below this it is only a wild guess
const AHEAD = 1.5;                // how many times surer Xor must be about the first choice than about the second
export const VERY_SURE = 0.75;    // needed for an answer that can change a lot, like "yes, empty my cart"

// "Cart (2)" -> "Cart", and cuts off prices and stars at the end
function shortName(name: string): string {
  return name.replace(/\s*(\(\d+\)|[\p{Sc}\p{So}].*)$/u, "") || name;
}

function titleOf(screen: string, map: AppMap): string {
  return known(map.places.find((place) => place.id === screen)?.title ?? "") || screen;
}

// The buttons on another screen that sound like what you said, like "Add to bag". Without this, Xor cannot know that a product leads to its "Add to bag".
function offers(screen: string, map: AppMap, request: Request): string {
  const there = map.controls.filter((item) => item.place === screen && item.kind === "button" && !item.leadsTo && !item.many && shared(item.name, request).some(Boolean));
  return there.slice(0, 2).map((item) => `, with "${known(item.name)}" on it`).join("");
}

// For each word you said: is it in this text? Only at the start of a word, so "for" is not in "comfortable".
function shared(text: string, { say }: Request): boolean[] {
  const words = new Set(say.toLowerCase().match(/[\p{L}\p{N}]{3,}|\p{N}+/gu));
  return [...words].map((word) => new RegExp(`(?<![\\p{L}\\p{N}])${word}`, "u").test(text.toLowerCase()));
}

// ---- The list ----

function look(box: string, { text }: Request): string {
  return `It is not on this screen yet, so look for ${text ? `"${text}"` : "it"} in the search box ${box}`;
}

function choicesFor(control: Control, map: AppMap, request: Request): Choice[] {
  const inMap = map.controls.filter((item) => item.id === control.id);
  const ask = inMap.some((item) => item.ask);
  const place = control.group ? `${control.group}: ` : "";                      // the heading above it, like "Size: "
  const name = shortName(control.name);

  if (control.kind === "search box") return [{ do: "write", control, name, looks: true, text: look(`"${name}"`, request) }];
  if (control.kind === "text box") return [{ do: "write", control, name, text: `${place}Write something in the box "${name}"` }];
  if (control.kind === "list") {
    return control.options.map((value) => ({ do: "set", control, value, ask, name: `${name}: ${value}`, text: `${place}Change "${name}" to ${value}`, family: name }));
  }
  if (control.options.length > 0) {                                              // a tick box
    const value = control.value === "on" ? "off" : "on";
    return [{ do: "tap", control, ask, name: `${name}: ${value}`, text: `${place}Turn ${value} "${name}"` }];
  }
  const about = control.about ? ` (${control.about})` : "";                      // the words beside it, like a price
  const many = inMap.some((item) => item.many);                                 // one for each item in a list, like "Add ..."
  const screen = many ? undefined : inMap[0]?.leadsTo;
  const own = many && inMap[0].leadsTo;                                         // it opens a screen about itself, like a product
  const inside = own && shared(`${name}${about}`, request).some(Boolean) ? offers(own, map, request) : "";      // said for all of them, the list gets long and Xor slow
  const opens = screen ? `, which opens the "${titleOf(screen, map)}" screen` : own ? `, which opens its own screen${inside}` : "";
  return [{ do: "tap", control, ask, name, screen, opens: !ask && Boolean(inMap[0]?.leadsTo), finds: inMap.some((item) => item.finds), text: `Tap ${place}${name}${about}${opens}`, family: many ? control.id : control.kind === "choice" ? control.group : undefined }];
}

// Things on the other screens. Choosing one only opens its screen. Then we look at the real screen and ask Xor again.
function choicesElsewhere(controls: Control[], map: AppMap, request: Request, more: boolean): Choice[] {
  const ids = controls.map((control) => control.id);
  const here = whereAmI(map, ids);

  // A title that is only a gap, like "{author.name}", is a screen about one thing in a list. It cannot be opened without saying which one.
  return map.places.filter((place) => place.kind === "screen" && place.id !== here && known(place.title)).flatMap((place) => {
    const way = findWay(map, ids, place.id);
    if (!way) return [];
    const title = titleOf(place.id, map);
    const open: Choice = { do: "open", screen: place.id, name: title, text: `Open the "${title}" screen` };
    const things = map.controls.filter((item) => item.place === place.id && (more || !item.many) && known(item.name) && (!item.leadsTo || item.ask));
    return [...(way.length > 1 ? [open] : []), ...things.map((item): Choice => {       // one button away: that button is already in the list
      const thing = item.many ? item.name.replace(/\{[^}]*\}/g, "an item") : known(item.name);      // "Remove {item.name}" -> "Remove an item"
      const looks = item.kind === "search box";
      const inside = (item.options ?? []).map(known).filter(Boolean).slice(0, 6).join(", ");      // what is in a list, or "Pick a time" says nothing about "tomorrow"
      const text = looks ? look(`on the "${title}" screen`, request) : `On the "${title}" screen: ${item.group ? `${item.group}: ` : ""}${thing}${inside ? ` (${inside})` : ""}`;
      return { ...open, thing, looks, name: thing, text };
    })];
  });
}

// more: also what can be done to the things on other screens, like "Remove an item". Only for when nothing else fits,
// because "Add an item" on another screen looks a lot like the "Add Samosa" that is right here.
// seen: the texts Xor has already said no to, so they do not take the place of others.
export function listChoices(controls: Control[], map: AppMap, request: Request, more = false, seen: string[] = []): Choice[] {
  const all = [...controls.flatMap((control) => choicesFor(control, map, request)), ...choicesElsewhere(controls, map, request, more)].filter((choice) => !seen.includes(choice.text));
  if (all.length <= MOST) return all;

  // On a very long screen, keep the search box, the ways to other screens, and the things that share words with what you said.
  // A word that many of them have, like "the", says little.
  const having = all.map((choice) => shared(choice.text, request));
  const points = all.map((choice, index) => having[index].reduce((sum, has, word) => sum + (has ? 1 / having.filter((item) => item[word]).length : 0), choice.looks || (choice.opens && choice.screen) ? 1 : 0));
  const kept = [...all.keys()].sort((a, b) => points[b] - points[a]).slice(0, MOST);
  return all.filter((_, index) => kept.includes(index));
}

// In a long list Xor spreads its votes, so even the right choice can look unlikely.
// Then it gets a second look, at only the best few. Gives nothing when that is not needed.
export function bestFew(choices: Choice[], sure: number[]): Choice[] | undefined {
  if (choices.length <= FEW + 2 || Math.max(...sure) >= CLEAR) return;
  const real = [...choices.keys()].filter((index) => choices[index].do !== "stop" && choices[index].do !== "none");
  const best = real.sort((a, b) => sure[b] - sure[a]).slice(0, FEW);
  return choices.filter((choice, index) => best.includes(index) || choice.do === "stop" || choice.do === "none");
}

// "Add a saree" fits two sarees, so their votes are split. Gives those that are alike, when most votes went to them together.
export function alike(choices: Choice[], sure: number[]): Choice[] | undefined {
  const first = sure.indexOf(Math.max(...sure));
  const { family } = choices[first];
  const same = [...choices.keys()].filter((index) => family && choices[index].family === family && sure[index] >= sure[first] / 4).sort((a, b) => sure[b] - sure[a]);
  const together = same.reduce((sum, index) => sum + sure[index], 0);
  const names = new Set(same.map((index) => choices[index].name));
  return together >= MOSTLY && names.size > 1 ? same.slice(0, 4).map((index) => choices[index]) : undefined;
}

// Is this a button about the thing the whole screen is about, like "Add to bag" on the page of one product? The button does not say which product.
export function isAboutScreen({ control }: Choice, map: AppMap): boolean {
  const item = map.controls.find((item) => item.id === control?.id);
  const place = map.places.find((place) => place.id === item?.place);
  return Boolean(item && place && item.kind === "button" && !item.many && !item.leadsTo && !known(place.title));
}

// ---- The decision ----

// sure says how sure Xor is about each choice, from 0 to 1. Act on a likely answer, and ask only when it is a real toss-up.
export function decide(choices: Choice[], sure: number[], needed = LIKELY): Decision {
  const order = choices.map((choice, index) => ({ choice, sure: sure[index] })).sort((a, b) => b.sure - a.sure);
  const first = order[0];
  if (first.choice.do === "stop") return { act: first.choice };                  // stopping is always safe
  if (first.choice.do === "none" || first.sure < LIKELY) return { ask: [] };

  // "A spicy dosa" can fit two dosas. If the others of the same family are close too, ask which one.
  const family = order.slice(1).filter(({ choice }) => choice.family && choice.family === first.choice.family);
  const together = family.reduce((sum, item) => sum + item.sure, 0);
  if (together >= first.sure / 2) return { ask: [first, ...family].slice(0, 3).map((item) => item.choice) };

  // Another thing on the screen it opens is likely too? Then go there, look again, and decide there.
  const there = order.find((item) => item.choice.thing && item.choice.screen === first.choice.screen && item.sure >= first.sure / 2);
  const best = there?.choice ?? first.choice;

  // Is something else about as likely? Then ask. Looking for something changes nothing, so that never needs a question.
  const rivals = order.slice(1).filter(({ choice, sure }) => sure * AHEAD > first.sure && !choice.looks && !(choice.screen && choice.screen === best.screen));
  if (first.sure >= needed && (rivals.length === 0 || best.looks)) return { act: best };
  const real = [first, ...rivals].filter(({ choice }) => choice.do !== "none" && choice.do !== "stop");
  return { ask: real.slice(0, 3).map((item) => item.choice) };
}
