import Fastify from "fastify";
import { createHash, randomInt } from "node:crypto";
import {
  WestminsterAction,
  WestminsterOpinion,
} from "../../../packages/shared/src/schemas/westminster.js";
import { advisors } from "../../../packages/engine/src/westminster/game.js";
import { applyWestminsterAction } from "../../../packages/engine/src/westminster/actions.js";
import { audience } from "../../../packages/engine/src/westminster/england/audience.js";
import { writtenCounsel } from "../../../packages/engine/src/westminster/england/counsel.js";
import { askModel, configuredModels } from "./provider.js";
import { openArchive, type RecordBook, type Minute } from "./archive.js";

export const host = "127.0.0.1";
export const port = 4177;
export const origin = "http://" + host + ":" + port;
const changed =
  "The sitting changed in another window. The latest record has been loaded.";

function view({ current, other, revision }: RecordBook) {
  // The browser sees the public conversation, never untested claims or the
  // inactive slot. Answers from a model never enter the simulation.
  const { conversation, school, ...state } = current;
  return {
    revision,
    state,
    audience: audience(current),
    other: other ? { week: other.week, dateLabel: other.dateLabel } : null,
  };
}

export function court(
  file: string,
  env: Record<string, string | undefined> = {},
  ask = askModel,
) {
  const app = Fastify({ bodyLimit: 4096, logger: false });
  const book = openArchive(file);
  const models = configuredModels(env);
  let pending = false;
  app.addHook("onRequest", async (req, reply) => {
    reply
      .header("X-Content-Type-Options", "nosniff")
      .header("Referrer-Policy", "no-referrer")
      .header("Cache-Control", "no-store")
      .header(
        "Content-Security-Policy",
        "default-src 'self'; connect-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
      );
    if (
      req.headers.host !== host + ":" + port ||
      (req.headers.origin && req.headers.origin !== origin) ||
      (req.method === "POST" && req.headers.origin !== origin)
    )
      return reply.code(403).send({ error: "Use the local game window." });
    if (
      req.method === "POST" &&
      req.headers["content-type"]?.split(";")[0] !== "application/json"
    )
      return reply.code(415).send({ error: "Send the order as JSON." });
  });
  app.setErrorHandler((error, _req, reply) => {
    if (error.statusCode && error.statusCode >= 400 && error.statusCode < 500)
      return reply
        .code(error.statusCode)
        .send({ error: "The order was unreadable." });
    return reply
      .code(500)
      .send({ error: "The court could not update the local archive." });
  });
  app.get("/api/campaign", async () => view(book.read()));
  app.post("/api/campaign", async (req, reply) => {
    const parsed = WestminsterAction.safeParse(req.body);
    if (!parsed.success)
      return reply.code(400).send({ error: "Choose an order from the clerk." });
    const order = parsed.data;
    const prior = book.read();
    if (order.revision !== prior.revision)
      return reply.code(409).send({ error: changed });
    if (pending)
      return reply
        .code(409)
        .send({ error: "The council is still preparing a second opinion." });
    let slots;
    try {
      slots = applyWestminsterAction(
        prior.current,
        prior.other,
        order,
        randomInt(0x100000000),
      );
    } catch (error) {
      return reply
        .code(422)
        .send({
          error:
            error instanceof Error
              ? error.message
              : "The clerk could not enter this order.",
        });
    }
    const next = {
      ...slots,
      revision: prior.revision + 1,
      messages:
        order.action === "switch"
          ? prior.otherMessages
          : order.action === "replay"
            ? []
            : prior.messages,
      otherMessages:
        order.action === "switch" ? prior.messages : prior.otherMessages,
    };
    const answer = view(next);
    book.write(next);
    return answer;
  });
  app.get("/api/counsel", async () => ({
    models,
    messages: book.read().messages,
  }));
  app.post("/api/counsel", async (req, reply) => {
    const input = WestminsterOpinion.safeParse(req.body);
    const model = models[0];
    if (
      !input.success ||
      !model ||
      model.id !== input.data.provider ||
      model.model !== input.data.model
    )
      return reply
        .code(400)
        .send({ error: "Choose a configured model and confirm your request." });
    const prior = book.read();
    if (input.data.revision !== prior.revision || pending)
      return reply.code(409).send({ error: changed });
    const state = prior.current;
    const offer = audience(state).offer;
    const advisor = advisors.find((a) => a.id === offer?.advisor);
    if (
      !advisor ||
      !offer ||
      writtenCounsel(state, offer).kind !== "unforeseen"
    )
      return reply
        .code(409)
        .send({ error: "There is no new proposal before the court." });
    const id = createHash("sha256")
      .update(JSON.stringify([prior.revision, model.id, model.model, offer]))
      .digest("hex");
    const saved = prior.messages.find((m) => m.id === id);
    if (saved) return { answer: saved.answer, source: saved.source };
    const matter = state.petitions.find(
      (p: { id: string }) => p.id === offer.petitionId,
    );
    const terms =
      matter?.choices
        .filter(
          (k: { available?: boolean; reason?: string }) =>
            k.available !== false && !k.reason,
        )
        .map((k: { label: string }) => k.label) ?? [];
    pending = true;
    let answer: string;
    try {
      answer = await ask(env, model.id, {
        question: offer.question,
        advisor: advisor.name,
        office: advisor.role,
        matter: matter?.title ?? "General counsel",
        terms,
        week: state.week,
      });
    } catch {
      return {
        source: "rules",
        notice:
          "The second opinion could not be obtained. The written advice still stands.",
      };
    } finally {
      pending = false;
    }
    const minute: Minute = {
      id,
      advisor: advisor.id,
      question: offer.question,
      week: state.week,
      answer,
      source: "model",
    };
    book.write({ ...prior, messages: [...prior.messages, minute].slice(-30) });
    return { source: minute.source, answer };
  });
  return app;
}
