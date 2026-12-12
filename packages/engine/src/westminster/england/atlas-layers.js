import { localAccounts } from "../world/local-accounts.js";

const unrecorded = { color: "#a49f91", label: "Unrecorded" };
const tradeAccount = { color: "#b08c4c", label: "Local trade account" };
const jurisdictions = {
  England: { color: "#943e32", label: "English Crown" },
  France: { color: "#315d80", label: "French Crown" },
  "Duchy of Brittany": { color: "#67466e", label: "Duchy of Brittany" },
};

const polityColors = {
  "English Crown": "#943e32",
  "French Crown": "#315d80",
  "Duchy of Brittany": "#67466e",
  "Scottish Crown": "#63547e",
  "Burgundian Netherlands": "#a77941",
  "Crown of Castile": "#ad744b",
  "Crown of Aragon": "#bc9749",
  "Portuguese Crown": "#54836e",
  "Ottoman Empire": "#778350",
  "Mamluk Sultanate": "#899861",
  "Ming dynasty": "#af6552",
  "Inca Empire": "#ad8645",
};
const inkColors = [
  "#927e5b",
  "#769477",
  "#ab7668",
  "#899fb0",
  "#b79969",
  "#749f9a",
  "#a38ca1",
  "#a1a571",
  "#b28e80",
  "#80969b",
  "#859178",
  "#aa9769",
  "#8c81a0",
  "#ac8962",
  "#8a9da8",
  "#9f8074",
];
function polityColor(name) {
  if (Object.hasOwn(polityColors, name)) return polityColors[name];
  let hash = 0;
  for (const char of name)
    hash = (Math.imul(31, hash) + char.charCodeAt(0)) >>> 0;
  return inkColors[hash % inkColors.length];
}

// Province snapshots from the original England scenario, dated 1 August 1492.
// Figures belong to the whole named district; absent districts have no estimate.
const openingGarrisons = {
  london: 4000,
  kent: 2200,
  wessex: 2600,
  york: 2400,
  cornwall: 1800,
  paris: 5200,
  normandy: 3000,
  brittany: 2400,
};

const scoreBands = ["0–24", "25–49", "50–74", "75–100"];
function scoreLegend(colors) {
  return colors.map((color, i) => ({ color, label: scoreBands[i] }));
}

export const layers = {
  realm: {
    label: "Political",
    description:
      "Colour shows the affiliation at the centre in 1492. The outlines are game provinces.",
    legend: Object.values(jurisdictions),
  },
  prosperity: {
    label: "Economic",
    description:
      "The court’s accounts measure prosperity out of 100. Ochre marks a local account of trade or production.",
    legend: [
      ...scoreLegend(["#d8cda1", "#a5af77", "#588566", "#205744"]),
      tradeAccount,
      unrecorded,
    ],
    measure: "Prosperity",
  },
  military: {
    label: "Military",
    description:
      "District garrisons estimated in the opening scenario, 1 August 1492.",
    legend: [
      { color: "#cbacb7", label: "Under 2,000" },
      { color: "#a17a90", label: "2,000–2,999" },
      { color: "#825474", label: "3,000–3,999" },
      { color: "#583554", label: "4,000 or more" },
      unrecorded,
    ],
  },
  unrest: {
    label: "Unrest",
    description: "Local discontent in this sitting, out of 100.",
    legend: [
      ...scoreLegend(["#b5b697", "#d4a358", "#bc6840", "#8a312d"]),
      unrecorded,
    ],
    measure: "Unrest",
  },
  infrastructure: {
    label: "Works",
    description:
      "Condition of district roads, quays and other works, out of 100.",
    legend: [
      ...scoreLegend(["#c9c5ae", "#96a8a5", "#5d8a98", "#365a77"]),
      unrecorded,
    ],
    measure: "Works",
  },
};

export function readingFor(place, layer, metrics) {
  const definition = layers[layer];
  if (layer === "realm") {
    const polity = place.polity ?? jurisdictions[place.crown]?.label;
    return {
      color: polity ? polityColor(polity) : unrecorded.color,
      valueLabel: polity ?? "Affiliation unrecorded",
      symbolScale: 0,
      known: !!polity,
    };
  }
  if (layer === "military") {
    const figure = openingGarrisons[place.id];
    if (figure === undefined) {
      return {
        color: unrecorded.color,
        valueLabel: "Muster unrecorded",
        symbolScale: 0,
        known: false,
      };
    }
    const band = figure < 2000 ? 0 : figure < 3000 ? 1 : figure < 4000 ? 2 : 3;
    return {
      color: definition.legend[band].color,
      valueLabel:
        figure.toLocaleString("en-GB") + " soldiers · opening estimate",
      symbolScale: Math.min(1, figure / 5200),
      known: true,
    };
  }
  const value = metrics?.[layer];
  if (
    layer === "prosperity" &&
    !Number.isFinite(value) &&
    Object.hasOwn(localAccounts, place.id)
  ) {
    return {
      color: tradeAccount.color,
      valueLabel: localAccounts[place.id].activity,
      symbolScale: 0.4,
      known: true,
    };
  }
  if (!definition || !Number.isFinite(value)) {
    return {
      color: unrecorded.color,
      valueLabel: "No district return",
      symbolScale: 0,
      known: false,
    };
  }
  const score = Math.max(0, Math.min(100, value));
  const band = Math.min(3, Math.floor(score / 25));
  return {
    color: definition.legend[band].color,
    valueLabel: definition.measure + " " + score + " / 100",
    symbolScale: score / 100,
    known: true,
  };
}
