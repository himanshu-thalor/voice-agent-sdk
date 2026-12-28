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
