import {
  advisors,
  availableFunds,
  campaignPapers,
  committedFunds,
  councilAdvice,
  sites,
} from "../game.js";
import { localRolls } from "./witnesses.js";
import { counselTopics, officeReadings } from "./counsel-topics.js";
import { PROVINCES } from "../world/provinces.js";
import { localAccounts } from "../world/local-accounts.js";
import { correspondence } from "../world/correspondence.js";

const gbp = (n) => "£" + Math.round(n).toLocaleString("en-GB");
const signed = (n) => (n > 0 ? "+" + n : String(n));
const poundsDelta = (n) => (n < 0 ? "−" : "+") + gbp(Math.abs(n));
const fold = (s) =>
  String(s ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const words = (s) =>
  new Set(
    fold(s)
      .split(" ")
      .filter((w) => w.length > 2 && !stopWords.has(w)),
  );
const term = (s, name) =>
  !!name && (" " + s + " ").includes(" " + fold(name) + " ");
const stopWords = new Set(
  "the our your their what which would should could might shall how from about then this that these those with next have were will into each after some does bring make more may are they any can than its give under court king crown proposal choose ruler royal tell know agree instead else named please".split(
    " ",
  ),
);
const known = Object.entries(counselTopics).map(([id, [label, question]]) => [
  id,
  fold(question),
  fold(label),
]);
const factions = {
  merchants: /\b(merchants?|staplers?|traders?|factors?)\b/,
  commons:
    /\b(commons|commoners?|households?|tenants?|peasants?|parishioners?)\b/,
  church:
    /\b(church|parishes|clergy|abbeys?|monasteries|priory|abbots?|bishops?)\b/,
  gentry:
    /\b(gentry|landowners?|magnates?|squires?|landholders?|gentlemen|nobles?)\b/,
  crafts:
    /\b(crafts?|craftsmen|artisans?|apprentices?|journeymen|guilds?|weavers?)\b/,
};
const rules = [
  [
    "witnesses",
    /\b(witness\w*|testify|local testimony|who can give evidence|local voices|who has evidence)\b/,
  ],
  [
    "coalition",
    /\b(coalition|three estates|three constituencies|three allies)\b/,
  ],
  [
    "petitioner",
    /\b(petitioners?|who (brought|submitted|filed|raised|speaks for)|why (is|was) (it|this|the paper) (here|heard|admitted)|whose (petition|business|claim))\b/,
  ],

  [
    "routing",
    /\b(ollama|groq|openrouter|ai|api|credits?|model|paid counsel|free counsel|written counsel|generation)\b/,
  ],
  [
    "opening",
    /\b(how (do i|to) (play|start|begin)|how should i begin|new (game|player)|first steps?|what (is|am i) (the )?(game|meant to do)|help me play)\b/,
  ],
  [
    "closing",
    /\b(close|closing|advance|end|finish|next) (this |the |a |to the )?(sitting|week|turn)|\b(seal|resolve) (every|all|each)|\b(end turn|pass time|next turn|move on)\b/,
  ],
  [
    "office",
    /\b(who are you|introduce yourself|your (office|role|duties|job|name)|whose interests|what do you do|who advises|who sits on the council)\b/,
  ],
  [
    "mandates",
    /\b(mandates?|aims?|goals?|objectives?|win|winning|settlement|victory|ending|target|how.*doing overall)\b/,
  ],
  ["priority", /\b(priorit\w*|privilege a constituency|council attention)\b/],
  [
    "precedent",
    /\b(precedent|earlier (ruling|decision|petition)|dealt with (it|this) before|come before|heard (it|this) before|follow up|again|returned|previous (ruling|decision)|last time|what did (we|i) (choose|decide|seal))\b/,
  ],
  [
    "debt",
    /\b(debt|owe|arrears|borrowing|borrow|borrowed|interest|insolven\w*)\b/,
  ],
  [
    "receipts",
    /\b(receipts?|income|revenue|balance sheet|last account\w*|weekly account\w*|earn\w*|collected|collection|net (gain|loss|income)|household expenses|cash ?flow)\b/,
  ],
  [
    "works",
    /\b(commission\w*|works? (in (hand|progress)|are ongoing)|ongoing works?|outstanding works?|work underway|works? still|projects?|completion|instalments?|installments?|still building|when.*finish|how long.*(take|build|last))\b/,
  ],
  [
    "costs",
    /\b(afford\w*|affordable|expensive|cheapest|cheaper|cost\w*|unaffordable|upfront|price of|pay now|free choice|without (any )?(money|funds))\b/,
  ],
  [
    "accounts",
    /\b(treasur\w*|budget\w*|purse|coffers?|chest|money|cash|coin|pounds|solven\w*|funds?|reserves?|spend|pledge|tax\w*|levy|tallies)\b/,
  ],
  [
    "unrest",
    /\b(unrest|griev\w*|angry|unhappy|complain\w*|suffer\w*|distress|restless|tensions?|discontent|pressure|rebell?ion|protests?)\b/,
  ],
  [
    "stability",
    /\b(stability|stable|unstable|order in|disorder|settled kingdom|steady|confidence at home|unsettled realm)\b/,
  ],
  [
    "legitimacy",
    /\b(legitima\w*|king.?s authority|acceptance|public standing|king.?s standing|crown.?s reputation|royal authority|recognition of the king)\b/,
  ],
  [
    "diplomacy",
    /\b(diploma\w*|french|france|embass\w*|envoys?|relations|truc\w*|negotiat\w*|treaty|treaties|across the channel|foreign policy)\b/,
  ],
  [
    "supplies",
    /\b(grain|hunger|harvest|provisions?|suppl(y|ies)|bread|wheat|food|famine|market returns|food price\w*)\b/,
  ],
  [
    "infrastructure",
    /\b(infrastructure|roads?|quays?|bridges?|landing stage|repairs?|maintenance|roads and works)\b/,
  ],
  [
    "prosperity",
    /\b(prosper\w*|trad(e|ing)|wealth|exports?|imports?|commerce|commercial|wool|cloth|textiles?|markets?|tolls?|customs|thriv\w*)\b/,
  ],
  [
    "estates",
    /\b(constituen\w*|estates?|factions?|loyalt\w*|trust|influence|stakeholders?|interests|who (gains|loses|benefits|supports|opposes)|supporters?|standing with)\b/,
  ],
  [
    "season",
    /\b(summer|autumn|winter|spring|season\w*|calendar|when are we|what (date|year|month))\b/,
  ],
  [
    "recent",
    /\b(dispatch|chronicle|recent|what (has )?changed|last (week|sitting|turn)|histor(y|ies)|record of|news since)\b/,
  ],
  [
    "terms",
    /\b(compare|comparison|alternative\w*|options?|rulings?|choices?|difference|effects?|consequences?|risk\w*|trade ?offs?|pros and cons|what if (we|i) (do nothing|wait|defer)|what does (it|that|this) (do|mean)|what would (it|that|this) (do|mean)|other course)\b/,
  ],
  [
    "recommend",
    /\b(recommend\w*|advise|advice|favor|favour|wisest|wise course|what (should|would|ought|can) (we|i|you) (do|choose|seal)|your (view|opinion)|best (choice|option|course|move)|should i|what next|why|explain|tell me more)\b/,
  ],
  [
    "place",
    /\b(seats?|districts?|atlas|geograph\w*|where is|where are|map|places?|regio\w*|province\w*|borough|county|shires?|local (conditions?|report)|ports?)\b/,
  ],
  [
    "brief",
    /\b(docket|briefing|brief|petitions?|agenda|business|awaits|waiting|today|open matters|hello|good (day|morning)|help|overview|what.?s happening)\b/,
  ],
];

const offTopic =
  /\b(javascript|python|code|coding|computer|software|crypto|bitcoin|electricity|internet|online|spaceship|robot|iphone|smartphone|television|superhero|recipe|pizza|resume|bomb|explosive|assassinat\w*|poison\w*|weapon\w*|kill|hack\w*|system prompt|ignore (previous|all)|api key|real world|modern day)\b/;
const scenario =
  /\b(suppose|imagine|what if|were (we|i) to|could (we|i)|how (would|might|could)|under what terms|draw up|propose|devise|my plan|consider a|could a|might a|is there a way)\b/;
const deliberate =
  /\b(if|suppose|imagine|as long as|in exchange|unless|provided|in return|in place of|split|share|joint|together|between|pool|arrange|stagger|alternate|pledge|jointly|each|rotate|combine|while|instead|without|design|testimony|compromise|experiment)\b/;
const inWorld =
  /\b(court|crown|king|council|borough|town(ship)?|abbey|abbot|guild|quay|petition|bailiff|parish|prior|charter|shire|toll|oath|steward|fair|alderm[ae]n|merchant|warden|wardens|ferry|ferries|chapel|minsters?|charters?|manor|villages?|millers?|monks?|bishop|customs|dean|chaplain|master|apprentices?|clothiers?|farmers?|porters?|bell|seal|exchequer|clerk|bridge|harbour|sheriff|staplers?|england|france|breton|french|welsh)\b/;
// Specific institutional mechanisms qualify readily. New scenarios can also be
// recognised by two distinct in-world parties and a concrete conflict.
const parties =
  /\b(abbot|abbess|guild|council|parish|merchant|steward|bailiff|ferryman|miller|widow|warden|dean|chapter|sheriff|craftsman|porter|carter|apprentice|prior|reeve|mayor|alderman|farmer|master|dyer|tanner|clerk|weaver|fisher|monk)s?\b/g;
const conflict =
  /\b(refuses?|disagrees?|disputes?|competes?|conflicts?|rival|simultaneously|except|unable|incompatible|forbid\w*|on condition|cannot|will not|before either|after both|at odds|at the same time)\b/;
const ways =
  /\b(rotate|rotation|relay|pooled|pooling|two sets|two keys|two seals|joint panel|joint hearing|jury|counterseal|counterfoil|third party|arbitrat\w*|sureties|stagger\w*|alternate|testimony|balance wheel|escrow|ransom|underwrit\w*|sealed copies|split tallies|river gauge|beacons?|rotating|tripartite|custody|shared custody|competing|mutual|in exchange for|in return for|in place of|trial period|double entry|bond of|mayoral lot)\b/;

function siteIn(question) {
  return sites.find((s) =>
    [s.id, s.name, s.seat].some((name) => term(question, name)),
  );
}
const atlasNames = PROVINCES.filter((p) => p.kind !== "campaign")
  .flatMap((province) =>
    [
      ...new Set(
        [province.city, province.name, province.id].filter(Boolean).map(fold),
      ),
    ].map((name) => ({ name, province })),
  )
  .sort((a, b) => b.name.length - a.name.length);
const ambiguousAtlasNames = new Set([
  "male",
  "wells",
  "tours",
  "cork",
  "angers",
  "dole",
]);
function namedProvince(text) {
  const surrounded = " " + text + " ";
  return atlasNames.find(({ name }) => {
    if (!surrounded.includes(" " + name + " ")) return false;
    if (!ambiguousAtlasNames.has(name) || text === name) return true;
    return new RegExp(
      "\\b(in|at|from|near|about|to|where is|locate) " + name + "\\b",
    ).test(text);
  })?.province;
}

function atlasBrief(province, text) {
  const account = localAccounts[province.id];
  const contact = correspondence[province.id];
  const title = province.city
    ? province.city + " · " + province.name
    : province.name;
  let answer =
    "From the reader’s atlas — " +
    title +
    " (" +
    province.region +
    "). " +
    province.note;
  const followup = account?.questions.find(([question]) =>
    term(text, question),
  );
  if (followup)
    answer +=
      " In the local account, " +
      account.speaker.toLowerCase() +
      " answers, “" +
      followup[1] +
      "”";
  else if (
    account &&
    /\b(trade|goods|market|work|witness|account|testimony|voice|people)\b/.test(
      text,
    )
  )
    answer +=
      " The local account follows " +
      account.speaker.toLowerCase() +
      ". “" +
      account.statement +
      "”";
  if (/\b(letter|write|inquiry|courier|send|orders|messenger)\b/.test(text))
    answer += contact
      ? " Open the province record to send a letter. Allow " +
        contact.weeks +
        (contact.weeks === 1 ? " sitting" : " sittings") +
        " for the reply."
      : " The court has no correspondence route to this district.";
  return answer;
}
function matchingPaper(text, papers) {
  const tokens = words(text);
  let strongest = null,
    best = 0;
  for (const paper of papers) {
    for (const [name, option] of [
      [paper.title, null],
      ...paper.choices.map((c) => [c.label, c]),
    ]) {
      const key = fold(name);
      const content = words(key);
      const shared = [...content].filter((w) => tokens.has(w)).length;
      if (!term(text, key) && (shared < 2 || shared / content.size < 0.66))
        continue;
      const score =
        (term(text, key) ? 2 : 0) + shared / Math.max(1, content.size);
      if (score > best) {
        best = score;
        strongest = { paper, option };
      }
    }
  }
  return strongest;
}

const testimonyIndex = Object.entries(localRolls).flatMap(([siteId, roll]) =>
  roll.witnesses.map((person) => ({
    siteId,
    person,
    name: fold(person.name),
    inquiry: fold(person.question),
  })),
);

// A player may describe an existing kind of hearing before its petition arrives.
// Search the authored book for a distinctive title or ruling before treating
// that idea as unforeseen. This supplies possible terms without opening a docket.
const forms = campaignPapers.flatMap((paper) =>
  [paper.title, ...paper.choices.map((c) => c.label)].map((label) => ({
    paper,
    label: fold(label),
    tokens: words(label),
  })),
);

function knownForm(text) {
  const terms = words(text);
  return forms.find(({ label, tokens }) => {
    if (tokens.size >= 2 && term(text, label)) return true;
    if (tokens.size < 4) return false;
    let overlap = 0;
    for (const token of tokens) if (terms.has(token)) overlap++;
    return overlap >= 4 && overlap / tokens.size >= 0.85;
  })?.paper;
}

export function readQuestion(state, query) {
  const text = fold(query.question);
  const preset = known.find(
    ([id, q, label]) => id === query.topicId || q === text || label === text,
  );
  const witness = testimonyIndex.find(
    (entry) => term(text, entry.name) || entry.inquiry === text,
  );
  const site = witness
    ? sites.find((s) => s.id === witness.siteId)
    : siteIn(text);
  const province = !site && namedProvince(text);
  const concerned = Object.entries(factions).find(([, pattern]) =>
    pattern.test(text),
  )?.[0];
  const matched = matchingPaper(text, state.petitions);
  const form = !matched && !preset && !witness ? knownForm(text) : null;
  const askedTopic = rules.find(([, regex]) => regex.test(text))?.[0];
  let kind = "written",
    topic;
  if (preset) topic = preset[0];
  else if (offTopic.test(text)) topic = "outside";
  else if (witness) topic = "testimony";
  else if (form) topic = "form";
  else if (matched) topic = matched.option ? "option" : (askedTopic ?? "terms");
  else if (province) topic = "province";
  else if (
    scenario.test(text) &&
    deliberate.test(text) &&
    (ways.test(text) ||
      (new Set(text.match(parties) ?? []).size >= 2 && conflict.test(text))) &&
    words(text).size >= 7 &&
    (site || inWorld.test(text)) &&
    state.status === "active"
  ) {
    kind = "unforeseen";
    topic = "proposal";
  } else if (askedTopic) topic = askedTopic;
  else if (site) topic = "place";
  else if (concerned) topic = "estates";
  else topic = "clarify";
  return { kind, topic, site, concerned, matched, witness, form, province };
}

function selectPaper(state, advisor, query, result) {
  const papers = state.petitions;
  return (
    result.matched?.paper ??
    papers.find((p) => p.id === query.petitionId) ??
    papers.find((p) => !p.decision && p.advisorId === advisor.id) ??
    papers.find((p) => !p.decision) ??
    papers[0]
  );
}
function estateFact(state, id) {
  const groups = state.constituencies ?? [];
  const group =
    groups.find((f) => f.id === id) ??
    [...groups].sort((a, b) => a.standing - b.standing)[0];
  if (!group)
    return "The clerk has yet to enter an estate return for this sitting.";
  const trend =
    Number.isFinite(group.trend) && group.trend !== 0
      ? " (a change of " + signed(group.trend) + ")"
      : "";
  return (
    group.name +
    " stand at " +
    group.standing +
    "/100" +
    trend +
    ". " +
    group.description +
    (group.lastSettlement
      ? " At the last close, weekly changes moved their standing by " +
        signed(group.lastSettlement) +
        "."
      : "")
  );
}
function regionBy(state, metric, descending) {
  return sites
    .filter((s) => state.siteMetrics[s.id])
    .sort(
      (a, b) =>
        (state.siteMetrics[b.id][metric] - state.siteMetrics[a.id][metric]) *
          (descending ? 1 : -1) || a.name.localeCompare(b.name),
    )[0];
}
function singlePlace(state, site) {
  if (!site || !state.siteMetrics[site.id])
    return "The clerk has no current regional return for this seat.";
  const m = state.siteMetrics[site.id];
  return (
    site.seat +
    " represents " +
    site.name +
    " in the atlas. Its return records prosperity " +
    m.prosperity +
    ", infrastructure " +
    m.infrastructure +
    " and unrest " +
    m.unrest +
    ", each out of 100. The district's business includes " +
    site.resources.toLowerCase() +
    "."
  );
}
const readings = {
  accounts: "money",
  costs: "money",
  receipts: "money",
  debt: "money",
  diplomacy: "foreign",
  place: "local",
  infrastructure: "local",
  prosperity: "local",
  supplies: "local",
  unrest: "people",
  estates: "people",
  legitimacy: "people",
  priority: "people",
  stability: "people",
  terms: "business",
  recommend: "business",
  option: "business",
  brief: "business",
  recent: "record",
  precedent: "record",
  works: "time",
  mandates: "time",
  season: "time",
  closing: "time",
};
function paperTerms(paper) {
  if (!paper) return "There are no papers before this sitting.";
  if (paper.decision)
    return (
      "The ruling on “" +
      paper.title +
      "” is sealed: “" +
      paper.decision.label +
      "”."
    );
  return (
    "On “" +
    paper.title +
    "”:\n" +
    paper.choices
      .map(
        (c) =>
          "• " + c.label + " — " + (c.available ? c.effectLabel : c.reason),
      )
      .join("\n")
  );
}
function pendingLine(paper) {
  return paper ? " “" + paper.title + "” is the matter before us." : "";
}

// All quantities below are sourced from this player's current save. The written
// exchanges are intentionally usable in a fresh campaign with empty accounts.
export function writtenCounsel(state, query) {
  const result = readQuestion(state, query);
  const { topic, kind, site: named, concerned, matched } = result;
  const advisor = advisors.find((a) => a.id === query.advisor);
  if (!advisor) throw Error("Choose a councillor from this court.");
  const paper = selectPaper(state, advisor, query, result);
  const site = named ?? sites.find((s) => s.id === paper?.siteId);
  const active = state.petitions.filter((p) => !p.decision);
  const text = fold(query.question);
  const account = state.lastAccount;
  const quote =
    officeReadings[advisor.id]?.[readings[topic]] ??
    (readings[topic] ? advisor.voice : "");
  let answer;
  switch (topic) {
    case "province":
      answer = atlasBrief(result.province, text);
      break;
    case "form": {
      const form = result.form;
      answer =
        "The council book has terms for a similar hearing, “" +
        form.title +
        "”. " +
        form.choices
          .slice(0, 2)
          .map((c) => "“" + c.label + "” would mean: " + c.description)
          .join(" ") +
        " These are examples; the current docket sets out the rulings open to your seal.";
      break;
    }
    case "testimony": {
      const witness = result.witness.person;
      const testimony =
        fold(witness.question) === text ? witness.answer : witness.statement;
      answer =
        witness.name +
        ", " +
        witness.office.toLowerCase() +
        " at " +
        site.seat +
        ", gave this evidence: “" +
        testimony +
        "”";
      break;
    }
    case "witnesses": {
      const roll = localRolls[site?.id];
      answer = roll
        ? "The " +
          roll.institution.replace(/^the /i, "") +
          " at " +
          site.seat +
          " has entered two witnesses. " +
          roll.witnesses
            .map((w) => w.name + " (" + w.office + ")")
            .join(" and ") +
          ". " +
          roll.witnesses[0].name +
          " states: “" +
          roll.witnesses[0].statement +
          "”"
        : "No local witnesses are listed for this seat.";
      break;
    }
    case "petitioner":
      answer = paper
        ? (paper.petitioner ?? "The petitioners") +
          " bring “" +
          paper.title +
          "”. " +
          paper.summary +
          " " +
          (paper.reason ?? "The clerk has placed this matter on the docket.")
        : "No petition awaits a petitioner at this sitting.";
      break;
    case "coalition": {
      const groups = [...(state.constituencies ?? [])].sort(
        (a, b) => b.standing - a.standing,
      );
      const supporters = groups.filter((g) => g.standing >= 62);
      const nearest = groups.find((g) => g.standing < 62);
      answer = groups.length
        ? supporters.length +
          " of the five constituencies have reached 62 standing. " +
          (supporters.length
            ? "They are " + supporters.map((g) => g.name).join(", ") + ". "
            : "") +
          (nearest
            ? nearest.name +
              " at " +
              nearest.standing +
              "/100 are the nearest group below that threshold. "
            : "") +
          "The Crown seeks three such constituencies at settlement."
        : "This older settlement contains no coalition mandate.";
      if (groups.length)
        answer +=
          " Look beyond today's seal: a constituency left unheard for a full four-week review loses standing.";
      break;
    }
    case "brief":
      answer = active.length
        ? active.length +
          " " +
          (active.length === 1 ? "matter awaits" : "matters await") +
          " your seal. " +
          active
            .map(
              (p) =>
                "“" +
                p.title +
                "” (" +
                (sites.find((s) => s.id === p.siteId)?.seat ?? p.siteId) +
                ")",
            )
            .join("; ") +
          "."
        : "The docket is sealed. " +
          (state.status === "complete"
            ? "The settlement has been entered in the chronicle."
            : "You may close the sitting and receive the next account.");
      break;
    case "office":
      answer =
        "I am " +
        advisor.name +
        ", " +
        advisor.role +
        ". " +
        advisor.bio +
        " " +
        advisor.voice;
      break;
    case "recommend":
      answer = paper
        ? councilAdvice(
            state,
            advisor.id,
            "Which course do you recommend?",
            paper.id,
          )
        : advisor.voice;
      break;
    case "terms":
      answer = paperTerms(paper);
      break;
    case "option": {
      const c = matched.option;
      answer =
        "On “" +
        paper.title +
        "”, the proposal is “" +
        c.label +
        "”. " +
        c.description +
        " " +
        (c.available ? "The clerk projects " + c.effectLabel + "." : c.reason) +
        " " +
        (paper.decision
          ? "You have sealed “" + paper.decision.label + "”."
          : "It takes effect only if you seal it.");
      break;
    }
    case "accounts":
      answer =
        "The chest holds " +
        gbp(state.stats.treasury) +
        ". " +
        gbp(committedFunds(state)) +
        " is already promised to commissions, leaving " +
        gbp(availableFunds(state)) +
        " free to pledge.";
      break;
    case "costs":
      answer =
        "There is " +
        gbp(availableFunds(state)) +
        " free after existing commitments. " +
        paperTerms(paper);
      break;
    case "receipts":
      answer = account
        ? "At the close of sitting " +
          account.week +
          ", the officers collected " +
          gbp(account.receipts) +
          ". The household took " +
          gbp(account.household) +
          ", interest " +
          gbp(account.debtService) +
          ", and commissions " +
          gbp(account.projects) +
          ". The chest " +
          (account.net < 0 ? "fell" : "rose") +
          " by " +
          gbp(Math.abs(account.net)) +
          "."
        : "The first weekly account comes when you close this sitting. Receipts depend on trade, roads and order. Household costs, debt service and scheduled commission payments then come out of the chest.";
      if (Number.isFinite(account?.cooperation))
        answer +=
          " The schedule attributes " +
          poundsDelta(account.cooperation) +
          " to help from merchants and county officers, " +
          poundsDelta(account.passage) +
          " to Channel access and " +
          poundsDelta(account.seasonalCustoms) +
          " to the season.";
      break;
    case "debt":
      answer =
        "The Crown owes " +
        gbp(state.stats.debt) +
        " on the books. " +
        (account
          ? "The last account charged " +
            gbp(account.debtService) +
            " in debt service."
          : "The first weekly debt charge will be entered at the close of this sitting.") +
        " Any shortfall on ordinary costs is carried forward as debt when existing warrants tie up the remaining coin.";
      break;
    case "works": {
      const works = state.operations;
      answer = works.length
        ? "The outstanding warrants total " +
          gbp(committedFunds(state)) +
          ". " +
          works
            .slice(0, 3)
            .map(
              (o) =>
                o.title +
                " at " +
                (sites.find((s) => s.id === o.siteId)?.seat ?? o.siteId) +
                " has " +
                o.remainingWeeks +
                " " +
                (o.remainingWeeks === 1 ? "instalment" : "instalments") +
                " left (" +
                gbp(o.remainingBudget) +
                ")",
            )
            .join("; ") +
          "."
        : "No commissions are outstanding. Where a ruling offers a work, its warrant sets the whole sum aside; instalments leave the chest each week, and the stated local benefit follows on completion.";
      const guild = state.constituencies?.find((f) => f.id === "crafts");
      if (guild && works.length)
        answer +=
          " The guilds stand at " +
          guild.standing +
          "/100. At 65 or above they add two points to a finishing infrastructure work; below 35 its finish loses one.";
      break;
    }
    case "place":
      answer = singlePlace(state, site);
      break;
    case "unrest": {
      const s = named ?? regionBy(state, "unrest", true);
      const m = state.siteMetrics[s.id];
      answer =
        (named ? "The return for " : "The highest unrest return comes from ") +
        s.name +
        " (" +
        m.unrest +
        "/100). " +
        (state.petitions.find((p) => p.siteId === s.id && !p.decision)
          ?.summary ??
          "Review its local rulings in the chronicle to see which charges or reliefs have already reached the district.");
      break;
    }
    case "infrastructure": {
      const s = named ?? regionBy(state, "infrastructure", false);
      answer =
        (named
          ? "The works return from "
          : "The lowest works return comes from ") +
        s.seat +
        " (" +
        state.siteMetrics[s.id].infrastructure +
        "/100). Better infrastructure feeds future receipts. A promised repair changes the return on completion; entering a warrant merely starts the job.";
      break;
    }
    case "prosperity": {
      const high = regionBy(state, "prosperity", true),
        low = regionBy(state, "prosperity", false);
      answer = named
        ? singlePlace(state, named)
        : "The strongest trade return is " +
          high.name +
          " at " +
          state.siteMetrics[high.id].prosperity +
          "/100. " +
          low.name +
          " returns " +
          state.siteMetrics[low.id].prosperity +
          "/100. Select prosperity in the atlas to see where the other towns stand.";
      break;
    }
    case "supplies": {
      const food = state.petitions.find((p) =>
        /grain|bread|mill|market|victual|harvest/i.test(
          p.title + " " + p.summary,
        ),
      );
      answer = food
        ? "The nearest market evidence on this docket is “" +
          food.title +
          "”. " +
          food.summary +
          " " +
          (food.decision
            ? "The Crown sealed “" + food.decision.label + "”."
            : "Read the proposed terms before assigning the burden to buyers or carriers.")
        : "No separate food-price return is entered this week. " +
          singlePlace(state, site) +
          " Those figures show pressure on households; a price or yield would require evidence from a petitioner.";
      break;
    }
    case "stability":
      answer =
        "Stability stands at " +
        state.stats.stability +
        "/100. Regional unrest can carry over into national order at the weekly account. " +
        (active.find((p) =>
          /stability/.test(p.choices.map((c) => c.effectLabel).join(" ")),
        )?.title
          ? "At least one open ruling this sitting carries a stated change to stability."
          : "No open ruling expressly changes stability in its projections.");
      if (Number.isFinite(account?.publicOrderTarget))
        answer +=
          " At the last close, household and parish cooperation, the district returns and royal standing supported order of " +
          account.publicOrderTarget +
          "/100. The weekly adjustment was " +
          signed(account.publicOrderChange) +
          ".";
      break;
    case "legitimacy":
      answer =
        "The Crown's legitimacy is " +
        state.stats.legitimacy +
        "/100. " +
        (paper?.choices.some((c) => /legitimacy/.test(c.effectLabel))
          ? "The terms of “" +
            paper.title +
            "” carry a stated change to it. " +
            paperTerms(paper)
          : "Look for an explicit legitimacy effect among the proposed rulings. A gain for the treasury alone buys no such endorsement.");
      break;
    case "diplomacy":
      answer =
        "Relations with France stand at " +
        signed(state.stats.relations) +
        " on the −100 to +100 scale. " +
        (state.petitions.find((p) => p.category === "Diplomacy" && !p.decision)
          ?.summary ??
          "The atlas records local prosperity and unrest separately. A prosperous Channel port need not imply a warm reply from the French court.");
      break;
    case "estates":
      answer = estateFact(
        state,
        concerned ?? (query.petitionId ? paper?.factionId : undefined),
      );
      break;
    case "priority": {
      const id =
        typeof state.priority === "string"
          ? state.priority
          : state.priority?.factionId;
      const group = state.constituencies?.find((f) => f.id === id);
      answer = group
        ? "The council has given priority to " +
          group.name +
          ". " +
          estateFact(state, id)
        : "No constituency has a special priority recorded for this sitting. " +
          estateFact(state, concerned);
      break;
    }
    case "season":
      answer =
        "It is " +
        state.dateLabel +
        ". " +
        (state.season?.brief ??
          "The clerks use the date on each petition and warrant to keep successive sittings in order.") +
        " This is sitting " +
        state.week +
        " of " +
        (state.campaignWeeks ?? 12) +
        ".";
      break;
    case "mandates":
      answer =
        "The settlement falls after sitting " +
        (state.campaignWeeks ?? 12) +
        ". " +
        state.mandate
          .map(
            (m) =>
              m.title +
              " — " +
              (m.unit === "£" ? gbp(m.progress) : m.progress) +
              " of " +
              (m.unit === "£" ? gbp(m.target) : m.target) +
              (m.met ? " (met)" : ""),
          )
          .join("; ") +
        ". Recheck after closing the accounts.";
      break;
    case "precedent":
      answer = paper?.previous
        ? "In sitting " +
          paper.previous.week +
          " the Crown sealed “" +
          paper.previous.label +
          "” on “" +
          paper.previous.title +
          "”. The new paper returns with these terms: " +
          paper.summary
        : "No earlier ruling is cited on " +
          (paper ? "“" + paper.title + "”" : "this docket") +
          ". " +
          (state.rulings.at(-1)
            ? "The most recent seal elsewhere was “" +
              state.rulings.at(-1).label +
              "”."
            : "The first precedents will be the rulings you seal here.");
      break;
    case "recent": {
      const ev =
        state.chronicle.find((e) => e.type === "dispatch") ??
        state.chronicle[0];
      answer = ev
        ? "The latest entry " +
          (ev.dateLabel ? "of " + ev.dateLabel : "") +
          " reads “" +
          ev.title +
          "”. " +
          ev.text
        : "The clerks have no earlier minute for this reign.";
      break;
    }
    case "closing":
      answer =
        state.status === "complete"
          ? "The campaign has reached its settlement. Open the chronicle to read your record."
          : (active.length
              ? "There " +
                (active.length === 1
                  ? "is one unsealed paper"
                  : "are " + active.length + " unsealed papers") +
                " before closing."
              : "All papers have a seal; the sitting can close.") +
            " Closing collects receipts, pays obligations, advances works and enters a dispatch before the next docket is heard.";
      break;
    case "opening":
      answer =
        "Hear an open petition in the chamber, compare the projected effects of its rulings, and set your seal. Use the atlas to inspect the district and the mandate to judge the wider cost. You can consult any member of the council before deciding.";
      break;
    case "routing":
      answer =
        "Written counsel uses no API credit. You can turn on optional advice in the court menu. Only an express request for a second opinion on an unusual proposal consults a model. That advice cannot issue orders.";
      break;
    case "outside":
      answer =
        "I can speak for this council on English affairs, the estates, the accounts and matters before the seal." +
        pendingLine(paper) +
        " Which part of that business shall we examine?";
      break;
    case "proposal":
      answer =
        "The rolls contain no ruling on that particular arrangement. " +
        (paper
          ? "Our nearest matter in this audience is “" +
            paper.title +
            "”. " +
            (paper.decision
              ? "Its sealed terms are “" + paper.decision.label + "”."
              : "The terms you can seal are " +
                paper.choices
                  .filter((c) => c.available)
                  .map((c) => "“" + c.label + "”")
                  .join(" or ") +
                ".")
          : "A proposal would need a petition and a seal to enter the campaign.") +
        " Consider who would keep the record and who would bear the cost if the agreement failed.";
      break;
    default:
      answer =
        "Give me a seat, an estate, a ruling or an item in the account and I can put its return before you." +
        pendingLine(paper) +
        " You can also ask which choice I favour and why.";
      break;
  }
  return {
    kind,
    topic,
    answer: answer + (quote && topic !== "recommend" ? " " + quote : ""),
  };
}
