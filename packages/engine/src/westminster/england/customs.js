// Fictional petitions for the England campaign. Monetary amounts and effects are simulation values.
export default [
  {
    id: "march-witness",
    title: "The witness who speaks Welsh",
    petitioner: "Elin ferch Madog, drover",
    summary:
      "A boundary witness has walked from the border to give evidence. The only man in court who shares her language stands to gain the disputed strip. She can show the old hedge, but the clerk wants words for his roll.",
    siteId: "shrewsbury",
    factionId: "commons",
    advisorId: "morton",
    category: "Justice",
    urgency: "Ordinary",
    choices: [
      {
        id: "interpreter",
        label: "Hire a sworn interpreter",
        description:
          "Bring an independent speaker to the next hearing and pay the witness’s second journey.",
        effects: { treasury: -360, legitimacy: 3 },
        trust: { commons: 4, gentry: -1 },
      },
      {
        id: "view",
        label: "Send the jury to walk the hedge",
        description:
          "Allow the witness to identify the ground before jurors from the border. Both claimants must attend the walk.",
        effects: { unrest: -2, prosperity: -1 },
        trust: { gentry: 2, commons: 2 },
      },
      {
        id: "truce",
        label: "Suspend rents on the strip",
        description:
          "Leave both claimants in possession for the season and bar collection of the disputed rent until a hearing can be arranged.",
        effects: { treasury: -240, stability: 2 },
        trust: { commons: 3, gentry: -3 },
      },
    ],
  },
  {
    id: "march-copy",
    title: "Two versions of the hedge award",
    petitioner: "Hamo Price, guild carpenter",
    summary:
      "A settlement of the boundary has reached the township. One copy places a gate uphill of the hedge and one below. A carpenter has cut timber for a gate and wants to know where it should stand.",
    siteId: "shrewsbury",
    factionId: "gentry",
    advisorId: "morton",
    category: "Justice",
    urgency: "Ordinary",
    follow: "march-witness",
    responses: {
      interpreter:
        "The interpreter’s account places the gate below the hedge. The engrossed award sent from the clerk’s desk places it above, giving the tenant no access to his cart track.",
      view: "The jury walked the hedge, but its mark was made on the wrong side of a bend in the path. There are now two versions of its award.",
      truce:
        "While rents were suspended the tenants agreed a gate amongst themselves. The steward has drawn a different gate in the draft prepared for the hearing.",
    },
    choices: [
      {
        id: "endorse",
        label: "Bring both copies together",
        description:
          "Pay the witnesses to endorse a single corrected roll and preserve the disagreement in its margin.",
        effects: { treasury: -330, legitimacy: 3 },
        trust: { commons: 3, gentry: 2 },
      },
      {
        id: "hang",
        label: "Hang the gate by common consent",
        description:
          "Accept the signed agreement of the neighbours and let the carpenter finish. A later purchaser will have only a local record.",
        effects: { infrastructure: 2, legitimacy: -1 },
        trust: { commons: 4, gentry: -2 },
      },
    ],
  },
  {
    id: "norwich-orphan",
    title: "The child's share in the dye yard",
    petitioner: "Agatha Plum, guardian",
    summary:
      "A child inherits a third of a dye yard. His uncle wishes to sell before the price falls. His mother says a rent from the yard will pay for the boy’s keeping long after the money is gone.",
    siteId: "norwich",
    factionId: "commons",
    advisorId: "morton",
    category: "Justice",
    urgency: "Ordinary",
    choices: [
      {
        id: "lease",
        label: "Lease the share to a working dyer",
        description:
          "Set rent until the child comes of age and require a yearly account. The uncle cannot take ready cash.",
        effects: { prosperity: 2, stability: 1 },
        trust: { commons: 3, crafts: 2 },
      },
      {
        id: "sale",
        label: "Permit a sale with two sureties",
        description:
          "Let the uncle sell if two independent people answer for the child’s money. The shop can find a single owner.",
        effects: { prosperity: 3, legitimacy: -1 },
        trust: { gentry: 3, merchants: 2 },
      },
    ],
  },
  {
    id: "norwich-account",
    title: "A new vat on the child’s account",
    petitioner: "Agatha Plum, guardian",
    summary:
      "The child’s account shows a capital expense, one great dye vat. His guardian says the expense will yield income. His mother asks how many years must pass before he eats his first dinner from it.",
    siteId: "norwich",
    factionId: "crafts",
    advisorId: "bray",
    category: "Justice",
    urgency: "Ordinary",
    follow: "norwich-orphan",
    responses: {
      lease:
        "The dyer leasing the child’s share bought a vat and deducted all its cost from the first rent. The child’s mother has received no housekeeping money.",
      sale: "The uncle put the sale money into another dyer’s new vat. His two sureties have been asked for a maintenance payment that nobody set in writing.",
    },
    choices: [
      {
        id: "allowance",
        label: "Set maintenance ahead of improvements",
        description:
          "Give the child a first charge on yearly receipts. The dyer must spread the cost of the vat across later accounts.",
        effects: { unrest: -3, prosperity: -1 },
        trust: { commons: 4, crafts: -2 },
      },
      {
        id: "buyout",
        label: "Purchase the vat for a Crown order",
        description:
          "Remove the expense from the child’s account and let the workshop deliver dyed cloth in its place.",
        effects: { treasury: -660, prosperity: 3 },
        trust: { crafts: 4, commons: 2 },
      },
    ],
  },
  {
    id: "winchester-will",
    title: "The will beneath the hearthstone",
    petitioner: "Thomas Fyssher, parish clerk",
    summary:
      "The hearth was lifted after the funeral and a second will found beneath it. It names a different executor. Both manuscripts carry witnesses’ marks, but only one surviving witness can make the journey to town.",
    siteId: "wessex",
    factionId: "church",
    advisorId: "morton",
    category: "Justice",
    urgency: "Ordinary",
    choices: [
      {
        id: "local",
        label: "Take testimony in the witness’s own house",
        description:
          "Send a clerk with representatives of each party. The estate must wait for their return.",
        effects: { treasury: -310, legitimacy: 3 },
        trust: { church: 3, commons: 2 },
      },
      {
        id: "hold",
        label: "Entrust only necessary expenses to both executors",
        description:
          "Require two seals for debts and funeral charges while the church court considers the wills. Ordinary sales must wait.",
        effects: { legitimacy: 2, prosperity: -2 },
        trust: { gentry: 2, merchants: -2 },
      },
    ],
  },
  {
    id: "truro-name",
    title: "The two John Tregoses",
    petitioner: "Martin Prowse, stream worker",
    summary:
      "A debt summons has reached the wrong John Tregose. The claimant knows the other man by sight. The clerk says the cost of a new writ is due even if the first went to the wrong door.",
    siteId: "cornwall",
    factionId: "commons",
    advisorId: "morton",
    category: "Justice",
    urgency: "Ordinary",
    choices: [
      {
        id: "amend",
        label: "Amend the writ in open court",
        description:
          "Add the man’s parish and occupation to the record and charge the claimant for a fresh journey. The clerk waives his second fee.",
        effects: { legitimacy: 3, prosperity: -1 },
        trust: { commons: 4, gentry: -2 },
      },
      {
        id: "fee",
        label: "Remit the fee from the small claims purse",
        description:
          "Keep the clerk’s ordinary procedure and pay the cost of this correction. The next mistaken debtor will need his own petition.",
        effects: { treasury: -230, unrest: -3 },
        trust: { commons: 3, gentry: 1 },
      },
    ],
  },
  {
    id: "hull-marriage",
    title: "A sailor’s letter of marriage",
    petitioner: "Joanna Symson, fish curer",
    summary:
      "A mariner married overseas and left his wife a letter in another tongue. His English kin ask the borough to divide his goods. The widow asks for time to get the parish testimony across the sea.",
    siteId: "hull",
    factionId: "church",
    advisorId: "howard",
    category: "Justice",
    urgency: "Ordinary",
    choices: [
      {
        id: "wait",
        label: "Hold the goods for one sailing season",
        description:
          "Seal the disputed share, allow maintenance to the widow, and invite testimony under the foreign parish seal.",
        effects: { relations: 2, prosperity: -1 },
        trust: { church: 3, merchants: -2 },
      },
      {
        id: "bond",
        label: "Release the goods against a family bond",
        description:
          "Let the English kin use their share now if they find sureties answerable to the widow’s claim.",
        effects: { prosperity: 3, legitimacy: -1 },
        trust: { gentry: 3, commons: -2 },
      },
      {
        id: "portion",
        label: "Release only the goods that can spoil",
        description:
          "Sell the perishable cargo before witnesses and hold the proceeds under two seals until the marriage is proved. Both sides lose use of the money.",
        effects: { prosperity: 1, legitimacy: 2 },
        trust: { merchants: 2, commons: 1 },
      },
    ],
  },
  {
    id: "lincoln-copyhold",
    title: "A missing leaf in the manor roll",
    petitioner: "Walter Kelke, reeve of three manors",
    summary:
      "A tenant proves his father occupied a strip for forty years. The lord’s roll has lost the very leaf that gave the terms. The steward would make a new grant at today’s entry fee.",
    siteId: "lincoln",
    factionId: "gentry",
    advisorId: "morton",
    category: "Justice",
    urgency: "Ordinary",
    choices: [
      {
        id: "custom",
        label: "Hear neighbouring tenants on the old custom",
        description:
          "Use comparable entries and neighbours’ oaths to reconstruct the lost holding. The lord gives up the chance of a new fine.",
        effects: { legitimacy: 3, unrest: -2 },
        trust: { commons: 4, gentry: -3 },
      },
      {
        id: "newgrant",
        label: "Permit a fresh grant at half the fine",
        description:
          "Put a definite title in the tenant’s hands and split the cost of uncertainty. Other tenants may fear for their own leaves.",
        effects: { treasury: 260, prosperity: 2, unrest: 1 },
        trust: { gentry: 3, commons: -2 },
      },
      {
        id: "life",
        label: "Confirm the holding for this tenant’s lifetime",
        description:
          "Spare the tenant a fine today while reserving the lord’s claim against his heirs. His children inherit the uncertainty.",
        effects: { unrest: -1, legitimacy: -1, prosperity: 2 },
        trust: { gentry: 3, commons: -2 },
      },
    ],
  },
  {
    id: "exeter-stones",
    title: "Stones borrowed from a boundary",
    petitioner: "Richard Yeo, road warden",
    summary:
      "The road menders confess they took the boundary stones for a culvert. Both owners now claim a narrow garden left between their plans. The culvert works well.",
    siteId: "exeter",
    factionId: "gentry",
    advisorId: "stanley",
    category: "Justice",
    urgency: "Ordinary",
    choices: [
      {
        id: "remove",
        label: "Put the boundary stones back",
        description:
          "Order the road menders to return the marked stones and find common rubble for the culvert. The road must close again.",
        effects: { legitimacy: 2, infrastructure: -2 },
        trust: { gentry: 4, merchants: -2 },
      },
      {
        id: "marks",
        label: "Survey and set new marks",
        description:
          "Pay a survey party, hear the owners and give both copies of the agreement. The road can stay open.",
        effects: { treasury: -470, infrastructure: 1 },
        trust: { gentry: 2, merchants: 3 },
      },
    ],
  },
  {
    id: "chester-bail",
    title: "A surety on the other side of the Dee",
    petitioner: "Elin ferch Madog, drover",
    summary:
      "A drover is required at the next county hearing. Her surety lives over the river. The bailiff says a man he cannot summon easily is no surety and has kept her working horse.",
    siteId: "chester",
    factionId: "commons",
    advisorId: "denys",
    category: "Justice",
    urgency: "Ordinary",
    choices: [
      {
        id: "local",
        label: "Let two market neighbours stand instead",
        description:
          "Release the horse when two local traders mark the roll. The drover must persuade the people to whom she owes freight.",
        effects: { legitimacy: 2, prosperity: 1 },
        trust: { merchants: 2, commons: 2 },
      },
      {
        id: "escort",
        label: "Buy safe passage to the next hearing",
        description:
          "Pay a messenger to serve the distant surety and return with his answer. Give the horse back while he travels.",
        effects: { treasury: -260, unrest: -3 },
        trust: { commons: 4, gentry: -1 },
      },
    ],
  },
  {
    id: "coventry-cup",
    title: "The cup at the fellowship feast",
    petitioner: "Philippa Field, warden’s daughter",
    summary:
      "A fellowship owns a silver cup. A former warden has left it to his daughter, saying he bought it and only lent it to the feast. The guild book records payment for its gilding but says nothing of its purchase.",
    siteId: "coventry",
    factionId: "crafts",
    advisorId: "morton",
    category: "Justice",
    urgency: "Ordinary",
    choices: [
      {
        id: "gift",
        label: "Seek a settlement with the daughter",
        description:
          "Let her keep a life interest and return the cup for each yearly feast. Its final ownership passes to the fellowship.",
        effects: { legitimacy: 2, stability: 1 },
        trust: { commons: 2, crafts: 2 },
      },
      {
        id: "price",
        label: "Value the cup and pay for the disputed share",
        description:
          "Help the fellowship buy a clear title from the daughter, compensating her at an independent value.",
        effects: { treasury: -390, unrest: -2 },
        trust: { crafts: 4, gentry: -1 },
      },
    ],
  },
  {
    id: "calais-oath",
    title: "An oath in an unfamiliar tongue",
    petitioner: "Jehan du Val, interpreter",
    summary:
      "A visitor has put his mark to an English account. He says the interpreter read him a receipt while the document records a promise to pay. The clerk calls his mark sufficient.",
    siteId: "calais",
    factionId: "merchants",
    advisorId: "howard",
    category: "Justice",
    urgency: "Ordinary",
    choices: [
      {
        id: "twotexts",
        label: "Give travellers two matching copies",
        description:
          "Require the clerk and interpreter to agree the terms in both languages before the mark is made.",
        effects: { relations: 3, prosperity: -1 },
        trust: { merchants: 3, gentry: -1 },
      },
      {
        id: "enquiry",
        label: "Hear this bargain before a mixed panel",
        description:
          "Pay a bilingual panel to take the parties’ accounts. Draw up a general rule only after it reports.",
        effects: { treasury: -470, legitimacy: 2, relations: 2 },
        trust: { commons: 2, merchants: 2 },
      },
    ],
  },
];
