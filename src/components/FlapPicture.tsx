import { type CSSProperties, type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { TapHint } from "@/components/TapHint";
import { FLAP_MS, type FlapBox, type FlapLight, type FlapPage, type FlapPart, type FlapSound, type FlapThing, nextStep } from "@/lib/flaps";
import { afterPageMotion } from "@/lib/pageMotion";
import { useTimers } from "@/lib/timers";
import { type EnglishFirst, useT } from "@/lib/language";
import { noPointerClick } from "@/lib/press";
import { playClick, playPageTurn, playYawn } from "@/lib/sfx";
import { repeatPause } from "@/lib/spacing";
import { talking, voiceQuiet } from "@/lib/voice";
import "./flapPicture.css";

/** A story's flaps: what lies on each of its pages and where the parts' pictures are. */
export interface FlapBook {
  /** The page's paper parts and lights by page id. */
  pages: Readonly<Record<string, FlapPage>>;
  /** A part's picture by its name, or nothing while it isn't made yet. */
  pictureOf: (picture: string) => string | undefined;
  /** What the dev server shows for a picture not made yet (a page's by its id, a part's by its name); never seen by players. */
  standIn?: (picture: string) => ReactNode;
}

/** Read out for a thing to tap; what it is, the page's sentence says. */
const FLAP: EnglishFirst = { en: "Flap", de: "Klappe", zh: "小翻页", hi: "फ़्लैप", es: "Solapa", ar: "طيّة", ru: "Клапан" };

const at = ({ x, y, w, h }: FlapBox): CSSProperties => ({ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });

/** Where a part stands once it has moved. */
function movedTo({ move }: FlapPart): string | undefined {
  if (!move) return undefined;
  if (move.by === "slide") return `translate(${move.x}%, ${move.y}%) rotate(${move.turn ?? 0}deg) scale(${move.size ?? 1})`;
  const turn = move.turn ?? 125;
  if (move.edge === "left") return `rotateY(${-turn}deg)`;
  if (move.edge === "right") return `rotateY(${turn}deg)`;
  return `rotateX(${move.edge === "top" ? turn : -turn}deg)`;
}

/** What a step sounds like: the paper always, somebody's yawn only where nobody is reading and not at every tap. */
function play(sound: FlapSound, yawns: { pass: (key: string) => boolean }, thing: string) {
  if (sound === "yawn") {
    if (!talking() && yawns.pass(thing)) playYawn();
  } else if (sound === "light") playClick();
  else playPageTurn(FLAP_MS / 1000);
}

/**
 * The flaps of the page on screen: at which step each of its things is, and what a tap does. A page left and come back
 * to is as the child left it, so a light put out stays out; the book opened anew starts with every light on.
 */
export function useFlaps(book: FlapBook | undefined, pageId: string) {
  const [steps, setSteps] = useState<Readonly<Record<string, number>>>({});
  const stepsRef = useRef(steps);
  const busyUntil = useRef(0);
  // The pages on which the child (or a grown-up) has moved something by hand: there the flaps stop moving by themselves.
  const byHand = useRef(new Set<string>());
  const [yawns] = useState(() => repeatPause());
  const page = book?.pages[pageId];
  const stepOf = useCallback((thing: FlapThing) => steps[`${pageId}/${thing.id}`] ?? 0, [steps, pageId]);

  /** Moves a thing on by one step; false while it still moves (a quick second tap changes nothing). `hand`: a tap or key, not the book itself. */
  const tap = useCallback(
    (thing: FlapThing, hand = true): boolean => {
      const now = performance.now();
      if (now < busyUntil.current) return false;
      if (hand) byHand.current.add(pageId);
      busyUntil.current = now + FLAP_MS * 0.8;
      const key = `${pageId}/${thing.id}`;
      const next = nextStep(thing, stepsRef.current[key] ?? 0);
      stepsRef.current = { ...stepsRef.current, [key]: next };
      setSteps(stepsRef.current);
      for (const sound of thing.steps[next]) play(sound, yawns, key);
      return true;
    },
    [pageId, yawns],
  );

  /** A key moves what hasn't been moved yet, then the page's first thing; false on a page with nothing to move. */
  const tapAny = useCallback((): boolean => {
    const things = page?.things ?? [];
    const thing = things.find((t) => !stepsRef.current[`${pageId}/${t.id}`]) ?? things[0];
    return thing !== undefined && tap(thing);
  }, [page, pageId, tap]);

  /** A thing's step right now, also between two renders (for the flaps moving by themselves). */
  const stepNow = useCallback((thing: FlapThing) => stepsRef.current[`${pageId}/${thing.id}`] ?? 0, [pageId]);
  /** Whether something on this page was moved by hand. */
  const handOn = useCallback(() => byHand.current.has(pageId), [pageId]);

  const touched = page?.things.some((thing) => stepOf(thing) > 0) ?? false;
  return {
    page,
    pageId,
    stepOf,
    stepNow,
    handOn,
    tap,
    tapAny,
    /** Whether the child has moved anything in the book yet: after that a page's hint only shows a ring at first. */
    known: Object.keys(steps).length > 0,
    /** How dark the paper round the picture is now. */
    dusk: page ? (touched ? (page.duskAfter ?? page.dusk) : page.dusk) : 0,
  };
}

/** How long the flaps that move by themselves wait after the page's sentence was read, in ms. */
export const AUTO_AFTER_LINE_MS = 900;
/** The least time a page lies still before its flaps move by themselves: a grown-up reading the sentence aloud (or the voice switched off). */
export const AUTO_READ_MS = 3200;
/** From one step to the next while the flaps move by themselves: the paper moving (`FLAP_MS`) and a calm breath to look. */
export const AUTO_STEP_MS = 2600;

/**
 * The flaps moving by themselves (user request, 22 December 2026: a switch beside the voice's note, `FlapSwitch`, „wenn
 * aus, muss man die Klappfunktionen nicht selbst aktivieren, sondern sie aktivieren sich automatisch; default manuell“).
 * Once the page lies still and its sentence has been read – by the voice, or the time a grown-up takes to read it –
 * each thing on the page goes through its steps once, one after the other, calmly, as a hand would move it, and stops
 * at its last step (somebody asleep behind an open door). A tap by hand takes over: from then on that page waits for
 * the child. Nothing here turns the page; that stays ▶'s.
 */
export function useAutoFlaps(flaps: ReturnType<typeof useFlaps>, on: boolean) {
  const { later, clearAll } = useTimers();
  const { page, pageId, stepNow, handOn, tap } = flaps;
  useEffect(() => {
    if (!on || !page || page.things.length === 0) return;
    const since = performance.now();
    /** The next step of the first thing not at its end yet, then the one after it. */
    const step = () => {
      if (handOn()) return;
      const thing = page.things.find((t) => stepNow(t) < t.steps.length - 1);
      if (!thing) return;
      // A tap still moving (a key's) leaves the paper be for a moment.
      if (!tap(thing, false)) later(step, 400);
      else later(step, AUTO_STEP_MS);
    };
    /** Waits until the page's sentence is read, then starts. */
    const waitForLine = () => {
      if (handOn()) return;
      if (performance.now() - since < AUTO_READ_MS || !voiceQuiet()) later(waitForLine, 250);
      else later(step, AUTO_AFTER_LINE_MS);
    };
    const stop = afterPageMotion(waitForLine);
    return () => {
      stop();
      clearAll();
    };
  }, [on, page, pageId, stepNow, handOn, tap, later, clearAll]);
}

/**
 * A flap book's page (idea Q-01, December 2026): the painted picture and on it one or two things cut from paper, each
 * part with its own edge and shadow, that a tap moves and another tap moves back. Every part and light is a small layer
 * of its own that only `transform` and `opacity` move, so the picture beneath is never painted again (root CLAUDE.md,
 * Drawings). Still and silent until a tap; nothing here turns the page – that is ▶'s (`ChapterBook`).
 */
export function FlapPicture({
  book,
  pageId,
  picture,
  flaps,
  onMiss,
  auto = false,
}: {
  book: FlapBook;
  pageId: string;
  /** The page's painted picture; its stand-in shows while it isn't made yet. */
  picture: string | undefined;
  flaps: ReturnType<typeof useFlaps>;
  /** A tap on something that still moves. */
  onMiss: (x?: number, y?: number) => void;
  /** The flaps move by themselves (`useAutoFlaps`): no hint points at them. */
  auto?: boolean;
}) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number }>();
  // The hint is laid over the picture in px.
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const measure = () => setSize({ w: box.clientWidth, h: box.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // The hint says what can be tapped until the child has moved it; the first one in the book with its hand at once.
  const [knewAtStart] = useState(flaps.known);
  const things = flaps.page?.things ?? [];
  const hinted = auto ? undefined : things.find((thing) => flaps.stepOf(thing) === 0);

  const press = (thing: FlapThing, x?: number, y?: number) => {
    if (!flaps.tap(thing)) onMiss(x, y);
  };

  return (
    <div ref={ref} className="cb-picture fp-page" style={{ "--fp-ms": `${FLAP_MS}ms` } as CSSProperties}>
      {picture ? <img className="fp-ground" src={picture} alt="" draggable={false} /> : <div className="fp-ground">{book.standIn?.(pageId)}</div>}
      {things.map((thing) => {
        const step = flaps.stepOf(thing);
        return (
          <div key={thing.id} className="fp-thing">
            {/* A dark place lies under the parts, so who sleeps there is still seen; a whole picture gone dark takes them with it. */}
            {thing.lights?.map((light, i) => light.dark && light.dark !== "all" && <Dark key={`dark-${i}`} light={light} box={light.dark} step={step} />)}
            {thing.parts.map((part, i) => (
              <Part key={i} part={part} step={step} book={book} />
            ))}
            {thing.lights?.map((light, i) => light.dark === "all" && <Dark key={`dark-${i}`} light={light} step={step} />)}
            {thing.lights?.map((light, i) => (
              <div key={`glow-${i}`} className="fp-glow" style={{ ...at(light.box), opacity: light.on.includes(step) ? 1 : 0 }} />
            ))}
          </div>
        );
      })}
      {things.map((thing) => {
        const step = flaps.stepOf(thing);
        return (
          <button
            key={thing.id}
            type="button"
            className="fp-spot"
            style={at(thing.spot)}
            data-tap={step > 0 ? "done" : ""}
            aria-label={t(FLAP)}
            aria-pressed={step > 0}
            onPointerDown={(e) => {
              e.stopPropagation();
              press(thing, e.clientX, e.clientY);
            }}
            onClick={noPointerClick(() => press(thing))}
          />
        );
      })}
      {hinted && size && (
        <TapHint
          key={hinted.id}
          calm
          hand={!knewAtStart}
          x={((hinted.spot.x + hinted.spot.w / 2) / 100) * size.w}
          y={((hinted.spot.y + hinted.spot.h / 2) / 100) * size.h}
          r={Math.max(30, 0.5 * Math.min((hinted.spot.w / 100) * size.w, (hinted.spot.h / 100) * size.h))}
        />
      )}
    </div>
  );
}

/** The darkness a light leaves behind: over its `box`, or over the whole picture without one. */
function Dark({ light, box, step }: { light: FlapLight; box?: FlapBox; step: number }) {
  const shape = box ? (light.pane ? "fp-dark fp-pane" : "fp-dark") : "fp-dark fp-all";
  return <div className={shape} style={{ ...(box && at(box)), opacity: light.on.includes(step) ? 0 : 1 }} />;
}

/** One paper part: its place, then what moves (a layer of its own), then its picture with the paper's edge and shadow, painted once. */
function Part({ part, step, book }: { part: FlapPart; step: number; book: FlapBook }) {
  const { move } = part;
  const isMoved = part.moved?.includes(step) ?? false;
  const seen = part.seen?.includes(step) ?? true;
  const url = book.pictureOf(part.picture);
  return (
    <div className={part.covered ? "fp-part fp-covered" : "fp-part"} style={{ ...at(part.box), opacity: seen ? 1 : 0 }}>
      <div
        className="fp-move"
        data-edge={move?.by === "hinge" ? move.edge : undefined}
        style={{ transform: isMoved ? movedTo(part) : move?.by === "hinge" ? "rotateX(0deg)" : undefined }}
      >
        {url ? <img className="fp-paper" src={url} alt="" draggable={false} /> : <div className="fp-paper">{book.standIn?.(part.picture)}</div>}
      </div>
    </div>
  );
}

/** Fetches a page's pictures ahead, so its parts come with it. */
export function usePartsAhead(book: FlapBook | undefined, pictures: string[]) {
  const key = pictures.join(" ");
  useEffect(() => {
    for (const picture of key.split(" ")) {
      const url = picture && book?.pictureOf(picture);
      if (url) new Image().src = url;
    }
  }, [book, key]);
}
