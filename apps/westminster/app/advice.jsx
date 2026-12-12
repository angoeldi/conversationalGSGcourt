import { useEffect, useState } from "react";

const preference = "westminster-council-model";
function rememberedModel() {
  try {
    return localStorage.getItem(preference);
  } catch {
    return null;
  }
}

// Remember permission to show a button, never permission to send a question.
export function useSecondOpinions(model) {
  const [choice, setChoice] = useState(rememberedModel);
  const current = model ? JSON.stringify([model.id, model.model]) : null;
  useEffect(() => {
    function onStorage(event) {
      if (!event.key || event.key === preference) setChoice(rememberedModel());
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  function select(enabled) {
    const next = enabled ? current : null;
    setChoice(next);
    try {
      if (next) localStorage.setItem(preference, next);
      else localStorage.removeItem(preference);
    } catch {
      // Storage can be disabled. Keep the choice for this tab.
    }
  }
  return [!!current && current === choice, select];
}

export function Advice({ model, enabled, select, close }) {
  return (
    <>
      <p>
        Your council answers from the record of your reign. You can play all
        forty sittings with written advice alone.
      </p>
      {model ? (
        <section className="advice-setting">
          <span className="eyebrow">
            {model.local ? "On this computer" : "External service"}
          </span>
          <h3>
            {model.label} · {model.model}
          </h3>
          <p>
            For an unusual proposal, you can ask for a second opinion.{" "}
            {model.local
              ? "Only when you ask will the game send your question and a brief of the case to the local model."
              : "Only when you ask will the game send your question and a brief of the case to " +
                model.label +
                ". The provider may charge for the request."}
          </p>
          <p>
            The answer goes into your local minutes. Only you can issue an
            order.
          </p>
          <label>
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => select(e.target.checked)}
            />
            Offer second opinions in this browser
          </label>
        </section>
      ) : (
        <section className="advice-setting">
          <span className="eyebrow">Written advice only</span>
          <h3>Second opinions</h3>
          <p>
            No model is available. To use one, follow the setup instructions in
            the README and restart the game server. Ollama runs locally. Groq
            and OpenRouter are external services.
          </p>
        </section>
      )}
      <div className="dialog-actions">
        <button className="primary" onClick={close}>
          Done
        </button>
      </div>
    </>
  );
}
