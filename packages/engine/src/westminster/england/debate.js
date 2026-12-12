// The chamber only reacts to events. Reading the minutes, idling and resizing
// the map never reroll a position or advance the sitting.
import { advisors, sites } from "../campaign.js";
import {
  label,
  surname,
  offices,
  memory,
  opinion,
  councillor,
} from "./privy.js";
import { say } from "./lesson.js";
import { lot } from "./reign-docket.js";

const lower = (text) => text[0].toLowerCase() + text.slice(1);
const cash = (n) => "£" + Math.abs(n).toLocaleString("en-GB");
const nameFor = (id) => sites.find((v) => v.id === id)?.seat;
const estates = {
  commons: "households",
  gentry: "county gentlemen",
  church: "parish clergy",
  crafts: "guilds",
  merchants: "merchants",
};
const harmed = (key, n) => (["unrest", "debt"].includes(key) ? n > 0 : n < 0);
const values = (k) => ({ ...k.effects, ...k.trust });

// A small rotating deck per voice or situation. Save the last index so an
// interruption can't draw the same turn of phrase twice in a row.
export function turn(c, key, variants) {
  c.turns ??= {};
  const previous = c.turns[key] ?? -1;
  const index = (previous + 1) % variants.length;
  c.turns[key] = index;
  return variants[index];
}
export function record(s, p, title, detail, siteId = p?.siteId) {
  return {
    week: s.week,
    siteId,
    place: nameFor(siteId),
    matter: p?.title,
    title,
    detail,
  };
}
export function localEvidence(s, p) {
  const m = s.siteMetrics[p.siteId];
  if (!m) return "";
  const home = !["brittany", "normandy", "paris"].includes(p.siteId);
  const scale =
    "Trade " +
    m.prosperity +
    " · Works " +
    m.infrastructure +
    " · Unrest " +
    m.unrest +
    "  / 100";
  return (
    scale +
    "\n" +
    (home
      ? "Each weekly return uses the average across 18 Crown districts. One extra point of average trade adds £28, works add £7 and unrest costs £12. Unrest and works also affect peace at home."
      : "This district lies outside the Crown’s domestic averages. Relations with France affect the weekly customs return across the Channel.")
  );
}
export function facts(entry) {
  return Object.entries(values(entry))
    .filter(([, n]) => n)
    .map(([key, n]) => {
      const money = ["treasury", "debt"].includes(key);
      const num = (v) => (money ? cash(v) : v);
      const end = entry.after?.[key];
      return (
        (estates[key]
          ? "Support · " + estates[key]
          : label(key)
              .replace(/^the /, "")
              .replace(/^./, (v) => v.toUpperCase())) +
        "    " +
        (end != null ? num(end - n) + " → " + num(end) + "  " : "") +
        (n > 0 ? "+" : "−") +
        num(Math.abs(n))
      );
    })
    .join("\n");
}
export function describe(key, n, place) {
  const bad = harmed(key, n);
  const phrases = {
    treasury: [
      "The chest gains " + cash(n) + ".",
      "We must find " + cash(n) + " at once.",
    ],
    debt: [
      "We can clear " + cash(n) + " of debt.",
      "That leaves us owing another " + cash(n) + ".",
    ],
    unrest: [
      "Tempers should cool in " + place + ".",
      "Expect a crowd at the doors in " + place + ".",
    ],
    infrastructure: [
      "The town will have better works to show for it.",
      "Repairs in " + place + " will have to wait.",
    ],
    legitimacy: [
      "Your writ will carry more weight.",
      "It will be harder to make your next writ stick.",
    ],
    relations: [
      "The French will be easier to bring to terms.",
      "I doubt the French will let that pass.",
    ],
    prosperity: [
      "There will be more business in " + place + ".",
      "Trade in " + place + " will suffer.",
    ],
    stability: [
      "That should keep the peace further afield.",
      "The quarrel could spread beyond " + place + ".",
    ],
  };
  return (
    phrases[key]?.[+bad] ??
    "The " +
      (estates[key] || key) +
      (bad ? " will bear a grudge." : " will remember the favour.")
  );
}
export function consequence(p, k) {
  const v = values(k);
  const keys = Object.keys(v).filter((key) => v[key]);
  const first = keys.find((key) => harmed(key, v[key]));
  const second = keys.find((key) => !harmed(key, v[key]));
  return [first, second]
    .filter(Boolean)
    .map((key) => describe(key, v[key], nameFor(p.siteId)))
    .join(" ");
}
const exchanges = {
  wool: {
    levy: "If we wait for two books to agree, the fleet will be halfway to Calais. Take a little on each cargo while it’s here.",
    audit:
      "Which man stole the bale? You can’t tell me. Set two clerks to matching the ship’s book against the quay tally.",
    "under-oath":
      "There’s your debtor. Take the fee back from the tide clerk and let the ships go.",
  },
  breton: {
    local:
      "Would you send a Breton captain to Paris for leave to go home? Renew the seals here.",
    joint:
      "One mark for the captain, another for the French at the far end. A pass is worth little if only one shore accepts it.",
  },
  tin: {
    remit:
      "Send a receiver down the shaft if you like. He’ll bring you a bucket of water. Strike out the seventh share.",
    instal:
      "The water will recede. Give them four days of payment and keep the debt on the roll.",
  },
  "shrewsbury-play": {
    square:
      "The square is wide enough for an angel. Let the audience walk to the play.",
    cart: "And the sick who watch from their windows? Pay a carpenter to narrow the frame.",
  },
  calais: {
    rebuild:
      "Oak costs dear once. We’ll be paying for the use of a private berth every time a ship comes in. Build the stage.",
    lease:
      "We can hire a berth this very day. How many ships will have turned back before the last pile is in?",
  },
  charter: {
    grant:
      "Put a ceiling on the dues. Men will bring their wool back when they know the cost of landing it.",
    bond: "Have the merchants put silver behind their promise. A bond will keep them honest at the next fair.",
  },
  procession: {
    rotate:
      "Write down who goes first this year and turn the page next year. It costs us a line of ink.",
    sponsor:
      "Give them a single banner to walk behind. There’ll be no second place to quarrel over.",
  },
  "cam-goose": {
    view: "You can hardly count peas before they ripen. Send neighbours to look at the strip when they can see what’s missing.",
    replace:
      "Give him the same breadth of Crown ground. His family eats this week.",
  },
};
const possessives = {
  bray: "my receivers",
  morton: "my parish clerks",
  denys: "the families at the door",
  stanley: "my factors",
  howard: "the gentlemen I answer to",
  daubeney: "the masters who supply Calais",
};
function motive(s, c, id, p, k, other) {
  const group = offices[id].group;
  const affected = (k.trust?.[group] || 0) - (other?.trust?.[group] || 0);
  if (!affected || affected < 0) return null;
  // Cite only an actual change for this man's clientele. Prefer a grievance
  // in this district, then a recent favour or slight elsewhere.
  const past = s.rulings
    .slice(-24)
    .reverse()
    .map((r) => {
      const entry = s.chronicle.find((e) => e.id === r.entryId);
      const n = entry?.trust?.[group];
      return {
        r,
        n,
        score:
          (r.siteId === p.siteId ? 6 : 0) + (n < 0 ? 3 : 0) + Math.abs(n || 0),
      };
    })
    .filter((v) => v.n && !c.cited?.includes(v.r.entryId))
    .sort((a, b) => b.score - a.score)[0];
  if (!past || (past.score < 8 && c.lastCitation >= s.rulings.length - 2))
    return null;
  if (c.lastCitation === s.rulings.length) return null;
  c.lastCitation = s.rulings.length;
  const { r, n } = past;
  c.cited = [...(c.cited || []), r.entryId].slice(-24);
  const place = nameFor(r.siteId);
  const reference = "“" + r.label + "”";
  const friends = possessives[id];
  const voice =
    n < 0
      ? turn(c, "grudge", [
          "I still hear about " +
            place +
            " from " +
            friends +
            ". Your order was " +
            reference +
            ". Must I go back to them empty-handed again?",
          "You remember " +
            reference +
            " at " +
            place +
            "? So do " +
            friends +
            ". Give me something to show them this time.",
          "Ever since you said " +
            reference +
            ", " +
            friends +
            " have asked when their turn would come.",
          "When I carried word of " +
            reference +
            " to " +
            friends +
            ", I could scarcely get a hearing. Let me mend that breach.",
        ])
      : turn(c, "favour", [
          "At " +
            place +
            " you said " +
            reference +
            ". That bought us goodwill with " +
            friends +
            ". Let’s keep it.",
          "It was " +
            reference +
            " that won over " +
            friends +
            ". Why throw that away now?",
          "I have had a civil answer from " +
            friends +
            " ever since your ruling at " +
            place +
            ", " +
            reference +
            ".",
          "Think of " +
            place +
            ". After " +
            reference +
            ", even " +
            friends +
            " spoke well of us.",
        ]);
  return {
    voice,
    detail:
      "Precedent · sitting " +
      r.week +
      " · " +
      place +
      "\n" +
      r.label +
      "\nSupport among " +
      estates[group] +
      " " +
      (n > 0 ? "+" : "") +
      n +
      " at the seal.",
  };
}
function contest(s, c, p) {
  return advisors
    .filter((a) => a.id !== s.errand?.advisor && a.id !== c.dismissed)
    .map(({ id }) => {
      const claim = c.claims[id] || opinion(s, id, p);
      const k = p.choices.find(
        (x) => x.id === claim?.id && x.available !== false && !x.reason,
      );
      return { id, claim, k };
    })
    .filter((v) => v.k);
}
function stake(s, p, side, against) {
  const group = offices[side.id].group,
    m = memory(s, side.id);
  const injury = against?.trust?.[group] || 0;
  return (
    (side.k.trust?.[group] || 0) -
    injury +
    (offices[side.id].fields.includes(p.category) ? 3 : 0) +
    Math.min(2, m.refused - m.accepted) +
    lot(s.seed, s.week, p.id + "/floor/" + side.id)
  );
}
const challenge = (c, name) =>
  turn(c, "interrupt", [
    "A moment, " + name + ". ",
    name + ", hear me out. ",
    "No, " + name + ". ",
    "Will you answer for that, " + name + "? ",
    "There’s the difficulty, " + name + ". ",
    "You go too fast, " + name + ". ",
    "I beg your pardon, " + name + ". ",
    "And what of the other course, " + name + "? ",
  ]);
function caution(c, p, k, claim) {
  if (!claim.loss) return "";
  const key = claim.loss,
    n = values(k)[key],
    town = nameFor(p.siteId);
  const detail = claim.caution || "";
  c.said ??= {};
  if (detail && !c.said[detail]) {
    c.said[detail] = 1;
    return detail;
  }
  if (claim.hidden) {
    if (key === "treasury")
      return turn(c, "assurances", [
        "The men at " + town + " will see to the expense.",
        "The writ can go to " + town + " without a penny from the chest.",
        "The receiver at " + town + " tells me the cost is already met.",
        "The whole price, I’m told, will be borne in " + town + ".",
        "They’ve found their own money for it in " + town + ".",
        "I have an assurance from " + town + " that you’ll pay nothing.",
        "You may keep your purse closed. " + town + " has offered to pay.",
      ]);
    if (estates[key])
      return (
        "I’ve heard no objection from the " + estates[key] + " at " + town + "."
      );
    if (key === "unrest")
      return turn(c, "street", [
        "You can read it aloud in " + town + " without a murmur.",
        "I’ve had word from " + town + ". They’ll take this quietly.",
        "I’d walk through " + town + " myself with this writ in my hand.",
        "Nobody in " + town + " will raise a voice against it.",
      ]);
    return (
      "I give you my word, this business at " +
      town +
      " will do no harm to " +
      label(key) +
      "."
    );
  }
  if (key === "treasury")
    return turn(c, "cost", [
      "It will take " + cash(n) + " from the chest.",
      "Can you spare " + cash(n) + " for " + town + "?",
      "I’ve allowed " + cash(n) + " for it.",
      "Reckon on paying " + cash(n) + " before the day is out.",
    ]);
  if (estates[key])
    return turn(c, "dissent", [
      "The " + estates[key] + " of " + town + " will take it ill.",
      "I can’t speak for the " + estates[key] + " at " + town + ".",
      "I would expect a sharp answer from the " + estates[key] + ".",
    ]);
  return describe(key, n, town);
}
function advocate(s, c, p, side, prior, mode) {
  const { id, k, claim } = side;
  const other = prior?.k ?? p.choices.find((x) => x.id !== k.id);
  const remembered = mode !== "evidence" && motive(s, c, id, p, k, other);
  const first = exchanges[p.paperId]?.[k.id];
  const address =
    mode === "reply"
      ? challenge(c, surname(prior.id))
      : mode === "evidence"
        ? turn(c, "evidence", [
            "Wait. I’d have that entered in the record. ",
            "Let the witness finish. ",
            "Keep that testimony before you, Sire. ",
            "That puts the matter in a different light. ",
          ])
        : "";
  const detail = caution(c, p, k, claim);
  c.said ??= {};
  const support =
    remembered?.voice ||
    (!first && claim.reason && !c.said[claim.reason] ? claim.reason : "");
  if (support && !remembered) c.said[support] = 1;
  const town = nameFor(p.siteId);
  const act = lower(k.label);
  const voice = {
    bray: [
      "I can make the accounts balance if we " + act + ".",
      "Put my name to the warrant. " + k.label + ".",
      "I’d have the receiver at " + town + " read this out. " + k.label + ".",
    ],
    morton: [
      "I would write “" + k.label + "” above the seal.",
      "We can settle this in a line. " + k.label + ".",
      "Let the clerk enter my advice in full. " + k.label + ".",
    ],
    howard: [
      "If anyone asks at the French court, I’ll tell them we mean to " +
        act +
        ".",
      "My answer would be to " + act + ".",
      "Let the messenger carry one instruction back to " +
        town +
        ". " +
        k.label +
        ".",
    ],
    stanley: [
      "I know what would satisfy my friends in " + town + ". " + k.label + ".",
      "The men I trust would " + act + ".",
      "I’d lay a good deal on this. " + k.label + ".",
    ],
    denys: [
      "The people who came all this way from " +
        town +
        " deserve an answer. " +
        k.label +
        ".",
      "I’d sooner " + act + ".",
      "Let me carry word to the families outside that we shall " + act + ".",
    ],
    daubeney: [
      "Let me take this to the masters at " + town + ". " + k.label + ".",
      "If you want it done this season, " + act + ".",
      "I’d be willing to oversee it myself. " + k.label + ".",
    ],
  };
  const recommendation =
    first ||
    turn(c, id, [
      claim.proposal || k.label + ".",
      "I’d " + act + ".",
      ...voice[id],
      "Why don’t we " + act + "?",
      "For " + town + " I’d " + act + ".",
      k.label + ".",
    ]);
  const words = [recommendation, support, detail].filter(Boolean).join(" ");
  c.claims[id] = claim;
  c.lead = id;
  c.stance = id;
  say(
    c,
    id,
    address + words,
    undefined,
    record(
      s,
      p,
      mode === "reply"
        ? "Objection"
        : mode === "evidence"
          ? "After testimony"
          : "Counsel",
      [
        "Proposes “" + k.label + "”. " + offices[id].motive,
        remembered?.detail,
        "This is a judgement. Say “Check " +
          surname(id) +
          "’s claim” to compare it with the books.",
      ]
        .filter(Boolean)
        .join("\n\n"),
    ),
  );
}
export function debate(s, c, p, mode = "opening") {
  if (!p || p.decision || s.status !== "active") return;
  const available = contest(s, c, p);
  const lead = available.find((x) => x.id === c.lead) || available[0];
  if (!lead) return;
  c.debated = p.id;
  if (mode === "evidence") {
    const next = available
      .filter((x) => x.id !== c.lead)
      .sort(
        (a, b) =>
          Number(b.k.id === "under-oath") - Number(a.k.id === "under-oath") ||
          stake(s, p, b, lead.k) - stake(s, p, a, lead.k),
      )[0];
    if (next) advocate(s, c, p, next, lead, mode);
    return;
  }
  const rival = available
    .filter((x) => x.k.id !== lead.k.id)
    .sort((a, b) => stake(s, p, b, lead.k) - stake(s, p, a, lead.k))[0];
  advocate(s, c, p, lead, null, "opening");
  if (rival) {
    advocate(s, c, p, rival, lead, "reply");
    // A previous public correction gives an opponent ammunition, and two
    // officers occasionally press the concrete cost of each other's proposals.
    const retort = lead.k.trust?.[offices[lead.id].group] ?? 0;
    const rivalLoss = rival.k.trust?.[offices[lead.id].group] ?? 0;
    const m = memory(s, rival.id);
    if (
      m.corrections &&
      m.lastChallenge &&
      !c.rebukes?.includes(m.lastChallenge)
    ) {
      c.rebukes = [...(c.rebukes || []), m.lastChallenge].slice(-12);
      const ruled = s.rulings.find((v) => v.petitionId === m.lastChallenge);
      if (ruled) {
        c.lead = c.stance = lead.id;
        say(
          c,
          lead.id,
          surname(rival.id) +
            ", the King had to correct you before this whole room over “" +
            ruled.title +
            "”. Have you brought your proof this time?",
          undefined,
          record(
            s,
            p,
            "Public correction",
            "Sitting " +
              ruled.week +
              " · " +
              ruled.title +
              "\nA private conversation would have left no public record.",
          ),
        );
      }
    } else if (
      rivalLoss < 0 &&
      retort > 0 &&
      lot(s.seed, s.week, "rejoinder/" + p.id) < 0.45
    ) {
      c.lead = c.stance = lead.id;
      const group = estates[offices[lead.id].group];
      say(
        c,
        lead.id,
        turn(c, "rejoinder", [
          "Then you can face the " +
            group +
            " of " +
            nameFor(p.siteId) +
            " yourself, " +
            surname(rival.id) +
            ".",
          "A fine answer, " +
            surname(rival.id) +
            ", if we can afford to lose the " +
            group +
            " at " +
            nameFor(p.siteId) +
            ".",
          "I should like to hear you say that in front of the " +
            group +
            " at " +
            nameFor(p.siteId) +
            ".",
        ]),
        undefined,
        record(
          s,
          p,
          "Competing interests",
          "Support among " +
            group +
            "\n" +
            lead.k.label +
            "  +" +
            retort +
            "\n" +
            rival.k.label +
            "  −" +
            Math.abs(rivalLoss),
        ),
      );
    }
  } else if (lead.claim.loss) {
    const ally =
      available.find(
        (x) => x.id !== lead.id && offices[x.id].group === lead.claim.loss,
      ) || available.find((x) => x.id !== lead.id);
    if (ally)
      say(
        c,
        ally.id,
        surname(lead.id) +
          ", I agree on the order. " +
          describe(
            lead.claim.loss,
            values(lead.k)[lead.claim.loss],
            nameFor(p.siteId),
          ),
        undefined,
        record(s, p, "Reservation", lead.k.label + "\n" + lead.k.effectLabel),
      );
  }
}
export function intervene(s, c, p, k) {
  if (c.interruptions?.includes(p.id)) return;
  const sides = contest(s, c, p);
  const objections = sides
    .filter((x) => x.k.id !== k.id)
    .sort((a, b) => stake(s, p, b, k) - stake(s, p, a, k));
  const best = objections[0];
  if (!best) return;
  const { id, claim } = best;
  const interests = [
    offices[id].group,
    councillor(id).focus,
    ...Object.keys(values(k)),
  ];
  const key = interests.find((key) => harmed(key, values(k)[key]));
  const pressing =
    (k.trust?.[offices[id].group] || 0) <= -3 ||
    s.pledge?.factionId === offices[id].group ||
    (k.effects.treasury || 0) < -1000;
  if (
    p.paperId !== "wool" &&
    !pressing &&
    lot(s.seed, s.week, "interrupt/" + p.id) > 0.28
  )
    return;
  const past = motive(s, c, id, p, best.k, k);
  if (!past && !key) return;
  c.interruptions = [...(c.interruptions || []), p.id].slice(-6);
  const town = nameFor(p.siteId);
  const warning =
    past?.voice ||
    (p.paperId === "wool"
      ? ""
      : estates[key]
        ? "I’ll be the one to explain this to the " +
          estates[key] +
          " at " +
          town +
          "."
        : key === "treasury"
          ? "Has anyone asked where the " +
            cash(values(k)[key]) +
            " for " +
            town +
            " is to come from?"
          : describe(key, values(k)[key], town));
  const firstTime = !c.claims[id];
  const plea =
    p.paperId === "wool" && k.id === "audit"
      ? "Two weeks, Sire. Try paying a man today with the promise of a reckoning in a fortnight."
      : p.paperId === "wool" && k.id === "levy"
        ? "Before you seal that, Sire. The man who left a bale off the roll pays the same as the man who declared every sack."
        : turn(c, "plea", [
            "Hold the wax a moment.",
            "One word before you sign, Your Grace.",
            "May I see that last clause again?",
            "Stay your hand, Sire.",
            "Clerk, leave the date blank a little longer.",
            "Is there still time to speak for " + nameFor(p.siteId) + "?",
            "Must the clerk enter that today?",
            "With your leave, Your Grace.",
          ]);
  const alternate = turn(c, "alternate", [
    "I’d still " + lower(best.k.label) + ".",
    "There’s time to " + lower(best.k.label) + ".",
    "I ask you again to " + lower(best.k.label) + ".",
    "Could we " + lower(best.k.label) + " instead?",
  ]);
  c.claims[id] = claim;
  c.stance = id;
  c.lead = id;
  // He is defending his own course. If he has not spoken yet, include his
  // prediction so the King can challenge it.
  say(
    c,
    id,
    [plea, warning, alternate, firstTime ? caution(c, p, best.k, claim) : ""]
      .filter(Boolean)
      .join(" "),
    undefined,
    record(
      s,
      p,
      "Before the seal",
      [
        offices[id].motive,
        past?.detail,
        "Asks for “" +
          best.k.label +
          "”. The draft still reads “" +
          k.label +
          "”.",
      ]
        .filter(Boolean)
        .join("\n\n"),
    ),
  );
}
