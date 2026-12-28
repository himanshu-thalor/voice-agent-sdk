// Talks to the real food app in a hidden Chrome window and checks what it does.
// Deepgram, Xor and the LLM are pretend ones, so it needs no keys, costs nothing, and the microphone stays off.
import assert from "node:assert/strict";
import path from "node:path";
import { after, before, test } from "node:test";
import { chromium, type Browser, type Page } from "playwright-core";
import { createServer, type ViteDevServer } from "vite";
import { withoutEcho } from "../packages/voice-react/src/speak.ts";

let server: ViteDevServer, browser: Browser;

before(async () => {
  server = await createServer({ root: path.resolve(import.meta.dirname, "../examples/food-app"), logLevel: "error", server: { port: 0 } });
  await server.listen();
  browser = await chromium.launch({ channel: "chrome", args: ["--deny-permission-prompts"] });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

// picks says what Xor chooses, one after another. Two names in one text, "A | B", means it cannot decide between them, and A is a little ahead.
async function open(requests: { say: string; text?: string }[], picks: string[]) {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  await page.route("**/voice-api/speech-key", (route) => route.fulfill({ json: { key: "pretend" } }));
  await page.route("**/voice-api/sound*", (route) => route.abort());
  await page.route("**/voice-api/split", (route) => route.fulfill({ json: { heard: route.request().postDataJSON().said, requests } }));
  await page.route("**/voice-api/reply", (route) => route.fulfill({ json: { say: route.request().postDataJSON().facts } }));
  await page.route("**/voice-api/decide", (route) => {
    const { choices } = route.request().postDataJSON() as { choices: string[] };
    const names = (picks.shift() ?? "nothing left to pick").split(" | ");
    const found = names.map((name) => choices.findIndex((choice) => choice.includes(name)));
    if (found.includes(-1)) return route.fulfill({ json: { problem: `Not in the list: ${names} in ${choices.join(", ")}` } });
    return route.fulfill({ json: { sure: choices.map((_, index) => (found.includes(index) ? 0.96 / found.length - found.indexOf(index) / 100 : 0)) } });
  });
  await page.addInitScript(() => {
    const start = MediaRecorder.prototype.start;
    MediaRecorder.prototype.start = function (piece) { Object.assign(window, { began: performance.now() }); start.call(this, piece); };
    navigator.mediaDevices.getUserMedia = async () => new AudioContext().createMediaStreamDestination().stream;
    const Real = window.WebSocket;
    class Pretend {
      static OPEN = 1;
      readyState = 1;
      onmessage?: (event: { data: string }) => void;
      constructor() { Object.assign(window, { deepgram: this }); }
      send() {}
    }
    window.WebSocket = new Proxy(Real, { construct: (_, [url, more]) => (String(url).includes("deepgram") ? new Pretend() : new Real(url, more)) });
  });
  await page.goto(server.resolvedUrls!.local[0]);
  await page.getByRole("button", { name: "Start listening" }).click();
  await page.waitForFunction(() => "deepgram" in window && "began" in window);
  return page;
}
async function say(page: Page, transcript: string) {
  await page.evaluate((transcript) => {
    const words = [{ start: (performance.now() - Number((window as any).began)) / 1000 }];       // said just now
    const { deepgram } = window as unknown as { deepgram: { onmessage: (event: { data: string }) => void } };
    const send = (message: object) => deepgram.onmessage({ data: JSON.stringify(message) });
    send({ type: "Results", is_final: true, channel: { alternatives: [{ transcript, words }] } });
    send({ type: "UtteranceEnd" });
  }, transcript);
}
async function answer(page: Page, words: string) {
  const box = page.locator("[data-voice-ui] [aria-live]");
  await box.getByText(words).waitFor().catch(async () => assert.fail(`"${words}" is missing from: ${await box.innerText()}`));
}
const title = (page: Page) => page.locator("h1").first().innerText();

const order = [{ say: "add a masala dosa", text: "masala dosa" }, { say: "pay with cash" }, { say: "place the order" }];
const orderPicks = ['look for "masala dosa"', "Add Masala Dosa", "Pay with: Cash", "Tap Pay with: Cash", "Tap Place order"];

test("one sentence does a whole order, and asks before the last button", async () => {
  const page = await open(order, [...orderPicks, "Yes, go ahead"]);
  await say(page, "order one masala dosa and pay with cash");
  await answer(page, "Shall I tap \"Place order for ₹161\"?");
  assert.equal(await title(page), "Checkout");                                   // not placed yet
  assert.ok(await page.getByRole("radio", { name: "Cash on delivery" }).isChecked());

  await say(page, "yes");
  await answer(page, 'Tapped "Place order for"');
  assert.equal(await title(page), "Order placed");
});

test("without a clear yes, the order is not placed", async () => {
  const page = await open(order, [...orderPicks, "Yes, go ahead | not an answer", "None of these"]);
  await say(page, "order one masala dosa and pay with cash");
  await answer(page, "Shall I tap");
  await say(page, "maybe, I am not sure");
  await answer(page, "Nothing here fits");
  assert.equal(await title(page), "Checkout");
});

test("choosing the order button from a which-one question still needs a yes", async () => {
  const page = await open(order, [...orderPicks.slice(0, 4), "Tap Place order | Tap Back to cart", "only wants to open or see", "Tap Place order"]);
  await say(page, "order one masala dosa and pay with cash");
  await answer(page, "Which one: ");
  await say(page, "the order one");
  await answer(page, "Shall I tap \"Place order for ₹161\"?");
  assert.equal(await title(page), "Checkout");
});

test("the app's own question is passed on to you", async () => {
  const page = await open([{ say: "add a chicken 65", text: "chicken 65" }], ['look for "chicken 65"', "Add Chicken 65", "Start a new cart"]);
  await page.getByRole("button", { name: /Anna's Dosa House/ }).click();
  await page.getByRole("button", { name: "Add Masala Dosa", exact: true }).click();
  await page.getByRole("button", { name: "Back to restaurants" }).click();
  await say(page, "add a chicken 65");
  await answer(page, "You can say: Keep my cart or Start a new cart.");
  await say(page, "start a new one");
  await answer(page, 'Tapped "Start a new cart"');
  await page.getByRole("button", { name: "Remove one Chicken 65" }).waitFor();
});

test("it says why when something cannot be done", async () => {
  const page = await open([{ say: "go to checkout" }], ['Open the "Checkout" screen']);
  await say(page, "go to checkout");
  await answer(page, "Your cart is empty");
});

test("opening the cart is not enough when you want to add something", async () => {
  const page = await open([order[0]], ["Tap Cart", "wants to add", 'look for "masala dosa"', 'look for "masala dosa"', "Add Masala Dosa"]);
  await say(page, "add a masala dosa to my cart");
  await answer(page, 'Tapped "Add Masala Dosa"');
  await page.getByRole("button", { name: "Cart (1)" }).waitFor();
});

test("opening the cart is enough when you only want to see it", async () => {
  const page = await open([{ say: "open my cart" }], ["Tap Cart", "only wants to open or see"]);
  await say(page, "open my cart");
  await answer(page, 'The open screen is "Your cart is empty"');
});

test("it does not blame the empty cart when something cannot be done", async () => {
  const page = await open([{ say: "add a sofa", text: "sofa" }], ["Tap Cart", "wants to add", "None of these"]);
  await say(page, "add a sofa to my cart");
  await answer(page, 'Nothing here fits "add a sofa"');
  assert.doesNotMatch(await page.locator("[data-voice-ui] [aria-live]").innerText(), /empty/);
});

test("it does not ask if you meant a screen when you want to add something", async () => {
  const page = await open([order[0]], ['look for "masala dosa"', "Add Masala Dosa | Tap Cart", "wants to add"]);
  await say(page, "add a masala dosa");
  await answer(page, 'Tapped "Add Masala Dosa"');
});

test("touching the screen stops it", async () => {
  const page = await open(order, [...orderPicks]);
  await say(page, "order one masala dosa and pay with cash");
  await answer(page, "pay with cash…");
  await page.mouse.click(3, 400);
  await page.waitForTimeout(1200);
  assert.equal(await page.getByText("Shall I tap").count(), 0);
  assert.ok(await page.getByRole("button", { name: "Stop listening" }).isVisible());      // the microphone stays on
});

test("when your finger answers the question, the next sentence does not do it again", async () => {
  const page = await open([{ say: "add a spicy dosa", text: "spicy dosa" }], ['look for "spicy dosa"', "Add Podi Dosa | Add Mysore Masala Dosa"]);
  await say(page, "add a spicy dosa");
  await answer(page, "Which one: ");
  await page.getByRole("button", { name: "Add Podi Dosa" }).click();

  const asked = page.waitForRequest("**/voice-api/split");
  await say(page, "pay with cash");
  const { left, before } = (await asked).postDataJSON();
  assert.equal(left, "");
  assert.match(before, /tapped "Add Podi Dosa" by hand/);
});

test("touching an empty spot, like to scroll, does not lose the question", async () => {
  const page = await open([{ say: "add a spicy dosa", text: "spicy dosa" }], ['look for "spicy dosa"', "Add Podi Dosa | Add Mysore Masala Dosa", "Add Podi Dosa"]);
  await say(page, "add a spicy dosa");
  await answer(page, "Which one: ");
  await page.mouse.click(3, 400);
  await say(page, "the podi one");
  await answer(page, 'Tapped "Add Podi Dosa"');
});

test("touching the screen halfway to another screen stops it there", async () => {
  const page = await open([{ say: "go to checkout" }], ['Open the "Checkout" screen']);
  await page.getByRole("button", { name: /Anna's Dosa House/ }).click();
  await page.getByRole("button", { name: "Add Masala Dosa", exact: true }).click();
  await page.evaluate(() => {                                                    // touch it as soon as the cart is open
    const watcher = new MutationObserver(() => {
      if (document.querySelector("h1")?.innerText !== "Your cart") return;
      watcher.disconnect();
      window.dispatchEvent(new PointerEvent("pointerdown"));
    });
    watcher.observe(document.body, { childList: true, subtree: true });
  });
  await say(page, "go to checkout");
  await page.getByRole("heading", { name: "Your cart" }).waitFor();
  await page.waitForTimeout(1500);
  assert.equal(await title(page), "Your cart");
});

test("the app's own voice cannot say yes to the order", async () => {
  const page = await open(order, [...orderPicks, "not an answer", "Yes, go ahead"]);
  const silence = Buffer.alloc(44 + 8000 * 20);                                  // a sound of 20 seconds, so the app keeps talking
  silence.write("RIFF"); silence.writeUInt32LE(silence.length - 8, 4); silence.write("WAVEfmt ", 8); silence.writeUInt32LE(16, 16);
  silence.writeUInt16LE(1, 20); silence.writeUInt16LE(1, 22); silence.writeUInt32LE(8000, 24); silence.writeUInt32LE(8000, 28);
  silence.writeUInt16LE(1, 32); silence.writeUInt16LE(8, 34); silence.write("data", 36); silence.writeUInt32LE(silence.length - 44, 40);
  silence.fill(128, 44);
  await page.route("**/voice-api/sound*", (route) => route.fulfill({ body: silence, contentType: "audio/wav" }));

  await say(page, "order one masala dosa and pay with cash");
  await answer(page, "Shall I tap");
  await page.waitForTimeout(500);
  await say(page, "Place order for 161");                                        // what the microphone could hear of the question
  await page.waitForTimeout(800);
  assert.equal(await title(page), "Checkout");
  await say(page, "for one hundred sixty one rupees");                           // the price, as it is said aloud
  await page.waitForTimeout(800);
  await answer(page, "Shall I tap");                                             // it still waits for you

  await say(page, "yes");
  await answer(page, 'Tapped "Place order for"');
});

test("your answer is not taken for the app's own voice", () => {
  const question = "Which one: Mysore Masala Dosa, Podi Dosa or Schezwan Dosa?";
  for (const said of ["one", "Mysore Masala Dosa", "Podi Dosa", "the second one"]) assert.equal(withoutEcho(said, question), said);
  assert.equal(withoutEcho("Which one Mysore Masala Dosa", question), "");
  assert.equal(withoutEcho("Which one Mysore the second one", question), "the second one");
  assert.equal(withoutEcho("yes place order", 'Shall I tap "Place order for ₹161"?', true), "yes");
});

test("an answer from the LLM without requests is no problem", async () => {
  const page = await open([], ["None of these"]);
  await say(page, "add a sofa");
  await answer(page, 'Nothing here fits "add a sofa"');
});
