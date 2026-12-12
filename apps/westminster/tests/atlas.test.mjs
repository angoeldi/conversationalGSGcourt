import assert from "node:assert/strict";
import test from "node:test";
import { ATLAS_PLACES } from "../lib/atlas.js";
import { layers, readingFor } from "../../../packages/engine/src/westminster/england/atlas-layers.js";
import { createGame } from "../../../packages/engine/src/westminster/game.js";

const seat = (id) => ATLAS_PLACES.find((p) => p.id === id);

test("map readings distinguish 1492 jurisdictions and missing opening musters", () => {
  assert.equal(readingFor(seat("calais"), "realm").valueLabel, "English Crown");
  assert.equal(
    readingFor(seat("brittany"), "realm").valueLabel,
    "Duchy of Brittany",
  );
  assert.equal(
    readingFor(seat("normandy"), "realm").valueLabel,
    "French Crown",
  );
  const reports = ATLAS_PLACES.map((p) => readingFor(p, "military"));
  assert.equal(reports.filter((r) => r.known).length, 8);
  assert.match(readingFor(seat("london"), "military").valueLabel, /4,000/);
  assert.equal(readingFor(seat("calais"), "military").known, false);
});

test("live modes follow district returns and their legend thresholds", () => {
  const { siteMetrics } = createGame();
  for (const p of ATLAS_PLACES) {
    for (const layer of ["prosperity", "unrest", "infrastructure"]) {
      const v = siteMetrics[p.id][layer];
      const { color, valueLabel, known } = readingFor(
        p,
        layer,
        siteMetrics[p.id],
      );
      assert.equal(known, true);
      assert.equal(
        color,
        layers[layer].legend[Math.min(3, Math.floor(v / 25))].color,
      );
      assert.ok(valueLabel.includes(v + " / 100"));
    }
  }
  const london = seat("london");
  assert.notEqual(
    readingFor(london, "unrest", { unrest: 24 }).color,
    readingFor(london, "unrest", { unrest: 25 }).color,
  );
  assert.equal(readingFor(london, "prosperity", {}).known, false);
});
