// The app map: which screens the app has, what is on each, and which button leads where.
// The plugin in voice-server makes it from the app's code. Nothing in here knows about any one app.
export interface AppMap {
  places: { id: string; kind: string; title: string }[];     // kind is "screen", or "dialog" for a question box
  controls: MapControl[];
  names: string[];                                            // the app's own words, like the names of its products
}
export interface MapControl {
  id: string;             // the same as data-voice-id on the page, like "Header.button2"
  place: string;          // the screen it is on. "*" means every screen
  kind: string;           // button, text box, search box, list or choice
  name: string;           // its words. {gaps} are known only while the app runs
  group?: string;         // the heading above it
  options?: string[];     // the values of a list
  many?: boolean;         // there is one for each item in a list
  leadsTo?: string;       // the screen it opens
  finds?: boolean;        // it only fills in the search box
  ask?: boolean;          // always ask the user before this one
}

// The words the map knows for sure: "Place order for ₹{bill.toPay}" -> "Place order for".
// "Results for {search} / All chairs" is one or the other, so take the one without a gap, or else the longest.
export function known(name: string): string {
  const ways = name.split(" / ");
  const sure = ways.filter((way) => !way.includes("{"));
  if (sure.length > 0) return sure.join(" / ");
  return ways.map((way) => way.replace(/\s*\S*\{[^}]*\}\S*/g, "").trim()).sort((a, b) => b.length - a.length)[0];
}

// The buttons that do something, like "Add to bag". Not the ones that only open a screen.
export function buttonsOf(map: AppMap): string[] {
  const buttons = map.controls.filter((control) => control.kind === "button" && !control.leadsTo);
  return [...new Set(buttons.map((control) => known(control.name)))].filter(Boolean);
}

// Words that speech to text could mistake for others: the names from the app's code, its headings, and short names on its buttons.
export function wordsToKnow(map: AppMap, onPage: string[]): string[] {
  const names = [...map.names, ...map.controls.map((control) => control.group ?? ""), ...onPage, ...map.controls.map((control) => control.name)];
  return [...new Set(names.filter((name) => name && !name.includes("{") && name.split(" ").length <= 4))];
}

// Deepgram refuses a list that is too long. If the names do not fit, it gets single words, first the ones that are in the most names.
export function wordsToHear(names: string[]): string[] {
  if (names.length <= 60 && names.join("").length < 900) return names;
  const count: Record<string, number> = {};
  for (const word of names.join(" ").match(/[\p{L}\p{N}']{3,}/gu) ?? []) count[word] = (count[word] ?? 0) + 1;
  let letters = 0;
  return Object.keys(count).sort((a, b) => count[b] - count[a]).filter((word) => (letters += word.length) < 900);
}

// Which screen is open? Each control on the page votes for the screen it belongs to.
export function whereAmI(map: AppMap, idsOnPage: string[]): string {
  const votes: Record<string, number> = {};
  for (const { id, kind } of map.places) {
    if (kind === "screen") votes[id] = 0;
  }
  for (const id of new Set(idsOnPage)) {
    const places = new Set(map.controls.filter((control) => control.id === id).map((control) => control.place));
    const [place] = places;
    if (places.size === 1 && place in votes) votes[place]++;     // on more than one screen: it cannot tell us anything
  }
  const best = Object.keys(votes).sort((a, b) => votes[b] - votes[a])[0];
  return votes[best] ? best : "";                                // "" means it is not clear
}

// The buttons to tap to get to another screen, by the shortest way. Starts from what is on the page now.
// Never goes through a button that must ask first, or one that exists for each item in a list: which item is for you to say.
// Gives undefined when there is no such way.
export function findWay(map: AppMap, idsOnPage: string[], to: string): MapControl[] | undefined {
  // A button that belongs on this screen too, but is not there now, like "Track your order" without an order: do not count on it later.
  const here = whereAmI(map, idsOnPage);
  const missing = new Set(map.controls.filter(({ id, place }) => (place === here || place === "*") && !idsOnPage.includes(id)).map(({ id }) => id));
  const links = map.controls.filter((control) => control.leadsTo && !control.ask && !control.many && !missing.has(control.id));
  const ways = links.filter((link) => idsOnPage.includes(link.id)).map((link) => [link]);
  const visited = new Set<string>();

  for (const way of ways) {                                      // longer ways are added at the end while we look
    const screen = way[way.length - 1].leadsTo!;
    if (screen === to) return way;
    if (visited.has(screen)) continue;
    visited.add(screen);
    const next = links.filter((link) => link.place === screen || link.place === "*");
    ways.push(...next.map((link) => [...way, link]));
  }
}
