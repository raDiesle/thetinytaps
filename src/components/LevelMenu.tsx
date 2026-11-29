import { type ReactNode, useEffect, useRef, useState } from "react";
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
  const sheet = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    // A choice is made by the row's own button (a click from finger, mouse, Enter or Space alike); then the sheet folds
    // away, its job done.
    const onChoice = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("button")) setOpen(false);
    };
    const panel = sheet.current;
    window.addEventListener("keydown", onKey);
    panel?.addEventListener("click", onChoice);
    return () => {
      window.removeEventListener("keydown", onKey);
      panel?.removeEventListener("click", onChoice);
    };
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
            <section ref={sheet} className="level-menu-sheet mode-level" aria-label={label}>
              {children}
            </section>
          </>,
          document.body,
        )}
    </>
  );
}
