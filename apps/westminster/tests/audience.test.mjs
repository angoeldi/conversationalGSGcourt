import { test } from "node:test";
import assert from "node:assert/strict";
import {
  audience,
  speak,
  rehearse,
  openHearing,
} from "../../../packages/engine/src/westminster/england/audience.js";
import {
  createGame,
  availableFunds,
  advanceWeek,
  decide,
} from "../../../packages/engine/src/westminster/game.js";
import { offices, chances, opinion } from "../../../packages/engine/src/westminster/england/privy.js";
import { inquiry } from "../../../packages/engine/src/westminster/england/claimant.js";
import { examinations } from "../../../packages/engine/src/westminster/england/examinations.js";
const enter = (s) => speak(s, "Skip tutorial");
const run = (s, ...messages) => messages.reduce(speak, s);
const last = (s) => audience(s).lines.at(-1).text;
test("existing and new saves land in practice, resume mid-lesson, and can return with all game data intact", () => {
  let fresh = createGame();
  let old = fresh;
  for (const p of fresh.petitions) old = decide(old, p.id, p.choices[0].id);
  old = advanceWeek(old);
  for (const original of [fresh, old]) {
    assert.equal(audience(original).tutorial, true);
    let mid = run(original, "Bray what happened", "Hear the widow");
    assert.equal(audience(mid).step, 2);
    mid = JSON.parse(JSON.stringify(mid));
    let done = run(
      mid,
      "Return her penny",
      "Change my mind",
      "Keep the toll",
      "Seal",
      "Enter court",
    );
    assert.equal(done.school, null);
    const { conversation, school, ...saved } = done;
    assert.deepEqual(saved, original);
    assert.deepEqual(enter(rehearse(done)), done);
  }
});
test("the king can cross-check a biased opinion exactly once and hear a dissenter", () => {
  const s = enter(createGame());
  const a = run(s, "Ask Bray", "Who disagrees?");
  assert.notEqual(a.conversation.lead, "bray");
  assert.notEqual(
    a.conversation.claims.bray.id,
    a.conversation.claims[a.conversation.lead].id,
  );
  const person = Object.keys(offices).find(
    (id) => opinion(s, id, s.petitions[0]).hidden,
  );
  assert.ok(person);
  const b = run(a, "Summon " + person, "Check that claim", "Check that claim");
  assert.match(last(b), /contradict/);
  assert.equal(b.relationships[person].wrong, 1);
  const publicResponse = speak(b, "Correct him in public");
  const privateResponse = speak(b, "Speak to him privately");
  assert.equal(publicResponse.relationships[person].corrections, 1);
  assert.equal(privateResponse.relationships[person].corrections, 0);
  assert.ok(
    chances(publicResponse, person, s.petitions[0]) <
      chances(privateResponse, person, s.petitions[0]),
  );
  assert.equal(b.rulings.length, 0);
  assert.notEqual(
    chances(s, "bray", s.petitions[0]),
    chances(s, "denys", s.petitions[0]),
  );
});
test("questions cannot seal orders, and an officer sent away returns at the close with a permanent record", () => {
  const initial = enter(createGame());
  const draft = run(
    initial,
    "Bray, what do you advise?",
    "Follow your advice",
    "seal it?",
  );
  assert.equal(draft.rulings.length, 0);
  const preview = run(
    initial,
    "Ask Bray",
    "Follow your advice",
    "Who should carry it out?",
    "Entrust it to Bray",
  );
  const sealed = run(preview, "seal it");
  assert.equal(sealed.rulings.length, 1);
  assert.equal(sealed.errand.advisor, "bray");
  const b = run(sealed, "Hear next petition", "Ask Bray");
  assert.match(last(b), /away/);
  let next = b;
  for (let i = 1; i < 4; i++)
    next = run(next, "Show my options", "1", "Seal it", "Hear next petition");
  next = run(next, "Close the sitting", "Advance one week");
  assert.equal(next.week, 2);
  assert.equal(next.errand, undefined);
  assert.equal(next.chronicle.filter((e) => e.type === "return").length, 1);
  assert.equal(next.relationships.bray.accepted, 1);
  assert.equal(
    next.relationships.bray.successes + next.relationships.bray.failures,
    1,
  );
  assert.match(
    audience(run(next, "Hear first petition", "Ask Bray"))
      .lines.map((l) => l.text)
      .join(" "),
    /You trusted me/,
  );
});
test("the whole campaign can be played by speaking, with witness hearings and the private inquiry", () => {
  let s = enter(createGame());
  s = speak(s, "Write to Bruges");
  assert.equal(s.letters[0].provinceId, "bruges");
  let i = 0;
  for (let week = 1; week <= 40; week++) {
    assert.equal(s.week, week);
    if (week !== 1) s = speak(s, "Hear first petition");
    for (const p of s.petitions) {
      assert.equal(audience(s).focus, p.id);
      if (!s.examination && examinations[p.paperId]) {
        s = speak(s, "Call a witness");
        s = speak(s, audience(s).prompts[0]);
        assert.ok(s.examination, p.id);
      }
      s = run(s, "What do you advise?", "Show my options");
      assert.equal(audience(s).stage, "terms", p.id);
      const options = audience(s).prompts;
      s = speak(s, options[i % Math.min(2, options.length - 1)]);
      assert.equal(audience(s).stage, "draft", p.id + " " + last(s));
      if (!s.errand && week % 2 === 1) {
        s = run(s, "Who should carry it out?", "Entrust it to Denys");
      }
      s = speak(s, "Seal it");
      i++;
      assert.equal(s.rulings.length, i, p.id + " " + last(s));
      if (s.petitions.some((v) => !v.decision))
        s = speak(s, "Hear next petition");
    }
    const q = inquiry(s);
    if (!q.entry) {
      s = run(s, "Private inquiry", "Show my options");
      s = speak(s, audience(s).prompts[0]);
      assert.equal(audience(s).stage, "draft", q.title + " " + last(s));
      s = speak(s, "Send instructions");
      assert.ok(inquiry(s).entry, q.title);
    }
    s = run(
      s,
      "Close the sitting",
      week === 40 ? "Conclude campaign" : "Advance one week",
    );
    assert.equal(s.lastAccount.week, week);
    assert.ok(availableFunds(s) >= 0);
    assert.ok(audience(s).lines.length <= 56);
    s = JSON.parse(JSON.stringify(s));
  }
  assert.equal(s.status, "complete");
  assert.equal(s.inquiry.length, 12);
  assert.equal(audience(s).stage, "finished");
  assert.ok(JSON.stringify(s).length < 650000);
});
test("unexpected input is bounded and a new tutorial retains the pending order", () => {
  let s = enter(createGame());
  for (const value of [" ", null, {}, 1, "x".repeat(361)])
    assert.throws(() => speak(s, value));
  assert.throws(() => openHearing(s, "forged"));
  const draft = run(s, "audit the customs books");
  assert.equal(audience(draft).stage, "draft");
  assert.deepEqual(enter(rehearse(draft)), draft);
  assert.equal(draft.rulings.length, 0);
});
