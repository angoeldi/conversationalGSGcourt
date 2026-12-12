import { campaignLength, estates } from "./reign.js";

const byEstate = new Map(estates.map((e) => [e.id, e]));
export const estateName = (id) => byEstate.get(id)?.name || "";
export function projectedStanding(state, changes = {}) {
  const actual = {};
  for (const group of state.constituencies) {
    if (!Object.hasOwn(changes, group.id)) continue;
    const delta =
      Math.max(0, Math.min(100, group.standing + changes[group.id])) -
      group.standing;
    if (delta) actual[group.id] = delta;
  }
  return actual;
}
export function changingStandings(state, changes = {}) {
  const actual = projectedStanding(state, changes);
  for (const group of state.constituencies) {
    const delta = actual[group.id] || 0;
    group.standing += delta;
    group.trend += delta;
    group.condition = condition(group.standing);
  }
  return actual;
}
function condition(standing) {
  if (standing < 35) return "Aggrieved";
  if (standing < 48) return "Uneasy";
  if (standing < 62) return "Watchful";
  if (standing < 78) return "Cooperative";
  return "Staunch";
}
export function initialEstates() {
  return estates.map(({ initial, ...group }) => ({
    ...group,
    standing: initial,
    trend: 0,
    condition: condition(initial),
  }));
}
export function standingOf(state, group) {
  return state.constituencies.find((e) => e.id === group).standing;
}
// Use a stable per-paper hash rather than the order of a shuffled global array.
// A new authored case only competes for the docket slots for which it qualifies.
export function lot(seed, week, id) {
  let hash = (2166136261 ^ seed ^ Math.imul(week, 0x85ebca6b)) >>> 0;
  for (const char of id)
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35) >>> 0;
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}

function rated(state, paper, lastRuling) {
  const group = standingOf(state, paper.factionId);
  const local = state.siteMetrics[paper.siteId];
  const recent = state.rulings.filter(
    (r) => state.week - r.week <= 3 && r.siteId === paper.siteId,
  ).length;
  const awaiting = lastRuling
    ? Math.min(23, state.week - lastRuling.week - 2)
    : 0;
  const reasons = [
    {
      score: Math.max(0, 58 - group) * 0.8,
      text: estateName(paper.factionId) + " have pressed for another hearing.",
    },
    {
      score: Math.max(0, local.unrest - 22) * 0.65,
      text: "Local complaints bring this district to the council.",
    },
    {
      score: paper.season ? 10 : 0,
      text: "The season brings this matter before the council.",
    },
    {
      score: lastRuling ? 11 + awaiting / 2 : 0,
      text: "The petitioners return under an earlier ruling.",
    },
    {
      score: paper.requiresChoice ? 43 : 0,
      text: "The terms of an earlier ruling have brought these petitioners back.",
    },
    {
      score:
        state.week === 1 &&
        ![
          "london",
          "york",
          "kent",
          "wessex",
          "cornwall",
          "calais",
          "brittany",
          "normandy",
          "paris",
        ].includes(paper.siteId)
          ? 30
          : 0,
      text: "A provincial deputation has travelled to the opening sitting.",
    },
  ];
  const reason = reasons.reduce((a, b) => (a.score >= b.score ? a : b));
  const noise = lot(state.seed, state.week, paper.id) * 31;
  return {
    paper,
    score: noise + reason.score + awaiting * 0.1 - recent * 8,
    reason:
      reason.score >= 8 ? reason.text : "Admitted on the local petition roll.",
  };
}

/** Recurring council structure, wholly authored business, seeded tie-breaking. */
export function selectDocket(state, originalSittings, library) {
  const settled = new Map(state.rulings.map((r) => [r.paperId, r]));
  const priority = state.priority;
  const selected = (originalSittings[state.week - 1] || []).map((paper) => ({
    paper,
    reason: "Entered on the standing council calendar.",
  }));
  for (const paper of library.filter((p) => p.sitting === state.week)) {
    selected.push({
      paper,
      reason: "Appointed for this sitting of the royal accounts.",
    });
  }
  const candidates = [];
  for (const paper of library) {
    if (settled.has(paper.id) || paper.sitting) continue;
    const past = settled.get(paper.follow);
    if (paper.follow && (!past || state.week - past.week < (paper.delay ?? 2)))
      continue;
    if (paper.requiresChoice && past?.choiceId !== paper.requiresChoice)
      continue;
    if (paper.season && paper.season !== state.season.id) continue;
    candidates.push(rated(state, paper, past));
  }
  const supplemental =
    state.week <= originalSittings.length
      ? 1
      : state.week === campaignLength
        ? 0
        : 2;
  const count = selected.length + supplemental;
  const audience = priority
    ? { factionId: priority, fulfilled: false, text: "" }
    : null;

  while (selected.length < count && candidates.length) {
    const prioritySeat =
      priority &&
      !selected.some((c) => c.paper.factionId === priority) &&
      candidates.some((c) => c.paper.factionId === priority);
    const score = (item) =>
      item.score +
      (prioritySeat && item.paper.factionId === priority ? 1000 : 0) -
      (selected.some((s) => s.paper.siteId === item.paper.siteId) ? 35 : 0) -
      (selected.some((s) => s.paper.factionId === item.paper.factionId)
        ? 12
        : 0);
    let highest = 0;
    for (let i = 1; i < candidates.length; i++)
      if (score(candidates[i]) > score(candidates[highest])) highest = i;
    const [next] = candidates.splice(highest, 1);
    selected.push(next);
  }
  if (audience) {
    const hearing = selected.find((s) => s.paper.factionId === priority);
    audience.fulfilled = !!hearing;
    if (hearing) {
      hearing.reason =
        "Admitted at your request for an audience with " +
        estateName(priority) +
        ".";
      audience.text =
        estateName(priority) +
        " received their audience on “" +
        hearing.paper.title +
        "”.";
    } else {
      audience.text =
        state.week === campaignLength
          ? "The closing warrants filled the final sitting. " +
            estateName(priority) +
            " have no separate hearing."
          : "There is no eligible outstanding petition from " +
            estateName(priority) +
            " for this sitting.";
    }
  }
  return { selected, audience };
}
