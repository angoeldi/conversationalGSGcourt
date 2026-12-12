// Practice runs in its own transcript. The lesson never invokes a game order.
export const normal = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export function say(c, who, text, name, report) {
  if (!text) return;
  c.serial = (c.serial || 0) + 1;
  c.lines.push({
    n: c.serial,
    who,
    text,
    ...(name && { name }),
    ...(report && { report }),
  });
  if (c.lines.length > 56) c.lines.shift();
}
export const tutorials = [
  ["Bray, what happened?", "What is my task?"],
  ["Hear the widow", "Bray, who benefits?"],
  ["Return her penny", "Keep the toll"],
  ["Seal in practice", "Change my mind"],
  ["Enter court"],
];
export function lesson() {
  const c = { step: 0, lines: [] };
  say(
    c,
    "morton",
    "Welcome, Your Grace. You are Henry VII, King of England. Before we open your court, let us try a single case together.",
  );
  say(
    c,
    "morton",
    "A widow at the fair says she paid the same toll twice. Reginald Bray keeps your accounts. Ask him what happened.",
  );
  return c;
}
function practiceChoice(t, step) {
  if (
    /\b(?:dont|wont|not|if|unless|neither|or|instead of)\b/.test(t) ||
    /^(?:should|could|can|what|why|would|does|is|do you)\b/.test(t)
  )
    return null;
  const declares =
    /\b(believe|trust|side with|agree with|follow|support|back|take|is right|accept)\b/.test(
      t,
    );
  if (declares && /\b(widow|woman|alice|reed|her|she)\b/.test(t)) return true;
  if (declares && /\b(bray|brays|collector|him|he|his)\b/.test(t)) return false;
  if (
    /\b(?:spare (?:the )?collector|let (?:him|the collector) keep|keep (?:it|the toll|the penny)|retain|no refund)\b/.test(
      t,
    )
  )
    return false;
  if (
    /\b(?:refund|repay|give (?:it|her|the penny) back|return (?:her|it|the penny)|waive)\b/.test(
      t,
    )
  )
    return true;
  if (step === 2) {
    if (/^(second|2|keep|keep it|collector|bray)$/.test(t)) return false;
    if (/\b(give|return|pay|widow|first|1)\b/.test(t)) return true;
  }
  return null;
}
export function teach(c, text) {
  const t = normal(text);
  const choice = text.includes("?") ? null : practiceChoice(t, c.step);
  const selected = tutorials[c.step].findIndex((x) => normal(x) === t);
  if (
    t === "skip tutorial" ||
    (c.step === 4 &&
      (selected === 0 ||
        /\b(enter|start|play|begin|resume|continue|yes|go|return)\b/.test(t)))
  )
    return true;
  say(c, "you", text);
  if (
    /\b(task|goal|aim|objective|win|king|my role|job|what do i do)\b/.test(t)
  ) {
    say(
      c,
      "morton",
      "Govern for forty weekly sittings. By May you want money in reserve, peace at home, an accord with France and the support of three groups. You can ask me about your goals at any time.",
    );
  } else if (
    c.step === 0 &&
    (selected === 0 ||
      /\b(bray|what happened|accounts|toll|why|who|ask|listen|begin|start|hear|talk|summon|tell|explain|continue|hello|yes)\b/.test(
        t,
      ))
  ) {
    c.step = 1;
    say(c, "scene", "Reginald Bray brings the market book.");
    say(
      c,
      "bray",
      "One cart. One entry. My collector says she paid once. I would keep the penny.",
    );
    say(
      c,
      "morton",
      "Bray, that collector answers to you. Let the widow speak before you vouch for him.",
    );
  } else if (c.step >= 1 && c.step <= 3 && choice !== null) {
    c.refund = choice;
    c.step = 3;
    say(
      c,
      "clerk",
      choice
        ? "Your draft returns the overpayment. The traders gain confidence in you, but Bray must answer for his man."
        : "Your draft lets the collector keep the penny. Bray is relieved, but the widow leaves empty-handed.",
    );
    say(
      c,
      "morton",
      "Say “seal” to make the ruling final. This practice order changes nothing in your actual reign.",
    );
  } else if (c.step === 1) {
    if (
      selected === 1 ||
      /\b(benefit|trust|interest|why|motives?|honest|bray|believe)\b/.test(t)
    ) {
      say(
        c,
        "bray",
        "If my officer has pocketed a second fee, I answer for him. I would sooner see proof than accuse him on hearsay.",
      );
    } else {
      c.step = 2;
      say(c, "scene", "A woman steps forward and empties her hand.");
      say(
        c,
        "visitor",
        "Here are two receipts, Your Grace. Both have today’s mark. We only own the one cart.",
        "Alice Reed · Market trader",
      );
      say(
        c,
        "morton",
        "Two receipts for one cart, Bray. Your Grace, will you return the penny or spare the collector? You can change your mind until you seal.",
      );
    }
  } else if (
    c.step === 3 &&
    !text.includes("?") &&
    /^(seal( in practice| it| the ruling| the order)?|confirm|yes|do it|agreed|approve)$/.test(
      t,
    )
  ) {
    c.step = 4;
    say(c, "scene", "The clerk presses your seal into the wax.");
    if (c.refund)
      say(
        c,
        "bray",
        "I’ll fetch the man myself, Your Grace. Tomorrow I shall have the receipts beside me when I count.",
      );
    else
      say(
        c,
        "visitor",
        "I’ll walk the extra mile to the next fair, then. Even with a cart it is cheaper.",
        "Alice Reed · Market trader",
      );
    say(
      c,
      "morton",
      "We’ll often speak over each other. Check a claim or follow a man despite the clerk’s warning. If you lose your place, open the clerk’s book beside the message box.",
    );
  } else if (c.step === 3 && /change|cancel|back|wait|no|rethink/.test(t)) {
    c.step = 2;
    say(c, "clerk", "The draft is set aside. What shall I write instead?");
  } else {
    say(
      c,
      "morton",
      [
        "Try saying “Bray, what happened?” You can type it or choose the reply below.",
        "Ask to hear the widow.",
        "What shall we do with the penny? Say “return it” or “keep it”.",
        "Say “seal” or “change my mind”.",
        "Say “enter court” to take up the actual business of your reign.",
      ][c.step],
    );
  }
  return false;
}
