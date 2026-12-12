// Questions in the audience book are authored. The sentence stays paired with
// its topic when offered as a shortcut; a hand-typed question goes to the reader.
export const counselTopics = {
  witnesses: ["Local witnesses", "Who can give evidence from this seat?"],
  petitioner: [
    "Hear the petitioner",
    "Who brought this petition and why was it admitted?",
  ],
  coalition: [
    "Working coalition",
    "Which estates can still supply a working coalition?",
  ],

  brief: ["Today’s docket", "What business is waiting for my seal?"],
  office: ["Your office", "Whose interests do you hear in your office?"],
  recommend: [
    "Your recommendation",
    "Which course would you advise on this matter?",
  ],
  terms: ["Compare rulings", "What would each ruling actually do?"],
  costs: [
    "Cost of a ruling",
    "Which costs fall due now, and which would bind future sittings?",
  ],
  precedent: [
    "Earlier rulings",
    "Has an earlier ruling brought this matter back to court?",
  ],
  accounts: ["Available coin", "How much money is free to pledge today?"],
  receipts: [
    "Weekly account",
    "What came into the chest at the last accounting?",
  ],
  debt: ["Arrears and debt", "What debt does the Crown carry?"],
  works: ["Commissions", "Which works are still drawing instalments?"],
  prosperity: [
    "Trade returns",
    "Where is trade strongest and where is it struggling?",
  ],
  infrastructure: [
    "Local works",
    "Which seat has the greatest need of lasting works?",
  ],
  unrest: ["Grievances", "Where are grievances running highest?"],
  stability: ["Order in the realm", "How steady is the realm this sitting?"],
  legitimacy: ["Royal standing", "How well accepted is the King's authority?"],
  diplomacy: ["Across the Channel", "How do we stand with the French court?"],
  estates: ["Hearing the estates", "Which constituencies most need a hearing?"],
  priority: [
    "Council priority",
    "Whose business has the council given priority?",
  ],
  place: [
    "Seat report",
    "What is the condition of the seat named in this petition?",
  ],
  supplies: [
    "Market provisions",
    "What can the council learn from the market returns?",
  ],
  season: [
    "Seasonal business",
    "What does this season bring before the council?",
  ],
  mandates: [
    "Royal mandates",
    "How close are we to meeting the royal mandates?",
  ],
  recent: ["Last dispatch", "What changed since the previous sitting?"],
  closing: ["Closing a sitting", "What happens when I close the sitting?"],
  opening: ["Begin a reign", "How should I begin to govern?"],
  routing: [
    "Cost of counsel",
    "Does hearing written counsel spend API credit?",
  ],
};

const offices = {
  morton: ["legitimacy", "precedent", "estates", "mandates"],
  bray: ["accounts", "receipts", "works", "debt"],
  daubeney: ["works", "infrastructure", "place", "diplomacy"],
  howard: ["diplomacy", "precedent", "prosperity", "estates"],
  denys: ["unrest", "witnesses", "supplies", "priority"],
  stanley: ["prosperity", "coalition", "place", "receipts"],
};

export function suggestedQuestions(advisorId, petitionId = null) {
  const personal = offices[advisorId] ?? [
    "estates",
    "place",
    "season",
    "accounts",
  ];
  const keys = petitionId
    ? ["recommend", "terms", "precedent", ...personal]
    : ["brief", ...personal, "office"];
  return [...new Set(keys)].slice(0, 6).map((id) => ({
    id,
    label: counselTopics[id][0],
    question: counselTopics[id][1],
  }));
}

// The six offices hear the same return differently. Editors can add further
// office readings without changing the underlying calculation.
export const officeReadings = {
  morton: {
    money:
      "A grant binds the next keeper of the seal. Let him inherit a sum he can honour.",
    local:
      "A jury sitting in this place can tell the Crown which custom it is about to disturb.",
    people:
      "Ask who consented in the parish, and who was too poor to leave work to speak.",
    record:
      "A precedent carries farther than the men who first agreed to it. Read the words that were actually sealed.",
    foreign:
      "Two courts can endorse the same concession and understand quite different obligations.",
    business:
      "I would hear the promised remedy aloud before anybody brings in the wax.",
    time: "Set a date for an accounting; a promise without a return day is difficult to enforce.",
  },
  bray: {
    money:
      "I keep one figure beside the balance: the warrants we have already signed.",
    local:
      "A costly quay can still be a good bargain if the customs officer can use it before the next fair.",
    people:
      "A collector who loses a town's confidence returns with a smaller tally next time.",
    record:
      "A fine in a minute is a claim; only a receipt belongs on the cash side of the roll.",
    foreign:
      "A promise across the water has a cost on this shore. Ask which chest pays it.",
    business: "Lay each warrant beside its means of payment before you choose.",
    time: "I would carry the unpaid instalments into next week's account before hearing a new request.",
  },
  daubeney: {
    money: "The carpenter wants his second payment as surely as his first.",
    local:
      "I would take evidence at the gate, the landing and the road that joins them. A sound gate serves little if the carts cannot reach it.",
    people:
      "Bring in the people who unload the carts. The best-dressed witness may never have seen a spring tide.",
    record:
      "The first commission tells us what was promised; the second petition tells us what actually arrived.",
    foreign:
      "Calais hears news by ferry. A promise that steadies the crossing reaches both markets.",
    business:
      "Ask which repair will still serve the town after this year's officer gives up his keys.",
    time: "If you want a quay in service by the fair, count the instalments backwards from market day.",
  },
  howard: {
    money:
      "Coin paid in England can buy time for an answer from France. That time also has value.",
    local:
      "Read the seat's report as the merchants overseas will read it: can their goods arrive and leave on known terms?",
    people:
      "A concession travels better when a councillor on either shore can explain who benefits.",
    record:
      "An envoy can quote our last ruling more accurately than he can guess our intentions.",
    foreign:
      "Leave the French council a reason it can give publicly for accepting our terms.",
    business:
      "Choose the concession you can repeat in public when the next embassy arrives.",
    time: "Silence at the end of a sitting gets reported abroad as readily as a signed dispatch.",
  },
  denys: {
    money:
      "A charge light to the chest can weigh heavily on the household that carries it through harvest.",
    local:
      "I would hear the baker and the carter separately. An easy road for one can mean a costly toll for the other.",
    people: "Ask who must miss a day's wages to claim the relief we offer.",
    record:
      "If the same households have walked here twice, begin with the answer we gave them on their first visit.",
    foreign:
      "The first people here to feel a doubtful crossing are those waiting for bread or wages.",
    business:
      "Read the terms once as a clerk and again as the household expected to perform them.",
    time: "A remedy delivered after the hungry week may settle the book while leaving the grievance intact.",
  },
  stanley: {
    money:
      "Two tallies can agree because both clerks heard the same merchant. Ask for the carrier's reckoning too.",
    local:
      "I would compare the return from the town gate with what its neighbours say is leaving the fair.",
    people:
      "Give each party room to put its interest on the record. Then see where two accounts agree.",
    record:
      "The witness who raised a matter and the person who profited by its settlement need not be the same.",
    foreign:
      "A new toll runs through the cloth hall before the foreign letter is dry.",
    business:
      "Find the part of a bargain that each party has an interest in keeping.",
    time: "A week between fairs can change whose account reaches the court first.",
  },
};
