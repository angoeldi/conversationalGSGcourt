// A conservative, inspectable local intent scorer. Only proposes drafts from
// the available courses. Never performs a command, signs or calls a model.
import { normal } from "./lesson.js";
import { surname } from "./privy.js";

const priorities = [
  [
    /\b(?:spare|protect|help|favour|relieve|look after|take care of|stand by) (?:the )?(?:common people|poor|people|households|families|workers|commons|villagers)\b/,
    "relief for ordinary households",
    (x) => (x.trust.commons || 0) - (x.effects.unrest || 0),
  ],
  [
    /\b(?:spare|protect|help|favour|support|side with|stand by) (?:the )?(merchants|traders|staplers)\b/,
    "keeping the merchants on side",
    (x) => x.trust.merchants || 0,
  ],
  [
    /\b(?:make|have|let) (?:the )?(?:merchants|traders|staplers) (?:pay|foot|bear)|\b(?:charge|tax) (?:the )?(?:merchants|traders|staplers|cargoes)\b/,
    "a charge on the merchants",
    (x) =>
      x.trust.merchants < 0 && x.effects.treasury > 0 ? x.effects.treasury : 0,
  ],
  [
    /\b(?:raise|collect|bring in|find|get|secure|maximi[sz]e) (?:some |more |the most |ready )?(money|revenue|cash|coin|funds|silver)|\bfill (?:our |the )?(?:coffers|chest)\b/,
    "ready money for the Crown",
    (x) => x.effects.treasury || 0,
  ],
  [
    /\b(?:appease|placate|please|reassure|make peace with|keep on good terms with|win over) (?:the )?(french|france|paris)\b/,
    "better terms with France",
    (x) => x.effects.relations || 0,
  ],
  [
    /\b(?:quiet|calm|pacify|settle) (?:the )?(town|crowd|streets|people|mob)|\b(?:reduce|ease|quell) (?:the )?unrest\b/,
    "quieter streets",
    (x) => -(x.effects.unrest || 0),
  ],
  [
    /\b(?:encourage|expand|promote|improve|boost|restore) (?:the )?(?:trade|prosperity|commerce)\b/,
    "a stronger local trade",
    (x) => x.effects.prosperity || 0,
  ],
  [
    /\b(?:keep|restore|preserve) (?:the )?peace\b/,
    "keeping the peace",
    (x) => (x.effects.stability || 0) - (x.effects.unrest || 0),
  ],
];
const idioms = {
  wool: {
    audit:
      /\b(?:audit|investigate|trace|reconcile|match|compare|inspect|examine|look into|check|review|count|find|track down|hunt down|locate|follow|search for)\b.*\b(?:accounts?|books?|tallies|manifests?|bale|discrepancy|seals?|records?|wool|customs|missing cargo)\b|\b(?:hire|pay|send|appoint|set|put|have|employ|let) (?:the |two |a pair of |both )*(?:clerks?|auditors?)\b/,
    levy: /\b(?:levy|impose|charge|tax|raise|collect|add)\b.*\b(?:tax|duty|dues|toll|supplement|cargo\w*|levy|wool|ship\w*|everyone|extra)\b/,
    "under-oath":
      /\b(?:fine|recover|punish|make|charge)\b.*\b(?:clerk|officer|fees)\b/,
  },
  breton: {
    local:
      /\b(?:honou?r|accept|recognise|renew|respect)\b.*\b(pass\w*|seal\w*|papers)\b/,
    joint:
      /\b(?:involve|consult|include|ask|invite|share with)\b.*\b(?:paris|french|france)\b/,
  },
  tin: {
    remit: /\b(?:forgive|waive|cancel|write off|excuse|remit)\b/,
    instal: /\b(?:instal+ments|spread|split|four payments)\b/,
  },
};
const stop = new Set(
  "the they our their this that shall some with send let keep have take your them into from would should please before now give want will instead".split(
    " ",
  ),
);
export function interpret(text, p, choices, c, who) {
  const t = normal(text);
  if (
    !choices.length ||
    /^(?:wait|back|change my mind|cancel|never mind|stop|withdraw|no|yes|seal it|seal|confirm|close|adjourn|advance)$/.test(
      t,
    ) ||
    text.includes("?") ||
    /^(how|if|suppose|imagine|what|when|who|why|where|can|would|should|could|is|does|did|tell me|explain|compare|ask)\b/.test(
      t,
    )
  )
    return null;
  if (
    new Set(
      t.match(/\b(?:bray|denys|stanley|morton|howard|daubeney)s?\b/g) || [],
    ).size > 1 ||
    /\b(?:not|dont|wont|never|neither|avoid|against|reject|refuse|without|instead of|rather than|except|but|unless|provided|only if|if|or)\b/.test(
      t,
    )
  )
    return { clarify: true };
  if (
    /^(?:i |we |let us |lets |please )*(?:follow|side with|agree with|go with|back|accept|trust|support|take|do as|listen to|heed|adopt|act on|stand with)\b/.test(
      t,
    ) ||
    (who &&
      /\b(?:is right|has it right|has my vote|makes sense|has convinced me)\b/.test(
        t,
      ))
  ) {
    const id = who || c.stance;
    const k = choices.find((x) => c.claims[id]?.id === x.id);
    if (
      k &&
      (who ||
        /\b(?:counsel|suggestion|his|him|your|you|advice|proposal|that plan)\b/.test(
          t,
        ))
    )
      return { k, reason: surname(id) + "’s proposal" };
  }
  const goals = priorities.filter(([match]) => match.test(t));
  const rules = Object.entries(idioms[p.paperId] || {}).filter(([, match]) =>
    match.test(t),
  );
  if (rules.length || goals.length) {
    const picks = rules.map(([id]) => choices.find((k) => k.id === id));
    for (const [, , score] of goals) {
      const [first, second] = [...choices].sort((a, b) => score(b) - score(a));
      picks.push(
        score(first) > 0 && (!second || score(first) > score(second))
          ? first
          : null,
      );
    }
    return picks[0] && new Set(picks).size === 1
      ? { k: picks[0], reason: goals[0]?.[1] || "the terms of the petition" }
      : { clarify: true };
  }
  const tokens = new Set(
    t.split(" ").filter((w) => w.length >= 4 && !stop.has(w)),
  );
  const ranked = choices
    .map((k) => {
      const terms = normal(k.label).split(" ");
      const details = normal(k.description).split(" ");
      let score = 0;
      for (const word of tokens)
        score += terms.includes(word)
          ? terms[0] === word
            ? 3
            : 2
          : details.includes(word)
            ? 1
            : 0;
      return { k, score };
    })
    .sort((a, b) => b.score - a.score);
  if (ranked[0].score >= 4)
    return ranked[0].score - (ranked[1]?.score || 0) >= 2
      ? { k: ranked[0].k, reason: "the wording of the proposed order" }
      : { clarify: true };
  return null;
}

// A question about an outcome needs a comparison, not an order. Compare like
// with like and keep future commission receipts separate from immediate cash.
const aims = [
  [
    "treasury",
    /\b(?:treasury|cash|coins?|money|coffers|revenue|income|purse|funds|profit)\b/,
    "money in hand",
  ],
  [
    "commons",
    /\b(?:poor|commoners|commons|people|families|households|workers)\b/,
    "the households",
  ],
  ["merchants", /\b(?:merchants?|traders?|staplers?)\b/, "the merchants"],
  ["gentry", /\b(?:gentry|gentlemen|landowners?)\b/, "the county gentlemen"],
  ["crafts", /\b(?:guilds?|crafts|craftsmen|artisans?)\b/, "the guilds"],
  ["church", /\b(?:clergy|church|parishes|priests)\b/, "the clergy"],
  [
    "relations",
    /\b(?:france|paris|french|diplomacy|relations)\b/,
    "relations with France",
  ],
  ["prosperity", /\b(?:trade|commerce|prosperity)\b/, "local trade"],
  ["unrest", /\b(?:unrest|discontent|streets|crowd)\b/, "peace in the streets"],
  ["stability", /\b(?:order|stability|peace)\b/, "peace in the realm"],
  ["legitimacy", /\b(?:authority|legitimacy)\b/, "your authority"],
  ["infrastructure", /\b(?:roads|works|infrastructure)\b/, "local works"],
];
export function compareIntent(t, choices, definition) {
  if (
    !/^(?:which|who|how|what|would|can|could|is|will|do|does|tell me)\b/.test(
      t,
    ) ||
    !/\b(?:which|better|best|benefits?|favou?rs?|improve|more|most|make|raise|increase|improves|help|helps|boost|reduce|save|protect|protects|promote|avoid|ease|restore|placate|strengthen|support|win over)\b/.test(
      t,
    ) ||
    /\b(?:hurt|harms?|lose|loses|worse|against|not|least|less|most upset|suffer)\b/.test(
      t,
    )
  )
    return null;
  const goals = aims.filter(([, match]) => match.test(t));
  if (goals.length !== 1 || !choices.length) return null;
  const [key, , goal] = goals[0];
  const ranked = choices
    .map((k) => {
      const now = k.effects[key] || k.trust?.[key] || 0;
      const work = definition?.choices.find((v) => v.id === k.id)?.work;
      const later = (key !== "treasury" && work?.effects?.[key]) || 0;
      return { k, score: (now + later) * (key === "unrest" ? -1 : 1), later };
    })
    .sort((a, b) => b.score - a.score);
  const best = ranked[0];
  const title = best.k.label;
  const advice =
    best.score <= 0
      ? "None of these terms would directly improve matters for " + goal + "."
      : best.score === ranked[1]?.score
        ? "The best terms come out even for " + goal + "."
        : "For " +
          goal +
          " I would choose “" +
          title +
          "”. " +
          best.k.description +
          (best.later ? " We’d have to wait for the work to be finished." : "");
  const note =
    key === "treasury"
      ? " This compares coin due today. Better trade and roads bring in customs at the weekly reckoning."
      : "";
  return {
    advice: advice + note,
    detail: ranked.map(({ k }) => k.label + "\n" + k.effectLabel).join("\n\n"),
  };
}
