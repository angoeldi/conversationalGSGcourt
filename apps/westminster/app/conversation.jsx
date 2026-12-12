import { useState, useEffect, useRef } from "react";
import {
  advisors,
  sites,
} from "../../../packages/engine/src/westminster/game.js";
import {
  inquiry,
  leads,
} from "../../../packages/engine/src/westminster/england/claimant.js";
import { Note } from "./clerk";
import Report from "./report";
import { Portrait } from "./portrait";
import { RealmView } from "./realm-view";
import "./realm-view.css";
import { Icon } from "./heraldry";
const specialArt = {
  wool: "wool",
  breton: "france",
  tin: "moor",
  "shrewsbury-play": "fair",
  calais: "channel",
  charter: "letter",
  procession: "fair",
  grain: "harvest",
  ledgers: "letter",
  assay: "moor",
  frost: "winter",
  winter: "winter",
  hospice: "chapel",
  envoys: "france",
  tally: "letter",
  apprentices: "cloth",
  parchment: "letter",
  embassy: "france",
  bales: "wool",
  articles: "letter",
  minstrels: "fair",
  staple: "wool",
};
function artFor(p, season) {
  if (p.art || specialArt[p.paperId]) return p.art || specialArt[p.paperId];
  const subject = p.title.toLowerCase();
  if (/wool|bales|staple/.test(subject)) return "wool";
  if (/cloth|weav|dye|loom|linen|fulling|worsted|silk/.test(subject))
    return "cloth";
  if (/chapel|bell|church|abb|priest|alms|hospital|burial|shrine/.test(subject))
    return "chapel";
  if (
    /ice |frost|winter|fuel|firewood|snow/.test(subject) ||
    (season === "winter" && /bread|market|loaf|candle|coal/.test(subject))
  )
    return "winter";
  if (
    /ship|cask|wharf|keel|river|oyster|fish|sail|berth|quay|pilot|sea |passage|ferry|boat/.test(
      subject,
    )
  )
    return "channel";
  if (
    /grain|field|wheat|sheep|mill|hay|corn|land|grass|meadow|oxen/.test(subject)
  )
    return "harvest";
  if (
    /writing|paper|print|ink|types|receipt|clerk|letter|account|record|book|rent|tally|will|bequest/.test(
      subject,
    )
  )
    return "letter";
  if (p.siteId === "cornwall") return "moor";
  if (p.siteId === "paris" || p.siteId === "brittany") return "france";
  if (["calais", "hull", "bristol", "normandy"].includes(p.siteId))
    return "channel";
  return (
    {
      Finance: "letter",
      Trade: "wool",
      Diplomacy: "france",
      Husbandry: "harvest",
      Provisioning: "harvest",
      Crafts: "cloth",
      Justice: "letter",
      "Parish life": "chapel",
      "Water & commons": "moor",
      Markets: "fair",
      Works: "city",
      "Crown accounts": "letter",
    }[p.category] || (p.siteId === "london" ? "city" : "fair")
  );
}
export function Artwork({ name, className }) {
  return <img src={"/art/" + name + ".webp"} className={className} alt="" />;
}

export function Evidence({ game, visit }) {
  const { clues } = inquiry(game);
  return (
    <div className="depositions">
      <p>
        Perkin Warbeck claims to be Richard, Duke of York. Follow the money
        behind his claim without betraying your witnesses. By spring, secure the
        double payment, Nell’s oath and the paymaster’s name.
      </p>
      <div className="lead-list">
        {Object.entries(leads).map(([id, name]) => (
          <span className={clues.includes(id) ? "gain" : ""} key={id}>
            <Icon size={15} name={clues.includes(id) ? "check" : "lock"} />
            {name}
          </span>
        ))}
      </div>
      {game.status === "active" && (
        <button className="secondary" onClick={() => visit("bruges")}>
          Find a correspondent in Bruges
        </button>
      )}
      {[...(game.inquiry || [])].reverse().map((e) => (
        <section key={e.id}>
          <small>
            Sitting {e.week} · {e.title}
          </small>
          <h3>{e.label}</h3>
          <p>{e.reply}</p>
        </section>
      ))}
      <small>
        The Ward family and the inquiry are fictional.{" "}
        <a
          href="https://www.dib.ie/biography/warbeck-perkin-a8914"
          target="_blank"
          rel="noreferrer"
        >
          Warbeck’s life
        </a>
      </small>
    </div>
  );
}

const steps = [
  "Ask your councillor",
  "Hear the other side",
  "Choose a ruling",
  "Set your seal",
  "Ready to rule",
];
const tips = [
  "Choose a reply below, or type your question in the box.",
  "Different people have different interests. Hear another account.",
  "Pick a course to preview its consequences.",
  "Nothing is binding until you say “seal”.",
  "In court, tap the i beside a speaker to see the record behind their words.",
];
function Speaker({ entry, locate, show }) {
  const actor = advisors.find((a) => a.id === entry.who);
  if (entry.who === "scene")
    return <div className="direction">{entry.text}</div>;
  if (entry.who === "you")
    return (
      <div className="king-says" aria-label="Your words">
        {entry.text}
      </div>
    );
  if (entry.who === "clerk") return <Note {...{ entry, locate, show }} />;
  const [name, role] = entry.name?.split(" · ") || [];
  return (
    <article className={"speech " + entry.who}>
      {actor ? (
        <Artwork className="likeness" name={actor.id} />
      ) : (
        <Portrait name={name} />
      )}
      <div>
        <header>
          <b>{actor?.name || name || "Clerk of the Council"}</b>
          {(role || actor) && (
            <small>
              {actor?.role || role}
              {entry.model && " · Second opinion from " + entry.model}
            </small>
          )}
          {entry.report && (
            <Report report={entry.report} {...{ locate, show }} />
          )}
        </header>
        <p>{entry.text}</p>
      </div>
    </article>
  );
}
export function Conversation({
  game,
  audience,
  send,
  busy,
  opinion,
  liveOpinion,
  model,
  enabled,
  consulting,
  locate,
  inspect,
  show,
}) {
  const [input, setInput] = useState("");

  const scroll = useRef(null),
    field = useRef(null);
  const { tutorial, lines, step, prompts, stage, focus } = audience;
  const paper = game.petitions.find((p) => p.id === focus);
  const painting =
    audience.art ||
    (paper
      ? artFor(paper, game.season.id)
      : game.season.id === "winter"
        ? "winter"
        : "city");
  const last = lines.at(-1)?.n;
  const transcript = [];
  for (const l of lines) {
    const prev = transcript.at(-1);
    if (
      prev &&
      !l.report &&
      !prev.report &&
      prev.who === l.who &&
      prev.name === l.name &&
      !["scene", "you"].includes(l.who)
    )
      prev.text += "\n\n" + l.text;
    else transcript.push({ ...l });
  }
  const [below, setBelow] = useState(false);
  const refocus = useRef(false);
  useEffect(() => {
    const el = scroll.current;
    if (!el) return;
    function position() {
      const bottom = el.scrollHeight - el.clientHeight;
      const lastQuestion = Array.from(el.querySelectorAll(".king-says")).at(-1);
      el.scrollTop =
        lastQuestion && !opinion
          ? Math.min(bottom, lastQuestion.offsetTop - 8)
          : lastQuestion
            ? bottom
            : 0;
      setBelow(bottom - el.scrollTop > 25);
    }
    position();
    const observer = new ResizeObserver(position);
    observer.observe(el);
    if (refocus.current) {
      field.current?.focus({ preventScroll: true });
      refocus.current = false;
    }
    return () => observer.disconnect();
  }, [last, opinion, focus]);
  async function submit(value, fromInput = false) {
    if (!value.trim() || busy) return;

    if (fromInput) refocus.current = true;
    const ok = await send(value.trim());
    if (ok && fromInput) setInput("");
  }
  const title = tutorial ? "Your first audience" : audience.title;
  const sub = tutorial
    ? "A practice hearing. Your reign stays unchanged."
    : stage === "finished"
      ? "Your spring settlement"
      : focus === "secret"
        ? "In confidence · The York claimant"
        : paper
          ? sites.find((s) => s.id === paper.siteId)?.name +
            " · " +
            paper.category
          : "Westminster";
  const primary =
    tutorial ||
    ["draft", "closing", "after", "brief", "finished"].includes(stage);
  const stepName = {
    dispute: "A disputed claim",
    checked: "The clerk’s finding",
    assign: "Choose an officer",
    witness: "Question the witness",
    docket: "Waiting petitions",
    summon: "Call a councillor",
    closing: "Close the sitting?",
    terms: "Consider the terms",
  };
  const [overflow, setOverflow] = useState(false);
  const replies = useRef(null);
  useEffect(() => {
    const el = replies.current;
    if (!el) return;
    el.scrollTop = 0;
    const measure = () => setOverflow(el.scrollHeight > el.clientHeight + 2);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [last, stage, focus]);
  return (
    <div className={"audience-wrap" + (tutorial ? "" : " reigning")}>
      <div className="royal-window">
        <aside className="tableau">
          <Artwork
            name={painting}
            className={"backdrop painting-" + painting}
            key={painting}
          />
          <div className="tableau-copy">
            <span className="location">
              {tutorial ? "England · 1492" : sub}
            </span>
            <h1>{title}</h1>
            {tutorial && <p>{sub}</p>}
          </div>
        </aside>
        {!tutorial && (
          <RealmView
            {...{ game, show, inspect, locate }}
            seat={paper?.siteId || (focus === "secret" ? "bruges" : "london")}
          />
        )}
      </div>
      <section className="hearing-room" aria-label="Court conversation">
        <header className="thread-heading">
          <div>
            <span className="caption">
              {tutorial
                ? "Tutorial"
                : game.status === "complete"
                  ? "Settlement"
                  : "Sitting " +
                    game.week +
                    " of " +
                    game.campaignWeeks +
                    (stage === "floor"
                      ? " · " +
                        game.petitions.filter((p) => !p.decision).length +
                        " to hear"
                      : "")}
            </span>
            <h2>
              {tutorial
                ? steps[step]
                : stepName[stage] ||
                  (focus === "secret"
                    ? "A private audience"
                    : stage === "finished"
                      ? "The council rises"
                      : stage === "brief"
                        ? "News from the realm"
                        : stage === "draft" || stage === "assign"
                          ? "Your draft order"
                          : stage === "after"
                            ? "After the ruling"
                            : "In the King’s presence")}
            </h2>
          </div>
          <div className="hearing-actions">
            {below && (
              <button
                className="more-below"
                onClick={() =>
                  scroll.current.scrollBy({
                    top: scroll.current.clientHeight * 0.84,
                    behavior: "smooth",
                  })
                }
              >
                Hear more ↓
              </button>
            )}
            {tutorial ? (
              <button
                className="skip-lesson"
                onClick={() => submit("Skip tutorial")}
                disabled={busy}
              >
                Skip tutorial
              </button>
            ) : (
              <button
                className="thread-help"
                aria-label="How to play"
                onClick={() => show("guide")}
              >
                <Icon name="guide" size={20} />
              </button>
            )}
          </div>
        </header>
        <div
          className="transcript"
          role="log"
          tabIndex={0}
          ref={scroll}
          onScroll={(e) => {
            const el = e.currentTarget;
            setBelow(el.scrollHeight - el.clientHeight - el.scrollTop > 25);
          }}
          aria-label="Words spoken"
          aria-live="polite"
        >
          {transcript.map((l) => (
            <Speaker key={l.n} entry={l} {...{ locate, show }} />
          ))}
          {opinion && <Speaker entry={opinion} {...{ locate, show }} />}
        </div>
        <div className="speak-panel">
          {tutorial && <div className="practice-tip">{tips[step]}</div>}
          {audience.offer && !opinion && (
            <button
              key={enabled ? model.id + "/" + model.model : "settings"}
              disabled={busy}
              className="text-action"
              onClick={enabled ? liveOpinion : () => show("advice")}
            >
              {consulting
                ? "Awaiting a second opinion…"
                : !enabled
                  ? "Second opinion settings"
                  : model.local
                    ? "Ask " + model.label + " for a second opinion · Local"
                    : "Ask " +
                      model.label +
                      " for a second opinion · Sends question externally"}
            </button>
          )}
          <div
            ref={replies}
            className="utterances"
            aria-label="Suggested replies"
          >
            {prompts.map((p, i) => (
              <button
                className={i === 0 && primary ? "featured" : ""}
                key={p}
                disabled={busy}
                onClick={() => submit(p)}
              >
                {p}
              </button>
            ))}
          </div>
          <form
            className="talk-box"
            onSubmit={(e) => {
              e.preventDefault();
              submit(input, true);
            }}
          >
            {!tutorial && game.status === "active" && (
              <button
                type="button"
                className="ask-clerk"
                aria-label="Ask the clerk"
                title="See your options, drafts and waiting petitions"
                aria-haspopup="dialog"
                onClick={() => show("clerk")}
                disabled={busy}
              >
                <Icon name="book" size={17} />
                <span>{overflow ? "Clerk · More" : "Clerk"}</span>
              </button>
            )}
            <textarea
              aria-label="Speak to the court"
              placeholder={
                tutorial && step === 0
                  ? "Ask Bray what happened…"
                  : "Speak to the court…"
              }
              ref={field}
              value={input}
              maxLength={360}
              rows={1}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  submit(input, true);
                }
              }}
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="speak"
              aria-label="Send message"
            >
              <Icon name="feather" size={19} />
              <span>{busy ? "Sending…" : "Send"}</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
