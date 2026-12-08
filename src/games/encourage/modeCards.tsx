import type { ReactNode } from "react";
import { SENTENCES } from "./content";
import { INK, PICTURES, PrinterIcon } from "./poster";

/**
 * A start card's face, made like the cards of the Belohnungstafel's wizard (`OptionCard`; user request, 8 December
 * 2026: „ähnliche Visualisierung wie beim Wizard für Tagesplaner“): its name on top, a drawing of what it opens, and a
 * short line for grown-ups under it. Laid into the card as `GameMode.art`, so one tap on it opens the mode – no radio
 * and no „Weiter“, since nothing is asked after it.
 */
function Face({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <span className="mut-face">
      <span className="mut-face-title">{title}</span>
      <span className="mut-face-pic">{children}</span>
      <span className="mut-face-note">{note}</span>
    </span>
  );
}

/** Two notes drawn in ink, as on ♪. */
function Notes() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden>
      <g fill={INK} stroke={INK} strokeLinejoin="round">
        <path d="M15 28 V10 L31 6 V24" fill="none" strokeWidth={3} />
        <path d="M15 10 L31 6 V11 L15 15 Z" strokeWidth={1.5} />
        <ellipse cx={11.5} cy={28.5} rx={4.6} ry={3.6} transform="rotate(-20 11.5 28.5)" />
        <ellipse cx={27.5} cy={24.5} rx={4.6} ry={3.6} transform="rotate(-20 27.5 24.5)" />
      </g>
    </svg>
  );
}

/** „Lied“: the song's first picture („I love you“) as the page shows it, ♪ on its corner. */
export function SongCard({ title, note }: { title: string; note: string }) {
  const url = PICTURES.get("love");
  return (
    <Face title={title} note={note}>
      <span className="mut-face-song">
        {url ? <img src={url} alt="" draggable={false} decoding="async" /> : <span className="mut-missing" />}
        <span className="mut-face-notes">
          <Notes />
        </span>
      </span>
    </Face>
  );
}

/** „Poster“: the printed sheet small – its line on top, the ten pictures in two columns – and the printer beside it. */
export function PosterCard({ title, note }: { title: string; note: string }) {
  return (
    <Face title={title} note={note}>
      <span className="mut-face-poster">
        <span className="mut-mini">
          <span className="mut-mini-title" />
          <span className="mut-mini-grid">
            {SENTENCES.map((s) => {
              const url = PICTURES.get(s.id);
              return (
                <span key={s.id} className="mut-mini-tile" style={{ background: s.wash }}>
                  {url ? <img src={url} alt="" draggable={false} decoding="async" loading="lazy" /> : <span className="mut-missing" />}
                  <span className="mut-mini-words" />
                </span>
              );
            })}
          </span>
        </span>
        <PrinterIcon className="mut-face-printer" />
      </span>
    </Face>
  );
}
