import assert from "node:assert/strict";
import { test } from "node:test";
import { askModel, configuredModels } from "../server/provider.js";

const facts = {
  question: "Could a guild and priory share custody of the chest?",
  advisor: "Bray",
  office: "Treasurer",
  matter: "Wool customs",
  terms: ["Reconcile the books", "Levy the next cargo"],
  week: 1,
};
const groq = { LLM_PROVIDER: "groq", GROQ_API_KEY: "gsk_fixture" };
const router = {
  LLM_PROVIDER: "openrouter",
  OPENROUTER_MODEL: "example/model:free",
  OPENROUTER_API_KEY: "sk-or-fixture",
};
const local = { LLM_PROVIDER: "ollama", OLLAMA_MODEL: "gemma3:4b" };
const failure = {
  name: "Error",
  message: "This second opinion is unavailable.",
};
const speech = "Your Grace, let them witness the count together.";

test("written counsel stays the default and no credential enables a different provider", async () => {
  let calls = 0;
  for (const env of [
    {},
    { GROQ_API_KEY: "unused" },
    { LLM_PROVIDER: "groq", OPENROUTER_API_KEY: "unused" },
    { LLM_PROVIDER: "openrouter", GROQ_API_KEY: "unused" },
    { ...router, OPENROUTER_MODEL: "" },
    { ...router, OPENROUTER_API_KEY: "sk-proj-fixture" },
    { ...groq, GROQ_API_KEY: "sk-svcacct-fixture" },
    { ...router, OPENROUTER_API_KEY: groq.GROQ_API_KEY },
    { ...groq, GROQ_API_KEY: router.OPENROUTER_API_KEY },
    { ...groq, GROQ_MODEL: "gsk_fixture" },
    { ...groq, GROQ_MODEL: "https://invalid.example" },
    { ...local, OLLAMA_MODEL: "" },
    { ...local, OLLAMA_MODEL: "example:cloud" },
    { ...local, OLLAMA_MODEL: "example:20b-CLOUD" },
  ]) {
    assert.deepEqual(configuredModels(env), []);
    await assert.rejects(
      askModel(env, "groq", facts, async () => {
        calls++;
        return new Response();
      }),
      failure,
    );
  }
  await assert.rejects(
    askModel(groq, "ollama", facts, async () => {
      calls++;
      return new Response();
    }),
    failure,
  );
  assert.equal(calls, 0);
});

test("each remote model receives only the public brief and its own credential", async () => {
  for (const [env, host, key, model] of [
    [groq, "api.groq.com", "gsk_fixture", "openai/gpt-oss-20b"],
    [router, "openrouter.ai", "sk-or-fixture", "example/model:free"],
  ] as const) {
    const settings = {
      ...groq,
      ...router,
      ...env,
      GROQ_BASE_URL: "invalid",
      OPENROUTER_BASE_URL: "invalid",
    };
    const [choice] = configuredModels(settings);
    assert.deepEqual(choice, {
      id: env.LLM_PROVIDER,
      label: env === groq ? "Groq" : "OpenRouter",
      local: false,
      model,
    });
    let calls = 0;
    const text = await askModel(
      settings,
      choice.id,
      { ...facts, ...{ history: "private" } },
      async (url, init) => {
        calls++;
        assert.equal(new URL(String(url)).origin, "https://" + host);
        assert.equal(init?.redirect, "error");
        assert.ok(init?.signal);
        const headers = new Headers(init?.headers);
        assert.equal(headers.get("Authorization"), "Bearer " + key);
        const body = JSON.parse(String(init?.body));
        assert.equal(body.model, model);
        assert.equal(body.stream, false);
        assert.equal(body.messages.length, 2);
        assert.match(body.messages[0].content, /Henry VII/);
        assert.deepEqual(JSON.parse(body.messages[1].content), facts);
        const message = {
          role: "assistant",
          content: "<think>notes</think>" + speech,
        };
        return Response.json({ choices: [{ message, finish_reason: "stop" }] });
      },
    );
    assert.equal(text, speech);
    assert.equal(calls, 1);
  }
});

test("native Ollama requests stay on loopback and carry no authentication", async () => {
  const settings = { ...router, ...groq, ...local, OLLAMA_HOST: "invalid" };
  assert.deepEqual(configuredModels(settings), [
    { id: "ollama", model: local.OLLAMA_MODEL, label: "Ollama", local: true },
  ]);
  const result = await askModel(
    settings,
    "ollama",
    facts,
    async (url, init) => {
      assert.equal(String(url), "http://127.0.0.1:11434/api/chat");
      assert.equal(init?.redirect, "error");
      assert.equal(new Headers(init?.headers).has("Authorization"), false);
      const body = JSON.parse(String(init?.body));
      assert.equal(body.options.num_predict, 1024);
      assert.equal(body.think, false);
      return Response.json({
        done: true,
        message: { role: "assistant", thinking: "notes", content: speech },
      });
    },
  );
  assert.equal(result, speech);
});

test("failure, partial reasoning and malformed replies produce one neutral error without retries", async () => {
  const invalid = [
    new Response("upstream error", { status: 503 }),
    new Response("broken JSON"),
    new Response("x".repeat(65537)),
    Response.json({
      choices: [
        {
          finish_reason: "length",
          message: { role: "assistant", content: speech },
        },
      ],
    }),
    ...["", "<think>partial", 33, { note: "unexpected" }].map((content) =>
      Response.json({ choices: [{ message: { role: "assistant", content } }] }),
    ),
    null,
  ];
  let calls = 0;
  for (const response of invalid) {
    await assert.rejects(
      askModel(groq, "groq", facts, async () => {
        calls++;
        if (!response) throw new Error("upstream diagnostics");
        return response;
      }),
      failure,
    );
  }
  assert.equal(calls, invalid.length);
});
