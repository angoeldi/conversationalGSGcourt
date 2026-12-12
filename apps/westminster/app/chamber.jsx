import { useCallback, useEffect, useRef, useState } from "react";
import {
  advisors,
  sites,
} from "../../../packages/engine/src/westminster/game.js";
import { mountAtlas } from "../lib/atlas.js";
import { layers } from "../../../packages/engine/src/westminster/england/atlas-layers.js";
import { Icon, Rose } from "./heraldry";
import { Advice, useSecondOpinions } from "./advice";
import Accounts from "./accounts";
import Register from "./register";
import ProvinceRecord from "./province-record";
import { PROVINCES } from "../../../packages/engine/src/westminster/world/provinces.js";
import { correspondence } from "../../../packages/engine/src/westminster/world/correspondence.js";
import { Clerk } from "./clerk";
import { Conversation, Evidence } from "./conversation";
import { normal } from "../../../packages/engine/src/westminster/england/lesson.js";
import "./register.css";
import "./court.css";
import "./conversation.css";

const money = (n) =>
  (n < 0 ? "−" : "") + "£" + Math.abs(n).toLocaleString("en-GB");
const capital = (s) =>
  String(s ?? "")
    .replace(/[-_]/g, " ")
    .replace(/^./, (c) => c.toUpperCase());
const placeName = (id) => sites.find((p) => p.id === id)?.name || capital(id);
const provincesById = new Map(PROVINCES.map((p) => [p.id, p]));
const person = (id) => advisors.find((a) => a.id === id);
async function call(path, body) {
  const res = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = new Error(
      data.error || "The court archive could not be reached. Try again.",
    );
    e.status = res.status;
    throw e;
  }
  return data;
}
const atlasSessionKey = "court-england-atlas";
function initialAtlas() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(atlasSessionKey));
    if (
      saved &&
      Object.hasOwn(layers, saved.layer) &&
      provincesById.has(saved.selected)
    )
      return {
        layer: saved.layer,
        view: saved.view,
        selected: saved.selected,
        focusId: null,
      };
  } catch {
    // Some browsers disable session storage.
  }
  return { layer: "realm", view: null, focusId: null, selected: "london" };
}

function Atlas({
  state,
  selected,
  setSelected,
  getView,
  rememberView,
  onInspect,
  focusRequest,
}) {
  const host = useRef(null),
    chart = useRef(null);
  useEffect(() => {
    const saved = getView();
    const changes = {
      selected,
      regions: state.siteMetrics,
      onSelect: setSelected,
      onInspect,
      focusSelected: saved.focusId === selected,
    };
    if (chart.current) chart.current.update(changes);
    else
      chart.current = mountAtlas(host.current, {
        ...changes,
        layer: saved.layer,
        view: saved.view,
        compact: false,
        onLayer: (layer) => rememberView({ layer }),
        onView: (view) => rememberView({ view }),
      });
    if (changes.focusSelected) rememberView({ focusId: null });
  }, [
    selected,
    state.siteMetrics,
    setSelected,
    onInspect,
    focusRequest,
    getView,
    rememberView,
  ]);
  useEffect(
    () => () => {
      chart.current?.destroy();
      chart.current = null;
    },
    [],
  );
  return <div className="atlas-host" ref={host} />;
}
function Dialog({ title, tag, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    let el = ref.current;
    const active = document.activeElement;
    el.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = before;
      active?.focus?.();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <article className="dialog-paper">
        <header>
          <div>
            <span className="eyebrow">{tag}</span>
            <h2 id="dialog-title">{title}</h2>
          </div>
          <button
            className="icon-btn"
            onClick={close}
            aria-label="Close dialog"
          >
            <Icon name="x" />
          </button>
        </header>
        {children}
      </article>
    </dialog>
  );
}
function Minutes({ list }) {
  return (
    <ol className="timeline">
      {list.map((m, i) => (
        <li key={m.id || i}>
          <span className="timeline-dot" />
          <span className="eyebrow">{m.dateLabel || "Sitting " + m.week}</span>
          <h3>{m.title}</h3>
          <p>{m.text}</p>
        </li>
      ))}
    </ol>
  );
}
function Mandate({ state }) {
  return (
    <div className="mandates">
      {state.mandate.map((m) => (
        <div key={m.title}>
          <Icon name={m.met ? "check" : "seal"} size={18} />
          <div>
            <strong>{m.title}</strong>
            <p>{m.description}</p>
            <small>
              {m.unit === "£" ? money(m.progress) : m.progress} /{" "}
              {m.unit === "£" ? money(m.target) : m.target}
            </small>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Chamber() {
  const [other, setOther] = useState(null);
  const [registerSection, setRegisterSection] = useState("seats");
  const [audience, setAudience] = useState(null);
  const [opinion, setOpinion] = useState(null);
  const [tab, setTab] = useState("chamber"),
    [game, setGame] = useState(null),
    [rev, setRev] = useState(0);
  const [initialView] = useState(initialAtlas);

  const [model, setModel] = useState(null);
  const [enabled, selectModel] = useSecondOpinions(model);
  const [consulting, setConsulting] = useState(false),
    [messages, setMessages] = useState([]),
    [selected, setSelected] = useState(initialView.selected);
  const atlasPreferences = useRef(initialView);
  const getView = useCallback(() => ({ ...atlasPreferences.current }), []);
  const rememberView = useCallback((change) => {
    atlasPreferences.current = { ...atlasPreferences.current, ...change };
  }, []);
  const recordRef = useRef(null);
  const [recordRequest, setRecordRequest] = useState(0);
  const [focusRequest, setFocusRequest] = useState(0);
  const pendingRecord = useRef(false);
  const inspectProvince = useCallback(
    (id) => {
      if (atlasPreferences.current.selected !== id) {
        rememberView({ focusId: id });
        setFocusRequest((n) => n + 1);
      }
      setSelected(id);
      setTab("map");

      pendingRecord.current = true;
      setRecordRequest((n) => n + 1);
    },
    [rememberView],
  );
  useEffect(() => {
    if (tab === "map" && pendingRecord.current && recordRef.current) {
      pendingRecord.current = false;
      recordRef.current.focus({ preventScroll: true });
      recordRef.current.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [tab, recordRequest]);
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("all");
  const pending = useRef(false);
  const [loadAttempt, retry] = useState(0);
  const applySave = useCallback((r) => {
    setGame(r.state);
    setAudience(r.audience);
    setOpinion(null);
    setOther(r.other);
    setRev(r.revision);
  }, []);
  const readGame = () => call("campaign").then(applySave);
  const readCounsel = useCallback(async () => {
    const r = await call("counsel");
    setModel(r.models?.[0] ?? null);
    if (Array.isArray(r.messages)) setMessages(r.messages);
  }, []);
  useEffect(() => {
    function saveAtlas() {
      const prefs = atlasPreferences.current;

      try {
        sessionStorage.setItem(
          atlasSessionKey,
          JSON.stringify({
            layer: prefs.layer,
            view: prefs.view,
            selected: prefs.selected,
          }),
        );
      } catch {
        /* The open tab still retains its view. */
      }
    }
    window.addEventListener("pagehide", saveAtlas);
    return () => window.removeEventListener("pagehide", saveAtlas);
  }, []);
  useEffect(() => {
    rememberView({ selected });
  }, [selected, rememberView]);
  useEffect(() => {
    let live = true;
    call("campaign").then(
      (r) => {
        if (!live) return;
        applySave(r);
        setError("");
        readCounsel().catch(() => {});
      },
      (e) => {
        if (live) setError(e.message);
      },
    );
    return () => {
      live = false;
    };
  }, [loadAttempt, applySave, readCounsel]);
  useEffect(() => {
    const handler = () => {
      if (document.visibilityState === "visible") readCounsel().catch(() => {});
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, [readCounsel]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 5500);
    return () => clearTimeout(t);
  }, [notice]);
  function go(next) {
    setTab(next);

    setError("");
    setModal(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function openRegister(section = "seats", id = null) {
    if (id) setSelected(id);
    setRegisterSection(section);
    go("archive");
  }
  function locateProvince(id, layer) {
    rememberView({
      focusId: id,
      ...(typeof layer === "string" && Object.hasOwn(layers, layer)
        ? { layer }
        : {}),
    });
    setSelected(id);
    setFocusRequest((n) => n + 1);
    go("map");
  }
  function openPetition(p) {
    return mutate("hearing", { petitionId: p.id });
  }
  async function mutate(action, params = {}) {
    if (pending.current) return false;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const r = await call("campaign", { action, revision: rev, ...params });
      applySave(r);
      setModal(null);
      if (["letter", "prioritize"].includes(action)) {
        setNotice(
          action === "letter"
            ? "Your letter is on its way."
            : r.state.priority
              ? "Your next audience is reserved."
              : "The next audience is open.",
        );
      } else {
        setNotice("");
        if (tab !== "chamber") go("chamber");
        if (action === "switch" || action === "replay") {
          setMessages([]);
          setFilter("all");
          await readCounsel().catch(() => {});
        }
      }
      return true;
    } catch (e) {
      if (e.status === 409) {
        await readGame().catch(() => {});
        setModal(null);
        await readCounsel().catch(() => {});
      }
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
      pending.current = false;
    }
  }
  async function send(text) {
    const t = normal(text);
    if (/^(council advice|second opinions?|model settings)$/.test(t)) {
      setModal("advice");
      return true;
    }
    if (!audience.tutorial) {
      if (
        game.status === "active" &&
        /^(clerk|ask the clerk|call the clerk|help|show all replies|im stuck|im lost|help me|what can i say)$/.test(
          t,
        )
      ) {
        setModal("clerk");
        return true;
      }
      if (
        /^(?:(?:bring up|show me|show|open|view|go to|read|the) )*(?:(?:the |my )?(map|world map|atlas|realm atlas|chronicle|shires|shire register|records|journal))$/.test(
          t,
        )
      ) {
        go(/map|atlas/.test(t) ? "map" : /shire/.test(t) ? "archive" : "book");
        return true;
      }
      if (
        /^(read my settlement|settlement|final settlement)$/.test(t) &&
        game.status === "complete"
      ) {
        setModal("ending");
        return true;
      }
      if (
        /^(?:show |open |the |my )*(accounts|royal accounts|royal objectives|realm report|royal ledger)$/.test(
          t,
        )
      ) {
        setModal("realm");
        return true;
      }
      if (/^(tutorial|replay tutorial|practice)$/.test(t))
        return mutate("tutorial");
    }
    return mutate("speak", { text });
  }
  async function liveOpinion() {
    if (pending.current || !audience.offer || opinion || !model || !enabled)
      return;
    pending.current = true;
    setBusy(true);
    setConsulting(true);
    setError("");
    setNotice("");
    try {
      const answer = await call("counsel", {
        revision: rev,
        provider: model.id,
        model: model.model,
        allowGeneration: true,
      });
      if (answer.source === "model") {
        setOpinion({
          who: audience.offer.advisor,
          text: answer.answer,
          model: model.label + " · " + model.model,
        });
      } else {
        setNotice(
          answer.notice || "The council is relying on the written record.",
        );
      }
    } catch (e) {
      if (e.status === 409) await readGame().catch(() => {});
      setError(e.message);
    } finally {
      await readCounsel().catch(() => {});
      pending.current = false;
      setConsulting(false);
      setBusy(false);
    }
  }
  const weekOptions = [
    ...new Set(game?.chronicle.map((m) => m.week) || []),
  ].sort((a, b) => b - a);
  return (
    <div className={"app-shell" + (tab === "chamber" ? " in-court" : "")}>
      <a className="skip" href="#court-main">
        Skip to game
      </a>
      <header className="court-heading">
        <button
          className="insignia"
          onClick={() => go("chamber")}
          aria-label="The Court, return to conversation"
        >
          <Rose size={32} />
          <span>The Court</span>
        </button>
        {game && (
          <span className="court-date">
            {audience?.tutorial ? "Westminster · 1492" : game.dateLabel}
          </span>
        )}
        {game && (
          <div className="court-tools">
            {tab !== "chamber" && (
              <button className="back-court" onClick={() => go("chamber")}>
                Back to court
              </button>
            )}
            <button
              className="menu-button"
              onClick={() => setModal("menu")}
              aria-label="Court menu"
              disabled={busy}
            >
              <Icon name="menu" size={19} />
              <span>Menu</span>
            </button>
          </div>
        )}
      </header>
      <main id="court-main">
        {error && !modal && (
          <div className="error-bar" role="alert">
            {error}{" "}
            {!game && (
              <button onClick={() => retry((n) => n + 1)}>Retry</button>
            )}
          </div>
        )}
        {!game ? (
          <section className="loading">
            <Rose size={52} />
            <h1>Opening the council rolls…</h1>
          </section>
        ) : (
          <>
            {tab === "chamber" && audience && (
              <Conversation
                key={game.seed + "-" + !!audience.tutorial}
                {...{
                  game,
                  busy,
                  send,
                  audience,
                  opinion,
                  liveOpinion,
                  model,
                  enabled,
                  consulting,
                }}
                locate={locateProvince}
                inspect={inspectProvince}
                show={setModal}
              />
            )}
            {tab === "archive" && (
              <Register
                game={game}
                selected={
                  provincesById.get(selected)?.kind === "campaign"
                    ? selected
                    : "london"
                }
                setSelected={setSelected}
                section={registerSection}
                setSection={setRegisterSection}
                onMap={locateProvince}
                openPetition={openPetition}
                busy={busy}
                prioritize={(id) => mutate("prioritize", { factionId: id })}
              />
            )}
            {tab === "map" && (
              <section className="subpage">
                <div className="page-heading">
                  <div>
                    <span className="eyebrow">
                      Royal cartography · {game.dateLabel}
                    </span>
                    <h1>Realm atlas</h1>
                    <p>
                      Select land to read the local record or send an inquiry.
                    </p>
                  </div>
                </div>
                <div className="paper full-atlas">
                  <Atlas
                    onInspect={inspectProvince}
                    focusRequest={focusRequest}
                    getView={getView}
                    rememberView={rememberView}
                    state={game}
                    selected={selected}
                    setSelected={setSelected}
                  />
                </div>
                <ProvinceRecord
                  province={
                    provincesById.get(selected) || provincesById.get("london")
                  }
                  game={game}
                  recordRef={recordRef}
                  busy={busy}
                  mutate={mutate}
                  onHearing={openPetition}
                  onRegister={openRegister}
                  onLocate={locateProvince}
                />
              </section>
            )}
            {tab === "book" && (
              <section className="subpage">
                <div className="page-heading">
                  <span className="eyebrow">The king’s records</span>
                  <h1>Chronicle</h1>
                  <p>
                    The petitions, sealed rulings and consequences of your
                    reign.
                  </p>
                </div>
                <section className="paper lower chronicle">
                  <div className="chronicle-heading">
                    <h2>Roll of proceedings</h2>
                    <label>
                      <span className="sr">Filter by sitting</span>
                      <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                      >
                        <option value="all">All sittings</option>
                        {weekOptions.map((w) => (
                          <option key={w} value={w}>
                            Sitting {w}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {messages.length > 0 && (
                    <details className="older-minutes">
                      <summary>Council minutes</summary>
                      {messages
                        .slice()
                        .reverse()
                        .map((m) => (
                          <article key={m.id}>
                            <strong>{m.question}</strong>
                            <p>
                              {person(m.advisor)?.name}
                              {m.source === "model" ? " · Second opinion" : ""}
                              {" · "}
                              {m.answer}
                            </p>
                          </article>
                        ))}
                    </details>
                  )}
                  <Minutes
                    list={game.chronicle.filter(
                      (m) => filter === "all" || String(m.week) === filter,
                    )}
                  />
                </section>
              </section>
            )}
          </>
        )}
      </main>
      {modal === "clerk" && audience?.clerk && (
        <Dialog
          title="The clerk’s desk"
          tag={"Sitting " + game.week + " · Guidance"}
          close={() => setModal(null)}
        >
          <Clerk
            audience={audience}
            act={(text) => {
              setModal(null);
              send(text);
            }}
          />
        </Dialog>
      )}
      {modal === "menu" && game && (
        <Dialog
          title="Court menu"
          tag={"Henry VII · Sitting " + game.week + " of " + game.campaignWeeks}
          close={() => setModal(null)}
        >
          <div className="court-menu">
            {!audience.tutorial && game.status === "active" && (
              <>
                <button onClick={() => send("Who is waiting?")}>
                  <Icon name="feather" />
                  Waiting petitions
                </button>
                <button onClick={() => send("Who is here?")}>
                  <Icon name="council" />
                  Summon a councillor
                </button>
                <button onClick={() => send("Private inquiry")}>
                  <Icon name="lock" />
                  Private inquiry
                </button>
                <button onClick={() => setModal("evidence")}>
                  <Icon name="book" />
                  Evidence
                </button>
              </>
            )}
            {!audience.tutorial && (
              <>
                <button onClick={() => setModal("realm")}>
                  <Icon name="purse" />
                  Crown & accounts
                </button>
                <button onClick={() => go("map")}>
                  <Icon name="map" />
                  Realm atlas
                </button>
                <button onClick={() => openRegister()}>
                  <Icon name="archive" />
                  Shire register
                </button>
                <button onClick={() => go("book")}>
                  <Icon name="book" />
                  Chronicle
                </button>
                {game.status === "complete" && (
                  <button onClick={() => setModal("ending")}>
                    <Icon name="seal" />
                    Final settlement
                  </button>
                )}
              </>
            )}
            <button onClick={() => mutate("tutorial")}>
              <Icon name="guide" />
              {audience.tutorial ? "Restart tutorial" : "Replay tutorial"}
            </button>
            <button onClick={() => setModal("guide")}>
              <Icon name="candle" />
              How to play
            </button>
            <button onClick={() => setModal("reigns")}>
              <Icon name="crown" />
              Your reigns
            </button>
            <button onClick={() => setModal("advice")}>
              <Icon name="moon" />
              Council advice
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
        </Dialog>
      )}
      {modal === "reigns" && game && (
        <Dialog
          title="Your reigns"
          tag="Henry VII · England"
          close={() => setModal(null)}
        >
          <p>
            Current reign · Sitting {game.week} · {game.dateLabel}
          </p>
          <p>
            {other
              ? "Your other reign is at sitting " +
                other.week +
                ", " +
                other.dateLabel +
                ". Both reigns save automatically on this computer."
              : "Your reign saves automatically on this computer. You can start a second reign and return to this one at any time."}
          </p>
          {error && <p role="alert">{error}</p>}
          <div className="dialog-actions">
            <button className="secondary" onClick={() => setModal(null)}>
              Stay here
            </button>
            <button
              className="primary"
              disabled={busy}
              onClick={() => mutate("switch")}
            >
              {other ? "Switch reigns" : "Start a second reign"}
            </button>
          </div>
        </Dialog>
      )}
      {modal === "realm" && game && (
        <Dialog
          title="The Crown’s affairs"
          tag={"Henry VII · " + game.dateLabel}
          close={() => setModal(null)}
        >
          <p>Secure all four objectives by 1 May 1493.</p>
          <Mandate state={game} />
          <button
            className="text-action"
            onClick={() => openRegister("estates")}
          >
            View standing and audiences
          </button>
          {game.operations.map((o) => (
            <div className="operation" key={o.id}>
              <Icon name="clock" />
              <div>
                <strong>{o.title}</strong>
                <p>
                  {placeName(o.siteId)} · {o.remainingWeeks} sittings left ·{" "}
                  {money(o.remainingBudget)} pledged
                </p>
              </div>
            </div>
          ))}
          <Accounts game={game} />
        </Dialog>
      )}
      {modal === "evidence" && (
        <Dialog
          title="The York claimant"
          tag="Private inquiry"
          close={() => setModal(null)}
        >
          <Evidence
            game={game}
            visit={(id) => {
              setModal(null);
              inspectProvince(id);
            }}
          />
        </Dialog>
      )}
      {modal === "ending" && (
        <Dialog
          title={game.ending?.title || "The final settlement"}
          tag="Final sitting"
          close={() => setModal(null)}
        >
          <p>
            {game.ending?.summary ||
              game.ending?.description ||
              "The council has entered its final accounts. Your record and mandates are below."}
          </p>
          {game.ending?.inquiry && <p>{game.ending.inquiry}</p>}
          <Mandate state={game} />
          <div className="dialog-actions">
            <button className="secondary" onClick={() => go("book")}>
              Read chronicle
            </button>
            <button className="primary" onClick={() => setModal("replay")}>
              Begin another reign
            </button>
          </div>
        </Dialog>
      )}
      {modal === "replay" && (
        <Dialog
          title="Open a new campaign?"
          tag="New reign"
          close={() => setModal(null)}
        >
          <p>
            This replaces your completed campaign and its chronicle with a new
            sitting in August 1492.
          </p>
          {error && <p role="alert">{error}</p>}
          <div className="dialog-actions">
            <button className="secondary" onClick={() => setModal("ending")}>
              Keep this reign
            </button>
            <button
              className="primary"
              disabled={busy}
              onClick={() => mutate("replay")}
            >
              Open the new sitting
            </button>
          </div>
        </Dialog>
      )}
      {modal === "advice" && (
        <Dialog
          title="Council advice"
          tag="The privy council"
          close={() => setModal(null)}
        >
          <Advice
            model={model}
            enabled={enabled}
            select={selectModel}
            close={() => setModal(null)}
          />
        </Dialog>
      )}
      {modal === "guide" && (
        <Dialog
          title="How to hold court"
          tag="The campaign guide"
          close={() => setModal(null)}
        >
          <div className="guide">
            <p>
              You play Henry VII from August 1492 to May 1493. People come
              forward on their own and may interrupt each other. Type what you
              want to say or use a suggested reply. Your conversation saves
              automatically on this computer.
            </p>
            <button className="secondary" onClick={() => mutate("tutorial")}>
              Try the practice hearing
            </button>
            <h3>Ask the clerk</h3>
            <p>
              Use the book beside the message box, or type “help”. The clerk
              shows where you are, the orders you can draft and any other
              petitions waiting. “Back” returns from a list. “Return to draft”
              brings back an unfinished order, even after you’ve heard more
              evidence.
            </p>
            <h3>Hear both sides</h3>
            <p>
              Listen for whose interests a speaker defends. Say “Check Bray’s
              claim” or “Call a witness”. Even if the books contradict him, say
              “I believe him anyway” to draft his proposal. You can also correct
              him in public or speak in private. Your choices affect how
              willingly each councillor helps you later.
            </p>
            <h3>Read the margins</h3>
            <p>
              Hover over the i beside a report or tap to keep it open. Compare
              what was predicted with what happened under seal. The map follows
              the hearing. Switch to Unrest, Economic or Works to see the
              current returns. Trends traces the whole reign.
            </p>
            <h3>How the court answers</h3>
            <p>
              The court understands ordinary requests from the existing record.
              Try “Follow Stanley” or “Spare the poor”. A draft always needs
              your seal. For a proposal without precedent, you can request a
              second opinion if you have enabled it under Council advice. Only
              an explicit request sends the question to a model.
            </p>
            <h3>Give an order</h3>
            <p>
              Say “Show my options”. Choose a draft, read the costs and say
              “Seal it” when ready. If you change your mind before sealing, say
              so. Once a week you may send a councillor to carry out a ruling.
              His office and your history affect his chances. He returns when
              the sitting closes.
            </p>
            <h3>Keep your word</h3>
            <p>
              A bargain lets a group avoid a loss if you pledge a favourable
              ruling next week. Break it and the grievance returns with an extra
              penalty. Your clerk warns you when the promise comes due.
            </p>
            <h3>Pass a week</h3>
            <p>
              “Who is waiting?” lists open cases. Answer the private inquiry
              before its deadline or let it pass. After the public petitions,
              say “Close the sitting” to hear dispatches, settle the accounts
              and call the next court.
            </p>
            <h3>Keep the throne</h3>
            <p>
              Ask “What are my goals?” or open Crown &amp; accounts. By spring
              aim for £40,000 after commitments and extra borrowing, stability
              of 80, relations with France of +10 and support from three groups
              at 62 or more.
            </p>
            <p>
              Say “Map” to explore provinces, “Write to Bruges” to send a letter
              or “Chronicle” to read your past rulings. This is historical
              fiction. The councillors’ motives and abilities are game
              mechanics.
            </p>
          </div>
        </Dialog>
      )}
      {notice && (
        <div className="toast" role="status">
          <Icon name="check" size={16} />
          {notice}
        </div>
      )}
    </div>
  );
}
