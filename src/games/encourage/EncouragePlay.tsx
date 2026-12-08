import { type PointerEvent, useEffect, useRef, useState } from "react";
import { useInnerBack } from "@/components/GameShell";
import { FeedbackLayer, useTapFeedback } from "@/components/TapFeedback";
import { spokenIn, useAppLanguage, useT } from "@/lib/language";
import { turnPageWith } from "@/lib/look";
import { stepInAddress, useStepAddress } from "@/lib/stepAddress";
import { screenTap } from "@/lib/tapGuard";
import { POSTER_TITLE, SENTENCES, SING_SONG, STOP_SONG } from "./content";
import { Picture, Words } from "./poster";
import { SongButton } from "./SongButton";
import { useEncourageSong } from "./song";
import { encourageVoice } from "./voice";

/** The sentence the song starts with: its chorus sings „I love you“. */
const FIRST_SUNG = SENTENCES.findIndex((s) => s.id === "love");

/**
 * The mode „Lied“ of „Mutmach-Sätze“ (P-01, P-07): the song starts at once (`useEncourageSong`), on the big picture of
 * „I love you“, and the page turns to each part's picture as it is sung; taps and keys leave the pictures to the song
 * until it ends or ♪ stops it. Then, or after the corner back to all ten, it is the poster on the screen: a tap on a
 * picture turns the page to it shown big, and Tapsi's voice reads it once it is recorded; a tap on the big picture turns
 * on to the next. Digits pick a sentence, every other key turns on to the next. Printing is the mode „Poster“
 * (`PosterView`).
 */
export function EncouragePlay() {
  const language = useAppLanguage();
  const t = useT();
  const heading = t(POSTER_TITLE);
  // A link naming a sentence (`?seite=cry`) opens it big; else the song's first picture, where it starts.
  const [shown, setShown] = useState<number | undefined>(() => {
    const step = stepInAddress();
    const index = SENTENCES.findIndex((s) => s.id === step);
    return index < 0 ? FIRST_SUNG : index;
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
    if (shownRef.current !== FIRST_SUNG) turnPageWith("forward", () => setShown(FIRST_SUNG));
  };

  // The card „Lied“ was the tap that asked for it: the song starts at once (it waits for the page to lie still by
  // itself). A link to one sentence (`?seite=cry`) opens that sentence instead, silent until a tap.
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, as the mode opens.
  useEffect(() => {
    if (shownRef.current === FIRST_SUNG) songRef.current.start();
  }, []);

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
            {song.available && <SongButton on={song.state !== "off"} onPress={toggleSong} sing={SING_SONG} stop={STOP_SONG} />}
          </div>
        </div>
      ) : (
        <div className="mut-poster">
          <div className="mut-line">
            <p className="mut-heading">{heading}</p>
            {song.available && <SongButton on={song.state !== "off"} onPress={toggleSong} sing={SING_SONG} stop={STOP_SONG} />}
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
    </div>
  );
}
