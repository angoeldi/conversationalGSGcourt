import test from "node:test";
import assert from "node:assert/strict";
import {
  advisors,
  sites,
  createGame,
  advanceWeek,
  decide,
  councilAdvice,
  advisorContext,
  availableFunds,
  committedFunds,
  campaignPapers,
  CAMPAIGN_WEEKS,
  normalizeGame,
  prioritizeConstituency,
  precedents,
} from "../../../packages/engine/src/westminster/game.js";

function sealRemaining(
  state,
  pick = (petition) => petition.choices.find((choice) => choice.available),
) {
  for (const { id } of state.petitions) {
    const current = state.petitions.find((p) => p.id === id);
    if (!current.decision) state = decide(state, id, pick(current).id);
  }
  return state;
}

test("the opening sitting preserves the scenario and does not mutate an earlier save", () => {
  const start = createGame();
  assert.equal(start.week, 1);
  assert.equal(start.date, "1492-08-01");
  assert.equal(start.stats.treasury, 42000);
  const changed = decide(start, start.petitions[0].id, "levy");
  assert.equal(start.stats.treasury, 42000);
  assert.equal(start.petitions[0].decision, null);
  assert.equal(changed.stats.treasury, 46200);
  assert.equal(changed.siteMetrics.london.unrest, 24);
  assert.equal(changed.chronicle[0].effects.treasury, 4200);
  assert.throws(
    () => decide(changed, changed.petitions[0].id, "levy"),
    /already/,
  );
  assert.throws(
    () => decide(start, start.petitions[0].id, "made-up"),
    /Select/,
  );
  assert.throws(() => advanceWeek(start), /Seal/);
  assert.throws(() => createGame(NaN), /seed/);
});

test("a commission reserves the entire budget, pays instalments and completes exactly once", () => {
  let state = createGame(7);
  const original = state.petitions[0].id;
  state = decide(state, original, "audit");
  assert.equal(state.stats.treasury, 42000);
  assert.equal(availableFunds(state), 40400);
  assert.equal(committedFunds(state), 1600);
  const withoutNewWorks = (p) =>
    p.choices.find((c) => c.available && !c.effectLabel.includes("weeks")) ||
    p.choices.find((c) => c.available);
  state = advanceWeek(sealRemaining(state, withoutNewWorks));
  assert.equal(state.week, 2);
  assert.equal(state.date, "1492-08-08");
  assert.throws(() => decide(state, original, "audit"), /no longer/);
  assert.equal(committedFunds(state), 800);
  assert.equal(state.lastAccount.projects, 800);
  assert.equal(state.petitions[1].previous.label, "Audit the customs books");
  assert.match(state.petitions[1].summary, /missing seals/);
  state = advanceWeek(sealRemaining(state, withoutNewWorks));
  assert.equal(committedFunds(state), 0);
  const completion = state.chronicle.filter((e) => e.type === "completion");
  assert.equal(completion.length, 1);
  assert.equal(completion[0].effects.treasury, 3700);
  assert.equal(state.lastAccount.projects, 800);
});

test("cash reserved for another warrant cannot be promised again, and insolvency has a playable ruling", () => {
  let state = createGame();
  state.stats.treasury = 1650;
  state = decide(state, state.petitions[0].id, "audit");
  const petition = state.petitions[1];
  assert.equal(petition.choices.find((c) => c.id === "joint").available, false);
  assert.throws(() => decide(state, petition.id, "joint"), /uncommitted funds/);
  assert.throws(() => decide(state, petition.id, "adjourn"), /Select/);
  state = advanceWeek(sealRemaining(state));
  state.stats.treasury = committedFunds(state);
  assert.throws(
    () => decide(state, state.petitions[0].id, "rebuild"),
    /uncommitted funds/,
  );
  state = decide(state, state.petitions[0].id, "adjourn");
  assert.equal(state.petitions[0].decision.label, "Adjourn for lack of funds");
  state = advanceWeek(sealRemaining(state));
  assert.ok(availableFunds(state) >= 0);
});

test("campaign data, weekly balance sheets, append-only decisions and complete endings survive replay", () => {
  function play(seed, policy) {
    let state = createGame(seed);
    const names = new Set();
    while (state.status === "active") {
      assert.ok(
        state.petitions.length > 0,
        "Every sitting must offer a live case",
      );
      for (const p of state.petitions) {
        assert.equal(names.has(p.title), false);
        names.add(p.title);
        assert.ok(sites.some((s) => s.id === p.siteId));
        assert.ok(advisors.some((a) => a.id === p.advisorId));
      }
      const settled = sealRemaining(state, policy);
      state = advanceWeek(settled);
      assert.equal(
        state.lastAccount.ordinaryNet,
        state.lastAccount.receipts -
          state.lastAccount.household -
          state.lastAccount.debtService,
      );
      const account = state.lastAccount;
      assert.equal(
        account.net,
        account.rulingsNet +
          account.ordinaryNet +
          account.deficit -
          account.projects +
          account.commissionReceipts +
          account.dispatchNet,
      );
      assert.equal(
        account.closingBalance,
        account.openingBalance + account.net,
      );
      assert.equal(account.closingBalance, state.stats.treasury);
      assert.ok(availableFunds(state) >= 0);
      for (const s of Object.values(state.siteMetrics))
        for (const value of Object.values(s))
          assert.ok(value >= 0 && value <= 100);
    }
    assert.equal(state.week, CAMPAIGN_WEEKS);
    assert.equal(state.history.length, CAMPAIGN_WEEKS + 1);
    assert.ok(state.rulings.length >= 98);
    assert.ok(
      state.chronicle.some(
        (e) => e.type === "season" && e.title.includes("Winter"),
      ),
    );
    assert.ok(
      state.chronicle.some(
        (e) => e.type === "season" && e.title.includes("Spring"),
      ),
    );
    assert.equal(state.operations.length, 0);
    assert.equal(names.size, state.rulings.length);
    assert.equal(
      state.ending.achieved,
      state.mandate.filter((m) => m.met).length,
    );
    assert.throws(() => advanceWeek(state), /closed/);
    return state;
  }
  const first = (p) => p.choices.find((c) => c.available);
  const last = (p) => p.choices.filter((c) => c.available).at(-1);
  const a = play(1492, first);
  assert.deepEqual(JSON.parse(JSON.stringify(a)), play(1492, first));
  assert.notDeepEqual(a.stats, play(1492, last).stats);
  assert.notDeepEqual(a.history, play(6310, first).history);
});

test("advisors receive distinct estimates and give bounded, read-only counsel", () => {
  const state = createGame();
  const p = state.petitions[0];
  const snapshot = JSON.stringify(state);
  const bray = advisorContext(state, "bray", p.id);
  assert.notEqual(
    bray.personalReport,
    advisorContext(state, "morton", p.id).personalReport,
  );
  assert.equal(bray.petition.title, p.title);
  assert.equal(bray.petition.options.length, 2);
  assert.equal(Object.hasOwn(bray, "seed"), false);
  assert.match(
    councilAdvice(state, "bray", "Can we afford this?", p.id),
    /£42,000/,
  );
  assert.match(
    councilAdvice(state, "morton", "What is our mandate?", p.id),
    /sitting 40/,
  );
  assert.match(
    councilAdvice(state, "daubeney", "Your view?", p.id),
    /my counsel/,
  );
  assert.throws(() => advisorContext(state, "guest", p.id), /Choose/);
  assert.throws(() => advisorContext(state, "bray", "missing"), /no longer/);
  assert.equal(JSON.stringify(state), snapshot);
});

test("a legacy sitting keeps its seals, warrants and original three hearings; a closed reign keeps its ending", () => {
  const old = createGame(72);
  old.version = 1;
  old.petitions = old.petitions.slice(0, 3);
  old.petitions.forEach((p) => {
    delete p.paperId;
    delete p.factionId;
    delete p.petitioner;
  });
  delete old.constituencies;
  delete old.campaignWeeks;
  const roll = old.petitions[0];
  roll.decision = { choiceId: "audit", label: "Audit the customs books" };
  old.rulings = [
    {
      paperId: "wool",
      petitionId: roll.id,
      choiceId: "audit",
      week: 1,
      title: roll.title,
      label: roll.decision.label,
      entryId: "entry-1",
    },
  ];
  old.operations = [
    {
      id: "1-wool-work",
      title: "Audit of the wool customs",
      siteId: "london",
      remainingWeeks: 2,
      remainingBudget: 1600,
      totalWeeks: 2,
      totalBudget: 1600,
      effects: { treasury: 3700 },
      startedWeek: 1,
    },
  ];
  const before = JSON.stringify(old);
  const active = normalizeGame(old);
  assert.equal(active.version, 2);
  assert.equal(active.campaignWeeks, 40);
  assert.equal(active.petitions.length, 3);
  assert.equal(
    active.siteMetrics.hull.prosperity,
    sites.find((s) => s.id === "hull").prosperity,
  );
  assert.deepEqual(active.operations, old.operations);
  assert.deepEqual(active.chronicle, old.chronicle);
  assert.equal(active.petitions[0].decision.choiceId, "audit");
  assert.equal(
    active.constituencies.find((c) => c.id === "merchants").standing,
    55,
  );
  assert.equal(normalizeGame(active), active);
  assert.equal(JSON.stringify(old), before);
  assert.throws(() => decide(old, roll.id, "levy"), /already/);
  assert.equal(advanceWeek(sealRemaining(old)).week, 2);
  const priorEnding = {
    title: "A steady autumn",
    summary: "A preserved settlement.",
    achieved: 2,
    total: 3,
  };
  const closed = {
    ...old,
    week: 12,
    status: "complete",
    ending: priorEnding,
    mandate: old.mandate.slice(0, 3),
  };
  const archive = normalizeGame(closed);
  assert.equal(archive.campaignWeeks, 12);
  assert.equal(archive.mandate.length, 3);
  assert.deepEqual(archive.ending, priorEnding);
  assert.throws(() => advanceWeek(archive), /closed/);
});

test("sealing a ruling changes the displayed constituencies and a requested hearing competes for the next docket", () => {
  let first = createGame(823);
  assert.ok(
    first.petitions.some(
      (p) => !["london", "brittany", "cornwall"].includes(p.siteId),
    ),
  );
  const flagged = prioritizeConstituency(first, "church");
  assert.equal(first.priority, null);
  assert.equal(flagged.priority, "church");
  assert.deepEqual(prioritizeConstituency(flagged, null), first);
  assert.throws(() => prioritizeConstituency(first, "unknown"), /constituency/);
  first = decide(flagged, flagged.petitions[0].id, "levy");
  const merchants = first.constituencies.find((c) => c.id === "merchants");
  assert.equal(merchants.standing, 47);
  assert.equal(merchants.trend, -5);
  assert.match(first.chronicle[0].text, /Merchants and staplers/);
  const later = advanceWeek(sealRemaining(first));
  assert.equal(later.priority, null);
  assert.equal(later.audience.factionId, "church");
  assert.equal(later.audience.fulfilled, true);
  assert.ok(
    later.petitions.some(
      (p) => p.factionId === "church" && p.reason.includes("your request"),
    ),
  );
  assert.ok(later.chronicle.some((e) => e.type === "audience"));
  assert.ok(later.constituencies.every((group) => group.trend === 0));
  const last = { ...later, week: 40 };
  assert.throws(() => prioritizeConstituency(last, "church"), /last sitting/);
});

test("the written pool has stable unique paper IDs, valid data, rooted follow-ups and safely completable works", () => {
  const ids = new Set(campaignPapers.map((p) => p.id));
  assert.equal(ids.size, campaignPapers.length);
  const titles = new Set(campaignPapers.map((p) => p.title));
  assert.equal(titles.size, campaignPapers.length);
  assert.ok(campaignPapers.length >= 144);
  const validGroups = new Set(createGame().constituencies.map((g) => g.id));
  for (const paper of campaignPapers) {
    assert.ok(paper.petitioner && validGroups.has(paper.factionId), paper.id);
    assert.ok(
      sites.some((s) => s.id === paper.siteId),
      paper.id,
    );
    assert.ok(
      advisors.some((s) => s.id === paper.advisorId),
      paper.id,
    );
    assert.ok(paper.choices.length >= 2, paper.id);
    if (paper.follow) {
      const parent = campaignPapers.find((p) => p.id === paper.follow);
      if (paper.requiresChoice) {
        assert.ok(
          parent.choices.some((c) => c.id === paper.requiresChoice),
          paper.id,
        );
      } else {
        const texts = parent.choices.map(
          (c) => (paper.responses ?? precedents[paper.id])?.[c.id],
        );
        assert.ok(
          texts.every((s) => typeof s === "string" && s.length > 30),
          paper.id,
        );
        assert.equal(new Set(texts).size, parent.choices.length, paper.id);
      }
    }
    assert.equal(
      new Set(paper.choices.map((c) => c.id)).size,
      paper.choices.length,
      paper.id,
    );
    let ancestor = paper;
    const visited = new Set();
    while (ancestor.follow) {
      assert.ok(!visited.has(ancestor.id), ancestor.id);
      visited.add(ancestor.id);
      ancestor = campaignPapers.find((p) => p.id === ancestor.follow);
      assert.ok(ancestor, paper.id);
    }
    for (const choice of paper.choices) {
      const effectKeys = [
        "treasury",
        "stability",
        "legitimacy",
        "relations",
        "debt",
        "infrastructure",
        "prosperity",
        "unrest",
      ];
      for (const [k, v] of Object.entries(choice.effects))
        assert.ok(effectKeys.includes(k) && Number.isInteger(v), paper.id);
      for (const [k, v] of Object.entries(choice.trust || {}))
        assert.ok(validGroups.has(k) && Number.isInteger(v), paper.id);
      if (choice.work) {
        assert.ok(choice.work.budget > 0 && choice.work.weeks > 0, paper.id);
        for (const k of Object.keys(choice.work.effects))
          assert.ok(effectKeys.includes(k), paper.id);
      }
    }
    if (paper.responses)
      for (const key of Object.keys(paper.responses))
        assert.ok(
          campaignPapers
            .find((p) => p.id === paper.follow)
            ?.choices.some((c) => c.id === key),
          paper.id,
        );
  }
});

test("different warrants cause different named deputations and season changes alter ordinary costs", () => {
  function playBranch(choice) {
    let state = createGame(1492);
    const seen = new Set();
    const periods = new Set();
    while (state.status === "active") {
      state = sealRemaining(state, (p) => {
        const special =
          p.paperId === "calais" &&
          p.choices.find((c) => c.id === choice && c.available);
        return special || p.choices.find((c) => c.available);
      });
      state.rulings.forEach((r) => seen.add(r.paperId));
      periods.add(state.season.id);
      state = advanceWeek(state);
    }
    return { seen, periods, state };
  }
  const built = playBranch("rebuild"),
    leased = playBranch("lease");
  assert.ok(built.seen.has("stage-accounts") && !built.seen.has("leased-gate"));
  assert.ok(
    leased.seen.has("leased-gate") && !leased.seen.has("stage-accounts"),
  );
  assert.deepEqual(
    [...built.periods],
    ["summer", "autumn", "winter", "spring"],
  );
  assert.ok(
    built.state.chronicle.some(
      (e) => e.type === "account" && e.account.household === 4280,
    ),
  );
  assert.ok(
    built.state.chronicle.some(
      (e) => e.type === "account" && e.account.household === 4100,
    ),
  );
});

test("an untouched legacy opening gains the new provincial seat without replacing its original petition IDs or minutes", () => {
  const opening = createGame(1492);
  const original = structuredClone(opening.petitions.slice(0, 3));
  const legacy = {
    ...opening,
    version: 1,
    petitions: original,
    rulings: [],
    operations: [],
  };
  const updated = normalizeGame(legacy);
  assert.equal(updated.petitions.length, 4);
  assert.deepEqual(
    updated.petitions.slice(0, 3).map((p) => [p.id, p.title, p.summary]),
    original.map((p) => [p.id, p.title, p.summary]),
  );
  assert.deepEqual(updated.petitions[3], opening.petitions[3]);
  assert.equal(updated.nextEntry, legacy.nextEntry);
  assert.deepEqual(updated.chronicle, legacy.chronicle);
  assert.deepEqual(updated.stats, legacy.stats);
  assert.deepEqual(normalizeGame(legacy), updated);
});
