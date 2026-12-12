// Fictional petitions for the England campaign. Monetary amounts and effects are simulation values.
export default [
  {
    id: "fen-bank",
    title: "A gap in the Witham bank",
    petitioner: "Agnes Haye, reed seller",
    summary:
      "Agnes lays a wet sheaf on the council table. A breach has drowned her neighbours’ strips, yet closing it will leave the boatmen without the shortcut on which they have begun to earn their bread.",
    siteId: "lincoln",
    factionId: "commons",
    advisorId: "denys",
    category: "Water & commons",
    urgency: "High",
    choices: [
      {
        id: "close",
        label: "Restore the old bank",
        description:
          "Buy timber for the villagers and give them back their hay ground. The boats must take the longer channel.",
        effects: { unrest: -3 },
        trust: { commons: 4, merchants: -3 },
        work: {
          title: "Bank of the lower Witham",
          budget: 980,
          weeks: 3,
          effects: { infrastructure: 5, prosperity: 3 },
        },
      },
      {
        id: "passage",
        label: "Lease a boat passage",
        description:
          "Keep an opening for the barges. Pledge part of the toll to those whose meadow lies under water.",
        effects: { treasury: 440, prosperity: 2, unrest: 3 },
        trust: { merchants: 4, commons: -3 },
      },
      {
        id: "exchange",
        label: "Offer other meadow",
        description:
          "Exchange Crown grazing for the flooded strips if every affected household agrees. An estate steward loses good pasture.",
        effects: { treasury: -530, legitimacy: 2 },
        trust: { commons: 4, gentry: -3 },
      },
    ],
  },
  {
    id: "fen-ring",
    title: "Who owes the bank watch?",
    petitioner: "Walter Kelke, reeve of three manors",
    summary:
      "An undated list assigns nights on the water bank to seven households now reduced to four. One man has been summoned on behalf of his grandfather, dead these twenty years.",
    siteId: "lincoln",
    factionId: "gentry",
    advisorId: "morton",
    category: "Water & commons",
    urgency: "Ordinary",
    follow: "fen-bank",
    responses: {
      close:
        "The repaired line needs a watch. The four surviving tenants object to keeping seven shares of a bank that also protects their landlord’s pasture.",
      passage:
        "Tolls have come in from the passage, but watchmen get their summons by the old house list. The boat lessee does not appear on it.",
      exchange:
        "The households that took new meadow are still being called to the old bank. The steward asks which duties travelled with the exchange.",
    },
    choices: [
      {
        id: "surface",
        label: "Assess those whose land benefits",
        description:
          "Charge owners by the ground the bank shelters. The reeve must survey their holdings before he can summon them.",
        effects: { legitimacy: 2, unrest: -3 },
        trust: { commons: 4, gentry: -4 },
      },
      {
        id: "rent",
        label: "Buy service from the bank rents",
        description:
          "Put paid watchers in place for two months and collect names of volunteers for the next court.",
        effects: { treasury: -480, stability: 2 },
        trust: { commons: 3, gentry: 2 },
      },
    ],
  },
  {
    id: "dee-pool",
    title: "A pool of stranded boats",
    petitioner: "Cecily Hesketh, Chester boat owner",
    summary:
      "Low water has left three boats in a shallow pool. The surest landing runs across a private meadow and its owner demands payment for every sack dragged through the grass.",
    siteId: "chester",
    factionId: "merchants",
    advisorId: "stanley",
    category: "Water & commons",
    urgency: "High",
    choices: [
      {
        id: "rent",
        label: "Take the meadow landing for hire",
        description:
          "Rent one marked strip and pay for crushed hay. Other traffic must keep to the public bank.",
        effects: { treasury: -420, prosperity: 4 },
        trust: { merchants: 3, gentry: 2 },
      },
      {
        id: "lighter",
        label: "Split the cargoes at high water",
        description:
          "License the small local boats to bring loads ashore. Larger owners lose the last part of their carrying fee.",
        effects: { treasury: 180, prosperity: 2 },
        trust: { commons: 3, merchants: -2 },
      },
    ],
  },
  {
    id: "dee-lamp",
    title: "The landing after sunset",
    petitioner: "Cecily Hesketh, Chester boat owner",
    summary:
      "The last cart of the day missed the quay and lost a wheel in mud. Boat owners offer oil for a light if someone will answer for its keeping.",
    siteId: "chester",
    factionId: "commons",
    advisorId: "daubeney",
    category: "Water & commons",
    urgency: "Ordinary",
    follow: "dee-pool",
    responses: {
      rent: "The rented strip is easy to find by daylight. At night the last cart missed its turn onto the landing and spoiled the meadow the Crown had promised to protect.",
      lighter:
        "Small boats now reach the cart track at several hours of the tide. The last carrier followed the wrong light and lost a wheel in the mud.",
    },
    choices: [
      {
        id: "keep",
        label: "Pay a resident keeper",
        description:
          "Provide a small chamber at the landing and hire the widow who already tends the ferry fire.",
        effects: { treasury: -370, stability: 1, infrastructure: 3 },
        trust: { commons: 4 },
      },
      {
        id: "turn",
        label: "Give each carrier a night",
        description:
          "Issue lamp oil against a signed rota. The boatmen keep their own books and surrender a night’s labour.",
        effects: { infrastructure: 2, unrest: 1 },
        trust: { merchants: 2, commons: -2 },
      },
    ],
  },
  {
    id: "bristol-conduit",
    title: "The last pitcher at the conduit",
    petitioner: "Margaret Pyke, Bristol brewer",
    summary:
      "A brewer fills her tuns before dawn. By breakfast the water at the conduit is down to a trickle, and a neighbour says her own daughter has missed two mornings at service waiting with a pitcher.",
    siteId: "bristol",
    factionId: "crafts",
    advisorId: "denys",
    category: "Water & commons",
    urgency: "Ordinary",
    choices: [
      {
        id: "hours",
        label: "Give households the morning draw",
        description:
          "Set apart two early hours for hand-carried vessels. Brewers may then take their turn with carts.",
        effects: { unrest: -3, prosperity: -1 },
        trust: { commons: 5, crafts: -3 },
      },
      {
        id: "pipe",
        label: "Lay another lead branch",
        description:
          "Ask the brewers to subscribe to a second draw and meet the shortfall from the Crown purse.",
        effects: { legitimacy: 1 },
        trust: { crafts: 4, commons: 2 },
        work: {
          title: "Second draw at Bristol",
          budget: 1060,
          weeks: 4,
          effects: { infrastructure: 5, prosperity: 2 },
        },
      },
      {
        id: "cistern",
        label: "Rent space for a brewer’s cistern",
        description:
          "Let brewers fill a covered cistern during slack hours. They pay rent to the conduit wardens and bear any loss from leaks.",
        effects: { treasury: 230, infrastructure: 1, unrest: 1 },
        trust: { church: 2, crafts: -2 },
      },
    ],
  },
  {
    id: "wylye-sheepwash",
    title: "The sheepwash above the town",
    petitioner: "Joan atte Brook, cloth washer",
    summary:
      "When the flocks come to wash, the downstream laundresses cannot finish work they have already taken in. Both parties produce witnesses who remember their mothers using the same water.",
    siteId: "salisbury",
    factionId: "gentry",
    advisorId: "morton",
    category: "Water & commons",
    urgency: "Ordinary",
    season: "spring",
    choices: [
      {
        id: "days",
        label: "Divide the washing days",
        description:
          "Give alternate days to the flocks and to the linen workers. A missed day must wait until the next turn.",
        effects: { unrest: -3, prosperity: -1 },
        trust: { commons: 3, gentry: -2 },
      },
      {
        id: "pool",
        label: "Pay for a separate pool",
        description:
          "Dig a side pool on leased meadow so the town can keep the running stream. The meadow owner gives up a summer cut.",
        effects: { treasury: -120 },
        trust: { commons: 3, gentry: -2 },
        work: {
          title: "Wash pool on the Wylye",
          budget: 760,
          weeks: 2,
          effects: { infrastructure: 4, prosperity: 3 },
        },
      },
    ],
  },
  {
    id: "cam-eel",
    title: "A basket of silver eels",
    petitioner: "Adam Dene, hospital rent collector",
    summary:
      "The hospital receives eels as rent. A miller has moved the grate above its trap and now presents a basket of his own catch, claiming that his gift discharges the old obligation.",
    siteId: "cambridge",
    factionId: "church",
    advisorId: "morton",
    category: "Water & commons",
    urgency: "Ordinary",
    choices: [
      {
        id: "rent",
        label: "Fix the rent in coin",
        description:
          "Value a basket at the last fair and commute the obligation. The hospital takes the risk of dear fish.",
        effects: { legitimacy: 2, unrest: 1 },
        trust: { gentry: 3, church: -2 },
      },
      {
        id: "witness",
        label: "Require a witnessed opening",
        description:
          "Keep the rent in fish and set two neighbours to witness the grate being opened on agreed nights.",
        effects: { stability: 1, prosperity: -1 },
        trust: { church: 4, gentry: -2 },
      },
    ],
  },
  {
    id: "hull-marsh",
    title: "Reeds for the Hull roofs",
    petitioner: "Alice Fenner, reed cutter",
    summary:
      "Boatloads of cut reed stand beside the common. A merchant has bought the whole stack for export, including bundles which six cottages had marked for their own roofs.",
    siteId: "hull",
    factionId: "commons",
    advisorId: "denys",
    category: "Water & commons",
    urgency: "Ordinary",
    season: "autumn",
    choices: [
      {
        id: "marks",
        label: "Honour the household marks",
        description:
          "Let each cottage carry away its marked bundles at the old price. Merchants can export what remains.",
        effects: { unrest: -4, prosperity: -1 },
        trust: { commons: 4, merchants: -4 },
      },
      {
        id: "buyback",
        label: "Buy the cottages a winter stack",
        description:
          "Let the bargain stand and purchase a second stack upriver. A wet passage could delay delivery.",
        effects: { treasury: -520, stability: 2 },
        trust: { commons: 2, merchants: 3 },
      },
      {
        id: "cart",
        label: "Make the merchant bring back roofing straw",
        description:
          "Pass the reed boats on condition that their return cargo supplies thatch at a fixed price. Delay and wet weather now fall on the cottages.",
        effects: { prosperity: 2, legitimacy: 1, unrest: 1 },
        trust: { merchants: -2, commons: 2 },
      },
    ],
  },
  {
    id: "exe-ditch",
    title: "Two parishes and one blocked ditch",
    petitioner: "Edith Coffin, parish collector",
    summary:
      "The obstruction lies eighteen paces inside one parish. All the water backs up in the other. Both parishes have brought shovels and neither will be the first to put one into the ground.",
    siteId: "exeter",
    factionId: "commons",
    advisorId: "daubeney",
    category: "Water & commons",
    urgency: "High",
    choices: [
      {
        id: "share",
        label: "Divide labour by benefit",
        description:
          "Let the flooded parish cut and the upstream parish cart the spoil. Each sends a warden to count the days.",
        effects: { infrastructure: 2, unrest: -2 },
        trust: { commons: 3, church: 2 },
      },
      {
        id: "contract",
        label: "Commission the whole clearance",
        description:
          "Hire a single contractor and retain part of his fee until the next heavy rain shows the result.",
        effects: { treasury: -150 },
        trust: { crafts: 4, church: -1 },
        work: {
          title: "Clearance above the Exe",
          budget: 640,
          weeks: 2,
          effects: { infrastructure: 5, unrest: -3 },
        },
      },
    ],
  },
  {
    id: "durham-well",
    title: "The key to the cloister well",
    petitioner: "Brother Alan, guestmaster",
    summary:
      "A yard wall has enclosed the shortest way to a well. Its keeper opens the door after prayers, by which time the women carrying breakfast water have been waiting an hour.",
    siteId: "newcastle",
    factionId: "church",
    advisorId: "morton",
    category: "Water & commons",
    urgency: "Ordinary",
    choices: [
      {
        id: "gate",
        label: "Make a gate onto the lane",
        description:
          "Pay for an outward-facing draw door. The house keeps the well and the lane keeps its early access.",
        effects: { treasury: -390, infrastructure: 3 },
        trust: { church: 2, commons: 4 },
      },
      {
        id: "hours",
        label: "Write an earlier opening into the lease",
        description:
          "Make the keeper admit water carriers at first light. His house must find someone to hold the key.",
        effects: { unrest: -2, stability: 1 },
        trust: { commons: 3, church: -3 },
      },
    ],
  },
  {
    id: "truro-mud",
    title: "The tin stream and the cattle trough",
    petitioner: "Martin Prowse, stream worker",
    summary:
      "Mud from a tin working has filled the little pool used by a cattle drove. The tinners produce a lease of the stream. The drover produces no parchment, but his animals still need to drink.",
    siteId: "cornwall",
    factionId: "crafts",
    advisorId: "bray",
    category: "Water & commons",
    urgency: "Ordinary",
    choices: [
      {
        id: "trough",
        label: "Build a trough above the working",
        description:
          "Purchase a strip of bank and water the cattle upstream. The owner asks for a gate in return.",
        effects: { treasury: -430, infrastructure: 3 },
        trust: { crafts: 3, commons: 3 },
      },
      {
        id: "clean",
        label: "Make the working clear its silt",
        description:
          "Charge the working gang with clearing the pool each week. One day of tin washing will be lost.",
        effects: { prosperity: -2, unrest: -3 },
        trust: { commons: 4, crafts: -3 },
      },
      {
        id: "move",
        label: "Change the cattle drove’s stopping place",
        description:
          "Grant the drovers access to a Crown watering place and remit its toll. It adds half a mile to the day’s journey.",
        effects: { treasury: -170, prosperity: 1, stability: 1 },
        trust: { gentry: -2, crafts: 2 },
      },
    ],
  },
  {
    id: "minster-floodmark",
    title: "A line scratched in the stone",
    petitioner: "Emma Fenton, riverside tenant",
    summary:
      "A carved line on a boundary stone used to mark the river’s reach at flood. The stone fell over and its new position leaves a strip of rented gardens inside the lord’s meadow.",
    siteId: "york",
    factionId: "gentry",
    advisorId: "stanley",
    category: "Water & commons",
    urgency: "Ordinary",
    choices: [
      {
        id: "jury",
        label: "Walk the old margin",
        description:
          "Call river tenants and two disinterested neighbours to trace the line before either party cuts hay.",
        effects: { legitimacy: 2, unrest: -2 },
        trust: { commons: 4, gentry: -2 },
      },
      {
        id: "divide",
        label: "Grant a crop-year compromise",
        description:
          "Leave this year’s hay to the manor and this year’s vegetables to their growers. The survey waits until after harvest.",
        effects: { prosperity: 3, legitimacy: -1 },
        trust: { gentry: 3, commons: 1 },
      },
    ],
  },
];
