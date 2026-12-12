// Fictional petitions for the England campaign. Monetary amounts and effects are simulation values.
export default [
  {
    id: "calais-pilots",
    title: "Two pilots for one crossing",
    petitioner: "Jehan du Val, interpreter",
    summary:
      "A French master took on an English pilot outside Calais. His own pilot claims the same fee. Each can name the sandbank he helped avoid, and the master will not pay twice.",
    siteId: "calais",
    factionId: "merchants",
    advisorId: "howard",
    category: "Ports & diplomacy",
    urgency: "High",
    choices: [
      {
        id: "split",
        label: "Divide this fee at the harbour mouth",
        description:
          "Give the outer passage to the ship’s pilot and the inner reach to the local man. Both parties must accept less for this voyage.",
        effects: { relations: 3, prosperity: 1 },
        trust: { merchants: 3, crafts: -2 },
      },
      {
        id: "chest",
        label: "Pay both from a pilots’ chest",
        description:
          "Create a harbour subscription to cover disputed first voyages. English merchants must meet most of the first collection.",
        effects: { treasury: -390, relations: 4 },
        trust: { crafts: 3, merchants: -2 },
      },
      {
        id: "port",
        label: "Reserve the inner passage to local pilots",
        description:
          "Allow local pilots their full fee whenever a vessel enters. Foreign masters can price the charge into their next voyage.",
        effects: { treasury: 310, prosperity: 1, relations: -3 },
        trust: { crafts: 4, merchants: -2 },
      },
    ],
  },
  {
    id: "calais-tongues",
    title: "The pilot who cannot call a depth",
    petitioner: "Jehan du Val, interpreter",
    summary:
      "The pilots ask to send an apprentice across with each crew. A visiting master refuses to have a learner on his deck unless someone can explain the calls clearly enough for both crews.",
    siteId: "calais",
    factionId: "crafts",
    advisorId: "daubeney",
    category: "Ports & diplomacy",
    urgency: "Ordinary",
    follow: "calais-pilots",
    responses: {
      split:
        "The pilots now divide the fee at the harbour mouth. During the handover one misunderstood sounding held a laden ship in the roadstead till the following tide.",
      chest:
        "The harbour subscription has brought French and English pilots to the same table. They propose spending its next portion on apprentices who can call a depth in both tongues.",
      port: "The inner passage belongs to the Calais pilots. A French crew waited a whole tide because its master could not understand the local pilot’s soundings.",
    },
    choices: [
      {
        id: "exchange",
        label: "Sponsor an exchange of apprentices",
        description:
          "Pay passage and board for two learners in each port. The result will take several weeks to show.",
        effects: { treasury: -160, relations: 2 },
        trust: { crafts: 3, merchants: 1 },
        work: {
          title: "Channel pilots’ exchange",
          budget: 790,
          weeks: 3,
          effects: { relations: 4, infrastructure: 3 },
        },
      },
      {
        id: "interpreter",
        label: "Require a sworn harbour interpreter",
        description:
          "Have masters hire a speaker when the crews cannot understand one another. The port gains reliability at a price.",
        effects: { treasury: 210, legitimacy: 1, relations: 1 },
        trust: { gentry: 2, merchants: -2 },
      },
    ],
  },
  {
    id: "bristol-wine",
    title: "Bordeaux wine by the broken tun",
    petitioner: "Alys Bonet, wine factor",
    summary:
      "A leaking tun was divided among four small casks before it reached the customs beam. The clerk has charged four entries. Alys lays the broken hoops of the original tun before the court.",
    siteId: "bristol",
    factionId: "merchants",
    advisorId: "bray",
    category: "Ports & diplomacy",
    urgency: "Ordinary",
    choices: [
      {
        id: "gauge",
        label: "Assess the wine by remaining volume",
        description:
          "Remit the extra entries after the gauger takes a fresh measure. The clerk must record the loss as well as the arrival.",
        effects: { treasury: -260, relations: 3 },
        trust: { merchants: 4, gentry: -1 },
      },
      {
        id: "bond",
        label: "Take a bond for the disputed entries",
        description:
          "Release the wine at once and let the next Bordeaux cargo bring a witnessed account of the original tun.",
        effects: { prosperity: 3, relations: 1 },
        trust: { merchants: 3, commons: -1 },
      },
    ],
  },
  {
    id: "bristol-winebook",
    title: "A blank line in the wine account",
    petitioner: "Alys Bonet, wine factor",
    summary:
      "The Exchequer wants a clean figure for a cargo whose owner remembers it by hoops and the clerk by casks. Bristol asks for a form it can send to overseas suppliers.",
    siteId: "bristol",
    factionId: "gentry",
    advisorId: "bray",
    category: "Ports & diplomacy",
    urgency: "Ordinary",
    follow: "bristol-wine",
    responses: {
      gauge:
        "The gauger’s measure settled the small casks, but the Exchequer sees missing entry fees on the yearly roll. The Bristol clerk wants a column for loss in passage.",
      bond: "The wine moved under bond. The new cargo brings its supplier’s account in French, and the Bristol clerk wants to know which figures will discharge the bond.",
    },
    choices: [
      {
        id: "form",
        label: "Exchange a standard entry with Bordeaux",
        description:
          "Send a translated sample with the next ship and accept it after local witnessing. The English clerk gives up discretion.",
        effects: { treasury: -360, relations: 4 },
        trust: { merchants: 4, gentry: -2 },
      },
      {
        id: "seal",
        label: "Require a Bristol officer’s final seal",
        description:
          "Treat the foreign entry as evidence and let a local gauger certify the final figure for a published fee.",
        effects: { treasury: 320, legitimacy: 2, relations: -1 },
        trust: { gentry: 4, merchants: -2 },
      },
    ],
  },
  {
    id: "hull-foreigncloth",
    title: "A merchant without his company seal",
    petitioner: "Mathijs Vos, cloth merchant",
    summary:
      "A Low Countries merchant arrives with sound cloth and a letter bearing a seal the Hull clerk has not seen. Leaving the cloth on the quay through rain will settle nothing.",
    siteId: "hull",
    factionId: "merchants",
    advisorId: "howard",
    category: "Ports & diplomacy",
    urgency: "Ordinary",
    choices: [
      {
        id: "house",
        label: "Place the cloth in a bonded house",
        description:
          "Pay the first store charge while a copy of the seal is sent for comparison. Sales must wait for the answer.",
        effects: { treasury: -330, legitimacy: 2 },
        trust: { gentry: 2, merchants: 1 },
      },
      {
        id: "localbond",
        label: "Accept two Hull guarantors",
        description:
          "Let local factors stand for the duty and release the cloth for sale. The larger houses will decide who gets such credit.",
        effects: { prosperity: 4, unrest: 1 },
        trust: { merchants: 4, commons: -2 },
      },
      {
        id: "sample",
        label: "Release an agreed part of the cargo",
        description:
          "Keep sufficient bales to cover the full duty and allow the rest to sell. The visitor bears any loss on those held back.",
        effects: { treasury: 180, prosperity: 2, legitimacy: -1 },
        trust: { gentry: 3, merchants: -1 },
      },
    ],
  },
  {
    id: "kent-fishboat",
    title: "A French net in an English boat",
    petitioner: "Piers Roper, fisherman of Sandwich",
    summary:
      "Fishermen bought a second-hand net across the Channel. The customs collector called it imported merchandise. The fishermen call it the tool that will earn the duty on tomorrow’s catch.",
    siteId: "kent",
    factionId: "commons",
    advisorId: "howard",
    category: "Ports & diplomacy",
    urgency: "Ordinary",
    choices: [
      {
        id: "tool",
        label: "Class one working net as ship’s gear",
        description:
          "Release the used net and enter its dimensions. Nets offered for resale will still attract duty.",
        effects: { treasury: -170, prosperity: 3, relations: 1 },
        trust: { commons: 4, merchants: -1 },
      },
      {
        id: "duty",
        label: "Allow payment in landed fish",
        description:
          "Keep the assessment but take fish on the return voyage. The Crown bears the risk of a poor catch.",
        effects: { treasury: 210, stability: 1 },
        trust: { gentry: 3, commons: -1 },
      },
    ],
  },
  {
    id: "tyne-baltic",
    title: "The winter freight letter",
    petitioner: "Hermann Voss, timber factor",
    summary:
      "A merchant’s ship has wintered across the North Sea. A contract on the Tyne names a delivery day but says nothing about a harbour closed by ice. Hermann has rent to pay on an empty timber yard. His customers need boards now.",
    siteId: "newcastle",
    factionId: "merchants",
    advisorId: "stanley",
    category: "Ports & diplomacy",
    urgency: "Ordinary",
    season: "winter",
    choices: [
      {
        id: "extend",
        label: "Allow one sailing’s grace",
        description:
          "Suspend the late-delivery penalty until the first ship comes back. Buyers must cover their own shortage.",
        effects: { prosperity: 2, unrest: 2 },
        trust: { merchants: 4, crafts: -3 },
      },
      {
        id: "cover",
        label: "Buy local substitutes for the urgent jobs",
        description:
          "Advance timber money to the yards against delivery of the original cargo when the ice clears.",
        effects: { treasury: -690, infrastructure: 2 },
        trust: { crafts: 4, merchants: 1 },
      },
    ],
  },
  {
    id: "weymouth-ballast",
    title: "Ballast beside the landing steps",
    petitioner: "Roger Davy, Weymouth quarryman",
    summary:
      "Ships from Normandy leave stone beside the landing steps when they take wool aboard. A mason offers to remove the stone free if he may charge the town for every cart using the ground he clears.",
    siteId: "wessex",
    factionId: "gentry",
    advisorId: "daubeney",
    category: "Ports & diplomacy",
    urgency: "Ordinary",
    choices: [
      {
        id: "stone",
        label: "Offer the mason the stone alone",
        description:
          "Let him sell what he carts away. Keep the landing free and give the next mason a turn if this one declines.",
        effects: { prosperity: 2, infrastructure: 1 },
        trust: { merchants: 3, crafts: -2 },
      },
      {
        id: "works",
        label: "Purchase ballast for paving",
        description:
          "Pay carts to move sound stone straight to the port road. Visiting masters can land ballast at a marked place.",
        effects: { treasury: -190, relations: 1 },
        trust: { crafts: 3, commons: 1 },
        work: {
          title: "Paving from harbour ballast",
          budget: 790,
          weeks: 3,
          effects: { infrastructure: 5, prosperity: 2 },
        },
      },
    ],
  },
  {
    id: "truro-crew",
    title: "A crew put ashore without wages",
    petitioner: "Guillemin Le Guen, Breton sailor",
    summary:
      "A Breton vessel’s owner and master disagree over the final wage payment. Four sailors remain in Cornwall on the parish purse while each sends letters across the water.",
    siteId: "cornwall",
    factionId: "commons",
    advisorId: "howard",
    category: "Ports & diplomacy",
    urgency: "Ordinary",
    choices: [
      {
        id: "home",
        label: "Pay passage home against their wage claims",
        description:
          "Let the men return to their families and present their sealed claims to the owner. Recovery of the fare may take months.",
        effects: { treasury: -390, relations: 4 },
        trust: { commons: 4, church: 1 },
      },
      {
        id: "freight",
        label: "Hold back the last freight payment",
        description:
          "Give the owner time to answer but reserve the freight for wages. The merchant who hired the ship loses the use of his money.",
        effects: { legitimacy: 2, relations: -1 },
        trust: { commons: 3, merchants: -3 },
      },
    ],
  },
  {
    id: "calais-books",
    title: "A chest of books and a chest of wares",
    petitioner: "Raoul Lefèvre, bookseller",
    summary:
      "A scholar travelling home packs his books with a stationer’s stock. The customs man has treated both chests as merchandise. The scholar will miss his passage if each leaf must be examined.",
    siteId: "calais",
    factionId: "church",
    advisorId: "howard",
    category: "Ports & diplomacy",
    urgency: "Ordinary",
    choices: [
      {
        id: "list",
        label: "Accept a witnessed list of personal books",
        description:
          "Exempt named books that travel with their reader. Any unlisted volumes stay with the stationer’s wares.",
        effects: { legitimacy: 2, relations: 2 },
        trust: { church: 4, merchants: -1 },
      },
      {
        id: "sum",
        label: "Take a composition for the mixed chest",
        description:
          "Charge one modest sum and spare both men the search. The next scholar may have to pay for a dealer’s convenience.",
        effects: { treasury: 260, prosperity: 2 },
        trust: { merchants: 3, church: -2 },
      },
      {
        id: "university",
        label: "Send the scholar with a named surety",
        description:
          "Accept the university’s officer as surety and let both chests pass together. The Crown must claim overseas if the owner fails to appear.",
        effects: { relations: 3, legitimacy: -1 },
        trust: { church: 4, gentry: -2 },
      },
    ],
  },
  {
    id: "london-sureties",
    title: "Letters for a merchant’s father",
    petitioner: "Laurence Kyme, London factor",
    summary:
      "Laurence has stood surety for his father in Rouen. The French clerk accepts the debt but doubts the son’s authority to settle it. A wine factor can carry a letter on her next crossing.",
    siteId: "london",
    factionId: "merchants",
    advisorId: "howard",
    category: "Ports & diplomacy",
    urgency: "Ordinary",
    choices: [
      {
        id: "both",
        label: "Seek matching acknowledgements",
        description:
          "Offer to pay the copying costs in both towns and recognise each clerk’s seal for this family settlement.",
        effects: { treasury: -340, relations: 4 },
        trust: { merchants: 4, gentry: -1 },
      },
      {
        id: "home",
        label: "Protect only the English surety",
        description:
          "Take the son’s statement on the London roll and leave enforcement abroad to his family. The Crown assumes no foreign expense.",
        effects: { legitimacy: 2, relations: -2 },
        trust: { gentry: 3, merchants: -2 },
      },
    ],
  },
  {
    id: "kent-anchorage",
    title: "A refuge in bad weather",
    petitioner: "Robert Sayer, harbour farmer",
    summary:
      "A storm-bound ship has run in from the Channel without trading. The harbour farmer asks his ordinary fee. The master says ships will risk the open water before they will pay for shelter and departure.",
    siteId: "kent",
    factionId: "gentry",
    advisorId: "daubeney",
    category: "Ports & diplomacy",
    urgency: "High",
    choices: [
      {
        id: "shelter",
        label: "Waive dues for a witnessed refuge",
        description:
          "Let the harbour officers certify forced entries, with ordinary dues payable if anything is sold ashore.",
        effects: { treasury: -240, relations: 3, legitimacy: 1 },
        trust: { merchants: 4, gentry: -3 },
      },
      {
        id: "night",
        label: "Set a small nightly shelter fee",
        description:
          "Publish a rate below the trading due and use it to maintain the moorings. Long storms will still weigh on a crew.",
        effects: { treasury: 280, infrastructure: 1 },
        trust: { gentry: 3, commons: -1 },
      },
    ],
  },
];
