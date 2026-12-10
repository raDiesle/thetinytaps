import type { MouseEvent, ReactNode } from "react";
import { useT } from "@/lib/language";
import { levelHref } from "@/lib/levelAddress";
import { useTurnTo } from "@/lib/look";
import { loadOnIntent } from "@/lib/preloadPages";
import { type EncourageLevel, MODE_POSTER, MODE_POSTER_NOTE, MODE_READ, MODE_READ_NOTE, MODE_SONG, MODE_SONG_NOTE, POSTER_TITLE, SENTENCES } from "./content";
import { ReadIcon, SongIcon } from "./ModeSwitch";
import { PICTURES, Words } from "./poster";
import "./encourage.css";

/** The game's own address, whose levels the cards open. */
const HOME = "/mutmach-saetze/";

/** „Als Lied“: the song's first picture („I love you“) as the page shows it, the switch's notes on its corner. */
function SongPicture() {
  const url = PICTURES.get("love");
  return (
    <span className="mut-choice-song">
      {url ? <img src={url} alt="" draggable={false} decoding="async" /> : <span className="mut-missing" />}
      <span className="mut-choice-notes">
        <SongIcon />
      </span>
    </span>
  );
}

/**
 * „Zum Vorlesen“: the first page as it is read – its picture with its sentence under it in the book's serif – and the
 * switch's open book on its corner, so it is plainly not the song's card beside it.
 */
function ReadPicture() {
  const first = SENTENCES[0];
  const url = PICTURES.get(first.id);
  return (
    <span className="mut-choice-read">
      {url ? <img src={url} alt="" draggable={false} decoding="async" /> : <span className="mut-missing" />}
      <Words sentence={first} className="mut-choice-read-words" />
      <span className="mut-choice-notes">
        <ReadIcon />
      </span>
    </span>
  );
}

/**
 * „Als Poster“: the printed sheet small and as it is – its real title on top, the ten pictures in two columns, and
 * beside each a word or two of what its sentence is about (`Sentence.gist`), since the sentence itself would be too
 * small to read there (user request, 8 December 2026: real words, never grey bars, and no printer drawn beside it).
 */
function PosterPicture() {
  const t = useT();
  return (
    <span className="mut-choice-poster">
      <span className="mut-mini">
        <span className="mut-mini-title">{t(POSTER_TITLE)}</span>
        <span className="mut-mini-grid">
          {SENTENCES.map((s) => {
            const url = PICTURES.get(s.id);
            return (
              <span key={s.id} className="mut-mini-tile" style={{ background: s.wash }}>
                {url ? <img src={url} alt="" draggable={false} decoding="async" loading="lazy" /> : <span className="mut-missing" />}
                <span className="mut-mini-words">{t(s.gist)}</span>
              </span>
            );
          })}
        </span>
      </span>
    </span>
  );
}

/** One card: a picture taped onto the page, its name on a paper band across its foot, a line for grown-ups under it. */
function Choice({ level, title, note, children }: { level: EncourageLevel; title: string; note: string; children: ReactNode }) {
  const turnTo = useTurnTo();
  const href = levelHref(HOME, level);
  return (
    <a
      className="mut-choice"
      href={href}
      data-tap
      {...loadOnIntent(href)}
      onClick={(e: MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        turnTo(href, "forward");
      }}
    >
      <span className="mut-choice-pic">
        {children}
        <span className="mut-choice-name">{title}</span>
      </span>
      <span className="mut-choice-note">{note}</span>
    </a>
  );
}

/**
 * The Mutmach-Sätze's three ways, as a menu of three cards at the top of „Sprüche & Karten“ (user request, 8 December
 * 2026: the game moved there from its own line in the book „Gefühle“, and its cards were far too big and overlapping and
 * did not look like a menu): „Als Lied“ sings the song with the pictures, „Zum Vorlesen“ opens them one after the other
 * to read aloud (user request, 10 December 2026, with the switch between the two moved into the corner), „Als Poster“
 * shows the poster as it prints. Each
 * turns the page to its level of `/mutmach-saetze/`, whose ✕ comes back here (`Game.under`).
 */
export function EncourageChoices() {
  const t = useT();
  return (
    <div className="mut-choices">
      <Choice level="lied" title={t(MODE_SONG)} note={t(MODE_SONG_NOTE)}>
        <SongPicture />
      </Choice>
      <Choice level="vorlesen" title={t(MODE_READ)} note={t(MODE_READ_NOTE)}>
        <ReadPicture />
      </Choice>
      <Choice level="poster" title={t(MODE_POSTER)} note={t(MODE_POSTER_NOTE)}>
        <PosterPicture />
      </Choice>
    </div>
  );
}
