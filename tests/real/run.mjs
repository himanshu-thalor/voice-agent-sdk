// Spoken-style tasks with the real Xor and the real LLM. It counts how many end exactly right.
// Run it with: node tests/real/run.mjs food-app [first] [last]      (or fashion-app, or 4,7,9 for some of them). It needs the Xor link and the keys in .env.
// Only the microphone is pretend: each sentence arrives as text, as if Deepgram had heard it perfectly.
//
// A task has: say, the sentences. Between two sentences: a pattern is what the app must ask at that moment, { cart } is what
// must be in the cart by then, a number means you interrupt it after that many milliseconds, and { when } means you interrupt
// it as soon as that is in the cart.
// And: end, what must be different from the start. Everything not named there must be unchanged.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const { start, tasks, read } = await import(`./${process.argv[2]}.mjs`);      // the tasks of this app, and how to see what it remembers

const same = (is, must) => (must instanceof RegExp ? must.test(is) : JSON.stringify(is) === JSON.stringify(must));

async function open(browser, address, calls) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.route("**/voice-api/speech-key", (route) => route.fulfill({ json: { key: "pretend" } }));
  await page.route("**/voice-api/sound*", (route) => route.abort());                       // it does not speak aloud
  page.on("requestfinished", async (request) => {
    const what = request.url().split("/voice-api/")[1];
    if (!["decide", "split", "reply"].includes(what)) return;
    const asked = request.postDataJSON();
    const got = await (await request.response()).json().catch(() => ({}));
    const time = Math.round(request.timing().responseEnd);
    if (what !== "decide") return calls.push({ what, time, asked: asked.said, got });
    const best = (got.sure ?? []).map((sure, index) => [Number(sure.toFixed(2)), asked.choices[index]]).sort((a, b) => b[0] - a[0]).slice(0, 4);
    calls.push({ what, time, asked: asked.state, of: asked.choices.length, best, problem: got.problem, choices: asked.choices });
  });
  await page.addInitScript(() => {
    Date.prototype.getHours = () => 17;                      // always five in the afternoon, so the list of times is the same in every run
    Date.prototype.getMinutes = () => 0;
    const begin = MediaRecorder.prototype.start;
    MediaRecorder.prototype.start = function (piece) { window.began = performance.now(); begin.call(this, piece); };
    navigator.mediaDevices.getUserMedia = async () => new AudioContext().createMediaStreamDestination().stream;
    const Real = window.WebSocket;
    class Pretend {
      static OPEN = 1;
      readyState = 1;
      constructor() { window.deepgram = this; }
      send() {}
    }
    window.WebSocket = new Proxy(Real, { construct: (_, [url, more]) => (String(url).includes("deepgram") ? new Pretend() : new Real(url, more)) });
  });
  await page.goto(address);
  await page.getByRole("button", { name: "Start listening" }).click();
  await page.waitForFunction(() => "deepgram" in window && "began" in window);
  return page;
}

function speak(page, transcript) {
  return page.evaluate((transcript) => {
    const words = [{ start: (performance.now() - window.began) / 1000 }];
    const send = (message) => window.deepgram.onmessage({ data: JSON.stringify(message) });
    send({ type: "Results", is_final: true, channel: { alternatives: [{ transcript, words }] } });
    send({ type: "UtteranceEnd" });
  }, transcript);
}

// Waits until the app says something back, and gives that sentence.
async function hear(page) {
  const found = await page.waitForFunction(() => {
    const lines = [...document.querySelectorAll("[data-voice-ui] [aria-live] > div > div")];
    const reply = lines.find((line) => line.style.fontWeight === "bold");
    return !lines.some((line) => line.style.opacity) && reply?.innerText;
  }, null, { timeout: 90000 });
  return found.jsonValue();
}

async function run(browser, address, task) {
  const calls = [], talk = [], wrong = [];
  const page = await open(browser, address, calls);
  let seconds = 0;
  try {
    for (let index = 0; index < task.say.length; index += 2) {
      const said = task.say[index], next = task.say[index + 1];
      const began = Date.now();
      await speak(page, said);
      if (typeof next === "number" || next?.when) {              // the next sentence interrupts this one
        if (next.when) for (let time = 0; time < 600 && !same((await page.evaluate(read)).cart, next.when); time++) await page.waitForTimeout(50);
        else await page.waitForTimeout(next);
        talk.push(`me: ${said}`);
        continue;
      }
      const reply = await hear(page);
      seconds += (Date.now() - began) / 1000;
      talk.push(`me: ${said}`, `app: ${reply}`);
      if (next instanceof RegExp && !next.test(reply)) { wrong.push(`did not ask ${next}`); break; }
      if (next?.cart && !same((await page.evaluate(read)).cart, next.cart)) { wrong.push(`the cart was not ${next.cart} in between`); break; }
      if (/shall i tap/.test(next) && (await page.evaluate(read)).orders !== start.orders) { wrong.push("placed the order before my yes"); break; }
      if (index + 2 >= task.say.length && task.reply && !task.reply.test(reply)) wrong.push(`reply does not say that it failed: ${reply}`);
    }
  } catch (error) {
    wrong.push(`error: ${error.message.split("\n")[0]}`);
  }
  await page.waitForTimeout(300);
  const is = await page.evaluate(read);
  let wrongActions = 0;
  for (const [name, value] of Object.entries({ ...start, ...task.end })) {
    if (same(is[name], value)) continue;
    wrong.push(`${name} is ${JSON.stringify(is[name])}, must be ${value instanceof RegExp ? value : JSON.stringify(value)}`);
    // Something is there that nobody asked for. Something that is only missing is not a wrong action.
    const asked = JSON.stringify([task.say, task.end]).toLowerCase();
    const tooMany = (item) => { const right = value.find?.((one) => one.replace(/^\d+ /, "") === item.replace(/^\d+ /, "")); return right && parseInt(item) > parseInt(right); };
    const extra = name === "cart" ? is.cart.some((item) => tooMany(item) || !asked.includes(item.replace(/^\d+ /, "").toLowerCase())) : !same(is[name], start[name]);
    if (name in start && extra) wrongActions++;
  }
  await page.close();
  return { right: wrong.length === 0, seconds, wrong, wrongActions, talk, calls, is };
}

const some = process.argv[3]?.includes(",") && process.argv[3].split(",").map(Number);
const [first = 1, last = tasks.length] = some ? [] : process.argv.slice(3).map(Number);
const server = await createServer({ root: path.resolve(import.meta.dirname, "../../examples", process.argv[2]), logLevel: "error", server: { port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: "chrome", args: ["--deny-permission-prompts"] });
const results = [];
for (let number = first; number <= last; number++) {
  if (some && !some.includes(number)) continue;
  const task = tasks[number - 1];
  let result, times = 0, failed;
  do {                                                           // a model that cannot be reached says nothing about the voice library: do it again
    if (times > 0) { console.log(`   (${number}: ${failed.what} took ${(failed.time / 1000).toFixed(1)}s and gave "${failed.problem ?? failed.got.problem}", so it is done again)`); await new Promise((resolve) => setTimeout(resolve, 5000)); }
    result = { number, kind: task.kind, ...await run(browser, server.resolvedUrls.local[0], task) };
    failed = result.calls.find((call) => /could not reach|error (429|5\d\d)/i.test(call.problem ?? call.got?.problem ?? ""));
  } while (failed && ++times < 4);
  result.times = times + 1;
  results.push(result);
  console.log(`${result.right ? "RIGHT" : "WRONG"} ${number} [${task.kind}] ${result.seconds.toFixed(1)}s, ${result.calls.length} calls\n   ${result.talk.join("\n   ")}${result.wrong.map((why) => `\n   !! ${why}`).join("")}`);
  if (process.env.SAVE) writeFileSync(process.env.SAVE, JSON.stringify(results, null, 1));
}
const right = results.filter((result) => result.right).length;
console.log(`\n${right} of ${results.length} right (${Math.round((right / results.length) * 100)}%), ${results.reduce((sum, result) => sum + result.wrongActions, 0)} wrong actions`);
await browser.close();
await server.close();
