import { campaignSeats } from "../../../packages/engine/src/westminster/world/campaign-seats.js";
import { PROVINCES } from "../../../packages/engine/src/westminster/world/provinces.js";
import { layers, readingFor } from "../../../packages/engine/src/westminster/england/atlas-layers.js";
import { loadProvinceGeometry } from "./world/atlas-geometry.js";
import { provincePicker } from "./world/province-picker.js";

export { campaignSeats as ATLAS_PLACES };
const svgNS = "http://www.w3.org/2000/svg";
const worldWidth = 3600,
  worldHeight = 1800;
const maximumZoom = 12;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const project = (lon, lat) => [(lon + 180) * 10, (90 - lat) * 10];
const longitude = (x) => x / 10 - 180;
const latitude = (y) => 90 - y / 10;
const byId = new Map(PROVINCES.map((p) => [p.id, p]));
const capitals = new Set(campaignSeats.map((p) => p.id));
const positions = new Map(PROVINCES.map((p) => [p.id, project(p.lon, p.lat)]));
const seatX = campaignSeats.map((p) => positions.get(p.id)[0]);
const seatY = campaignSeats.map((p) => positions.get(p.id)[1]);
const seatExtent = [
  Math.min(...seatX),
  Math.min(...seatY),
  Math.max(...seatX),
  Math.max(...seatY),
];
const openingCenter = [
  (seatExtent[0] + seatExtent[2]) / 2,
  (seatExtent[1] + seatExtent[3]) / 2,
];
const openingStretch =
  1 / Math.cos((latitude(openingCenter[1]) * Math.PI) / 180);
const viewSource = "/atlas/atlas.css?v=world1";
let chartNumber = 0;
function element(name, className, text) {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function svg(name, attrs = {}, text) {
  const node = document.createElementNS(svgNS, name);
  Object.entries(attrs).forEach(([name, value]) =>
    node.setAttribute(name, String(value)),
  );
  if (text !== undefined) node.textContent = text;
  return node;
}
function rose() {
  const group = svg("g", { class: "atlas-compass", "aria-hidden": "true" });
  group.append(
    svg("circle", {
      r: 15,
      fill: "none",
      stroke: "#726948",
      "stroke-width": 0.65,
    }),
  );
  for (let i = 0; i < 8; i++) {
    const arm = svg("g", { transform: `rotate(${45 * i})` });
    const length = i % 2 ? 10 : 20,
      half = i % 2 ? 1.6 : 3.5;
    arm.append(
      svg("path", { d: `M0 0L${-half} 0L0 ${-length}Z`, fill: "#5c573e" }),
      svg("path", {
        d: `M0 0L${half} 0L0 ${-length}Z`,
        fill: "#ece4c7",
        stroke: "#5c573e",
        "stroke-width": 0.5,
      }),
    );
    group.append(arm);
  }
  group.append(
    svg("circle", { r: 2, fill: "#805a30" }),
    svg("text", { y: -24, "text-anchor": "middle" }, "N"),
  );
  return group;
}
const labels = [
  ["ENGLAND", -2.62, 54.47, "nation", -10],
  ["SCOTLAND", -3.95, 56.45, "nation", -8],
  ["FRANCE", 1.5, 48.18, "nation", -4],
  ["HOLY ROMAN EMPIRE", 11.1, 50.3, "nation", -5],
  ["CASTILE", -4.54, 40.35, "nation", -5],
  ["ARAGON", -0.78, 41.64, "nation", -7],
  ["PORTUGAL", -8.05, 39.57, "nation", -12],
  ["DENMARK", 9.39, 56.27, "nation", -6],
  ["NORWAY", 8.9, 61.3, "nation", -14],
  ["IRELAND", -8.24, 52.65, "region", -16],
  ["WALES", -3.92, 52.35, "region", -14],
  ["BRITTANY", -2.87, 48.19, "region", -4],
  ["NORMANDY", -0.26, 49.01, "region", -6],
  ["FLANDERS", 3.49, 51.05, "region", -8],
  ["IRISH SEA", -5.48, 53.31, "water", -12],
  ["English Channel", -2.04, 50.03, "channel", -6],
  ["North Sea", 2.56, 53.14, "water", -10],
  ["Bay of Biscay", -5.18, 46.98, "water", -8],
  ["Western Ocean", -16.2, 50.15, "water", -11],
  ["Baltic Sea", 18.3, 57.99, "water", -8],
  ["Mediterranean Sea", 6.25, 39.6, "water", -4],
];

const oceanLabels = [
  ["South Atlantic", -24, -26],
  ["Indian Ocean", 74, -28],
  ["South Pacific", -128, -33],
  ["North Pacific", -151, 21],
  ["Arctic Ocean", 67, 80],
];
const searchTitle = (p) =>
  p.name === p.city || !p.city ? p.name : p.city + " · " + p.name;
const coordinates = (p) =>
  Math.abs(p.lat).toFixed(2) +
  "° " +
  (p.lat < 0 ? "S" : "N") +
  " · " +
  Math.abs(p.lon).toFixed(2) +
  "° " +
  (p.lon < 0 ? "W" : "E");
const button = (label, accessible, action, className = "") => {
  const node = element("button", className, label);
  node.type = "button";
  node.title = accessible;
  node.setAttribute("aria-label", accessible);
  node.addEventListener("click", action);
  return node;
};

/** Coordinates and zoom are portable between the chamber and full atlas. */
export function mountAtlas(host, options = {}) {
  const serial = ++chartNumber;
  const chart = element(
    "section",
    "court-atlas" + (options.compact ? " atlas-compact" : ""),
  );
  chart.setAttribute("aria-label", "Campaign atlas");
  let stylesheet = document.querySelector(
    'link[rel="stylesheet"][href="' + viewSource + '"]',
  );
  if (!stylesheet) {
    stylesheet = element("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = viewSource;
    document.head.append(stylesheet);
  }

  let state = { selected: "london", regions: {}, layer: "realm", ...options };
  let camera = [...openingCenter],
    zoom = 1,
    scale = 1,
    scaleY = 1;
  let viewport = { width: 0, height: 0 },
    lastView = null,
    destroyed = false;
  let gesture = null,
    draggedAt = -Infinity;
  const pointers = new Map();
  const paths = new Map(),
    readings = new Map();
  let selectedPath,
    detail = null,
    lastRegions,
    lastLayer,
    legendSignature = "";
  let worldLocked = false;
  function restoreView(view) {
    if (
      !view ||
      ![view.longitude, view.latitude, view.zoom].every(Number.isFinite)
    )
      return;
    camera = project(view.longitude, view.latitude);
    zoom = view.zoom;
    worldLocked = view.extent === "world";
  }
  restoreView(options.view);
  const toolbar = element("div", "atlas-toolbar");
  const modes = element("div", "atlas-modes");
  modes.setAttribute("role", "group");
  modes.setAttribute("aria-label", "Map mode");
  const modeButtons = new Map();
  for (const [id, definition] of Object.entries(layers)) {
    const mode = button(
      definition.label,
      definition.label,
      () => {
        if (state.layer === id) return;
        state.layer = id;
        paintState();
        draw();
        state.onLayer?.(id);
      },
      "atlas-mode",
    );
    mode.title = definition.description;
    modes.append(mode);
    modeButtons.set(id, mode);
  }
  const atlasTools = element("div", "atlas-tools");
  const finder = provincePicker(PROVINCES, (id) => select(id, true));
  const extents = element("div", "atlas-extents");
  extents.setAttribute("role", "group");
  extents.setAttribute("aria-label", "Chart extent");
  const england = button("England", "Fit campaign seats", reset);
  const world = button("World", "Show whole world", showWorld);
  extents.append(england, world);
  toolbar.append(modes);
  atlasTools.append(finder, extents);

  const screen = element("div", "atlas-screen");
  const map = svg("svg", {
    role: "group",
    tabindex: "0",
    "aria-label":
      "World province map. Select land to inspect a province. Arrow keys pan, plus and minus zoom, and Home fits the campaign.",
  });
  const geography = svg("g", { class: "atlas-geography" });
  const sea = svg("rect", {
    width: worldWidth,
    height: worldHeight,
    fill: "#c7d8d1",
  });
  const base = svg("image", {
    href: "/atlas/world.webp",
    width: worldWidth,
    height: worldHeight,
    preserveAspectRatio: "none",
    "pointer-events": "none",
  });
  // Both local assets use bounds in longitude/latitude. The drawn sheet
  // stretches to the same projection as the world relief and province paths.
  const regional = svg("image", {
    href: "/atlas/western-europe.svg",
    x: 1540,
    y: 260,
    width: 510,
    height: 280,
    preserveAspectRatio: "none",
    "pointer-events": "none",
  });
  const areas = svg("g", { class: "atlas-provinces", "fill-rule": "evenodd" });
  const outline = svg("path", {
    class: "atlas-province-outline",
    "pointer-events": "none",
    "aria-hidden": "true",
    "vector-effect": "non-scaling-stroke",
  });
  geography.append(sea, base, regional, areas, outline);
  const labelsLayer = svg("g", {
    "aria-hidden": "true",
    "pointer-events": "none",
  });
  const towns = svg("g", { "aria-hidden": "true", class: "atlas-settlements" });
  const compass = rose();
  const scaleBar = svg("g", {
    class: "atlas-scale",
    "aria-hidden": "true",
    "pointer-events": "none",
  });
  const scalePath = svg("path", {
    fill: "none",
    stroke: "#5f604a",
    "stroke-width": 1,
  });
  const scaleText = svg("text", { y: -5 }, "");
  scaleBar.append(scalePath, scaleText);
  map.append(geography, labelsLayer, towns, compass, scaleBar);
  const chartLabels = [
    ...labels,
    ...oceanLabels.map(([name, lon, lat]) => [name, lon, lat, "ocean", 0]),
  ].map(([name, lon, lat, kind, rotation]) => {
    const node = svg(
      "text",
      {
        class: "atlas-label atlas-" + (kind === "ocean" ? "water" : kind),
        "text-anchor": "middle",
      },
      name,
    );
    labelsLayer.append(node);
    return { name, pos: project(lon, lat), kind, rotation, node };
  });

  const controls = element("div", "atlas-navigation");
  const zin = button("+", "Zoom in", () => magnify(zoom * 1.6));
  const zout = button("−", "Zoom out", () => magnify(zoom / 1.6));
  const zoomValue = element("span", "atlas-zoom-value", "100%");
  zoomValue.title = "Zoom relative to all campaign seats";
  controls.append(zin, zout, zoomValue);
  const loading = element("div", "atlas-loading");
  loading.setAttribute("role", "status");
  screen.append(map, controls, loading);

  const key = element("div", "atlas-key");
  const explanation = element("p", "atlas-layer-description");
  const readout = element("div", "atlas-readout");
  readout.setAttribute("aria-live", "polite");
  const inspect = button(
    "Province record",
    "Open province record",
    () => state.onInspect?.(state.selected),
    "atlas-open-record",
  );
  inspect.hidden = !options.onInspect;
  const index = element("div", "atlas-index");
  index.append(readout, inspect);
  const source = element("div", "atlas-credit");
  const sourceLink = element("a", "", "Natural Earth");
  sourceLink.href = "https://www.naturalearthdata.com/about/terms-of-use/";
  sourceLink.target = "_blank";
  sourceLink.rel = "noopener noreferrer";
  source.append("Coasts and relief · ", sourceLink);
  chart.append(toolbar, atlasTools, screen, key, explanation, index, source);
  host.replaceChildren(chart);

  let pathVersion = 0;
  async function openGeometry() {
    const attempt = ++pathVersion;
    loading.hidden = false;
    loading.replaceChildren(
      document.createTextNode("Opening the province chart…"),
    );
    try {
      const data = await loadProvinceGeometry();
      if (destroyed || attempt !== pathVersion) return;
      const fragment = document.createDocumentFragment();
      for (const item of data.provinces) {
        if (!byId.has(item.id) || !item.d) continue;
        const path = svg("path", {
          id: "court-area-" + serial + "-" + item.id,
          class: "atlas-province",
          "data-province": item.id,
          "data-place": item.id,
          "vector-effect": "non-scaling-stroke",
          role: "button",
          tabindex: "-1",
          d: item.d,
        });
        const title = svg("title");
        path.append(title);
        paths.set(item.id, { item, path, title });
        fragment.append(path);
      }
      areas.replaceChildren(fragment);
      loading.hidden = true;
      lastLayer = null;
      detail = null;
      paintState();
      draw();
    } catch {
      if (destroyed || attempt !== pathVersion) return;
      loading.replaceChildren(
        document.createTextNode("The province chart could not be loaded. "),
        button("Retry", "Retry the province chart", openGeometry),
      );
    }
  }
  function fitScale() {
    return Math.min(
      Math.max(1, viewport.width - 64) / (seatExtent[2] - seatExtent[0]),
      Math.max(1, viewport.height - 56) /
        ((seatExtent[3] - seatExtent[1]) * openingStretch),
    );
  }
  function minimumZoom() {
    return (
      Math.min(
        Math.max(1, viewport.width - 8) / worldWidth,
        Math.max(1, viewport.height - 8) / worldHeight,
      ) / fitScale()
    );
  }
  // A worldwide plate carrée sheet gradually adopts the local latitude as
  // its standard parallel at regional scales, preserving the outline of England.
  function yStretch(z, y) {
    const local = 1 / Math.cos((clamp(latitude(y), -64, 64) * Math.PI) / 180);
    const blend = clamp((z - minimumZoom()) / 0.45, 0, 1);
    return 1 + blend * (local - 1);
  }
  function toScreen([x, y]) {
    return [
      (x - camera[0]) * scale + viewport.width / 2,
      (y - camera[1]) * scaleY + viewport.height / 2,
    ];
  }
  function boundCenter(value, radius, extent) {
    return radius * 2 >= extent
      ? extent / 2
      : clamp(value, radius, extent - radius);
  }
  function reset() {
    worldLocked = false;
    camera = [...openingCenter];
    zoom = 1;
    draw();
  }
  function showWorld() {
    worldLocked = true;
    camera = [worldWidth / 2, worldHeight / 2];
    draw();
  }
  function publishView() {
    const snapshot = {
      longitude: longitude(camera[0]),
      latitude: latitude(camera[1]),
      zoom,
    };
    if (worldLocked) snapshot.extent = "world";
    if (
      lastView &&
      lastView.longitude === snapshot.longitude &&
      lastView.latitude === snapshot.latitude &&
      lastView.zoom === zoom &&
      lastView.extent === snapshot.extent
    )
      return;
    lastView = snapshot;
    state.onView?.(snapshot);
  }
  function centreAt(worldX, worldY, x, y, newZoom) {
    zoom = newZoom;
    const sx = fitScale() * zoom;
    const dy = y - viewport.height / 2;
    // The selected latitude changes the vertical scale slightly. Solve the
    // anchor latitude so scrolling continues to track the same patch of land.
    let cy = camera[1];
    for (let i = 0; i < 4; i++) cy = worldY - dy / (sx * yStretch(zoom, cy));
    camera = [worldX - (x - viewport.width / 2) / sx, cy];
  }
  function magnify(
    nextZoom,
    anchorX = viewport.width / 2,
    anchorY = viewport.height / 2,
  ) {
    const nz = clamp(nextZoom, minimumZoom(), maximumZoom);
    if (nz === zoom) return false;
    worldLocked = nz === minimumZoom();
    if (worldLocked) {
      showWorld();
      return true;
    }
    centreAt(
      camera[0] + (anchorX - viewport.width / 2) / scale,
      camera[1] + (anchorY - viewport.height / 2) / scaleY,
      anchorX,
      anchorY,
      nz,
    );
    draw();
    return true;
  }
  function revealPlace(id, focus = false) {
    const pos = paths.get(id)?.item.labelPoint || positions.get(id);
    if (!pos) return;
    if (focus) {
      worldLocked = false;
      camera = [...pos];
      const box = paths.get(id)?.item.focusBounds;
      if (box && viewport.width) {
        const spanX = Math.max(
          1,
          2 * Math.max(pos[0] - box[0], box[2] - pos[0]),
        );
        const spanY = Math.max(
          1,
          2 * Math.max(pos[1] - box[1], box[3] - pos[1]),
        );
        const fit =
          Math.min(
            (viewport.width * 0.78) / spanX,
            (viewport.height * 0.76) / (spanY * yStretch(1, pos[1])),
          ) / fitScale();
        zoom = clamp(fit, minimumZoom() * 1.2, capitals.has(id) ? 3 : 2.3);
      } else zoom = Math.max(zoom, capitals.has(id) ? 1 : 0.4);
      return;
    }
    const [x, y] = toScreen(pos);
    if (
      x < 12 ||
      y < 12 ||
      x > viewport.width - 12 ||
      y > viewport.height - 12
    ) {
      worldLocked = false;
      camera = [...pos];
    }
  }
  function select(id, focus = false) {
    if (!byId.has(id)) return;
    state.selected = id;
    if (focus) revealPlace(id, true);
    paintState();
    draw();
    state.onSelect?.(id);
  }
  function legendItem(color, label) {
    const item = element("span", "atlas-key-item", label);
    const swatch = element("i");
    swatch.style.backgroundColor = color;
    item.prepend(swatch);
    return item;
  }
  // The political key follows the current map window. With many polities,
  // clicking any area also gives the exact association recorded for its seat.
  function legendInView(visiblePlaces) {
    const layer = state.layer;
    let entries = layers[layer].legend;
    if (layer === "realm") {
      const counts = new Map();
      for (const p of visiblePlaces) {
        const value = readings.get(p.id);
        if (!value || !value.known) continue;
        const count = counts.get(value.valueLabel) || {
          n: 0,
          color: value.color,
          label: value.valueLabel,
        };
        count.n++;
        counts.set(count.label, count);
      }
      entries = [...counts.values()]
        .sort((a, b) => b.n - a.n || a.label.localeCompare(b.label))
        .slice(0, 4);
      const picked = readings.get(state.selected);
      if (picked && !entries.some((e) => e.label === picked.valueLabel))
        entries.push({ color: picked.color, label: picked.valueLabel });
    }
    const sig =
      layer + "|" + entries.map((v) => v.label + "@" + v.color).join("|");
    if (sig === legendSignature) return;
    legendSignature = sig;
    key.replaceChildren(
      ...entries.map(({ color, label }) => legendItem(color, label)),
    );
  }
  function paintState() {
    if (!byId.has(state.selected)) state.selected = "london";
    if (!Object.hasOwn(layers, state.layer)) state.layer = "realm";
    const layer = state.layer;
    chart.dataset.layer = layer;
    for (const [id, btn] of modeButtons)
      btn.setAttribute("aria-pressed", String(id === layer));
    explanation.textContent = layers[layer].description;
    if (layer !== lastLayer || lastRegions !== state.regions) {
      for (const p of PROVINCES) {
        const value = readingFor(p, layer, state.regions?.[p.id]);
        readings.set(p.id, value);
        const feature = paths.get(p.id);
        if (!feature) continue;
        const text = searchTitle(p) + ", " + value.valueLabel;
        feature.path.setAttribute("fill", value.color);
        feature.path.classList.toggle("atlas-no-return", !value.known);
        feature.path.setAttribute("aria-label", text);
        feature.title.textContent = text;
      }
      lastLayer = layer;
      lastRegions = state.regions;
    }
    if (selectedPath) {
      selectedPath.setAttribute("aria-pressed", "false");
      selectedPath.setAttribute("tabindex", "-1");
    }
    const found = paths.get(state.selected);
    selectedPath = found?.path;
    if (selectedPath) {
      selectedPath.setAttribute("aria-pressed", "true");
      selectedPath.setAttribute("tabindex", "0");
      outline.setAttribute("d", selectedPath.getAttribute("d"));
    }
    const p = byId.get(state.selected),
      reading = readings.get(p.id);
    const summary = element("div", "atlas-site-info");
    summary.append(
      element("strong", "", p.name),
      element(
        "span",
        "",
        [p.city !== p.name && p.city, p.region].filter(Boolean).join(" · "),
      ),
    );
    const stats = element("div", "atlas-site-stats");
    stats.append(
      element("strong", "", reading.valueLabel),
      element("span", "", coordinates(p)),
    );
    readout.replaceChildren(summary, stats);
    inspect.hidden = !state.onInspect;
  }
  const townNodes = new Map();
  function drawLabels(sitesInView) {
    const { width, height } = viewport,
      small = width < 460;
    const occupied = [
      {
        l: width - controls.offsetWidth - 18,
        r: width,
        t: 0,
        b: controls.offsetHeight + 18,
      },
      { l: 5, r: 50, t: 5, b: 55 },
      { l: 8, r: 93, t: height - 33, b: height },
    ];
    const overlaps = (b) =>
      occupied.some(
        (o) => b.l < o.r + 3 && b.r + 3 > o.l && b.t < o.b + 2 && b.b + 2 > o.t,
      );
    const fits = (b) =>
      b.l > 2 && b.r < width - 2 && b.t > 1 && b.b < height - 2 && !overlaps(b);
    const id = state.selected;
    const candidates = sitesInView.filter(
      ({ place }) =>
        place.id === id ||
        (place.city && zoom >= (place.kind === "campaign" ? 0.36 : 0.45)),
    );
    candidates.sort(
      (a, b) =>
        Number(b.place.id === id) - Number(a.place.id === id) ||
        Number(capitals.has(b.place.id)) - Number(capitals.has(a.place.id)) ||
        a.place.name.localeCompare(b.place.name),
    );
    const retained = new Set();
    const dots = [];
    const dotSpacing = zoom < 0.75 ? 18 : 12;
    for (const item of candidates) {
      const { place, x, y } = item,
        selected = place.id === id;
      if (
        !selected &&
        dots.some((p) => Math.hypot(x - p.x, y - p.y) < dotSpacing)
      )
        continue;
      if (x < 1 || y < 1 || x > width - 1 || y > height - 1) continue;
      const b = { l: x - 3, r: x + 3, t: y - 3, b: y + 3 };
      if (!selected && overlaps(b)) continue;
      dots.push(item);
      occupied.push(b);
      retained.add(place.id);
      let label = townNodes.get(place.id);
      if (!label) {
        const node = svg("g", { class: "atlas-site", "data-centre": place.id });
        const dot = svg("circle", { class: "atlas-centre-dot", r: 2.3 });
        const name = svg(
          "text",
          { class: "atlas-place-label", "pointer-events": "none" },
          place.city || place.name,
        );
        node.append(dot, name);
        towns.append(node);
        label = { node, dot, name };
        townNodes.set(place.id, label);
      }
      label.node.setAttribute("transform", "translate(" + x + " " + y + ")");
      label.node.classList.toggle("atlas-current", selected);
      label.dot.setAttribute("r", selected ? 3.8 : 2.3);
    }
    for (const [key, n] of townNodes)
      if (!retained.has(key)) {
        n.node.remove();
        townNodes.delete(key);
      }
    for (const { place, x, y } of dots) {
      const { name } = townNodes.get(place.id),
        text = place.city || place.name;
      const font = small ? 11 : 12,
        w = text.length * font * 0.55 + 3;
      let placed = false;
      for (const [dx, dy, left] of [
        [7, -5, false],
        [-7, -5, true],
        [7, 12, false],
        [-7, 12, true],
        [7, 4, false],
        [-7, 4, true],
      ]) {
        const b = {
          l: left ? x + dx - w : x + dx,
          r: left ? x + dx : x + dx + w,
          t: y + dy - font,
          b: y + dy + 3,
        };
        if (!fits(b)) continue;
        name.setAttribute("text-anchor", left ? "end" : "start");
        name.setAttribute("x", dx);
        name.setAttribute("y", dy);
        name.setAttribute("font-size", font);
        occupied.push(b);
        placed = true;
        break;
      }
      name.style.display = placed ? "" : "none";
    }
    for (const { node, pos, rotation, kind, name } of chartLabels) {
      const [x, y] = toScreen(pos);
      const size =
        kind === "nation" ? (small ? 13 : 17) : kind === "channel" ? 14 : 12;
      const half = name.length * size * (kind === "nation" ? 0.43 : 0.32);
      const tilt = Math.abs(Math.sin((rotation * Math.PI) / 180)) * half;
      const threshold =
        kind === "region"
          ? 0.75
          : kind === "nation"
            ? 0.13
            : kind === "ocean"
              ? 0
              : 0.2;
      let visible = false;
      if (zoom >= threshold && x > 0 && x < width && y > 0 && y < height) {
        for (const off of [0, -8, 8]) {
          const b = {
            l: x - half,
            r: x + half,
            t: y + off - size - tilt,
            b: y + off + tilt + 2,
          };
          if (!fits(b)) continue;
          node.setAttribute(
            "transform",
            "translate(" + x + " " + (y + off) + ") rotate(" + rotation + ")",
          );
          node.setAttribute("font-size", size);
          occupied.push(b);
          visible = true;
          break;
        }
      }
      node.style.display = visible ? "" : "none";
    }
  }
  function draw() {
    if (!viewport.width || !viewport.height) return;
    const { width, height } = viewport,
      min = minimumZoom();
    if (worldLocked) {
      zoom = min;
      camera = [worldWidth / 2, worldHeight / 2];
    }
    zoom = clamp(zoom, min, maximumZoom);
    scale = fitScale() * zoom;
    scaleY = scale * yStretch(zoom, camera[1]);
    camera[0] = boundCenter(camera[0], width / (2 * scale), worldWidth);
    camera[1] = boundCenter(camera[1], height / (2 * scaleY), worldHeight);
    const [ox, oy] = toScreen([0, 0]);
    geography.setAttribute(
      "transform",
      "translate(" + ox + " " + oy + ") scale(" + scale + " " + scaleY + ")",
    );
    regional.style.opacity = String(clamp((zoom - 0.22) / 0.25, 0, 1));
    const level = zoom >= 0.38;
    if (detail !== level) {
      for (const { item, path } of paths.values())
        path.setAttribute("d", level ? item.d : item.overviewD || item.d);
      detail = level;
    }
    if (selectedPath) outline.setAttribute("d", selectedPath.getAttribute("d"));
    map.setAttribute("viewBox", "0 0 " + width + " " + height);
    chart.dataset.scale =
      zoom < 0.2 ? "world" : zoom < 0.65 ? "regional" : "local";
    const visible = [];
    for (const place of PROVINCES) {
      const pos =
        paths.get(place.id)?.item.labelPoint || positions.get(place.id);
      const [x, y] = toScreen(pos);
      if (x >= 0 && y >= 0 && x <= width && y <= height)
        visible.push({ place, x, y });
    }
    drawLabels(visible);
    legendInView(visible.map((s) => s.place));
    compass.setAttribute(
      "transform",
      "translate(28 40) scale(" + (width < 420 ? 0.65 : 0.82) + ")",
    );
    scaleBar.setAttribute("transform", "translate(15 " + (height - 13) + ")");
    const kmPerPixel =
      (111.32 *
        Math.cos((clamp(latitude(camera[1]), -85, 85) * Math.PI) / 180)) /
      (10 * scale);
    const rough = 75 * kmPerPixel,
      unit = 10 ** Math.floor(Math.log10(rough));
    const km = (rough >= 5 * unit ? 5 : rough >= 2 * unit ? 2 : 1) * unit;
    const length = km / kmPerPixel;
    scaleText.textContent = km.toLocaleString("en-GB") + " km";
    scalePath.setAttribute(
      "d",
      "M0 -3v3h" + length + "v-3M" + length / 2 + " 0v-2",
    );
    zin.disabled = zoom >= maximumZoom;
    zout.disabled = zoom <= min + 0.00000001;
    zoomValue.textContent = Math.round(zoom * 100) + "%";
    england.setAttribute(
      "aria-pressed",
      String(
        zoom === 1 &&
          Math.hypot(
            camera[0] - openingCenter[0],
            camera[1] - openingCenter[1],
          ) < 0.001,
      ),
    );
    world.setAttribute("aria-pressed", String(worldLocked || zout.disabled));
    publishView();
  }
  map.addEventListener("click", (event) => {
    if (performance.now() - draggedAt < 220) return;
    const target = event.target.closest("[data-province],[data-centre]");
    if (target) select(target.dataset.province || target.dataset.centre);
  });
  areas.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const id = event.target.getAttribute("data-province");
    if (!id) return;
    event.preventDefault();
    event.stopPropagation();
    select(id);
  });
  map.addEventListener(
    "wheel",
    (event) => {
      if (!event.deltaY) return;
      const box = map.getBoundingClientRect();
      const units =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? viewport.height
            : 1;
      const pinching = event.ctrlKey || event.metaKey;
      const delta = clamp(
        event.deltaY * units * (pinching ? 0.01 : 0.0035),
        -1,
        1,
      );
      const changed = magnify(
        zoom * Math.exp(-delta),
        event.clientX - box.left,
        event.clientY - box.top,
      );
      // At either extent a plain wheel continues scrolling the page. A
      // trackpad pinch belongs to the map throughout, including at the limit.
      if (changed || pinching) event.preventDefault();
    },
    { passive: false },
  );
  function pointerPosition(event) {
    const rect = map.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  }
  function contactGeometry() {
    const [a, b] = pointers.values();
    if (!b) return { x: a[0], y: a[1], span: 0 };
    return {
      x: (a[0] + b[0]) / 2,
      y: (a[1] + b[1]) / 2,
      span: Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])),
    };
  }
  function beginGesture(moving = false) {
    if (!pointers.size) {
      gesture = null;
      map.classList.remove("atlas-dragging");
      return;
    }
    const { x, y, span } = contactGeometry();
    gesture = {
      x,
      y,
      span,
      zoom,
      moved: moving || Boolean(span),
      worldX: camera[0] + (x - viewport.width / 2) / scale,
      worldY: camera[1] + (y - viewport.height / 2) / scaleY,
    };
  }
  map.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || pointers.size >= 2) return;
    pointers.set(event.pointerId, pointerPosition(event));
    beginGesture();
    if (pointers.size === 2) {
      for (const id of pointers.keys()) map.setPointerCapture(id);
      map.classList.add("atlas-dragging");
    }
  });
  map.addEventListener("pointermove", (event) => {
    if (!gesture || !pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, pointerPosition(event));
    const { x, y, span } = contactGeometry();
    if (!gesture.moved && Math.hypot(x - gesture.x, y - gesture.y) < 5) return;
    if (!gesture.moved) {
      map.setPointerCapture(event.pointerId);
      map.classList.add("atlas-dragging");
    }
    gesture.moved = true;
    if (gesture.span && span)
      zoom = clamp(
        (gesture.zoom * span) / gesture.span,
        minimumZoom(),
        maximumZoom,
      );
    if (gesture.span && zoom <= minimumZoom()) {
      showWorld();
      return;
    }
    worldLocked = false;
    centreAt(gesture.worldX, gesture.worldY, x, y, zoom);
    draw();
  });
  function endGesture(event) {
    if (!pointers.delete(event.pointerId)) return;
    const moved = gesture?.moved;
    if (moved) draggedAt = performance.now();
    if (map.hasPointerCapture(event.pointerId))
      map.releasePointerCapture(event.pointerId);
    beginGesture(moved);
  }
  map.addEventListener("pointerup", endGesture);
  map.addEventListener("pointercancel", endGesture);
  map.addEventListener("pointerleave", (event) => {
    if (!map.hasPointerCapture(event.pointerId)) endGesture(event);
  });
  map.addEventListener("lostpointercapture", (event) => {
    if (event.target === map && !map.hasPointerCapture(event.pointerId))
      endGesture(event);
  });
  map.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const arrows = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    if (arrows[event.key]) {
      event.preventDefault();
      const [x, y] = arrows[event.key];
      worldLocked = false;
      camera = [camera[0] + (x * 44) / scale, camera[1] + (y * 44) / scaleY];
      draw();
    }
    if (["+", "=", "-"].includes(event.key)) {
      event.preventDefault();
      magnify(zoom * (event.key === "-" ? 2 / 3 : 1.5));
    }
    if (event.key === "Home") {
      event.preventDefault();
      reset();
    }
  });
  let resizeFrame = 0;
  function resize() {
    resizeFrame = 0;
    if (!stylesheet.sheet) return;
    const rect = screen.getBoundingClientRect();
    const width = Math.round(rect.width),
      height = Math.round(rect.height);
    if (
      width < 1 ||
      height < 1 ||
      (viewport.width === width && viewport.height === height)
    )
      return;
    viewport = { width, height };
    draw();
    if (pointers.size) beginGesture(gesture?.moved);
  }
  const observer = new ResizeObserver(() => {
    if (!resizeFrame) resizeFrame = requestAnimationFrame(resize);
  });
  observer.observe(screen);
  stylesheet.addEventListener("load", resize);
  paintState();
  if (options.focusSelected) revealPlace(state.selected, true);
  resize();
  openGeometry();
  return {
    update(next = {}) {
      if (next.view) restoreView(next.view);
      if (
        next.focusSelected ||
        (next.selected && next.selected !== state.selected)
      )
        revealPlace(next.selected ?? state.selected, next.focusSelected);
      state = { ...state, ...next };
      paintState();
      draw();
    },
    destroy() {
      destroyed = true;
      observer.disconnect();
      stylesheet.removeEventListener("load", resize);
      cancelAnimationFrame(resizeFrame);
      chart.remove();
    },
  };
}
