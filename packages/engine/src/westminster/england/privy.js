// Fictionalised incentives. An opinion can be partial. The sealed account always
// uses the actual game rules, regardless of what anyone said at the hearing.
import { advisors } from "../campaign.js";
import { lot } from "./reign-docket.js";

export const offices = {
  bray: {
    group: "gentry",
    skill: 84,
    candour: 76,
    fields: ["Finance", "Crown accounts", "Trade"],
    motive:
      "I have to find ready money for the household. The county receivers are my surest source of credit.",
    gift: "collecting revenue",
    success:
      "I put two copies of the tally beside each other. The receiver found the balance before I had to ask.",
    failure:
      "My receiver counted the same fee twice. His sureties want another month.",
    effect: { treasury: 450 },
  },
  morton: {
    group: "church",
    skill: 86,
    candour: 85,
    fields: ["Justice", "Parish life", "Petition"],
    motive:
      "Every law needs someone willing to read it aloud. I want the parish clergy on our side.",
    gift: "winning consent",
    success:
      "The parish clerks read your writ out after Mass. Three men came forward to witness it.",
    failure:
      "One clause has been read two ways. Several parishes have sent the order back.",
    effect: { legitimacy: 2 },
  },
  howard: {
    group: "gentry",
    skill: 76,
    candour: 60,
    fields: ["Diplomacy", "Trade"],
    motive:
      "I need the French envoys to receive me again. I have friends among the great landowners who depend on that trade.",
    gift: "negotiating with France",
    success:
      "The French secretary has sent me a copy in his own hand. He accepts these terms.",
    failure:
      "The secretary returned my memorial unopened. Someone in our party had spoken too soon.",
    effect: { relations: 3 },
  },
  denys: {
    group: "commons",
    skill: 70,
    candour: 94,
    fields: ["Provisioning", "Husbandry", "Petition", "Parish life", "Markets"],
    motive:
      "I spend my mornings outside this door with the people who queue for bread. I want their children fed.",
    gift: "keeping the peace",
    success:
      "I went to the market before dawn and had the ruling read at the stalls. By noon the crowd had gone home.",
    failure:
      "I promised to hear every householder. We had barely begun when the market closed.",
    effect: { stability: 2 },
  },
  daubeney: {
    group: "crafts",
    skill: 81,
    candour: 78,
    fields: ["Works", "Water & commons", "Crafts"],
    motive:
      "The guilds supply Calais. If I lose their confidence, they will put other work ahead of ours.",
    gift: "getting local works finished",
    success:
      "The guild sent a master and two apprentices. They have already repaired the steps to the hall.",
    failure:
      "The guild declined to lend its men. I had to take two off the town’s own repairs.",
    effect: { infrastructure: 3 },
  },
  stanley: {
    group: "merchants",
    skill: 90,
    candour: 39,
    fields: ["Trade", "Markets", "Crafts"],
    motive:
      "Half my news comes from the merchants. A man who ruins his informants will soon hear nothing.",
    gift: "bringing merchants to market",
    success:
      "I called in a favour. Two merchants who had taken their business elsewhere have reopened their stalls.",
    failure:
      "The factor who promised me his support took his business to a rival fair.",
    effect: { prosperity: 3 },
  },
};
export const councillor = (id) => advisors.find((a) => a.id === id);
export const surname = (id) => councillor(id).name.split(" ").at(-1);

export function memory(state, id) {
  return (
    state.relationships?.[id] || {
      regard: 0,
      accepted: 0,
      refused: 0,
      correct: 0,
      wrong: 0,
      successes: 0,
      failures: 0,
    }
  );
}
function change(s, id, counts, regard) {
  const m = { ...memory(s, id) };
  for (const [key, n] of Object.entries(counts)) m[key] += n;
  m.regard = Math.max(-4, Math.min(4, m.regard + regard));
  s.relationships = { ...s.relationships, [id]: m };
}
function expert(id, p) {
  return (
    offices[id].fields.includes(p.category) ||
    p.advisorId === id ||
    (id === "daubeney" && p.siteId === "calais")
  );
}
export function chances(s, id, p) {
  const o = offices[id],
    m = memory(s, id);
  return Math.max(
    20,
    Math.min(96, o.skill + (expert(id, p) ? 8 : -22) + m.regard * 4),
  );
}
export function reputation(s, id) {
  const o = offices[id],
    m = memory(s, id);
  return (
    councillor(id).name +
    " is good at " +
    o.gift +
    ". " +
    (m.regard > 1
      ? "He has grown close to you. "
      : m.regard < 0
        ? "He resents being overruled. "
        : "") +
    (m.correct + m.wrong
      ? "Of " +
        (m.correct + m.wrong) +
        " claims checked, " +
        m.correct +
        " held up. "
      : "No claims checked yet. ") +
    (m.successes + m.failures
      ? m.successes + " orders carried out well, " + m.failures + " mishandled."
      : "He has carried no orders for you yet.")
  );
}

const measures = {
  legitimacy: "your authority",
  relations: "our standing with France",
  prosperity: "local trade",
  infrastructure: "the town’s works",
  stability: "peace in the realm",
  treasury: "the treasury",
  unrest: "unrest",
  debt: "debt",
  commons: "the households",
  crafts: "the guilds",
  gentry: "the county gentry",
  church: "the clergy",
  merchants: "the merchants",
};
export const label = (k) => measures[k] || k;
export function opinion(s, id, p) {
  const o = offices[id],
    m = memory(s, id);
  const candour =
    o.candour + 5 * m.regard + Math.min(32, (m.corrections || 0) * 16);
  const uncertain =
    lot(s.seed, s.week, "estimate/" + p.id + "/" + id) * 100 >
    chances(s, id, p);
  const partial =
    lot(s.seed, s.week, "bias/" + p.id + "/" + id) * 100 >= candour;
  const courses = p.choices
    .filter((c) => c.available !== false && !c.reason)
    .map((c) => {
      const values = { ...c.effects, ...c.trust };
      const f = councillor(id).focus;
      const total = Object.entries(values).reduce((score, [key, n]) => {
        const value =
          (["treasury", "debt"].includes(key) ? n / 520 : n) *
          (["unrest", "debt"].includes(key) ? -1 : 1);
        return (
          score +
          value * (key === f ? 3 : key === o.group ? (partial ? 5 : 1.2) : 0.55)
        );
      }, 0);
      return {
        c,
        score:
          total + (uncertain ? lot(s.seed, s.week, p.id + id + c.id) * 12 : 0),
      };
    })
    .sort((a, b) => b.score - a.score);
  const choice = courses[0]?.c;
  if (!choice) return null;
  const facts = { ...choice.effects, ...choice.trust };
  const losses = Object.keys(facts).filter((k) =>
    ["unrest", "debt"].includes(k) ? facts[k] > 0 : facts[k] < 0,
  );
  const gains = Object.keys(facts).filter((k) =>
    ["unrest", "debt"].includes(k) ? facts[k] < 0 : facts[k] > 0,
  );
  const hidden =
    losses.length && (partial || (uncertain && !expert(id, p)))
      ? losses[0]
      : null;
  const warnings = {
    treasury: [
      "We shall have to find the money at once.",
      "The receiver swears it will cost the Crown nothing.",
    ],
    debt: ["We shall have to borrow.", "We need borrow nothing."],
    unrest: [
      "I expect trouble in the streets.",
      "The townsfolk will take it quietly.",
    ],
    relations: [
      "The French will remember the slight.",
      "The French envoy has assured me of his consent.",
    ],
    stability: [
      "Other towns may follow their example.",
      "I expect no trouble elsewhere in the realm.",
    ],
    legitimacy: [
      "They will say your word counts for less than it did.",
      "It can do no harm to your good name.",
    ],
    prosperity: [
      "Some traders will take their business elsewhere.",
      "I doubt we shall lose a single customer.",
    ],
    infrastructure: [
      "The town will have to put off its repairs.",
      "The repairs can still go ahead.",
    ],
  };
  const loss = losses[0];
  const claim = !loss
    ? ""
    : warnings[loss]?.[hidden ? 1 : 0] ||
      (hidden
        ? "I have it on good authority that " + label(loss) + " will accept it."
        : "We risk losing the support of " + label(loss) + ".");
  const reasons = {
    treasury: "We need the ready money.",
    debt: "One debt less by spring.",
    relations: "Give the French a reason to honour our passes.",
    legitimacy: "Your seal must be worth something in the shires.",
    unrest: "That should quiet the streets.",
    infrastructure: "The town will still have the use of it next winter.",
    prosperity: "Trade will pick up again.",
    stability: "We can keep this quarrel from spreading.",
    commons: "That gives ordinary households some relief.",
    merchants: "The merchants will remember the favour.",
    crafts: "The guilds will stand by us for it.",
    church: "The clergy will speak well of you.",
    gentry: "The county gentlemen will owe you a favour.",
  };
  const gain = gains.includes(councillor(id).focus)
    ? councillor(id).focus
    : gains.includes(o.group)
      ? o.group
      : gains[0];
  const why = reasons[gain] || choice.description;
  const course = choice.label[0].toLowerCase() + choice.label.slice(1);
  const recommendation = {
    bray: "My reckoning is simple. I would " + course + ".",
    morton: "Let the writ say this. “" + choice.label + ".”",
    howard: "If I were to answer them today, I would " + course + ".",
    denys: "I would " + course + ", Your Grace.",
    stanley: "My friends have asked me to speak plainly. " + choice.label + ".",
    daubeney: "Give me leave to " + course + ".",
  }[id];
  const opening =
    p.paperId === "wool"
      ? {
          bray: "The fleet sails tonight. My collectors can have the money on the table before supper.",
          morton:
            "The collector has brought us his own figures as proof. I should like a second book.",
          stanley:
            "I know a dozen traders on those stairs. One more toll and they will take their bales elsewhere.",
          denys: "When a ship misses the tide the porters lose a day’s hire.",
          howard:
            "An English levy will be talked of in Rouen before the week is out.",
          daubeney:
            "At Calais a single bale can pass through three hands before it reaches the scales.",
        }[id] + " "
      : "";
  return {
    id: choice.id,
    hidden,
    proposal: recommendation,
    reason: why,
    caution: claim,
    loss: losses[0],
    text: [opening.trim(), recommendation, opening ? "" : why, claim]
      .filter(Boolean)
      .join(" "),
  };
}
export function checkOpinion(state, id, claim, choice, focus) {
  const wrong = !!claim.hidden;
  const mark = state.week + "/" + focus + "/" + choice.id;
  if (!memory(state, id).checks?.includes(mark)) {
    change(state, id, wrong ? { wrong: 1 } : { correct: 1 }, 0);
    const m = state.relationships[id];
    m.checks = [...(m.checks || []), mark].slice(-10);
  }
  const key = claim.hidden || claim.loss;
  return wrong
    ? "The figures contradict " +
        surname(id) +
        ". He has left out the cost to " +
        label(key) +
        ". " +
        (offices[id].candour < 65
          ? "His friends might prefer that you overlook it."
          : "He missed it in his reckoning.")
    : "The figures bear out " +
        surname(id) +
        " on the immediate cost. " +
        (key
          ? "His warning about " + label(key) + " was sound."
          : "I find no immediate loss.") +
        " His priorities may still differ from yours.";
}
export function answerChallenge(s, id, p, publicly) {
  const m = memory(s, id);
  if (m.lastChallenge === p.id)
    return "I have given you my answer on that point, Your Grace.";
  change(s, id, {}, publicly ? -1 : 1);
  const current = s.relationships[id];
  current.lastChallenge = p.id;
  current.corrections = (m.corrections || 0) + (publicly ? 1 : 0);
  const explanations = {
    stanley:
      "The merchants gave me a private assurance. It did not survive the walk from their hall to yours.",
    howard:
      "My informant wanted a treaty. I let his hopes stand for a promise.",
    denys:
      "I spoke to the people at the door. I should have asked who could afford the journey here.",
    morton: "I took a clerk’s gloss in the margin for a clause of the grant.",
    daubeney:
      "The guild sent me an estimate. I ought to have stood there and counted for myself.",
    bray: "The receiver brought me last quarter’s book. I should have asked for this one.",
  };
  return (
    explanations[id] +
    (publicly
      ? " Put the correction under my name. I shall bring both accounts next time."
      : " Thank you for keeping this between us. I owe you a service.")
  );
}
export function heed(s, c, choice) {
  for (const [id, claim] of Object.entries(c.claims || {})) {
    const followed = claim.id === choice.id;
    change(
      s,
      id,
      followed ? { accepted: 1 } : { refused: 1 },
      followed ? 1 : -1,
    );
    s.relationships[id].last = { title: c.title, followed, week: s.week };
    if (followed && c.backed === id) {
      s.relationships[id].last.stoodBy = true;
    }
  }
}
export function sendOfficer(state, id, p, odds) {
  if (state.errand || !councillor(id))
    throw Error("There is already a councillor away on royal business.");
  state.errand = {
    advisor: id,
    week: state.week,
    siteId: p.siteId,
    title: p.title,
    odds: odds ?? chances(state, id, p),
  };
}
export function officerReturn(s) {
  const job = s.errand;
  if (!job) return null;
  const id = job.advisor,
    o = offices[id];
  const good =
    lot(s.seed, job.week, "officer/" + id + "/" + job.title) * 100 < job.odds;
  change(s, id, good ? { successes: 1 } : { failures: 1 }, good ? 1 : -1);
  delete s.errand;
  return {
    id,
    siteId: job.siteId,
    title: councillor(id).name + " returns",
    text: "On “" + job.title + "” — " + (good ? o.success : o.failure),
    effects: good ? o.effect : { legitimacy: -1 },
  };
}

// Supply only the verified public positions on this petition. No transcripts,
// drafts of user messages, hidden claims or unrelated save data are exported.
export function counselBrief(s, id, petitionId) {
  const current = s.petitions.find((p) => p.id === petitionId);
  const claims =
    current && s.conversation?.focus === current.id
      ? s.conversation.claims
      : {};
  return {
    motive: offices[id].motive,
    positions: Object.entries(claims || {})
      .slice(-4)
      .map(([speaker, claim]) => ({
        speaker: surname(speaker),
        favours: current.choices.find((k) => k.id === claim.id)?.label,
      })),
    past: s.rulings
      .filter(
        (r) =>
          r.siteId === current?.siteId || r.factionId === offices[id].group,
      )
      .slice(-2)
      .map((r) => ({ week: r.week, case: r.title, ruling: r.label })),
  };
}
