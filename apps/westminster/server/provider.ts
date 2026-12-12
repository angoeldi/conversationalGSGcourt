import { readFileSync } from "node:fs";

type Environment = Record<string, string | undefined>;
export type Model = {
  id: "groq" | "openrouter" | "ollama";
  label: string;
  model: string;
  local: boolean;
};
type Facts = {
  question: string;
  advisor: string;
  office: string;
  matter: string;
  terms: string[];
  week: number;
};

const endpoints = {
  groq: "https://api.groq.com/openai/v1/chat/completions",
  openrouter: "https://openrouter.ai/api/v1/chat/completions",
  ollama: "http://127.0.0.1:11434/api/chat",
};
const unavailable = "This second opinion is unavailable.";

// Display only an explicit model identifier. Never return the configuration
// object, a credential, a provider response or a custom endpoint to the page.
export function configuredModels(env: Environment): Model[] {
  const id = env.LLM_PROVIDER;
  if (id !== "groq" && id !== "openrouter" && id !== "ollama") return [];
  const model =
    id === "groq"
      ? env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b"
      : (id === "openrouter" ? env.OPENROUTER_MODEL : env.OLLAMA_MODEL)?.trim();
  if (
    !model ||
    !/^[a-z0-9][a-z0-9_.-]{0,63}(?:\/[a-z0-9][a-z0-9_.-]{0,63})?(?::[a-z0-9][a-z0-9_.-]{0,39})?$/i.test(
      model,
    ) ||
    /\.\.|(?:^|[/:])(?:sk-|gsk_|gh[pousr]_)/i.test(model)
  )
    return [];

  if (id === "ollama") {
    // Ollama also accepts model:cloud and model:size-cloud on loopback.
    if (/cloud/i.test(model)) return [];
    return [{ id, label: "Ollama", model, local: true }];
  }
  const key = id === "groq" ? env.GROQ_API_KEY : env.OPENROUTER_API_KEY;
  if (!key?.trim() || model === key.trim()) return [];
  // Reject keys copied from an unrelated service before any network call.
  if (
    id === "groq"
      ? !key.trim().startsWith("gsk_")
      : !key.trim().startsWith("sk-or-")
  )
    return [];
  return [
    { id, label: id === "groq" ? "Groq" : "OpenRouter", model, local: false },
  ];
}

function messages({ question, advisor, office, matter, terms, week }: Facts) {
  // Use the canonical prompt directly from docs/prompts.md §5.
  const docs = readFileSync(
    new URL("../../../docs/prompts.md", import.meta.url),
    "utf8",
  );
  const prompt = docs.match(
    /## 5\) Westminster second opinion[\s\S]*?`{3}text\r?\n([\s\S]*?)\r?\n`{3}/,
  )?.[1];
  if (!prompt) throw new Error(unavailable);
  // Explicitly select the public record even when the caller has more fields.
  const content = JSON.stringify({
    question,
    advisor,
    office,
    matter,
    terms,
    week,
  });
  if (Buffer.byteLength(content) > 12_000) throw new Error(unavailable);
  return [
    { role: "system", content: prompt },
    { role: "user", content },
  ];
}

async function spokenReply(
  response: Response,
  local: boolean,
): Promise<string> {
  if (!response.ok || !response.body) throw new Error(unavailable);
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = response.body.getReader();
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 65_536) {
      await reader.cancel();
      throw new Error(unavailable);
    }
    chunks.push(value);
  }
  const data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  const choice = local ? data : data?.choices?.[0];
  const reason = local ? data?.done_reason : choice?.finish_reason;
  if (
    (local && data?.done !== true) ||
    (reason != null && reason !== "stop") ||
    choice?.message?.role !== "assistant" ||
    choice.message.tool_calls?.length ||
    typeof choice.message.content !== "string"
  )
    throw new Error(unavailable);
  // Never display a separate reasoning field, an incomplete reasoning block
  // or an upstream tool request as a councillor’s speech.
  const text = choice.message.content
    .replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (
    !text ||
    text.length > 1800 ||
    /[<>\u0000-\u001f]|https?:\/\//i.test(text)
  ) {
    throw new Error(unavailable);
  }
  return text;
}

export async function askModel(
  env: Environment,
  providerId: string,
  facts: Facts,
  request: typeof fetch = fetch,
): Promise<string> {
  try {
    const [selected] = configuredModels(env);
    if (!selected || providerId !== selected.id) throw new Error(unavailable);
    const { id, local, model } = selected;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (!local) {
      const key = id === "groq" ? env.GROQ_API_KEY : env.OPENROUTER_API_KEY;
      headers.Authorization = "Bearer " + key!.trim();
    }
    const options = local
      ? { options: { num_predict: 1024 }, think: false }
      : id === "groq"
        ? {
            max_completion_tokens: 1024,
            ...(model.startsWith("openai/gpt-oss-") && {
              reasoning_effort: "low",
            }),
          }
        : { max_tokens: 1024 };
    const response = await request(endpoints[id], {
      method: "POST",
      headers,
      redirect: "error",
      signal: AbortSignal.timeout(25_000),
      body: JSON.stringify({
        model,
        messages: messages(facts),
        stream: false,
        ...options,
      }),
    });
    return await spokenReply(response, local);
  } catch {
    // No upstream diagnostics, retries or cross-provider fallback.
    throw new Error(unavailable);
  }
}
