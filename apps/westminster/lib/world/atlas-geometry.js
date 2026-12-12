import { PROVINCES } from "../../../../packages/engine/src/westminster/world/provinces.js";

// A changed set of centres gets its own browser-cache entry on deployment.
let fingerprint = 0;
for (const p of PROVINCES) {
  const centre = p.id + ":" + p.lon + "," + p.lat + "|";
  for (const ch of centre)
    fingerprint = (Math.imul(fingerprint, 31) + ch.charCodeAt(0)) >>> 0;
}
const chartUrl = "/atlas/provinces-1492.json?v=" + fingerprint.toString(36);
const expectedIds = new Set(PROVINCES.map((p) => p.id));
// Both the map and the province record read the same local, immutable chart.
// Drop a failed request so the player can retry after a lost connection.
let pending;

export function loadProvinceGeometry() {
  if (!pending) {
    pending = fetch(chartUrl, {
      credentials: "same-origin",
    })
      .then(async (response) => {
        if (!response.ok)
          throw new Error("The province chart could not be loaded.");
        const chart = await response.json();
        if (
          chart.width !== 3600 ||
          chart.height !== 1800 ||
          !Array.isArray(chart.provinces) ||
          chart.provinces.length !== expectedIds.size ||
          new Set(chart.provinces.map((p) => p.id)).size !== expectedIds.size ||
          chart.provinces.some(
            (p) => !expectedIds.has(p.id) || typeof p.d !== "string" || !p.d,
          )
        ) {
          throw new Error("This province chart is incomplete.");
        }
        return chart;
      })
      .catch((error) => {
        pending = null;
        throw error;
      });
  }
  return pending;
}
