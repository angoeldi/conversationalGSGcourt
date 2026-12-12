// The clerk describes the same choices the server will accept. Keep references
// to a speaker separate from the councillor who happens to have the floor.
import { advisors } from "../campaign.js";
import { normal } from "./lesson.js";
import { surname } from "./privy.js";

export function addressed(t) {
  const words = t.split(" ");
  const explicit = advisors.filter((a) =>
    words.some((w) => w === a.id || w === a.id + "s"),
  );
  if (explicit.length) return explicit.map((a) => a.id);
  return advisors
    .filter((a) => {
      const first = normal(a.name.split(" ")[0]);
      return (
        t === first ||
        new RegExp(
          "^(?:(?:sir|master|lord|ask|summon|call|invite|believe|trust|follow|check|dismiss|consult|i|will|ill|send for|lets|still|entrust it to) )*" +
            first +
            "s?(?: |$)",
        ).test(t)
      );
    })
    .map((a) => a.id);
}

export function officerName(t) {
  const key = t
    .replace(/^(?:use|pick|choose|send) /, "")
    .replace(/^(?:sir|master|lord) /, "")
    .replace(/ please$/, "");
  return advisors.find((a) =>
    [a.id, normal(a.name), normal(a.name.split(" ")[0])].includes(key),
  )?.id;
}
export function ordinal(t) {
  const match = t.match(
    /^(?:(?:choose|take|pick|option|number|the|i choose|ill take|lets take|i want|give me|go with) )*(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|[1-9])(?: one| option| ruling| please)?$/,
  );
  if (!match) return null;
  return (
    Number(match[1]) ||
    [
      "",
      "first",
      "second",
      "third",
      "fourth",
      "fifth",
      "sixth",
      "seventh",
      "eighth",
      "ninth",
    ].indexOf(match[1])
  );
}
export function reference(c) {
  if (
    ["checked", "dispute"].includes(c.stage) &&
    c.disputed &&
    c.claims?.[c.disputed]
  )
    return c.disputed;
  return c.stance || c.lead;
}

// Declarations of trust propose a course. A question calls for evidence.
// Recognise a direct answer even when the clerk has just contradicted it.
export function allegiance(t) {
  const alt =
    /\b(?:disagree|distrust|dont|do not|wont|will not|cant|cannot|not|never|reject|against|refuse|neither|no longer|disbelieve)\b/;
  if (
    !/\b(?:trust|believe|accept|back|follow|support|heed|stand by|approve of|side with|agree|disagree|distrust|disbelieve|go with|take|adopt|listen to|rely on|do as|do what|give .+ the benefit of the doubt|has my (?:trust|vote|confidence)|is right|has convinced me|has it right|makes sense|word for it|hear him out|forgive|let it (?:go|pass|slide)|leave it there)\b/.test(
      t,
    )
  )
    return null;
  if (
    /^(?:why|is|was|does|did|would|can|should|may|could|how|who|when|which|what|am|check|verify|tell me|are|whether|where)\b/.test(
      t,
    )
  )
    return null;
  if (
    /\b(?:if|unless|or|rather than|provided|instead of)\b/.test(t) ||
    addressed(t).length > 1
  )
    return "unclear";
  if (
    /\b(?:forgive|let it (?:go|pass|slide)|leave it there)\b/.test(t) &&
    !/\b(?:trust|follow|believe)\b/.test(t)
  )
    return "pardon";
  if (
    !addressed(t).length &&
    !/\b(?:him|his|he|you|your|that plan|that advice|that suggestion|that proposal|yourself|clerk|books|accounts|counsel|advice|recommendation)\b/.test(
      t,
    )
  )
    return null;
  if (alt.test(t)) return "decline";
  if (
    /\b(?:lied|lying|wrong|lies|mistaken|error|misled|dishonest|untrue|false|evidence|warning|contradiction|figures|books|clerk)\b/.test(
      t,
    ) &&
    /\b(?:but|yet|still|anyway)\b/.test(t)
  ) {
    const turn = t
      .split(/\b(?:but|yet)\b/)
      .at(-1)
      .trim();
    if (
      /\b(?:trust|believe|follow|back|side with|stand by)\b/.test(turn) &&
      !/\b(?:believe|trust|follow)\s+(?:the )?(?:clerk|accounts|books)/.test(
        turn,
      )
    )
      return "accept";
  }
  if (/\b(?:clerk|books|accounts)\b/.test(t) && !addressed(t).length)
    return "record";
  if (
    /^(?:(?:yes|please|ok|okay|i|ill|we|well|let us|lets|would|like to|choose to|want to|have decided to|will|shall|still|do|anyway|nevertheless|even so|nonetheless|regardless|rather|think|say|just|simply|decided to|then|despite that|actually|go ahead and) )*(?:trust|believe|accept|back|follow|support|heed|stand by|approve of|side with|agree|go with|take|adopt|listen to|rely on|do as|do what|give)\b/.test(
      t,
    ) ||
    /\b(?:has my (?:trust|vote|confidence)|is right|has convinced me|has it right|makes sense|word for it)\b/.test(
      t,
    )
  )
    return "accept";
  return null;
}

export function clerkNote(s, c, p, draft, open) {
  const id = reference(c);
  const k = open.find((x) => x.id === c.claims?.[id]?.id);
  const name = id ? surname(id) : "the councillor";
  const count = s.petitions.filter((x) => !x.decision).length;
  const stage = c.stage;
  const privateMatter = c.focus === "secret";

  const advice = k ? name + " proposes “" + k.label + "”. " : "";
  const draftLine = draft
    ? "“" +
      draft.label +
      "”" +
      (c.officer ? " · " + surname(c.officer) + " to carry it out" : "") +
      (c.promise ? " · a promise to the " + c.promise : "")
    : null;
  const possibilities =
    p?.choices?.map((x) => ({
      label: x.label,
      reason: open.some((y) => x.id === y.id)
        ? null
        : x.reason || "The free balance cannot cover this order.",
      description: x.description,
    })) || [];
  const guidance = {
    floor: privateMatter
      ? "You can send instructions now or set this letter aside."
      : advice +
        "Hear a witness or choose a draft. Only your seal makes it law.",
    advice:
      advice +
      "You can follow him, check his account or choose a different ruling.",
    dispute:
      advice +
      "The figures contradict him. You can stand by him, challenge him or leave the matter there.",
    checked: advice + "You decide whose judgement to follow.",
    witness:
      "Choose a question, or return to the petition without questioning anyone.",
    terms: open.length
      ? "Choose the terms you want drawn up. You can still change your mind."
      : "No terms are available. You can set this matter aside.",
    draft: privateMatter
      ? "Send the instructions when you’re ready, or change the draft."
      : "Read the draft before sealing. You can change the terms or hear more evidence.",
    assign:
      "Pick a councillor to carry out the order, or leave it with me. Nothing is sealed yet.",
    summon: "Choose a councillor to hear, or return to the matter at hand.",
    docket: count
      ? "Choose which petition to hear. Each unfinished order stays with its petition."
      : "All public business is settled. You may close the sitting.",
    closing: "Confirm to pass a week, or wait to keep this sitting open.",
    after: count
      ? "You still have " +
        count +
        " public " +
        (count === 1 ? "petition" : "petitions") +
        " to hear."
      : "All public business is settled. Close the sitting to move on.",
    finished:
      "The settlement is complete. You can read the record of your reign.",
  };
  const spoken = Object.entries(c.claims || {}).flatMap(([person, claim]) => {
    const option = open.find((x) => x.id === claim.id);
    if (!option || s.errand?.advisor === person) return [];
    return [{ name: surname(person), label: option.label }];
  });
  return {
    guidance: guidance[stage] || "Choose a petition to hear.",
    draft: draftLine,
    choices: open.length || stage === "terms" ? possibilities : [],
    spoken,
  };
}
