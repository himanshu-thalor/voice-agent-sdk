// Checks how the helper deals with an LLM that fails or leaves things out. The LLM is a pretend one on this computer.
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { reply, split } from "../packages/voice-server/src/models.ts";

// answers says what the LLM sends back, one after another: an error number, or its words. The last one is repeated.
async function withLLM(answers: (number | object)[], work: (env: Record<string, string>) => Promise<void>) {
  let calls = 0;
  const server = http.createServer((_, response) => {
    const answer = answers[Math.min(calls++, answers.length - 1)];
    if (typeof answer === "number") response.statusCode = answer;
    response.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify(answer) } }] }));
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  await work({ GLM_URL: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, GLM_KEY: "pretend", GLM_MODEL: "pretend" }).finally(() => server.close());
  return calls;
}
const sentence = { said: "add a chair", before: "", left: "", names: [] };

test("when the LLM breaks, it is asked again", async () => {
  await withLLM([500, { say: "Done." }], async (env) => assert.deepEqual(await reply(env, { said: "", facts: "" }), { say: "Done." }));
});

test("when it breaks twice, the real reason is given", async () => {
  await withLLM([500], async (env) => assert.rejects(reply(env, { said: "", facts: "" }), /error 500/));
});

test("when we asked too often, it is not asked again", async () => {
  const calls = await withLLM([429], async (env) => assert.deepEqual(await reply(env, { said: "", facts: "" }), { problem: "The LLM answered with error 429." }));
  assert.equal(calls, 1);
});

test("requests that are missing or broken are left out", async () => {
  await withLLM([{}], async (env) => assert.deepEqual(await split(env, sentence), { heard: "add a chair", requests: [] }));
  await withLLM([{ requests: [{ say: "add a chair" }, { text: "chair" }, null] }], async (env) => assert.deepEqual(await split(env, sentence), { heard: "add a chair", requests: [{ say: "add a chair" }] }));
});

test("without a key it says what is missing", async () => {
  assert.match(JSON.stringify(await split({}, sentence)), /\.env file/);
});

test("Xor picks once which button adds an item, and the LLM gets its words", async () => {
  const asked: string[] = [];
  const server = http.createServer(async (request, response) => {
    let body = "";
    for await (const piece of request) body += piece;
    asked.push(request.url === "/xor" ? "xor" : JSON.parse(body).messages[1].content);         // beside the sentence: the LLM forgets it when only the rules name it
    response.end(JSON.stringify(request.url === "/xor" ? { answers: { action: { probabilities: { option_0: 0.1, option_1: 0.8, option_2: 0.1 } } } } : { choices: [{ message: { content: "{}" } }] }));
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const env = { GLM_URL: address, GLM_KEY: "pretend", GLM_MODEL: "pretend", XOR_URL: `${address}/xor` };
  for (let time = 0; time < 2; time++) await split(env, { ...sentence, buttons: ["Delete", "Add to trolley"] });
  server.close();
  assert.equal(asked.filter((item) => item === "xor").length, 1);
  assert.equal(asked.filter((item) => item.includes("The button that adds an item: Add to trolley")).length, 2);
});
