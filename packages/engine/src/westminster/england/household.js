// Fictional petitions for the England campaign. Monetary amounts and effects are simulation values.
export default [
  {
    id: "winchester-purvey",
    title: "The cart that never came home",
    petitioner: "Ralph Tanner, carrier",
    summary:
      "A royal purveyor hired Ralph’s cart for two days. It went on to a second household and came back three weeks later with a different wheel. Both households acknowledge the hire. Each says the damage belongs to the other.",
    siteId: "wessex",
    factionId: "gentry",
    advisorId: "bray",
    category: "Crown accounts",
    urgency: "High",
    choices: [
      {
        id: "pay",
        label: "Settle the carrier’s whole claim",
        description:
          "Pay from the royal household chest and require the two officers to divide the charge between them.",
        effects: { treasury: -570, legitimacy: 3 },
        trust: { commons: 4, gentry: -2 },
      },
      {
        id: "hearing",
        label: "Hear both officers before payment",
        description:
          "Take the damaged wheel into evidence and order a joint account. Ralph must find another cart meanwhile.",
        effects: { treasury: 180, prosperity: -2, unrest: 2 },
        trust: { gentry: 4, commons: -3 },
      },
      {
        id: "substitute",
        label: "Give Ralph the use of a Crown cart",
        description:
          "Lend a spare cart until the claim is decided. The next household journey must hire locally.",
        effects: { prosperity: 2, legitimacy: 1 },
        trust: { commons: 3, gentry: -2 },
      },
    ],
  },
  {
    id: "winchester-token",
    title: "A token for the second household",
    petitioner: "Ralph Tanner, carrier",
    summary:
      "Village carriers ask what they should hand their families when a royal warrant carries them beyond the original hire. Two of the men cannot write their own names.",
    siteId: "wessex",
    factionId: "commons",
    advisorId: "denys",
    category: "Crown accounts",
    urgency: "Ordinary",
    follow: "winchester-purvey",
    responses: {
      pay: "The carrier received his money, but the officers still dispute which wheels came under which warrant. Other carriers want proof before their carts leave the village.",
      hearing:
        "While the officers argue over Ralph’s wheel, other carriers avoid the hiring place. The villagers ask whether a simple counter-token could spare another hearing.",
      substitute:
        "The lent cart allowed Ralph to work. The royal stable now asks for a token to track any cart handed on to a second household.",
    },
    choices: [
      {
        id: "counter",
        label: "Issue matching wooden counter-tokens",
        description:
          "Give one marked half to the carrier’s family and pass the other with the cart. The steward answers for the last handover.",
        effects: { legitimacy: 2, stability: 1 },
        trust: { commons: 4, gentry: -2 },
      },
      {
        id: "cap",
        label: "Limit hiring to one household at a time",
        description:
          "Require each new household to make a fresh bargain. A royal journey may pause while replacement carts are found.",
        effects: { unrest: -3, prosperity: -1 },
        trust: { commons: 4, merchants: -2 },
      },
    ],
  },
  {
    id: "london-tally",
    title: "A tally split on the wrong grain",
    petitioner: "Ellen Holt, executrix",
    summary:
      "One half of a tax tally matches the notches on the other until the last cut. The king’s receiver says a payment is missing. Ellen says a splinter fell away when her husband carried his half home.",
    siteId: "london",
    factionId: "merchants",
    advisorId: "bray",
    category: "Crown accounts",
    urgency: "Ordinary",
    choices: [
      {
        id: "register",
        label: "Call for the receiver’s day book",
        description:
          "Release the undisputed sum and pay a clerk to examine the last entry. The final discharge must wait.",
        effects: { treasury: -360, legitimacy: 2 },
        trust: { commons: 3, gentry: 1 },
      },
      {
        id: "compound",
        label: "Take half the disputed sum",
        description:
          "Let Ellen settle the account today. The Crown gives up the rest and the family gives up its witnesses.",
        effects: { treasury: 410, unrest: 1 },
        trust: { gentry: 3, commons: -2 },
      },
    ],
  },
  {
    id: "london-discharge",
    title: "The discharge that stayed in Westminster",
    petitioner: "Ellen Holt, executrix",
    summary:
      "A local collector has called on Ellen again for a payment the Chancellor’s clerk says was settled. The original receipt lies in Westminster, and paying for a messenger costs nearly as much as the demand.",
    siteId: "london",
    factionId: "gentry",
    advisorId: "bray",
    category: "Crown accounts",
    urgency: "Ordinary",
    follow: "london-tally",
    responses: {
      register:
        "The day book has settled the mismatch in the old tally. The provincial collector still works from his earlier list and knows nothing of the examination.",
      compound:
        "The composition is entered in the central books. Ellen’s local collector has charged the remaining half as arrears and asked her for another payment.",
    },
    choices: [
      {
        id: "copies",
        label: "Send a sealed list to the collectors",
        description:
          "Make one dispatch serve all settled claims from the last accounts. The Crown pays for the journey and the copying.",
        effects: { treasury: -460, legitimacy: 3 },
        trust: { commons: 4, gentry: 1 },
      },
      {
        id: "present",
        label: "Let a parish clerk attest a copied discharge",
        description:
          "Allow local comparison against the owner’s copy. The provincial office loses a fee and has less control over wording.",
        effects: { stability: 1, prosperity: 2 },
        trust: { commons: 3, gentry: -3 },
      },
    ],
  },
  {
    id: "oxford-loans",
    title: "A gown in the loan chest",
    petitioner: "Nicholas Brun, scholar",
    summary:
      "A scholar pledged his best gown to a college loan chest. The chest keeper wants to sell overdue pledges before moths do their work. The scholar asks what he is to wear to lecture if the gown goes.",
    siteId: "oxford",
    factionId: "church",
    advisorId: "bray",
    category: "Crown accounts",
    urgency: "Ordinary",
    season: "winter",
    choices: [
      {
        id: "extension",
        label: "Allow redemption until the next feast",
        description:
          "Give the scholar a short extension against a tutor’s pledge. The chest has less coin to lend this term.",
        effects: { unrest: -2, prosperity: -1 },
        trust: { church: 2, commons: 3 },
      },
      {
        id: "redeem",
        label: "Endow small redemptions for the winter",
        description:
          "Provide a limited Crown gift for essential clothing and reserve further loans for books and fees.",
        effects: { treasury: -530, stability: 2 },
        trust: { church: 4, commons: 2 },
      },
    ],
  },
  {
    id: "hull-arrears",
    title: "The Crown’s oldest timber bill",
    petitioner: "Katherine Page, timber yard owner",
    summary:
      "The keeper of accounts can clear one old bill or obtain a discount on three new orders. Katherine owns the yard that supplied the old order. Her own supplier will sell her no more timber except on credit.",
    siteId: "hull",
    factionId: "merchants",
    advisorId: "bray",
    category: "Crown accounts",
    urgency: "Ordinary",
    choices: [
      {
        id: "old",
        label: "Pay the oldest supplier first",
        description:
          "Clear arrears in the order in which the Crown incurred them. Forgo the discount offered by the larger houses.",
        effects: { treasury: -1240, debt: -850, legitimacy: 3 },
        trust: { commons: 4, merchants: -1 },
      },
      {
        id: "discount",
        label: "Take the new discount",
        description:
          "Keep ready cash for the bulk order. The widow waits another quarter and tells the quay what the King’s word is worth.",
        effects: { treasury: 650, legitimacy: -2, unrest: 2 },
        trust: { merchants: 4, commons: -3 },
      },
      {
        id: "divide",
        label: "Offer an immediate partial settlement",
        description:
          "Pay part in cash and acknowledge the rest under seal. The widow can buy a small supply but cannot clear her yard debt.",
        effects: { treasury: -480, debt: -300, legitimacy: 1 },
        trust: { merchants: 1, commons: 2 },
      },
    ],
  },
  {
    id: "norwich-rent",
    title: "The lease that counts empty doors",
    petitioner: "Philippa Reed, tenant of the shop rents",
    summary:
      "The farm of a row of Crown shops assumes that each pays rent. Three doorways have been bricked up behind a larger workshop. The tenant farmer asks the king which doors he is collecting on.",
    siteId: "norwich",
    factionId: "gentry",
    advisorId: "bray",
    category: "Crown accounts",
    urgency: "Ordinary",
    choices: [
      {
        id: "frontage",
        label: "Measure the occupied frontage",
        description:
          "Charge by the ground now in use. Wide shops pay more, narrow ones less, and the farmer gets a workable roll.",
        effects: { treasury: 510, legitimacy: 1 },
        trust: { gentry: 3, merchants: -2 },
      },
      {
        id: "remit",
        label: "Write down the farm until the next letting",
        description:
          "Give immediate relief against the lost rents and advertise the next lease with the new plan.",
        effects: { treasury: -430, prosperity: 3 },
        trust: { merchants: 4, gentry: -1 },
      },
      {
        id: "auction",
        label: "Let the expanded workshop bid anew",
        description:
          "Offer the whole row on a fresh lease at the current layout. The Treasury gains an entry premium, but established shopkeepers must find sureties again.",
        effects: { treasury: 940, unrest: 2 },
        trust: { merchants: 3, commons: -3 },
      },
    ],
  },
  {
    id: "shrewsbury-stable",
    title: "A night’s oats for the royal horses",
    petitioner: "Margery Hale, dairy seller",
    summary:
      "The royal stable took oats on a tally made out to the village as a whole. The collector paid the headman, but Margery supplied the oats and the headman has since died.",
    siteId: "shrewsbury",
    factionId: "commons",
    advisorId: "denys",
    category: "Crown accounts",
    urgency: "Ordinary",
    choices: [
      {
        id: "trace",
        label: "Charge the headman’s estate for the receipt",
        description:
          "Let the stable produce its tally and give Margery a claim ahead of the heirs. She must wait for administration of the estate.",
        effects: { legitimacy: 2, unrest: 1 },
        trust: { gentry: 2, commons: -2 },
      },
      {
        id: "settle",
        label: "Pay Margery and pursue the estate separately",
        description:
          "Make the supplier whole. The Crown might recover only a share of the duplicate payment.",
        effects: { treasury: -350, stability: 2 },
        trust: { commons: 4, gentry: -1 },
      },
    ],
  },
  {
    id: "lincoln-grange",
    title: "The abbey’s rent in hens",
    petitioner: "Nicholas Louth, grange bailiff",
    summary:
      "A Crown tenant owes a rent in hens to an abbey and a cash rent to the King. Sickness has emptied his henhouse. Each receiver says he should be paid first out of the same purse.",
    siteId: "lincoln",
    factionId: "church",
    advisorId: "bray",
    category: "Crown accounts",
    urgency: "Ordinary",
    choices: [
      {
        id: "defer",
        label: "Give the abbey first call this quarter",
        description:
          "Let the tenant meet the old rent and spread the Crown claim across later instalments. Ready revenue falls.",
        effects: { treasury: -380, unrest: -3 },
        trust: { church: 4, commons: 2 },
      },
      {
        id: "convert",
        label: "Offer a fixed payment for both claims",
        description:
          "Value both obligations together and let the receivers divide the cash. The abbey gives up its supply of live birds.",
        effects: { treasury: 290, legitimacy: 1 },
        trust: { gentry: 2, church: -3 },
      },
      {
        id: "inquiry",
        label: "Commission a single rental for the holding",
        description:
          "Pay to reconcile the manor and abbey rolls before either officer distrains. Recovery takes time, but the tenant can trade while the hearing sits.",
        effects: { treasury: -310, legitimacy: 3 },
        trust: { commons: 3, church: 1 },
      },
    ],
  },
  {
    id: "newcastle-farm",
    title: "Three bids for the coal dues",
    petitioner: "Gilbert Fenwick, Newcastle lighterman",
    summary:
      "The highest bidder for the dues offers coin before the seal is dry. The other two have collected dues in the port before. The keelsmen ask who will answer if the stranger charges them twice.",
    siteId: "newcastle",
    factionId: "gentry",
    advisorId: "bray",
    category: "Crown accounts",
    urgency: "Ordinary",
    choices: [
      {
        id: "highbid",
        label: "Accept the high bid on sureties",
        description:
          "Collect the first payment now and hold the sureties answerable for overcharges. The crew must prove each complaint.",
        effects: { treasury: 1420, unrest: 3, legitimacy: -1 },
        trust: { gentry: 3, commons: -3 },
      },
      {
        id: "short",
        label: "Lease in short terms to known collectors",
        description:
          "Take a smaller initial payment and renew only after the port has presented its accounts.",
        effects: { treasury: 510, legitimacy: 2 },
        trust: { commons: 3, merchants: 1 },
      },
      {
        id: "officer",
        label: "Appoint a salaried royal collector",
        description:
          "Retain direct control and pay wages while the new collection office is established.",
        effects: { treasury: -220 },
        trust: { commons: 2, gentry: -2 },
        work: {
          title: "Office for the Newcastle coal dues",
          budget: 910,
          weeks: 3,
          effects: { treasury: 1540, infrastructure: 2 },
        },
      },
    ],
  },
  {
    id: "salisbury-fee",
    title: "The King’s unpaid chorister",
    petitioner: "Cecily North, chorister’s mother",
    summary:
      "A child sang before the royal household and received a promise of a coat. The wardrobe has charged it to the chapel. The chapel has returned the bill because a coat is no part of a singer’s fee.",
    siteId: "salisbury",
    factionId: "crafts",
    advisorId: "denys",
    category: "Crown accounts",
    urgency: "Ordinary",
    choices: [
      {
        id: "coat",
        label: "Deliver the promised coat",
        description:
          "Buy it locally and charge the household that requested the performance. The chapel acknowledges the gift in its book.",
        effects: { treasury: -230, legitimacy: 2 },
        trust: { crafts: 3, commons: 2 },
      },
      {
        id: "purse",
        label: "Settle by the customary singer’s fee",
        description:
          "Pay the smaller cash fee and record that future wardrobe gifts need an officer’s mark.",
        effects: { treasury: -100, prosperity: 1, legitimacy: -1 },
        trust: { gentry: 3, commons: -2 },
      },
      {
        id: "cloth",
        label: "Use a remnant from the royal wardrobe",
        description:
          "Give the child cloth and let the family arrange the sewing. The keeper forgoes his customary claim on remnants.",
        effects: { stability: 1, legitimacy: 1 },
        trust: { commons: 3, gentry: -2 },
      },
    ],
  },
  {
    id: "bristol-receipt",
    title: "A debt due in French coin",
    petitioner: "Alys Bonet, wine factor",
    summary:
      "A Bristol merchant lent the Crown money received from Bordeaux. His bond promises the same number of crowns. Their English value has changed since the loan was made.",
    siteId: "bristol",
    factionId: "merchants",
    advisorId: "bray",
    category: "Crown accounts",
    urgency: "Ordinary",
    choices: [
      {
        id: "weight",
        label: "Pay the recorded weight in silver",
        description:
          "Honour the value of the original metal. It costs the Exchequer more than the sum first entered in pounds.",
        effects: { treasury: -1150, debt: -840, relations: 3 },
        trust: { merchants: 4, gentry: -2 },
      },
      {
        id: "sterling",
        label: "Use the original sterling account",
        description:
          "Stand by the English valuation. The merchant leaves some of the exchange loss with his French partner.",
        effects: { treasury: -680, debt: -700, relations: -2 },
        trust: { gentry: 3, merchants: -3 },
      },
      {
        id: "renew",
        label: "Extend the bond in French coin",
        description:
          "Keep cash in the chest and carry the exchange risk into a later account. The merchant asks a premium.",
        effects: { debt: 390, legitimacy: -1 },
        trust: { merchants: 2, gentry: 1 },
      },
    ],
  },
];
