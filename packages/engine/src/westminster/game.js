import { advisors, sites, sittings } from "./campaign.js";
import { correspondence } from "./world/correspondence.js";
import { inquiry, legacyOfInquiry, leads } from "./england/claimant.js";
import { examinations } from "./england/examinations.js";
import { aftermath } from "./england/aftermath.js";
import { officerReturn } from "./england/privy.js";
import { englandPetitions } from "./england/petitions.js";
import {
  campaignLength,
  additionalBusiness,
  estates,
  originalPaper,
  seasonFor,
} from "./england/reign.js";
import { dispatches } from "./england/reign-dispatches.js";
import {
  changingStandings,
  projectedStanding,
  estateName,
  initialEstates,
  lot,
  selectDocket,
  standingOf,
} from "./england/reign-docket.js";

const calendar = sittings.map((week) => week.map(originalPaper));
const library = [...englandPetitions, ...additionalBusiness];
const papers = new Map([...calendar.flat(), ...library].map((p) => [p.id, p]));
export const campaignPapers = [...papers.values()];

export { advisors, sites };
export const CAMPAIGN_WEEKS = campaignLength;
export const CAMPAIGN = Object.freeze({
  title: "England, 1492",
  description:
    "Rule as Henry VII from late summer 1492 to spring 1493. Hear petitions from the shires, keep the royal accounts and maintain consent across the realm.",
  sovereign: "Henry VII",
  heir: "Arthur Tudor",
  seat: "Westminster",
  startDate: "1492-08-01",
});

const nationLabels = {
  treasury: "treasury",
  stability: "stability",
  legitimacy: "legitimacy",
  relations: "French relations",
  debt: "debt",
};
const provinceLabels = {
  prosperity: "local prosperity",
  unrest: "local unrest",
  infrastructure: "infrastructure",
};
const clamp = (number, min, max) => Math.min(max, Math.max(min, number));
const pounds = (value) => "£" + Math.abs(value).toLocaleString("en-GB");
const numberWithSign = (value) => (value < 0 ? "−" : "+") + Math.abs(value);
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const average = (values) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;
const foreignSites = new Set(["paris", "brittany", "normandy"]);
const domesticSites = sites
  .filter((site) => !foreignSites.has(site.id))
  .map((site) => site.id);
const emergencyDefer = {
  id: "adjourn",
  label: "Adjourn for lack of funds",
  description:
    "Enter the claim in the roll and discharge this sitting without a settlement.",
  effects: { legitimacy: -3, stability: -2 },
};

// Some settlements change the terms on which the same people return to court.
export const precedents = {
  charter: {
    levy: "Having paid the supplement, the staplers bring receipts and insist the Crown owes them a ceiling on future dues.",
    audit:
      "The customs audit has brought missing seals to light. The staplers offer their own tally in return for predictable dues.",
  },
  envoys: {
    local:
      "The French delegation asks to see the seals England granted the Breton merchants. Its draft letter recognises Henry, but the new trade terms remain vague.",
    joint:
      "The English offer of joint safe-conducts has opened a door in Paris. Its delegation brings a draft letter but leaves the trade terms vague.",
  },
  staple: {
    rebuild:
      "The landing stage is complete. The bottleneck has moved indoors, where bales wait to be weighed before the next crossing.",
    lease:
      "The leased berth is busy, but the counting room was built to serve a single stage. The staple collectors bring proposals for the queue.",
  },
  assay: {
    remit:
      "The township that received relief from its tin dues sends two ingots to Westminster. Each bears a different assay mark despite weighing the same.",
    instal:
      "The first instalment of Cornish tin dues includes two ingots under conflicting assay marks. Collectors and tinners both want a settlement.",
  },
  factors: {
    standards:
      "Two Rouen houses present accounts kept under the weights you sent. They ask to keep factors in England through the winter and offer desks in Rouen to two English merchants.",
    rebate:
      "A Norman factor still carries his receipt for the disputed weighing. His house proposes an exchange of resident factors so that the next quarrel can be settled before the ship sails.",
  },
  bell: {
    bread:
      "A Winchester baker sold his ration of Crown grain at the appointed price. The outer stalls heard no closing bell and kept selling after his stall shut. He brings the cracked bell to the wardens.",
    roof: "The granary carpenters can hear the market bell from the roof. The carters waiting at the far end of the market cannot. The wardens show the crack and ask how to signal the close of trade.",
  },
  salt: {
    local:
      "Breton carriers lay their English safe-conduct beside a short barrel of salt. The port officer accepts their right to land. The dispute is over who shall judge the measure.",
    joint:
      "A salt cargo arrives with the two chancery seals in order and several barrels below measure. The Breton factor asks whether a safe-conduct given by two shores also deserves a hearing by both.",
  },
  ledgers: {
    grant:
      "A stapler comes to pay the dues fixed by his new charter. The household clerk and the Exchequer quote him different sums. Both can produce a bound register.",
    bond: "The merchants' bond appears in two registers, once as money received and once as money still to collect. Neither office will cross out an entry without the King's warrant.",
  },
  casks: {
    clerks:
      "The new counting clerks at Calais have entered every outward cask, even the empty ones going home. The coopers ask whether they must pay again to recover their own barrels.",
    scales:
      "Calais coopers have cleared a bay for the second weighing station. It was full of English casks. They can ship them home at the next tide if the collector will settle the charge.",
  },
  parchment: {
    terms:
      "The clerks have drawn up the fee schedule requested by the King. There is good vellum for one sealed copy. Both chanceries claim the right to take it home.",
    receive:
      "The letters exchanged with France differ by a line in the margin. Neither clerk alleges bad faith. Both want enough vellum to make matching records before the next audience.",
  },
  mill: {
    bread:
      "Winchester households have bought the Crown grain at the fixed price. At the mill they find the wheel split and a queue of sacks waiting in the rain. Grain is of little use to them whole.",
    roof: "The Winchester granary wardens have accounted for the roof. Now they bring a broken spoke from the mill below it. Sound grain still has to travel half a day to be ground.",
  },
  letters: {
    exchange:
      "One of the factors you admitted for the winter has two desks and no reliable post between them. His letter from Rouen arrived five weeks late. Both ports offer to mark a regular sailing.",
    fee: "A Rouen factor paid the entry fee and sent the receipt to his house. Five weeks passed before it arrived. He returns with the English port clerk to ask for a regular packet.",
  },
  frost: {
    assayhouse:
      "The Cornish receiver points to the assay house as a reason to put winter grain under a single lock. Outlying villages say metal can wait for a cart and a household without bread cannot.",
    swear:
      "Two sworn assayers have put their seals to the villages' grain tallies. The villages ask to keep their shares near home. The county receiver still wants all the keys and sacks in town.",
  },
  articles: {
    pay: "Calais and Rouen each send back one of the counterparts you paid to have copied. The seals match. The merchants ask for the same certainty about the fees they will pay until spring.",
    extract:
      "The short extracts have reached both ports. Calais and Rouen each read the line about fees differently. Their merchants return one agreed schedule for the King to consider.",
  },
  apprentices: {
    panel:
      "The Breton master released his salt on bond and has six berths for apprentices on his return voyage. The guild will pay their passage. Their families ask who will answer for getting them home.",
    retoll:
      "The Breton master has discharged the extra salt dues and is ready to sail. Six English apprentices have paid places through their guild. Their families ask for an assurance about the return passage.",
  },
  autumn: {
    merge:
      "The two sets of clerks bring one autumn ledger to the table. A page of small borough arrears remains open. The figures now agree. Collecting them before winter is a decision for the King.",
    ceiling:
      "With the ceiling on disputed fees still in force, the clerks have set the disputed entries aside. They bring the balances both offices recognise and ask which boroughs must settle before winter.",
  },
  winter: {
    settle:
      "The reeves bring their receipts for the wages the Crown paid. They have seen what a written acknowledgement is worth and ask the council to put its other autumn promises on record for the towns.",
    review:
      "A reeve took his claim to the appointed clerk and learnt which promises he could prove. The borough delegates now ask for a witnessed record to take home before winter.",
  },
  bales: {
    charterfair:
      "The towns shared the fair as promised. Now they ask its patron to keep wool dry between their allotted days in the field.",
    auction:
      "The stall holders who bought the York fair rights return with a damp bale. They ask what part of their fees bought shelter from the rain.",
  },
  embassy: {
    reciprocal:
      "Both shores have sealed the same scale of fees. As the French envoys prepare to leave, they ask whether that agreement will be renewed in spring.",
    trial:
      "The port schedule was granted as a winter trial. The French envoys need to tell Paris when the King intends to review it.",
  },
};

/** Mulberry32, the seeded weekly generator used by the original Court engine. */
function random(seed) {
  let a = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function weeklyDate(week) {
  const day = new Date(Date.UTC(1492, 7, 1 + (week - 1) * 7));
  return {
    date: day.toISOString().slice(0, 10),
    dateLabel: dateFormat.format(day),
  };
}

function effectsText(effects) {
  return Object.entries(effects)
    .map(([metric, delta]) => {
      if (metric === "treasury" || metric === "debt")
        return (
          (delta < 0 ? "−" : "+") + pounds(delta) + " " + nationLabels[metric]
        );
      return (
        numberWithSign(delta) +
        " " +
        (nationLabels[metric] || provinceLabels[metric])
      );
    })
    .join(", ");
}

function standingEffects(changes) {
  return Object.entries(changes || {})
    .map(([group, delta]) => numberWithSign(delta) + " " + estateName(group))
    .join(", ");
}
function projection(effects, trust, work) {
  const parts = [effectsText(effects)];
  if (work)
    parts.push(
      pounds(work.budget) +
        " over " +
        work.weeks +
        " weeks · expected on completion " +
        effectsText(work.effects),
    );
  const support = standingEffects(trust);
  if (support) parts.push("Standing · " + support);
  return (
    parts.filter(Boolean).join(" · ") ||
    "These measures are already at their limits."
  );
}
export function committedFunds(state) {
  return state.operations.reduce((total, op) => total + op.remainingBudget, 0);
}

export function availableFunds(state) {
  return state.stats.treasury - committedFunds(state);
}

function mandates(state) {
  const total = committedFunds(state);
  return [
    {
      title: "A solvent Crown",
      description:
        "Keep £40,000 after warrants and any borrowing above the opening £8,000 debt.",
      progress:
        state.stats.treasury - total - Math.max(0, state.stats.debt - 8000),
      target: 40000,
      unit: "£",
    },
    {
      title: "A settled realm",
      description: "Keep stability at 80 or higher.",
      progress: state.stats.stability,
      target: 80,
      unit: "",
    },
    {
      title: "A Channel accord",
      description: "Bring relations with France to +10 or higher.",
      progress: state.stats.relations,
      target: 10,
      unit: "",
    },
    {
      title: "Consent of the realm",
      description:
        "Win the cooperation of at least three of the five constituencies (62 standing each).",
      progress: state.constituencies.filter((group) => group.standing >= 62)
        .length,
      target: 3,
      unit: "",
    },
  ].map((goal) => ({ ...goal, met: goal.progress >= goal.target }));
}

function effectRecord(state, siteId, key) {
  if (Object.hasOwn(provinceLabels, key)) return state.siteMetrics[siteId];
  if (Object.hasOwn(nationLabels, key)) return state.stats;
  throw new Error("Unknown game measure.");
}
function boundedEffects(state, siteId, effects) {
  const changes = {};
  for (const [key, delta] of Object.entries(effects)) {
    const old = effectRecord(state, siteId, key)[key];
    const max =
      key === "treasury" || key === "debt" ? Number.MAX_SAFE_INTEGER : 100;
    const applied =
      clamp(old + delta, key === "relations" ? -100 : 0, max) - old;
    if (applied) changes[key] = applied;
  }
  return changes;
}
function applyEffects(state, siteId, effects) {
  const changes = boundedEffects(state, siteId, effects);
  for (const [key, delta] of Object.entries(changes))
    effectRecord(state, siteId, key)[key] += delta;
  return changes;
}
function undertakingEffects(state, choice) {
  if (
    choice.effects.debt < 0 &&
    choice.effects.treasury < 0 &&
    state.stats.debt < -choice.effects.debt
  ) {
    // A discounted or partial redemption only pays the fraction still outstanding.
    const fraction = state.stats.debt / -choice.effects.debt;
    return {
      ...choice.effects,
      treasury: Math.round(choice.effects.treasury * fraction),
      debt: -state.stats.debt,
    };
  }
  return choice.effects;
}
function note(state, title, text, type = "record", details = {}) {
  state.chronicle.unshift({
    id: "entry-" + state.nextEntry++,
    week: state.week,
    dateLabel: state.dateLabel,
    title,
    text,
    type,
    ...details,
  });
}

function coursesFor(state, definition) {
  if (
    state.examination?.paperId === definition.id &&
    state.examination.question === "terms"
  )
    return [...definition.choices, examinations[definition.id].ruling];
  return definition.choices;
}
function optionsFor(state, definition) {
  const terms = coursesFor(state, definition).map((choice) => {
    const immediate = undertakingEffects(state, choice);
    const effects = boundedEffects(state, definition.siteId, immediate);
    const trust = projectedStanding(state, choice.trust);
    const upfront =
      Math.max(0, -(immediate.treasury || 0)) + (choice.work?.budget || 0);
    const tooLate =
      choice.work && choice.work.weeks > state.campaignWeeks - state.week + 1;
    const available = !tooLate && upfront <= availableFunds(state);
    return {
      id: choice.id,
      label: choice.label,
      description: choice.description,
      effects,
      trust,
      effectLabel: projection(effects, trust, choice.work),
      available,
      reason: available
        ? ""
        : tooLate
          ? "This commission would extend beyond the spring settlement."
          : "Requires " + pounds(upfront) + " in uncommitted funds.",
    };
  });
  if (!terms.some((choice) => choice.available)) {
    const effects = boundedEffects(
      state,
      definition.siteId,
      emergencyDefer.effects,
    );
    const trust = projectedStanding(state, { [definition.factionId]: -3 });
    terms.push({
      ...emergencyDefer,
      effects,
      trust,
      effectLabel: projection(effects, trust),
      available: true,
      reason: "",
    });
  }
  return terms;
}

function paperOf(petition) {
  return papers.get(
    petition.paperId || petition.id.slice(petition.id.indexOf("-") + 1),
  );
}
function refresh(state) {
  state.mandate = mandates(state);
  state.petitions = state.petitions.map((item) =>
    item.decision
      ? item
      : { ...item, choices: optionsFor(state, paperOf(item)) },
  );
  return state;
}
function docket(state) {
  delete state.examination;
  const { selected, audience } = selectDocket(state, calendar, library);
  state.audience = audience;
  state.priority = null;
  // Never punish a player for a pledge the next docket cannot honour.
  if (state.pledge?.due === state.week) {
    const { factionId, saved } = state.pledge;
    const opportunity = selected.some(({ paper }) =>
      optionsFor(state, paper).some(
        (option) => option.available && option.trust[factionId] > 0,
      ),
    );
    if (!opportunity) {
      const trust = changingStandings(state, { [factionId]: -saved });
      const explanation =
        "No ruling can benefit " +
        estateName(factionId) +
        " this sitting. The original loss of standing applies. The Crown is released from its promise.";
      note(
        state,
        "The bargain lapses",
        explanation + " " + standingEffects(trust) + ".",
        "pledge",
        { trust },
      );
      audience.text += " " + explanation;
      delete state.pledge;
    }
  }
  state.petitions = selected.map(({ paper, reason }) => {
    const past = state.rulings.find((item) => item.paperId === paper.follow);
    const discovered =
      past?.choiceId === "under-oath"
        ? examinations[past.paperId]?.outcome
        : null;
    const summary =
      (discovered && discovered + " " + paper.summary) ||
      paper.responses?.[past?.choiceId] ||
      precedents[paper.id]?.[past?.choiceId] ||
      paper.summary;
    return {
      id: state.week + "-" + paper.id,
      paperId: paper.id,
      title: paper.title,
      summary,
      category: paper.category,
      urgency: paper.urgency,
      advisorId: paper.advisorId,
      siteId: paper.siteId,
      factionId: paper.factionId,
      factionName: estateName(paper.factionId),
      petitioner: paper.petitioner,
      reason,
      choices: optionsFor(state, paper),
      decision: null,
      previous: past
        ? {
            week: past.week,
            title: past.title,
            label: past.label,
            entryId: past.entryId,
          }
        : null,
    };
  });
  if (audience)
    note(state, "The requested audience", audience.text, "audience", {
      factionId: audience.factionId,
      fulfilled: audience.fulfilled,
    });
}
function baselineSites() {
  return Object.fromEntries(
    sites.map(({ id, prosperity, infrastructure, unrest }) => [
      id,
      { prosperity, infrastructure, unrest },
    ]),
  );
}
export function normalizeGame(raw) {
  if (raw?.version === 2) return raw;
  if (
    raw?.version !== 1 ||
    !Number.isInteger(raw.week) ||
    raw.week < 1 ||
    raw.week > sittings.length
  )
    throw new Error("This campaign record could not be read.");
  const state = structuredClone(raw);
  state.version = 2;
  state.campaignWeeks =
    raw.status === "complete" ? sittings.length : CAMPAIGN_WEEKS;
  state.season = seasonFor(state.date);
  state.priority = null;
  state.audience = null;
  state.siteMetrics = { ...baselineSites(), ...state.siteMetrics };
  state.constituencies = initialEstates();
  for (const entry of state.rulings) {
    const paper = papers.get(entry.paperId);
    if (!paper) continue;
    entry.siteId = paper.siteId;
    entry.factionId = paper.factionId;
    const choice = paper.choices.find((c) => c.id === entry.choiceId);
    changingStandings(state, choice?.trust);
  }
  for (const estate of state.constituencies) estate.trend = 0;
  state.petitions = state.petitions.map((p) => {
    const paper = paperOf(p);
    if (!paper)
      throw new Error("A petition in this campaign record could not be read.");
    return {
      ...p,
      paperId: paper.id,
      factionId: paper.factionId,
      factionName: estateName(paper.factionId),
      petitioner: paper.petitioner,
      reason: "Entered on the standing council calendar.",
    };
  });
  // A closed legacy reign keeps its settlement, mandate count and original docket verbatim.
  if (state.status === "complete") return state;
  if (
    state.week === 1 &&
    !state.rulings.length &&
    !state.operations.length &&
    state.petitions.every((p) => !p.decision)
  ) {
    // A player may have read a petition or discussed it in an existing audience
    // without sealing it. Keep its record and enrich only the unopened fourth slot.
    const original = state.petitions;
    docket(state);
    state.petitions = [
      ...original,
      ...state.petitions.filter((p) => !original.some((o) => o.id === p.id)),
    ];
  }
  return refresh(state);
}

export function prioritizeConstituency(raw, id) {
  const state = normalizeGame(raw);
  active(state);
  if (state.pledge) throw new Error("The next audience is already pledged.");
  if (state.week >= state.campaignWeeks)
    throw new Error("This is the last sitting of the campaign.");
  if (id !== null && !estates.some((group) => group.id === id))
    throw new Error("Choose a constituency of the realm.");
  return { ...state, priority: id };
}
export function sendProvinceLetter(raw, provinceId) {
  const state = normalizeGame(raw);
  active(state);
  if (
    typeof provinceId !== "string" ||
    !Object.hasOwn(correspondence, provinceId)
  )
    throw new Error("There is no royal correspondent at that place.");
  const contact = correspondence[provinceId];
  const letters = state.letters || [];
  if (letters.some((l) => l.provinceId === provinceId))
    throw new Error("This inquiry is already in the letter book.");
  if (letters.some((l) => l.sentWeek === state.week))
    throw new Error("The letter bag for this sitting has gone.");
  const dueWeek = state.week + contact.weeks;
  if (dueWeek > state.campaignWeeks)
    throw new Error(
      "There is too little time for a reply before the spring settlement.",
    );
  const next = structuredClone(state);
  next.letters = [...letters, { provinceId, sentWeek: state.week, dueWeek }];
  note(
    next,
    "A letter to " + contact.seat,
    contact.question + " The letter goes " + contact.via + ".",
    "letter",
    { provinceId },
  );
  return next;
}
function receiveLetters(state) {
  for (const entry of state.letters || []) {
    if (entry.receivedWeek || entry.dueWeek > state.week) continue;
    const contact = correspondence[entry.provinceId];
    entry.receivedWeek = state.week;
    note(state, "A reply from " + contact.seat, contact.reply, "letter", {
      provinceId: entry.provinceId,
      received: true,
    });
  }
}
export function createGame(seed = 1492) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff)
    throw new Error("A campaign seed must be an unsigned 32-bit integer.");
  const siteMetrics = baselineSites();
  const state = {
    version: 2,
    campaignWeeks: CAMPAIGN_WEEKS,
    season: seasonFor(CAMPAIGN.startDate),
    constituencies: initialEstates(),
    priority: null,
    audience: null,
    letters: [],
    seed,
    week: 1,
    ...weeklyDate(1),
    status: "active",
    nextEntry: 1,
    stats: {
      treasury: 42000,
      stability: 63,
      legitimacy: 72,
      relations: -32,
      debt: 8000,
    },
    siteMetrics,
    petitions: [],
    operations: [],
    chronicle: [],
    rulings: [],
    mandate: [],
    ending: null,
    history: [],
    lastAccount: null,
  };
  note(
    state,
    "The council assembles",
    "Henry VII opens the summer council at Westminster. The crown seeks a solvent treasury, settled towns, an accord across the Channel and the consent of the shires.",
    "opening",
  );
  state.history.push({ week: 0, ...state.stats });
  docket(state);
  return refresh(state);
}

function active(state) {
  if (
    state?.version !== 2 ||
    !Number.isInteger(state.week) ||
    state.week < 1 ||
    state.week > state.campaignWeeks
  )
    throw new Error("This campaign record could not be read.");
  if (state.status !== "active") throw new Error("This campaign has closed.");
}

export function examineWitness(raw, petitionId, question) {
  const state = normalizeGame(raw);
  active(state);
  const petition = state.petitions.find((p) => p.id === petitionId);
  const hearing = examinations[petition?.paperId];
  if (!hearing || petition.decision || !["terms", "public"].includes(question))
    throw new Error("Choose an open hearing and a question for its witness.");
  if (state.examination)
    throw new Error("The sworn hearing for this sitting is over.");
  const next = structuredClone(state);
  const statement = question === "terms" ? hearing.answer : hearing.testimony;
  const trust =
    question === "public"
      ? changingStandings(next, { [hearing.group]: 3 })
      : {};
  next.examination = { paperId: petition.paperId, question, statement, trust };
  note(
    next,
    hearing.name,
    "“" +
      statement +
      "” " +
      (question === "terms"
        ? "New terms offered — " + hearing.ruling.label + "."
        : standingEffects(trust)),
    "examination",
    { siteId: petition.siteId, trust },
  );
  return refresh(next);
}

/** One seal per paper. Only choices declared in the campaign can change the simulation. */
export function decide(raw, petitionId, choiceId, promiseTo = null) {
  const state = normalizeGame(raw);
  active(state);
  const index = state.petitions.findIndex((item) => item.id === petitionId);
  if (index < 0)
    throw new Error("This petition is no longer before the council.");
  if (state.petitions[index].decision)
    throw new Error("This petition already bears the King’s seal.");
  const paper = paperOf(state.petitions[index]);
  const terms = optionsFor(state, paper).find((item) => item.id === choiceId);
  if (!terms)
    throw new Error("Select one of the rulings proposed for this petition.");
  if (!terms.available) throw new Error(terms.reason);
  if (promiseTo !== null) {
    if (
      typeof promiseTo !== "string" ||
      !Object.hasOwn(terms.trust, promiseTo) ||
      terms.trust[promiseTo] >= 0
    )
      throw new Error("Only a group losing standing can ask for a bargain.");
    if (state.pledge || state.week >= state.campaignWeeks - 1)
      throw new Error("The court cannot make another promise now.");
  }
  const choice =
    choiceId === emergencyDefer.id
      ? emergencyDefer
      : coursesFor(state, paper).find((item) => item.id === choiceId);

  const next = structuredClone(state);
  const site = sites.find((item) => item.id === paper.siteId);
  const changes = applyEffects(
    next,
    paper.siteId,
    undertakingEffects(state, choice),
  );
  const projected = { ...terms.trust };
  if (promiseTo) {
    next.pledge = {
      factionId: promiseTo,
      due: state.week + 1,
      petitionId,
      saved: -projected[promiseTo],
    };
    next.priority = promiseTo;
    delete projected[promiseTo];
  }
  const trust = changingStandings(next, projected);
  const kept =
    next.pledge?.due === next.week &&
    !next.pledge.kept &&
    trust[next.pledge.factionId] > 0;
  if (kept) next.pledge.kept = true;
  const response =
    choiceId === "under-oath"
      ? examinations[paper.id].outcome
      : aftermath[paper.id]?.[choiceId];
  let text = site.name + " · " + (response || choice.description);
  if (Object.keys(changes).length)
    text += " The ledger records " + effectsText(changes) + ".";
  if (choice.work) {
    const work = choice.work;
    next.operations.push({
      id: petitionId + "-work",
      title: work.title,
      siteId: paper.siteId,
      remainingWeeks: work.weeks,
      remainingBudget: work.budget,
      totalWeeks: work.weeks,
      totalBudget: work.budget,
      effects: { ...work.effects },
      startedWeek: state.week,
    });
    text +=
      " The Crown committed " +
      pounds(work.budget) +
      " over " +
      work.weeks +
      " weeks.";
  }
  if (Object.keys(trust).length)
    text += " The change in standing was " + standingEffects(trust) + ".";
  if (promiseTo)
    text +=
      " The King pledged a favourable ruling to " +
      estateName(promiseTo) +
      " at the next sitting.";
  if (kept)
    text +=
      " This keeps the King’s promise to " +
      estateName(next.pledge.factionId) +
      ".";
  // Store the return at the moment the seal fell. A later order in the same
  // sitting must not change the before and after figures on this receipt.
  const after = {};
  for (const key of Object.keys(changes))
    after[key] = effectRecord(next, site.id, key)[key];
  for (const key of Object.keys(trust)) after[key] = standingOf(next, key);
  note(next, choice.label, text, "ruling", {
    after,
    ...(kept && { fulfilled: next.pledge.factionId }),
    trust,
    factionId: paper.factionId,
    siteId: site.id,
    effects: changes,
    petitionId,
  });
  next.petitions[index].decision = {
    choiceId,
    label: choice.label,
    ...(promiseTo && { promiseTo }),
  };
  next.rulings.push({
    siteId: paper.siteId,
    factionId: paper.factionId,
    paperId: paper.id,
    petitionId,
    week: state.week,
    title: paper.title,
    choiceId,
    label: choice.label,
    entryId: next.chronicle[0].id,
  });
  return refresh(next);
}

function settlePledge(state) {
  const pledge = state.pledge;
  if (!pledge || state.week < pledge.due) return;
  const group = estateName(pledge.factionId);
  const trust = changingStandings(state, {
    [pledge.factionId]: pledge.kept ? 2 : -(pledge.saved + 3),
  });
  const effects = applyEffects(
    state,
    "london",
    pledge.kept ? { legitimacy: 1 } : { legitimacy: -3 },
  );
  const result = pledge.kept
    ? group +
      " received a ruling in their favour. Word of the bargain reaches the other delegations."
    : group +
      " leave without the concession they were promised. Their old grievance is back before the council.";
  const account = [standingEffects(trust), effectsText(effects)]
    .filter(Boolean)
    .join(", ");
  note(
    state,
    pledge.kept ? "The King kept his word" : "A broken promise",
    result + (account ? " " + account + "." : ""),
    "pledge",
    { trust, effects },
  );
  delete state.pledge;
}

export function resolveInquiry(raw, chapterWeek, choiceId) {
  const state = normalizeGame(raw);
  active(state);
  const chapter = inquiry(state);
  if (chapter.week !== chapterWeek || chapter.entry)
    throw new Error("This part of the inquiry is closed.");
  const choice = chapter.choices.find((c) => c.id === choiceId);
  if (!choice || choice.reason)
    throw new Error(choice?.reason || "Choose a course for this inquiry.");
  if (availableFunds(state) + (choice.effects.treasury || 0) < 0)
    throw new Error("The uncommitted treasury cannot cover this expense.");
  const next = structuredClone(state);
  const effects = applyEffects(next, chapter.siteId, choice.effects);
  const gains = choice.gains.filter((key) => !chapter.clues.includes(key));
  const entry = {
    chapter: chapter.week,
    week: next.week,
    id: choice.id,
    label: choice.label,
    title: chapter.title,
    reply: choice.reply,
    gains,
    effects,
  };
  next.inquiry = [...(next.inquiry || []), entry];
  const changes = effectsText(effects);
  const found = gains.length
    ? " Evidence gained — " + gains.map((key) => leads[key]).join(", ") + "."
    : "";
  note(
    next,
    chapter.title,
    choice.label +
      ". " +
      choice.reply +
      found +
      (changes ? " " + changes + "." : ""),
    "inquiry",
    { effects, siteId: chapter.siteId },
  );
  return refresh(next);
}

function settleWorks(state) {
  let spending = 0;
  for (const operation of state.operations) {
    const instalment = Math.ceil(
      operation.remainingBudget / operation.remainingWeeks,
    );
    spending += instalment;
    state.stats.treasury -= instalment;
    operation.remainingBudget -= instalment;
    operation.remainingWeeks -= 1;
    if (operation.remainingWeeks === 0) {
      const guilds = standingOf(state, "crafts");
      const touchesWorks = Object.hasOwn(operation.effects, "infrastructure");
      const finish =
        touchesWorks && guilds >= 65 ? 2 : touchesWorks && guilds < 35 ? -1 : 0;
      const result = { ...operation.effects };
      if (finish) result.infrastructure += finish;
      const effects = applyEffects(state, operation.siteId, result);
      note(
        state,
        operation.title + " completed",
        "The final account is sealed." +
          (Object.keys(effects).length
            ? " " + effectsText(effects) + "."
            : "") +
          (finish > 0
            ? " Guild cooperation improved the finished work."
            : finish < 0
              ? " Guild grievances left some finishing work undone."
              : ""),
        "completion",
        { siteId: operation.siteId, effects },
      );
    }
  }
  state.operations = state.operations.filter((op) => op.remainingWeeks > 0);
  return spending;
}

// Unrest feeds real national consequences. Regional investment also changes
// customs income, so a project affects later turns beyond its headline award.
function closeAccounts(state) {
  const values = domesticSites.map((id) => state.siteMetrics[id]);
  const prosperity = average(values.map((s) => s.prosperity));
  const unrest = average(values.map((s) => s.unrest));
  const infrastructure = average(values.map((s) => s.infrastructure));
  const collectionRoll = random(state.seed ^ Math.imul(state.week, 0x9e3779b1));
  const cooperation =
    (standingOf(state, "gentry") - 50) * 5 +
    (standingOf(state, "merchants") - 50) * 6;
  // French access affects the wool staple; chancery authority affects collection.
  const passage = Math.round(state.stats.relations * 2.5);
  const compliance = Math.round((state.stats.legitimacy - 65) * 4);
  const receipts =
    Math.round(
      (1800 +
        cooperation +
        passage +
        compliance +
        state.season.customs +
        prosperity * 28 +
        infrastructure * 7 -
        unrest * 12 +
        state.stats.stability * 7 +
        (collectionRoll - 0.5) * 420) /
        10,
    ) * 10;
  const household = 4100 + state.season.household;
  const debtService = Math.ceil((state.stats.debt * 0.06) / 52);
  const ordinaryNet = receipts - household - debtService;
  const openingBalance = state.history.at(-1).treasury;
  const rulingsNet = state.stats.treasury - openingBalance;
  // Leave committed funds available for the Crown's warrants. Any shortfall
  // on the ordinary account is carried as debt before paying this week's bills.
  const deficit = Math.max(0, -(availableFunds(state) + ordinaryNet));
  state.stats.debt += deficit;
  state.stats.treasury += ordinaryNet + deficit;
  const beforeWorks = state.stats.treasury;
  const projects = settleWorks(state);
  const commissionReceipts = state.stats.treasury - beforeWorks + projects;
  // The realm settles toward what boroughs, parish officers and local roads can
  // sustain. A burst of popular grants cannot hold stability at 100 indefinitely.
  const publicOrderTarget = clamp(
    Math.round(
      52 +
        (state.stats.legitimacy - 55) * 0.24 +
        (standingOf(state, "commons") - 50) * 0.22 +
        (standingOf(state, "church") - 50) * 0.11 -
        (unrest - 19) * 0.48 +
        (infrastructure - 56) * 0.18 -
        (state.season.id === "winter" ? 3 : 0),
    ),
    0,
    100,
  );
  const distance = publicOrderTarget - state.stats.stability;
  const publicOrderChange =
    Math.abs(distance) < 4
      ? 0
      : Math.sign(distance) * (Math.abs(distance) >= 16 ? 2 : 1);
  applyEffects(state, "london", { stability: publicOrderChange });
  const beforeDispatch = state.stats.treasury;
  seasonalDispatch(state);
  const closingBalance = state.stats.treasury;
  const dispatchNet = closingBalance - beforeDispatch;
  const net = closingBalance - openingBalance;
  state.lastAccount = {
    week: state.week,
    openingBalance,
    closingBalance,
    rulingsNet,
    commissionReceipts,
    dispatchNet,
    receipts,
    cooperation,
    passage,
    compliance,
    publicOrderTarget,
    publicOrderChange,
    seasonalCustoms: state.season.customs,
    fuelAndCartage: state.season.household,
    household,
    debtService,
    projects,
    ordinaryNet,
    net,
    deficit,
    collectionRoll,
  };
  const balance = net
    ? "From the opening balance of " +
      pounds(openingBalance) +
      ", the chest " +
      (net < 0 ? "fell" : "rose") +
      " by " +
      pounds(net) +
      "."
    : "The closing balance matches the opening chest.";
  const arrears = deficit
    ? " The Exchequer carried " +
      pounds(deficit) +
      " of ordinary costs as debt."
    : "";
  note(
    state,
    "The weekly account",
    pounds(receipts) +
      " collected, " +
      pounds(household) +
      " in ordinary expenses, " +
      pounds(debtService) +
      " in debt service and " +
      pounds(projects) +
      " paid on commissions. Cooperation " +
      (cooperation >= 0 ? "added " : "cost the Crown ") +
      pounds(cooperation) +
      " in customs and county receipts. " +
      balance +
      (commissionReceipts
        ? " Completed warrants returned " + pounds(commissionReceipts) + "."
        : "") +
      arrears +
      (publicOrderChange
        ? " Borough returns move stability " +
          numberWithSign(publicOrderChange) +
          " toward a local order estimate of " +
          publicOrderTarget +
          "."
        : ""),
    "account",
    { account: { ...state.lastAccount } },
  );
}

function seasonalDispatch(state) {
  const recent = new Set(
    state.chronicle
      .filter((e) => e.type === "dispatch")
      .slice(0, 8)
      .map((e) => e.dispatchId),
  );
  const eligible = dispatches.filter(
    (e) =>
      (!e.season || e.season === state.season.id) &&
      (!e.minimumWorks ||
        state.siteMetrics[e.siteId].infrastructure >= e.minimumWorks) &&
      (!e.maximumWorks ||
        state.siteMetrics[e.siteId].infrastructure <= e.maximumWorks) &&
      (!e.factionId || standingOf(state, e.factionId) >= e.minimum),
  );
  const fresh = eligible.filter((e) => !recent.has(e.id));
  const pool = fresh.length ? fresh : eligible;
  const score = (e) =>
    lot(state.seed, state.week, e.id) +
    (e.season ? 0.15 : 0) +
    (e.factionId ? 0.1 : 0);
  const event = pool.reduce((a, b) => (score(a) > score(b) ? a : b));
  const effects = { ...event.effects };
  if (effects.treasury < 0)
    effects.treasury = -Math.min(-effects.treasury, availableFunds(state));
  const actual = applyEffects(state, event.siteId, effects);
  note(
    state,
    event.title,
    event.text +
      (Object.keys(actual).length ? " " + effectsText(actual) + "." : ""),
    "dispatch",
    {
      dispatchId: event.id,
      siteId: event.siteId,
      effects: actual,
      roll: lot(state.seed, state.week, event.id),
    },
  );
}

function districtReview(state) {
  if (state.week % 4 !== 0) return;
  const laySupport = standingOf(state, "commons"),
    parishSupport = standingOf(state, "church");
  const district = domesticSites.reduce((a, b) =>
    state.siteMetrics[a].unrest >= state.siteMetrics[b].unrest ? a : b,
  );
  const place = sites.find((s) => s.id === district);
  if (
    laySupport < 38 ||
    parishSupport < 35 ||
    state.siteMetrics[district].unrest > 42
  ) {
    const effects = applyEffects(state, district, {
      legitimacy: -1,
      stability: -1,
    });
    note(
      state,
      "A grievance at " + place.seat,
      "The local return describes " +
        (laySupport < 38
          ? "households unwilling to cooperate with the latest warrants"
          : parishSupport < 35
            ? "a break in cooperation between parish officers and the Crown"
            : "persistent unrest at the market") +
        "." +
        (Object.keys(effects).length ? " " + effectsText(effects) + "." : ""),
      "review",
      { siteId: district, effects },
    );
  } else if (laySupport >= 63 && parishSupport >= 60) {
    const effects = applyEffects(state, district, { unrest: -2, stability: 1 });
    note(
      state,
      "Relief agreed at " + place.seat,
      "Parish officers and householders pool their relief lists in the district showing the greatest unrest." +
        (Object.keys(effects).length ? " " + effectsText(effects) + "." : ""),
      "review",
      { siteId: district, effects },
    );
  }
}
// Consent has to be maintained. A constituency that has not received a hearing
// for a month can lose trust; hearing a paper still allows either ruling.
function unansweredPetitions(state) {
  if (state.week % 4 !== 0 || state.week === state.campaignWeeks) return;
  const heard = new Set(
    state.rulings
      .filter((r) => r.week > state.week - 4)
      .map((r) => r.factionId),
  );
  const neglected = state.constituencies.filter((c) => !heard.has(c.id));
  if (!neglected.length) return;
  const deltas = Object.fromEntries(neglected.map((c) => [c.id, -3]));
  const trust = changingStandings(state, deltas);
  note(
    state,
    "Offices awaiting a hearing",
    neglected.map((c) => c.name).join(", ") +
      " sent no matter to the seal in the last four sittings. Their delegates ask when they may next be heard. " +
      standingEffects(trust) +
      ".",
    "review",
    { trust },
  );
}

function settleStanding(state) {
  // Each week's figures are a return of present cooperation. Last month's
  // goodwill is worth less once a grant has become ordinary custom.
  const deltas = {};
  for (const g of state.constituencies) {
    if (g.standing >= 62) deltas[g.id] = g.standing >= 80 ? -2 : -1;
    else if (g.standing < 40) deltas[g.id] = 1;
  }
  changingStandings(state, deltas);
  for (const group of state.constituencies)
    group.lastSettlement = deltas[group.id] || 0;
}

export function advanceWeek(raw) {
  const state = normalizeGame(raw);
  active(state);
  if (state.petitions.some((p) => !p.decision))
    throw new Error("Seal each open petition before closing the sitting.");
  const next = structuredClone(state);
  settlePledge(next);
  const report = officerReturn(next);
  if (report) {
    const effects = applyEffects(next, report.siteId, report.effects);
    const result = effectsText(effects);
    note(
      next,
      report.title,
      report.text + (result ? " " + result + "." : ""),
      "return",
      { effects, siteId: report.siteId, advisor: report.id },
    );
  }
  const chapter = inquiry(next);
  if (!chapter.entry && chapter.deadline === next.week && next.inquiry?.length)
    note(
      next,
      chapter.title,
      "The inquiry moved on before the council sent word.",
      "inquiry",
    );
  closeAccounts(next);
  districtReview(next);
  unansweredPetitions(next);
  settleStanding(next);
  next.history.push({ week: next.week, ...next.stats });
  next.mandate = mandates(next);
  if (next.week === next.campaignWeeks) {
    const met = next.mandate.filter((goal) => goal.met).length;
    const titles = [
      "A fractured settlement",
      "A contested settlement",
      "A divided council",
      "A prosperous spring",
      "The King’s accord",
    ];
    const summaries = [
      "The shire books return without a single aim secured. The next council inherits unsettled accounts and petitions.",
      "One of the Crown’s four aims has survived the seasons. The open questions remain in the settlement roll.",
      "Two aims are secured. The council has protected part of its programme, with two questions to carry forward.",
      "Three aims stand secure at the spring reckoning. One bargain still needs the Crown’s attention.",
      "Reserves, order, cross-Channel relations and a working coalition all survive the spring reckoning.",
    ];
    next.status = "complete";
    next.ending = {
      title: titles[met],
      summary: summaries[met],
      inquiry: legacyOfInquiry(next),
      achieved: met,
      total: next.mandate.length,
    };
    note(next, next.ending.title, next.ending.summary, "ending");
  } else {
    next.week += 1;
    Object.assign(next, weeklyDate(next.week));
    const season = seasonFor(next.date);
    if (season.id !== next.season.id)
      note(next, season.label + " at Westminster", season.brief, "season");
    next.season = season;
    for (const group of next.constituencies) group.trend = 0;
    docket(next);
    receiveLetters(next);
  }
  return refresh(next);
}

/** Bounded, courtier-specific perceptions are suitable for local or API narration. */
export function advisorContext(raw, advisorId, petitionId = null) {
  const state = normalizeGame(raw);
  const advisor = advisors.find((a) => a.id === advisorId);
  if (!advisor) throw new Error("Choose a member of the council.");
  const petition = petitionId
    ? state.petitions.find((p) => p.id === petitionId)
    : state.petitions.find((p) => p.advisorId === advisorId && !p.decision);
  if (petitionId && !petition)
    throw new Error("This petition is no longer before the council.");
  const site = sites.find((s) => s.id === (petition?.siteId || "london"));
  const metric = advisor.focus;
  const amount = state.stats[metric] ?? state.siteMetrics[site.id][metric];
  const index = advisors.indexOf(advisor);
  const perception = random(
    state.seed ^ (state.week * 991) ^ ((index + 1) * 4451),
  );
  const estimate =
    metric === "treasury"
      ? Math.max(0, Math.round((amount + (perception - 0.5) * 600) / 100) * 100)
      : clamp(
          Math.round(amount + (perception - 0.5) * 5),
          metric === "relations" ? -100 : 0,
          100,
        );
  const reports = {
    treasury:
      "My reckoning puts the chest near " +
      pounds(estimate) +
      ", with " +
      pounds(committedFunds(state)) +
      " already pledged.",
    legitimacy:
      "I would put the Crown’s public standing at about " +
      estimate +
      " in a hundred.",
    infrastructure:
      "Our correspondents rate the roads and works in " +
      site.name +
      " at roughly " +
      estimate +
      " in a hundred.",
    relations:
      "My reading of the French court puts relations near " +
      numberWithSign(estimate) +
      " on the diplomatic scale.",
    stability:
      "The borough reports put order in the realm near " +
      estimate +
      " in a hundred.",
    prosperity:
      "My contacts reckon the trade of " +
      site.name +
      " at about " +
      estimate +
      " in a hundred.",
  };
  return {
    advisor: {
      name: advisor.name,
      role: advisor.role,
      brief: advisor.bio + " " + advisor.voice,
    },
    dateLabel: state.dateLabel,
    realm: "England under Henry VII",
    personalReport: reports[metric],
    petition: petition
      ? {
          title: petition.title,
          summary: petition.summary,
          site: site.name,
          precedent: petition.previous
            ? "The ruling in week " +
              petition.previous.week +
              " was “" +
              petition.previous.label +
              "”."
            : null,
          sealed: petition.decision?.label || null,
          options: petition.choices.map((c) => ({
            id: c.id,
            label: c.label,
            effectLabel: c.effectLabel,
            available: c.available,
          })),
        }
      : null,
  };
}

export function councilAdvice(
  raw,
  advisorId,
  question = "",
  petitionId = null,
) {
  const state = normalizeGame(raw);
  const context = advisorContext(state, advisorId, petitionId);
  const advisor = advisors.find((a) => a.id === advisorId);
  const ask = String(question).toLowerCase();
  if (/budget|treasury|afford|coin|cost|money|fund/.test(ask)) {
    const course = context.petition?.options.find((o) => o.available);
    return (
      "The accounts show " +
      pounds(state.stats.treasury) +
      " in the chest. After reserving " +
      pounds(committedFunds(state)) +
      " for commissions, " +
      pounds(availableFunds(state)) +
      " remains to pledge." +
      (course && !context.petition.sealed
        ? " For “" +
          course.label +
          "” the forecast is " +
          course.effectLabel +
          "."
        : " Our settlement reserve is £40,000.")
    );
  }
  if (
    /precedent|last|earlier|before|previous/.test(ask) &&
    context.petition?.precedent
  )
    return context.petition.precedent + " " + context.petition.summary;
  if (/aim|goal|mandate|win|finish/.test(ask))
    return (
      "By the close of sitting " +
      state.campaignWeeks +
      " the council will judge the settlement. " +
      state.mandate.map((m) => m.description).join(" ") +
      " At present " +
      state.mandate.filter((m) => m.met).length +
      " of " +
      state.mandate.length +
      " aims are met."
    );
  if (
    /project|operation|work in hand|commission/.test(ask) &&
    state.operations.length
  )
    return (
      "The warrants still running are " +
      state.operations
        .map(
          (p) =>
            p.title +
            " (" +
            p.remainingWeeks +
            (p.remainingWeeks === 1 ? " week" : " weeks") +
            ", " +
            pounds(p.remainingBudget) +
            " unpaid)",
        )
        .join(", ") +
      "."
    );
  if (!context.petition) return context.personalReport + " " + advisor.voice;
  if (context.petition.sealed)
    return (
      "The sealed ruling reads “" +
      context.petition.sealed +
      "”. " +
      context.personalReport
    );
  const definition = paperOf(
    state.petitions.find((p) => p.title === context.petition.title),
  );
  const weight = (c) => {
    const totals = { ...c.effects };
    if (c.work)
      for (const [key, value] of Object.entries(c.work.effects))
        totals[key] = (totals[key] || 0) + value;
    if (c.work) totals.treasury = (totals.treasury || 0) - c.work.budget;
    const focus = advisor.focus;
    return (
      (totals[focus] || 0) / (focus === "treasury" ? 400 : 1) +
      (totals.legitimacy || 0) * 0.15 -
      (totals.unrest || 0) * 0.12
    );
  };
  const choices = coursesFor(state, definition).filter(
    (c) => context.petition.options.find((o) => o.id === c.id)?.available,
  );
  if (!choices.length)
    return (
      context.personalReport +
      " The clerk can record an adjournment. None of the substantive proposals can be carried out on the present terms."
    );
  const preferred = choices.reduce((a, b) => (weight(a) >= weight(b) ? a : b));
  return (
    context.personalReport +
    " On “" +
    context.petition.title +
    "”, my counsel is “" +
    preferred.label +
    "”. " +
    preferred.description +
    " " +
    advisor.voice
  );
}
