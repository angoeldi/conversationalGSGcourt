// The claimant's journey follows the 1492–93 calendar. The Ward family,
// witnesses, papers and the consequences of the player's inquiries are fiction.
// https://www.dib.ie/biography/warbeck-perkin-a8914
export const leads = {
  hand: "The school hand",
  purse: "The double payment",
  witness: "Nell Ward’s oath",
  seal: "The borrowed seal",
  name: "The paymaster’s name",
  partner: "A witness in Bruges",
};
function path(id, label, description, reply, effects, gains = [], needs = "") {
  return { id, label, description, reply, effects, gains, needs };
}
export const chapters = [
  {
    week: 1,
    title: "A boy called Richard",
    siteId: "paris",
    art: "claimant",
    advisorId: "morton",
    summary:
      "A youth at the French court claims to be Edward IV’s missing son. Half the princes in Europe will want a look at him. Nell Ward, a London copyist, says she has seen his hand before. She wants you to bring her brother home from Calais.",
    counsel:
      "Everyone will ask whether he looks like a prince. I should like to know who taught him to write like one.",
    choices: [
      path(
        "paper",
        "Buy the copyist’s samples",
        "Pay Nell for a leaf from her school book. Leave her brother out of it.",
        "On both pages the writer makes a little ladder of the two Ls in William. Nell closes the book before you can see the next name.",
        { treasury: -650 },
        ["hand"],
      ),
      path(
        "brother",
        "Bring her brother home",
        "Let a stranger into the King’s household on a copyist’s word.",
        "Rob Ward steps off the boat with two purse strings tied round his wrist. He was paid twice to carry one letter. He will show you the accounts.",
        { legitimacy: -2 },
        ["purse"],
      ),
    ],
  },
  {
    week: 3,
    title: "The price of silence",
    siteId: "calais",
    art: "channel",
    advisorId: "daubeney",
    summary:
      "A Calais innkeeper has entered a single bed twice. A clerk has drawn a little crown over the second charge. Tonight the innkeeper’s daughter is taking the last boat to Dover with the book wrapped in her apron.",
    counsel:
      "She has carried the book this far. Ask her what it cost her to leave.",
    choices: [
      path(
        "lodging",
        "Pay for her lodging",
        "House the girl and her father until the accounts are copied.",
        "At breakfast she turns the page sideways. The second entry runs on to the next column, where someone has charged for carrying a royal letter.",
        { treasury: -850 },
        ["purse"],
      ),
      path(
        "open",
        "Read the entries in the hall",
        "Let the merchants see why the King is questioning their accounts.",
        "The merchants recognise a schoolmaster’s flourishes. By nightfall there are three versions of the story on the quay.",
        { legitimacy: 2, unrest: 4 },
        ["hand"],
      ),
      path(
        "match",
        "Match the two payments",
        "Confront the clerk with Rob’s two receipts in private.",
        "The clerk goes white. His master claimed the wages of every courier twice. He has the master’s name in his own book.",
        { treasury: 450 },
        ["name"],
        "purse",
      ),
    ],
  },
  {
    week: 6,
    title: "Nell’s bargain",
    siteId: "london",
    art: "cloth",
    advisorId: "stanley",
    summary:
      "Nell makes you wait while she winds her thread. ‘A man came to my door yesterday. He knew how much you paid for your supper last night.’ She will swear to what she saw if the clerk leaves her address out of the record.",
    counsel:
      "Give her your word only if you can keep it. Every copy of an oath has a reader.",
    choices: [
      path(
        "hide",
        "Leave out the street",
        "Keep the original in your chest. Accept an oath few others will trust.",
        "Nell writes a name, then carefully blots out the lane. She saw the man rehearse three different signatures with the boy.",
        { legitimacy: -2 },
        ["witness"],
      ),
      path(
        "refuse",
        "Insist on a public oath",
        "Let her decline. Set a clerk to tracing the household accounts.",
        "Nell walks away. Your clerk spends a fortnight with a cook and finds the same hand on a bill for provisions.",
        { treasury: -350 },
        ["hand"],
      ),
      path(
        "tutor",
        "Ask her to finish the alphabet",
        "Lay the school sheet beside a line of the claimant’s writing.",
        "She draws a letter R with a broken leg. ‘That is mine. A dozen boys learned it from me.’ She signs a deposition about the lessons.",
        { legitimacy: 1 },
        ["witness"],
        "hand",
      ),
    ],
  },
  {
    week: 9,
    title: "A lion in the wax",
    siteId: "kent",
    art: "letter",
    advisorId: "bray",
    summary:
      "In the folds of a letter from Dover you find a broken piece of yellow wax. A lion on it has two tails. The London goldsmith who cut the stamp begs to see the rest of the impression.",
    counsel:
      "A seal tells you who owns the stamp. It takes a second witness to tell you who borrowed it.",
    choices: [
      path(
        "cast",
        "Commission a second impression",
        "Have the goldsmith compare the flaws in each casting.",
        "The same nick runs under the lion’s paw. The owner lent his stamp to a household clerk for one afternoon.",
        { treasury: -1100 },
        ["seal"],
      ),
      path(
        "favour",
        "Return the wax to its owner",
        "A grateful patron can make introductions across the Channel.",
        "A merchant in Bruges promises to keep a place at his table for your messenger. The original impression disappears.",
        { relations: 3, legitimacy: -1 },
        ["partner"],
      ),
      path(
        "depose",
        "Show Nell the impression",
        "Ask the copyist which of her patrons used yellow wax.",
        "‘Never mind the lion. I put that thread through the paper myself.’ She names the steward who borrowed the seal.",
        { treasury: -200 },
        ["seal", "name"],
        "witness",
      ),
    ],
  },
  {
    week: 12,
    title: "The vacant chair",
    siteId: "paris",
    art: "france",
    advisorId: "howard",
    summary:
      "The French have left a place empty at supper. Your envoy is invited to say whom he thinks it belongs to. Beside the plate lies an unsigned promise to refuse shelter to England’s enemies.",
    counsel:
      "If you speak the boy’s chosen name in this room, a French clerk will put it in the minutes.",
    choices: [
      path(
        "host",
        "Toast your host",
        "Give the French a face-saving way to let their guest go.",
        "No one speaks the boy’s name. At dawn a secretary sends you a list of the households paid to attend him.",
        { relations: 5, treasury: -650 },
        ["name"],
      ),
      path(
        "name",
        "Call the youth an impostor",
        "Make the English position plain before every envoy present.",
        "Your speech reaches London before your envoy’s letter. The citizens cheer, but the French secretary shuts his book.",
        { relations: -4, legitimacy: 3 },
      ),
      path(
        "private",
        "Speak to the paymaster alone",
        "Trade his anonymity for his account of the payments.",
        "He pushes his cup away. ‘There is another table being laid for him already. Look to the merchants of Bruges.’",
        { relations: 2 },
        ["partner"],
        "name",
      ),
    ],
  },
  {
    week: 15,
    title: "Passage to Burgundy",
    siteId: "bruges",
    art: "channel",
    advisorId: "howard",
    summary:
      "The peace of Étaples has closed the French court to the claimant. Margaret of Burgundy receives him as her nephew. Out of Bruges comes a torn list of passengers. Rob Ward’s name is on the missing half.",
    counsel:
      "The treaty settled who might sleep under a French roof. Its reach ends at the frontier.",
    choices: [
      path(
        "hire",
        "Hire a factor in Bruges",
        "Pay for a pair of eyes at the weighing house until spring.",
        "The factor takes your fee in English cloth. He marks the next shipment with green thread for you to recognise.",
        { treasury: -1250 },
        ["partner"],
      ),
      path(
        "customs",
        "Call in the cargo returns",
        "Use the port accounts to follow whoever paid for the crossing.",
        "Three skippers complain of delay. The fourth produces a purse with two sets of wages for the same voyage.",
        { treasury: 600, stability: -2 },
        ["purse"],
      ),
      path(
        "guest",
        "Take the merchant’s invitation",
        "Ask your contact to seat Rob next to an English guest.",
        "Over the second course Rob describes a man sealing letters with a two-tailed lion. His host takes down every word.",
        { relations: 2 },
        ["seal"],
        "partner",
      ),
    ],
  },
  {
    week: 18,
    title: "The borrowed coat",
    siteId: "london",
    art: "winter",
    advisorId: "denys",
    summary:
      "A boy in Rob Ward’s coat appears at the palace gate. He is barefoot. In the lining a tailor has sewn a letter promising ten pounds for the name of the King’s informant.",
    counsel:
      "The porter has counted the buttons on that coat. Has anyone asked the child his name?",
    choices: [
      path(
        "shelter",
        "Give him a place in the kitchens",
        "Feed and lodge the boy under the protection of the household.",
        "His name is Will. By Twelfth Night he trusts the cook enough to describe the man who paid him to wear the coat.",
        { treasury: -750, stability: 1 },
        ["name"],
      ),
      path(
        "tailor",
        "Summon the tailor",
        "Make the guild answer for work done in its shops.",
        "The tailor recognises his own lining. He also recognises the impression on the letter. Every shop in the street hears of the summons.",
        { unrest: 5 },
        ["seal"],
      ),
      path(
        "family",
        "Ask Nell to recognise the coat",
        "Let her see the lining where only the cook can hear her.",
        "She picks three stitches free and takes out a second note. Rob sent the child to tell her he is safe, and still in service.",
        { stability: 2 },
        ["purse"],
        "witness",
      ),
    ],
  },
  {
    week: 22,
    title: "A gift at New Year",
    siteId: "london",
    art: "city",
    advisorId: "stanley",
    summary:
      "A silver cup reaches you with the royal gifts. Under the foot someone has scratched a list of English gentlemen. One of them is waiting in the gallery, eager to thank you for his son’s place at court.",
    counsel:
      "Names are cheap to scratch in silver. Receiving a man in public will cost you more.",
    choices: [
      path(
        "welcome",
        "Receive him in the gallery",
        "Stake your reputation on his loyalty and keep his friends talking.",
        "He bows slowly. Before he leaves, he asks if his son may carry a letter to Bruges. You now have a second way into that house.",
        { legitimacy: -3 },
        ["partner"],
      ),
      path(
        "return",
        "Send the cup to the assay office",
        "Have the maker and buyer traced through the London goldsmiths.",
        "The engraving was done long after the cup was bought. A bill for the later work survives, with the employer’s mark.",
        { treasury: -700 },
        ["name"],
      ),
      path(
        "compare",
        "Compare the lettering",
        "Look for the schoolmaster’s distinctive double L.",
        "The names were copied in the same hand as a lesson in the school book. One supposed conspirator was dead when the lesson was written.",
        { legitimacy: 2 },
        ["hand"],
        "hand",
      ),
    ],
  },
  {
    week: 26,
    title: "The price of a name",
    siteId: "antwerp",
    art: "fair",
    advisorId: "bray",
    summary:
      "A broker at Antwerp offers to sell you a page of names. He has cut the page into strips. His first sample bears the name of a man you trust. Your envoy asks how much to offer for the rest.",
    counsel:
      "If he learnt what each name is worth to us, he could spend the winter adding to his list.",
    choices: [
      path(
        "buy",
        "Buy every strip at one price",
        "Secure the whole page before it goes to another buyer.",
        "The pieces fit. Written across their backs is a single payment for the rental of a chamber in Calais.",
        { treasury: -1650 },
        ["purse"],
      ),
      path(
        "leave",
        "Let the broker find another buyer",
        "Bring the envoy home with the one strip he has.",
        "By Lent the names are changing hands on the London quays. Part of the list reaches the French court.",
        { relations: -3, stability: -1 },
      ),
      path(
        "trace",
        "Have a trusted broker bid",
        "Let the man at Bruges buy the strip the seller keeps back.",
        "It carries the heading. These men paid for a ship’s passage. Someone has sold you a passenger list as a roll of traitors.",
        { treasury: -300, stability: 2 },
        ["name"],
        "partner",
      ),
    ],
  },
  {
    week: 30,
    title: "Behind the screen",
    siteId: "london",
    art: "chapel",
    advisorId: "morton",
    summary:
      "Nell is waiting in the chapel. She has found the original letter. The man it accuses offered to discharge her family’s debts this morning. She will give you the letter if you promise to leave her brother’s part out of the hearing.",
    counsel:
      "I can take her oath in private. I cannot promise that no councillor will ever ask to read it.",
    choices: [
      path(
        "keep",
        "Give her your word",
        "Seal the family’s testimony until the King releases it.",
        "She places the letter under your prayer book. The last line is in a different hand. It orders Rob to make a fair copy, without the date.",
        { treasury: -600, legitimacy: -1 },
        ["witness"],
      ),
      path(
        "decline",
        "Read the demand to the council",
        "Let the whole council decide how far to trust her.",
        "The room divides. Nell takes the letter home, but two councillors recognise the signature on the covering note.",
        { legitimacy: 2, stability: -2 },
        ["name"],
      ),
      path(
        "wax",
        "Ask only for the wax",
        "The stamp can identify the household without naming a single Ward.",
        "A small disc of yellow wax is left in the palm of your hand. The goldsmith swears to the flaw before three witnesses.",
        { legitimacy: 2 },
        ["witness"],
        "seal",
      ),
    ],
  },
  {
    week: 35,
    title: "A reckoning at Calais",
    siteId: "calais",
    art: "letter",
    advisorId: "daubeney",
    summary:
      "Rob has come back with a clerk who admits to carrying money for the claimant. ‘Tell me what you think I did,’ the clerk says, ‘and I will tell you which half you have wrong.’",
    counsel:
      "No man should earn his pardon by supplying the answer we have already given him.",
    choices: [
      path(
        "free",
        "Offer him a passage home",
        "Give up the chance of a public confession in return for his book.",
        "Half the names are cargo marks. Rob spends two nights helping you sort the merchants from the men who moved the money.",
        { treasury: -1250 },
        ["purse"],
      ),
      path(
        "oath",
        "Take his oath in the town hall",
        "The town will know you are watching the money passing through it.",
        "The clerk admits to a single journey. By the time you ask about the others, the men who paid him have left town.",
        { legitimacy: 2, relations: -4 },
      ),
      path(
        "books",
        "Lay the double accounts before him",
        "Ask him to explain why two wages went on every crossing.",
        "‘One for the man with the letter. One for the man who told you about it.’ He names the same paymaster for both.",
        { legitimacy: 2 },
        ["name"],
        "purse",
      ),
    ],
  },
  {
    week: 39,
    title: "The King’s version",
    siteId: "london",
    art: "claimant",
    advisorId: "morton",
    summary:
      "Your clerk has left a blank space after the words ‘by command of the King’. A proclamation will be read at Paul’s Cross on Sunday. Every other copy of the inquiry lies in the chest by your feet.",
    counsel:
      "A London crowd will remember one name from a long sermon. Choose whose it shall be.",
    choices: [
      path(
        "bury",
        "Lock the papers away",
        "Keep your sources in place. The claimant’s friends will tell their own story.",
        "The clerk turns the key. Nell comes to collect her brother’s coat. For once she passes through the gate without having to give her name.",
        { legitimacy: -2, relations: 3 },
      ),
      path(
        "publish",
        "Read every deposition",
        "Publish what you have, including the names of those who trusted you.",
        "The crowd presses forward as the names are read. When your servant next calls at Nell’s door, another family is already living there.",
        { stability: -4, legitimacy: 3 },
      ),
      path(
        "prove",
        "Expose the payments, protect the witnesses",
        "Read out the accounts and the paymaster’s name. Keep the sworn copy under seal.",
        "At Paul’s Cross the preacher reads the price of a letter twice. The second time, the crowd laughs. That evening Nell sends the King a clean sheet of paper.",
        { relations: 3, stability: 3, legitimacy: 4 },
        [],
        "case",
      ),
    ],
  },
];

export function inquiry(state) {
  const record = state.inquiry || [];
  const clues = [...new Set(record.flatMap((e) => e.gains))];
  const current = chapters.findLast((c) => c.week <= state.week);
  const next = chapters.find((c) => c.week > state.week);
  const entry = record.find((e) => e.chapter === current.week);
  const chosen = (id) => record.some((e) => e.id === id);
  const has = (key) => clues.includes(key);
  const missing = ["purse", "name", "witness"].filter((key) => !has(key));
  const chapter = {
    ...current,
    deadline: (next?.week || state.campaignWeeks + 1) - 1,
    next: next?.week,
    entry,
    clues,
    missing,
  };
  const fromBruges = state.letters?.some(
    (e) => e.provinceId === "bruges" && e.receivedWeek,
  );
  chapter.choices = current.choices.map((c) => {
    const locked =
      c.needs === "case"
        ? missing
        : c.needs && !has(c.needs) && !(c.needs === "partner" && fromBruges)
          ? [c.needs]
          : [];
    const reason = locked.length
      ? "Requires " + locked.map((key) => leads[key]).join(", ")
      : "";
    return { ...c, reason };
  });
  if (current.week === 3 && chosen("brother"))
    chapter.summary =
      "Rob Ward recognises the clerk’s hand from his second receipt. " +
      current.summary;
  if (current.week === 6 && chosen("open"))
    chapter.summary =
      "Word of the public reading at Calais has reached Nell. " +
      current.summary;
  if (current.week === 15 && chosen("host"))
    chapter.summary =
      "The French list was accurate down to the last servant. " +
      current.summary;
  if (current.week === 18 && chosen("guest"))
    chapter.summary =
      "Your merchant swears Rob was wearing this very coat in Bruges. " +
      current.summary;
  if (current.week === 30 && chosen("hide"))
    chapter.summary =
      "Nell’s old oath has stayed in your chest, as you promised. " +
      current.summary;
  if (current.week === 35 && chosen("keep"))
    chapter.summary =
      "Nell’s letter places Rob in the copying room. His name must stay out of the hearing. " +
      current.summary;
  if (current.week === 39 && chosen("books"))
    chapter.summary =
      "One paymaster paid both the courier and the informer. " +
      current.summary;
  return chapter;
}
export function legacyOfInquiry(state) {
  const { entry, clues } = inquiry(state);
  if (!state.inquiry?.length) return null;
  if (entry?.id === "prove")
    return "The London copyists teach their apprentices the tale of a king who could keep a confidence. Across the sea, the claimant still has a patron. Here, he has lost a paymaster.";
  if (entry?.id === "bury")
    return "A packet from Bruges comes each month, unsigned. In the taverns the boy is still called Richard. Your informants are still at their posts.";
  if (entry?.id === "publish")
    return clues.length >= 4
      ? "The proclamation persuades the London merchants. It also puts an end to the letters from your informants. At the Ward house even the shutters have gone."
      : "A witness recants within a week. In the street the page naming your informants is worth more than the rest of the proclamation together.";
  return "The spring council ends without a proclamation. Nell’s papers pass into the private chest, and the claimant’s friends have the last word in the streets.";
}
