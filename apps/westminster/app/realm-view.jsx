import { useState, useEffect, useRef } from "react";
import { mountAtlas } from "../lib/atlas.js";
import { PROVINCES } from "../../../packages/engine/src/westminster/world/provinces.js";
import { availableFunds } from "../../../packages/engine/src/westminster/game.js";
import { Icon } from "./heraldry";

const money = (n) => "£" + n.toLocaleString("en-GB");
const fields = {
  treasury: [
    "Treasury",
    "The chest includes money already set aside. Better trade and works increase weekly receipts. Unrest reduces them.",
  ],
  stability: [
    "Peace at home",
    "Peace follows local order over time. Discontent, poor works and winter weigh on the realm.",
  ],
  legitimacy: [
    "Authority",
    "When your authority rises, the county receivers collect more. Each point above 65 adds £4 to weekly receipts before rounding.",
  ],
  relations: [
    "France",
    "French goodwill helps goods cross the Channel. Each point affects the weekly return by £2.50 before rounding.",
  ],
  debt: [
    "Debt",
    "A weekly shortfall adds to borrowing. Interest is charged at six per cent a year, rounded up each week.",
  ],
};
function Trends({ game, show }) {
  const [metric, set] = useState("treasury"),
    [cursor, point] = useState(null);
  const closed = game.status === "complete";
  const sequence = closed
    ? game.history
    : [...game.history, { week: game.week, ...game.stats, live: true }];
  const series = sequence.map((v) => v[metric]),
    lo = Math.min(...series),
    hi = Math.max(...series);
  const n = series.length - 1,
    i = Math.min(cursor ?? n, n);
  const fmt = (x) =>
    metric === "treasury" || metric === "debt" ? money(x) : x;
  const x = (i) => (n ? 5 + (390 * i) / n : 5),
    y = (v) => (hi === lo ? 45 : 81 - (72 * (v - lo)) / (hi - lo));
  const path = series
    .map((v, i) => (i ? "L" : "M") + x(i) + " " + y(v))
    .join(" ");
  const who = (j) =>
    sequence[j].live ? "Now" : j ? "Sitting " + sequence[j].week : "Accession";
  return (
    <div className="reign-trends">
      <div className="trend-title">
        <select
          value={metric}
          onChange={(e) => {
            set(e.target.value);
            point(null);
          }}
          aria-label="Trend to show"
        >
          {Object.entries(fields).map(([k, [title]]) => (
            <option key={k} value={k}>
              {title}
            </option>
          ))}
        </select>
        <span aria-live="polite">
          {who(i)} <strong>{fmt(series[i])}</strong>
        </span>
      </div>
      <div className="trend-plot">
        <svg
          viewBox="0 0 400 90"
          preserveAspectRatio="none"
          role="img"
          aria-label={
            fields[metric][0] +
            " from " +
            fmt(series[0]) +
            " to " +
            fmt(series[n])
          }
        >
          <defs>
            <linearGradient id="golden-ink" x2="0" y2="1">
              <stop stopColor="#d2ab68" stopOpacity=".32" />
              <stop offset="1" stopColor="#d2ab68" stopOpacity=".01" />
            </linearGradient>
          </defs>
          {[9, 45, 81].map((y) => (
            <path
              key={y}
              d={"M5 " + y + "h390"}
              stroke="#ffffff21"
              strokeDasharray="3 4"
            />
          ))}
          <path d={path + " L395 90 L5 90 Z"} fill="url(#golden-ink)" />
          <path
            d={path}
            stroke="#edc788"
            strokeWidth="2.1"
            vectorEffect="non-scaling-stroke"
            fill="none"
          />
          <path d={"M" + x(i) + " 2v84"} stroke="#fff0cf88" />
        </svg>
        <i style={{ left: x(i) / 4 + "%", top: y(series[i]) / 0.9 + "%" }} />
        <input
          type="range"
          min="0"
          max={n}
          value={i}
          aria-label="Inspect sitting"
          aria-valuetext={who(i) + " " + fmt(series[i])}
          onChange={(e) => point(Number(e.target.value))}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse") {
              const rect = e.currentTarget.getBoundingClientRect();
              point(
                Math.max(
                  0,
                  Math.min(
                    n,
                    Math.round((n * (e.clientX - rect.left)) / rect.width),
                  ),
                ),
              );
            }
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") point(null);
          }}
        />
      </div>
      <div className="plot-ends">
        <span>Accession · {fmt(series[0])}</span>
        <span>
          {who(n)} · {fmt(series[n])}
        </span>
      </div>
      <p>
        {metric === "treasury"
          ? money(availableFunds(game)) + " free to spend. "
          : ""}
        {fields[metric][1]}
      </p>
      <button className="view-account" onClick={() => show("realm")}>
        Read the royal accounts ↗
      </button>
    </div>
  );
}
function DistrictMap({
  game,
  seat,
  inspect,
  layer,
  setLayer,
  choose,
  selected,
}) {
  const host = useRef(),
    instance = useRef();
  const place = PROVINCES.find((s) => s.id === selected);
  useEffect(() => {
    const map = mountAtlas(host.current, {
      compact: true,
      regions: game.siteMetrics,
      selected,
      layer,
      view: place
        ? { longitude: place.lon, latitude: place.lat, zoom: 1.5 }
        : null,
      onLayer: setLayer,
      onSelect: choose,
      onInspect: inspect,
    });
    instance.current = map;
    return () => {
      map.destroy();
      instance.current = null;
    };
  }, []);
  useEffect(
    () => instance.current?.update({ selected, regions: game.siteMetrics }),
    [game.siteMetrics, selected],
  );
  return <div ref={host} className="district-map" />;
}
export function RealmView({ game, seat, inspect, locate, show }) {
  const [tab, setTab] = useState("map"),
    [layer, setLayer] = useState("realm"),
    [visible, setVisible] = useState(false);
  const [chosen, choose] = useState(null);
  const selected = chosen?.seat === seat ? chosen.id : seat;
  const ref = useRef(null);
  const close = () => {
    setVisible(false);
    ref.current?.focus();
  };
  useEffect(() => {
    if (!visible) return;
    const esc = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [visible]);
  return (
    <>
      <div className="small-chart-buttons">
        <button
          ref={ref}
          onClick={() => {
            setTab("map");
            setVisible(true);
          }}
        >
          <Icon name="map" size={16} /> Map
        </button>
        <button
          onClick={() => {
            setTab("trends");
            setVisible(true);
          }}
        >
          Trends
        </button>
      </div>
      <section
        className={"realm-view" + (visible ? " open" : "")}
        aria-label="Realm at a glance"
      >
        <div className="realm-head">
          <button aria-pressed={tab === "map"} onClick={() => setTab("map")}>
            <Icon name="map" size={16} />
            Map
          </button>
          <button
            aria-pressed={tab === "trends"}
            onClick={() => setTab("trends")}
          >
            <svg width="19" height="17" viewBox="0 0 20 18" aria-hidden="true">
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                d="M1 15 7 7l4 3 8-8M1 17h18"
              />
            </svg>
            Trends
          </button>
          {tab === "map" && (
            <button
              className="open-full"
              onClick={() => locate(selected, layer)}
            >
              Full atlas ↗
            </button>
          )}
          <button className="close-realm" onClick={close}>
            Close
          </button>
        </div>
        {tab === "map" ? (
          <DistrictMap
            key={seat}
            {...{ game, seat, inspect, layer, setLayer, selected }}
            choose={(id) => choose({ seat, id })}
          />
        ) : (
          <Trends game={game} show={show} />
        )}
      </section>
    </>
  );
}
