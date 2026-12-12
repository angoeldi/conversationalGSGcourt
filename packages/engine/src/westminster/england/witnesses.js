// Composite local witnesses and hearings written for the England campaign.
// These are fictional statements. Each hearing has a predetermined second exchange.
function witness(name, office, factionId, statement, question, answer) {
  return { name, office, factionId, statement, question, answer };
}

export const localRolls = {
  london: {
    circuit: "Thames & south-east",
    institution: "The customs house",
    detail:
      "A customs entry passes from ship to quay to counting table. The men who certify a sack are seldom the hands that carried it.",
    witnesses: [
      witness(
        "Agnes Soper",
        "Wharf tally keeper",
        "merchants",
        "I have thirty bales in the quay book and twenty-nine in the collector’s. The missing bale has paid for its lighterage twice.",
        "Who can identify the missing bale?",
        "The lighterman remembers a green binding. I would match his tally with the clothier’s half before troubling every bale in the shed.",
      ),
      witness(
        "Stephen Morel",
        "Porter at the wool stairs",
        "commons",
        "If the collectors keep us waiting after the tide turns, it is our backs that carry the loads the long way.",
        "What change could the wharf make this week?",
        "Hang the order of examination beside the stairs before the first boat lands. We can carry in that order without shifting every sack twice.",
      ),
    ],
  },
  bristol: {
    circuit: "West & Marches",
    institution: "The river quay",
    detail:
      "The Avon brings deep-water trade into a cramped working harbour. A missed tide can swallow the margin on a modest cargo.",
    witnesses: [
      witness(
        "Joan Packer",
        "Cooper at the quay",
        "crafts",
        "A cask of wine came apart at landing. The factor has frozen the whole yard’s payment, though the broken hoop carries another maker’s cut.",
        "How would you distinguish the casks?",
        "Turn the loose hoop over. The cut is on the inside. Give the wardens one afternoon with that hoop and the rest of us can go back to work.",
      ),
      witness(
        "David Waryn",
        "Part-owner of a wine ship",
        "merchants",
        "I can pay the quay dues today. My two partners are upriver. The collector would have a separate oath from each of us while the ship rides the mud.",
        "Whose promise would let the ship go?",
        "Take my bond against the whole entry and give my partners until market day to acknowledge their shares. The Crown then has a man it can actually find.",
      ),
    ],
  },
  norwich: {
    circuit: "East & Fens",
    institution: "The cloth market",
    detail:
      "Country spinners supply yarn to city looms. Inspection protects the Norwich cloth trade, while delays at market fall hardest on households paid by the piece.",
    witnesses: [
      witness(
        "Alice Mowe",
        "Worsted weaver",
        "crafts",
        "A cloth can be sound at either end and thin in the middle. The new inspector cuts my selvage and declares himself satisfied.",
        "What should the inspector examine?",
        "Hold the middle against a window while the ends are still on the bench. Whoever bought the yarn should stand beside him and see what he sees.",
      ),
      witness(
        "Nicholas Fenner",
        "River carrier",
        "commons",
        "The dyers have kept the common landing heaped with brushwood. A grain boat now has to unload plank by plank across their stack.",
        "Could both trades use the same landing?",
        "Let the wood arrive after the grain boats on market mornings. A painted post would do more good than a permanent keeper taking a fee.",
      ),
    ],
  },
  lincoln: {
    circuit: "East & Fens",
    institution: "The Witham wharf",
    detail:
      "Grain and wool meet the city by road and river. A ruling made uphill can have a different cost by the waterside.",
    witnesses: [
      witness(
        "Giles Rudd",
        "Bailiff to a grain manor",
        "gentry",
        "The miller pays my lord in sacks. He uses the largest sack on the estate when he takes in grain and the smallest when he brings the rent.",
        "Has the estate a standard measure?",
        "The measure in the hall is sound. Let each party fill it in the other’s sight on rent day and write the number of fillings on the same tally.",
      ),
      witness(
        "Cecily Tye",
        "Almoner’s bread keeper",
        "church",
        "Two poor households have the same mark in the bread book. Both are eating, yet only one allowance of flour is entering the bakehouse.",
        "Who can establish the two claims?",
        "Bring their neighbours to the church door together. A clerk copying one name twice is a smaller matter than one family losing its loaf.",
      ),
    ],
  },
  chester: {
    circuit: "West & Marches",
    institution: "The Dee crossing",
    detail:
      "A river port serves townspeople, country carts and travellers from across the water. No one set of toll books accounts for all three.",
    witnesses: [
      witness(
        "Ellen Fenn",
        "Tanner’s yard keeper",
        "crafts",
        "Our dressed hides are charged as raw ones at the gate. The clerk says it is too dark under the arch to tell them apart.",
        "Where can the hides be examined fairly?",
        "At the open weighing place beyond the arch. A warden may look at the flesh side there, before the pack is tied for the road.",
      ),
      witness(
        "Martin Bellot",
        "Dee ferryman",
        "commons",
        "The fee is a penny for a beast. A goose woman brought her birds in a basket and the toll keeper charged every head.",
        "What customary payment did she expect?",
        "One basket, one parcel. Ask the last three women who crossed with eggs what was counted. The answer should not depend upon a beak poking through the reeds.",
      ),
    ],
  },
  newcastle: {
    circuit: "North & Humber",
    institution: "The Tyne staith",
    detail:
      "Coal reaches waiting ships in keels down the Tyne. The agreement made on the bank has to survive weighing, loading and the tide.",
    witnesses: [
      witness(
        "Hugh Keelman",
        "Master of a river keel",
        "commons",
        "A light load in a falling tide is safe carriage, yet the factor marks it short against my crew as if we had sold the rest.",
        "What record would account for the tide?",
        "Let the shore clerk notch the loading hour beside the count. The next keel at that hour will settle whether my men were careless.",
      ),
      witness(
        "Isabel Bate",
        "Seller of salted herring",
        "merchants",
        "The barrels leak brine where they sit on a sloping quay. By the time I open one the fish at the top is dry and the customer sees only my name.",
        "What part could the town play?",
        "Give the fish sellers a level strip for inspection. A buyer can then see the brine and pay before she takes the barrel away.",
      ),
    ],
  },
  coventry: {
    circuit: "Midlands",
    institution: "The guildhall",
    detail:
      "Several crafts stand behind a single finished piece of cloth. Guild honour, wage disputes and the care of poor members arrive under the same seal.",
    witnesses: [
      witness(
        "Thomas Sley",
        "Fuller’s journeyman",
        "crafts",
        "The master is paid for a merchant’s whole piece. If it comes to us in halves he calls it two short days when he reckons our wages.",
        "Which piece of evidence would settle the reckoning?",
        "The width and length before fulling. A marked cord costs less than a court day. Let both men keep a knot in it.",
      ),
      witness(
        "Margery Saye",
        "Guild almshouse steward",
        "church",
        "A guild brother’s widow has a bed but no right to the fuel allowance in his name. I cannot warm half a chamber because the roll has lost a line.",
        "Can the guild cover the winter fuel?",
        "For this winter, yes, if its officers release the candle money already assigned to her husband. I seek a transfer, not a second gift.",
      ),
    ],
  },
  exeter: {
    circuit: "West & Marches",
    institution: "The cloth sealers",
    detail:
      "Devon cloth moves from scattered workshops through the city and down the Exe. Merchants buy on a seal that many households help to earn.",
    witnesses: [
      witness(
        "Agnes Forde",
        "Cloth packer",
        "merchants",
        "A torn wrapper has left a fine cloth along the mud. The buyer calls the whole piece spoiled before we have laid it flat.",
        "What could be salvaged?",
        "Unroll it in the guild room before sunset. Let a cutter measure the stained edge. I can find a buyer for sound cloth of the shorter width.",
      ),
      witness(
        "Edmund Cote",
        "Keeper of a parish cart",
        "church",
        "My cart brings alms grain into Exeter and returns with tiles. The toll collector sees a trade in it both ways.",
        "What exemption are you seeking?",
        "Only the inward journey, with the churchwardens’ tally of grain. Charge the tiles. They are a purchase like anyone else’s.",
      ),
    ],
  },
  oxford: {
    circuit: "Thames & south-east",
    institution: "The town and university courts",
    detail:
      "Masters, scholars, householders and traders share narrow streets and overlapping jurisdictions. The choice of who hears a complaint can decide who attends.",
    witnesses: [
      witness(
        "Robert Dale",
        "Stationer’s binder",
        "crafts",
        "The scholar has taken his book away, promising the price when he next receives money from home. My leather dresser wants silver this Friday.",
        "What security could a scholar leave?",
        "A smaller book that is his to pledge, entered by name. I have no use for an oath on a volume that belongs to his college.",
      ),
      witness(
        "Lucy Hunte",
        "Lodging-house keeper",
        "commons",
        "When a scholar breaks a shutter I must leave my kitchen to petition. The repair costs less than the dinner I lose while waiting.",
        "What would help small claims be heard?",
        "One morning for household bills with a town witness and a scholar’s proctor both present. A missing shutter can be priced at the table.",
      ),
    ],
  },
  shrewsbury: {
    circuit: "West & Marches",
    institution: "The Severn bridge",
    detail:
      "Two languages and several customary measures meet in the market. Bridge dues buy repairs, but the order of traffic decides which goods sell first.",
    witnesses: [
      witness(
        "Gwenllian Lloyd",
        "Wool factor",
        "merchants",
        "My sacks are reckoned by one weight in the uplands and another here. Each clerk insists the loss belongs to the other town.",
        "Can both clerks check the same load?",
        "Have them weigh one unopened sack together. Put both weights beside the same seal. I can reckon the rest without pretending the measures agree.",
      ),
      witness(
        "Walter Kempe",
        "Estate reeve",
        "gentry",
        "The bridge repair asks each holding for a day’s carting. The little holdings own no teams and have been marked in default.",
        "What could a small holding contribute?",
        "Let two men clear the approaches in place of a cart day, and let the overseer sign for the work as it is done.",
      ),
    ],
  },
  cambridge: {
    circuit: "East & Fens",
    institution: "The river market",
    detail:
      "The Cam carries grain, sedge and fuel to town. University households and market traders depend on the same boats and quarrel over the landing room.",
    witnesses: [
      witness(
        "Beatrice Attefen",
        "Sedge cutter",
        "commons",
        "College barges take the whole bank to land a season’s fuel. A woman with two bundles is expected to wait behind a hundred.",
        "What can be done between barge landings?",
        "Leave one narrow set of steps clear. A person carrying sedge can turn there even when a cart cannot.",
      ),
      witness(
        "Geoffrey Scole",
        "College bursar’s clerk",
        "church",
        "My master owes a boatman three journeys. In the book all three are called ‘carriage’ and one is entered in a different hand.",
        "Who has the matching receipts?",
        "The cook counted two flour loads and the gardener one load of faggots. Let each sign his own delivery before I close the account.",
      ),
    ],
  },
  hull: {
    circuit: "North & Humber",
    institution: "The haven",
    detail:
      "In the Humber, freight often changes vessel before it reaches the open sea. A tally can pass through more hands than the goods themselves.",
    witnesses: [
      witness(
        "Ralph Crosse",
        "Haven weighman",
        "merchants",
        "A sack came to me wet after the carrier had sworn its weight upriver. The buyer asks me to tell him how much of it is rain.",
        "How could risk be shared?",
        "Let the upriver tally stand for the seller, and dry a measured handful here. Both ends can see what the voyage added to the weight.",
      ),
      witness(
        "Maud Dore",
        "Ropemaker",
        "crafts",
        "A shipmaster wants a mooring rope at once and offers good wages, but he will pay only after sailing. We should rather he tied up here to settle.",
        "Could part of the payment wait?",
        "Pay us for the hemp before the strands are laid. The wage may wait on the sale. A maker cannot twist a promise into rope.",
      ),
    ],
  },
  salisbury: {
    circuit: "Wessex & coast",
    institution: "The cathedral close",
    detail:
      "Wool, building stone and the business of the cathedral bring different kinds of traffic to Salisbury’s markets and watercourses.",
    witnesses: [
      witness(
        "William Short",
        "Cathedral works clerk",
        "church",
        "The stone has reached our gate, yet the carters ask a second day’s hire for the wait. The road was free. The yard was full.",
        "Whose accounts should carry the delay?",
        "The works yard’s. I would pay the hire this once and book a separate delivery hour for the stonecutters’ next load.",
      ),
      witness(
        "Joan Lark",
        "Dyer on the watercourse",
        "crafts",
        "My yard takes clean water on two mornings. My neighbour runs his fleeces through the channel earlier each time and calls both days his.",
        "Can the turns be made visible?",
        "A notch on the gate, cut when the market bell sounds, gives each of us a turn we can witness without hiring a watcher.",
      ),
    ],
  },
  york: {
    circuit: "North & Humber",
    institution: "The Ouse staith",
    detail:
      "River cargo and the city’s craft trades feed one another. Control of a public landing can matter more to a working household than its annual rent.",
    witnesses: [
      witness(
        "Alan Pinder",
        "Warden of a craft company",
        "crafts",
        "A young man has made a good piece and lacks the silver for his entry feast. His master would call him unfit until the tables are laid.",
        "What could the company accept in its place?",
        "Have him teach one apprentice his finishing stitch and bring the result to the common hall. We could eat a plainer supper.",
      ),
      witness(
        "Isabel Thorp",
        "Quayside grain seller",
        "merchants",
        "A company procession is keeping the horses from my sacks. I would honour the day more readily if I knew when my cart could pass.",
        "Does the procession need a different route?",
        "Keep the route. Post its hour at the stairs a day beforehand. The carters will come early to spare the horses a whole afternoon waiting.",
      ),
    ],
  },
  kent: {
    circuit: "Thames & south-east",
    institution: "The Canterbury road",
    detail:
      "Pilgrims, grain carts and shipments for the Channel ports share the roads of Kent. A modest bridge repair can concern several jurisdictions.",
    witnesses: [
      witness(
        "Alice Cole",
        "Hostel keeper on the pilgrim road",
        "commons",
        "A sick traveller stayed six nights. His parish sent a purse for four. The bed is made again, but the woman who washed the linen wants all six.",
        "How can her claim be checked?",
        "Ask the two neighbours who carried the hot water. Their account of the nights is better than a purse reckoned many miles away.",
      ),
      witness(
        "John Hatch",
        "Orchard estate steward",
        "gentry",
        "A road ditch was cleared across our orchard path. We have the carts and fruit, yet no sound crossing for either.",
        "Would the estate contribute timber?",
        "One beam and the cartage. If the parish lays the stone, I will put the timber in place before the fruit is picked.",
      ),
    ],
  },
  wessex: {
    circuit: "Wessex & coast",
    institution: "The Winchester grain market",
    detail:
      "The city’s bakers, ecclesiastical households and surrounding grain growers need storage that will last through winter.",
    witnesses: [
      witness(
        "Emma Baker",
        "Oven keeper",
        "commons",
        "My bread is weighed after cooling, the inspector’s sample while warm. At the end of the lane he calls every honest loaf too light.",
        "How should loaves from different ovens be compared?",
        "Take two from the same baking and mark the hour. Cool them together. The household buying tomorrow’s loaf deserves the same measure.",
      ),
      witness(
        "Peter Rowe",
        "Grange keeper",
        "church",
        "We can lend the town a dry loft. Its only stair goes through the servants’ sleeping room and the grain men come before dawn.",
        "What would make lending the loft practicable?",
        "A ladder in the yard and a door at the gable. Then the grain can be carried without passing through a single bedchamber.",
      ),
    ],
  },
  cornwall: {
    circuit: "Wessex & coast",
    institution: "The tin market",
    detail:
      "A small tin working can tie several households to one account. A lost week at a flooded working seldom appears in the tally of finished ingots.",
    witnesses: [
      witness(
        "Jowan Pryn",
        "Tin carrier",
        "commons",
        "My mule goes out with ingots and comes back with meal for three households. The toll man wants to value both loads in tin.",
        "Where do the two bargains take place?",
        "I deliver metal at the weighing house. The miller sells me meal half a mile away. Two places, two tallies, and very different goods.",
      ),
      witness(
        "Margaret Trevan",
        "Small tin adventurer",
        "gentry",
        "Three of us paid to drain a working. One shareholder now calls his payment a loan and asks for coin before the first metal is sold.",
        "Was the original agreement witnessed?",
        "The smith heard us divide the cost into three shares. I would have his words entered while all three of us can answer him.",
      ),
    ],
  },
  calais: {
    circuit: "Across the Channel",
    institution: "The wool staple",
    detail:
      "England holds Calais across the water. The staple brings wool, victuals and credit together, and every delay at the quay runs up somebody’s account.",
    witnesses: [
      witness(
        "Richard Fen",
        "Staple warehouse clerk",
        "merchants",
        "A mark on a bale says who owns it, not who may move it. Two factors now demand the same consignment for different ships.",
        "Which document would release the bale?",
        "The owner’s letter naming the ship. Until one appears, store the bale once and divide the charge between the rival claimants.",
      ),
      witness(
        "Katherine Lane",
        "Victualler",
        "commons",
        "I have baked for two extra crews kept here by contrary winds. The bakers cannot pay the miller with a tale about the weather.",
        "Who could certify the extra mouths?",
        "The harbour clerk has both arrivals. Let him count the days at anchor and attach the note to my flour bill.",
      ),
    ],
  },
  brittany: {
    circuit: "Across the Channel",
    institution: "The harbour at Brest",
    detail:
      "Breton merchants must weigh their old dealings across the Channel against the claims made by the French chancery.",
    witnesses: [
      witness(
        "Yvon Le Roux",
        "Breton ship’s factor",
        "merchants",
        "The English conduct names my master’s ship. Her mast went in a gale. Must the cloth stay here until the shipwright has done?",
        "What would identify the replacement vessel?",
        "Write her master’s name under mine, and let both men seal for the one cargo. Nobody is asking for a second voyage.",
      ),
      witness(
        "Anne Le Guen",
        "Sailcloth finisher",
        "crafts",
        "I marked the sailcloth by its width when it left us. The buyer writes about the length. Each of us can be right and there is still no payment.",
        "Can the buyer test the surviving cloth?",
        "He has the offcut sent as a pattern. Set it across the piece. A pattern of the right width tells us which sort was ordered.",
      ),
    ],
  },
  normandy: {
    circuit: "Across the Channel",
    institution: "The Rouen cloth market",
    detail:
      "Rouen’s merchants handle goods from both banks of the Channel. English chancery can negotiate terms here, but it cannot order the market officers about.",
    witnesses: [
      witness(
        "Perrine Aubert",
        "Cloth broker",
        "merchants",
        "The English seller offers a rebate reckoned by his pound. My buyer read our own measure. They now quarrel over a discount both agreed to give.",
        "How could the bargain be restated?",
        "Price the whole bale once, in writing. Neither man has to abandon his measure if the sum due for that bale is plain.",
      ),
      witness(
        "Colin Feret",
        "Dyer’s warden",
        "crafts",
        "My guild stamped the colour. The foreign buyer reads the stamp as a promise that the whole cloth is well woven.",
        "What exactly does the seal warrant?",
        "The dye in this piece on the day we saw it. A letter giving that limit will serve better than a larger stamp.",
      ),
    ],
  },
  paris: {
    circuit: "Across the Channel",
    institution: "The French chancery",
    detail:
      "An English letter reaches Paris by envoys, interpreters and clerks. What the King of England offers is distinct from what the French court agrees to do.",
    witnesses: [
      witness(
        "Jehan Millet",
        "Chancery copyist",
        "gentry",
        "One draft promises a reply ‘at the next fair’. My copy names no town. Both princes can wait for an answer at different fairs.",
        "What would make the promise precise?",
        "Give the town and the feast day in both copies, and let the envoys compare them aloud before either seal is warmed.",
      ),
      witness(
        "Marion Petit",
        "Agent for a charitable house",
        "church",
        "A bequest in English coin waits on our side of the water. The carrier will not give it up until his expenses appear beside the gift.",
        "What do the recipients need from the envoys?",
        "A receipt distinguishing the donor’s sum from the cost of the journey. We must account to the house for the first penny as well as the last.",
      ),
    ],
  },
};
