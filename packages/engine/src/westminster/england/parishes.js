// Fictional petitions for the England campaign. Monetary amounts and effects are simulation values.
export default [
  {
    id: "york-bequest",
    title: "What the red chest was for",
    petitioner: "Katherine Dale, churchwarden’s executor",
    summary:
      "A merchant left a red chest and its contents for the poor. His will calls it the chest by the stair. There are two stairs and both chests are red. The larger contains the working money of his surviving partner.",
    siteId: "york",
    factionId: "church",
    advisorId: "morton",
    category: "Parish life",
    urgency: "Ordinary",
    choices: [
      {
        id: "seal",
        label: "Seal both until witnesses are heard",
        description:
          "Put the chests under two keys. The poor wait for alms and the partner must borrow while the court sits.",
        effects: { legitimacy: 3, prosperity: -2 },
        trust: { church: 3, merchants: -3 },
      },
      {
        id: "portion",
        label: "Give the uncontested sum at once",
        description:
          "Release what both parties admit and reserve the rest. The parish can buy bread while the partner resumes his trade.",
        effects: { unrest: -3, legitimacy: -1 },
        trust: { commons: 3, merchants: 2 },
      },
      {
        id: "advance",
        label: "Advance alms against the estate",
        description:
          "Pay the parish now and recover the amount when the executor has established which chest the donor meant.",
        effects: { treasury: -620, stability: 3 },
        trust: { church: 4, merchants: 1 },
      },
    ],
  },
  {
    id: "york-names",
    title: "Whose names go in the alms book?",
    petitioner: "Katherine Dale, churchwarden’s executor",
    summary:
      "The old alms roll lists addresses on streets with empty houses. Two newcomers have been turned away while a dead man’s name still draws a loaf.",
    siteId: "york",
    factionId: "commons",
    advisorId: "denys",
    category: "Parish life",
    urgency: "Ordinary",
    follow: "york-bequest",
    responses: {
      seal: "While the red chests were under seal, the parish copied its old list of alms recipients. Three of those listed have moved, yet their loaves are still drawn.",
      portion:
        "The undisputed bequest has bought bread. A quarrel begins as soon as the first loaves appear, because arrivals from another parish have no names on the roll.",
      advance:
        "The Crown advance has arrived. Its clerk wants the names of every recipient, and finds that one man has drawn a loaf for a neighbour long dead.",
    },
    choices: [
      {
        id: "visits",
        label: "Hear the householders at their doors",
        description:
          "Pay two visitors to revise the list. Those too ill to come to church can now be heard.",
        effects: { treasury: -390, unrest: -4 },
        trust: { commons: 5, church: 1 },
      },
      {
        id: "pledges",
        label: "Accept a neighbour’s pledge",
        description:
          "Distribute immediately upon two local pledges, reserving the formal list for permanent allowances. Strangers may struggle for sponsors.",
        effects: { legitimacy: 1, stability: 1 },
        trust: { church: 3, gentry: 2 },
      },
    ],
  },
  {
    id: "cam-school",
    title: "A schoolmaster’s winter room",
    petitioner: "Maud Felton, keeper of a schoolroom",
    summary:
      "The master teaches in Maud’s upper room until the roof drips on the boys’ copybooks. A college offers a dry room in exchange for the right to reserve the first places.",
    siteId: "cambridge",
    factionId: "church",
    advisorId: "morton",
    category: "Parish life",
    urgency: "Ordinary",
    season: "winter",
    choices: [
      {
        id: "college",
        label: "Accept the college places",
        description:
          "Give the college first choice of six seats. Other children may attend when a bench is free.",
        effects: { prosperity: 2, unrest: 1 },
        trust: { church: 4, commons: -3 },
      },
      {
        id: "roof",
        label: "Mend Maud’s roof",
        description:
          "Buy tiles for the room in return for winter places at the old fee. Maud continues to own the house.",
        effects: { treasury: -110 },
        trust: { commons: 4, gentry: -2 },
        work: {
          title: "Roof of the town schoolroom",
          budget: 690,
          weeks: 3,
          effects: { infrastructure: 4, stability: 2 },
        },
      },
    ],
  },
  {
    id: "cam-copy",
    title: "The boy with a borrowed book",
    petitioner: "Maud Felton, keeper of a schoolroom",
    summary:
      "A scholar lent his grammar to three town children who copied it by turns. One leaf went missing. The master will admit none of the three until someone produces a complete book.",
    siteId: "cambridge",
    factionId: "crafts",
    advisorId: "stanley",
    category: "Parish life",
    urgency: "Ordinary",
    follow: "cam-school",
    responses: {
      college:
        "The dry college room has brought town children and scholars to the same benches. A borrowed grammar has returned to its lender one leaf short.",
      roof: "Rain no longer blots the copybooks in Maud’s room. The children now want a grammar of their own after a borrowed one returned to its lender damaged.",
    },
    choices: [
      {
        id: "copy",
        label: "Pay for a common copy",
        description:
          "Commission one book to stay at the school. The master must make it available to every bench.",
        effects: { treasury: -440, prosperity: 2 },
        trust: { commons: 4, crafts: 2 },
      },
      {
        id: "bond",
        label: "Let three families share a book bond",
        description:
          "Permit the children back on a joint pledge. The lender is protected, but each household answers for the others.",
        effects: { legitimacy: 2, unrest: 1 },
        trust: { church: 3, gentry: 1 },
      },
    ],
  },
  {
    id: "oxford-burial",
    title: "The bell for a stranger",
    petitioner: "Isabel Moor, baker of Oxford",
    summary:
      "A lodger died owing his rent and left no kin in the town. Two parishes agree that he should be buried, each in the other parish. His landlady has kept vigil for a second night.",
    siteId: "oxford",
    factionId: "commons",
    advisorId: "morton",
    category: "Parish life",
    urgency: "Ordinary",
    choices: [
      {
        id: "lodging",
        label: "Settle by place of lodging",
        description:
          "Require the parish of his last room to bury him, with a modest payment for the landlady’s vigil.",
        effects: { treasury: -260, unrest: -3 },
        trust: { commons: 4, church: -1 },
      },
      {
        id: "brotherhood",
        label: "Invite a brotherhood to take the duty",
        description:
          "Grant a collecting day to a local fraternity in exchange for receiving strangers for the year.",
        effects: { legitimacy: 1, stability: 2 },
        trust: { church: 4, merchants: -2 },
      },
    ],
  },
  {
    id: "exeter-guest",
    title: "The guest who kept a bed",
    petitioner: "Edith Coffin, parish collector",
    summary:
      "A pilgrim recovered from fever in the hospital but is too weak to walk home. The porter wants his bed for the next sick traveller. A carrier offers passage if his horse is fed.",
    siteId: "exeter",
    factionId: "church",
    advisorId: "denys",
    category: "Parish life",
    urgency: "Ordinary",
    choices: [
      {
        id: "passage",
        label: "Buy a place on the carrier’s cart",
        description:
          "Pay the fare and send a letter to the parish at the other end, freeing the bed for the sick.",
        effects: { treasury: -230, stability: 2 },
        trust: { commons: 3, merchants: 2 },
      },
      {
        id: "kin",
        label: "Keep him until his kin are found",
        description:
          "Make the wardens send inquiries and reserve the bed. New arrivals must share the porch for now.",
        effects: { legitimacy: 2, unrest: 1 },
        trust: { church: 3, commons: -2 },
      },
    ],
  },
  {
    id: "kent-token",
    title: "The badges by the cathedral gate",
    petitioner: "Agnes Faunt, Canterbury badge seller",
    summary:
      "A stallholder pays rent to sell pilgrim badges at the gate. Children bring cheaper ones from a lane behind it. The keeper says the right to a stall includes the right to drive away rival sellers.",
    siteId: "kent",
    factionId: "church",
    advisorId: "stanley",
    category: "Parish life",
    urgency: "Ordinary",
    choices: [
      {
        id: "stall",
        label: "Protect only the rented frontage",
        description:
          "Keep the gate clear for its tenant and let the lane sellers keep their place. The keeper’s next rent may fall.",
        effects: { treasury: -150, prosperity: 3 },
        trust: { commons: 4, church: -2 },
      },
      {
        id: "pitch",
        label: "Let the children share a licensed pitch",
        description:
          "Set aside a small pitch and collect a light fee through an adult surety. The keeper keeps his gate privilege.",
        effects: { treasury: 170, legitimacy: 1 },
        trust: { church: 3, crafts: 2 },
      },
      {
        id: "widow",
        label: "Buy out the rest of the gate lease",
        description:
          "Pay the keeper the balance of his term and let the parish allocate pitches by household need. The next rent to the Crown will be smaller.",
        effects: { treasury: -590, unrest: -3 },
        trust: { commons: 4, merchants: -2 },
      },
    ],
  },
  {
    id: "lincoln-pall",
    title: "One funeral cloth for two villages",
    petitioner: "Rose Clay, keeper of the fraternity cloth",
    summary:
      "A fraternity lends a funeral pall to members without charge. A village outside the guild has paid to mend its fringe and now claims the same favour.",
    siteId: "lincoln",
    factionId: "crafts",
    advisorId: "denys",
    category: "Parish life",
    urgency: "Ordinary",
    choices: [
      {
        id: "rent",
        label: "Set a modest hire for neighbours",
        description:
          "Count the cost of the fringe as hire paid in advance. Members keep first call when funerals coincide.",
        effects: { unrest: -2, prosperity: 1 },
        trust: { crafts: 3, commons: 1 },
      },
      {
        id: "second",
        label: "Help the village make its own pall",
        description:
          "Match local gifts in cloth and thread. Both villages can hold a funeral on the same day.",
        effects: { treasury: -320, stability: 2 },
        trust: { commons: 3, church: 2 },
      },
    ],
  },
  {
    id: "shrewsbury-play",
    title: "A cart too broad for the play",
    petitioner: "Hamo Price, guild carpenter",
    summary:
      "The players have built a fine pageant on wheels. At the first bend the eaves strike a neighbour’s balcony. The guild asks the Crown to tell the bailiff whose timber ought to give way.",
    siteId: "shrewsbury",
    factionId: "crafts",
    advisorId: "stanley",
    category: "Parish life",
    urgency: "Ordinary",
    season: "summer",
    choices: [
      {
        id: "square",
        label: "Let the company play in the square",
        description:
          "Reserve room for one stationary performance and leave the offending balcony alone. Fewer streets will see the play.",
        effects: { legitimacy: 1, unrest: -2 },
        trust: { gentry: 3, crafts: -1 },
      },
      {
        id: "cart",
        label: "Help the carpenters alter the wagon",
        description:
          "Pay for a narrower frame and require the guild to schedule its passage before the market carts arrive.",
        effects: { treasury: -350, prosperity: 2 },
        trust: { crafts: 4, merchants: 1 },
      },
    ],
  },
  {
    id: "chester-candles",
    title: "Candles for the night ferry",
    petitioner: "Cecily Hesketh, Chester boat owner",
    summary:
      "A guild left candles to burn before a saint. Boatmen have taken two for the night ferry. They confess the taking and say the light saved a passenger from stepping into the Dee.",
    siteId: "chester",
    factionId: "church",
    advisorId: "bray",
    category: "Parish life",
    urgency: "Ordinary",
    season: "winter",
    choices: [
      {
        id: "replace",
        label: "Replace the candles and keep the gift whole",
        description:
          "Purchase lamps for the ferry separately. The wardens can report that their donor’s purpose was honoured.",
        effects: { treasury: -290, legitimacy: 2 },
        trust: { church: 4, merchants: 1 },
      },
      {
        id: "licence",
        label: "Seek the guild’s consent to a winter loan",
        description:
          "Have the boatmen promise oil in spring. The next passage will be dark if the wardens decline.",
        effects: { stability: 1, prosperity: 1 },
        trust: { merchants: 3, church: -2 },
      },
    ],
  },
  {
    id: "westminster-clerk",
    title: "A clerk who reads the bill aloud",
    petitioner: "Ellen Holt, executrix",
    summary:
      "Ellen had her petition written for a fee and signed it with a mark. Hearing it read aloud today, she finds it asks for land she never claimed and leaves out the wages she did.",
    siteId: "london",
    factionId: "commons",
    advisorId: "morton",
    category: "Parish life",
    urgency: "Ordinary",
    choices: [
      {
        id: "hearing",
        label: "Hear her amendment on the roll",
        description:
          "Accept the correction before any writ goes out. Require the clerk to read the whole bill to her in open hearing.",
        effects: { legitimacy: 3, prosperity: -1 },
        trust: { commons: 4, gentry: -1 },
      },
      {
        id: "scribe",
        label: "Appoint a reader for petition days",
        description:
          "Pay a reader so petitioners can hear their bills before the seal is applied. A second person will hear their private business.",
        effects: { treasury: -430, stability: 2 },
        trust: { commons: 4, church: 1 },
      },
    ],
  },
  {
    id: "salisbury-clock",
    title: "The bell hours of the close",
    petitioner: "Matthew Grene, keeper of the close gate",
    summary:
      "Carriers at the gate take the cathedral bell for their signal to leave. The sacrist brings a worn clock part and says the irregular striking is making the men wait well past daylight.",
    siteId: "salisbury",
    factionId: "church",
    advisorId: "daubeney",
    category: "Parish life",
    urgency: "Ordinary",
    choices: [
      {
        id: "repair",
        label: "Hire a clock worker",
        description:
          "Underwrite the repair in return for a clearly agreed morning signal to the gate.",
        effects: { treasury: -180 },
        trust: { church: 3, merchants: 2 },
        work: {
          title: "Repairs to the striking clock",
          budget: 710,
          weeks: 3,
          effects: { infrastructure: 4, prosperity: 2 },
        },
      },
      {
        id: "porter",
        label: "Let the gate porter give the signal",
        description:
          "Separate the carriers’ hour from the church clock. The gate must find a reliable man for the early watch.",
        effects: { prosperity: 2, unrest: 1 },
        trust: { merchants: 3, commons: -1 },
      },
      {
        id: "sun",
        label: "Let the carriers set out by daylight",
        description:
          "End the requirement that carts wait for a bell. In winter the first two carriers must vouch for each other’s departure time.",
        effects: { prosperity: 2, legitimacy: -1 },
        trust: { merchants: 3, church: -2 },
      },
    ],
  },
];
