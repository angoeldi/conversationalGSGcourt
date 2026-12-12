import test from "node:test";
import assert from "node:assert/strict";
import {
  createGame,
  advanceWeek,
  decide,
  sendProvinceLetter,
} from "../../../packages/engine/src/westminster/game.js";
import { PROVINCES } from "../../../packages/engine/src/westminster/world/provinces.js";
import { localAccounts } from "../../../packages/engine/src/westminster/world/local-accounts.js";
import { correspondence } from "../../../packages/engine/src/westminster/world/correspondence.js";
import { readingFor, layers } from "../../../packages/engine/src/westminster/england/atlas-layers.js";
import { writtenCounsel } from "../../../packages/engine/src/westminster/england/counsel.js";

test("ordinary atlas questions draw on local records and historically available letter routes", () => {
  const state = createGame(1492);
  const ask = (question) =>
    writtenCounsel(state, { question, advisor: "bray" });
  const kilwa = ask("What goods are traded in Kilwa?");
  assert.equal(kilwa.kind, "written");
  assert.ok(kilwa.answer.includes(localAccounts.kilwa.statement));
  assert.ok(
    ask("Kilwa: Why wait for the last load?").answer.includes(
      localAccounts.kilwa.questions[0][1],
    ),
  );
  assert.match(
    ask("Could I send a letter to Tenochtitlan?").answer,
    /no correspondence route/,
  );
  assert.match(ask("Could I send a letter to Bruges?").answer, /2 sittings/);
  assert.match(ask("Where is Budj Bim?").answer, /Gunditjmara/);
  assert.notEqual(ask("Which wells supply the parish?").topic, "province");
});

function closeSitting(game) {
  for (const { id } of game.petitions) {
    const p = game.petitions.find((p) => p.id === id);
    if (!p.decision)
      game = decide(game, id, p.choices.find((c) => c.available).id);
  }
  return advanceWeek(game);
}

test("a saved reign can send a timed provincial inquiry and receive it exactly once", () => {
  const old = createGame(1492);
  delete old.letters;
  const sent = sendProvinceLetter(old, "bruges");
  assert.deepEqual(old.letters, undefined);
  assert.equal(sent.letters[0].dueWeek, 3);
  assert.throws(() => sendProvinceLetter(sent, "york"), /bag/);
  assert.throws(() => sendProvinceLetter(sent, "bruges"), /already/);
  let game = closeSitting(sent);
  assert.equal(game.letters[0].receivedWeek, undefined);
  game = sendProvinceLetter(game, "norwich");
  game = closeSitting(game);
  assert.equal(game.letters[0].receivedWeek, 3);
  assert.equal(game.letters[1].receivedWeek, 3);
  assert.equal(
    game.chronicle.filter((e) => e.type === "letter" && e.received).length,
    2,
  );
  game = closeSitting(game);
  assert.equal(
    game.chronicle.filter((e) => e.type === "letter" && e.received).length,
    2,
  );
  assert.throws(
    () => sendProvinceLetter({ ...game, week: 39 }, "venice"),
    /little time/,
  );
  assert.throws(
    () => sendProvinceLetter(game, "tenochtitlan"),
    /no royal correspondent/,
  );
  assert.throws(
    () => sendProvinceLetter(game, "__proto__"),
    /no royal correspondent/,
  );
});

test("local business, authored testimony and crown routes resolve to real catalogue entries", () => {
  const places = new Map(PROVINCES.map((p) => [p.id, p]));
  for (const [id, a] of Object.entries(localAccounts)) {
    assert.ok(places.has(id), id);
    assert.equal(a.questions.length, 2, id);
    assert.equal(
      readingFor(places.get(id), "prosperity").valueLabel,
      a.activity,
    );
  }
  for (const [id, c] of Object.entries(correspondence)) {
    assert.equal(places.get(id).coverage, "regional", id);
    assert.ok(c.weeks > 0);
  }
  for (const layer of ["unrest", "infrastructure", "military"])
    assert.equal(readingFor(places.get("cusco"), layer).known, false);
  const local = readingFor(places.get("kilwa"), "prosperity");
  assert.equal(
    local.color,
    layers.prosperity.legend.find((e) => e.label === "Local trade account")
      .color,
  );
  assert.notEqual(
    readingFor(places.get("calais"), "realm").color,
    readingFor(places.get("brittany"), "realm").color,
  );
});
