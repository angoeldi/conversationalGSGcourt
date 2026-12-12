// Original, fictional voices grounded in the district's period occupations.
// These are local perspectives. Only the listed correspondents exchange letters
// with Westminster. Travel times are game turns and include the return journey.
function account(activity, speaker, object, statement, questions) {
  return { activity, speaker, object, statement, questions };
}

export const localAccounts = {
  edinburgh: account(
    "Wool and hides",
    "A carter on the road to Leith",
    "The bale with two marks",
    "I carried the wool down from the burgh. The hide tied round it has its own owner. At the shore we had to find both men before the cargo could be entered.",
    [
      [
        "What delayed the cart?",
        "The packer had chalked his mark on the hide. The wool merchant's mark was inside, where the man taking delivery could not see it.",
      ],
      [
        "Who pays for the lost tide?",
        "The carter gets his hire. The man who promised delivery must buy another night under cover.",
      ],
    ],
  ),
  dublin: account(
    "Quayside carriage",
    "A porter on the Liffey",
    "A tally cut at the landing",
    "These poles mark where the casks were set down. A count taken in the warehouse cannot tell a sound cask from one that leaked on the quay.",
    [
      [
        "What does the porter record?",
        "Two strokes for the two leaking casks. The buyer may take them at another price, but he must see them before they are rolled away.",
      ],
      [
        "Why keep half a tally?",
        "The wharfinger keeps one half and the carter the other. The cuts agree even when the men remember different totals.",
      ],
    ],
  ),
  bruges: account(
    "Cloth brokerage",
    "A broker's clerk",
    "The short piece of broadcloth",
    "The packhorse brought a bolt from the staple. The first length is sound. Farther in, a dyer's mark runs across a place already cut away.",
    [
      [
        "Whose measure settles the price?",
        "We bring buyer and seller to the same bench and put the cloth against one rod. Two men using their own measures can both swear they are right.",
      ],
      [
        "Why keep the wrapper?",
        "It carries the mark under which the bolt arrived. Once it is cut into lengths a household cannot easily prove who sent the short piece.",
      ],
    ],
  ),
  antwerp: account(
    "Fair trade and exchange",
    "A host at the merchants' fair",
    "A debt falling due at the fair",
    "A man who has sold three lengths of cloth may owe his carrier before his buyer has paid him. My guest must find someone willing to take his promise at a discount.",
    [
      [
        "What stands behind the promise?",
        "A name known to the other merchants and a day of payment that all can reckon.",
      ],
      [
        "Who bears the delay?",
        "If the carrier waits, he misses another hiring. My guest offers him a smaller sum in hand and keeps the debt himself.",
      ],
    ],
  ),
  lyon: account(
    "Fairs and paper credit",
    "A fair clerk by the Saône",
    "A letter payable at the next fair",
    "One house owes another for silk. The payer's partner is already on the road. I can enter where payment will be made and who accepts the letter here.",
    [
      [
        "What goes in the margin?",
        "The place and term of payment. The same name on a letter due today and a letter due next fair does not command the same price.",
      ],
      [
        "What travels on the river?",
        "Bales and people. The writing is lighter, but a reliable carrier can be harder to find than a boat.",
      ],
    ],
  ),
  cologne: account(
    "Rhine river trade",
    "A cooper at the river landing",
    "The cask that sounded hollow",
    "The merchant heard a hollow stave and called his wine short. The wood had shrunk above the liquid. A tap with my hammer tells him where to take a closer look.",
    [
      [
        "How do you settle it?",
        "Draw off a measured vessel in front of both men. A sound is enough to raise a question, not to collect money on it.",
      ],
      [
        "Why keep the hoops?",
        "The next boat needs casks too. Sound iron will go round fresh wood when the staves themselves are past saving.",
      ],
    ],
  ),
  florence: account(
    "Wool finishing",
    "A cloth finisher",
    "A piece held back at the frame",
    "The outside of the folded piece takes the light well. Open it under the window and the nap changes halfway down. If I put my mark on it now, the buyer can bring it back to my door.",
    [
      [
        "Can the cloth still be sold?",
        "A cheaper piece has buyers. The quarrel is over sending it with a mark meant for the better grade.",
      ],
      [
        "Whose wages are waiting?",
        "The hands that washed, raised and sheared it. A merchant who holds the whole bill can leave many small households asking for their pay.",
      ],
    ],
  ),
  venice: account(
    "Glass and maritime trade",
    "A packer for a glass merchant",
    "The empty space in the chest",
    "The customer paid for a dozen glasses and thinks the straw excessive. I pack for the first time the chest strikes the side of the boat.",
    [
      [
        "Who counts before departure?",
        "Let the merchant's clerk number the pieces before I close the lid. A buyer can then report a breakage without being accused of losing a whole glass.",
      ],
      [
        "What can travel back?",
        "Paper, cloth or another merchant's letters take little room. An empty return journey makes the first cargo dearer.",
      ],
    ],
  ),
  lisbon: account(
    "Atlantic port trade",
    "A warehouse clerk on the Tagus",
    "The inward weight",
    "A sailor wants his bundle entered with the rest of the cargo. The merchant says the freight is his, but the little bundle belongs to the sailor alone.",
    [
      [
        "Why give the parcel a separate entry?",
        "When the cargo is sold, a man with a small share should be able to show which goods were his.",
      ],
      [
        "When is the weight tested?",
        "Before the goods move to separate storehouses. If the parties wait until tomorrow, they will never see the same bundles on the scale.",
      ],
    ],
  ),
  seville: account(
    "River freight",
    "A boatman's factor on the Guadalquivir",
    "A consignment in two boats",
    "The merchant sent two river boats ahead of the ship. One has reached the landing. His clerk would like me to sign for the whole consignment before the second is in sight.",
    [
      [
        "What will you sign?",
        "The count on the boat before me. When its fellow comes in, there is room for a second entry.",
      ],
      [
        "What can hold the second boat?",
        "A tide, a shoal, an argument over a towing payment. The clerk need not guess which reason before counting what he sees.",
      ],
    ],
  ),
  barcelona: account(
    "Mediterranean freight",
    "A broker near the exchange",
    "Freight for an unfinished passage",
    "A chest of cloth came ashore before its owner's intended port. Its receiver can prove where it is. The master must still show which part of the promised voyage he has performed.",
    [
      [
        "What proof is in the chest?",
        "The mark on the packing and the list made when the cloth was put aboard. Neither paper says why the ship altered its passage.",
      ],
      [
        "Who can speak to the landing?",
        "The porter and the clerk at the quay. Ask them separately how many chests came ashore.",
      ],
    ],
  ),
  granada: account(
    "Irrigated gardens",
    "A garden water keeper",
    "A turn at the channel",
    "The small gate above our rows has opened at the same hour for years. A change of rulers does not tell the next gardener when the water will reach him.",
    [
      [
        "What would settle the dispute?",
        "Bring the two gardeners to the division of the channel while water is running. They can see what a change upstream does to the lower gardens.",
      ],
      [
        "What must be mended first?",
        "The silted reach below the gate. A written turn is of little service if the water cannot get there.",
      ],
    ],
  ),
  cairo: account(
    "Caravan and river markets",
    "A weigher in a merchant's yard",
    "Two weights for one spice chest",
    "The chest arrived by one merchant's reckoning and leaves by another. I lay both weights beside the beam before either man opens the wrapping.",
    [
      [
        "What does the buyer keep?",
        "His own entry of the weight, the mark and the condition of the wrapping. Fine goods can lose much of their worth to a little water.",
      ],
      [
        "How does a distant buyer hear of it?",
        "Word passes through merchants and their partners. By the time an account crosses the sea, the goods in this yard may already be gone.",
      ],
    ],
  ),
  timbuktu: account(
    "Manuscript copying",
    "A copyist preparing a gathering",
    "A missing leaf",
    "The borrower returned the text in loose gatherings. The last words on this leaf lead straight into the wrong passage. We must find the missing leaf before my copy carries the gap into another house.",
    [
      [
        "What would you compare?",
        "A second copy held by a reader who knows the work. A neat line can still be a mistaken line.",
      ],
      [
        "What does the customer pay for?",
        "The paper, the hand and the time spent checking it. It is the checking that disappears when someone admires the finished page.",
      ],
    ],
  ),
  kilwa: account(
    "Swahili coastal trade",
    "A harbour tally keeper",
    "The landing before the tide turns",
    "The cargo is coming ashore in smaller loads. The sea decides how long we have. I keep each owner's mark with his goods until the final load can be counted.",
    [
      [
        "Why wait for the last load?",
        "Two large bundles may travel dry while a smaller one gets wet at the landing. The price is agreed on what reaches the store.",
      ],
      [
        "Which way does the news travel?",
        "A captain takes it to the next harbour. Someone returning with the other winds may carry the answer.",
      ],
    ],
  ),
  vijayanagara: account(
    "Water and market gardens",
    "A keeper of an irrigation channel",
    "The sluice above the market gardens",
    "The water in the tank looks plentiful from the bank. Downstream, the growers count how long their beds stay wet. Both accounts depend on the little opening under my feet.",
    [
      [
        "Who knows where the water stopped?",
        "Walk the channel with the growers from the last plot to receive water. A blocked branch can leave one field dry while the next is green.",
      ],
      [
        "What reaches the bazaar?",
        "Yesterday's watered beds supply today's sellers. The price of a basket tells only the last part of the story.",
      ],
    ],
  ),
  beijing: account(
    "Grain carriage",
    "A grain-store clerk",
    "The seal on the sack",
    "A cart of grain has arrived from the landing. My first business is to match the sacks to the entry the carrier brought, before porters divide them among the stores.",
    [
      [
        "What if the grain is damp?",
        "Keep those sacks together and open one before the witnesses leave. A dry measure alone cannot show how well the grain will keep.",
      ],
      [
        "Why make another tally?",
        "The boat and the cart are different loads. A storekeeper needs to know where the difference first appeared.",
      ],
    ],
  ),
  kyoto: account(
    "Textile weaving",
    "A weaver measuring a length of silk",
    "The broken thread",
    "Near the end of the bolt my shuttle caught a loose thread. I have set a tie there. Fold the cloth without it and the merchant will think the fault belongs to some other length.",
    [
      [
        "Can the piece be used?",
        "There is sound cloth on both sides. A buyer making small panels may choose this bolt precisely because it costs less.",
      ],
      [
        "Why save the sample?",
        "The man who orders again will describe the colour from memory. A little woven piece remembers it better.",
      ],
    ],
  ),
  malacca: account(
    "Monsoon entrepôt",
    "A warehouse interpreter",
    "A consignment waiting for another wind",
    "One captain brought the goods. Another will carry them on. Between the two winds they rest in our warehouse, and each owner has to recognise his own share.",
    [
      [
        "Why ask an interpreter?",
        "A word for a bundle need not mean the same weight in two ports. I have both men put one bundle on the balance.",
      ],
      [
        "Why leave the cargo here?",
        "The useful wind on one passage may be the wrong wind for the next. A dry floor can be worth as much as room aboard a ship.",
      ],
    ],
  ),
  tenochtitlan: account(
    "Lake-borne market trade",
    "A canoe carrier at Tlatelolco",
    "The basket that must stay dry",
    "Two baskets take the same space in my canoe. One holds food that can be washed at the landing. The other must stay above the spray, or its owner loses the morning's trade.",
    [
      [
        "How do you choose a landing?",
        "I ask where the seller's place is in the market. Carrying a basket across a crowded market can take longer than the last stretch by water.",
      ],
      [
        "What proves delivery?",
        "Bring the person who loaded it to the person who receives it. Both can see the covering before it is untied.",
      ],
    ],
  ),
  cusco: account(
    "Storehouses and cord records",
    "A keeper of a storehouse account",
    "The count on a cord",
    "The baskets have been counted once at the store. The cord keeps that count for us. If the load is divided on the road, those who receive the smaller shares must count them again.",
    [
      [
        "Why keep the groups separate?",
        "A total may agree while one community's share is short. The order of the cords matters along with the knots.",
      ],
      [
        "Who can explain the entry?",
        "Someone trained in keeping these accounts. A traveller who recognises the number still needs to ask what was counted.",
      ],
    ],
  ),
  "nan-madol": account(
    "Island provisioning",
    "A canoe carrier on the channels",
    "Stone, water and garden food",
    "From the water the walls look close enough to touch. A load of garden food still has to come by canoe. The passage through the channels is part of the work of feeding the people here.",
    [
      [
        "Why watch the water before loading?",
        "A heavy canoe does not draw what an empty one draws. A shallow turn that serves on the way out can catch us on the way home.",
      ],
      [
        "What do the walls tell a visitor?",
        "They show what people have built together. To learn where a household eats, follow the food and ask the people who bring it.",
      ],
    ],
  ),
  "budj-bim": account(
    "Gunditjmara aquaculture",
    "A Gunditjmara keeper of a channel",
    "A change in the water",
    "Where water moves through the lava country, our people have made channels and places to hold kooyang. Look first at how the water is running today.",
    [
      [
        "What does the channel do?",
        "It directs water and eels through the wetland. A visitor looking only at open water can miss the work in the stone.",
      ],
      [
        "Why return to the same place?",
        "A channel needs attention across seasons and generations. Knowledge of the water belongs with the people who care for it.",
      ],
    ],
  ),
};
