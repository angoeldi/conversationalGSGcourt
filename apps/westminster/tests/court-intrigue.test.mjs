import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createGame,
  decide,
  advanceWeek,
  resolveInquiry,
  examineWitness,
  availableFunds,
  prioritizeConstituency,
  sendProvinceLetter,
  campaignPapers,
} from "../../../packages/engine/src/westminster/game.js";
import { chapters, inquiry, leads } from "../../../packages/engine/src/westminster/england/claimant.js";
import { examinations } from "../../../packages/engine/src/westminster/england/examinations.js";
import { aftermath } from "../../../packages/engine/src/westminster/england/aftermath.js";
import { hearingReplies } from "../../../packages/engine/src/westminster/england/replies.js";
import { sittings } from "../../../packages/engine/src/westminster/campaign.js";
import { PROVINCES } from "../../../packages/engine/src/westminster/world/provinces.js";

function sealAll(s, choose = (choices) => choices[0]) {
  for (const item of s.petitions) {
    if (item.decision) continue;
    const options = s.petitions
      .find((p) => p.id === item.id)
      .choices.filter((c) => c.available);
    s = decide(s, item.id, choose(options).id);
  }
  return s;
}

test("all opening calendar rulings have distinct scenes and every discovered ruling has a unique key", () => {
  const scenes = new Set();
  for (const paper of sittings.flat())
    for (const choice of paper.choices) {
      const scene =
        aftermath[paper.id]?.[choice.id] ||
        hearingReplies[paper.id]?.[choice.id]?.[1];
      assert.ok(scene?.length > 45, paper.id + " / " + choice.id);
      assert.ok(!scenes.has(scene));
      scenes.add(scene);
    }
  assert.equal(scenes.size, 72);
  for (const paper of campaignPapers) {
    assert.ok(!paper.choices.some((c) => c.id === "under-oath"));
  }
});

test("receipts keep the sealed figures and a docket without a concession releases a promise", () => {
  const first = decide(createGame(), "1-wool", "levy");
  const later = decide(first, "1-breton", "joint");
  const receipt = later.chronicle.find((e) => e.petitionId === "1-wool");
  assert.equal(receipt.after.merchants, 47);
  assert.equal(receipt.after.treasury, 46200);
  assert.notEqual(later.constituencies[1].standing, receipt.after.merchants);
  let spring = createGame();
  while (spring.week < 33) spring = advanceWeek(sealAll(spring));
  const promised = sealAll(
    decide(spring, "33-spring-passage", "common", "gentry"),
  );
  const next = advanceWeek(promised);
  assert.equal(next.pledge, undefined);
  const lapse = next.chronicle.find((e) => e.type === "pledge");
  assert.equal(lapse.trust.gentry, -promised.pledge.saved);
  assert.match(next.audience.text, /released/);
});

test("one sworn question opens enforceable new terms or earns public trust", () => {
  const s = createGame();
  assert.throws(() => decide(s, "1-wool", "under-oath"), /Select/);
  assert.throws(() => examineWitness(s, "1-wool", "forged"), /Choose/);
  const a = examineWitness(s, "1-wool", "terms");
  assert.equal(s.petitions[0].choices.length, 2);
  assert.equal(a.petitions[0].choices.length, 3);
  assert.throws(() => examineWitness(a, a.petitions[3].id, "public"), /over/);
  assert.throws(() => examineWitness(a, "1-wool", "terms"), /over/);
  const b = decide(JSON.parse(JSON.stringify(a)), "1-wool", "under-oath");
  assert.equal(b.stats.treasury, 43800);
  assert.equal(b.siteMetrics.london.unrest, 16);
  const next = advanceWeek(sealAll(b));
  assert.match(next.petitions[1].summary, /Agnes/);
  assert.equal(next.examination, undefined);
  const other = examineWitness(s, "1-wool", "public");
  assert.equal(other.constituencies[0].standing, 56);
  assert.throws(() => decide(other, "1-wool", "under-oath"), /Select/);
});

test("a royal promise reserves priority, lasts one sitting and settles once", () => {
  const s = createGame();
  assert.throws(() => decide(s, "1-wool", "levy", "gentry"), /losing/);
  const promised = decide(s, "1-wool", "levy", "merchants");
  assert.equal(promised.priority, "merchants");
  assert.equal(promised.constituencies[1].standing, 52);
  assert.throws(() => prioritizeConstituency(promised, "crafts"), /pledged/);
  assert.throws(() => decide(promised, "1-tin", "remit", "gentry"), /promise/);
  const later = advanceWeek(sealAll(promised));
  assert.equal(later.pledge.due, 2);
  const kept = advanceWeek(
    sealAll(later, (cs) => cs.find((c) => c.trust.merchants > 0) || cs[0]),
  );
  assert.equal(kept.pledge, undefined);
  const ok = kept.chronicle.find((e) => e.type === "pledge");
  assert.equal(ok.trust.merchants, 2);
  assert.equal(
    advanceWeek(sealAll(kept)).chronicle.filter((e) => e.type === "pledge")
      .length,
    1,
  );
  const audit = decide(s, "1-wool", "audit", "gentry");
  const withoutConcession = advanceWeek(sealAll(audit));
  const broken = advanceWeek(
    sealAll(
      withoutConcession,
      (cs) => cs.find((c) => !(c.trust.gentry > 0)) || cs[0],
    ),
  );
  assert.equal(
    broken.chronicle.find((e) => e.type === "pledge").trust.gentry,
    -5,
  );
  assert.equal(
    broken.chronicle.find((e) => e.type === "pledge").effects.legitimacy,
    -3,
  );
});

test("the current chapter enforces its date, evidence, funds and single reply", () => {
  const s = createGame();
  assert.throws(() => resolveInquiry(s, 3, "lodging"), /closed/);
  assert.throws(() => resolveInquiry(s, 1, "prove"), /Choose/);
  const a = resolveInquiry(s, 1, "paper");
  assert.throws(() => resolveInquiry(a, 1, "brother"), /closed/);
  assert.equal(s.inquiry, undefined);
  assert.equal(a.stats.treasury, 41350);
  const week2 = advanceWeek(sealAll(a));
  assert.equal(inquiry(week2).entry.id, "paper");
  const week3 = advanceWeek(sealAll(week2));
  assert.throws(() => resolveInquiry(week3, 3, "match"), /Requires/);
  assert.throws(() => resolveInquiry(week3, 1, "paper"), /closed/);
  assert.equal(inquiry(week3).deadline, 5);
  const poor = decide(s, "1-wool", "audit");
  poor.stats.treasury = 1600;
  assert.equal(availableFunds(poor), 0);
  assert.throws(() => resolveInquiry(poor, 1, "paper"), /expense/);
  assert.equal(inquiry(resolveInquiry(poor, 1, "brother")).clues[0], "purse");
});

test("complete 40 sittings with and without the protected proclamation, testing alternate rulings and mail", () => {
  for (const [id, h] of Object.entries(examinations)) {
    assert.ok(
      campaignPapers.some((p) => p.id === id),
      id,
    );
    assert.ok(h.outcome.length > 35);
  }
  for (const c of chapters) {
    assert.ok(
      PROVINCES.some((p) => p.id === c.siteId),
      c.title,
    );
    for (const choice of c.choices)
      for (const gain of choice.gains) assert.ok(leads[gain]);
  }
  for (const protect of [true, false]) {
    let s = createGame();
    s = sendProvinceLetter(s, "bruges");
    while (s.status === "active") {
      const chapter = inquiry(s);
      if (!chapter.entry) {
        const id = protect
          ? { 1: "brother", 3: "match", 6: "hide", 15: "guest", 39: "prove" }[
              s.week
            ] || chapter.choices[0].id
          : {
              1: "paper",
              3: "open",
              6: "refuse",
              9: "cast",
              12: "name",
              15: "guest",
              18: "tailor",
              22: "return",
              26: "leave",
              30: "decline",
              35: "oath",
              39: "publish",
            }[s.week];
        if (!protect && s.week === 39)
          assert.throws(() => resolveInquiry(s, 39, "prove"), /Requires/);
        s = resolveInquiry(s, chapter.week, id);
      }
      const p = s.petitions.find((p) => examinations[p.paperId]);
      if (p) {
        s = examineWitness(s, p.id, "terms");
        const found = s.petitions
          .find((t) => t.id === p.id)
          .choices.find((c) => c.id === "under-oath");
        assert.ok(found, p.id);
        if (found.available) s = decide(s, p.id, "under-oath");
      }
      s = advanceWeek(sealAll(s));
      assert.equal(s.lastAccount.closingBalance, s.stats.treasury);
      assert.ok(availableFunds(s) >= 0);
      s = JSON.parse(JSON.stringify(s));
    }
    assert.equal(s.inquiry.length, chapters.length);
    assert.match(
      s.ending.inquiry,
      protect ? /confidence/ : /proclamation|informants/,
    );
    assert.ok(JSON.stringify(s).length < 550000);
  }
});
