import {
  advisors,
  sites,
  campaignPapers,
  decide,
  advanceWeek,
  examineWitness,
  resolveInquiry,
  availableFunds,
  sendProvinceLetter,
  prioritizeConstituency,
} from "../game.js";
import { examinations } from "./examinations.js";
import { hearingReplies } from "./replies.js";
import { aftermath } from "./aftermath.js";
import { localRolls } from "./witnesses.js";
import { inquiry, leads } from "./claimant.js";
import { correspondence } from "../world/correspondence.js";
import {
  record,
  localEvidence,
  debate,
  intervene,
  turn,
  facts,
  consequence,
} from "./debate.js";
import {
  clerkNote,
  reference,
  allegiance,
  addressed,
  ordinal,
  officerName,
} from "./directions.js";
import { interpret, compareIntent } from "./intent.js";
import { writtenCounsel, readQuestion } from "./counsel.js";
import { lesson, tutorials, teach, say, normal } from "./lesson.js";
import {
  offices,
  councillor,
  surname,
  chances,
  opinion,
  checkOpinion,
  answerChallenge,
  memory,
  reputation,
  heed,
  sendOfficer,
} from "./privy.js";

const pending = (s) => s.petitions.filter((p) => !p.decision);
const visitor = (s, c) => s.petitions.find((p) => p.id === c.focus);
const named = (t) => addressed(t)[0];
const atCourt = (s) => advisors.filter((a) => a.id !== s.errand?.advisor);
const substitute = (s, avoid) => atCourt(s).find((a) => a.id !== avoid).id;
const nextTopic = (s) =>
  pending(s)[0]?.id || (!inquiry(s).entry ? "secret" : "end");
const current = (s, c) => (c.focus === "secret" ? inquiry(s) : visitor(s, c));
const unsealed = (s, c) =>
  s.status === "active" &&
  (c.focus === "secret"
    ? !inquiry(s).entry
    : !!visitor(s, c) && !visitor(s, c).decision);
const money = (n) => "£" + Math.abs(n).toLocaleString("en-GB");
const groups = {
  commons: "households",
  gentry: "gentry",
  church: "clergy",
  crafts: "guilds",
  merchants: "merchants",
};
const openings = {
  wool: "Thirty bales came down to the London wharf. Only twenty-nine appear in the collector’s book. The fleet sails on the next tide. Shall we charge every merchant for the shortfall or pay two clerks to trace the missing bale?",
  breton:
    "Anne of Brittany is now Queen of France. A Breton captain is waiting on the quay at Brest with her old seal on his pass. Paris wants a say in every crossing. Will you honour his papers?",
  tin: "Six Cornish villages have sent you a purse for seven. The seventh tin working is under water. Its neighbours refuse to pay the difference.",
};
const line = (c, text, report) => say(c, "clerk", text, undefined, report);
const scene = (c, text) => say(c, "scene", text);
const reply = (c, text, report) => say(c, c.lead, text, undefined, report);
function deadline(s) {
  const q = inquiry(s);
  const promise = s.pledge?.due === s.week && !s.pledge.kept;
  return [
    promise
      ? "You owe the " +
        groups[s.pledge.factionId] +
        " a favourable ruling this week."
      : "",
    !q.entry && q.deadline === s.week
      ? "Your last chance to answer “" + q.title + "” is this sitting."
      : "",
  ]
    .filter(Boolean)
    .join(" ");
}
// Each unfinished matter owns its order. Keep only references to live terms
// and public statements. Revalidate money, offices and promises on return.
function enter(s, c, id) {
  if (c.focus && unsealed(s, c)) {
    c.files ??= {};
    const {
      draft,
      officer,
      promise,
      backed,
      disputed,
      stance,
      lead,
      claims,
      checked,
      dismissed,
      testimony,
    } = c;
    c.files[c.focus] = {
      draft,
      officer,
      promise,
      backed,
      disputed,
      stance,
      lead,
      claims,
      checked,
      dismissed,
      testimony,
    };
    if (id === "secret" && c.focus !== "secret") c.returnFocus = c.focus;
  }
  const file = c.files?.[id];
  if (!file) return introduce(s, c, id);
  delete c.files[id];
  const p = id === "secret" ? inquiry(s) : s.petitions.find((x) => x.id === id);
  if (!p || p.decision || p.entry) return introduce(s, c, id);
  Object.assign(c, file, {
    focus: id,
    stage: "floor",
    title: p.title,
    offer: null,
    arrived: false,
    debated: id,
    odds: null,
  });
  if (c.lead === s.errand?.advisor) c.lead = substitute(s, c.lead);
  if (c.stance === s.errand?.advisor) c.stance = null;
  scene(c, "Resuming · " + p.title);
  if (!c.draft) {
    line(c, openings[p.paperId] || p.summary);
    return;
  }
  const draft = candidates(s, c).find((k) => k.id === c.draft);
  if (!draft) {
    discard(c);
    line(
      c,
      "The earlier draft can no longer be carried out. These are the terms still open to you.",
    );
    options(s, c);
    return;
  }
  if (c.officer && s.errand) {
    line(
      c,
      surname(s.errand.advisor) +
        " is already away this week. I have kept the order here for you.",
    );
    c.officer = null;
  }
  if (c.officer) c.odds = chances(s, c.officer, p);
  if (c.promise && !bargains(s, c).includes(c.promise)) {
    c.promise = null;
    line(
      c,
      "The earlier bargain is no longer possible. The rest of your order stands.",
    );
  }
  preview(s, c, draft);
}
function introduce(s, c, id) {
  const p = id === "secret" ? inquiry(s) : s.petitions.find((v) => v.id === id);

  Object.assign(c, {
    focus: id,
    disputed: null,
    backed: null,
    testimony: null,
    dismissed: null,
    arrived: false,
    debated: null,
    stage: "floor",
    claims: {},
    lead: "morton",
    draft: null,
    promise: null,
    officer: null,
    offer: null,
    who: null,
    checked: {},
    stance: null,
  });
  if (s.status === "complete") {
    c.title = s.ending?.title || "The final settlement";
    c.stage = "finished";
    scene(c, "The spring council rises.");
    line(c, s.ending?.summary || s.ending?.description);
    line(c, s.ending?.inquiry);
    return;
  }
  if (!p) {
    c.title = "The weekly account";
    c.stage = "after";
    line(
      c,
      "All the petitions bear your seal. You can close the sitting now. " +
        deadline(s),
    );
    return;
  }
  c.title = p.title;
  c.lead =
    s.errand?.advisor === p.advisorId
      ? substitute(s, p.advisorId)
      : p.advisorId;
  if (id === "secret") scene(c, "The doors close. A sealed letter is opened.");
  else if (c.lines.length)
    scene(c, p.title + " · " + sites.find((x) => x.id === p.siteId)?.seat);
  if (id === "secret") {
    if (p.entry) {
      line(c, p.entry.label + ". " + p.entry.reply);
      c.stage = "after";
      return;
    }
    reply(c, p.summary);
    line(
      c,
      "Reply by sitting " +
        p.deadline +
        ". This inquiry is private. You may set it aside.",
    );
    return;
  }
  if (p.decision) {
    const entry = s.chronicle.find((e) => e.petitionId === p.id);
    line(
      c,
      "You sealed “" + p.decision.label + "”. " + spoken(entry?.text || ""),
      record(s, p, "Sealed ruling", entry?.text || p.decision.label),
    );
    c.stage = "after";
    return;
  }
  const memoryNote = memory(s, c.lead).last;
  if (
    memoryNote?.followed &&
    memoryNote.week < s.week &&
    !c.visits?.[c.lead] &&
    !c.turns?.trusted
  ) {
    reply(
      c,
      "You trusted me over “" +
        memoryNote.title +
        (memoryNote.stoodBy
          ? "”, even when the clerk found against me. I haven’t forgotten."
          : "”. Let me speak freely again today."),
    );
    c.turns = { ...c.turns, trusted: 1 };
  }
  c.visits = { ...c.visits, [c.lead]: true };
  const testimony = record(
    s,
    p,
    "Petition",
    p.petitioner + "\n" + p.reason + "\n\n" + localEvidence(s, p),
  );
  if (p.paperId === "wool")
    say(
      c,
      "visitor",
      "Thirty bales came down our stairs, Your Grace. The collector has written twenty-nine. The ships sail on the next tide.",
      "Agnes Soper · Wharf tally keeper",
      testimony,
    );
  else if (p.paperId === "breton")
    say(
      c,
      "visitor",
      "My captain sits at Brest with a pass under Anne’s old seal. She’s Queen of France now. Will your officers still honour it?",
      "Yvon Le Roux · Ship’s factor",
      testimony,
    );
  else if (p.paperId === "tin")
    say(
      c,
      "visitor",
      "Six villages have sent their dues. The seventh working is under water. Shall I tell the six they must pay for seven?",
      "Jowan Pryn · Tin carrier",
      testimony,
    );
  else say(c, "visitor", p.summary, p.petitioner, testimony);

  if (p.previous)
    line(
      c,
      "They last came to you in sitting " +
        p.previous.week +
        ". You ruled “" +
        p.previous.label +
        "”.",
    );
  if (
    s.pledge?.due === s.week &&
    !s.pledge.kept &&
    p.choices.some((v) => v.trust?.[s.pledge.factionId] > 0)
  )
    line(
      c,
      "A ruling here could keep your word to the " +
        groups[s.pledge.factionId] +
        ".",
    );
  debate(s, c, p);
}
function begin(s) {
  const c = { lines: [], visits: {} };
  if (s.status !== "complete" && deadline(s)) line(c, deadline(s));
  enter(s, c, nextTopic(s));
  return c;
}
function candidates(s, c) {
  const p = current(s, c);
  if (!p || !unsealed(s, c)) return [];
  return p.choices.filter(
    (x) =>
      x.available !== false &&
      !x.reason &&
      availableFunds(s) + (x.effects.treasury || 0) >= 0,
  );
}
const ordinary = (s, c) => visitor(s, c) && unsealed(s, c);
function bargains(s, c) {
  if (!ordinary(s, c) || s.pledge || s.week >= s.campaignWeeks - 1) return [];
  const draft = candidates(s, c).find((k) => k.id === c.draft);
  return Object.keys(draft?.trust || {}).filter((k) => draft.trust[k] < 0);
}
function people(s, c) {
  const p = visitor(s, c);
  if (!p) return [];
  const hearing = examinations[p.paperId];
  if (hearing && !s.examination) return [hearing.question, hearing.alternative];
  return localRolls[p.siteId].witnesses.map((w) => w.question);
}
function askFor(s, c) {
  const q = inquiry(s);
  const next = pending(s).length ? "Hear next petition" : "Close the sitting";
  const inquiryButton =
    !q.entry && c.focus !== "secret" ? "Private inquiry" : null;
  const names = atCourt(s).map((a) => surname(a.id));
  const open = candidates(s, c);
  const target = reference(c);
  const hasClaim =
    target &&
    s.errand?.advisor !== target &&
    open.some((x) => x.id === c.claims?.[target]?.id);
  const take = hasClaim
    ? c.stage === "dispute"
      ? "Trust " + surname(target) + " anyway"
      : "Follow " + surname(target)
    : null;
  const resume = c.draft ? "Return to draft" : null;
  const back =
    resume || (unsealed(s, c) ? "Back to the hearing" : "Back to court");
  const privateMatter = c.focus === "secret";
  const exit = privateMatter ? "Set this aside" : null;
  switch (c.stage) {
    case "finished":
      return ["Read my settlement", "Read the chronicle"];
    case "brief":
      return pending(s).length
        ? ["Hear first petition", inquiryButton, "What are my goals?"]
        : ["Close the sitting", inquiryButton];
    case "after":
      return pending(s).length
        ? [next, inquiryButton, "Who is waiting?"]
        : [inquiryButton, next, "What are my goals?"];
    case "closing":
      return [
        s.week === s.campaignWeeks ? "Conclude campaign" : "Advance one week",
        inquiryButton,
        "Wait",
      ];
    case "draft":
      return [
        privateMatter ? "Send instructions" : "Seal it",
        ...(ordinary(s, c) && !s.errand
          ? [c.officer ? "Change officer" : "Who should carry it out?"]
          : []),
        ...(c.promise
          ? ["Withdraw bargain"]
          : bargains(s, c).map((k) => "Bargain with the " + groups[k])),
        "Change my mind",
        exit,
      ];
    case "assign":
      return [...names.map((n) => "Entrust it to " + n), "Use the clerk", back];
    case "witness":
      return [...people(s, c), "Show my options", back];
    case "docket":
      return [
        ...pending(s).map((x) => x.title),
        inquiryButton,
        ...(!pending(s).length ? ["Close the sitting"] : []),
        back,
      ];
    case "summon":
      return [...names.map((n) => "Summon " + n), back];
    case "terms":
      return [
        ...open.map((v) => v.label),
        ordinary(s, c) ? "Hear advice" : exit,
        back,
      ];
    case "advice":
      return [
        take,
        "Check that claim",
        resume,
        "Show my options",
        "Call a witness",
      ];
    case "dispute":
      return [
        take,
        "Correct him in public",
        "Speak to him privately",
        resume,
        "Show my options",
        "Let it pass",
      ];
    case "checked":
      return [
        take,
        resume,
        "Show my options",
        "Hear another opinion",
        ordinary(s, c) ? "Call a witness" : null,
      ];
    default:
      return [
        ordinary(s, c) && hasClaim
          ? "Check " + surname(target) + "’s claim"
          : "What do you advise?",
        ordinary(s, c) ? "Call a witness" : "Review evidence",
        "Show my options",
        exit,
      ];
  }
}
function prompts(s, c) {
  return [...new Set(askFor(s, c).filter(Boolean))];
}
// Bring pre-debate saves into a hearing once, without writing on a GET.
function chamber(s) {
  const old = s.conversation;
  if (!old) return begin(s);
  if (old.debated === undefined && old.stage === "floor" && ordinary(s, old)) {
    const c = structuredClone(old);
    debate(s, c, visitor(s, c));
    return c;
  }
  if (
    old.stage === "brief" ||
    (old.stage === "after" && pending(s).length && old.debated === undefined)
  ) {
    const c = structuredClone(old);
    admit(s, c);
    return c;
  }
  return old;
}
function admit(s, c) {
  if (!pending(s).length) return;
  enter(s, c, pending(s)[0].id);
  c.arrived = true;
}
export function audience(s) {
  if (s.school !== null) {
    const l = s.school || lesson();
    return {
      tutorial: true,
      title: "The widow’s penny",
      step: l.step,
      lines: l.lines,
      prompts: tutorials[l.step],
      art: "fair",
    };
  }
  const c = chamber(s);
  const open = candidates(s, c);
  const clerk = clerkNote(
    s,
    c,
    current(s, c),
    open.find((k) => k.id === c.draft),
    open,
  );
  const q = inquiry(s);
  return {
    clerk: {
      ...clerk,
      canAsk: !!ordinary(s, c),
      privateOpen: !q.entry && c.focus !== "secret",
      deadline: q.deadline,
      cases: pending(s)
        .filter((v) => v.id !== c.focus)
        .map((v) => ({ title: v.title, draft: !!c.files?.[v.id]?.draft })),
      canClose: !pending(s).length,
    },
    title: c.title,
    lines: c.lines.map((l) => {
      // Earlier versions printed the whole ledger in chat. Leave the saved
      // transcript intact, moving the old figures into its margin at display.
      if (l.who === "you" || l.report || !/[+−-]£?\d|\d+%|\/100/.test(l.text))
        return l;
      return {
        ...l,
        text: spoken(l.text) || "The figures are in the margin.",
        report: { title: "Earlier record", detail: l.text },
      };
    }),
    prompts: prompts(s, c),
    stage: c.stage,
    lead: c.lead,
    focus: c.focus,
    offer: c.offer,
    art: c.focus === "secret" ? inquiry(s).art : null,
    officer: c.officer,
  };
}
function preview(s, c, k, reason, backed) {
  const secret = c.focus === "secret";
  const extra = secret
    ? k.gains
        .filter((id) => !inquiry(s).clues.includes(id))
        .map((id) => leads[id])
        .join(", ")
    : "";
  const figures = secret
    ? Object.entries(k.effects)
        .map(
          ([key, value]) =>
            (value > 0 ? "+" : "−") +
            (key === "treasury" ? money(value) : Math.abs(value)) +
            " " +
            (key === "relations" ? "French relations" : key),
        )
        .join(", ")
    : k.effectLabel;
  const fulfil =
    s.pledge?.due === s.week &&
    !s.pledge.kept &&
    k.trust?.[s.pledge.factionId] > 0;
  c.stage = "draft";
  const same = c.draft === k.id;
  if (!same) discard(c);
  c.draft = k.id;
  if (backed) c.backed = backed;
  const p = current(s, c);
  const project = campaignPapers
    .find((v) => v.id === p.paperId)
    ?.choices.find((x) => x.id === k.id)?.work;
  const impact = secret ? "" : consequence(p, k);
  const terms = project
    ? money(project.budget) +
      " must be set aside for " +
      project.weeks +
      " weeks."
    : "";
  line(
    c,
    [
      "Draft · " + k.label,
      c.backed
        ? "You stand by " +
          surname(c.backed) +
          " despite the clerk’s finding. The figures in the book still apply."
        : "",
      c.officer ? surname(c.officer) + " will carry it out." : "",
      c.promise
        ? "You have offered the " + groups[c.promise] + " a hearing next week."
        : "",
      k.description,
      terms,
      impact,
      extra ? "We may learn of " + extra + "." : "",
      fulfil
        ? "This would keep your word to the " + groups[s.pledge.factionId] + "."
        : "",
    ]
      .filter(Boolean)
      .join("\n"),
    record(
      s,
      p,
      "Draft · forecast",
      [
        reason ? "The clerk matched your words to " + reason + "." : "",
        k.label,
        figures,
        "Nothing has been sealed.",
      ]
        .filter(Boolean)
        .join("\n"),
    ),
  );
  if (!secret && !same) intervene(s, c, p, k);
  if (backed) {
    c.stance = backed;
    // The protest does not replace the man the player just chose.
    say(
      c,
      backed,
      "You’ve heard the objection and still given me a hearing, Sire. I stand by “" +
        k.label +
        "”.",
    );
  }
}
function speakFor(s, c, id) {
  if (id === s.errand?.advisor) {
    line(
      c,
      surname(id) +
        " is away carrying out your order on “" +
        s.errand.title +
        "”. He returns next week.",
    );
    return false;
  }
  if (c.dismissed === id) c.dismissed = null;
  if (id !== c.lead) {
    scene(
      c,
      surname(c.lead) +
        " withdraws. " +
        councillor(id).name +
        " takes his place.",
    );
    c.lead = id;
  }
  const prev = memory(s, id).last;
  if (prev && prev.week < s.week && !c.visits?.[id]) {
    reply(
      c,
      prev.followed
        ? "You trusted me over “" +
            prev.title +
            (prev.stoodBy
              ? "”, even after the clerk challenged my figures. I owe you a fair answer."
              : "”. I remember it.")
        : "You chose another course over “" +
            prev.title +
            "”. Will you hear me this time?",
    );
    c.visits = { ...c.visits, [id]: true };
  }
  return true;
}
function counsel(s, c, id) {
  if (!speakFor(s, c, id)) return;
  const p = current(s, c);
  if (!unsealed(s, c)) {
    c.stage = "after";
    reply(c, offices[id].motive);
    line(c, reputation(s, id));
    return;
  }
  if (c.focus === "secret") {
    c.stage = c.draft ? "draft" : "floor";
    reply(
      c,
      p.advisorId === id
        ? p.counsel
        : offices[id].motive +
            " " +
            (inquiry(s).missing.length
              ? "Protecting a witness will take more evidence."
              : "You have the means to protect your witnesses."),
    );
    return;
  }
  const judgement = c.claims[id] || opinion(s, id, p);
  if (!judgement) {
    line(c, "There is no affordable course before you.");
    return;
  }
  c.claims[id] = judgement;
  c.stance = id;
  c.stage = "advice";
  const prior = c.lines.some(
    (x) => x.who === id && x.report?.matter === p.title,
  );
  const option = p.choices.find((x) => x.id === judgement.id);
  reply(
    c,
    prior
      ? [
          turn(c, "repeat", [
            "I stand by my advice.",
            "The point I’d press is this.",
            "Let me put it another way.",
            "Look at what they ask of you.",
          ]),
          option.description,
          judgement.reason,
          judgement.caution,
        ]
          .filter(Boolean)
          .join(" ")
      : judgement.text,
    record(
      s,
      p,
      "Counsel",
      option.label +
        "\n" +
        offices[id].motive +
        "\nSay “Check " +
        surname(id) +
        "’s claim” to have the clerk examine it.",
    ),
  );
}
function witness(s, c, t) {
  const p = visitor(s, c),
    h = examinations[p.paperId];
  const list = localRolls[p.siteId].witnesses;
  const sworn = h && !s.examination;
  const questions = people(s, c);
  let i = questions.map(normal).indexOf(t);
  if (c.stage === "witness" && i === -1) {
    if (/^(first|1|first question|new ruling)$/.test(t)) i = 0;
    if (/^(second|2|second question|public)$/.test(t)) i = 1;
    if (
      sworn &&
      p.paperId === "wool" &&
      /which bale|green bale|missing bale/.test(t)
    )
      i = 0;
  }
  if (i !== -1) {
    if (sworn) {
      const changed = examineWitness(s, p.id, i === 0 ? "terms" : "public");
      Object.assign(s, changed);
      say(
        c,
        "visitor",
        s.examination.statement,
        h.name,
        record(
          s,
          p,
          "Sworn testimony",
          questions[i] +
            "\n" +
            (i === 0 ? h.ruling.label : facts(s.examination)),
        ),
      );
      line(
        c,
        i === 0
          ? "That gives you another course. “" +
              h.ruling.label +
              "” is now open to you."
          : "The " + groups[h.group] + " have had their say in public.",
      );
      c.stance = null;
      c.disputed = null;
      // The original proposals stay in the record. New testimony may
      // introduce another course without erasing what someone said earlier.
      c.testimony = p.id;
    } else
      say(c, "visitor", list[i].answer, list[i].name + " · " + list[i].office);
    if (sworn) debate(s, c, visitor(s, c), "evidence");
    else
      scene(
        c,
        turn(c, "witness", [
          "The witness steps down.",
          "The clerk folds the deposition.",
          "The witness bows and waits at the door.",
        ]),
      );
    c.stage = "terms";
    return;
  }
  c.stage = "witness";
  if (sworn) {
    say(
      c,
      "visitor",
      h.statement,
      h.name,
      record(
        s,
        p,
        "Witness under oath",
        "You can put one question under oath this sitting. The sworn answer may reveal another ruling or give the " +
          groups[h.group] +
          " a public hearing.",
      ),
    );
    line(
      c,
      turn(c, "oath", [
        "One question under oath, Sire. Seek new terms or let the " +
          groups[h.group] +
          " be heard in public.",
        "Shall I take evidence for a different writ, or record the grievance of the " +
          groups[h.group] +
          "? We have time for one.",
        "The oath binds one answer. Ask for a remedy or give the " +
          groups[h.group] +
          " the floor.",
      ]),
    );
  } else {
    for (const w of list)
      say(c, "visitor", w.statement, w.name + " · " + w.office);
  }
}
function complete(s, c, k) {
  const p = current(s, c);
  if (c.focus === "secret") {
    const next = resolveInquiry(s, p.week, k.id);
    Object.assign(s, next);
    const entry = inquiry(s).entry;
    line(c, entry.reply);
    if (entry.gains.length)
      line(
        c,
        "Evidence secured · " + entry.gains.map((key) => leads[key]).join(", "),
      );
    if (p.next) scene(c, "Expect word in sitting " + p.next + ".");
  } else {
    const next = decide(s, p.id, k.id, c.promise);
    Object.assign(s, next);
    heed(s, c, k);
    const response = hearingReplies[p.paperId]?.[k.id];
    const result =
      k.id === "under-oath"
        ? examinations[p.paperId]?.outcome
        : aftermath[p.paperId]?.[k.id];
    const recordEntry = s.chronicle[0];
    const receipt = record(
      s,
      p,
      "Under seal · " + k.label,
      recordEntry.text
        .split(" The ledger")[0]
        .split(" The change in standing")[0] +
        "\n\n" +
        (facts(recordEntry) || "No immediate change to the accounts."),
    );
    scene(c, "Sealed · " + k.label);
    if (response)
      say(c, "visitor", response[1], response[0].replace(", ", " · "), receipt);
    else line(c, result || k.description, receipt);
    const work = s.operations.find((o) => o.id === p.id + "-work");
    if (work)
      line(
        c,
        money(work.totalBudget) +
          " set aside. " +
          work.title +
          " is due at the close of sitting " +
          (work.startedWeek + work.totalWeeks - 1) +
          ".",
      );

    if (recordEntry.fulfilled)
      line(
        c,
        "You kept your word to the " + groups[recordEntry.fulfilled] + ".",
      );
    if (c.promise)
      line(
        c,
        "The " + groups[c.promise] + " expect a favourable ruling next week.",
      );
    if (c.officer) {
      sendOfficer(s, c.officer, p, c.odds);
      scene(
        c,
        surname(c.officer) +
          " leaves on the King’s business. He will report at the close of the sitting.",
      );
      if (c.lead === c.officer) c.lead = substitute(s, c.officer);
    }
  }
  discard(c);
  c.stage = "after";
  if (c.files) delete c.files[c.focus];
  if (pending(s).length) {
    if (c.focus === "secret" && pending(s).some((x) => x.id === c.returnFocus))
      enter(s, c, c.returnFocus);
    else admit(s, c);
  } else
    line(
      c,
      "The public business is settled. " +
        (!inquiry(s).entry ? "A private letter still waits. " : "") +
        deadline(s),
    );
}
function close(s, c) {
  const next = advanceWeek(s);
  for (const key of Object.keys(s))
    if (!Object.hasOwn(next, key)) delete s[key];
  Object.assign(s, next);
  const end = s.status === "complete",
    past = end ? s.week : s.week - 1;
  c.files = {};
  c.returnFocus = null;
  c.testimony = null;
  c.disputed = null;
  discard(c);
  c.visits = {};
  c.claims = {};
  c.checked = {};
  c.stance = null;
  c.focus = "end";
  c.title = end ? s.ending.title : "The morning dispatch";
  c.lead = "morton";
  c.stage = end ? "finished" : "brief";
  scene(
    c,
    end ? "The spring settlement" : s.dateLabel + " · Sitting " + s.week,
  );
  for (const e of [...s.chronicle].reverse()) {
    if (
      e.week === past &&
      ["return", "pledge", "completion", "dispatch", "review"].includes(e.type)
    ) {
      if (e.advisor) scene(c, e.title + ".");
      const text =
        e.type === "completion"
          ? e.title +
            ". " +
            (consequence(e, e) || "The final account has come in.")
          : spoken(e.text) || e.title + ".";
      say(c, e.advisor || "clerk", text, undefined, {
        ...record(s, null, e.title, e.text, e.siteId),
        week: past,
      });
    }
    if (e.week === s.week && e.received)
      line(
        c,
        e.title + "\n" + spoken(e.text),
        record(s, null, e.title, e.text, e.siteId),
      );
  }
  const n = s.lastAccount.net;
  line(
    c,
    "The treasury " +
      (n === 0
        ? "held steady"
        : (n > 0 ? "rose" : "fell") + " by " + money(n)) +
      " to " +
      money(s.stats.treasury) +
      ".",
    {
      week: past,
      title: "Exchequer · weekly account",
      detail:
        "Opening balance " +
        money(s.lastAccount.openingBalance) +
        "\nReceipts " +
        money(s.lastAccount.receipts) +
        "\nHousehold " +
        money(s.lastAccount.household) +
        "\nDebt service " +
        money(s.lastAccount.debtService) +
        "\nWorks " +
        money(s.lastAccount.projects) +
        "\nClosing balance " +
        money(s.stats.treasury),
    },
  );
  if (end) {
    line(c, s.ending.summary);
    line(c, s.ending.inquiry);
    return;
  }
  if (s.audience)
    line(
      c,
      spoken(s.audience.text),
      record(s, null, "Priority audience", s.audience.text),
    );
  const q = inquiry(s);
  if (!q.entry && q.week === s.week)
    line(c, "A letter in a private hand · " + q.title + ".");
  if (deadline(s)) line(c, deadline(s));
  admit(s, c);
}

function discard(c) {
  Object.assign(c, {
    draft: null,
    officer: null,
    promise: null,
    backed: null,
    odds: null,
  });
}
function options(s, c) {
  if (!unsealed(s, c)) {
    c.stage = "after";
    line(
      c,
      pending(s).length
        ? "Your unsealed petitions are waiting."
        : "All public matters have been settled. You may close this sitting.",
    );
    return;
  }
  c.stage = "terms";
  const p = current(s, c),
    open = candidates(s, c);
  line(
    c,
    p.choices
      .map(
        (x, i) =>
          x.label +
          "\n" +
          (open.some((k) => k.id === x.id)
            ? x.description
            : x.reason || "Insufficient free funds."),
      )
      .join("\n\n"),
  );
}
// The clerk can read the whole return on request. In the room report the
// substance, with numerical projections and game thresholds in the margin.
function spoken(text) {
  return (text || "")
    .split(/(?<=[.!?])\s+|\n/)
    .filter(
      (x) =>
        !/[+−-]£?\d|\d+\s*(?:%|\/100|standing|legitimacy)|out of 100|\b(?:standing|prosperity|stability|legitimacy|unrest|infrastructure) (?:of |is |at )?\d/i.test(
          x,
        ),
    )
    .join(" ")
    .trim();
}
function reportAnswer(s, c, p, query, reading, prefer) {
  const result = writtenCounsel(s, query);
  if (prefer && ["recommend", "clarify"].includes(result.topic))
    Object.assign(
      result,
      writtenCounsel(s, { ...query, question: "Treasury" }),
    );
  const site = reading.site || sites.find((v) => v.id === p?.siteId);
  const m = s.siteMetrics[site?.id];
  const worst = Object.values(s.constituencies || []).sort(
    (a, b) => a.standing - b.standing,
  )[0];
  const supporters =
    s.constituencies?.filter((x) => x.standing >= 62).map((x) => x.name) || [];
  const low = sites
    .filter((v) => !["paris", "brittany", "normandy"].includes(v.id))
    .sort((a, b) => s.siteMetrics[b.id].unrest - s.siteMetrics[a.id].unrest)[0];
  const setting = reading.site || low;
  const prior = s.history.at(-1);
  const revenues = s.lastAccount;
  const balance = s.stats.treasury - prior.treasury;
  const change = balance
    ? (balance > 0
        ? "Our rulings have brought in "
        : "Our rulings have taken ") +
      money(balance) +
      " since the last account. "
    : revenues
      ? "Last week we collected " +
        money(revenues.receipts) +
        " and spent " +
        money(revenues.household) +
        " on the household alone. "
      : "We have yet to close our first account. ";
  const fact =
    site && m
      ? site.seat +
        " lives by " +
        site.resources.toLowerCase() +
        ". " +
        (m.prosperity >= 65
          ? "Trade is brisk. "
          : m.prosperity >= 45
            ? "Business holds steady. "
            : "Trade is thin. ") +
        (m.unrest >= 35
          ? "The townsfolk have grievances to air."
          : "The streets are fairly quiet.")
      : "";
  const sayings = {
    mandates:
      "By spring, keep £40,000 clear of commitments and new borrowing, secure peace at home and come to terms with France. We need three of the five estates behind us. " +
      (supporters.length
        ? "We can count on " + supporters.join(", ") + " today."
        : "None has firmly declared for us yet."),
    coalition:
      (supporters.length
        ? "We can count on " + supporters.join(", ") + ". "
        : "No estate has firmly declared for us. ") +
      "The " +
      worst?.name +
      " most need our ear.",
    place: fact,
    prosperity: fact,
    unrest:
      setting.seat +
      (reading.site
        ? " reports " +
          (s.siteMetrics[setting.id].unrest >= 35
            ? "trouble in the streets."
            : "little open disorder.")
        : " has the most restless streets in our returns. Trouble at market costs us customs and makes it harder to keep the peace."),
    stability:
      (s.stats.stability >= 80
        ? "The peace is holding. "
        : "There’s still work to do before we can count on peace at home. ") +
      low.seat +
      " gives us most cause for concern.",
    legitimacy:
      s.stats.legitimacy >= 65
        ? "Your writ still carries weight in the counties. The collectors depend on that."
        : "The receivers find it harder to collect when your word carries so little weight.",
    diplomacy:
      s.stats.relations >= 10
        ? "The French are well disposed. Our merchants have an easier passage."
        : s.stats.relations < 0
          ? "The French receive us coldly. It costs our merchants at the crossing."
          : "Paris will hear us, though we have yet to secure an accord.",
    accounts:
      change +
      money(s.stats.treasury) +
      " in the chest, of which " +
      money(availableFunds(s)) +
      " is free to spend. We owe " +
      money(s.stats.debt) +
      ".",
    terms: p?.choices
      ?.map((k) => k.label + " — " + (k.reason || k.description))
      .join("\n\n"),
    option: reading.matched?.option?.description,
    estates: (
      s.constituencies?.find((x) => x.id === reading.concerned) || worst
    )?.description,
  };
  let answer =
    sayings[result.topic] ||
    spoken(result.answer) ||
    "I have laid the full reckoning beside my name, Sire.";
  if (result.kind === "unforeseen") {
    c.offer = query;
    answer =
      (/two keys|custody|counterseal|escrow/.test(normal(query.question))
        ? "If one keeper refuses to turn his key, who opens the chest? I’d make both answer to a third man chosen before the money goes in."
        : turn(c, "proposal", [
            "There’s no warrant for that arrangement yet. Who would answer for it if the parties fell out?",
            "We have no precedent for those terms. I’d want a surety from each side before trusting either with the whole.",
            "I cannot put that bargain under your seal as it stands. Which party will keep the record, and who will see the account?",
          ])) +
      (p?.choices && !p.decision
        ? " The courses I can put into a writ today are " +
          p.choices
            .filter((k) => k.available !== false && !k.reason)
            .map((k) => "“" + k.label + "”")
            .join(" or ") +
          "."
        : "");
  }
  if (result.topic === "clarify")
    answer = turn(c, "clarify", [
      "Which do you mean, Your Grace, the terms of the order or the evidence for it?",
      "Give me a town, a name or a clause to look up in the rolls.",
      "I’m unsure of your meaning. Shall I read the choices before us?",
    ]);
  const report = record(
    s,
    p,
    result.kind === "unforeseen" ? "A new proposal" : "Council record",
    result.answer,
    reading.province?.id || site?.id,
  );
  if (
    result.kind !== "unforeseen" &&
    site &&
    ["prosperity", "infrastructure", "unrest", "place"].includes(result.topic)
  )
    report.detail +=
      "\n\n" +
      localEvidence(s, {
        siteId: (result.topic === "unrest" ? setting : site).id,
      });
  if (result.topic === "unrest")
    Object.assign(report, { siteId: setting.id, place: setting.seat });
  if (result.kind === "unforeseen") report.offer = true;
  reply(c, answer, report);
}
const confirmOrder =
  /^(?:(?:i|please) )?(?:seal|seal it|seal the ruling|seal this|seal the order|seal my order|seal the draft|confirm|confirm ruling|issue the order|send instructions|send them|send it|do it|make it so|approve|agreed)$/;
const confirmTime =
  /^(advance one week|conclude campaign|end the week|yes|confirm|advance|close it)$/;
function guide(s, c) {
  const p = current(s, c),
    open = candidates(s, c);
  const note = clerkNote(
    s,
    c,
    p,
    open.find((k) => k.id === c.draft),
    open,
  );
  return [note.guidance, note.draft ? "Draft held · " + note.draft : ""]
    .filter(Boolean)
    .join("\n");
}
function leaveLetter(s, c) {
  const open = pending(s);
  const target = open.find((p) => p.id === c.returnFocus) || open[0];
  enter(s, c, target?.id || "end");
}
function resume(s, c) {
  const saved = candidates(s, c).find((k) => k.id === c.draft);
  if (saved) {
    preview(s, c, saved);
    return;
  }
  if (c.draft) discard(c);
  c.stage = unsealed(s, c) ? "floor" : "after";
  line(c, guide(s, c));
}
function accept(s, c, person) {
  const claim = c.claims?.[person];
  if (!claim) {
    if (person) counsel(s, c, person);
    else options(s, c);
    return;
  }
  const k = candidates(s, c).find((x) => x.id === claim.id);
  if (!k) {
    line(
      c,
      surname(person) +
        "’s earlier proposal is no longer available. I can draw up one of these orders instead.",
    );
    options(s, c);
    return;
  }
  const contested = claim.hidden && c.checked?.[person];
  if (c.dismissed === person) c.dismissed = null;
  c.stance = person;
  preview(s, c, k, surname(person) + "’s proposal", contested ? person : null);
}
function courtDirection(s, c, text, t, who) {
  const p = current(s, c),
    active = unsealed(s, c),
    isPrivate = c.focus === "secret",
    publicCase = active && !isPrivate;
  const question = text.includes("?");
  const draft = candidates(s, c).find((x) => x.id === c.draft);
  if (s.status === "complete") {
    line(c, s.ending.summary);
    return true;
  }
  if (
    draft &&
    publicCase &&
    !question &&
    /^(?:unassign(?: \w+)?|undo (?:the )?assignment|leave (?:it|this) (?:with|to) the clerk|remove (?:the |my )?officer|keep \w+ (?:at court|here))$/.test(
      t,
    )
  ) {
    if (who && who !== c.officer) {
      line(c, surname(who) + " has no charge of this order.");
      return true;
    }
    c.stage = "draft";
    c.officer = null;
    c.odds = null;
    line(c, "I’ll issue the order here when you seal it.");
    return true;
  }
  if (
    /^(help|help me|help me out|what next|whats next|now what|what now|what should (?:we|i) do (?:next|now)|how (?:can|do) i (?:get back|continue|proceed|progress|go on|move on)|what can i (?:say|do next)|im (?:lost|stuck)|i am (?:lost|stuck)|clerk|ask the clerk|where am i|what do i do(?: now| next)?|how do i play|commands)$/.test(
      t,
    )
  ) {
    line(c, guide(s, c));
    return true;
  }
  if (
    /^(?:return to (?:my |the )?draft|resume (?:my |the )?(?:draft|order)|review (?:the |my )?(?:draft|order)|show (?:the |my )?(?:draft|order)|back to (?:the |my )?draft|what did i choose|what have i ordered)$/.test(
      t,
    )
  ) {
    if (draft) resume(s, c);
    else if (
      publicCase &&
      Object.keys(c.files || {}).filter((id) => c.files[id].draft).length === 1
    )
      enter(
        s,
        c,
        Object.keys(c.files).find((id) => c.files[id].draft),
      );
    else line(c, "I have no draft before me. " + guide(s, c));
    return true;
  }
  if (
    isPrivate &&
    /^(?:set (?:this|it|the letter) aside|leave (?:the )?(?:letter|inquiry)|return to (?:the )?(?:court|petition|public business)|back to court|resume court|return to the hearing|skip (?:it|letter|inquiry)|go back to court)$/.test(
      t,
    )
  ) {
    leaveLetter(s, c);
    return true;
  }
  if (
    !question &&
    active &&
    /^(?:(?:i|please|want to|would like to|need to|ive|have|let me) )*(?:change[d]? my mind|cancel|withdraw|discard|revoke|scrap|undo) (?:the |my |this )?(?:draft|order|ruling|instructions)$|^(?:(?:i|ive|have|please) )*changed my mind$/.test(
      t,
    )
  ) {
    discard(c);
    options(s, c);
    return true;
  }
  if (
    /^(?:back|go back|back to the hearing|back to court|resume court|return to court|resume hearing|return to the hearing|return to the petition|cancel|wait|never mind|stop|no|withdraw|change my mind|withdraw (?:the |my )?(?:draft|order)|cancel (?:the |my )?(?:draft|order)|discard (?:the |my )?(?:draft|order)|start over)$/.test(
      t,
    )
  ) {
    if (question) {
      line(c, guide(s, c));
      return true;
    }
    if (c.stage === "closing") {
      c.stage = "after";
      line(c, "The sitting remains open.");
      return true;
    }
    const cancel =
      /^(?:change my mind|start over|(?:discard|cancel|withdraw) .+)$/.test(
        t,
      ) ||
      (c.stage === "draft" && /^(?:cancel|withdraw|no)$/.test(t));
    if (cancel && active) {
      discard(c);
      options(s, c);
      return true;
    }
    if (c.stage === "floor" && isPrivate) {
      leaveLetter(s, c);
      return true;
    }
    if (c.stage === "draft" && active) {
      options(s, c);
      return true;
    }
    resume(s, c);
    return true;
  }
  if (c.stage === "closing" && confirmTime.test(t)) {
    if (!question) close(s, c);
    else line(c, guide(s, c));
    return true;
  }
  if (confirmOrder.test(t)) {
    if (!draft) {
      if (active) options(s, c);
      else {
        c.stage = "after";
        line(c, guide(s, c));
      }
      return true;
    }
    const send = /\bsend\b/.test(t),
      seal = /\bseal\b/.test(t);
    // A bare "agreed" could be addressed to a dissenter who spoke after
    // the draft. Keep the order visible and require an explicit instruction.
    if (
      question ||
      (isPrivate && seal) ||
      (!isPrivate && send) ||
      (!send &&
        !seal &&
        !/^(?:please )?(?:confirm ruling|issue the order)$/.test(t))
    ) {
      resume(s, c);
      line(
        c,
        isPrivate
          ? "Say “send instructions” to send this letter."
          : "Say “seal it” to put this order into effect.",
      );
      return true;
    }
    complete(s, c, draft);
    return true;
  }
  const rank = ordinal(t);
  if (rank !== null && !question) {
    // Numbers refer to the list the player was actually given. They never
    // confirm a ruling or advance the calendar.
    const picker = [
      "assign",
      "summon",
      "witness",
      "docket",
      "dispute",
      "checked",
      "advice",
      "terms",
    ].includes(c.stage);
    const item = picker ? prompts(s, c)[rank - 1] : null;
    if (item) {
      handle(s, c, item);
      return true;
    }
    if (!picker && active && !draft) {
      const k = candidates(s, c)[rank - 1];
      if (k) {
        preview(s, c, k);
        return true;
      }
    }
    line(c, guide(s, c));
    return true;
  }
  if (c.stage === "assign" && draft && !question) {
    if (/^(the clerk|my clerk|clerk please|leave it to the clerk)$/.test(t)) {
      handle(s, c, "Use the clerk");
      return true;
    }
    const selected = officerName(t);
    if (selected) {
      handle(s, c, "Entrust it to " + surname(selected));
      return true;
    }
    if (who && /\b(?:no|not|never|dont|maybe|neither|either|or)\b/.test(t)) {
      line(
        c,
        "I’ll leave the assignment as it stands. Choose one name, or leave it to the clerk.",
      );
      return true;
    }
  }
  if (
    question &&
    /^(?:correct |confront|speak to him privately|privately$|in public$|write to|send (?:a |an )?(?:inquiry|letter)|dispatch a letter|bargain|withdraw|promise|pledge|offer a bargain|entrust|assign|use the clerk|dismiss|give priority|grant priority|prioriti[sz]e)/.test(
      t,
    )
  ) {
    line(c, guide(s, c));
    return true;
  }
  if (
    /^(?:change officer|choose another officer|who should carry it out|who should oversee it)$/.test(
      t,
    ) &&
    draft &&
    publicCase
  ) {
    if (!s.errand) return false;
    line(
      c,
      surname(s.errand.advisor) +
        " is already away. I can issue this order here.",
    );
    c.stage = "draft";
    return true;
  }
  if (
    draft &&
    publicCase &&
    /^(?:withdraw|cancel|remove|drop|revoke) (?:the |my )?(?:promise|bargain|pledge)$/.test(
      t,
    )
  ) {
    if (!question) {
      c.promise = null;
      c.stage = "draft";
      line(c, "The draft stands without a promise.");
    } else line(c, guide(s, c));
    return true;
  }
  if (
    /^(?:show (?:me )?(?:my |the |all )?(?:choices|options|rulings|alternatives)|what are my options|list my options|choices|options)$/.test(
      t,
    )
  ) {
    options(s, c);
    return true;
  }
  if (!active) return false;
  if (
    publicCase &&
    /^(?:what (?:was|is)|show me|remind me of|repeat|read|what did)\b.*\b(?:propose|proposal|recommend|recommendation|suggest|suggestion|advi[cs]e|plan)\b/.test(
      t,
    )
  ) {
    const id = who || reference(c);
    const k = p.choices.find((x) => x.id === c.claims[id]?.id);
    if (!k) counsel(s, c, id);
    else {
      c.stance = id;
      c.stage = "advice";
      line(
        c,
        surname(id) + " proposed “" + k.label + "”. " + k.description,
        record(s, p, "Earlier proposal", k.effectLabel),
      );
    }
    return true;
  }
  if (!question && publicCase) {
    if (
      /\b(?:believe|trust|follow|accept|agree with|side with|go with)\b.*\b(?:her|witness|agnes|testimony)\b/.test(
        t,
      ) &&
      !/\b(?:dont|not|never|why|can|should|if|how)\b/.test(t)
    ) {
      const k = candidates(s, c).find((x) => x.id === "under-oath");
      if (k) preview(s, c, k, "the witness’s testimony");
      else if (examinations[p.paperId] && !s.examination) witness(s, c, "");
      else {
        line(
          c,
          "I’ll keep the testimony on record. Which terms shall I draw up?",
        );
        options(s, c);
      }
      return true;
    }
    const intent = allegiance(t);
    if (intent === "unclear" || intent === "record" || intent === "decline") {
      if (intent !== "unclear" && c.stage === "dispute")
        line(c, "The finding stands. You can choose another course.");
      options(s, c);
      return true;
    }
    if (intent === "pardon" && c.stage === "dispute") {
      line(
        c,
        "I’ll leave the matter there. You can still take his advice or choose another course.",
      );
      c.stage = "checked";
      return true;
    }
    if (intent === "accept") {
      accept(s, c, who || reference(c));
      return true;
    }
  }
  return false;
}

function handle(s, c, text) {
  const t = normal(text),
    p = current(s, c),
    who = named(t),
    secret = c.focus === "secret",
    live = unsealed(s, c);
  const already = c.arrived;
  c.arrived = false;
  if (
    already &&
    /^(hear |bring in )?(first|next) (petition|case|petitioner)$/.test(t)
  ) {
    line(c, p.petitioner + " · " + p.title + ".");
    return;
  }
  const draft = candidates(s, c).find((v) => v.id === c.draft);
  const selected = candidates(s, c).find((v) => normal(v.label) === t);
  if (selected && !text.includes("?")) {
    preview(s, c, selected);
    return;
  }
  if (
    live &&
    !secret &&
    c.stage === "witness" &&
    people(s, c).map(normal).includes(t)
  ) {
    witness(s, c, t);
    return;
  }
  const query = {
    advisor: who || c.lead,
    petitionId: visitor(s, c)?.id || null,
    question: text,
  };
  // Check unusual counterfactuals before generic "advice", "check" and
  // "witness" words. The server independently applies the same gate.
  if (who && who === s.errand?.advisor) {
    speakFor(s, c, who);
    return;
  }
  if (courtDirection(s, c, text, t, who)) return;
  const reading = readQuestion(s, query);
  if (reading.kind === "unforeseen") {
    if (who) speakFor(s, c, who);
    reportAnswer(s, c, p, query, reading);
    return;
  }
  if (
    live &&
    !secret &&
    c.stage !== "witness" &&
    reading.topic !== "outside" &&
    (!reading.site || reading.site.id === p.siteId)
  ) {
    const comparison = compareIntent(
      t,
      candidates(s, c),
      campaignPapers.find((x) => x.id === p.paperId),
    );
    if (comparison) {
      line(
        c,
        comparison.advice,
        record(s, p, "Compare the terms", comparison.detail),
      );
      return;
    }
  }
  if (
    /^(?:why|how|where|what|is|are|tell me|show me|give me|does)\b/.test(t) &&
    /\b(?:treasury|coffers|budget|money|cash|debts?|receipts|unrest|works|prosperity|france|legitimacy|authority|stability|expenses|income|fees|costs|trade|relations)\b/.test(
      t,
    ) &&
    reading.kind === "written" &&
    !/claim|witness|advi[cs]e|seal it/.test(t)
  ) {
    const match = /\b(treasury|coffers|budget|money|cash)\b/.test(t)
      ? "accounts"
      : null;
    if (who) speakFor(s, c, who);
    reportAnswer(s, c, p, query, reading, match);
    return;
  }
  if (
    live &&
    !secret &&
    c.stage !== "witness" &&
    reading.topic !== "outside" &&
    !/^(?:bargain|promise|entrust|use the clerk|give priority|check (?:that|his|.*claim)|write to|call a witness|send a letter|show my options|change my mind|who should carry)/.test(
      t,
    )
  ) {
    const inferred = interpret(text, p, candidates(s, c), c, who);
    if (inferred?.k) {
      preview(s, c, inferred.k, inferred.reason);
      return;
    }
    if (
      inferred?.clarify &&
      /\b(?:choose|prefer|support|spare|levy|charge|audit|accept|adopt|follow|pay|investigate|do not|dont|reject|instead|appoint|relieve|raise|tax|waive|favour|protect|agree|back)\b/.test(
        t,
      )
    ) {
      options(s, c);
      line(
        c,
        "I cannot put those words safely into one order. Which terms shall I draw up?",
      );
      return;
    }
  }
  if (
    /^(?:hello|hey|hi|good morning|greetings|good day)(?: there| everyone| council)?$/.test(
      t,
    )
  ) {
    reply(
      c,
      "Good day, Your Grace. " +
        (live
          ? "We have “" + c.title + "” before us. Shall I offer my judgement?"
          : "Shall we see who is waiting?"),
    );
    return;
  }
  if (
    /\b(what is going on|whats going on|what happened|summary|summari[sz]e|remind me|catch me up|what are we discussing|what is this about|explain the case|what did i miss|where were we)\b/.test(
      t,
    )
  ) {
    line(
      c,
      s.dateLabel +
        ". " +
        pending(s).length +
        " public petitions still need your seal. " +
        deadline(s),
    );
    if (live) reply(c, openings[p.paperId] || p.summary);
    else line(c, s.chronicle[0].text);
    return;
  }
  if (
    /\b(who (?:can|should|do|could) (?:i|we) (?:trust|believe|rely on)|most trustworthy|most reliable|who is honest)\b/.test(
      t,
    )
  ) {
    const records = advisors.filter((a) => s.relationships?.[a.id]);
    line(
      c,
      "Bray knows money. Denys hears the poor. Stanley trades information with merchants. A man may know his subject and still protect his friends. Ask for advice, then say “check that claim”.",
    );
    if (records.length)
      line(c, records.map((a) => reputation(s, a.id)).join("\n"));
    return;
  }
  if (
    /\b(what do you mean|explain that|why that|why this|how so|tell me more|what makes you say)\b/.test(
      t,
    ) &&
    c.stance &&
    live
  ) {
    const id = c.stance,
      course = p.choices.find((x) => c.claims[id]?.id === x.id);
    if (course && speakFor(s, c, id)) {
      reply(c, offices[id].motive + " " + course.description);
      return;
    }
  }
  if (
    /\b(the poor|ordinary people|the common people|the common folk|the people|the workers|peasants)\b/.test(
      t,
    ) &&
    live &&
    !secret
  ) {
    if (!speakFor(s, c, "denys")) return;
    const ranked = [...candidates(s, c)].sort(
      (a, b) =>
        (b.trust.commons || 0) -
        (b.effects.unrest || 0) -
        ((a.trust.commons || 0) - (a.effects.unrest || 0)),
    );
    const best = ranked[0];
    reply(
      c,
      offices.denys.motive +
        " " +
        (best?.trust.commons > 0 || best?.effects.unrest < 0
          ? "To ease their burden I would " +
            best.label[0].toLowerCase() +
            best.label.slice(1) +
            "."
          : "I can promise them no immediate relief under these terms. Shall we hear a witness?"),
    );
    return;
  }
  if (
    /^(?:please )?(?:close|end|finish|advance|next|pass)(?: the| this| to the)? (sitting|week|turn|court)(?: now)?$|^(?:advance|adjourn|close|conclude campaign)$/.test(
      t,
    )
  ) {
    if (pending(s).length) {
      line(
        c,
        "You still owe a ruling on " +
          pending(s)
            .map((k) => "“" + k.title + "”")
            .join(", ") +
          ".",
      );
      c.stage = "docket";
      return;
    }
    c.stage = "closing";
    line(
      c,
      (
        deadline(s) +
        " " +
        (s.week === s.campaignWeeks
          ? "Your spring settlement will be final."
          : "The accounts will close. Your works advance and the next petitioners arrive.")
      ).trim() + " Shall I close the sitting?",
    );
    return;
  }
  if (
    /^(?:hear |open |read |show |the |bring me |investigate |follow |start |see |tell me about )*(?:private (?:inquiry|letter|matter)|secret|claimant|warbeck|perkin warbeck|york claimant|inquiry|a boy called richard)$/.test(
      t,
    ) ||
    t === normal(inquiry(s).title)
  ) {
    enter(s, c, "secret");
    return;
  }
  if (
    /^(?:review |show |read |my |the |see |show me |what |do we have )*(?:evidence|clues|proof)(?: do we have)?$/.test(
      t,
    )
  ) {
    const q = inquiry(s);
    line(
      c,
      (q.clues.length
        ? "In the chest · " + q.clues.map((k) => leads[k]).join(", ") + "."
        : "Your evidence chest is empty.") +
        " " +
        (q.missing.length
          ? "To protect your witnesses you still need " +
            q.missing.map((k) => leads[k]).join(", ") +
            "."
          : "You can protect the witnesses in the final proclamation.") +
        " You can write to Bruges for help.",
    );
    return;
  }
  const paper = s.petitions.find(
    (v) =>
      t === normal(v.title) ||
      t === "hear " + normal(v.title) ||
      t === "open " + normal(v.title),
  );
  if (paper) {
    enter(s, c, paper.id);
    return;
  }
  if (
    /^(?:hear |bring in |admit |open |show |let me hear |call |send in |see |start )?(?:(?:the )?(?:next|first)(?: one| petition| case| petitioner| matter| person)?|another petition|set this aside|resume court|return to court|continue|begin|begin court)$/.test(
      t,
    )
  ) {
    const following = pending(s).find((k) => k.id !== c.focus);
    enter(
      s,
      c,
      following?.id ||
        pending(s)[0]?.id ||
        (!secret && !inquiry(s).entry ? "secret" : "end"),
    );
    return;
  }
  if (
    /\b(who is waiting|whos waiting|what is waiting|docket|what else|who is next|what petitions|show petitions|which petitions|list petitions|waiting outside|open petitions|todays business|who remains)\b/.test(
      t,
    )
  ) {
    c.stage = "docket";
    line(
      c,
      (pending(s).length
        ? pending(s)
            .map((v) => v.title + " · " + v.petitioner)
            .join("\n")
        : "No public petitions are waiting.") +
        (!inquiry(s).entry
          ? "\nA private letter waits until sitting " +
            inquiry(s).deadline +
            "."
          : ""),
    );
    return;
  }
  if (
    /\b(help|im lost|how do i play|what can i say|what am i supposed|what should i do next|how does this work|commands)\b/.test(
      t,
    )
  ) {
    line(
      c,
      "You are Henry VII. Talk to the court in your own words or choose a reply. Say “Who is waiting?” for the petitions, “Ask Morton” for advice, or “Show my options” to prepare an order. Only a seal makes a ruling final. Say “Close the sitting” when everyone has been heard. You can replay the tutorial from the court menu.",
    );
    return;
  }
  const dest = Object.entries(correspondence).find(
    ([id, e]) => t.endsWith(normal(e.seat)) || t.endsWith(id),
  );
  if (
    /^(write|send (a |an )?(letter|inquiry)|dispatch a letter) to /.test(t) &&
    dest
  ) {
    let sent;
    try {
      sent = sendProvinceLetter(s, dest[0]);
    } catch (error) {
      const old = s.letters.find((l) => l.provinceId === dest[0]);
      line(
        c,
        old
          ? old.receivedWeek
            ? "Your reply from " + dest[1].seat + " is in the letter book."
            : "Your messenger is due back from " +
              dest[1].seat +
              " in sitting " +
              old.dueWeek +
              "."
          : error.message,
      );
      return;
    }
    Object.assign(s, sent);
    line(
      c,
      "A letter goes to " +
        dest[1].seat +
        " by " +
        dest[1].via +
        ". Expect an answer in sitting " +
        s.letters.at(-1).dueWeek +
        ".",
    );
    return;
  }
  const group = Object.keys(groups).find((k) => t.includes(groups[k]));
  if (
    group &&
    /^(give|grant|prioriti[sz]e|request) /.test(t) &&
    /priority|prioriti|audience/.test(t)
  ) {
    if (text.includes("?")) {
      line(
        c,
        "You can reserve next week’s audience for the " +
          groups[group] +
          " by saying “Give priority to the " +
          groups[group] +
          "”.",
      );
      return;
    }
    if (s.pledge || s.week === s.campaignWeeks) {
      line(
        c,
        s.pledge
          ? "The next audience is already promised to the " +
              groups[s.pledge.factionId] +
              "."
          : "There is no sitting after this one.",
      );
      return;
    }
    Object.assign(s, prioritizeConstituency(s, group));
    line(c, "The " + groups[group] + " have priority next week.");
    return;
  }
  if (draft && ordinary(s, c)) {
    if (/^(bargain|promise|pledge|offer a bargain)/.test(t)) {
      const k = group || bargains(s, c)[0];
      if (!bargains(s, c).includes(k)) {
        line(c, "That group has no loss to bargain over.");
        return;
      }
      c.stage = "draft";
      c.promise = c.promise === k ? null : k;
      line(
        c,
        c.promise
          ? "The " +
              groups[k] +
              " will set their grievance aside for a hearing next week. Rule in their favour then or your broken word will cost you dearly. Repeat the bargain to withdraw it."
          : "The promise has been withdrawn.",
        c.promise
          ? record(
              s,
              p,
              "The bargain",
              "Defers a loss of " +
                -draft.trust[k] +
                " support.\nKept · +2 support, +1 legitimacy\nBroken · −" +
                (3 - draft.trust[k]) +
                " support, −3 legitimacy",
            )
          : undefined,
      );
      return;
    }
    if (
      !s.errand &&
      /\b(?:carry it out|delegate|entrust|put .* in charge|assign|use the clerk|carry out|who should oversee|change officer|choose another officer)\b/.test(
        t,
      )
    ) {
      if (
        who &&
        s.errand?.advisor !== who &&
        !text.includes("?") &&
        addressed(t).length === 1 &&
        !/\b(can|could|should|what|how|why|would|if|dont|not|never|maybe|either|no|or|unless|instead|without|except|perhaps)\b/.test(
          t,
        )
      ) {
        c.stage = "draft";
        c.officer = who;
        c.odds = chances(s, who, p);
        line(
          c,
          surname(who) +
            " will go once the order is sealed. " +
            (c.odds >= 80
              ? "He knows this business well."
              : c.odds >= 60
                ? "He should manage, with a little luck."
                : "The errand may be beyond him.") +
            " Say “use the clerk” to keep him here.",
          record(
            s,
            p,
            "Royal commission",
            surname(who) +
              " · " +
              c.odds +
              "% chance of success. His experience, office and regard for you set the odds. A failure costs one legitimacy.",
          ),
        );
        return;
      }
      if (t === "use the clerk") {
        c.stage = "draft";
        c.officer = null;
        line(c, "The clerk will issue the order as written.");
        return;
      }
      c.stage = "assign";
      line(
        c,
        "Whoever goes will be away until the next sitting. If he fails, your word will carry less weight. The clerk can issue the order here.\n\n" +
          atCourt(s)
            .map((a) => surname(a.id) + " · " + offices[a.id].gift)
            .join("\n"),
        record(
          s,
          p,
          "Prospects of success",
          atCourt(s)
            .map((a) => a.name + " · " + chances(s, a.id, p) + "%")
            .join("\n") +
            "\n\nEach estimate reflects office, experience and regard for you. A failure costs one legitimacy.",
        ),
      );
      return;
    }
  }
  if (
    /\b(show my options|my options|ruling options|what are my choices|what are the choices|what are the options|options|choices|alternatives|propose a ruling|what can i do|show.*rulings|how (?:can|do) i (?:seal|rule))\b/.test(
      t,
    ) ||
    confirmOrder.test(t)
  ) {
    options(s, c);
    return;
  }
  if (
    live &&
    !secret &&
    (/\b(witness|witnesses|question under oath|testimony|agnes|call someone|hear the petitioner)\b/.test(
      t,
    ) ||
      people(s, c).map(normal).includes(t) ||
      (c.stage === "witness" &&
        /^(1|2|first|second|public|which bale|missing bale|green bale|new ruling)/.test(
          t,
        )))
  ) {
    witness(s, c, t);
    return;
  }
  if (
    /\b(who disagrees|second opinion|anyone disagree|another opinion|someone else|who else|different advice|opposing view|argue against)/.test(
      t,
    ) &&
    live &&
    !secret
  ) {
    const last = c.claims[c.stance]?.id ?? opinion(s, c.lead, p)?.id;
    const others = atCourt(s)
      .filter((a) => a.id !== c.lead)
      .sort((a, b) => Number(!!c.claims[a.id]) - Number(!!c.claims[b.id]));
    const dissenter = others.find((a) => opinion(s, a.id, p)?.id !== last);
    if (!dissenter)
      line(
        c,
        "No one here proposes a different course. You can still ask for the figures.",
      );
    counsel(s, c, (dissenter || others[0]).id);
    return;
  }
  if (
    c.stage === "dispute" &&
    live &&
    !text.includes("?") &&
    (!who || who === reference(c)) &&
    /^(?:(?:correct|rebuke|reprimand|confront|challenge|censure)(?: (?:him|bray|stanley|denys|morton|howard|daubeney))?(?: in public| publicly| privately| in private)?|speak to (?:him|bray|stanley|denys|morton|howard|daubeney) (?:privately|in private)|privately|publicly|in public|in private)$/.test(
      t,
    )
  ) {
    const publicly = !t.includes("private");
    const id = reference(c);
    speakFor(s, c, id);
    reply(c, answerChallenge(s, id, p, publicly));
    if (c.officer === id) c.odds = chances(s, id, p);
    line(
      c,
      publicly
        ? "He resents the public rebuke. He will take more care with future claims."
        : "He is more willing to act for you. His error stays out of the public record.",
    );
    c.stage = "checked";
    return;
  }
  if (
    /\b(check|verify|confirm the figures|challenge|test his|prove it|lying|lie|lied|dishonest|tell the truth|honest|trust|trustworthy|believe|how sure)\b/.test(
      t,
    )
  ) {
    const id = who || reference(c),
      claim = c.claims[id];
    const k = p?.choices.find((v) => v.id === claim?.id);
    if (live && k && claim && !secret) {
      c.checked[id] ??= checkOpinion(s, id, claim, k, c.focus);
      line(
        c,
        c.checked[id],
        record(
          s,
          p,
          "Checked against the books",
          k.label + "\n" + k.effectLabel + "\n" + reputation(s, id),
        ),
      );
      c.disputed = id;
      c.stance = id;
      c.stage =
        claim.hidden && memory(s, id).lastChallenge !== p.id
          ? "dispute"
          : "checked";
    } else
      line(
        c,
        reputation(s, id) + " Ask for his advice, then say “check that claim”.",
      );
    return;
  }
  if (
    /\b(interests|what do you want|who benefits|motives?|why should i|agenda|who pays you|what do you gain|whose side|your loyalties|loyal to|why|what is your role)\b/.test(
      t,
    )
  ) {
    const id = who || reference(c);
    if (speakFor(s, c, id)) {
      reply(c, offices[id].motive);
      line(c, reputation(s, id));
    }
    return;
  }
  if (
    /\b(who is here|whos here|councillors|advisors|advisers|who can i ask|who can i summon|who can i trust|who is in court|summon someone|privy council|call the council)\b/.test(
      t,
    )
  ) {
    c.stage = "summon";
    line(
      c,
      atCourt(s)
        .map((a) => a.name + " · " + offices[a.id].gift)
        .join("\n") +
        (s.errand
          ? "\n" + surname(s.errand.advisor) + " is away on your orders."
          : ""),
    );
    return;
  }
  if (
    /^(dismiss\b|send .*away|leave us|leave me|you may go|withdraw|let him go)/.test(
      t,
    )
  ) {
    const id = who || reference(c);
    c.dismissed = id;
    scene(c, surname(id) + " bows and leaves.");
    if (c.lead === id) c.lead = substitute(s, id);
    if (c.stance === id) c.stance = c.claims[c.lead] ? c.lead : null;
    c.disputed = null;
    c.stage = "summon";
    line(c, "Whom shall I call?");
    return;
  }
  if (who && who === s.errand?.advisor) {
    speakFor(s, c, who);
    return;
  }
  if (
    /\b(advi[cs]e|recommend|recommendation|counsel|your view|what should|what would you|opinion|your thoughts|what do you think|how should|what say|summon|bring in|call in|what do we do|what do i do)\b/.test(
      t,
    ) ||
    (who &&
      (t.split(" ").length <= 3 ||
        /\b(speak to|talk to|hear from|bring me|send for|consult|what does|invite|send in)\b/.test(
          t,
        )))
  ) {
    counsel(s, c, who || c.lead);
    return;
  }
  if (who && !speakFor(s, c, who)) return;
  reportAnswer(s, c, p, query, reading);
}

export function speak(raw, text) {
  if (typeof text !== "string" || !text.trim() || text.length > 360)
    throw Error("Give the court a message of 1 to 360 characters.");
  const s = structuredClone(raw);
  text = text.trim();
  if (s.school !== null) {
    const practice = s.school || lesson();
    if (teach(practice, text)) {
      s.school = null;
      s.conversation ??= begin(s);
    } else s.school = practice;
    return s;
  }
  const c = chamber(s);
  c.offer = null;
  say(c, "you", text);
  handle(s, c, text);
  s.conversation = c;
  return s;
}
export function rehearse(s) {
  return { ...s, school: lesson() };
}
export function openHearing(raw, id) {
  const s = structuredClone(raw);
  if (!s.petitions.some((p) => p.id === id) && id !== "secret")
    throw Error("That matter is no longer before the court.");
  s.school = null;
  const c = s.conversation || { lines: [], visits: {} };
  enter(s, c, id);
  s.conversation = c;
  return s;
}
