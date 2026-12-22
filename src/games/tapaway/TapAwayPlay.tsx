import { type CSSProperties, type PointerEvent, memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FeedbackLayer, useTapFeedback } from "@/components/TapFeedback";
import { keyOf, toUpper, useLanguagePack } from "@/content/languages";
import type { Countable, LetterEntry, WordEntry } from "@/content/types";
import { asset } from "@/lib/asset";
import { useDevice } from "@/lib/device";
import { useAppLanguage, useT } from "@/lib/language";
import { pick } from "@/lib/random";
import { loadRealSounds, playCroak, playGiggle, playHoot, playMeow, playQuack, playTweet, playWhale } from "@/lib/realSounds";
import { playBlub, playBoing, playChimeNote, playPlop, playPop } from "@/lib/sfx";
import { repeatPause, spaced } from "@/lib/spacing";
import { useTimers } from "@/lib/timers";
import { talking } from "@/lib/voice";
import { SAME_KEY_PAUSE_MS } from "@/games/letters/pace";
import { useSoftTap } from "@/games/letters/softTap";
import { type BagEntry, FIREWORK_KINDS, SURPRISE_KINDS, SurpriseLayer, type SurpriseLimits, useSurprises } from "@/games/letters/Surprises";
import { lettersVoice } from "@/games/letters/voice";
import { MAGIC_FIREWORKS, MAGIC_SURPRISES } from "./magic";
import { freeSpot, type Placed } from "./place";
import { SHAPES, type ShapeKind, ShapeView } from "./shapes";
import "./tapaway.css";

// „Tap Magic“: a toy for banging on the keyboard, the mouse or the screen – no card, nothing to learn or find, only
// cause and effect (user request, 24 November 2026, in the spirit of the keyboard smash toys parents search for). A
// letter key brings that letter big and bright somewhere on the page with the picture of a thing starting with it –
// Frei tippen's words, the word itself never written (user request, 22 December 2026) – its note and, where recorded,
// „B like Ball!“; a digit brings its number with as many of one thing round it; each comes in another way than the one
// before (`ENTRANCES`), so a run of presses stays exciting; every other key and every tap or click opens one of
// Frei tippen's surprises right there, and where none may come yet a bright shape pops up instead. A mouse moving
// leaves a short trail of sparkles. Quick presses one after the other show several things at once, each beside the
// others while there is room (`freeSpot`) – the one game where that is wanted (user request, 24 November 2026) – and
// still within limits, so what can't come only ripples (see CLAUDE.md).

/**
 * A glyph's (letter's or digit's) size: this share of the play area's shorter side, within these limits in px. Smaller
 * than Frei tippen's card, so several stand light on the page instead of chunky (user feedback, 25 November 2026).
 */
export const GLYPH_SHARE = 0.22;
const GLYPH_MIN = 72;
const GLYPH_MAX = 200;
/** A shape's size, the same way. */
export const SHAPE_SHARE = 0.14;
const SHAPE_MIN = 44;
const SHAPE_MAX = 130;
/** A surprise's size, smaller than in Frei tippen for the same reason. */
export const SURPRISE_SHARE = 0.3;
const SURPRISE_MIN = 100;
const SURPRISE_MAX = 260;

/** A digit's number beside its things is this much smaller than a letter, so both fit where a letter would. */
const COUNTED_SHARE = 0.72;
/** A digit's things: each this share of the number's size, on a ring this far from its middle. */
const THING_SHARE = 0.42;
const RING_SHARE = 0.86;
/** A letter's picture beside it: this share of the letter's size, its middle this far from the letter's. */
const PICTURE_SHARE = 0.78;
const PICTURE_GAP = 0.86;

/**
 * The ways a letter, digit or shape comes onto the page and goes again (`tw-in-<name>` in tapaway.css), one after the
 * other never the same, so a run of presses never looks alike (user request, 22 December 2026: „soll immer interessant
 * wirken und spannend“): popping up, dropping in and bouncing, spinning in, swinging in on a corner, wobbling like a
 * jelly, rising from below.
 */
export const ENTRANCES = ["pop", "drop", "spin", "swing", "jelly", "rise"] as const;

/** One way of coming and going. */
export type Entrance = (typeof ENTRANCES)[number];

/** How long a glyph or shape stays, in ms; `tw-pop` in tapaway.css runs exactly this long. */
export const POP_MS = 2200;
/** At most this many glyphs and shapes on the page at once; more presses only ripple. */
export const MAX_POPS = 8;
/**
 * A new glyph or shape comes at most this often: quick enough that a hand running over the keys sees several at once
 * (user request, 24 November 2026), slower than a held-down hand's flood.
 */
export const POP_GAP_MS = 90;
/** Every firework there is here: Frei tippen's and this toy's own. */
const ALL_FIREWORKS: readonly BagEntry[] = [...FIREWORK_KINDS, ...MAGIC_FIREWORKS];
/** Every other surprise: Frei tippen's and this toy's own (`magic/`). */
const NOT_FIREWORKS: readonly BagEntry[] = [...SURPRISE_KINDS.filter((k) => !(FIREWORK_KINDS as readonly string[]).includes(k)), ...MAGIC_SURPRISES];

/**
 * Surprises here come quicker and more at once than in Frei tippen, where they answer beside a card, with kinds of this
 * toy's own besides Frei tippen's (`magic/`), and the fireworks listed as often as it takes for them to be over half of
 * all surprises (user request, 25 November 2026: more fireworks). The fireworks stand first: the shelf's poster draws a
 * fresh bag whose shuffle keeps every kind in place, so its first surprise is the first firework (`tools/gameMoments.ts`).
 */
export const TAP_AWAY_SURPRISES: SurpriseLimits = {
  gapMs: 150,
  maxAtOnce: 5,
  bag: [...Array.from({ length: Math.floor(NOT_FIREWORKS.length / ALL_FIREWORKS.length) + 1 }, () => ALL_FIREWORKS).flat(), ...NOT_FIREWORKS],
};
/** The little burst of sparks every glyph and shape comes with: this many sparks, flying this many of its sizes. */
export const POP_SPARKS = 12;
const SPARK_REACH: [number, number] = [0.55, 0.85];
/** A mouse's sparkles: one at most this often while it moves, each living `SPARKLE_MS`, at most `MAX_SPARKLES` at once. */
export const SPARKLE_GAP_MS = 60;
export const SPARKLE_MS = 700;
export const MAX_SPARKLES = 12;
/**
 * Presses that only ripple share one ripple when they land this close together (a palm on the keys, several fingers on
 * the screen): every ripple is two rings, each a layer of its own, and both hands smashing kept about 18 rings on the
 * page, which alone took a fifth of an old phone's main thread (`bun run perf zaubertasten`, „Mit beiden Händen“,
 * November 2026). A child's single taps, a few a second, still each get theirs.
 */
export const RIPPLE_GAP_MS = 150;
/** Room kept free at the top for ✕, the fullscreen note and ⚙️, in px. */
const TOP_CLEAR = 72;

/** Bright colours for glyphs and shapes, each readable with a white outline on the light page. */
export const POP_COLORS = ["#ff4f6d", "#ff9f1c", "#2ec4b6", "#3a86ff", "#8338ec", "#ff5fb8", "#3ec300", "#ffbe0b"];

/** One spark of a glyph's or shape's burst: its direction in degrees, how far it flies in px, its colour. */
type PopSpark = { angle: number; distance: number; color: string };

/**
 * One glyph or shape on the page; `reach` is how far it and what comes with it reach round its middle. A letter brings
 * the picture of a word starting with it (`picture`, on its `side`), a digit as many of one thing (`count`).
 */
type Pop = { id: number; x: number; y: number; size: number; reach: number; color: string; turn: number; enter: Entrance; sparks: PopSpark[] } & (
  | { kind: "glyph"; text: string; picture?: { word: WordEntry; side: 1 | -1 }; count?: { n: number; thing: Countable } }
  | { kind: "shape"; shape: ShapeKind }
);

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** Where a glyph or shape stands with what comes with it: a letter's middle lies between it and its picture. */
const middleOf = (p: Pop): Placed => (p.kind === "glyph" && p.picture ? { x: p.x + (p.picture.side * p.size * PICTURE_GAP) / 2, y: p.y, reach: p.reach } : p);

/** The game: the whole page is the toy. */
export function TapAwayPlay() {
  const pack = useLanguagePack();
  const { id: language } = useAppLanguage();
  const t = useT();
  const { touchOnly } = useDevice();
  const { effects, ripple } = useTapFeedback();
  const ripples = useMemo(() => spaced(RIPPLE_GAP_MS), []);
  const calmRipple = useCallback((x?: number, y?: number) => ripples.pass() && ripple(x, y), [ripples, ripple]);
  const softTap = useSoftTap(calmRipple);
  const { surprises, spawn } = useSurprises(TAP_AWAY_SURPRISES);
  const { later } = useTimers();
  const root = useRef<HTMLDivElement>(null);
  const sparkles = useRef<HTMLDivElement>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  /** What stands on the page now, to place the next one beside it. */
  const shown = useRef<Pop[]>([]);
  const [started, setStarted] = useState(false);
  const live = useRef(0);
  const nextId = useRef(0);
  const lastPop = useRef(0);
  const lastColor = useRef("");
  const lastEntrance = useRef<Entrance>("pop");
  /** Which of its words each letter shows next: they take turns, so the same key brings another thing each time. */
  const wordIndex = useRef(new Map<string, number>());
  /** The thing the next digit counts, picked ahead so its counting lines are loaded before a key asks for them. */
  const nextThing = useRef<Countable | null>(null);
  const repeats = useMemo(() => repeatPause(SAME_KEY_PAUSE_MS), []);

  // The animals and the giggle of the surprises are real recordings: fetched as play starts, so even the first is real.
  useEffect(() => loadRealSounds([playCroak, playGiggle, playHoot, playMeow, playQuack, playTweet, playWhale]), []);

  const names = useMemo(() => new Map(pack.letters.map((letter, i) => [letter.upper, { letter, line: `${letter.spoken}!`, index: i }])), [pack]);

  /** The word a letter shows next, in turn through its words. */
  const nextWordOf = useCallback((letter: LetterEntry) => letter.words[(wordIndex.current.get(letter.upper) ?? 0) % letter.words.length], []);

  /** A thing to count, never the one just counted. */
  const pickThing = useCallback(() => {
    let thing = pick(pack.countables);
    while (pack.countables.length > 1 && thing === nextThing.current) thing = pick(pack.countables);
    return thing;
  }, [pack]);

  /** The counting lines of `thing` („Three ducks!“), loaded ahead. */
  const countLines = useCallback((thing: Countable) => Array.from({ length: 9 }, (_, i) => pack.countSentence(i + 1, thing)), [pack]);

  // What is said comes from Buchstaben & Zahlen's recordings, a few dozen lines fetched as play starts: each letter's
  // name and the sentence of the word it shows next, the number words, and the counting lines of the next thing.
  useEffect(() => {
    nextThing.current = pickThing();
    lettersVoice.load(
      [
        ...[...names.values()].flatMap(({ letter, line }) => [line, pack.letterSentence(letter, nextWordOf(letter))]),
        ...pack.numberWords.map((w) => `${w}!`),
        ...countLines(nextThing.current),
      ],
      language,
    );
  }, [names, pack, language, nextWordOf, pickThing, countLines]);

  /** The play area's size and where it lies, or nothing before it is drawn. */
  const area = () => root.current?.getBoundingClientRect();

  /** A size for this share of the area's shorter side. */
  const sized = (box: DOMRect, share: number, min: number, max: number) => Math.max(min, Math.min(max, Math.min(box.width, box.height) * share));

  /**
   * A place for something reaching `reach` round its middle, inside the area and clear of the top corners' notes, in px
   * in the area: where the finger landed (`at`, client px), else beside what is already there while there is room.
   */
  const spot = (box: DOMRect, reach: number, at?: { x: number; y: number }) => {
    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(Math.max(min, max), v));
    if (!at) {
      const taken: Placed[] = [...shown.current.map(middleOf), ...surprises.current().map((s) => ({ x: s.x, y: s.y, reach: s.size * 0.45 }))];
      return freeSpot({ width: box.width, height: box.height, top: TOP_CLEAR }, reach, taken);
    }
    return { x: clamp(at.x - box.left, reach, box.width - reach), y: clamp(at.y - box.top, TOP_CLEAR + reach * 0.9, box.height - reach) };
  };

  /** Puts a glyph or shape on the page for `POP_MS`, bursting out with sparks; false when too soon or too many. */
  const pop = useCallback(
    (make: (box: DOMRect, color: string) => Omit<Pop, "id" | "color" | "turn" | "enter" | "sparks">) => {
      const box = area();
      const now = performance.now();
      if (!box || live.current >= MAX_POPS || now - lastPop.current < POP_GAP_MS) return false;
      lastPop.current = now;
      let color = pick(POP_COLORS);
      while (color === lastColor.current) color = pick(POP_COLORS);
      lastColor.current = color;
      const made = make(box, color);
      let enter = pick(ENTRANCES);
      while (enter === lastEntrance.current) enter = pick(ENTRANCES);
      lastEntrance.current = enter;
      // The burst: sparks evenly round it, each a little off its place, in its colour, gold and white.
      const start = rand(0, 360);
      const sparks = Array.from({ length: POP_SPARKS }, (_, i) => ({
        angle: start + (i * 360) / POP_SPARKS + rand(-8, 8),
        distance: made.reach * rand(...SPARK_REACH) + made.size * 0.25,
        color: i % 3 === 0 ? color : i % 3 === 1 ? "#ffc300" : "#fff3b0",
      }));
      const item = { ...made, id: nextId.current++, color, turn: rand(-12, 12), enter, sparks } as Pop;
      live.current++;
      shown.current = [...shown.current, item];
      setPops((list) => [...list, item]);
      later(() => {
        live.current--;
        shown.current = shown.current.filter((p) => p.id !== item.id);
        setPops((list) => list.filter((p) => p.id !== item.id));
      }, POP_MS);
      return true;
    },
    [later],
  );

  /** A bright shape where the finger landed (`at`, client px) or somewhere on the page, with a sound of its own. */
  const popShape = useCallback(
    (at?: { x: number; y: number }) => {
      const shape = pick(SHAPES);
      const done = pop((box) => {
        const size = sized(box, SHAPE_SHARE, SHAPE_MIN, SHAPE_MAX);
        return { kind: "shape", shape, size, reach: size / 2, ...spot(box, size / 2, at) };
      });
      if (done) pick([playPop, playPlop, playBoing, playBlub])();
      return done;
    },
    [pop],
  );

  /** One of Frei tippen's surprises there, else a shape, else only ripples. */
  const surprise = useCallback(
    (at?: { x: number; y: number }) => {
      const box = area();
      if (box) {
        const size = sized(box, SURPRISE_SHARE, SURPRISE_MIN, SURPRISE_MAX);
        const { x, y } = spot(box, size / 2, at);
        if (spawn(x, y, size)) return;
      }
      if (!popShape(at)) softTap(at?.x, at?.y);
    },
    [spawn, popShape, softTap],
  );

  /**
   * A key: its letter with the picture of a word starting with it, or its digit with as many of one thing, big on the
   * page; any other key a surprise.
   */
  const pressKey = useCallback(
    (key: string) => {
      setStarted(true);
      const upper = toUpper(key, pack);
      const name = names.get(upper);
      const digit = /^[0-9]$/.test(key) ? Number(key) : undefined;
      if (!name && digit === undefined) return surprise();
      // The same key again is shown and sounded only after its pause: meanwhile it ripples, silently.
      if (!repeats.pass(upper)) return softTap(undefined, undefined, true);
      const word = name ? nextWordOf(name.letter) : undefined;
      const thing = nextThing.current ?? pickThing();
      const done = pop((box) => {
        const full = sized(box, GLYPH_SHARE, GLYPH_MIN, GLYPH_MAX);
        if (word) {
          // A letter and its picture side by side, on whichever side this time: the pair's middle goes to the free
          // spot, the letter half the gap beside it, so neither reaches into what stands beside them.
          const side = pick([1, -1] as const);
          const reach = full * (0.5 + PICTURE_GAP / 2);
          const at = spot(box, reach);
          return { kind: "glyph", text: upper, size: full, reach, picture: { word, side }, x: at.x - (side * full * PICTURE_GAP) / 2, y: at.y };
        }
        if (!digit) return { kind: "glyph", text: key, size: full, reach: full / 2, ...spot(box, full / 2) };
        // A digit: its number with as many of one thing round it, popping in one by one.
        const size = full * COUNTED_SHARE;
        const reach = size * (RING_SHARE + THING_SHARE / 2);
        return { kind: "glyph", text: key, size, reach, count: { n: digit, thing }, ...spot(box, reach) };
      });
      if (!done) return softTap();
      playChimeNote(name?.index ?? digit ?? 0);
      if (name && word) {
        wordIndex.current.set(upper, (wordIndex.current.get(upper) ?? 0) + 1);
        const sentence = pack.letterSentence(name.letter, word);
        // Its sentence („B like Ball!“) where recorded, else its name – only while nothing else is said, so quick
        // presses never talk over each other; and the sentence of its next word loads meanwhile.
        if (!talking()) lettersVoice.say(lettersVoice.has(sentence, language) ? sentence : name.line, language);
        lettersVoice.load([pack.letterSentence(name.letter, nextWordOf(name.letter))], language);
      } else if (digit !== undefined) {
        const counted = digit === 0 ? `${pack.numberWords[0]}!` : pack.countSentence(digit, thing);
        if (!talking()) lettersVoice.say(lettersVoice.has(counted, language) ? counted : `${pack.numberWords[digit]}!`, language);
        if (digit > 0) {
          nextThing.current = pickThing();
          lettersVoice.load(countLines(nextThing.current), language);
        }
      }
    },
    [pack, names, repeats, pop, surprise, softTap, language, nextWordOf, pickThing, countLines],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      if (!e.repeat) pressKey(keyOf(e, pack));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pressKey, pack]);

  const onPointerDown = (e: PointerEvent) => {
    setStarted(true);
    surprise({ x: e.clientX, y: e.clientY });
  };

  // A mouse moving leaves a short trail of sparkles: tiny layers made here, never by React, each fading by itself.
  const lastSparkle = useRef(0);
  const onPointerMove = (e: PointerEvent) => {
    const layer = sparkles.current;
    const box = area();
    if (e.pointerType !== "mouse" || !layer || !box) return;
    const now = performance.now();
    if (now - lastSparkle.current < SPARKLE_GAP_MS || layer.childElementCount >= MAX_SPARKLES) return;
    lastSparkle.current = now;
    const dot = document.createElement("span");
    dot.className = "tw-sparkle";
    dot.style.cssText = `left:${e.clientX - box.left}px;top:${e.clientY - box.top}px;--c:${pick(POP_COLORS)};--dx:${rand(-14, 14)}px;--dy:${rand(6, 26)}px`;
    dot.addEventListener("animationend", () => dot.remove(), { once: true });
    layer.append(dot);
  };

  // The surprises and the rings follow their own stores: drawn once here, so a glyph coming or going never draws them again.
  const layers = useMemo(
    () => (
      <>
        <SurpriseLayer surprises={surprises} />
        <FeedbackLayer effects={effects} />
      </>
    ),
    [surprises, effects],
  );

  return (
    <div ref={root} className="tw-play" data-tap-keep onPointerDown={onPointerDown} onPointerMove={onPointerMove}>
      {!started && (
        <p className="tw-welcome">
          {touchOnly
            ? t({
                en: "Tap anywhere! 👆",
                de: "Tipp irgendwohin! 👆",
                ru: "Коснись экрана! 👆",
                zh: "点一点屏幕吧！👆",
                hi: "स्क्रीन को छुओ! 👆",
                es: "¡Toca la pantalla! 👆",
                ar: "هيّا نلمس الشاشة! 👆",
              })
            : t({
                en: "Press any key! ⌨️",
                de: "Drück irgendeine Taste! ⌨️",
                ru: "Нажми любую клавишу! ⌨️",
                zh: "随便按一个键吧！⌨️",
                hi: "कोई भी बटन दबाओ! ⌨️",
                es: "¡Pulsa cualquier tecla! ⌨️",
                ar: "هيّا نضغط على أي زر! ⌨️",
              })}
        </p>
      )}
      <div className="tw-pops" aria-hidden>
        {pops.map((p) => (
          <PopView key={p.id} pop={p} />
        ))}
      </div>
      <div ref={sparkles} className="tw-sparkles" aria-hidden />
      {layers}
    </div>
  );
}

/**
 * A glyph or shape: one small HTML layer that comes in its own way (`enter`), stays a moment and goes again, and behind
 * it a burst of sparks flying out as it comes, like a little firework – each moved by transform and opacity alone. A
 * letter's picture peeks out beside it a moment later, a digit's things pop in round it one by one.
 */
const PopView = memo(function PopView({ pop }: { pop: Pop }) {
  const style = {
    left: pop.x - pop.size / 2,
    top: pop.y - pop.size / 2,
    width: pop.size,
    height: pop.size,
    "--c": pop.color,
    "--turn": `${pop.turn}deg`,
    "--life": `${POP_MS}ms`,
  } as CSSProperties;
  const spark = Math.max(14, pop.size * 0.22);
  return (
    <>
      <span className="tw-burst" style={{ left: pop.x, top: pop.y }}>
        {pop.sparks.map((s, i) => (
          <span key={i} className="tw-spark" style={{ "--a": `${s.angle}deg`, "--d": `${s.distance}px`, "--c": s.color, width: spark } as CSSProperties} />
        ))}
      </span>
      <span className={`tw-pop tw-in-${pop.enter} ${pop.kind === "glyph" ? "tw-glyph" : "tw-shape"}`} style={style}>
        {pop.kind === "glyph" ? (
          <span className="tw-glyph-text" style={{ fontSize: pop.size * 0.86 }}>
            {pop.text}
          </span>
        ) : (
          <ShapeView shape={pop.shape} color={pop.color} />
        )}
        {pop.kind === "glyph" && pop.picture && <Peek size={pop.size} {...pop.picture} />}
        {pop.kind === "glyph" && pop.count && <Counted size={pop.size} {...pop.count} />}
      </span>
    </>
  );
});

/** A letter's picture: the thing starting with it, peeking out from behind the letter on its side – never its word. */
function Peek({ word, side, size }: { word: WordEntry; side: 1 | -1; size: number }) {
  const box = size * PICTURE_SHARE;
  const style = {
    left: size / 2 + side * size * PICTURE_GAP - box / 2,
    top: (size - box) / 2,
    width: box,
    height: box,
    fontSize: box * 0.8,
    "--side": side,
  } as CSSProperties;
  return (
    <span className="tw-peek" style={style}>
      {word.image ? <img src={asset(word.image)} alt="" draggable={false} /> : word.emoji}
    </span>
  );
}

/** A digit's things: `n` of one kind on a ring round its number, from the top clockwise, popping in one after the other. */
function Counted({ n, thing, size }: { n: number; thing: Countable; size: number }) {
  const box = size * THING_SHARE;
  return Array.from({ length: n }, (_, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const style = {
      left: size / 2 + Math.cos(angle) * size * RING_SHARE - box / 2,
      top: size / 2 + Math.sin(angle) * size * RING_SHARE - box / 2,
      width: box,
      height: box,
      fontSize: box * 0.82,
      "--delay": `${120 + i * 70}ms`,
    } as CSSProperties;
    return (
      <span key={i} className="tw-thing" style={style}>
        {thing.emoji}
      </span>
    );
  });
}
