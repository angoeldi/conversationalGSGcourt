import { test } from "node:test";
import assert from "node:assert/strict";
import { createGame } from "../../../packages/engine/src/westminster/game.js";
import { speak, audience } from "../../../packages/engine/src/westminster/england/audience.js";
import { counselBrief, offices } from "../../../packages/engine/src/westminster/england/privy.js";
import { writtenCounsel } from "../../../packages/engine/src/westminster/england/counsel.js";
const start = () => speak(createGame(), "Skip tutorial");
const step = (s, ...qs) => qs.reduce(speak, s);
const lines = (s) => audience(s).lines;
const last = (s) => lines(s).at(-1);
test("an unsolicited hearing survives reload, checks by name and respects a departing officer", () => {
  const s = start();
  assert.deepEqual(
    lines(s).map((l) => l.who),
    ["visitor", "bray", "stanley"],
  );
  assert.match(last(s).text, /Bray/);
  assert.equal(s.conversation.claims.bray.id, "levy");
  assert.equal(s.conversation.claims.stanley.id, "audit");
  assert(!JSON.stringify(audience(s)).includes('"hidden"'));
  const old = structuredClone(s);
  delete old.conversation.debated;
  old.conversation.claims = {};
  old.conversation.lines = lines(old).slice(0, 1);
  old.conversation.lead = "bray";
  const before = structuredClone(old);
  assert.equal(audience(old).lines.length, 3);
  assert.deepEqual(old, before);
  const checked = speak(old, "Check Stanley’s claim");
  assert.match(last(checked).text, /contradict Stanley/);
  assert.equal(checked.relationships.stanley.wrong, 1);
  const draft = speak(s, "Follow Bray's proposal");
  assert.equal(draft.conversation.draft, "levy");
  assert.equal(last(draft).report.title, "Before the seal");
  const approved = step(draft, "Entrust it to Bray", "Seal it");
  assert.equal(audience(approved).focus, "1-breton");
  assert.equal(approved.relationships.bray.accepted, 1);
  assert.equal(approved.relationships.stanley.refused, 1);
  assert(
    !lines(approved)
      .slice(
        lines(approved).findIndex((l) =>
          l.text.includes("Letters from Brittany"),
        ),
      )
      .some((l) => l.who === "bray"),
  );
  const receipt = lines(approved).find((l) =>
    l.report?.title.startsWith("Under seal"),
  );
  assert.match(receipt.report.detail, /42,000 → £46,200/);
  assert.match(receipt.report.detail, /18 → 24/);
  assert.equal(receipt.report.siteId, "london");
  assert.deepEqual(
    audience(JSON.parse(JSON.stringify(approved))),
    audience(approved),
  );
});
test("a witness prompts fresh advice and an interested man can cite a genuine earlier ruling", () => {
  const s = step(start(), "Call a witness", "Which bale went back?");
  assert.equal(last(s).report.title, "After testimony");
  const sealed = step(s, "Fine the clerk", "Seal it");
  assert.equal(sealed.rulings[0].choiceId, "under-oath");
  const past = lines(sealed).find((l) =>
    l.report?.detail.includes("Precedent ·"),
  );
  assert.ok(past.text.includes(sealed.rulings[0].label));
  assert.match(past.report.detail, /county gentlemen −?[-]4/);
  assert.equal(sealed.siteMetrics.london.unrest, 16);
});
test("local paraphrases produce reversible drafts, questions and conflicting instructions never commit", () => {
  const initial = start();
  for (const [q, course] of [
    ["Investigate the missing bale", "audit"],
    ["Make the merchants pay", "levy"],
    ["I agree with Stanley", "audit"],
    ["Spare the merchants", "audit"],
    ["Hire two clerks", "audit"],
    ["Raise some money", "levy"],
  ]) {
    const s = speak(initial, q);
    assert.equal(s.conversation.draft, course, q);
    assert.equal(s.rulings.length, 0);
    assert.equal(s.conversation.offer, null);
  }
  for (const q of [
    "Do not tax the merchants",
    "I agree with Bray and Stanley",
    "Hire two clerks or tax the merchants",
    "Would you levy the cargoes?",
    "seal it?",
    "Which one benefits the merchants?",
    "How can we earn more money?",
  ]) {
    const s = speak(initial, q);
    assert(!s.conversation.draft, q);
    assert.equal(s.conversation.offer, null, q);
  }
  assert.match(
    last(speak(initial, "Which one benefits the merchants?")).text,
    /Audit/,
  );
  assert.match(
    last(speak(initial, "How can we earn more money?")).text,
    /Levy/,
  );
});
test("a novel in-world plan can offer a separate opinion without exposing private debate data or changing the game", () => {
  const q =
    "Suppose the guild and priory shared custody of a bridge chest. Could a jury rotate its two keys between their wardens?";
  const s = speak(start(), q);
  assert.equal(s.conversation.offer.question, q);
  assert.equal(writtenCounsel(s, s.conversation.offer).kind, "unforeseen");
  assert(last(s).report.offer);
  const brief = counselBrief(s, "stanley", "1-wool");
  assert.equal(brief.positions.length, 2);
  assert(!JSON.stringify(brief).includes(q));
  assert(!JSON.stringify(brief).includes("hidden"));
  assert.equal(s.rulings.length, 0);
  assert.equal(speak(s, "Show my options").conversation.offer, null);
});
test("forty sittings run without calling the next petitioner, duplicate councillor speeches or numeric modifiers in dialogue", () => {
  let s = start();
  const speeches = new Set();
  let objections = 0,
    interjections = 0;
  function inspect(seq) {
    for (const l of seq) {
      if (l.who === "you") continue;
      assert.doesNotMatch(
        l.text,
        /[+−-]£?\d|\d+%|\/100|\d+ standing|undefined|NaN/,
        l.text,
      );
      if (offices[l.who]) {
        assert(!speeches.has(l.text), l.text);
        speeches.add(l.text);
      }
      if (l.report?.title === "Objection") objections++;
      if (l.report?.title === "Before the seal") interjections++;
    }
  }
  function tell(q) {
    const at = s.conversation.serial;
    s = speak(s, q);
    inspect(lines(s).filter((l) => l.n > at));
  }
  inspect(lines(s));
  for (let i = 1; i <= 40; i++) {
    for (const p of s.petitions) {
      assert.equal(audience(s).focus, p.id);
      tell("Show my options");
      tell(audience(s).prompts[0]);
      tell("Seal it");
    }
    tell("Close the sitting");
    tell("Advance one week");
  }
  assert.equal(s.rulings.length, 108);
  assert.equal(s.status, "complete");
  assert(objections > 70 && interjections > 12 && interjections < 75);
  assert.equal(s.history.length, 41);
});
