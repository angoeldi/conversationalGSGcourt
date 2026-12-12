import { Icon } from "./heraldry";
import { Portrait } from "./portrait";
import Report from "./report";
import "./clerk.css";

export function Note({ entry, locate, show }) {
  const draft = entry.text.startsWith("Draft · ");
  const heading = draft
    ? "Draft order"
    : entry.report?.title === "Checked against the books"
      ? "Clerk’s finding"
      : entry.report?.title?.startsWith("Under seal")
        ? "Order entered"
        : entry.report?.title === "Compare the terms"
          ? "Comparison"
          : "Clerk’s note";
  const [first, ...rest] = entry.text.split("\n");
  return (
    <article
      className={"speech clerk written" + (draft ? " clerk-draft" : "")}
      aria-label={heading}
    >
      <div>
        <header>
          <Icon name={draft ? "seal" : "feather"} size={17} />
          <b>{heading}</b>
          {entry.report && (
            <Report report={entry.report} {...{ locate, show }} />
          )}
        </header>
        {draft && <h3>{first.slice("Draft · ".length)}</h3>}
        <p>{draft ? rest.join("\n") : entry.text}</p>
      </div>
    </article>
  );
}

// This is a view onto the current conversation. Every shortcut goes through
// the normal speak route and the server rechecks the current save revision.
export function Clerk({ audience, act }) {
  const { clerk: n, focus, title, prompts, stage } = audience;
  const replies = prompts.filter(
    (q) =>
      q !== "Return to draft" &&
      !n.choices.some((k) => k.label === q) &&
      !n.cases.some((p) => p.title === q),
  );
  const alternatives = [
    ...(n.canAsk ? ["Call a witness"] : []),
    "Who is here?",
    "What are my goals?",
  ];
  const button = (q, label = q) => (
    <button key={q} onClick={() => act(q)}>
      {label}
    </button>
  );
  return (
    <div className="clerk-sheet">
      <div className="clerk-intro">
        <Portrait />
        <div>
          <h3>{title}</h3>
          <p>{n.guidance}</p>
        </div>
      </div>
      {n.draft && (
        <div className="clerk-order">
          <div>
            <small>
              {focus === "secret" ? "Unsent letter" : "Held for your seal"}
            </small>
            <p>{n.draft}</p>
          </div>
          {button("Return to draft", "Review draft")}
        </div>
      )}
      {replies.length > 0 && (
        <section>
          <h4>Your reply</h4>
          <div className="desk-actions">
            {replies.map((q) =>
              button(
                q,
                q === "Private inquiry"
                  ? q + " · due by sitting " + n.deadline
                  : q,
              ),
            )}
          </div>
        </section>
      )}
      {n.choices.length > 0 && (
        <section>
          <h4>
            {focus === "secret"
              ? "Possible instructions"
              : "Rulings you can consider"}
          </h4>
          {n.choices.map((k) => {
            const speakers = n.spoken.filter((a) => a.label === k.label);
            return (
              <div className="desk-option" key={k.label}>
                <button disabled={!!k.reason} onClick={() => act(k.label)}>
                  <Icon name={k.reason ? "lock" : "feather"} size={17} />
                  <strong>{k.label}</strong>
                </button>
                <p>{k.reason || k.description}</p>
                {speakers.length > 0 && (
                  <small>
                    Proposed by {speakers.map((a) => a.name).join(", ")}
                  </small>
                )}
              </div>
            );
          })}
        </section>
      )}
      <section>
        <h4>Other business</h4>
        <div className="desk-actions">
          {focus === "secret" &&
            !replies.includes("Set this aside") &&
            button("Set this aside")}
          {n.privateOpen &&
            !replies.includes("Private inquiry") &&
            button(
              "Private inquiry",
              "Private inquiry · due by sitting " + n.deadline,
            )}
          {n.canClose &&
            stage !== "closing" &&
            !replies.includes("Close the sitting") &&
            button("Close the sitting")}
          {alternatives
            .filter((q) => !replies.includes(q))
            .map((q) => button(q))}
        </div>
        {n.cases.map((p) => (
          <button
            key={p.title}
            className="desk-case"
            onClick={() => act(p.title)}
          >
            <span>{p.title}</span>
            {p.draft && <small>Draft held</small>}
          </button>
        ))}
      </section>
    </div>
  );
}
