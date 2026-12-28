// Lists everything the app could do now, in words Xor can read, and picks one from Xor's answer.
// The list comes from the open screen, and from what the app map knows about the other screens.
import { findWay, whereAmI, type AppMap } from "./appMap.ts";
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
  ask?: boolean;        // never do this without asking you first
}

// What to do with Xor's answer: do one thing, or ask you which of a few. An empty list means nothing fits.
export type Decision = { act: Choice } | { ask: Choice[] };

export const STOP: Choice = { do: "stop", name: "", text: "Stop or cancel, the user does not want anything now" };
export const NONE: Choice = { do: "none", name: "", text: "None of these fits, or it is not clear what the user wants" };

const MOST = 40;                  // a longer list makes Xor slow

const LIKELY = 0.3;               // below this it is only a wild guess
const AHEAD = 1.5;                // how many times surer Xor must be about the first choice than about the second
export const VERY_SURE = 0.75;    // needed for an answer that can change a lot, like "yes, empty my cart"

// "Cart (2)" -> "Cart", and cuts off prices and stars at the end
function shortName(name: string): string {
  return name.replace(/\s*(\(\d+\)|[\p{Sc}\p{So}].*)$/u, "") || name;
}

// The words the map knows for sure: "Place order for ₹{bill.toPay}" -> "Place order for"
function known(name: string): string {
  return name.replace(/\s*\S*\{[^}]*\}\S*/g, "").trim();
}

function titleOf(screen: string, map: AppMap): string {
  return known(map.places.find((place) => place.id === screen)?.title ?? "") || screen;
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
  const opens = screen ? `, which opens the "${titleOf(screen, map)}" screen` : "";
  return [{ do: "tap", control, ask, name, screen, opens: !ask && Boolean(inMap[0]?.leadsTo), text: `Tap ${place}${name}${about}${opens}`, family: many ? control.id : control.kind === "choice" ? control.group : undefined }];
}

// Things on the other screens. Choosing one only opens its screen. Then we look at the real screen and ask Xor again.
function choicesElsewhere(controls: Control[], map: AppMap, request: Request): Choice[] {
  const ids = controls.map((control) => control.id);
  const here = whereAmI(map, ids);

  return map.places.filter((place) => place.kind === "screen" && place.id !== here).flatMap((place) => {
    const way = findWay(map, ids, place.id);
    if (!way) return [];
    const title = titleOf(place.id, map);
    const open: Choice = { do: "open", screen: place.id, name: title, text: `Open the "${title}" screen` };
    const things = map.controls.filter((item) => item.place === place.id && !item.many && known(item.name) && (!item.leadsTo || item.ask));
    return [...(way.length > 1 ? [open] : []), ...things.map((item): Choice => {       // one button away: that button is already in the list
      const thing = known(item.name);
      const looks = item.kind === "search box";
      const text = looks ? look(`on the "${title}" screen`, request) : `On the "${title}" screen: ${item.group ? `${item.group}: ` : ""}${thing}`;
      return { ...open, thing, looks, name: thing, text };
    })];
  });
}

export function listChoices(controls: Control[], map: AppMap, request: Request): Choice[] {
  const all = [...controls.flatMap((control) => choicesFor(control, map, request)), ...choicesElsewhere(controls, map, request)];
  if (all.length <= MOST) return all;

  // On a very long screen, keep the things that share a word with what you said.
  const words = request.say.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [];
  const shares = (choice: Choice) => words.some((word) => choice.text.toLowerCase().includes(word));
  return [...all.filter(shares), ...all.filter((choice) => !shares(choice))].slice(0, MOST);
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
