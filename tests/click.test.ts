// Opens the real food app in a hidden Chrome window, presses every button, and checks that the map told the truth.
// It never presses a button marked "ask". The built app has no mic button, so the microphone stays off.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { chromium, type Browser, type Page } from "playwright-core";
import { build, preview, type PreviewServer } from "vite";
import { findWay, whereAmI, type AppMap } from "../packages/voice-react/src/appMap.ts";

interface Step { id: string; text: string }          // press this, or type this text in it
interface Seen { id: string; name: string; off: boolean }

const app = path.resolve(import.meta.dirname, "../examples/food-app");
const built = fs.mkdtempSync(path.join(os.tmpdir(), "voice-click-"));
let map: AppMap, server: PreviewServer, browser: Browser, url: string;

before(async () => {
  await build({ root: app, logLevel: "error", build: { outDir: built, emptyOutDir: true } });       // this also makes a fresh map
  map = JSON.parse(fs.readFileSync(path.join(app, "src/voice.map.json"), "utf8"));
  server = await preview({ root: app, logLevel: "error", build: { outDir: built }, preview: { port: 0 } });
  url = server.resolvedUrls!.local[0];
  browser = await chromium.launch({ channel: "chrome", args: ["--deny-permission-prompts"] });
});
after(async () => {
  await browser?.close();
  await server?.close();
  fs.rmSync(built, { recursive: true });
});

const entry = (id: string, screen: string) => map.controls.find((control) => control.id === id && [screen, "*"].includes(control.place));
const screenOf = (view: Seen[]) => whereAmI(map, view.map((control) => control.id));

async function open(page: Page, steps: Step[]) {
  await page.goto(url);
  await page.waitForSelector("[data-voice-id]");
  for (const step of steps) await press(page, step);
}
async function press(page: Page, { id, text }: Step) {
  const control = page.locator(`[data-voice-id="${id}"]`).first();
  if (text) await control.fill(text);
  else if (id.includes(".select")) await control.selectOption({ index: 1 });
  else await control.dispatchEvent("click");
}
const look = (page: Page): Promise<Seen[]> => page.evaluate(() =>
  [...document.querySelectorAll<HTMLElement>("[data-voice-id]")].filter((item) => item.checkVisibility())
    .map((item) => ({ id: item.dataset.voiceId!, name: item.ariaLabel ?? item.innerText, off: item.matches(":disabled") })));

// What can be tried on this page: every control once, and a few real words in a search box.
function stepsFor(view: Seen[]): Step[] {
  const ids = [...new Set(view.filter((control) => !control.off).map((control) => control.id))];
  const listed = view.find((control, i) => control.id === view[i + 1]?.id)?.name ?? "";
  return ids.filter((id) => !entry(id, screenOf(view))?.ask).flatMap((id) => {
    const isBox = entry(id, screenOf(view))?.kind.endsWith("box");
    return isBox ? (listed.match(/\p{L}{4,}/gu) ?? []).slice(0, 3).map((text) => ({ id, text })) : [{ id, text: "" }];
  });
}

test("every button leads where the map says", async () => {
  const tabs = await Promise.all(Array.from({ length: 4 }, () => browser.newPage()));
  await open(tabs[0], []);
  let round = [{ steps: [] as Step[], view: await look(tabs[0]) }];
  const known = new Set<string>();
  const right = new Set<string>();

  while (round.length) {                              // each round starts from the new pages the last one found
    const jobs = round.flatMap(({ steps, view }) => stepsFor(view).map((step) => ({ steps, view, step })));
    round = [];
    await Promise.all(tabs.map(async (tab) => {       // four tabs share the work
      for (let job = jobs.shift(); job; job = jobs.shift()) {
        await open(tab, [...job.steps, job.step]);
        const view = await look(tab);
        const from = screenOf(job.view), control = entry(job.step.id, from);

        assert.ok(control, `${job.step.id} is on the screen "${from}", but not in the map`);
        assert.equal(screenOf(view), control.leadsTo ?? from, `wrong screen after pressing ${control.name} on "${from}"`);
        if (control.leadsTo) right.add(`${control.id} -> ${control.leadsTo}`);

        const shape = [...new Set(view.map(({ id, off }) => `${id} ${off}`))].sort().join();
        if (!known.has(shape)) round.push({ steps: [...job.steps, job.step], view });
        known.add(shape);
      }
    }));
  }

  const links = map.controls.filter((control) => control.leadsTo).map((control) => `${control.id} -> ${control.leadsTo}`);
  const notPressed = links.filter((link) => !right.has(link));
  assert.deepEqual(notPressed, [...Array(7).fill("LiveOrder.button1 -> placed"), "Orders.button2 -> placed", "Checkout.button3 -> placed", "OrderPlaced.button1 -> home", "OrderPlaced.button2 -> orders"]);     // all are behind "Place order"
});

test("the shortest way from the first screen to checkout works", async () => {
  const page = await browser.newPage();
  await open(page, ["RestaurantCard.button1", "Quantity.button1", "Menu.button1"].map((id) => ({ id, text: "" })));      // one dish in the cart, then back home
  const view = await look(page);
  assert.equal(screenOf(view), "home");

  const way = findWay(map, view.map((control) => control.id), "checkout")!;
  assert.deepEqual(way.map((step) => step.id), ["Header.button5", "CartScreen.button4"]);
  for (const { id } of way) await press(page, { id, text: "" });
  assert.equal(screenOf(await look(page)), "checkout");
  assert.equal(findWay(map, ["Checkout.button3"], "placed"), undefined);      // never through "Place order"
  const ids = view.map((control) => control.id);
  assert.equal(findWay(map, ids, "placed"), undefined);                       // "Track your order" belongs on every screen, but there is no order now
  assert.deepEqual(findWay(map, [...ids, "LiveOrder.button1"], "placed")!.map((step) => step.id), ["LiveOrder.button1"]);
});

test("the debug panel shows the open screen and the way to the others", async () => {
  const page = await browser.newPage();
  await page.goto(`${url}?voice-debug`);
  const panel = page.locator("[data-voice-ui]", { hasText: "I can see 53 things" });
  const text = await panel.innerText();
  for (const words of ["You are on: home", "checkout: tap Cart ({bill.count}), then tap Go to checkout", "placed: you have to choose the button", "list: Deliver to = Home", "button: Cart (0)"]) {
    assert.ok(text.includes(words), `${words} is missing from: ${text}`);
  }
  await page.locator('[data-voice-id="Header.button5"]').click();
  await page.locator("[data-voice-ui]", { hasText: "You are on: cart" }).waitFor();
});
