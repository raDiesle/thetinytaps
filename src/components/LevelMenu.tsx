import { type ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./levelMenu.css";

/**
 * A start screen's level row folded into a side menu (`GameShell levelFold`): on a phone or tablet the row of choices
 * above the cards took a whole row of the screen from them (user request from Gefühle's „Alltagssituationen“, 29
 * November 2026: „Geschichten: 📅 Tage / 😊 Nach Gefühlen“ cost the cards a fifth of a phone's height). So it is a paper
 * note clipped in the top right beside the fullscreen note, naming the choice made (`summary`), and a tap on it slides
 * a sheet of paper in from the right edge holding the row (`children`), one choice under the other. A choice tapped, a
 * tap beside the sheet or Esc folds it away again. On a computer the row stands beside the title instead (`book.css`),
 * so this note shows only where the styles fold the row (`levelMenu.css`).
 */
export function LevelMenu({ summary, label, children }: { summary: string; label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="level-menu-button"
        aria-expanded={open}
        aria-label={`${label}: ${summary}`}
        title={label}
        data-tap
        onClick={() => setOpen(!open)}
      >
        <svg className="level-menu-lines" viewBox="0 0 20 16" aria-hidden>
          <path d="M2 3.2C7 2.6 13 3.4 18 2.8M2 8.1C7.5 7.7 12.5 8.4 18 7.9M2 13C6.5 12.6 13 13.3 18 12.8" />
        </svg>
        <span className="level-menu-summary">{summary}</span>
      </button>
      {open &&
        createPortal(
          <>
            <div className="level-menu-backdrop" aria-hidden onPointerDown={() => setOpen(false)} />
            {/* biome-ignore lint/a11y/useKeyWithClickEvents: the clicks come from the row's own buttons, which Enter and Space press too */}
            <section
              className="level-menu-sheet mode-level"
              aria-label={label}
              // A choice is made by the row's own button; then the sheet folds away, its job done. Heard as the click
              // bubbles up, after the button's own: caught on the way down (or by a DOM listener), it took the sheet away
              // before the button heard the click, and the choice stayed as it was.
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("button")) setOpen(false);
              }}
            >
              {children}
            </section>
          </>,
          document.body,
        )}
    </>
  );
}
