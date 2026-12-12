import { useState } from "react";
import {
  sites,
  campaignPapers,
  precedents,
} from "../../../packages/engine/src/westminster/game.js";
import { Portrait } from "./portrait";
import { localRolls } from "../../../packages/engine/src/westminster/england/witnesses.js";
import { Icon } from "./heraldry";

const papersAt = new Map(
  sites.map((site) => [
    site.id,
    campaignPapers.filter((p) => p.siteId === site.id),
  ]),
);
const allWitnesses = Object.values(localRolls).flatMap(
  (roll) => roll.witnesses,
);
const normalize = (value) =>
  String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const lookup = (game, id) => game.constituencies.find((e) => e.id === id);
const signed = (value) => (value > 0 ? "+" + value : String(value));
const searchable = new Map(
  sites.map((site) => {
    const roll = localRolls[site.id],
      cases = papersAt.get(site.id);
    return [
      site.id,
      normalize(
        [
          site.name,
          site.seat,
          site.resources,
          roll.circuit,
          roll.institution,
          ...roll.witnesses.flatMap((w) => [w.name, w.office, w.statement]),
          ...cases.flatMap((p) => [p.title, p.petitioner, p.category]),
        ].join(" "),
      ),
    ];
  }),
);
function canRequest(game) {
  return (
    game.status === "active" && !game.pledge && game.week < game.campaignWeeks
  );
}
function Invite({ game, id, busy, prioritize }) {
  if (!canRequest(game)) return null;
  const already = game.priority === id;
  return (
    <button
      className={
        already ? "primary audience-priority" : "secondary audience-priority"
      }
      disabled={busy}
      onClick={() => prioritize(already ? null : id)}
      aria-pressed={already}
    >
      {already ? "Withdraw priority" : "Give priority next sitting"}
    </button>
  );
}

export function Witness({ w, game }) {
  const [reply, setReply] = useState(false);
  return (
    <article className="witness">
      <div className="witness-name">
        <Portrait name={w.name} />
        <div>
          <h4>{w.name}</h4>
          <p>
            {w.office} · {lookup(game, w.factionId)?.name}
          </p>
        </div>
      </div>
      <blockquote>“{w.statement}”</blockquote>
      <button
        className="witness-question"
        onClick={() => setReply(!reply)}
        aria-expanded={reply}
      >
        <Icon name="feather" size={16} />
        {w.question}
      </button>
      {reply && <p className="witness-answer">“{w.answer}”</p>}
    </article>
  );
}
function SeatFolio({ game, site, onMap, openPetition, search }) {
  const roll = localRolls[site.id],
    metrics = game.siteMetrics[site.id];
  const cases = [...papersAt.get(site.id)];
  const query = normalize(search.trim());
  const match = (p) =>
    !!query &&
    normalize(p.title + " " + p.petitioner + " " + p.category).includes(query);
  if (query) cases.sort((a, b) => Number(match(b)) - Number(match(a)));
  return (
    <article className="paper seat-folio">
      <header>
        <div>
          <span className="eyebrow">
            {roll.circuit} · {site.seat}
          </span>
          <h2>{site.name}</h2>
        </div>
        <button className="secondary map-mini" onClick={() => onMap(site.id)}>
          <Icon name="map" size={16} />
          Locate on atlas
        </button>
      </header>
      <div className="folio-summary">
        <h3>{roll.institution}</h3>
        <p>{roll.detail}</p>
        <div className="territory-measures">
          {[
            ["Prosperity", metrics.prosperity],
            ["Unrest", metrics.unrest],
            ["Infrastructure", metrics.infrastructure],
          ].map(([label, value]) => (
            <span key={label}>
              {label} <b>{value}</b>
            </span>
          ))}
        </div>
      </div>
      <section className="folio-section">
        <span className="eyebrow">Local testimony</span>
        <h3>At the hearing</h3>
        {roll.witnesses.map((w) => (
          <Witness w={w} key={w.name} game={game} />
        ))}
      </section>
      <section className="folio-section">
        <span className="eyebrow">The petition roll</span>
        <h3>
          Case files <small>{cases.length}</small>
        </h3>
        <p className="section-hint">
          {game.status === "complete"
            ? "The roll shows which cases the Crown heard during this reign."
            : "The clerk marks each available case when it reaches your docket."}
        </p>
        {cases.map((def) => {
          const current = game.petitions.find((p) => p.paperId === def.id),
            ruling = game.rulings.find((r) => r.paperId === def.id);
          const entry =
            ruling &&
            !current &&
            game.chronicle.find((e) => e.id === ruling.entryId);
          const last =
            def.follow && game.rulings.find((r) => r.paperId === def.follow);
          const earlier =
            def.follow && campaignPapers.find((p) => p.id === def.follow);
          const required = earlier?.choices?.find(
            (c) => c.id === def.requiresChoice,
          );
          const otherCourse = required && last && last.choiceId !== required.id;
          let status = "In reserve";
          if (ruling) status = "Sealed · " + ruling.week;
          else if (current && game.status === "active")
            status = "On the docket";
          else if (otherCourse) status = "Other course";
          else if (game.status === "complete") status = "Unheard";
          else if (required && !last) status = "Awaiting ruling";
          return (
            <details className="case-file" key={def.id}>
              <summary>
                <span>
                  <strong>{def.title}</strong>
                  <small>{def.petitioner || def.category}</small>
                </span>
                <span
                  className={
                    "case-status" + (current && !current.decision ? " now" : "")
                  }
                >
                  {status}
                </span>
              </summary>
              <div>
                <p>
                  {current?.summary ||
                    def.responses?.[last?.choiceId] ||
                    precedents[def.id]?.[last?.choiceId] ||
                    def.summary}
                </p>
                {required ? (
                  <small>
                    {last && !otherCourse ? (
                      <>
                        Opened by “{required.label}” in “{earlier.title}” at
                        sitting {last.week}.
                      </>
                    ) : (
                      <>
                        {otherCourse || game.status === "complete"
                          ? "This file required"
                          : "This file requires"}{" "}
                        “{required.label}” in “{earlier.title}”.
                        {otherCourse && (
                          <>
                            {" "}
                            At sitting {last.week} the Crown sealed “
                            {last.label}”.
                          </>
                        )}
                      </>
                    )}
                  </small>
                ) : (
                  earlier && (
                    <small>
                      Follows “{earlier.title}”{last ? " · " + last.label : ""}.
                    </small>
                  )
                )}
                {ruling && (
                  <p className="recorded-order">
                    Recorded ruling · {ruling.label}
                  </p>
                )}
                {entry && <p>{entry.text}</p>}
                {!current && !ruling && !otherCourse && (
                  <details className="case-terms">
                    <summary>Read the proposed rulings</summary>
                    <dl>
                      {def.choices.map((choice) => (
                        <div key={choice.id}>
                          <dt>{choice.label}</dt>
                          <dd>{choice.description}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                )}
                {def.historicalSource && (
                  <p>
                    <a
                      href={def.historicalSource}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Treaty of Étaples · French archives
                    </a>
                  </p>
                )}
                {current && (
                  <button
                    className="text-button"
                    onClick={() => openPetition(current)}
                  >
                    {current.decision
                      ? "Read sealed ruling"
                      : "Hear this petition"}
                    <Icon name="chevron" size={14} />
                  </button>
                )}
              </div>
            </details>
          );
        })}
      </section>
    </article>
  );
}
function EstateRoll({ game, busy, prioritize }) {
  return (
    <section className="estate-roll">
      <div className="paper audience-note">
        <Icon name="council" size={24} />
        <div>
          <h2>The next audience</h2>
          <p>
            {game.status === "complete"
              ? "This reign has closed. Its final standings are recorded below."
              : game.week === game.campaignWeeks
                ? "This is the final sitting. The closing accounts will record each constituency’s standing."
                : game.pledge
                  ? "The Crown has pledged a favourable ruling to " +
                    lookup(game, game.pledge.factionId).name +
                    " in sitting " +
                    game.pledge.due +
                    "."
                  : game.priority
                    ? lookup(game, game.priority).name +
                      " have priority for the next eligible hearing. You can change this before closing the sitting."
                    : "Give one constituency priority before you close the sitting. The clerk will look for an eligible petition from its members."}
          </p>
          {game.audience?.text && (
            <small>Last audience · {game.audience.text}</small>
          )}
        </div>
      </div>
      <div className="estate-cards">
        {game.constituencies.map((group) => (
          <article className="paper estate-card" key={group.id}>
            <span className="eyebrow">
              {group.condition} · {group.standing}/100
            </span>
            <h3>{group.name}</h3>
            <p>{group.description}</p>
            <meter
              min="0"
              max="100"
              value={group.standing}
              aria-label={group.name + " standing"}
            />
            <small>
              {group.trend
                ? signed(group.trend) + " standing this sitting"
                : "Standing holds this sitting"}
            </small>
            <Invite
              game={game}
              id={group.id}
              busy={busy}
              prioritize={prioritize}
            />
          </article>
        ))}
      </div>
    </section>
  );
}
export default function Register({
  game,
  selected,
  setSelected,
  section,
  setSection,
  onMap,
  openPetition,
  busy,
  prioritize,
}) {
  const [search, setSearch] = useState(""),
    [circuit, setCircuit] = useState("all");
  const query = normalize(search.trim());
  const visible = sites.filter(
    (s) =>
      (circuit === "all" || localRolls[s.id].circuit === circuit) &&
      (!query || searchable.get(s.id).includes(query)),
  );
  const site = visible.find((s) => s.id === selected) || visible[0];
  const circuits = [
    ...new Set(sites.map((s) => localRolls[s.id].circuit)),
  ].sort();
  return (
    <section className="subpage roll-page">
      <header className="roll-banner">
        <div>
          <span className="banner-kicker">
            <i />
            Office of the Chancery
          </span>
          <h1>The shire register</h1>
          <p>
            {sites.length} seats · {allWitnesses.length} witnesses ·{" "}
            {campaignPapers.length} case files
          </p>
        </div>
      </header>
      <nav className="roll-tabs" aria-label="Register sections">
        {[
          ["seats", "Seats and witnesses"],
          ["estates", "Constituencies"],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setSection(id)}
            aria-current={section === id ? "page" : undefined}
          >
            {label}
          </button>
        ))}
      </nav>
      {section === "estates" ? (
        <EstateRoll game={game} busy={busy} prioritize={prioritize} />
      ) : (
        <>
          <div className="roll-tools">
            <label>
              Search the register
              <input
                type="search"
                value={search}
                placeholder="Name, trade or case"
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <label>
              Circuit
              <select
                value={circuit}
                onChange={(e) => setCircuit(e.target.value)}
              >
                <option value="all">All circuits</option>
                {circuits.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          {site ? (
            <div className="folio-grid">
              <aside className="paper place-index">
                <header>
                  <span className="eyebrow">Index of seats</span>
                  <small>{visible.length}</small>
                </header>
                <div className="index-list">
                  {visible.map((s) => (
                    <button
                      key={s.id}
                      aria-pressed={s.id === site.id}
                      onClick={() => setSelected(s.id)}
                    >
                      <span>{s.name}</span>
                      <small>{localRolls[s.id].circuit}</small>
                    </button>
                  ))}
                </div>
                <select
                  aria-label="Seat to inspect"
                  className="index-select"
                  value={site.id}
                  onChange={(e) => setSelected(e.target.value)}
                >
                  {visible.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </aside>
              <SeatFolio
                key={site.id}
                game={game}
                site={site}
                search={search}
                onMap={onMap}
                openPetition={openPetition}
              />
            </div>
          ) : (
            <div className="paper folio-empty">
              <h2>No matching seat</h2>
              <p>Try a different name or widen the circuit.</p>
              <button
                className="secondary"
                onClick={() => {
                  setCircuit("all");
                  setSearch("");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
          <footer className="roll-credit">
            The seats and trades draw on late-medieval geography. Local
            witnesses and their testimony are fictional.{" "}
            <a
              href="https://historicengland.org.uk/research/results/reports/125-1990"
              target="_blank"
              rel="noreferrer"
            >
              Newcastle quayside record
            </a>{" "}
            ·{" "}
            <a
              href="https://historicengland.org.uk/listing/the-list/list-entry/1430250"
              target="_blank"
              rel="noreferrer"
            >
              Hull haven record
            </a>
          </footer>
        </>
      )}
    </section>
  );
}
