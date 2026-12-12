import { useEffect, useState } from "react";
import { PROVINCES } from "../../../packages/engine/src/westminster/world/provinces.js";
import { loadProvinceGeometry } from "../lib/world/atlas-geometry.js";
import { localAccounts } from "../../../packages/engine/src/westminster/world/local-accounts.js";
import { correspondence } from "../../../packages/engine/src/westminster/world/correspondence.js";
import { Portrait } from "./portrait";
import { localRolls } from "../../../packages/engine/src/westminster/england/witnesses.js";
import { Witness } from "./register";
import { Icon } from "./heraldry";
import "./province-record.css";

const byId = new Map(PROVINCES.map((province) => [province.id, province]));
const accounts = PROVINCES.filter((p) => localAccounts[p.id]);
const regional = accounts.filter((p) => p.coverage === "regional");
const distant = accounts.filter((p) => p.coverage !== "regional");
const seatName = (p) => p.city || p.name;
const evidence = {
  granada:
    "https://www.alhambra-patronato.es/en/disfrutar/irrigation-systems-in-the-city-and-the-vega-of-granada",
  timbuktu: "https://www.loc.gov/exhibits/mali/mali-overview.html",
  kilwa: "https://whc.unesco.org/en/list/144/",
  vijayanagara: "https://whc.unesco.org/en/list/241/",
  cusco: "https://americanindian.si.edu/inkaroad/",
  "budj-bim": "https://whc.unesco.org/en/list/1577/",
  "nan-madol": "https://whc.unesco.org/en/list/1503/",
};

function LocalAccount({ account, province }) {
  return (
    <section className="province-voice">
      <span className="eyebrow">Local account · historical fiction</span>
      <h3>{account.object}</h3>
      <p className="province-attribution">
        <Portrait name={account.speaker} province={province} />
        {account.speaker}
      </p>
      <blockquote>“{account.statement}”</blockquote>
      {account.questions.map(([question, answer]) => (
        <details className="province-question" key={question}>
          <summary>{question}</summary>
          <p>“{answer}”</p>
        </details>
      ))}
    </section>
  );
}

function Letter({ game, province, contact, busy, mutate }) {
  const letters = game.letters || [];
  const sent = letters.find((entry) => entry.provinceId === province.id);
  const group = game.constituencies.find((g) => g.id === contact.faction);
  let unavailable = "";
  if (game.status === "complete")
    unavailable = "The campaign’s letter book is closed.";
  else if (game.week + contact.weeks > game.campaignWeeks)
    unavailable = "A reply would arrive after the final sitting.";
  else if (letters.some((e) => e.sentWeek === game.week))
    unavailable =
      "This week’s letter bag has gone. The next opens at the following sitting.";
  return (
    <section className="province-letter">
      <span className="eyebrow">Royal correspondence</span>
      <h3>A letter to {contact.seat}</h3>
      <p>
        To {contact.office}, {contact.via}.
      </p>
      <p className="letter-subject">{contact.question}</p>
      {sent ? (
        sent.receivedWeek ? (
          <>
            <small>Filed in the Chronicle · Sitting {sent.receivedWeek}</small>
            <p className="letter-reply">{contact.reply}</p>
            {game.status === "active" &&
              game.week < game.campaignWeeks &&
              group && (
                <button
                  type="button"
                  className="secondary"
                  disabled={busy || !!game.pledge || game.priority === group.id}
                  onClick={() => mutate("prioritize", { factionId: group.id })}
                >
                  {game.priority === group.id
                    ? "Audience requested"
                    : "Request an audience · " + group.name}
                </button>
              )}
          </>
        ) : (
          <p className="letter-tracking">
            Sent in sitting {sent.sentWeek}. Reply due in sitting {sent.dueWeek}
            .
          </p>
        )
      ) : (
        <>
          <small>
            {unavailable ||
              "The carrier returns in sitting " +
                (game.week + contact.weeks) +
                ". The court sends one inquiry per sitting."}
          </small>
          <button
            className="primary"
            type="button"
            disabled={busy || !!unavailable}
            onClick={() => mutate("letter", { provinceId: province.id })}
          >
            <Icon name="feather" size={16} /> Send inquiry
          </button>
        </>
      )}
    </section>
  );
}

export default function ProvinceRecord({
  province,
  game,
  busy,
  mutate,
  onRegister,
  onHearing,
  onLocate,
  recordRef,
}) {
  const [geometry, setGeometry] = useState(null),
    [attempt, retry] = useState(0),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    loadProvinceGeometry()
      .then((chart) => {
        if (live) setGeometry(new Map(chart.provinces.map((p) => [p.id, p])));
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [attempt]);
  const account = localAccounts[province.id],
    contact = correspondence[province.id];
  const roll = localRolls[province.id];
  const docket = game.petitions.filter((p) => p.siteId === province.id);
  const neighbours = (geometry?.get(province.id)?.neighbors || [])
    .map((id) => byId.get(id))
    .filter(Boolean)
    .sort((a, b) => seatName(a).localeCompare(seatName(b), "en"));
  const source = evidence[province.id] || province.source;
  return (
    <section
      className="paper province-record"
      ref={recordRef}
      tabIndex="-1"
      aria-label="Province record"
    >
      <header className="province-heading">
        <div>
          <span className="eyebrow">Province record · {province.region}</span>
          <h2>{province.name}</h2>
          <p>
            {province.city
              ? "Provincial centre · " + province.city
              : "Geographic district"}
            {province.polity ? " · " + province.polity : ""}
          </p>
        </div>
        {roll && (
          <button
            className="secondary"
            type="button"
            onClick={() => onRegister("seats", province.id)}
          >
            Open seat register
          </button>
        )}
      </header>
      <div className="province-body" key={province.id}>
        <div className="province-main">
          <p className="province-description">{province.note}</p>
          {roll && (
            <section className="province-court">
              <span className="eyebrow">Local business</span>
              <h3>{roll.institution}</h3>
              <p>{roll.detail}</p>
              {docket.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="province-paper-link"
                  onClick={() => onHearing(p)}
                >
                  <Icon name="book" size={16} />
                  {p.title}
                  <small>{p.decision ? "Sealed" : "On the docket"}</small>
                </button>
              ))}
              <details className="province-witnesses">
                <summary>Hear the witnesses ({roll.witnesses.length})</summary>
                {roll.witnesses.map((w) => (
                  <Witness key={w.name} w={w} game={game} />
                ))}
              </details>
            </section>
          )}
          {account && <LocalAccount province={province.id} account={account} />}
          {source && (
            <a
              className="province-source"
              href={source}
              target="_blank"
              rel="noreferrer"
            >
              Historical source for this place
            </a>
          )}
        </div>
        <aside>
          {contact && (
            <Letter
              province={province}
              contact={contact}
              game={game}
              mutate={mutate}
              busy={busy}
            />
          )}
          <section className="province-neighbours">
            <h3>Adjoining provinces</h3>
            {failed ? (
              <button
                className="secondary"
                onClick={() => {
                  setFailed(false);
                  retry((n) => n + 1);
                }}
              >
                Reload province boundaries
              </button>
            ) : !geometry ? (
              <p>Reading the chart…</p>
            ) : neighbours.length ? (
              <div className="province-chips">
                {neighbours.map((p) => (
                  <button key={p.id} onClick={() => onLocate(p.id)}>
                    {p.name}
                  </button>
                ))}
              </div>
            ) : (
              <p>
                This district shares no mapped land border with another
                province.
              </p>
            )}
          </section>
        </aside>
      </div>
      <details className="province-directory">
        <summary>
          Explore places with written local accounts{" "}
          <span>{accounts.length}</span>
        </summary>
        {[
          ["Western Europe", regional],
          ["Beyond Western Europe", distant],
        ].map(([name, list]) => (
          <div key={name}>
            <h4>{name}</h4>
            <div className="province-chips">
              {list.map((p) => (
                <button key={p.id} onClick={() => onLocate(p.id)}>
                  {seatName(p)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </details>
    </section>
  );
}
