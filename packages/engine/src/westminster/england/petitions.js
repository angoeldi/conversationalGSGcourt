/**
 * Original historical fiction. Petitioners, hearings and economic effects are game content.
 * The following collections informed the setting and its administrative vocabulary:
 * - Trade and customs: Condon & Jones, Bristol accounts of 1475 (TNA E122/19/11)
 *   https://doi.org/10.5523/bris.1ckno39b3pd092x23o5ne4n9nq
 * - Parish, ecclesiastical and probate records: Borthwick Institute, Medieval Collections
 *   https://discover.york.ac.uk/collections/medieval/
 * - Tolls, franchise and weekly markets: Centre for Metropolitan History,
 *   Gazetteer of Markets and Fairs in England and Wales to 1516
 *   https://archives.history.ac.uk/gazetteer/fullintro.html
 */
import waters from "./waters.js";
import markets from "./markets.js";
import workshops from "./workshops.js";
import parishes from "./parishes.js";
import customs from "./customs.js";
import ports from "./ports.js";
import household from "./household.js";
import husbandry from "./husbandry.js";

export const englandPetitions = [
  ...waters,
  ...markets,
  ...workshops,
  ...parishes,
  ...customs,
  ...ports,
  ...household,
  ...husbandry,
];
