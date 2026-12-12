import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PROVINCES } from "../../../packages/engine/src/westminster/world/provinces.js";

const chart = JSON.parse(
  readFileSync(new URL("../public/atlas/provinces-1492.json", import.meta.url)),
);
const ids = new Map(chart.provinces.map((p) => [p.id, p]));
const project = (lon, lat) => [(lon + 180) * 10, (90 - lat) * 10];
const inBox = ([x, y], [l, t, r, b], delta = 0.015) =>
  x >= l - delta && x <= r + delta && y >= t - delta && y <= b + delta;

function readRings(d) {
  return [...d.matchAll(/M([^MZ]+)Z/g)].map((match) =>
    match[1].split(" ").map((pair) => pair.split(",").map(Number)),
  );
}
const coverage = new Map(chart.provinces.map((p) => [p.id, readRings(p.d)]));

// Use the SVG renderer's even-odd fill rule, allowing a rounded boundary
// coordinate for quays or lagoon seats whose label lies on the coastline.
function covers(rings, [x, y]) {
  let inside = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[i],
        [bx, by] = ring[j];
      const dx = bx - ax,
        dy = by - ay,
        length = dx * dx + dy * dy;
      const t = length
        ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length))
        : 0;
      if (Math.hypot(x - ax - t * dx, y - ay - t * dy) < 0.015) return true;
      if (ay > y !== by > y && x < ax + ((bx - ax) * (y - ay)) / (by - ay))
        inside = !inside;
    }
  }
  return inside;
}

test("every province has a land path, a local focus, and symmetric land neighbours", () => {
  assert.equal(chart.width, 3600);
  assert.equal(chart.height, 1800);
  assert.deepEqual([...ids.keys()].sort(), PROVINCES.map((p) => p.id).sort());
  for (const p of chart.provinces) {
    const rings = coverage.get(p.id);
    assert.ok(rings.length && rings.every((r) => r.length >= 3), p.id);
    assert.ok(inBox(p.labelPoint, p.focusBounds), p.id);
    assert.ok(covers(rings, p.labelPoint), p.id);
    for (const ring of rings) {
      assert.ok(
        ring.every(
          (point) => inBox(point, p.bounds) && inBox(point, [0, 0, 3600, 1800]),
        ),
        p.id,
      );
    }
    assert.equal(p.neighbors.length, new Set(p.neighbors).size, p.id);
    for (const other of p.neighbors) {
      assert.notEqual(other, p.id);
      assert.ok(ids.get(other)?.neighbors.includes(p.id), p.id + "/" + other);
    }
  }
  assert.ok(!ids.get("kent").neighbors.includes("calais"));
});

test("the Channel, open ocean and major natural lakes are outside selectable provinces", () => {
  for (const [lon, lat] of [
    [-2, 49.8],
    [-36, 25],
    [179.4, 0],
    [0, 89],
    [-88, 47.5], // Lake Superior
    [-87, 44], // Lake Michigan
    [108, 53.6], // Lake Baikal
    [32.9, -1.25], // Lake Victoria
    [31.3, 61], // Lake Ladoga
  ]) {
    const point = project(lon, lat);
    for (const p of chart.provinces) {
      if (!inBox(point, p.bounds)) continue;
      assert.ok(!covers(coverage.get(p.id), point), p.id);
      if (p.overviewD) assert.ok(!covers(readRings(p.overviewD), point), p.id);
    }
  }
  const southern = PROVINCES.find(
    (p) => p.kind === "geographic" && p.lat < -70,
  );
  assert.ok(southern);
  assert.ok(covers(coverage.get(southern.id), project(0, -85)));
});
