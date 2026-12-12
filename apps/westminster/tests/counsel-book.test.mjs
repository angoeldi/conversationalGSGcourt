import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createGame,
  advisors,
  decide,
  advanceWeek,
} from "../../../packages/engine/src/westminster/game.js";
import {
  counselTopics,
  suggestedQuestions,
} from "../../../packages/engine/src/westminster/england/counsel-topics.js";
import { localRolls } from "../../../packages/engine/src/westminster/england/witnesses.js";
import {
  writtenCounsel,
  readQuestion,
} from "../../../packages/engine/src/westminster/england/counsel.js";

const state = createGame();
const opinion = (question, extra = {}) =>
  writtenCounsel(state, { question, advisor: "bray", ...extra });

test("every published conversation starter is a written question with a state-valid answer", () => {
  for (const advisor of advisors) {
    const options = suggestedQuestions(advisor.id);
    assert.ok(options.length >= 5);
    for (const [id, [, question]] of Object.entries(counselTopics)) {
      const r = opinion(question, { advisor: advisor.id, topicId: id });
      assert.equal(r.kind, "written");
      assert.equal(r.topic, id);
      assert.ok(r.answer.trim().length > 35, id);
      assert.doesNotMatch(
        r.answer,
        /undefined|NaN|\[object Object\]/,
        advisor.id + " / " + id,
      );
    }
  }
});
test("free phrasing can find places, actual rulings, costs, social interests and precedents", () => {
  assert.match(opinion("How fares the treasury?").answer, /42,000/);
  assert.equal(opinion("Which one is cheapest?").topic, "costs");
  assert.equal(
    opinion("Who would gain the trust of the Commons?").topic,
    "estates",
  );
  assert.equal(opinion("Have we dealt with this before?").kind, "written");
  assert.match(opinion("What is prosperity like in Truro?").answer, /Truro/);
  const option = state.petitions[0].choices[0];
  assert.match(
    opinion("What if I choose “" + option.label + "”?").answer,
    new RegExp(option.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
  );
  assert.match(
    opinion("Does asking for counsel use API credits?").answer,
    /no API credit/,
  );
});
test("advice follows actual settled decisions and commissions, and offices express distinct judgements", () => {
  assert.notEqual(
    opinion("How much coin is free?").answer,
    opinion("How much coin is free?", { advisor: "morton" }).answer,
  );
  let next = state;
  const p = next.petitions[0];
  const job = p.choices.find((c) => /weeks.*completion/.test(c.effectLabel));
  const choice = job ?? p.choices.find((c) => c.available);
  next = decide(next, p.id, choice.id);
  const sealed = writtenCounsel(next, {
    advisor: "bray",
    question: "Compare my options",
    petitionId: p.id,
  });
  assert.match(sealed.answer, /sealed/i);
  if (job)
    assert.ok(
      writtenCounsel(next, {
        advisor: "bray",
        question: "Which works are ongoing?",
      }).answer.includes(next.operations[0].title),
    );
  for (const pending of next.petitions.filter((p) => !p.decision))
    next = decide(
      next,
      pending.id,
      pending.choices.find((c) => c.available).id,
    );
  next = advanceWeek(next);
  assert.ok(
    writtenCounsel(next, {
      advisor: "bray",
      question: "How much income did we collect?",
    }).answer.includes("sitting 1"),
  );
});
test("unforeseen requires a concrete, in-world counterfactual; novel text alone stays local", () => {
  const q =
    "Suppose the guild and priory shared custody of a bridge chest. Could a jury rotate its two keys between their wardens?";
  assert.equal(opinion(q).kind, "unforeseen");
  for (const question of [
    "Suppose we spend some money?",
    "What about the treasury?",
    "Could a computer balance the Crown's rotating lottery?",
    "Share a haiku with me",
    "What if I wait?",
  ]) {
    assert.equal(readQuestion(state, { question }).kind, "written", question);
  }
  assert.equal(opinion(q, { topicId: "receipts" }).kind, "written");
});

test("named witnesses and all their prepared cross-questions use the recorded testimony", () => {
  for (const roll of Object.values(localRolls))
    for (const witness of roll.witnesses) {
      const followup = opinion(witness.question);
      assert.equal(followup.kind, "written");
      assert.ok(followup.answer.includes(witness.answer), witness.name);
      const entry = opinion("Who is " + witness.name + "?");
      assert.equal(entry.topic, "testimony");
      assert.ok(entry.answer.includes(witness.statement));
    }
});
