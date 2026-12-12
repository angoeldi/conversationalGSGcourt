// Fictional petitions for the England campaign. Monetary amounts and effects are simulation values.
export default [
  {
    id: "coventry-loom",
    title: "The widow’s second loom",
    petitioner: "Alice Bate, pieceworker",
    summary:
      "Alice kept her husband’s loom working through his illness. She now has enough orders for two looms. The masters will recognise her right to finish his work but dispute her right to take more.",
    siteId: "coventry",
    factionId: "crafts",
    advisorId: "morton",
    category: "Crafts",
    urgency: "Ordinary",
    choices: [
      {
        id: "term",
        label: "Give her a year and a day",
        description:
          "Recognise Alice as keeper of the shop for a fixed term. The guild examines her claim when the term ends.",
        effects: { legitimacy: 2, prosperity: 2 },
        trust: { commons: 3, crafts: -1 },
      },
      {
        id: "proof",
        label: "Let her present a masterwork",
        description:
          "Ask the wardens to judge one piece under their ordinary rules and enter their reasons in the borough book.",
        effects: { prosperity: 1, unrest: 1 },
        trust: { crafts: 4, commons: -2 },
      },
      {
        id: "surety",
        label: "Underwrite her next order",
        description:
          "Provide surety so the buyer can commission Alice outside the disputed workshop. The old rule will survive her success.",
        effects: { treasury: -390, prosperity: 3 },
        trust: { merchants: 2, commons: 3 },
      },
    ],
  },
  {
    id: "coventry-learner",
    title: "Matilda’s year at the loom",
    petitioner: "Matilda Crane, apprentice",
    summary:
      "A girl who has worked a year at Alice Bate’s loom owns no indenture. Her aunt wants the year counted towards a trade. A master offers her a fresh beginning, at a fresh fee.",
    siteId: "coventry",
    factionId: "commons",
    advisorId: "denys",
    category: "Crafts",
    urgency: "Ordinary",
    follow: "coventry-loom",
    responses: {
      term: "Alice may keep the shop for a year and a day. Matilda has already worked at her loom for a year, but the masters say a temporary licence cannot cover an apprentice’s indenture.",
      proof:
        "While the wardens judge Alice’s masterwork, Matilda’s service goes unrecorded. The girl asks whose word is needed to enter the year already worked.",
      surety:
        "The order guaranteed by the Crown has kept Matilda at Alice’s loom. She sends a sample of her own weaving in place of the indenture she never received.",
    },
    choices: [
      {
        id: "count",
        label: "Recognise the year on witnesses’ oaths",
        description:
          "Let the aunt and two buyers attest the work. The guild loses control of its entry records.",
        effects: { legitimacy: 2, unrest: -2 },
        trust: { commons: 4, crafts: -2 },
      },
      {
        id: "fee",
        label: "Buy a place with a registered master",
        description:
          "Pay a reduced entry fee and require the new indenture to name the skills Matilda already has.",
        effects: { treasury: -340, prosperity: 3 },
        trust: { crafts: 3, commons: 2 },
      },
    ],
  },
  {
    id: "tyne-keel",
    title: "Who repairs the laden keel?",
    petitioner: "Gilbert Fenwick, Newcastle lighterman",
    summary:
      "A boat carrying coal to ships in deeper water needs new bottom boards. The merchant hired a carrying service and calls the repair the crew’s affair. The crew says his heavy loads opened the seams.",
    siteId: "newcastle",
    factionId: "crafts",
    advisorId: "daubeney",
    category: "Crafts",
    urgency: "Ordinary",
    choices: [
      {
        id: "shares",
        label: "Split repairs by freight carried",
        description:
          "Enter the cargo shares before the next voyage. Heavy loads help pay for the boards they wear.",
        effects: { infrastructure: 2, prosperity: -1 },
        trust: { crafts: 4, merchants: -3 },
      },
      {
        id: "timber",
        label: "Advance timber from Crown stores",
        description:
          "Keep the crew earning while the boat is repaired. Take repayment out of future freight.",
        effects: { treasury: -290 },
        trust: { crafts: 3, merchants: 2 },
        work: {
          title: "Timber for the Tyne keel",
          budget: 690,
          weeks: 2,
          effects: { infrastructure: 4, treasury: 410 },
        },
      },
    ],
  },
  {
    id: "tyne-boy",
    title: "An idle hand on the quay",
    petitioner: "Gilbert Fenwick, Newcastle lighterman",
    summary:
      "A young lighterman cannot lift a laden basket since the last tide. His companions offer him their tally work, but the owner hired them by the basket and sees no reason to pay him.",
    siteId: "newcastle",
    factionId: "commons",
    advisorId: "denys",
    category: "Crafts",
    urgency: "Ordinary",
    follow: "tyne-keel",
    responses: {
      shares:
        "The new freight shares need counting. Gilbert’s injured companion can keep the tally, if the merchant will admit a tallyman as a paid member of the crew.",
      timber:
        "The Crown’s repair account needs a careful clerk. Gilbert asks to employ his injured companion to record timber and freight while his hand recovers.",
    },
    choices: [
      {
        id: "clerk",
        label: "Recognise a tallyman’s smaller share",
        description:
          "Set a share for keeping the book. Each other hand takes a little less while the post lasts.",
        effects: { unrest: -3, prosperity: 1 },
        trust: { commons: 4, merchants: -2 },
      },
      {
        id: "allow",
        label: "Pay a short recovery allowance",
        description:
          "Keep the existing bargain and provide six weeks of bread money. There is no permanent post for the unfit.",
        effects: { treasury: -290, stability: 2 },
        trust: { commons: 2, merchants: 2 },
      },
    ],
  },
  {
    id: "oxford-type",
    title: "A page repeated in the primer",
    petitioner: "Geoffrey Hook, stationer",
    summary:
      "A batch of imported school primers has the same page twice and a passage missing. The printed sheets are already folded. A penman can supply the missing passage, if someone pays for his time.",
    siteId: "oxford",
    factionId: "crafts",
    advisorId: "morton",
    category: "Crafts",
    urgency: "Ordinary",
    choices: [
      {
        id: "slip",
        label: "Insert a written slip",
        description:
          "Buy correction slips for the present batch. Children can start reading while the stationer repairs his next impression.",
        effects: { treasury: -350, prosperity: 2 },
        trust: { church: 2, crafts: 3 },
      },
      {
        id: "return",
        label: "Allow buyers to return flawed copies",
        description:
          "Make the stationer replace each incomplete primer on demand. Poor scholars must wait for the next batch.",
        effects: { legitimacy: 2, unrest: 1 },
        trust: { merchants: -3, church: 3 },
      },
      {
        id: "errata",
        label: "Read the missing passage at the school",
        description:
          "Have a clerk dictate the correction and reduce the price of flawed copies. The poorest pupils must find ink and paper themselves.",
        effects: { prosperity: 1, unrest: 1 },
        trust: { merchants: 2, commons: -2 },
      },
    ],
  },
  {
    id: "york-glass",
    title: "The blue glass in the chest",
    petitioner: "Margaret Fenton, aisle warden",
    summary:
      "A parish has enough good glass for one window. The glazier wants to put it all into the saints above the altar. The people under the broken aisle window attend service in their cloaks.",
    siteId: "york",
    factionId: "church",
    advisorId: "stanley",
    category: "Crafts",
    urgency: "Ordinary",
    choices: [
      {
        id: "aisle",
        label: "Glaze the aisle first",
        description:
          "Keep the congregation dry and return the coloured pieces to the chest. The patron’s promised picture must wait.",
        effects: { unrest: -4, legitimacy: -1 },
        trust: { commons: 4, gentry: -3 },
      },
      {
        id: "gift",
        label: "Ask the patron to match the glass",
        description:
          "Offer Crown money for plain panes if the patron finishes the picture at his own cost.",
        effects: { treasury: -440, infrastructure: 3 },
        trust: { gentry: 3, church: 3 },
      },
      {
        id: "cover",
        label: "Fit oiled cloth while the parish collects",
        description:
          "Cover the aisle cheaply and leave the glass uncut until both windows can be finished. The temporary cover will need renewing.",
        effects: { treasury: -140, unrest: -1 },
        trust: { church: 2, commons: 1 },
      },
    ],
  },
  {
    id: "norwich-shear",
    title: "A shearer’s missing blades",
    petitioner: "Edmund Cole, shearer",
    summary:
      "A shearer hired his blades to a neighbour and now sees a fine pair like them in a pawnbroker’s window. The pledge bought bread. No one wrote down who owned the tools.",
    siteId: "norwich",
    factionId: "crafts",
    advisorId: "stanley",
    category: "Crafts",
    urgency: "Ordinary",
    choices: [
      {
        id: "redeem",
        label: "Redeem the tools against future earnings",
        description:
          "Pay off the pledge and have both workmen repay by instalments. The brokers keep the benefit of their bargain.",
        effects: { treasury: -410, prosperity: 3 },
        trust: { commons: 3, merchants: 2 },
      },
      {
        id: "marks",
        label: "Hear the workmen on the makers’ marks",
        description:
          "Return the blades if the maker identifies them. The lender must pursue the borrower for the money.",
        effects: { legitimacy: 2, unrest: 1 },
        trust: { crafts: 4, merchants: -3 },
      },
    ],
  },
  {
    id: "exeter-hide",
    title: "The hides before the searcher",
    petitioner: "Mary Legge, Exeter cordwainer",
    summary:
      "The tanners want hides collected in one yard for inspection. Mary points out that all the small shoemakers then have to buy from a single keeper.",
    siteId: "exeter",
    factionId: "crafts",
    advisorId: "denys",
    category: "Crafts",
    urgency: "Ordinary",
    choices: [
      {
        id: "yard",
        label: "License the yard at a published fee",
        description:
          "Let the searcher examine everything in one place and post the keeper’s charge at the gate.",
        effects: { treasury: 290, prosperity: 2 },
        trust: { merchants: 3, crafts: -2 },
      },
      {
        id: "round",
        label: "Send the searcher in turn to each yard",
        description:
          "Pay the examiner’s travel. Each craftsman can bargain at his own bench, though defects take longer to report.",
        effects: { treasury: -510, legitimacy: 2 },
        trust: { crafts: 4, commons: 1 },
      },
    ],
  },
  {
    id: "london-chisels",
    title: "What the mason brought with him",
    petitioner: "Marion Pratt, mason’s widow",
    summary:
      "Marion’s husband died while fitting a doorway. The householder claims two fine chisels found in the unfinished work as security for the delay. Marion needs to sell them to settle his last wages.",
    siteId: "london",
    factionId: "crafts",
    advisorId: "daubeney",
    category: "Crafts",
    urgency: "Ordinary",
    choices: [
      {
        id: "release",
        label: "Release the tools on an inventory",
        description:
          "Require the householder to make his building claim separately. Marion may settle the wages immediately.",
        effects: { legitimacy: 3, prosperity: -1 },
        trust: { crafts: 4, gentry: -3 },
      },
      {
        id: "finish",
        label: "Find a mason to finish the doorway",
        description:
          "Pay a second craftsman to finish the work and release the chisels when the householder accepts it.",
        effects: { treasury: -480, infrastructure: 2 },
        trust: { gentry: 3, crafts: 2 },
      },
      {
        id: "deposit",
        label: "Take the tools into the guildhall",
        description:
          "Let the guild examine the unfinished doorway and value the wage claim. The householder loses his security and the family waits for a hearing.",
        effects: { legitimacy: 2, prosperity: -1 },
        trust: { crafts: 3, commons: -2 },
      },
    ],
  },
  {
    id: "salisbury-cord",
    title: "The rope measured under strain",
    petitioner: "Stephen Hore, ropemaker",
    summary:
      "The new bell rope stretches a yard under its first load. The rope maker insists the buyer took delivery under the town measure. The carrier has brought both ends and the thumbworn yardstick.",
    siteId: "salisbury",
    factionId: "merchants",
    advisorId: "bray",
    category: "Crafts",
    urgency: "Ordinary",
    choices: [
      {
        id: "measure",
        label: "Measure unloaded at delivery",
        description:
          "Settle future bargains on the maker’s bench. Heavy users must order a little more than the bare length.",
        effects: { prosperity: 2, legitimacy: 1 },
        trust: { crafts: 3, merchants: -2 },
      },
      {
        id: "hold",
        label: "Retain a final share until trial",
        description:
          "Permit the buyer to hold back a small payment until the rope has served its first week.",
        effects: { legitimacy: 2, prosperity: -1 },
        trust: { merchants: 4, crafts: -3 },
      },
    ],
  },
  {
    id: "kent-tile",
    title: "Red tiles for the guest house",
    petitioner: "Brother Giles, Canterbury guestmaster",
    summary:
      "The tiler fired a whole kiln for the guest house. A builder offers double for the sound tiles and suggests the brothers can manage with the warped ones on their low roof.",
    siteId: "kent",
    factionId: "church",
    advisorId: "daubeney",
    category: "Crafts",
    urgency: "Ordinary",
    choices: [
      {
        id: "promise",
        label: "Enforce the brothers’ earlier bargain",
        description:
          "Keep the agreed price and let the builder bid for the next kiln. Other buyers must wait.",
        effects: { legitimacy: 3, prosperity: -1 },
        trust: { church: 4, merchants: -2 },
      },
      {
        id: "kiln",
        label: "Pay part of a second firing",
        description:
          "Give the brothers first pick from a new kiln and an allowance for sheltering guests until it is ready.",
        effects: { treasury: -380, prosperity: 2 },
        trust: { crafts: 4, church: -1 },
      },
    ],
  },
  {
    id: "cam-paper",
    title: "The bookbinder’s press",
    petitioner: "William Attwell, bookbinder",
    summary:
      "A stationer advanced money for bound books and took the binder’s press as security. With the press in the stationer’s loft, the binder cannot finish the volumes that would redeem it.",
    siteId: "cambridge",
    factionId: "crafts",
    advisorId: "morton",
    category: "Crafts",
    urgency: "Ordinary",
    choices: [
      {
        id: "joint",
        label: "Put the press in a shared workshop",
        description:
          "Let the binder use the press under a warden’s eye and accept finished books in part payment.",
        effects: { prosperity: 3, unrest: -1 },
        trust: { crafts: 4, merchants: -2 },
      },
      {
        id: "settle",
        label: "Buy the pledge for the university’s orders",
        description:
          "Pay the stationer and take repayment in bound volumes for college accounts. The Crown assumes the risk of spoilage.",
        effects: { treasury: -640, legitimacy: 2 },
        trust: { merchants: 3, church: 2 },
      },
    ],
  },
];
