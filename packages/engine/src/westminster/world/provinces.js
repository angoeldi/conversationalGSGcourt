import { campaignSeats } from "./campaign-seats.js";
import { regionalGroups } from "./regional-provinces.js";
import { worldGroups } from "./world-provinces.js";
import { seatPolities } from "./province-polities.js";
import { provinceSources } from "./province-sources.js";

const campaignPolities = {
  England: "English Crown",
  France: "French Crown",
  "Duchy of Brittany": "Duchy of Brittany",
};

function provinceId(anchor) {
  return anchor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function catalogue(groups, coverage) {
  return groups.flatMap(({ region, polity, entries }) =>
    entries.map(([name, city, lat, lon, note, stableId]) => {
      const id = stableId ?? provinceId(city ?? name);
      return {
        id,
        name,
        city,
        lat,
        lon,
        note,
        region,
        polity: seatPolities[id] ?? polity,
        coverage,
        kind: city ? "town" : "geographic",
        source: provinceSources[id] ?? null,
      };
    }),
  );
}

// Names identify the local centre of a game district. Recorded affiliation
// applies at the seat; the generated province perimeter is a simulation area.
export const PROVINCES = [
  ...campaignSeats.map((p) => ({
    ...p,
    polity: campaignPolities[p.crown],
    kind: "campaign",
    coverage: "regional",
    region: ["calais", "paris", "normandy"].includes(p.id)
      ? "Northern and western France"
      : p.id === "brittany"
        ? "Brittany"
        : "England and Wales",
    source: provinceSources[p.id] ?? null,
  })),
  ...catalogue(regionalGroups, "regional"),
  ...catalogue(worldGroups, "world"),
];
