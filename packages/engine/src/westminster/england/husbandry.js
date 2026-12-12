// Fictional petitions for the England campaign. Monetary amounts and effects are simulation values.
export default [
  {
    id: "winchester-fold",
    title: "A fold across the stubble path",
    petitioner: "Beatrice Holt, gleaner",
    summary:
      "The manor’s sheep are folded across the way by which families reach the stubble. The shepherd moved them there to manure a poor strip. The reapers say they agreed to glean first.",
    siteId: "wessex",
    factionId: "commons",
    advisorId: "denys",
    category: "Husbandry",
    urgency: "Ordinary",
    season: "autumn",
    choices: [
      {
        id: "glean",
        label: "Give gleaners two clear mornings",
        description:
          "Postpone the folding long enough for households to gather the fallen ears. The shepherd will lose two nights on the strip.",
        effects: { unrest: -4, prosperity: -1 },
        trust: { commons: 5, gentry: -3 },
      },
      {
        id: "open",
        label: "Keep a passage through the fold",
        description:
          "Make the shepherd leave a gate and set a lane through the flock. The reapers can gather only what the sheep have spared.",
        effects: { infrastructure: 1, stability: 1 },
        trust: { gentry: 3, commons: -1 },
      },
      {
        id: "strip",
        label: "Buy the standing crop on another strip",
        description:
          "Leave the fold in place and give poorer families the grain from an adjoining strip. The Crown bears the full purchase price.",
        effects: { treasury: -520, unrest: -3 },
        trust: { commons: 3, gentry: 2 },
      },
    ],
  },
  {
    id: "winchester-seed",
    title: "Grain enough to eat or sow",
    petitioner: "Beatrice Holt, gleaner",
    summary:
      "Four households have flour for a few meals and no sound seed for their strips. A steward offers grain against next year’s rent. They fear eating the advance before the first ploughing.",
    siteId: "wessex",
    factionId: "gentry",
    advisorId: "stanley",
    category: "Husbandry",
    urgency: "Ordinary",
    follow: "winchester-fold",
    responses: {
      glean:
        "The two mornings of gleaning gave the four households a little flour. A neighbour who ground up his last seed asks whether the next advance can be kept until ploughing.",
      open: "The lane through the fold left grain for bread but little for sowing. The steward now offers seed at the price of another promise of rent.",
      strip:
        "The Crown’s strip fed several families. Beatrice brings back four empty grain bags and asks how a gift meant for eating can also carry them to the next sowing.",
    },
    choices: [
      {
        id: "loan",
        label: "Advance seed on repayment in kind",
        description:
          "Keep the seed in the manor barn until the ploughs turn out, then take grain from the coming crop.",
        effects: { treasury: -630, prosperity: 4 },
        trust: { commons: 4, gentry: 1 },
      },
      {
        id: "lease",
        label: "Let households earn seed through plough service",
        description:
          "The steward supplies seed in exchange for labour on his demesne. Poor households must fit two sowings into one week.",
        effects: { prosperity: 2, unrest: 2 },
        trust: { gentry: 4, commons: -3 },
      },
    ],
  },
  {
    id: "cam-goose",
    title: "The geese in the peas",
    petitioner: "Agnes Rook, goose keeper",
    summary:
      "Children driving a village flock let the geese into a strip of green peas. The owner demands the price of a whole harvest before the geese leave the pound. The peas at one end are untouched.",
    siteId: "cambridge",
    factionId: "commons",
    advisorId: "denys",
    category: "Husbandry",
    urgency: "Ordinary",
    season: "summer",
    choices: [
      {
        id: "view",
        label: "Send two neighbours to view the damage",
        description:
          "Release the flock against a pledge and assess the eaten part when the remaining peas ripen. The owner must wait.",
        effects: { legitimacy: 2, unrest: -2 },
        trust: { commons: 4, gentry: -2 },
      },
      {
        id: "replace",
        label: "Give the owner an equivalent strip",
        description:
          "Lease a patch of Crown peas and take the geese out of pound. The King’s kitchen must buy the shortfall.",
        effects: { treasury: -350, stability: 2 },
        trust: { gentry: 3, commons: 2 },
      },
    ],
  },
  {
    id: "cam-pound",
    title: "Who feeds beasts in the pound?",
    petitioner: "Agnes Rook, goose keeper",
    summary:
      "The village pound has a good gate and no trough. The keeper charges for water by the bucket. Families who dispute a seizure must pay the charge for every day the court takes to sit.",
    siteId: "cambridge",
    factionId: "gentry",
    advisorId: "morton",
    category: "Husbandry",
    urgency: "Ordinary",
    follow: "cam-goose",
    responses: {
      view: "The flock was released while the damaged peas ripened. Its owners have since received a charge for all the water laid in against its return.",
      replace:
        "The Crown’s peas settled the harvest claim. A smaller bill survives for feeding the impounded geese, and the keeper will not explain how he counted his buckets.",
    },
    choices: [
      {
        id: "rate",
        label: "Set and display the keeper’s daily rate",
        description:
          "Allow a fixed charge per animal. The poorest owner still owes something for each day of a disputed seizure.",
        effects: { treasury: 170, legitimacy: 2 },
        trust: { gentry: 3, commons: -1 },
      },
      {
        id: "trough",
        label: "Endow a trough and hearing day",
        description:
          "Buy a common trough and require one regular hearing day each week. The keeper loses his water charge.",
        effects: { treasury: -460, infrastructure: 3, unrest: -2 },
        trust: { commons: 4, gentry: -2 },
      },
    ],
  },
  {
    id: "kent-orchard",
    title: "Apples over the boundary hedge",
    petitioner: "Isabel Alard, orchard tenant",
    summary:
      "An old orchard tree hangs above a cottage garden. The landlord sends a boy up the trunk to gather the fruit. A cottager asks for the windfalls already bruising her cabbages.",
    siteId: "kent",
    factionId: "gentry",
    advisorId: "morton",
    category: "Husbandry",
    urgency: "Ordinary",
    season: "autumn",
    choices: [
      {
        id: "fallen",
        label: "Divide what is picked from what has fallen",
        description:
          "Give windfalls in the garden to the cottager and fruit on the branch to the orchard tenant. Put the bargain on the manor roll.",
        effects: { unrest: -2, prosperity: 1 },
        trust: { commons: 3, gentry: -1 },
      },
      {
        id: "rent",
        label: "Offer the cottager a harvest lease",
        description:
          "Let her harvest the whole tree for a small fixed payment. She bears the loss if the wind brings the crop down early.",
        effects: { treasury: 130, prosperity: 2 },
        trust: { gentry: 3, commons: 1 },
      },
    ],
  },
  {
    id: "cornwall-turbary",
    title: "Turf for the blowing house",
    petitioner: "Enid Wills, fuel seller",
    summary:
      "The tin workers’ fuel carts cross a patch of turf reserved by custom for household fires. The turf cutters can sell all they lift this week. Several cottages will have none left in February.",
    siteId: "cornwall",
    factionId: "commons",
    advisorId: "stanley",
    category: "Husbandry",
    urgency: "Ordinary",
    season: "winter",
    choices: [
      {
        id: "reserve",
        label: "Reserve a household strip",
        description:
          "Mark out a winter cutting for cottages before allowing commercial sales. The next tin firing will cost more.",
        effects: { unrest: -4, prosperity: -2 },
        trust: { commons: 4, crafts: -3 },
      },
      {
        id: "cart",
        label: "Subsidise fuel from higher ground",
        description:
          "Pay carriers to take a longer route for the works. The cottages keep the nearest ground and the works keep firing.",
        effects: { treasury: -580, prosperity: 3 },
        trust: { crafts: 3, commons: 2 },
      },
      {
        id: "deal",
        label: "Barter a share of tin for winter fuel",
        description:
          "Let households release their turf voluntarily for a promised share of the next sale. They carry the risk of a poor yield.",
        effects: { treasury: 190, prosperity: 2, unrest: 1 },
        trust: { crafts: 3, commons: -2 },
      },
    ],
  },
  {
    id: "coventry-fulling",
    title: "The track up to the fulling mill",
    petitioner: "John Smyth, mill tenant",
    summary:
      "Packhorses bringing cloth to the mill have worn the hill track into two deep channels. A farmer’s plough cannot cross them. The mill owner earns his toll even when the plough must turn back.",
    siteId: "coventry",
    factionId: "crafts",
    advisorId: "daubeney",
    category: "Husbandry",
    urgency: "Ordinary",
    choices: [
      {
        id: "cross",
        label: "Charge the mill for a raised crossing",
        description:
          "Require a short crossing at the plough headland and leave the rest to the carriers. The mill owner raises his next toll.",
        effects: { infrastructure: 2, unrest: 1 },
        trust: { commons: 3, crafts: -2 },
      },
      {
        id: "surface",
        label: "Commission a surfaced stretch",
        description:
          "Pool a Crown grant with the millers’ contribution. Cloth traffic must take a longer way round during works.",
        effects: { prosperity: -1 },
        trust: { crafts: 3, commons: 2 },
        work: {
          title: "Surface of the Coventry mill track",
          budget: 930,
          weeks: 3,
          effects: { infrastructure: 6, prosperity: 3 },
        },
      },
    ],
  },
  {
    id: "shrewsbury-acorns",
    title: "The pannage tally",
    petitioner: "Thomas Pugh, woodward",
    summary:
      "The lord’s keeper counts nine swine going into the oakwood. Seven belong to cottagers and two to the lord himself. His account charges the village for all nine.",
    siteId: "shrewsbury",
    factionId: "commons",
    advisorId: "bray",
    category: "Husbandry",
    urgency: "Ordinary",
    season: "autumn",
    choices: [
      {
        id: "marks",
        label: "Use the owners’ ear marks",
        description:
          "Count the lord’s animals in a separate column and send weekly tallies to the township. Small owners must bring their swine singly.",
        effects: { legitimacy: 2, unrest: -2 },
        trust: { commons: 4, gentry: -2 },
      },
      {
        id: "block",
        label: "Farm the autumn feeding to the village",
        description:
          "Sell the whole grazing for a fixed sum. The villagers divide the acorns and carry the risk of a thin mast.",
        effects: { treasury: 430, prosperity: 2, unrest: 1 },
        trust: { gentry: 3, commons: -1 },
      },
    ],
  },
  {
    id: "oxford-haywain",
    title: "The haywain at the low arch",
    petitioner: "Laurence Wood, hay carrier",
    summary:
      "A new load of hay catches under an old town arch. The carters ask to cut the masonry. The keeper replies that a smaller load passes easily and that the arch keeps its shape by its crown.",
    siteId: "oxford",
    factionId: "merchants",
    advisorId: "daubeney",
    category: "Husbandry",
    urgency: "Ordinary",
    season: "summer",
    choices: [
      {
        id: "unload",
        label: "License a place to split loads",
        description:
          "Provide ground immediately outside the arch for breaking loads. A second trip costs the village time.",
        effects: { infrastructure: 2, prosperity: -1 },
        trust: { gentry: 3, merchants: -2 },
      },
      {
        id: "bypass",
        label: "Buy an easement round the wall",
        description:
          "Give carts a longer level way around the arch, compensating the garden holders who will lose a strip.",
        effects: { treasury: -190 },
        trust: { merchants: 4, commons: -2 },
        work: {
          title: "Hay cart way round the Oxford arch",
          budget: 1080,
          weeks: 3,
          effects: { infrastructure: 5, prosperity: 4 },
        },
      },
      {
        id: "judge",
        label: "Hear the keepers’ charter in court",
        description:
          "Keep the present load limit for now and require the keepers to prove their right to impose it. Carters lose time while the title is heard.",
        effects: { legitimacy: 3, prosperity: -2 },
        trust: { gentry: 2, merchants: -2 },
      },
    ],
  },
  {
    id: "newcastle-beasts",
    title: "Border cattle with two brands",
    petitioner: "Ellen Waugh, cattle keeper",
    summary:
      "Animals from two herds have overwintered together. Three calves bear one herdsman’s mark and follow the other man’s cows. Their owners live on different sides of the border and want a quiet division.",
    siteId: "newcastle",
    factionId: "gentry",
    advisorId: "howard",
    category: "Husbandry",
    urgency: "Ordinary",
    choices: [
      {
        id: "neighbours",
        label: "Seek a joint award from both sides",
        description:
          "Pay messengers to assemble neighbours who knew the herds before winter. The owners must feed the beasts while they wait.",
        effects: { treasury: -370, stability: 2 },
        trust: { gentry: 3, commons: 2 },
      },
      {
        id: "divide",
        label: "Agree a division of this year’s increase",
        description:
          "Give a share of the calves to each owner and reserve the older beasts for proof of title. Neither loses the whole season.",
        effects: { prosperity: 2, legitimacy: -1 },
        trust: { commons: 3, gentry: -1 },
      },
    ],
  },
  {
    id: "norwich-hemp",
    title: "Hemp spread on a common meadow",
    petitioner: "Giles Tye, rope maker",
    summary:
      "Rope makers want a corner of meadow to prepare their hemp. Tenants usually turn young cattle there in spring. Neither use can share the grass until the fibre has been lifted.",
    siteId: "norwich",
    factionId: "crafts",
    advisorId: "denys",
    category: "Husbandry",
    urgency: "Ordinary",
    season: "spring",
    choices: [
      {
        id: "term",
        label: "Grant a timed use after grazing",
        description:
          "Let the cattle go first and give the rope makers the later cut. The workers miss the earliest market for new rope.",
        effects: { unrest: -2, prosperity: -1 },
        trust: { commons: 4, crafts: -2 },
      },
      {
        id: "acre",
        label: "Take an acre at a fixed rent",
        description:
          "Lease another stretch of grass for the rope makers and collect part of its rent from the finished rope.",
        effects: { treasury: -480, prosperity: 3 },
        trust: { crafts: 4, gentry: 2 },
      },
    ],
  },
  {
    id: "lincoln-rabbit",
    title: "The warren by the barley",
    petitioner: "Joan Fen, barley grower",
    summary:
      "Rabbits from a lord’s warren have taken a band of barley along the field edge. The lord claims the rabbits as his game. The lord will pay only for damage within a pace of the bank.",
    siteId: "lincoln",
    factionId: "commons",
    advisorId: "stanley",
    category: "Husbandry",
    urgency: "Ordinary",
    choices: [
      {
        id: "viewers",
        label: "Value the lost crop before harvest",
        description:
          "Let sworn viewers trace the damage and charge the warren holder. Tenants must leave the damaged strip standing until inspected.",
        effects: { legitimacy: 2, unrest: -3 },
        trust: { commons: 4, gentry: -3 },
      },
      {
        id: "fence",
        label: "Help both sides fence the bank",
        description:
          "Purchase hurdles and make the warren keeper maintain them. The fence deals with the next crop while the present loss remains with the tenants.",
        effects: { treasury: -450, infrastructure: 3 },
        trust: { gentry: 3, commons: -1 },
      },
      {
        id: "crop",
        label: "Exchange the damaged strip for Crown pasture",
        description:
          "Let the tenants take grazing by agreement this year. They keep their animals fed but must still buy barley for the table.",
        effects: { treasury: -280, stability: 1, prosperity: 2 },
        trust: { gentry: 1, commons: 2 },
      },
    ],
  },
];
