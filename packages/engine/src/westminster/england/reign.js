/** Political associations and financial effects are game abstractions. */
export const campaignLength = 40;
export const estates = [
  {
    id: "commons",
    name: "Parish households",
    description:
      "Bread prices, relief and customary rights. Their cooperation helps keep market days peaceful.",
    initial: 53,
  },
  {
    id: "merchants",
    name: "Merchants and staplers",
    description:
      "Credit, port dues and access to markets. Their confidence affects the collection of customs.",
    initial: 52,
  },
  {
    id: "crafts",
    name: "Crafts and guilds",
    description:
      "Workmanship, training and fair contracts. Their goodwill can improve the finish of Crown works.",
    initial: 56,
  },
  {
    id: "church",
    name: "Clergy and foundations",
    description:
      "Hospitality, learning and the poor. Parish relief depends on cooperation with these houses.",
    initial: 55,
  },
  {
    id: "gentry",
    name: "County gentry",
    description:
      "Local courts, rents and warrants. Their cooperation helps sheriffs collect Crown receipts.",
    initial: 57,
  },
];

export function seasonFor(date) {
  const month = Number(date.slice(5, 7));
  if (month <= 2 || month === 12)
    return {
      id: "winter",
      label: "Winter",
      brief:
        "Short sailings reduce customs. The household now pays for extra fuel and cartage.",
      customs: -220,
      household: 180,
    };
  if (month <= 5)
    return {
      id: "spring",
      label: "Spring",
      brief:
        "Roads reopen and spring fairs draw traders. Parish officers reckon what winter relief has cost.",
      customs: 120,
      household: 0,
    };
  if (month <= 8)
    return {
      id: "summer",
      label: "Late summer",
      brief:
        "Coastal trade is brisk. Towns seek help with harvest labour and the carriage of grain.",
      customs: 160,
      household: 0,
    };
  return {
    id: "autumn",
    label: "Autumn",
    brief:
      "Harvest markets bring customs into the chest. Shire officers present their tallies and outstanding claims.",
    customs: 230,
    household: 40,
  };
}

// These are the petitioners and stakes of the original 36 sitting papers.
// The two trust deltas correspond to the two written rulings, in their fixed order.
const oldInterests = {
  wool: [
    "merchants",
    "The London staplers and customs collectors",
    { merchants: -5, gentry: 2 },
    { merchants: 3, gentry: -2 },
  ],
  breton: [
    "merchants",
    "Breton factors at Westminster",
    { merchants: 4 },
    { merchants: 2, gentry: 1 },
  ],
  tin: [
    "commons",
    "The Cornish tinners and their townships",
    { commons: 6, gentry: -2 },
    { commons: 2, gentry: 2 },
  ],
  calais: [
    "crafts",
    "The carpenters and wool merchants of Calais",
    { crafts: 5, merchants: 2 },
    { merchants: 4, crafts: -2 },
  ],
  charter: [
    "merchants",
    "Delegates of the wool staple",
    { merchants: 5, gentry: -2 },
    { gentry: 3, merchants: -3 },
  ],
  procession: [
    "crafts",
    "Two guild wardens from York",
    { crafts: 3 },
    { crafts: 5, church: 2 },
  ],
  grain: [
    "commons",
    "The Winchester bakers",
    { commons: 6, merchants: -2 },
    { crafts: 4, commons: 1 },
  ],
  rouen: [
    "merchants",
    "Factors trading wool through Rouen",
    { merchants: 4, crafts: 1 },
    { merchants: 2, gentry: -1 },
  ],
  wells: [
    "commons",
    "Kentish householders at the common well",
    { commons: 5, crafts: 2 },
    { commons: 3, gentry: -3 },
  ],
  envoys: [
    "gentry",
    "The English clerks receiving the French delegation",
    { gentry: 3, merchants: 2 },
    { church: 2, gentry: 1 },
  ],
  assay: [
    "crafts",
    "The Cornish assay wardens",
    { crafts: 4, merchants: 1 },
    { commons: 3, gentry: 2 },
  ],
  ferry: [
    "commons",
    "Ferry keepers on the Ouse",
    { commons: 4, crafts: 2 },
    { merchants: 3, commons: 1 },
  ],
  staple: [
    "merchants",
    "The clerks in the Calais counting room",
    { merchants: 5 },
    { crafts: 3, gentry: 1 },
  ],
  causeway: [
    "gentry",
    "Kentish carriers and the road jury",
    { gentry: 3, crafts: 4 },
    { commons: 2, gentry: -2 },
  ],
  minstrels: [
    "crafts",
    "The London musicians and their patrons",
    { commons: 4, crafts: 2 },
    { crafts: 4, merchants: 1 },
  ],
  wages: [
    "crafts",
    "Journeymen carrying the York wage roll",
    { crafts: 5, merchants: -2 },
    { crafts: -2, gentry: 3 },
  ],
  factors: [
    "merchants",
    "English cloth factors at Rouen",
    { merchants: 4 },
    { gentry: 2, merchants: -2 },
  ],
  bell: [
    "church",
    "The wardens of the Winchester bell",
    { church: 6, crafts: 3 },
    { commons: 2, church: -2 },
  ],
  salt: [
    "merchants",
    "The Breton salt carriers",
    { merchants: 4, gentry: -1 },
    { gentry: 3, merchants: -3 },
  ],
  hospice: [
    "church",
    "The Kentish hospital proctors",
    { church: 6, commons: 2 },
    { commons: 3, church: 1 },
  ],
  ledgers: [
    "gentry",
    "The clerks who keep the customs warrants",
    { gentry: 4, merchants: 1 },
    { merchants: 4, gentry: -2 },
  ],
  fair: [
    "merchants",
    "The holders of competing York fair rights",
    { commons: 3, merchants: 2 },
    { merchants: 3, commons: -2 },
  ],
  casks: [
    "crafts",
    "The coopers and port brokers of Calais",
    { crafts: 3, merchants: 3 },
    { gentry: 2, crafts: -1 },
  ],
  parchment: [
    "gentry",
    "The royal secretaries at the French court",
    { gentry: 4 },
    { crafts: 2, gentry: -2 },
  ],
  mill: [
    "commons",
    "Millers and the villages that use their stones",
    { crafts: 5, commons: 2 },
    { merchants: 3, commons: 2 },
  ],
  oyster: [
    "commons",
    "The Kentish oyster gatherers",
    { commons: 5, gentry: -2 },
    { merchants: 4, commons: -3 },
  ],
  letters: [
    "merchants",
    "The messengers to Normandy",
    { merchants: 4 },
    { gentry: 3, merchants: 1 },
  ],
  frost: [
    "commons",
    "Township reeves from western Cornwall",
    { commons: 5, church: 2 },
    { gentry: 4, commons: 1 },
  ],
  tally: [
    "gentry",
    "Holders of Exchequer tallies",
    { merchants: 3, gentry: 3 },
    { gentry: -2, commons: 1 },
  ],
  bales: [
    "merchants",
    "The York wool carriers",
    { commons: 3, merchants: 2 },
    { merchants: 4, crafts: 2 },
  ],
  articles: [
    "merchants",
    "The Calais and French port delegations",
    { merchants: 6 },
    { gentry: 3, merchants: 1 },
  ],
  apprentices: [
    "crafts",
    "The masters who take Breton apprentices",
    { crafts: 4, merchants: 1 },
    { crafts: 2, church: 1 },
  ],
  coal: [
    "commons",
    "The keepers of the royal household fires",
    { commons: 4, church: 2 },
    { gentry: 2, commons: -2 },
  ],
  autumn: [
    "gentry",
    "The officers settling the autumn account",
    { gentry: 4 },
    { commons: 4, gentry: -2 },
  ],
  embassy: [
    "gentry",
    "The envoys returning to Paris",
    { merchants: 4, gentry: 1 },
    { gentry: 3, merchants: -1 },
  ],
  winter: [
    "church",
    "Parish clerks bearing the winter instructions",
    { crafts: 4, church: 1 },
    { church: 5, commons: 1 },
  ],
};

export function originalPaper(paper) {
  const [factionId, petitioner, ...positions] = oldInterests[paper.id];
  return {
    ...paper,
    factionId,
    petitioner,
    choices: paper.choices.map((c, i) => ({ ...c, trust: positions[i] })),
  };
}

const choose = (id, label, description, effects, trust, work = null) => ({
  id,
  label,
  description,
  effects,
  trust,
  work,
});
const hearing = (
  id,
  title,
  summary,
  siteId,
  factionId,
  petitioner,
  advisorId,
  choices,
  detail = {},
) => ({
  id,
  title,
  summary,
  siteId,
  factionId,
  petitioner,
  advisorId,
  choices,
  category: "Council business",
  urgency: "High",
  ...detail,
});

// Branches are mutually exclusive rival petitions. Each names the original
// decision which gives its petitioners standing to come before the council.
export const additionalBusiness = [
  hearing(
    "stage-accounts",
    "Who owns the stones below the quay?",
    "The new landing stage has left a heap of old dressed stone. Calais carpenters want its sale to pay the apprentices who worked through the tides. The town says its timber contribution bought the salvage.",
    "calais",
    "crafts",
    "The Calais quay apprentices",
    "daubeney",
    [
      choose(
        "wages",
        "Pay the apprentices in coin",
        "Sell the stones openly and top up the proceeds from the port account.",
        { treasury: -420, legitimacy: 2 },
        { crafts: 6, gentry: -2 },
      ),
      choose(
        "seawall",
        "Set the stones in the town wall",
        "Keep the material in public use and grant the apprentices priority on the next quay contract.",
        { infrastructure: 3, prosperity: 1 },
        { gentry: 4, crafts: -2 },
      ),
    ],
    { follow: "calais", requiresChoice: "rebuild", delay: 4 },
  ),
  hearing(
    "leased-gate",
    "The key to the private berth",
    "The holder of the leased Calais berth has put a chain across the entrance after dusk. Porters must wait until morning even when the tide will carry their lighter.",
    "calais",
    "merchants",
    "The night porters of Calais",
    "daubeney",
    [
      choose(
        "key",
        "Buy a second key for the porters",
        "Pay for an amendment to the lease and put the key in the common chest.",
        { treasury: -460, prosperity: 4 },
        { merchants: 4, commons: 3 },
      ),
      choose(
        "tide",
        "Write the hours by the tide",
        "Keep the existing gatekeeper and alter his hours to match the channel crossing.",
        { infrastructure: 2, unrest: 1 },
        { gentry: 3, merchants: 1, commons: -1 },
      ),
    ],
    { follow: "calais", requiresChoice: "lease", delay: 4 },
  ),
  hearing(
    "village-bread",
    "The chalk mark on each loaf",
    "The Crown's open grain stores have kept bread on the stalls. A carter from another hundred says his household was turned away because its loaves carried the wrong chalk mark.",
    "wessex",
    "commons",
    "A group of Winchester market carters",
    "denys",
    [
      choose(
        "tokens",
        "Issue marks at the market cross",
        "Let the market clerk issue household tokens against a sworn account, wherever the buyer lives.",
        { treasury: -350, stability: 2 },
        { commons: 5, gentry: -2 },
      ),
      choose(
        "parish",
        "Use the parish lists",
        "Have neighbouring churchwardens send their lists before the next market. Newcomers will still need a sponsor.",
        { unrest: -2, legitimacy: 1 },
        { church: 4, commons: -1 },
      ),
    ],
    { follow: "grain", requiresChoice: "bread", delay: 3 },
  ),
  hearing(
    "granary-keys",
    "Two roofs and one key",
    "The repaired Winchester granaries are filling. The bakers discover that one key serves both buildings and its keeper owns a share of the largest mill.",
    "wessex",
    "crafts",
    "The bakers’ elected searchers",
    "morton",
    [
      choose(
        "twin",
        "Pay for two wardens and two keys",
        "Divide the custody between a miller and a baker, each answerable for his account.",
        { treasury: -520, infrastructure: 2 },
        { crafts: 5, commons: 2 },
      ),
      choose(
        "bond",
        "Require the keeper’s personal bond",
        "Leave the present keeper in office and take security against a missing sack.",
        { treasury: 360, legitimacy: -1 },
        { gentry: 3, crafts: -2 },
      ),
    ],
    { follow: "grain", requiresChoice: "roof", delay: 3 },
  ),
  hearing(
    "kent-price",
    "What a jury owes the shore",
    "The local jury admits gathering oysters on the beds it has been appointed to inspect. Buyers at the quay want its awards witnessed before another barrel is sold.",
    "kent",
    "merchants",
    "The quay buyers at Whitstable",
    "stanley",
    [
      choose(
        "witness",
        "Give buyers a witnessing place",
        "Allow one elected buyer to inspect the sealed tally beside the gatherers.",
        { prosperity: 2, legitimacy: 2 },
        { merchants: 4, commons: -1 },
      ),
      choose(
        "copy",
        "Deposit a second roll at the church",
        "Preserve the local jury and pay a clerk to keep a copy any buyer may consult.",
        { treasury: -290, unrest: -3 },
        { church: 3, commons: 4 },
      ),
    ],
    { follow: "oyster", requiresChoice: "localjury", delay: 3 },
  ),
  hearing(
    "shore-pass",
    "A licence for a widow’s basket",
    "Licensing the Kentish oyster beds secured the harvest for the town. A widow has been charged the same licence for one basket as a factor pays for a boatload.",
    "kent",
    "commons",
    "The women who carry shellfish inland",
    "denys",
    [
      choose(
        "basket",
        "Exempt hand-carried baskets",
        "Distinguish a household sale from a cargo and give up part of the licence yield.",
        { treasury: -380, unrest: -4 },
        { commons: 6, merchants: -2 },
      ),
      choose(
        "share",
        "Let neighbours share a licence",
        "Let a parish combine small sales under a single warrant, with its warden responsible for payment.",
        { prosperity: 2, legitimacy: 1 },
        { church: 3, gentry: 2, commons: 1 },
      ),
    ],
    { follow: "oyster", requiresChoice: "licence", delay: 3 },
  ),
  hearing(
    "etaples-proclamation",
    "Reading the peace at Calais",
    "The treaty agreed at Étaples on 3 November 1492 brings news of peace between Henry and Charles. At Calais a merchant asks whether the English proclamation alone will satisfy an officer on the French shore.",
    "calais",
    "merchants",
    "An English factor and a French-speaking scrivener",
    "howard",
    [
      choose(
        "matching",
        "Pay for matching copies",
        "Send authenticated English and French copies to the ports. The merchants will have a document they can show on either shore.",
        { treasury: -850, relations: 6, prosperity: 2 },
        { merchants: 5, crafts: 1 },
      ),
      choose(
        "county",
        "Read the proclamation through the sheriffs",
        "Bring the news quickly to the shires. Foreign traders may still need to seek their own extracts.",
        { legitimacy: 3, relations: 1 },
        { gentry: 4, commons: 2, merchants: -2 },
      ),
      choose(
        "customs",
        "Open a desk at the staple",
        "Permit any factor to request a certified extract at cost. The port gains a register while small traders face a fee.",
        { treasury: 480, relations: 2, unrest: 1 },
        { merchants: 1, gentry: 3, commons: -2 },
      ),
    ],
    {
      sitting: 15,
      follow: "embassy",
      responses: {
        spring:
          "News of the peace agreed at Étaples on 3 November reaches Calais. A wool factor has kept the King's promise of spring talks with his papers. He needs something a French officer will accept for a crossing this week.",
        letter:
          "The English envoys' letter travelled safely to Paris. News of the treaty agreed at Étaples on 3 November now travels back. A merchant at Calais asks who can certify the terms for the officer across the water.",
      },
      historicalSource:
        "https://francearchives.gouv.fr/facomponent/44a6a90b7d3dad5c5bb64b5825dbeba39ee481ca",
    },
  ),
  hearing(
    "winter-purse",
    "The winter household purse",
    "As the days shorten, the household asks which payments must be met even if roads close. The outer gate feeds travellers and the stables keep the shire messengers on the road.",
    "london",
    "church",
    "The household almoner and the master of horse",
    "denys",
    [
      choose(
        "hearth",
        "Provide the almonry with a reserve",
        "Buy fuel and oats for the outer gate while supplies can still reach Westminster.",
        { treasury: -1250, stability: 3 },
        { church: 5, commons: 4 },
      ),
      choose(
        "roads",
        "Protect the messengers’ allowance",
        "Pay cartage on important county business while ordinary household warrants wait.",
        { treasury: -600, infrastructure: 3 },
        { gentry: 5, merchants: 2 },
      ),
      choose(
        "tallies",
        "Keep both purses on tallies",
        "Give both offices a dated promise. The ordinary account gains room at the cost of trust.",
        { treasury: 850, debt: 850 },
        { gentry: -2, church: -3 },
      ),
    ],
    { sitting: 18 },
  ),
  hearing(
    "new-year-imprest",
    "What the sheriff may retain",
    "At the turn of the year the county officers ask for a fixed sum to meet costs before they send their receipts to the Exchequer. A standing allowance would spare journeys and invite easy claims.",
    "lincoln",
    "gentry",
    "A deputation of county receivers",
    "bray",
    [
      choose(
        "allow",
        "Allow expenses against two witnesses",
        "Permit a limited local deduction and take a signed schedule at the next account.",
        { treasury: -900, infrastructure: 3 },
        { gentry: 5, commons: 1 },
      ),
      choose(
        "central",
        "Pay each expense at Westminster",
        "Keep a single payment book. Officers must wait for their turn at the Exchequer.",
        { treasury: 550, legitimacy: 1 },
        { gentry: -4, merchants: 2 },
      ),
    ],
    { sitting: 23 },
  ),
  hearing(
    "spring-passage",
    "The first spring crossings",
    "The winter packet carried official dispatches first. Merchants from both shores now petition for space on the first reliable spring crossings. The French factors offer the same courtesy at Rouen.",
    "calais",
    "merchants",
    "The factors of the spring passage",
    "howard",
    [
      choose(
        "common",
        "Accept the reciprocal berths",
        "Grant the same number of places to traders of each shore for one sailing season.",
        { treasury: -950, relations: 8, prosperity: 2 },
        { merchants: 5, gentry: -1 },
      ),
      choose(
        "lease",
        "Lease the first six passages",
        "Receive the rent now and leave the harbour master to accommodate the royal packets.",
        { treasury: 1800, relations: -3 },
        { merchants: -2, gentry: 4 },
      ),
      choose(
        "post",
        "Retain a royal post boat",
        "Share the notice of sailings, but keep the first boat on each tide for dispatches.",
        { relations: 2, infrastructure: 2 },
        { gentry: 3, merchants: 1 },
      ),
    ],
    { sitting: 33 },
  ),
  hearing(
    "may-account",
    "The warrants carried into May",
    "The clerks spread the Crown's debt tallies across a table. What should enter the next year's ordinary account, when wages and rents alike fall due?",
    "london",
    "gentry",
    "The tellers of the Exchequer",
    "bray",
    [
      choose(
        "redeem",
        "Redeem a portion of the tallies",
        "Use free coin to release up to £2,000 of Crown debt from the next reckoning.",
        { treasury: -2000, debt: -2000 },
        { gentry: 5, merchants: 2 },
      ),
      choose(
        "allow",
        "Give small creditors precedence",
        "Put wage and victual claims ahead of large rent assignments when payment falls due.",
        { legitimacy: 2, stability: 2 },
        { commons: 5, merchants: -3, gentry: -2 },
      ),
      choose(
        "roll",
        "Carry the full register forward",
        "Have two officers attest the register and leave the next term its cash reserve.",
        { legitimacy: 1 },
        { gentry: 3, crafts: -2 },
      ),
    ],
    { sitting: 40 },
  ),
  hearing(
    "may-accord",
    "Witnesses to the spring settlement",
    "The winter business is finished. Town and county have each sent their own account of what the King promised. The council must decide how future petitioners can prove those promises.",
    "london",
    "commons",
    "Delegates bearing borough and shire copies",
    "morton",
    [
      choose(
        "copies",
        "Send certified copies to the towns",
        "Have the chancery copy the grants for public reading at each market cross.",
        { treasury: -950, legitimacy: 3 },
        { commons: 5, crafts: 4 },
      ),
      choose(
        "archive",
        "Keep an open register at Westminster",
        "Name fixed days when any petitioner may ask the clerks for a certified extract.",
        { stability: 2, infrastructure: 1 },
        { gentry: 4, merchants: 3 },
      ),
      choose(
        "wardens",
        "Read the promises through the parishes",
        "Use the existing parish books and ask the wardens to report any missing grant.",
        { unrest: -3 },
        { church: 6, commons: 2 },
      ),
    ],
    { sitting: 40 },
  ),
];
