import { type PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { useInnerBack } from "@/components/GameShell";
import { PrintRoot } from "@/components/PrintRoot";
import { FeedbackLayer, useTapFeedback } from "@/components/TapFeedback";
import { DEV } from "@/lib/buildInfo";
import { noPointerClick } from "@/lib/press";
import { spokenIn, useAppLanguage, useT } from "@/lib/language";
import { turnPageWith } from "@/lib/look";
import { stepInAddress, useStepAddress } from "@/lib/stepAddress";
import { screenTap } from "@/lib/tapGuard";
import pictureFiles from "./bilder/*.webp?glob";
import { FOR_NAME, POSTER_TITLE, SENTENCES, type Sentence, SING_SONG, STOP_SONG } from "./content";
import type { EncourageSettings } from "./settings";
import { type SongState, useEncourageSong } from "./song";
import { encourageVoice } from "./voice";

/** The painted pictures that are made, by sentence id (`bilder/<id>.webp`). */
const PICTURES = new Map(Object.entries(pictureFiles).map(([file, url]) => [file.slice(file.lastIndexOf("/") + 1, -5), url]));

/** The line over the poster: „For Mila“, or the poster's title where no name is set. */
export function useHeading(name: string) {
  const t = useT();
  const trimmed = name.trim();
  return trimmed ? t(FOR_NAME).replace("{name}", trimmed) : t(POSTER_TITLE);
}

/** A sentence's picture, or (only on the dev server, the game is not published before they are made) its placeholder. */
function Picture({ sentence, className }: { sentence: Sentence; className: string }) {
  const url = PICTURES.get(sentence.id);
  if (url) return <img className={className} src={url} alt="" draggable={false} decoding="async" />;
  return <div className={`${className} mut-missing`}>{DEV ? `bilder/${sentence.id}.webp` : null}</div>;
}

/** One sentence under its picture, set as a story's sentence is (the book's serif, its first letter big and red). */
function Words({ sentence, className }: { sentence: Sentence; className: string }) {
  const t = useT();
  return <p className={className}>{t(sentence.text)}</p>;
}

/** The ink of the drawn note, the books' dark purple line (as `ControlIcon`). */
const INK = "#2a1e5c";

/**
 * ♪: a small round slip of paper with two notes drawn in ink. A tap sings the Mutmach-Lied, a tap while it sings (marked
 * by the highlighter's yellow) stops it. Only for grown-ups to start, so it is small and quiet beside the line.
 */
function SongButton({ state, onPress }: { state: SongState; onPress: () => void }) {
  const t = useT();
  const press = () => {
    if (screenTap()) onPress();
  };
  return (
    <button
      type="button"
      className={`mut-song${state === "off" ? "" : " mut-song-on"}`}
      data-tap
      aria-label={t(state === "off" ? SING_SONG : STOP_SONG)}
      aria-pressed={state !== "off"}
      onPointerDown={press}
      onClick={noPointerClick(press)}
    >
      <svg viewBox="0 0 40 40" aria-hidden>
        <g fill={INK} stroke={INK} strokeLinejoin="round">
          <path d="M15 28 V10 L31 6 V24" fill="none" strokeWidth={3} />
          <path d="M15 10 L31 6 V11 L15 15 Z" strokeWidth={1.5} />
          <ellipse cx={11.5} cy={28.5} rx={4.6} ry={3.6} transform="rotate(-20 11.5 28.5)" />
          <ellipse cx={27.5} cy={24.5} rx={4.6} ry={3.6} transform="rotate(-20 27.5 24.5)" />
        </g>
      </svg>
    </button>
  );
}

/**
 * The poster as it is printed: one sheet of A4 or A3 upright, the line with the child's name on top, the ten sentences
 * in two columns, each picture beside its sentence. Sized in container units of the sheet, so A3 is A4 made bigger.
 */
function PosterSheet({ settings }: { settings: EncourageSettings }) {
  const heading = useHeading(settings.name);
  return (
    <div className={`mut-sheet mut-sheet-${settings.paper.toLowerCase()}`}>
      <h1 className="mut-sheet-title">{heading}</h1>
      <div className="mut-sheet-grid">
        {SENTENCES.map((sentence) => (
          <div key={sentence.id} className="mut-sheet-tile" style={{ background: sentence.wash }}>
            <Picture sentence={sentence} className="mut-sheet-pic" />
            <Words sentence={sentence} className="mut-sheet-words" />
          </div>
        ))}
      </div>
      <p className="mut-sheet-foot">littlestepstogrow.com</p>
    </div>
  );
}

/**
 * „Mutmach-Sätze“ (P-01): the poster on the screen, ten pictures with their sentences. A tap on one turns the page to
 * it shown big, and Tapsi's voice reads it once it is recorded; a tap on the big picture turns on to the next, and the
 * corner goes back to all ten. Digits pick a sentence, every other key turns on to the next. ♪ sings the Mutmach-Lied
 * (P-07, `song.ts`): the page turns to each part's picture as it is sung, and taps and keys leave the pictures to the
 * song until it ends or ♪ stops it. Behind ⚙️ grown-ups set the name and the paper and print it (`EncourageGame`); what
 * is printed is `PosterSheet`, in `PrintRoot`.
 */
export function EncouragePlay({ settings }: { settings: EncourageSettings }) {
  const language = useAppLanguage();
  const heading = useHeading(settings.name);
  // A link naming a sentence (`?seite=cry`) opens it big.
  const [shown, setShown] = useState<number | undefined>(() => {
    const step = stepInAddress();
    const index = SENTENCES.findIndex((s) => s.id === step);
    return index < 0 ? undefined : index;
  });
  const { effects, glow, ripple } = useTapFeedback();
  const current = shown === undefined ? undefined : SENTENCES[shown];
  const shownRef = useRef(shown);
  shownRef.current = shown;

  // The song turns the page to each part's picture as it comes.
  const song = useEncourageSong(language.id, (id) => {
    const index = SENTENCES.findIndex((s) => s.id === id);
    if (index >= 0 && index !== shownRef.current) turnPageWith("forward", () => setShown(index));
  });
  const songRef = useRef(song);
  songRef.current = song;

  useStepAddress(current?.id);
  useInnerBack(
    shown === undefined
      ? undefined
      : () => {
          songRef.current.stop();
          setShown(undefined);
        },
  );

  /** ♪: sings the song from the start, turning to its first picture – or stops it. */
  const toggleSong = () => {
    if (song.active()) return song.stop();
    song.start();
    const first = SENTENCES.findIndex((s) => s.id === "love");
    if (shownRef.current !== first) turnPageWith("forward", () => setShown(first));
  };

  // The sentence shown big is read out (the voice waits for the page to lie still by itself) – never over the song.
  useEffect(() => {
    if (!current || songRef.current.active()) return;
    const { text, english } = spokenIn(current.text, language);
    encourageVoice.say(text, language.id, { english });
  }, [current, language]);

  /** Turns the page to sentence `index` (wrapping round), forward or back. */
  const show = (index: number, direction: "forward" | "back" = "forward") => {
    const next = (index + SENTENCES.length) % SENTENCES.length;
    turnPageWith(direction, () => setShown(next));
  };
  const showRef = useRef(show);
  showRef.current = show;

  // Keys: a digit picks its sentence (1 the first, 0 the tenth), ← goes back, every other key on to the next.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement) return;
      // While the song sings, it turns the pages.
      if (songRef.current.active()) return;
      if (!screenTap()) return;
      const at = shownRef.current;
      if (/^[0-9]$/.test(e.key)) {
        const index = e.key === "0" ? 9 : Number(e.key) - 1;
        if (index !== at) showRef.current(index, at !== undefined && index < at ? "back" : "forward");
        return;
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") showRef.current(at === undefined ? SENTENCES.length - 1 : at - 1, "back");
      else showRef.current(at === undefined ? 0 : at + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const tapped = (e: PointerEvent, index: number) => {
    if (!screenTap()) return;
    // While the song sings, it turns the pages: a tap only sets off rings.
    if (song.active()) return ripple(e.clientX, e.clientY);
    glow(e.clientX, e.clientY);
    show(index);
  };

  const sheet = useMemo(() => <PosterSheet settings={settings} />, [settings]);

  return (
    <div className="mut-play">
      {current ? (
        <div className="mut-big">
          <button
            type="button"
            className="mut-big-picture"
            data-tap
            aria-label={spokenIn(current.text, language).text}
            onPointerDown={(e) => tapped(e, (shown ?? 0) + 1)}
          >
            <Picture sentence={current} className="mut-big-pic" />
          </button>
          <div className="mut-line">
            <Words sentence={current} className="mut-big-words" />
            {song.available && <SongButton state={song.state} onPress={toggleSong} />}
          </div>
        </div>
      ) : (
        <div className="mut-poster">
          <div className="mut-line">
            <p className="mut-heading">{heading}</p>
            {song.available && <SongButton state={song.state} onPress={toggleSong} />}
          </div>
          <div className="mut-grid">
            {SENTENCES.map((sentence, index) => (
              <button
                key={sentence.id}
                type="button"
                className="mut-tile"
                data-tap
                style={{ background: sentence.wash }}
                aria-label={spokenIn(sentence.text, language).text}
                onPointerDown={(e) => tapped(e, index)}
              >
                <Picture sentence={sentence} className="mut-tile-pic" />
                <Words sentence={sentence} className="mut-tile-words" />
              </button>
            ))}
          </div>
        </div>
      )}
      <FeedbackLayer effects={effects} />
      <PrintRoot className="mut-print-root">{sheet}</PrintRoot>
      {/* @page can only be set by a stylesheet; this one comes and goes with the game. */}
      <style>{`@page { size: ${settings.paper} portrait; margin: 0; }`}</style>
    </div>
  );
}
