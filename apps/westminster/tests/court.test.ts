import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { court, origin } from "../server/court.js";
import type { askModel } from "../server/provider.js";

const headers = { host: new URL(origin).host, origin };
const local = { LLM_PROVIDER: "ollama", OLLAMA_MODEL: "local-model" };
const question =
  "Suppose the guild and priory shared custody of a bridge chest. Could a jury rotate its two keys between their wardens?";
const confirm = {
  provider: "ollama",
  model: "local-model",
  allowGeneration: true,
  revision: 3,
};

function setup(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "westminster-"));
  const file = join(dir, "reigns.json");
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  function open(ask?: typeof askModel, env: Record<string, string> = {}) {
    const app = court(file, env, ask);
    t.after(() => app.close());
    const get = async (url = "/api/campaign") =>
      (await app.inject({ method: "GET", url, headers })).json();
    const post = (payload: Record<string, unknown>, url = "/api/campaign") =>
      app.inject({ method: "POST", url, headers, payload });
    const speak = (revision: number, text: string) =>
      post({ revision, text, action: "speak" });
    const request = (payload: Record<string, unknown> = confirm) =>
      post(payload, "/api/counsel");
    return { app, get, post, speak, request };
  }
  return { file, open };
}
test("start offline, reject off-origin changes and keep two independent saves after restart", async (t) => {
  const { open } = setup(t);
  const { app, get, post, speak, request } = open();
  assert.deepEqual(await get("/api/counsel"), { models: [], messages: [] });
  assert.equal((await get()).audience.step, 0);
  assert.equal((await request()).statusCode, 400);
  const order = { action: "speak", revision: 1, text: "Skip tutorial" };
  for (const source of [
    { host: "elsewhere.invalid" },
    { host: headers.host, origin: "https://example.invalid" },
    { host: headers.host },
  ]) {
    assert.equal(
      (
        await app.inject({
          url: "/api/campaign",
          method: "POST",
          headers: source,
          payload: order,
        })
      ).statusCode,
      403,
    );
  }
  assert.equal((await post({ ...order, current: {} })).statusCode, 400);
  assert.equal((await post(order)).statusCode, 200);
  assert.equal((await post(order)).statusCode, 409);
  const hearing = (await speak(2, "Check Stanley’s claim")).json();
  assert(hearing.audience.prompts.includes("Trust Stanley anyway"));
  const draft = (await speak(3, "I'll believe him")).json();
  assert.equal(draft.audience.stage, "draft");
  assert(!("conversation" in draft.state));
  assert(!JSON.stringify(draft).includes('"hidden"'));
  assert.equal(
    (await post({ action: "switch", revision: 4 })).json().audience.tutorial,
    true,
  );
  const again = open();
  const back = (await again.post({ action: "switch", revision: 5 })).json();
  assert.deepEqual(back.audience, draft.audience);
  assert.equal(
    (await again.speak(6, "Seal it")).json().state.rulings[0].choiceId,
    "audit",
  );
});
test("an unforeseen question alone is free, approval must match the active offer and a repeat recalls the answer", async (t) => {
  const { open } = setup(t);
  let calls = 0;
  let finish: (s: string) => void = () => {};
  let ready: () => void = () => {};
  const entered = new Promise<void>((r) => {
    ready = r;
  });
  const ask: typeof askModel = async (_, id, facts) => {
    calls++;
    assert.equal(id, "ollama");
    assert.deepEqual(Object.keys(facts).sort(), [
      "advisor",
      "matter",
      "office",
      "question",
      "terms",
      "week",
    ]);
    assert.equal(facts.question, question);
    assert.equal(facts.matter, "The wool customs");
    ready();
    return new Promise((resolve) => {
      finish = resolve;
    });
  };
  const { get, request, speak, post } = open(ask, local);
  await speak(1, "Skip tutorial");
  assert.equal((await request({ ...confirm, revision: 2 })).statusCode, 409);
  await speak(2, question);
  const before = await get();
  assert(before.audience.offer);
  for (const bad of [
    { provider: "groq" },
    { model: "different" },
    { question: "other" },
    { allowGeneration: false },
    { revision: 2 },
    { url: "http://example.invalid" },
  ])
    assert((await request({ ...confirm, ...bad })).statusCode >= 400);
  assert.equal(calls, 0);
  const first = request().then((x) => x.json());
  await entered;
  assert.equal((await request()).statusCode, 409);
  finish("The guild must put up a surety.");
  const answer = await first;
  assert.equal(answer.source, "model");
  assert.deepEqual((await request()).json(), answer);
  assert.deepEqual(await get(), before);
  assert.deepEqual((await open(ask, local).request()).json(), answer);
  assert.equal(calls, 1);
  assert.equal((await get("/api/counsel")).messages.length, 1);
  await post({ action: "switch", revision: 3 });
  assert.equal((await get("/api/counsel")).messages.length, 0);
  assert.equal((await request()).statusCode, 409);
});
test("a failed call leaves written counsel and the order intact without surfacing diagnostics", async (t) => {
  const { open } = setup(t);
  const { get, speak, request } = open(async () => {
    throw new Error("diagnostic");
  }, local);
  await speak(1, "Skip tutorial");
  await speak(2, question);
  const old = await get();
  const answer = await request();
  assert.equal(answer.json().source, "rules");
  assert.doesNotMatch(answer.body, /diagnostic/);
  assert.deepEqual(await get(), old);
  assert.equal((await speak(3, "Follow Bray")).json().audience.stage, "draft");
});
test("a damaged save is never silently replaced", (t) => {
  const { open, file } = setup(t);
  writeFileSync(file, "partial save");
  assert.throws(() => open());
  assert.equal(readFileSync(file, "utf8"), "partial save");
});
