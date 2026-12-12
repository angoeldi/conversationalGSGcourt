// Fictional petitions for the England campaign. Monetary amounts and effects are simulation values.
export default [
  {
    id: "norwich-worsted",
    title: "A short piece of Norwich worsted",
    petitioner: "Adam Lyster, cloth factor",
    summary:
      "Adam unfolds a length sold as a whole piece. The missing breadth is in the selvage, a hand narrower at one end than the other. The weaver says his buyer inspected it rolled.",
    siteId: "norwich",
    factionId: "merchants",
    advisorId: "stanley",
    category: "Markets",
    urgency: "Ordinary",
    choices: [
      {
        id: "rod",
        label: "Expose a common measuring rod",
        description:
          "Set a sealed rod beside the cloth hall and require measuring before the buyer takes possession. Inspection slows each sale.",
        effects: { prosperity: 2, unrest: 1 },
        trust: { merchants: 4, crafts: -2 },
      },
      {
        id: "grade",
        label: "Permit a second grade",
        description:
          "Stamp narrow pieces and sell them at an agreed discount. Some careful weavers fear the cheaper stamp will become the town’s reputation.",
        effects: { treasury: 220, prosperity: 3, legitimacy: -1 },
        trust: { crafts: 3, merchants: -2 },
      },
      {
        id: "buy",
        label: "Pay for an independent examiner",
        description:
          "Let a paid searcher decide contested measures while the ordinary stalls continue trading.",
        effects: { treasury: -570, legitimacy: 2 },
        trust: { merchants: 2, crafts: 3 },
      },
    ],
  },
  {
    id: "norwich-end",
    title: "Who owns the cloth ends?",
    petitioner: "Alice Pye, Norwich pieceworker",
    summary:
      "Short ends accumulate at the measuring table. Alice says the strips will line winter hoods. The factors say they bought every inch that left the loom.",
    siteId: "norwich",
    factionId: "crafts",
    advisorId: "bray",
    category: "Markets",
    urgency: "Ordinary",
    follow: "norwich-worsted",
    responses: {
      rod: "The public rod has made short measure plain. It has also left a heap of offcuts at the hall, and Alice asks who may carry them home.",
      grade:
        "A second-grade stamp now saves narrow pieces from rejection. Some factors cut off the narrow ends to improve a piece’s stamp and claim the trimmings as their own.",
      buy: "The paid examiner has admitted thirteen claims. Cut ends left after his examinations would line the workers’ hoods, but the buyers have put their mark on the heap.",
    },
    choices: [
      {
        id: "maker",
        label: "Return the offcuts to the maker",
        description:
          "Give back the trimmings unless a bargain names them expressly. Buyers must change their ordinary contracts.",
        effects: { unrest: -2, legitimacy: 1 },
        trust: { crafts: 4, merchants: -3 },
      },
      {
        id: "lot",
        label: "Sell the ends in lots",
        description:
          "Auction the strips in small lots and put the proceeds towards inspection fees. The workers must bid for them.",
        effects: { treasury: 370, prosperity: 2 },
        trust: { merchants: 3, crafts: -3 },
      },
    ],
  },
  {
    id: "oxford-bread",
    title: "The penny loaf",
    petitioner: "Isabel Moor, baker of Oxford",
    summary:
      "The same penny buys a smaller loaf after poor grain arrives. A college steward demands the old weight for his scholars. Isabel sends the Crown a sack of costly flour and one very small loaf.",
    siteId: "oxford",
    factionId: "commons",
    advisorId: "denys",
    category: "Markets",
    urgency: "High",
    choices: [
      {
        id: "table",
        label: "Publish separate weights for each flour",
        description:
          "Allow one weight for coarse bread and another for white. Every stall must show a sample where buyers can see it.",
        effects: { legitimacy: 2, unrest: -2 },
        trust: { commons: 3, crafts: 2 },
      },
      {
        id: "grain",
        label: "Release grain to the town ovens",
        description:
          "Buy a fixed supply for the common bakehouses and hold the household loaf to its old weight until it is used.",
        effects: { treasury: -680, unrest: -4 },
        trust: { commons: 5, merchants: -2 },
      },
      {
        id: "freedom",
        label: "Let bakers set weight for one month",
        description:
          "Keep bread on sale while grain is dear. The steward can feed his scholars by buying a second loaf.",
        effects: { prosperity: 3, unrest: 3 },
        trust: { crafts: 4, commons: -4 },
      },
    ],
  },
  {
    id: "oxford-crust",
    title: "The hospital’s basket of broken bread",
    petitioner: "Hugh Waryn, hospital proctor",
    summary:
      "A baker’s old will promises yesterday’s bread to hospital inmates. The executor claims that a batch sold before sunset leaves the hospital with no rights at all.",
    siteId: "oxford",
    factionId: "church",
    advisorId: "morton",
    category: "Markets",
    urgency: "Ordinary",
    follow: "oxford-bread",
    responses: {
      table:
        "Coarse and white loaves now sell under different weights. The executor insists the old hospital gift named neither and owes the poor only what remains by chance.",
      grain:
        "The town ovens have received Crown grain. Their keeper asks whether the resulting bread belongs in the hospital’s old basket or in the public distribution.",
      freedom:
        "Variable loaves sell quickly. The hospital has received an empty bread basket on four days while the executor says the will promised only leftovers.",
    },
    choices: [
      {
        id: "basket",
        label: "Set an equivalent basket by weight",
        description:
          "Give the hospital a fixed weight each week. In a good market the bakers must part with saleable loaves.",
        effects: { unrest: -3, prosperity: -1 },
        trust: { church: 4, crafts: -2 },
      },
      {
        id: "fund",
        label: "Endow a small weekly purchase",
        description:
          "Use a Crown allowance to buy the hospital bread at the going price and discharge the disputed gift.",
        effects: { treasury: -510, stability: 2 },
        trust: { church: 3, crafts: 2 },
      },
    ],
  },
  {
    id: "hull-sample",
    title: "The herring under the top layer",
    petitioner: "Nicholas Ward, Hull fish merchant",
    summary:
      "A barrel opens on plump herring with small fish packed beneath. The seller offers a fresh top layer. The buyer asks to open every barrel still on the quay.",
    siteId: "hull",
    factionId: "merchants",
    advisorId: "bray",
    category: "Markets",
    urgency: "Ordinary",
    choices: [
      {
        id: "sample",
        label: "Draw one barrel from each lot",
        description:
          "The buyer may draw a barrel at random in the presence of a quay officer. If it passes he pays to repack it.",
        effects: { prosperity: 2, legitimacy: 1 },
        trust: { merchants: 3, crafts: -1 },
      },
      {
        id: "guarantee",
        label: "Let packers give a return bond",
        description:
          "Seal the casks for quick passage and make the packer responsible for a witnessed shortage at destination.",
        effects: { treasury: 280, prosperity: 3, unrest: 1 },
        trust: { merchants: 2, crafts: -3 },
      },
    ],
  },
  {
    id: "chester-welsh",
    title: "A toll on the way home",
    petitioner: "Elin ferch Madog, drover",
    summary:
      "Elin paid toll on nineteen cattle before the fair. She sold twelve. The gatekeeper demands another toll on the seven she is taking home because he cannot recognise one brown cow from another.",
    siteId: "chester",
    factionId: "merchants",
    advisorId: "howard",
    category: "Markets",
    urgency: "Ordinary",
    choices: [
      {
        id: "notch",
        label: "Give each drove a return tally",
        description:
          "Cut the original count on a split stick and mark sales at the fair. The gatekeeper accepts the matching half on departure.",
        effects: { legitimacy: 2, prosperity: 2 },
        trust: { merchants: 3, commons: 2 },
      },
      {
        id: "entry",
        label: "Take a single entry fee",
        description:
          "Collect a smaller sum on every animal coming in and let all leave freely. Gate farmers ask for revised leases.",
        effects: { treasury: 360, unrest: 2 },
        trust: { gentry: 3, commons: -2 },
      },
    ],
  },
  {
    id: "coventry-dye",
    title: "Blue that runs in the first rain",
    petitioner: "Thomas Bayly, Coventry dyer",
    summary:
      "A buyer’s white lining has come out blue. The dyers say the colour was meant for indoor hangings and the tailor sold it as cloak cloth.",
    siteId: "coventry",
    factionId: "crafts",
    advisorId: "stanley",
    category: "Markets",
    urgency: "Ordinary",
    choices: [
      {
        id: "use",
        label: "Mark cloth by intended use",
        description:
          "Let cloth for hangings keep its cheaper dye, with the use marked at sale. Tailors must account for their description.",
        effects: { prosperity: 2, legitimacy: 1 },
        trust: { crafts: 3, merchants: -2 },
      },
      {
        id: "test",
        label: "Fund wash tests at the market",
        description:
          "Test a sample from each disputed batch before witnesses. Merchants lose a cut of cloth but can carry the result abroad.",
        effects: { treasury: -440, prosperity: 4 },
        trust: { merchants: 4, crafts: -2 },
      },
    ],
  },
  {
    id: "lincoln-goose",
    title: "A fair rent for a goose pen",
    petitioner: "Emmeline Gill, goose seller",
    summary:
      "Emmeline and her neighbours have fenced little goose runs beside the fair. A collector charges them by the length of fence, so poor sellers who share one large pen pay more than the rich sellers who stack birds in baskets.",
    siteId: "lincoln",
    factionId: "commons",
    advisorId: "bray",
    category: "Markets",
    urgency: "Ordinary",
    season: "autumn",
    choices: [
      {
        id: "birds",
        label: "Collect by birds sold",
        description:
          "Have the market clerk count sales where he can see them. Unsold birds add nothing to the charge.",
        effects: { treasury: 250, legitimacy: 1 },
        trust: { commons: 3, gentry: -2 },
      },
      {
        id: "space",
        label: "Keep stall rents and give a common pen",
        description:
          "Rent one piece of ground for all small sellers, leaving the present charge on private stalls.",
        effects: { treasury: -310, unrest: -3 },
        trust: { commons: 4, merchants: 1 },
      },
      {
        id: "freeze",
        label: "Honour the fair’s existing lease",
        description:
          "Uphold the collector’s charge until his lease expires. The Crown receives the outstanding rent and the poorest sellers leave their birds at home.",
        effects: { treasury: 540, unrest: 3, prosperity: -1 },
        trust: { gentry: 4, commons: -4 },
      },
    ],
  },
  {
    id: "bristol-barn",
    title: "The wool in the guest chamber",
    petitioner: "Henry Rudd, innkeeper",
    summary:
      "A merchant hires a room for four bales. The innkeeper sells the room again for the fair and moves the bales under the stairs. A wet footprint runs across one wrapper.",
    siteId: "bristol",
    factionId: "merchants",
    advisorId: "bray",
    category: "Markets",
    urgency: "Ordinary",
    choices: [
      {
        id: "receipt",
        label: "Make the innkeeper issue a store receipt",
        description:
          "Name the room and its condition in each bargain. Innkeepers will charge for the added responsibility.",
        effects: { legitimacy: 2, prosperity: 1 },
        trust: { merchants: 4, commons: -2 },
      },
      {
        id: "store",
        label: "Fit out a common storehouse",
        description:
          "Lease an empty hall and install a keeper so beds and bales need never share a room.",
        effects: { treasury: -140 },
        trust: { merchants: 3, crafts: 2 },
        work: {
          title: "Common store at Bristol",
          budget: 1150,
          weeks: 3,
          effects: { infrastructure: 5, prosperity: 3 },
        },
      },
    ],
  },
  {
    id: "exeter-tallow",
    title: "Two prices for tallow",
    petitioner: "William Hele, tallow chandler",
    summary:
      "The parish orders candles by the dozen and a household buys them by the penny. Both discover that the thick candles sold to the parish burn down first.",
    siteId: "exeter",
    factionId: "crafts",
    advisorId: "denys",
    category: "Markets",
    urgency: "Ordinary",
    choices: [
      {
        id: "burn",
        label: "Judge the candles by a trial burn",
        description:
          "Compare selected samples through an evening service. The parish bears the loss of those burned for the test.",
        effects: { legitimacy: 2, unrest: -2 },
        trust: { church: -1, commons: 3 },
      },
      {
        id: "weight",
        label: "Sell loose candles by weight",
        description:
          "Let smaller households buy odd lengths. A heavy candle of poor tallow will still pass the scales.",
        effects: { prosperity: 3, unrest: 1 },
        trust: { crafts: 3, church: -2 },
      },
    ],
  },
  {
    id: "shrewsbury-whey",
    title: "Cheese on a closed market day",
    petitioner: "Margery Hale, dairy seller",
    summary:
      "A bridge delay brought the dairy carts in after the market closed. Waiting a week will spoil the soft cheeses. Householders offer to buy at once, outside the lord’s toll gate.",
    siteId: "shrewsbury",
    factionId: "commons",
    advisorId: "stanley",
    category: "Markets",
    urgency: "Ordinary",
    season: "summer",
    choices: [
      {
        id: "day",
        label: "Allow one witnessed late sale",
        description:
          "Let the bailiff sell on this occasion and take the usual toll. The declaration ends when the last late cart departs.",
        effects: { treasury: 160, prosperity: 2 },
        trust: { gentry: 2, commons: 2 },
      },
      {
        id: "porch",
        label: "Allow small sales from the farmhouse",
        description:
          "Release small perishable lots from market toll for the season. The fair lessee will lose traffic.",
        effects: { prosperity: 3, legitimacy: -1 },
        trust: { commons: 4, gentry: -3 },
      },
      {
        id: "purchase",
        label: "Send the royal buyer to the late carts",
        description:
          "Pay a fair price for the soft cheeses for the king’s next household stage. Future sellers still depend on reaching the fair in time.",
        effects: { treasury: -370, stability: 2 },
        trust: { commons: 3, gentry: 1 },
      },
    ],
  },
  {
    id: "london-cornporter",
    title: "The porter’s empty sack",
    petitioner: "John Reve, grain porter",
    summary:
      "A grain porter must surrender an empty sack for inspection at every landing. He has had seven inspections this week and only six sacks returned.",
    siteId: "london",
    factionId: "commons",
    advisorId: "stanley",
    category: "Markets",
    urgency: "Ordinary",
    choices: [
      {
        id: "mark",
        label: "Mark the sack and its owner's tally",
        description:
          "Require matching marks at inspection and release. Porters must stay while the tally is cut.",
        effects: { legitimacy: 2, prosperity: -1 },
        trust: { commons: 4, merchants: -1 },
      },
      {
        id: "charge",
        label: "Pay a replacement allowance",
        description:
          "Charge a penny on large cargoes to replace missing sacks without delaying inspection.",
        effects: { treasury: 130, prosperity: 2 },
        trust: { commons: 3, merchants: -3 },
      },
    ],
  },
];
