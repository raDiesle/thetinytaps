import { type PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DevTag } from "@/components/DevTag";
import { type FlapBook, FlapPicture, useAutoFlaps, useFlaps, usePartsAhead } from "@/components/FlapPicture";
import { FlapSwitch } from "@/components/FlapSwitch";
import { GameEnd, type NextLevel } from "@/components/GameEnd";
import { useInnerBack } from "@/components/GameShell";
import { FOR_PARENTS, type ParentsNote, ParentsPage } from "@/components/ParentsPage";
import { StepBack } from "@/components/StepBack";
import { PrintedArrow } from "@/components/PrintedArrow";
import { FeedbackLayer, useTapFeedback } from "@/components/TapFeedback";
import { VoiceSwitch } from "@/components/VoiceSwitch";
import type { TextsLanguageId } from "@/content/texts";
import { PROD } from "@/lib/buildInfo";
import { LIGHT_INK_FROM, partsOf } from "@/lib/flaps";
import { useAppLanguage, useT } from "@/lib/language";
import { noPointerClick } from "@/lib/press";
import { playPageTurn, playRandomNote } from "@/lib/sfx";
import { useStepAddress } from "@/lib/stepAddress";
import { useStoredSettings } from "@/lib/storage";
import { screenChanged, screenTap } from "@/lib/tapGuard";
import { hush, type RecordedVoice, type VoiceLine } from "@/lib/voice";
import "./chapterBook.css";

/** One page of a story book: its picture (found by `pictureOf(id)`) and the sentence a grown-up reads under it. */
export interface StoryPage {
  /** Unique in the story; the picture is found by it. */
  id: string;
  /** What is read aloud, in the book's first language (`first`: German, or English for what is new). */
  text: string;
}

/** One chapter of a story book: its title stands over its first page. */
export interface StoryChapter {
  id: string;
  /** Its heading, in the book's first language, plain words. */
  title: string;
  pages: StoryPage[];
}

/**
 * A story book in another language, kept in `<lang>.ts` beside its first language's data and loaded with that language's
 * texts (`src/content/texts/texts-<lang>.ts`), never imported by the game. A page or title it lacks shows in the book's
 * first language.
 */
export interface StoryTranslation {
  /** Each chapter's title by chapter id. */
  chapters: Record<string, string>;
  /** Each page's sentence by page id. */
  pages: Record<string, string>;
}

/** „Kapitel 4“ in each language, before the chapter's title. */
export const CHAPTER = {
  de: "Kapitel {n}",
  en: "Chapter {n}",
  zh: "第{n}章",
  hi: "अध्याय {n}",
  es: "Capítulo {n}",
  ar: "الفصل {n}",
  ru: "Глава {n}",
};

/** Where the reader is, under the page's words (`pageCount`): this page's number and how many the story has. */
const PAGE_OF = {
  en: "Page {n} of {all}",
  de: "Seite {n} von {all}",
  zh: "第{n}页，共{all}页",
  hi: "पेज {n} / {all}",
  es: "Página {n} de {all}",
  ar: "الصفحة {n} من {all}",
  ru: "Страница {n} из {all}",
};

/**
 * Whether the chapter books read their pages aloud, one switch for all of them (`VoiceSwitch`): a grown-up who tells
 * the stories in their own words wants every book silent, not only the one where they found the switch.
 */
const VOICE_KEY = "tinytaps.chapterBook.v1";

const NEXT = { de: "Weiter", en: "Next", zh: "下一页", hi: "आगे", es: "Siguiente", ar: "التالي", ru: "Дальше" };
const BACK = { de: "Zurückblättern", en: "Page back", zh: "上一页", hi: "पिछला पन्ना", es: "Página anterior", ar: "الصفحة السابقة", ru: "Назад" };

/**
 * A story in chapters read with a grown-up, one page per tap („Tapsis Milchkette“, „Tapsi und die Schnullerfee“). It is
 * opened from its book's choice of stories (`StoryChoice.tsx`) and always starts on its first page – the chapters are no
 * longer listed to start from (user request, 23 November 2026: „zeige nicht mehr die einzelnen Kapitel an, jeder fängt
 * diese immer von Anfang an“); only a link to one of its pages opens it there. On a page the picture fills the room
 * above, and under it what the grown-up reads, with the chapter's title over its first page. Any tap or key turns on
 * (← and Backspace back, and the small, quiet ◀ bottom left – `StepBack` – from the first page back to the choice;
 * ▶ bottom right is the big one, since children go on and grown-ups go back); the corner goes back to the choice
 * (`useInnerBack`), and the last page ends with „Nochmal“, which opens the choice again. A page whose picture isn't
 * made yet is left out in the built site, so no player sees an empty picture (`withPictures`); the dev server shows a
 * paper placeholder in its place, so it can be looked at.
 *
 * With `voice`, Tapsi's voice reads each page's sentence as it comes (user decision, November 2026), from the book's
 * recordings in the app language – a page without one stays silent, never German in another language. The note in the
 * top right corner switches it off for grown-ups who read themselves (`VoiceSwitch`, which places itself). Only the
 * page on screen and the next one are loaded, nothing while it is off.
 *
 * With `flaps` it is a flap book (idea Q-01): paper parts lie on the pictures, a tap moves them, and only ▶ and → turn
 * the page – any other tap ripples and any other key moves the page's flap, so a child playing with a door never skips on.
 */
export function ChapterBook({
  chapters: written,
  pictureOf,
  translations,
  code = "K",
  voice,
  first = "de",
  level,
  trophy = true,
  sections,
  pageCount,
  parents,
  flaps: flapBook,
  opensAt,
  onContents,
  onAgain = onContents,
  next,
}: {
  /** The story, in reading order. */
  chapters: StoryChapter[];
  /** A page's picture by its id, or nothing while it isn't made yet (left out for players, a placeholder in the dev server). */
  pictureOf: (id: string) => string | undefined;
  /** The story in the other languages (`byLanguage`), filled as their texts load. */
  translations?: Partial<Record<TextsLanguageId, StoryTranslation>>;
  /** The letter of its dev tags (`K<chapter>-<page>`). */
  code?: string;
  /** The book's recorded voice (its `stimme/` folder), reading each page aloud; without it the book is silent. */
  voice?: RecordedVoice;
  /**
   * The language its chapters are written in: German for the books written before November 2026, English for what is
   * new (root CLAUDE.md). A page shown in it is read with its recording in that language, so an English page in a German
   * app plays the English one (`recordingUrl`), never a German voice reading English.
   */
  first?: "de" | "en";
  /**
   * The trophy's level, for a story standing at an address below another story of the same game
   * („/abstillen/nachts/“ in the game „/abstillen/“): without it both would give the game's one trophy.
   */
  level?: string;
  /** Whether its end hands over a trophy (`GameEnd trophy`): not for a story read only by parents who looked for it. */
  trophy?: boolean;
  /**
   * Its chapters are only a short story's sections (the everyday stories, U-01): their headings show the section's name
   * alone, without „Chapter 4:“ before it.
   */
  sections?: boolean;
  /**
   * Under the words, small, which page this is and how many the story has („Page 3 of 10“), so a grown-up knows how much
   * is still to come (user request, 8 December 2026, for the everyday stories).
   */
  pageCount?: boolean;
  /**
   * A page after the end that only grown-ups read (U-25): the story's title and the few words for its parents, in the
   * language shown. A small link beside the last page's number (`pageCount`) opens it over the end; it has the step after the last
   * page in the address, so `opensAt` one past the last page opens it.
   */
  parents?: { title: string; note: ParentsNote };
  /** Paper parts on its pictures that a tap moves (`FlapPicture.tsx`); then only ▶ turns the page. */
  flaps?: FlapBook;
  /** The page to open on (its place in the story, from 0): the first, or the one a link names. */
  opensAt: number;
  /** Back to the book's choice of stories (`StoryChoice.tsx`): the corner, ◀ on the first page and „Nochmal“. */
  onContents: () => void;
  /** „Nochmal“ at its end: by default back to the choice (`onContents`); a book of one story at a time opens it again. */
  onAgain?: () => void;
  /**
   * „Weiter“ at its end: the next story with its card's picture, where the book holds several stories read one after
   * the other (the everyday stories, U-27). Without it the end has only „Nochmal“, small in the corner.
   */
  next?: NextLevel;
}) {
  const t = useT();
  const { id: language } = useAppLanguage();
  const translation = language === first ? undefined : translations?.[language as TextsLanguageId];
  const chapters = useMemo(() => withPictures(written, pictureOf), [written, pictureOf]);
  const { pages, where } = useMemo(
    () => ({
      pages: chapters.flatMap((c) => c.pages),
      /** Each page's chapter (its number from 1) and its place in it, for the heading and the dev tag. */
      where: chapters.flatMap((chapter, c) => chapter.pages.map((_, p) => ({ chapter, number: c + 1, first: p === 0, code: `${code}${c + 1}-${p + 1}` }))),
    }),
    [chapters, code],
  );
  const LAST = pages.length - 1;
  const [opened] = useState(() => Math.min(Math.max(0, opensAt), LAST));
  const [index, setIndex] = useState(opened);
  const indexRef = useRef(opened);
  // The parents' page, over the story's end: opened by its link, or by a link to the step after the last page.
  const [forParents, setForParents] = useState(() => parents !== undefined && opensAt > LAST);
  const closeParents = useCallback(() => setForParents(false), []);
  // The page on screen is in the address: its number in the whole story, from 1 (stepAddress.ts); the parents' page after it.
  useStepAddress(forParents ? pages.length + 1 : index + 1);
  const { effects, ripple } = useTapFeedback();

  // `flapsByHand`: a flap book's flaps wait for a tap (the default), else they move by themselves (`FlapSwitch`).
  const [stored, store] = useStoredSettings(VOICE_KEY, { voice: true, flapsByHand: true });
  const reading = voice !== undefined && stored.voice;
  const sentenceOf = useCallback((page: StoryPage) => translation?.pages[page.id] ?? page.text, [translation]);
  /** The language a page's sentence is shown in: the app's where it is translated, else the book's first. */
  const languageOf = useCallback((page: StoryPage) => (translation?.pages[page.id] !== undefined ? language : first), [translation, language, first]);
  const said = sentenceOf(pages[index]);
  // German books keep their old way: a German page in another language has no recording there and stays silent.
  const saidIn = first === "de" ? language : languageOf(pages[index]);
  /** A page's line for the voice: an English-first book's translated page carries its English, whose recording stands in. */
  const lineOf = useCallback(
    (page: StoryPage): VoiceLine =>
      first === "en" && translation?.pages[page.id] !== undefined ? { text: sentenceOf(page), english: page.text } : sentenceOf(page),
    [first, translation, sentenceOf],
  );
  // What comes next: the next page.
  const ahead = index < LAST ? [lineOf(pages[index + 1])] : [];
  const aheadKey = JSON.stringify(ahead);
  const line = lineOf(pages[index]);
  const english = typeof line === "object" ? line.english : undefined;
  useEffect(() => {
    if (!voice || !reading) return;
    voice.say(said, saidIn, { english });
    voice.load(JSON.parse(aheadKey), saidIn);
    // A page turned, the book closed or the voice switched off: what was being read stops.
    return hush;
  }, [voice, reading, said, saidIn, english, aheadKey]);

  const flaps = useFlaps(flapBook, pages[index].id);
  const autoFlaps = flapBook !== undefined && !stored.flapsByHand;
  useAutoFlaps(flaps, autoFlaps && !forParents);
  const partsAhead = flapBook?.pages[pages[index + 1]?.id];
  usePartsAhead(flapBook, partsAhead ? partsOf(partsAhead) : []);

  const show = useCallback(
    (next: number) => {
      indexRef.current = next;
      // Taps right after a page came only ripple, so a double tap doesn't skip a page (`screenTap`).
      screenChanged();
      setIndex(next);
      // The page after this one loads while this one is read.
      const after = pages[next + 1] && pictureOf(pages[next + 1].id);
      if (after) new Image().src = after;
    },
    [pages, pictureOf],
  );

  useEffect(() => show(opened), [show]);

  // While a page is open, the corner goes back to the book's choice of stories; there it leaves the book as always.
  useInnerBack(onContents);

  /** The next page, or ripples and a soft note where it comes too soon, and on the last page. */
  const forward = (x?: number, y?: number) => {
    const now = indexRef.current;
    if (now >= LAST || !screenTap()) {
      ripple(x, y);
      playRandomNote();
      return;
    }
    playPageTurn(0.6);
    show(now + 1);
  };

  /** A tap or key that moves and turns nothing in a flap book: only rings, it is bedtime there. */
  const miss = (x?: number, y?: number) => ripple(x, y);

  /** A page back, or from the first page back to the choice; `StepBack` and ← have asked `screenTap` already. */
  const back = () => {
    playPageTurn(0.6);
    if (indexRef.current === 0) onContents();
    else show(indexRef.current - 1);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.key === "Escape" || forParents) return;
      if (e.key === "ArrowLeft" || e.key === "Backspace") {
        if (screenTap()) back();
        else ripple();
      } else if (!flapBook || e.key === "ArrowRight" || e.key === "PageDown") forward();
      else if (e.target instanceof HTMLButtonElement && (e.key === "Enter" || e.key === " "))
        return; // The button in focus answers by itself.
      else if (!flaps.tapAny()) miss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const page = pages[index];
  const here = where[index];
  const picture = pictureOf(page.id);
  const last = index === LAST;

  return (
    <div
      className={flapBook ? "cb-play fp-book" : "cb-play"}
      data-night={flapBook && flaps.dusk >= LIGHT_INK_FROM ? "" : undefined}
      onPointerDown={(e: PointerEvent) => (flapBook ? miss : forward)(e.clientX, e.clientY)}
    >
      {flapBook && <div className="fp-dusk" style={{ opacity: flaps.dusk }} />}
      <div className="cb-picture-room">
        {flapBook ? (
          <FlapPicture key={page.id} book={flapBook} pageId={page.id} picture={picture} flaps={flaps} onMiss={miss} auto={autoFlaps} />
        ) : picture ? (
          <img key={page.id} className="cb-picture" src={picture} alt="" draggable={false} />
        ) : (
          <div key={page.id} className="cb-picture cb-placeholder">
            <span>Bild folgt</span>
            <small>{page.id}</small>
          </div>
        )}
      </div>
      <div className="cb-words">
        <div className={pageCount ? "cb-words-inner cb-counted" : "cb-words-inner"}>
          {here.first && (
            <h2 className="cb-chapter">
              {!sections && `${t(CHAPTER).replace("{n}", String(here.number))}: `}
              {translation?.chapters[here.chapter.id] ?? here.chapter.title}
            </h2>
          )}
          <p className="cb-text" lang={languageOf(page) === language ? undefined : languageOf(page)}>
            {sentenceOf(page)}
          </p>
          {pageCount && (
            <p className="cb-page-of">
              {t(PAGE_OF)
                .replace("{n}", String(index + 1))
                .replace("{all}", String(pages.length))}
              {last && parents && (
                <button
                  type="button"
                  className="pp-link"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    playPageTurn(0.6);
                    setForParents(true);
                  }}
                  onClick={noPointerClick(() => setForParents(true))}
                >
                  {t(FOR_PARENTS)}
                </button>
              )}
            </p>
          )}
        </div>
      </div>

      {/* ◀ small and quiet in the bottom left corner, for the grown-up (children go on); ▶ big bottom right (user request,
          12 December 2026); both printed into the page's margin (user choice, 14 December 2026). */}
      {!last && <StepBack printed className="cb-back" label={t(BACK)} onBack={back} />}
      {!last && (
        <button
          type="button"
          className="cb-next"
          data-tap
          aria-label={t(NEXT)}
          onPointerDown={(e) => {
            e.stopPropagation();
            forward();
          }}
          onClick={noPointerClick(() => forward())}
        >
          <PrintedArrow to="next" />
        </button>
      )}
      {voice && (
        <VoiceSwitch
          on={stored.voice}
          onToggle={() => store({ voice: !stored.voice })}
          beside={flapBook && <FlapSwitch byHand={stored.flapsByHand} onToggle={() => store({ flapsByHand: !stored.flapsByHand })} />}
        />
      )}
      {/* One story: only „Nochmal“, small in the corners, so the last picture stays free; with a next story „Weiter“ shows its picture. */}
      {last && <GameEnd delayMs={600} onAgain={onAgain} corners={!next} next={next} level={level} trophy={trophy} />}
      {forParents && parents && <ParentsPage title={parents.title} note={parents.note} onBack={closeParents} />}
      <DevTag code={here.code} id={page.id} />
      <FeedbackLayer effects={effects} />
    </div>
  );
}

/**
 * The chapters as players read them: in the built site a page whose picture isn't made yet is left out, and a chapter
 * left without pages with it, so a story waiting for pictures never shows an empty one (user request, November 2026);
 * with `all` (the dev server) every page stays and the missing ones show their placeholder.
 */
export function withPictures(chapters: StoryChapter[], pictureOf: (id: string) => string | undefined, all = !PROD): StoryChapter[] {
  if (all) return chapters;
  return chapters.map((chapter) => ({ ...chapter, pages: chapter.pages.filter((page) => pictureOf(page.id)) })).filter((chapter) => chapter.pages.length > 0);
}
