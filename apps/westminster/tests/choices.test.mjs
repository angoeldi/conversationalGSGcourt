import { test } from "node:test";
import assert from "node:assert/strict";
import { createGame } from "../../../packages/engine/src/westminster/game.js";
import {
  speak,
  audience,
  rehearse,
  openHearing,
} from "../../../packages/engine/src/westminster/england/audience.js";
import { inquiry } from "../../../packages/engine/src/westminster/england/claimant.js";

const start = () => speak(createGame(), "Skip tutorial");
const run = (s, ...qs) => qs.reduce(speak, s);
const saved = (s) => JSON.parse(JSON.stringify(s));
const view = audience;
const last = (s) => view(s).lines.at(-1).text;
function unsigned(s) {
  const { conversation, school, ...data } = s;
  return data;
}
function expectOrder(s, draft, officer = null, promise = null) {
  assert.equal(s.conversation.draft, draft);
  assert.equal(s.conversation.officer, officer);
  assert.equal(s.conversation.promise, promise);
}

test("belief after a contradiction proposes that man’s actual course without changing the evidence", () => {
  const court = start(),
    checked = speak(court, "Check Stanley’s claim");
  assert.equal(view(checked).stage, "dispute");
  assert(view(checked).prompts.includes("Trust Stanley anyway"));
  for (const word of [
    "Trust Stanley anyway",
    "I'll believe him",
    "I still believe him",
    "I know he lied, but I trust him anyway",
    "I choose to believe Stanley",
    "I want to go with him",
    "I'll take his advice",
    "I give him the benefit of the doubt",
    "Do what he says",
  ]) {
    const proposed = speak(saved(checked), word);
    expectOrder(proposed, "audit");
    assert.equal(proposed.conversation.backed, "stanley", word);
    assert.equal(proposed.relationships.stanley.wrong, 1);
    assert.equal(proposed.relationships.stanley.accepted, 0);
    assert.equal(proposed.rulings.length, 0);
  }
  const accepted = run(checked, "I believe him", "Seal it");
  assert.equal(accepted.relationships.stanley.accepted, 1);
  assert.equal(accepted.relationships.stanley.last.stoodBy, true);
  assert.equal(accepted.relationships.stanley.wrong, 1);
  assert.equal(accepted.rulings[0].choiceId, "audit");
  assert.equal(accepted.operations[0].totalBudget, 1600);
  const other = run(
    checked,
    "Trust Stanley anyway",
    "Change my mind",
    "Levy the next wool cargoes",
    "Seal it",
  );
  assert.equal(other.relationships.stanley.refused, 1);
  assert(!other.relationships.stanley.last.stoodBy);
  for (const word of [
    "Should I believe him?",
    "Do not trust him",
    "I disagree with him",
    "I don't believe him",
    "Believe him?",
    "Trust Bray or Stanley",
    "I believe the clerk",
    "Let it pass",
  ])
    expectOrder(speak(checked, word), null);
});
test("pronouns use the subject checked even in a previous version’s save, not the last interjection", () => {
  const checked = run(start(), "Check Bray’s claim");
  checked.conversation.stance = "stanley";
  assert.equal(view(checked).prompts[0], "Follow Bray");
  for (const word of [
    "Follow him",
    "I trust him",
    "I agree with him",
    "I will follow his advice",
  ])
    expectOrder(speak(checked, word), "levy");
  const old = run(start(), "Follow Stanley", "Check Stanley’s claim");
  assert.equal(view(old).stage, "dispute");
  assert(view(old).prompts.includes("Return to draft"));
  const rebuked = speak(old, "Correct him in public");
  expectOrder(rebuked, "audit");
  assert.equal(rebuked.relationships.stanley.corrections, 1);
  assert.equal(speak(rebuked, "Return to draft").conversation.stage, "draft");
});
test("picker shortcuts use the visible context and every list has a way out", () => {
  const s = start();
  assert.equal(
    run(s, "Who is waiting?", "2").conversation.focus,
    s.petitions[1].id,
  );
  assert.equal(run(s, "Who is here?", "first").conversation.lead, "morton");
  assert.equal(run(s, "Who is here?", "Ask John").conversation.lead, "morton");
  expectOrder(run(s, "Show my options", "first"), "levy");
  expectOrder(run(s, "Show my options", "the second one"), "audit");
  const assigned = run(s, "Raise money", "Who should carry it out?");
  for (const q of ["2", "Bray", "Reginald Bray", "Sir Bray", "Choose Bray"])
    expectOrder(speak(assigned, q), "levy", "bray");
  for (const q of [
    "Never Stanley",
    "Why Bray",
    "Not Bray",
    "I will not entrust this to Bray",
    "Maybe assign Bray or Morton",
    "Should I assign Bray?",
    "Dismiss Bray",
  ])
    expectOrder(speak(assigned, q), "levy");
  const witness = run(s, "Call a witness", "first");
  assert.equal(witness.examination.question, "terms");
  expectOrder(speak(witness, "I believe her"), "under-oath");
  expectOrder(speak(witness, "Follow Stanley"), "audit");
  assert.match(view(run(s, "Dismiss Bray")).lines.at(-2).text, /Bray bows/);
});
test("detours preserve the order, officer and pledge until they are explicitly changed", () => {
  const d = run(
    start(),
    "Follow Bray",
    "Bargain with the merchants",
    "Who should carry it out?",
    "Bray",
  );
  for (const q of [
    "Show my options",
    "Who is here?",
    "Who is waiting?",
    "Call a witness",
    "Close the sitting",
    "Change officer",
    "Ask Morton",
    "Check Stanley’s claim",
  ]) {
    const x = speak(d, q);
    expectOrder(x, "levy", "bray", "merchants");
    const y = speak(saved(x), "Back");
    expectOrder(y, "levy", "bray", "merchants");
    assert.equal(view(y).stage, "draft", q);
  }
  for (const q of [
    "Seal it?",
    "Do it",
    "Agreed",
    "please send instructions",
    "Grant the merchants priority?",
    "Request an audience for the clergy?",
    "Write to Bruges?",
    "Bargain with the merchants?",
    "Entrust it to Stanley?",
  ]) {
    const x = speak(d, q);
    expectOrder(x, "levy", "bray", "merchants");
    assert.deepEqual(unsigned(x), unsigned(d), q);
  }
  const changed = run(d, "Unassign Bray", "Withdraw bargain");
  expectOrder(changed, "levy");
  for (const q of [
    "Change my mind",
    "I changed my mind",
    "I want to cancel my order",
    "Please withdraw the order",
  ])
    expectOrder(speak(d, q), null);
  const x = run(d, "Who is waiting?", "Seal it");
  assert.equal(x.rulings[0].choiceId, "levy");
  assert.equal(x.errand.advisor, "bray");
  assert.equal(x.pledge.factionId, "merchants");
});
test("private business has accurate prices and can be left and resumed without losing either draft", () => {
  const d = run(
    start(),
    "Follow Bray",
    "Bargain with the merchants",
    "Entrust it to Bray",
  );
  const terms = run(d, "Private inquiry", "Show my options");
  assert.doesNotMatch(last(terms), /insufficient/i);
  const q = inquiry(terms).choices[0];
  const x = run(terms, q.label, "Who is here?", "Summon Morton");
  expectOrder(x, q.id);
  assert(view(x).prompts.includes("Set this aside"));
  const y = run(saved(x), "Set this aside");
  expectOrder(y, "levy", "bray", "merchants");
  assert.equal(view(y).focus, "1-wool");
  const z = run(openHearing(y, "secret"), "Seal it");
  assert.equal(inquiry(z).entry, undefined);
  expectOrder(z, q.id);
  const back = run(z, "Send instructions");
  assert.equal(back.inquiry[0].id, q.id);
  expectOrder(back, "levy", "bray", "merchants");
  assert.equal(back.rulings.length, 0);
});
test("a separate seal can consume the only commission or pledge without trapping the earlier draft", () => {
  const d = run(
    start(),
    "Follow Bray",
    "Bargain with the merchants",
    "Entrust it to Bray",
  );
  const away = run(
    d,
    "Letters from Brittany",
    "first",
    "Entrust it to Denys",
    "Seal it",
  );
  expectOrder(away, "levy", null, "merchants");
  assert.equal(away.errand.advisor, "denys");
  assert.equal(speak(away, "Seal it").rulings.length, 2);
  const pledged = run(
    d,
    "A petition from the tinners",
    "first",
    "Bargain with the gentry",
    "Seal it",
  );
  expectOrder(pledged, "levy", "bray", null);
  assert.equal(pledged.pledge.factionId, "gentry");
  assert.equal(speak(pledged, "Seal it").rulings.length, 2);
});
test("the lesson accepts taking either side, keeps questions reversible and returns to the pending matter", () => {
  const d = run(start(), "Follow Stanley");
  const t = run(rehearse(d), "Bray, what happened?", "Hear the widow");
  for (const [q, refund] of [
    ["I believe her", true],
    ["I trust Bray", false],
    ["Spare the collector", false],
    ["Return her penny", true],
    ["Keep the toll", false],
  ]) {
    const n = run(t, q, "Seal it?");
    assert.equal(n.school.step, 3, q);
    assert.equal(n.school.refund, refund, q);
    assert.deepEqual(run(n, "Seal in practice", "Enter court"), d);
  }
});
