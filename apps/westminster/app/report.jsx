import { useEffect, useRef, useState, useId } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./heraldry";

export default function Report({ report, locate, show }) {
  const anchor = useRef(null),
    card = useRef(null),
    timer = useRef(null);
  const [open, setOpen] = useState(null);
  const id = useId();
  function close() {
    clearTimeout(timer.current);
    setOpen(null);
  }
  function display(pin = false) {
    clearTimeout(timer.current);
    const rect = anchor.current.getBoundingClientRect();
    const width = Math.min(375, window.innerWidth - 28);
    const below = rect.bottom < window.innerHeight * 0.48;
    const offset = below ? rect.bottom + 5 : window.innerHeight - rect.top + 5;
    setOpen((prev) => ({
      pin: pin || prev?.pin,
      style: {
        width,
        left: Math.max(
          14,
          Math.min(window.innerWidth - width - 14, rect.right - width),
        ),
        [below ? "top" : "bottom"]: offset,
        maxHeight: window.innerHeight - offset - 14,
      },
    }));
  }
  function leave() {
    if (!open?.pin) timer.current = setTimeout(close, 200);
  }
  useEffect(() => {
    if (!open) return;
    function outside(e) {
      if (e.target === window) {
        close();
        return;
      }
      if (
        !card.current?.contains(e.target) &&
        !anchor.current?.contains(e.target)
      )
        close();
    }
    function escape(e) {
      if (e.key === "Escape") {
        anchor.current?.focus();
        close();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", outside, true);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", outside, true);
    };
  }, [open]);
  return (
    <>
      <button
        type="button"
        className="margin-info"
        aria-label={"Inspect " + report.title}
        ref={anchor}
        aria-expanded={!!open}
        aria-controls={open ? id : undefined}
        onMouseEnter={() => display()}
        onMouseLeave={leave}
        onFocus={() => display()}
        onClick={() => {
          if (open?.pin) {
            close();
            return;
          }
          display(true);
          requestAnimationFrame(() =>
            card.current?.focus({ preventScroll: true }),
          );
        }}
      >
        <span>i</span>
      </button>
      {open &&
        createPortal(
          <section
            className="margin-report"
            tabIndex={-1}
            role="dialog"
            id={id}
            aria-label={report.title}
            ref={card}
            style={open.style}
            onMouseEnter={() => clearTimeout(timer.current)}
            onMouseLeave={leave}
          >
            <button aria-label="Close report" onClick={close}>
              ×
            </button>
            <div className="caption">
              {report.week ? "Sitting " + report.week : "Archive"}
              {report.place ? " · " + report.place : ""}
            </div>
            <h3>{report.title}</h3>
            {report.matter && <small>{report.matter}</small>}
            <p>{report.detail}</p>
            {report.offer && (
              <p>
                The council answered from local records. For a proposal with no
                precedent, you can opt in to a second opinion under Council
                advice.
              </p>
            )}
            <footer>
              {report.siteId && (
                <button
                  onClick={() => {
                    close();
                    locate(report.siteId);
                  }}
                >
                  <Icon name="map" size={15} />
                  View on map
                </button>
              )}
              {report.week && (
                <button
                  onClick={() => {
                    close();
                    show(report.offer ? "advice" : "realm");
                  }}
                >
                  {report.offer ? "Council advice" : "Royal accounts"}
                </button>
              )}
            </footer>
          </section>,
          document.body,
        )}
    </>
  );
}
