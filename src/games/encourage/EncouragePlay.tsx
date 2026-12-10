import { type PointerEvent, useEffect, useRef, useState } from "react";
import { useInnerBack } from "@/components/GameShell";
import { FeedbackLayer, useTapFeedback } from "@/components/TapFeedback";
import { spokenIn, useAppLanguage, useT } from "@/lib/language";
import { turnPageWith } from "@/lib/look";
import { stepInAddress, useStepAddress } from "@/lib/stepAddress";
import { screenTap } from "@/lib/tapGuard";
import { POSTER_TITLE, SENTENCES } from "./content";
import { ModeSwitch } from "./ModeSwitch";
import { ProgressStrip } from "./ProgressStrip";
import { Picture, Words } from "./poster";
import { partOffset, useEncourageSong } from "./song";
import { encourageVoice } from "./voice";

/** The sentence the song starts with: its chorus sings „I love you“. */
const FIRST_SUNG = SENTENCES.findIndex((s) => s.id === "love");

/**
 * The modes „Lied“ and „Vorlesen“ of „Mutmach-Sätze“ (P-01, P-07), one either or the other by the switch in the bottom
 * right corner (`ModeSwitch`). „Lied“ starts the song at once (`useEncourageSong`), on the big picture of „I love you“,
 * and the page turns to each part's picture as it is sung; taps and keys leave the pictures to the song until it ends
 * or the switch's book stops it. „Vorlesen“ opens on the first picture: a tap on the big picture turns on to the next,
 * and Tapsi's voice reads each once it is recorded. The bar beside the picture (`ProgressStrip`) shows the song's parts
 * and its time left, or the pictures read and still to come. The corner back leads to the poster on the screen, all
 * ten: a tap on a picture turns the page to it shown big. Digits pick a sentence, every other key turns on to the
 * next. Printing is the mode „Poster“ (`PosterView`).
 */
export function EncouragePlay({ reading = false }: { reading?: boolean }) {
  const language = useAppLanguage();
  const t = useT();
  const heading = t(POSTER_TITLE);
  // A link naming a sentence (`?seite=cry`) opens it big; else the song's first picture, where it starts.
  const [linked] = useState(() => SENTENCES.findIndex((s) => s.id === stepInAddress()));
  const [shown, setShown] = useState<number | undefined>(() => {
    if (linked >= 0) return linked;
    return reading ? 0 : FIRST_SUNG;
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

  /** The switch's song: sings the song from the start, turning to its first picture. */
  const singSong = () => {
    song.start();
    if (shownRef.current !== FIRST_SUNG) turnPageWith("forward", () => setShown(FIRST_SUNG));
  };

  /** The switch's book: the song stops and the picture shown is read aloud. */
  const readAloud = () => {
    song.stop();
    const at = shownRef.current;
    if (at === undefined) return;
    const { text, english } = spokenIn(SENTENCES[at].text, language);
    encourageVoice.say(text, language.id, { english });
  };

  /** A tap on the bar's step `index`: the song sings on from that part, reading turns to that picture. */
  const pick = (index: number) => {
    const at = shownRef.current;
    if (song.active()) {
      // The first part starts before its picture's turn (`partAt` -1): turn to it as the switch does.
      if (index === 0) return singSong();
      return song.start(partOffset(song.parts, index));
    }
    if (index !== at) show(index, at !== undefined && index < at ? "back" : "forward");
  };

  // The card „Lied“ was the tap that asked for it: the song starts at once (it waits for the page to lie still by
  // itself). A link to one sentence (`?seite=cry`) and the card „Zum Vorlesen“ open a picture to read instead.
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, as the mode opens.
  useEffect(() => {
    if (!reading && linked < 0) songRef.current.start();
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

  const singing = song.state !== "off";
  return (
    <div className={`mut-play${song.available ? " mut-switched" : ""}`}>
      {current && (
        <ProgressStrip
          shows={singing ? { kind: "song", parts: song.parts, position: song.position, length: song.length } : { kind: "read", shown: shown ?? 0 }}
          onPick={pick}
        />
      )}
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
          <Words sentence={current} className="mut-big-words" />
        </div>
      ) : (
        <div className="mut-poster">
          <p className="mut-heading">{heading}</p>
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
      {song.available && <ModeSwitch singing={singing} onSong={singSong} onRead={readAloud} />}
      <FeedbackLayer effects={effects} />
    </div>
  );
}
