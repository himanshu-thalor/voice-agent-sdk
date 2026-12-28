// Checks the plain code around Xor: the list it gets, what we do with its answer, and hearing our own voice.
import assert from "node:assert/strict";
import { test } from "node:test";
import { wordsToKnow, type AppMap } from "../packages/voice-react/src/appMap.ts";
import { decide, listChoices, NONE, STOP, VERY_SURE, type Choice } from "../packages/voice-react/src/choices.ts";
import type { Control } from "../packages/voice-react/src/readScreen.ts";
import { withoutEcho } from "../packages/voice-react/src/speak.ts";

// A small library app, so nothing here depends on the food app.
const map: AppMap = {
  places: [{ id: "shelf", kind: "screen", title: "Shelf" }, { id: "loans", kind: "screen", title: "My loans" }, { id: "fees", kind: "screen", title: "Fees" }],
  controls: [
    { id: "Shelf.input1", place: "shelf", kind: "search box", name: "Find a book" },
    { id: "Shelf.button1", place: "shelf", kind: "button", name: "Borrow {book.name}", many: true },
    { id: "Shelf.button2", place: "shelf", kind: "button", name: "My loans ({count})", leadsTo: "loans" },
    { id: "Loans.button1", place: "loans", kind: "button", name: "Fees", leadsTo: "fees" },
    { id: "Loans.button2", place: "loans", kind: "button", name: "Renew all" },
    { id: "Fees.button1", place: "fees", kind: "button", name: "Pay ₹{fee}", ask: true },
  ],
  names: ["Dune", "Emma"],
};
const control = (id: string, name: string, more: Partial<Control> = {}): Control =>
  ({ id, name, kind: "button", value: "", options: [], about: "", group: "", off: false, element: {} as HTMLElement, ...more });
const shelf = [
  control("Shelf.input1", "Find a book", { kind: "search box" }),
  control("Shelf.button1", "Borrow Dune", { about: "Dune, a desert planet" }),
  control("Shelf.button1", "Borrow Emma"),
  control("Shelf.button2", "My loans (2)"),
];
const texts = (choices: Choice[]) => choices.map((choice) => choice.text);

test("the list has what is on the screen, and what the map knows about the others", () => {
  assert.deepEqual(texts(listChoices(shelf, map, { say: "borrow Dune", text: "Dune" })), [
    'It is not on this screen yet, so look for "Dune" in the search box "Find a book"',
    "Tap Borrow Dune (Dune, a desert planet)",
    "Tap Borrow Emma",
    'Tap My loans, which opens the "My loans" screen',      // one button away, so "Open the My loans screen" is not needed too
    'On the "My loans" screen: Renew all',
    'Open the "Fees" screen',
    'On the "Fees" screen: Pay',
  ]);
});

test("a button that matters is marked, so it is never pressed without asking", () => {
  const [pay] = listChoices([control("Fees.button1", "Pay ₹40")], map, { say: "pay" });
  assert.equal(pay.ask, true);
});

test("a list gives one choice for each value, and a tick box says what it would become", () => {
  const list = [control("a", "Language", { kind: "list", options: ["Hindi", "Tamil"], value: "Hindi" }), control("b", "Only new", { kind: "choice", options: ["on", "off"], value: "off" })];
  assert.deepEqual(texts(listChoices(list, { places: [], controls: [], names: [] }, { say: "" })), ['Change "Language" to Hindi', 'Change "Language" to Tamil', 'Turn on "Only new"']);
});

test("a very long screen is cut to 40, but keeps what you named", () => {
  const long = Array.from({ length: 90 }, (_, index) => control("x", `Item ${index}`)).concat(control("y", "Borrow Emma"));
  const cut = texts(listChoices(long, { places: [], controls: [], names: [] }, { say: "borrow Emma" }));
  assert.equal(cut.length, 40);
  assert.ok(cut.includes("Tap Borrow Emma"));
});

// What do we do when Xor is this sure? The rest goes to "none of these".
const tap = (name: string, more: Partial<Choice> = {}): Choice => ({ do: "tap", name, text: name, ...more });
function result(list: [Choice, number][], needed?: number) {
  const rest = 1 - list.reduce((sum, [, sure]) => sum + sure, 0);
  const decision = decide([...list.map(([choice]) => choice), STOP, NONE], [...list.map(([, sure]) => sure), 0, rest], needed);
  return "act" in decision ? decision.act.name || decision.act.do : decision.ask.map((choice) => choice.name);
}

test("a clear winner is done, and a toss-up is asked", () => {
  assert.equal(result([[tap("Cart"), 0.6], [tap("Home"), 0.2]]), "Cart");
  assert.deepEqual(result([[tap("Cart"), 0.4], [tap("Home"), 0.35]]), ["Cart", "Home"]);
  assert.deepEqual(result([[tap("Cart"), 0.1], [tap("Home"), 0.1]]), []);                       // nothing fits
  assert.deepEqual(result([[tap("Yes"), 0.6], [tap("No"), 0.1]], VERY_SURE), ["Yes"]);          // an answer that matters must be clearer
});

test("two of the same family that both fit are asked, even when one is ahead", () => {
  assert.deepEqual(result([[tap("Dune", { family: "books" }), 0.4], [tap("Emma", { family: "books" }), 0.22]]), ["Dune", "Emma"]);
  assert.equal(result([[tap("Dune", { family: "books" }), 0.53], [tap("Dune 2", { family: "books" }), 0.19]]), "Dune");
});

test("looking for something never needs a question", () => {
  const search = tap("search", { looks: true });
  assert.equal(result([[search, 0.41], [tap("Emma"), 0.38]]), "search");
  assert.equal(result([[tap("Emma"), 0.41], [search, 0.38]]), "Emma");
});

test("a likely thing behind a button wins over only pressing that button", () => {
  assert.equal(result([[tap("Fees", { screen: "fees" }), 0.44], [tap("Pay", { do: "open", screen: "fees", thing: "Pay" }), 0.24], [tap("Home"), 0.2]]), "Pay");
  assert.equal(result([[tap("Fees", { screen: "fees" }), 0.67], [tap("Pay", { do: "open", screen: "fees", thing: "Pay" }), 0.05]]), "Fees");
});

test("the app does not answer its own voice", () => {
  const spoken = "Which one: Masala Dosa, Podi Dosa or Plain Dosa?";
  assert.equal(withoutEcho("which one masala dosa podi", spoken), "");
  assert.equal(withoutEcho("which one masala dosa the second one", spoken), "the second one");
  assert.equal(withoutEcho("podi dosa", spoken), "podi dosa");                                   // you said it while the app was talking
  assert.equal(withoutEcho("the second one", ""), "the second one");
});

test("speech to text gets the names in the app, without gaps and long texts", () => {
  assert.deepEqual(wordsToKnow(map, ["Borrow Dune", "A long text that nobody would say like this"]), ["Dune", "Emma", "Borrow Dune", "Find a book", "Fees", "Renew all"]);
  const many = Array.from({ length: 80 }, (_, index) => `A rather long product name${index}`);
  assert.ok(wordsToKnow({ ...map, names: many }, []).join("").length < 900);                    // Deepgram refuses longer lists
});
