import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { useLocation, useNavigate } from "react-router";
// First of the game's own stylesheets, as it was when it was global: the engine's rules come before its parts' and pictures'.
import "./scenes.css";
import { FeedbackLayer, useTapFeedback } from "@/components/TapFeedback";
import { GameEnd } from "@/components/GameEnd";
import { useNoBackgroundMusic } from "@/lib/backgroundMusic";
import { loadRecordings, playChime, softly, playEvening, playLullaby, playRandomNote } from "@/lib/sfx";
import { targetLanguageFor } from "@/content/targetLanguages";
import { pick as pickLanguage, useAppLanguage } from "@/lib/language";
import { pick } from "@/lib/random";
import { afterPageMotion } from "@/lib/pageMotion";
import { REPEAT_PAUSE_MS } from "@/lib/spacing";
import { touchOnly } from "@/lib/device";
import { tapState } from "@/lib/tapTargets";
import { useTimers } from "@/lib/timers";
import { preloadScene, SCENE_ENTRIES, scenePath, sceneTitle } from "./catalog";
import { BOW_AFTER_MS, BOW_KEYFRAMES, BOW_MS, bowFoot, bowOrder, bowStep, curtainEndAt, curtainSoundAt, EVENING_AFTER_MS, layerPoint } from "./curtainCall";
import { intoPicture, mirrorsFor } from "./bleed";
import { placeQuestion } from "./bubblePlace";
import { ARROWS, centre, middleItem, nextInDirection } from "./focus";
import { HELLO_AFTER_MS, HELLO_AGAIN_MS, HELLO_KEYFRAMES, HELLO_MS, HELLO_VOLUME, helloOrder } from "./hello";
import { HideoutContext, peekTimes, SURPRISES } from "./hideout";
import { assignKeys, pressedKey } from "./keys";
import { LaneLayer, type LaneControl } from "./LaneLayer";
import { sceneLanguage } from "./localize";
import { ExitSign, FocusRing, HintRing, KeyBadges, Thumbnail, type Exit, type Lit } from "./marks";
import { capitalize, SCENE_PHRASES } from "./phrases";
import { coloursIn, type ColourTrait } from "./colourParts";
import { nextQuest, questsFor, type Quest } from "./quests";
import { driveDistance, guestFor, roadId, roadsFrom, tripTo, withGuest, type Road, type Trip } from "./roads";
import { hasHints, isQuestMode, type ScenesSettings } from "./settings";
import { loadRiddleSounds, playRiddleSound, riddleSoundReady } from "./riddleSounds";
import { playSound } from "./sounds";
import { gust, poke, SPOTS, SpotEffectArt, spotAt, type SpotEffect } from "./spots";
import { litItems, TORCH_RADIUS, TORCH_STEP, TorchNight } from "./torch";
import { placeBox, type Scene, type SceneItem } from "./types";
import previews from "./vorschau/*.webp?glob";

/** Key presses closer together than this only make ripples. */
const MIN_KEY_MS = 600;
/** Find modes: a key press repeats the question at most this often. */
const REPEAT_QUESTION_MS = 3000;
/** Find modes: pause after a found item before the next question. */
const NEXT_QUESTION_MS = 2600;
/** Sound mode: the first sound waits at most this long for its recording, then the usual sound plays. */
const RIDDLE_WAIT_MS = 2500;
/** Find modes: when the hint ring appears. */
const HINT_AFTER_MS = 8000;
const HINT_AFTER_MISSES = 2;
/** Chain reactions: the next item reacts this long after the one before. */
const CHAIN_STEP_MS = 1100;
/** Bedtime picture: "Nochmal" and the next picture come once the room going dark has had its moment. */
const NIGHT_END_MS = EVENING_AFTER_MS + 2400;
/** Vehicles driving into another picture (idea B-19): how fast they drive, in scene units per second… */
const DRIVE_SPEED = 600;
const DRIVE_MIN_MS = 1400;
const DRIVE_MAX_MS = 3000;
/** …and how long the sign at the edge waits to be followed before the vehicle comes back. */
const GONE_MS = 15000;

/**
 * Per item: how often it was started (remounts restart the animation), whether it is running
 * and, for an item with a hideout, which surprise peeks out this time (index into SURPRISES).
 */
type Plays = Record<string, { count: number; playing: boolean; surprise?: number }>;
/** A vehicle driving out of the picture, gone from it, or driving in; dx is how far off the picture it is then. */
type Drive = { phase: "out" | "gone" | "in"; dx: number; ms: number };

const driveMs = (dx: number) => Math.min(DRIVE_MAX_MS, Math.max(DRIVE_MIN_MS, (Math.abs(dx) / DRIVE_SPEED) * 1000));

/** Colour mode: how much of each colour is left in the grey picture; the rest is white. */
const GREY_SLOPE = 0.55;

/** Colour mode: a dab of paint on the background is this share of the picture's width across. */
const PAINT_RADIUS = 0.14;

/** Colour mode, space bar: of this many random spots off the items, the one furthest from the paint so far gets painted. */
const SPACE_TRIES = 40;

/** Colour mode: a round patch of the background (and overlay) that got its colour back, in picture units. */
type Dab = { x: number; y: number };

/** A point on screen in picture units. */
const pointIn = (matrix: DOMMatrix, clientX: number, clientY: number): [number, number] => {
  const { x, y } = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
  return [x, y];
};

/** Colour mode: a colour as the pale grey it has in the uncoloured picture (same as the grey filter). */
function paleGrey(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const luminance = 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  const v = Math.round(luminance * GREY_SLOPE + 255 * (1 - GREY_SLOPE));
  return `rgb(${v} ${v} ${v})`;
}

/**
 * One svg of the picture's stack, all lying exactly over each other with the picture's viewBox: the still background
 * at the bottom, each item in its own, then what taps bring out, the overlay and the marks. What moves in one layer
 * (a tapped item, a beetle crawling out) has the phone paint only that layer again, never the whole picture – with
 * everything in one svg an old phone painted the whole airport in every frame (idea A-28). `moving` makes it a layer
 * of its own on the graphics card while it moves (its empty rest costs no memory: the card skips transparent tiles);
 * `taps` lets its drawings be tapped (the svg itself never is). Cropping an item's svg to its own box was tried and
 * measured worse (busy 54–62 % instead of 43–53 %, November 2026).
 */
function SceneLayer({ scene, className, moving, taps, children }: { scene: Scene; className?: string; moving?: boolean; taps?: boolean; children: ReactNode }) {
  const classes = ["scene-layer", taps && "scene-taps", moving && "moving", className].filter(Boolean).join(" ");
  return (
    <svg className={classes} viewBox={`0 0 ${scene.width} ${scene.height}`} preserveAspectRatio="xMidYMid meet">
      {children}
    </svg>
  );
}

/**
 * The picture's own drawing `href` (clipped to the picture) again in the room a screen of another shape leaves beside
 * or above and below it, mirrored at the edge, so the scene fills the whole screen (bleed.ts). Not tapped: a tap there
 * lands on the picture's root, which brings something to life where it fell.
 */
function MirroredEdges({ href, mirrors }: { href: string; mirrors: readonly string[] }) {
  return mirrors.map((transform) => <use key={transform} href={href} transform={transform} pointerEvents="none" />);
}

/** Plays `scene` (already in the app language, see localize.ts); the engine's own sentences come from phrases.ts. */
export function ScenePlay({ scene, settings, onKeys }: { scene: Scene; settings: ScenesSettings; onKeys: (keys: boolean) => void }) {
  // A picture that is not translated completely plays in German, voice and keys included (localize.ts).
  const appLanguage = useAppLanguage();
  const language = targetLanguageFor(sceneLanguage(scene.id, appLanguage.id));
  const words = pickLanguage(SCENE_PHRASES, language.id);
  const [plays, setPlays] = useState<Plays>({});
  const [quest, setQuest] = useState<Quest | null>(null);
  /** Answers already found for the current question. */
  const [answered, setAnswered] = useState<ReadonlySet<string>>(new Set());
  const [hint, setHint] = useState(false);
  const [found, setFound] = useState(0);
  const [touched, setTouched] = useState(false);
  /** Explore and colour mode: items tapped at least once (in colour mode: the coloured ones). */
  const [discovered, setDiscovered] = useState<ReadonlySet<string>>(new Set());
  /** All found (B-21): the picture lies in warm evening light until it starts over. */
  const [evening, setEvening] = useState(false);
  /** Colour mode: where the background was painted, by tapping it or an item. */
  const [dabs, setDabs] = useState<Dab[]>([]);
  /** Bedtime pictures: everything is asleep and the room is dark. */
  const [night, setNight] = useState(false);
  /** Keys mode: the item in the glowing frame, moved with the arrow keys; hidden once an item starts. */
  const [focus, setFocus] = useState<SceneItem | null>(null);
  const [lit, setLit] = useState<Lit | null>(null);
  /** What taps on the background brought out and is still playing (spots.tsx). */
  const [effects, setEffects] = useState<SpotEffect[]>([]);
  /** Colour mode: the space bar is held, so its cap on the screen goes down too. */
  const [spaceDown, setSpaceDown] = useState(false);
  const { effects: feedback, ripple, glow } = useTapFeedback();
  const location = useLocation();
  const navigate = useNavigate();
  const roadsOn = settings.mode === "explore";
  // Keys mode wherever there is a keyboard: on a computer from the start, on a tablet from its first key press
  // on – unless a grown-up switched it off with ⌨️. Not with the torch: the light is how things are found there, and
  // letters in the picture would give them away (its keys move the light, or take it to some item).
  const [keyboard, setKeyboard] = useState(() => !touchOnly());
  const keysOn = keyboard && settings.keys && settings.mode !== "torch";
  // Opened by following a vehicle: it drives in, as a guest or back at home. Read once, the play is keyed by scene.
  const [arrival] = useState(() => (roadsOn ? tripTo(scene.id, location.state) : null));
  const [guest] = useState(() => (arrival && !arrival.home ? (guestFor(arrival.road, language.id) ?? null) : null));
  const items = useMemo(() => (guest ? withGuest(scene.items, guest) : scene.items), [scene, guest]);
  // The drawings are made once: every tap, ripple of state and tick re-renders this component, and a fresh element
  // would have React go through the whole background and every item's drawing again (hundreds of svg elements; an old
  // phone's frame). The same element is skipped; a tapped item still starts afresh, its group is keyed by its play.
  const background = useMemo(() => <scene.Background />, [scene]);
  const overlay = useMemo(() => scene.Overlay && <scene.Overlay />, [scene]);
  const arts = useMemo(() => new Map<SceneItem, ReactElement>(items.map((item) => [item, <item.Art key={item.id} />])), [items]);
  const [drives, setDrives] = useState<Record<string, Drive>>(() => {
    const item = guest?.item ?? scene.items.find((i) => i.id === arrival?.road.item);
    if (!arrival || !item) return {};
    const dx = driveDistance(item, arrival.road.faces, scene.width, false);
    return { [item.id]: { phase: "in", dx, ms: driveMs(dx) } };
  });
  const [exits, setExits] = useState<Exit[]>([]);
  const exitsRef = useRef(exits);
  exitsRef.current = exits;
  /** Random picks leave out vehicles that drove off: only their own key or sign follows them. */
  const here = useCallback((list: SceneItem[]) => list.filter((i) => !exitsRef.current.some((e) => e.item === i)), []);

  const questRef = useRef<Quest | null>(null);
  const answeredRef = useRef<ReadonlySet<string>>(answered);
  const discoveredRef = useRef<ReadonlySet<string>>(discovered);
  const focusRef = useRef<SceneItem | null>(null);
  const busyUntil = useRef(new Map<string, number>());
  const celebrating = useRef(false);
  const misses = useRef(0);
  const lastKey = useRef(0);
  const lastQuestion = useRef(0);
  const lastKeyItem = useRef<SceneItem | null>(null);
  /** Taps per vehicle that can drive off: every second one sends it on its way. */
  const driveTaps = useRef(new Map<string, number>());
  /** Hidden surprises: the one each hideout showed last, and the last one shown anywhere. */
  const lastSurprise = useRef(new Map<string, number>());
  const lastSurpriseAnywhere = useRef(-1);
  const nextEffect = useRef(0);
  /** Taps per background spot, so its kinds take turns. */
  const spotTaps = useRef(new Map<number, number>());
  const svgRef = useRef<SVGSVGElement>(null);
  /** The whole picture, all its layers (SceneLayer). */
  const sceneRef = useRef<HTMLDivElement>(null);
  /** Torch mode: the night over the picture, where the light is (picture units) and the items it shines on. */
  const nightRef = useRef<HTMLDivElement>(null);
  const lightAt = useRef<[number, number]>([scene.width / 2, scene.height / 2]);
  const inLight = useRef<ReadonlySet<string>>(new Set());
  // An SVG id without the colons React puts in, so it can go into url(#…).
  const svgId = `scene-${useId().replace(/[^\w-]/g, "")}`;
  const greyId = `${svgId}-grey`;
  /** The background's mirrored copies the screen's shape asks for, beside or above and below the picture (bleed.ts). */
  const [mirrors, setMirrors] = useState<readonly string[]>([]);
  useEffect(() => {
    const root = sceneRef.current;
    if (!root) return;
    const measure = () => {
      const next = mirrorsFor(scene.width, scene.height, root.clientWidth, root.clientHeight);
      setMirrors((prev) => (prev.join() === next.join() ? prev : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [scene]);

  /** The question's bubble steps aside where it would cover what is asked for (bubblePlace.ts), also on a turned screen. */
  const questionRef = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const root = sceneRef.current;
    if (!quest || !root) return;
    const place = () => questionRef.current && placeQuestion(questionRef.current, quest, scene);
    place();
    const observer = new ResizeObserver(place);
    observer.observe(root);
    return () => observer.disconnect();
  }, [quest, scene]);

  const questMode = isQuestMode(settings.mode);
  /** „Geräusch-Rätsel“ (B-02): only a sound is the question, and the items sound with its recordings (soundRiddle.ts). */
  const riddle = settings.mode === "sound";
  const colouring = settings.mode === "colour";
  const torch = settings.mode === "torch";
  /** "Straße malen" (N-43): drawn roads, and what a vehicle drives past wakes up (LaneLayer.tsx). */
  const lanes = settings.mode === "road";
  const laneRef = useRef<LaneControl>(null);
  const quests = useMemo(() => questsFor(settings.mode, scene, language.id), [settings.mode, scene, language.id]);
  const itemsById = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  const roads = useMemo(() => roadsFrom(scene.id), [scene]);
  const allDiscovered = discovered.size === scene.items.length;
  /** Bedtime picture while exploring: tapped items fall asleep, and the end is a quiet night instead of the evening light and the bows. */
  const bedtime = !!scene.bedtime && !colouring && !questMode;
  // The good-night picture is about getting calm: no song in the background there.
  useNoBackgroundMusic(!!scene.bedtime);

  const { later } = useTimers();

  useEffect(() => {
    loadRecordings(new Set(items.map((item) => item.sound)));
  }, [items]);

  const softTap = useCallback(
    (x?: number, y?: number) => {
      ripple(x, y);
      playRandomNote();
    },
    [ripple],
  );

  /** Hidden surprises: never the same twice in a row, neither in one hideout nor one after the other. */
  const nextSurprise = useCallback((item: SceneItem) => {
    const avoid = [lastSurprise.current.get(item.id), lastSurpriseAnywhere.current];
    const choices = SURPRISES.map((_, i) => i).filter((i) => !avoid.includes(i));
    const next = pick(choices);
    lastSurprise.current.set(item.id, next);
    lastSurpriseAnywhere.current = next;
    return next;
  }, []);

  /** Start the item's animation and its sound. Returns false while it is still running. */
  const animate = useCallback(
    (item: SceneItem) => {
      const now = performance.now();
      if (now < (busyUntil.current.get(item.id) ?? 0)) return false;
      busyUntil.current.set(item.id, now + item.durationMs);
      const surprise = item.hideout ? nextSurprise(item) : undefined;
      setPlays((prev) => ({ ...prev, [item.id]: { count: (prev[item.id]?.count ?? 0) + 1, playing: true, surprise } }));
      later(() => setPlays((prev) => ({ ...prev, [item.id]: { ...prev[item.id], playing: false } })), item.durationMs);
      if (riddle) playRiddleSound(item.sound);
      else playSound(item.sound);
      // The surprise says hello once it is out of its hideout; not while looking for something, it would
      // mislead, and not at bedtime, where a bark would wake everyone up.
      if (surprise !== undefined && !questMode && !bedtime) later(() => playSound(SURPRISES[surprise].sound), peekTimes(item).delayMs + 300);
      return true;
    },
    [later, nextSurprise, questMode, bedtime, riddle],
  );

  /** The asked colours each item shows somewhere, read from the drawing once (colour questions, `coloursIn`). */
  const itemColours = useRef(new Map<string, Set<ColourTrait>>());
  const hasColour = (item: SceneItem, colour: ColourTrait) => {
    let colours = itemColours.current.get(item.id);
    if (!colours) {
      const drawn = sceneRef.current?.querySelector(`[data-item="${item.id}"]`);
      if (!drawn) return false;
      colours = coloursIn(drawn);
      itemColours.current.set(item.id, colours);
    }
    return colours.has(colour);
  };

  /** Asks the question (again): its bubble shows it, a sound question plays its sound, and a key asks again only after a while. */
  const ask = useCallback((quest: Quest | null = questRef.current) => {
    lastQuestion.current = performance.now();
    if (quest?.sound) playRiddleSound(quest.sound);
  }, []);

  const newQuestion = useCallback(() => {
    const next = nextQuest(quests, questRef.current);
    questRef.current = next;
    answeredRef.current = new Set();
    celebrating.current = false;
    misses.current = 0;
    setQuest(next);
    setAnswered(answeredRef.current);
    setHint(false);
    if (next) ask(next);
  }, [quests, ask]);

  // Settings can't change while playing, so this only runs once. The first sound question waits for the page to lie
  // still (nothing sounds while it turns) and for its recording, so the child hears the good one first.
  useEffect(() => {
    if (!questMode) return;
    if (!riddle) {
      newQuestion();
      return;
    }
    // Only this mode fetches the riddle's recordings (user request: never loaded while it is off).
    loadRiddleSounds(quests.flatMap((quest) => (quest.sound ? [quest.sound] : [])));
    const first = nextQuest(quests, null);
    questRef.current = first;
    setQuest(first);
    if (!first?.sound) return;
    const sound = first.sound;
    let cancelled = false;
    let stop = () => {};
    const waited = new Promise((resolve) => later(() => resolve(null), RIDDLE_WAIT_MS));
    Promise.race([riddleSoundReady(sound), waited]).then(() => {
      // Not when the child already tapped the loudspeaker meanwhile.
      if (!cancelled) stop = afterPageMotion(() => questRef.current === first && lastQuestion.current === 0 && ask(first));
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  // The hint ring marks an answer that hasn't been found yet; after each found one the wait starts again.
  // Not when looking for a named thing: a ring around it would give it away.
  const hintsOn = hasHints(settings.mode);
  const hintItem = quest?.answers.find((item) => !answered.has(item.id));
  useEffect(() => {
    if (!quest || !hintsOn) return;
    const timer = setTimeout(() => {
      setHint(true);
      // A sound question: the sound once more with the ring, so the child hears what it is looking for.
      if (quest.sound && !celebrating.current) ask(quest);
    }, HINT_AFTER_MS);
    return () => clearTimeout(timer);
  }, [quest, answered, hintsOn, ask]);

  const interacted = () => {
    setTouched(true);
  };

  // „Hier bin ich!“ (B-15): nobody tapped yet, so after a while one item waves gently with its own sound, softly – a
  // few at most, one after the other – and the first tap or key ends it. Only where the child taps freely: a question, the torch's
  // light or a road to draw is its own invitation.
  const greets = !questMode && !torch && !lanes && !touched;
  useEffect(() => {
    if (!greets) return;
    const order = helloOrder(here(items), scene.width, scene.height);
    const waits: ReturnType<typeof setTimeout>[] = [];
    const waves: Animation[] = [];
    const wave = (item: SceneItem) => {
      const root = sceneRef.current;
      // Not a thing that is busy (driving in, playing): its own movement says enough.
      if (!root || performance.now() < (busyUntil.current.get(item.id) ?? 0)) return;
      const layer = root.querySelector(`[data-item="${item.id}"]`)?.closest<SVGSVGElement>("svg.scene-layer");
      if (!layer) return;
      // Like a bow at the end (B-21): the item's own layer moves about its foot, so no picture is painted again.
      const [x, y] = layerPoint(bowFoot(item), scene.width, scene.height, root.clientWidth, root.clientHeight);
      layer.style.transformOrigin = `${x}px ${y}px`;
      waves.push(layer.animate(HELLO_KEYFRAMES, { duration: HELLO_MS, easing: "ease-in-out" }));
      // Its own sound, softly – never a voice. Not in the bedtime picture, which stays calm until the child acts.
      if (!scene.bedtime) softly(HELLO_VOLUME, () => playSound(item.sound));
    };
    const stop = afterPageMotion(() => {
      order.forEach((item, n) => waits.push(setTimeout(() => wave(item), HELLO_AFTER_MS + n * HELLO_AGAIN_MS)));
    });
    return () => {
      stop();
      waits.forEach(clearTimeout);
      // The first tap ends a wave still under way, so the picture is quiet for the thing tapped.
      for (const w of waves) w.cancel();
    };
  }, [greets, items, here, scene]);

  const moveFocus = useCallback((item: SceneItem) => {
    focusRef.current = item;
    setFocus(item);
  }, []);

  /**
   * Everything was discovered (B-21): the light turns warm like an evening, everything found bows once, one after the
   * other from left to right, silently, and one soft sound follows the last bow; then the end's buttons and the trophy.
   * A bow moves the item's own layer (its svg, about the item's foot), so no picture is painted again while it bows.
   */
  const curtainCall = () => {
    setEvening(true);
    later(bowAll, BOW_AFTER_MS - EVENING_AFTER_MS);
    later(playEvening, curtainSoundAt(items.length) - EVENING_AFTER_MS);
  };
  const bowAll = () => {
    const root = sceneRef.current;
    if (!root) return;
    const step = bowStep(items.length);
    bowOrder(items).forEach((item, i) => {
      const layer = root.querySelector(`[data-item="${item.id}"]`)?.closest<SVGSVGElement>("svg.scene-layer");
      if (!layer) return;
      const [x, y] = layerPoint(bowFoot(item), scene.width, scene.height, root.clientWidth, root.clientHeight);
      layer.style.transformOrigin = `${x}px ${y}px`;
      layer.animate(BOW_KEYFRAMES, { duration: BOW_MS, delay: i * step, easing: "ease-in-out" });
    });
  };

  /** Bedtime picture: everything is asleep, so the room goes dark – softly, without dancing or rising hearts. */
  const goodNight = () => {
    setNight(true);
    playLullaby();
  };

  const startOver = () => {
    discoveredRef.current = new Set();
    setDiscovered(discoveredRef.current);
    setDabs([]);
    setNight(false);
    setEvening(false);
    inLight.current = new Set();
  };

  /** The next picture in menu order (after the last one the first). The game stays open, like following a vehicle. */
  const nextId = SCENE_ENTRIES[(SCENE_ENTRIES.findIndex((s) => s.id === scene.id) + 1) % SCENE_ENTRIES.length].id;
  const goToNextScene = () => {
    const { trip: _, ...state } = (location.state ?? {}) as { trip?: Trip };
    navigate(scenePath(nextId), { replace: true, state });
  };
  // Once all is found, the next picture loads during the evening light and the bows, so „Weiter“ shows it at once.
  useEffect(() => {
    if (allDiscovered) preloadScene(nextId);
  }, [allDiscovered, nextId]);

  /** Explore and colour mode: count the item (and colour it in), and celebrate when it was the last one. */
  const discover = (item: SceneItem, x: number, y: number) => {
    // A guest from another picture isn't part of this one.
    if (item === guest?.item || discoveredRef.current.has(item.id)) return;
    discoveredRef.current = new Set(discoveredRef.current).add(item.id);
    setDiscovered(discoveredRef.current);
    // A splash of paint where the colour comes back.
    if (colouring) glow(x, y);
    if (discoveredRef.current.size !== scene.items.length) return;
    later(bedtime ? goodNight : curtainCall, EVENING_AFTER_MS);
  };

  /**
   * Colour mode: the background gets its colour back in a big round patch
   * around the tap, so the houses, trees and hills that don't move can be
   * painted too. A dab right on top of an earlier one adds nothing.
   */
  const paint = (clientX: number, clientY: number) => {
    const matrix = svgRef.current?.getScreenCTM();
    if (!colouring || !matrix) return;
    const { x, y } = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
    // Beside the picture its mirrored copy is painted, so the dab is the one at the point it mirrors.
    dab(...intoPicture(x, y, scene.width, scene.height));
  };

  /** Colour mode: a dab at this point of the picture, in picture units. */
  const dab = (x: number, y: number) => {
    const near = (scene.width * PAINT_RADIUS) / 4;
    setDabs((prev) => (prev.some((d) => Math.hypot(d.x - x, d.y - y) < near) ? prev : [...prev, { x, y }]));
  };

  /**
   * Colour mode, space bar (on a computer): a spot of the grey background where
   * nothing happens gets its colour back. Of a few random spots off the items it
   * takes the one furthest from the paint so far, so each press paints somewhere new.
   */
  const paintSomewhere = () => {
    interacted();
    const boxes = here(items).map((item) => placeBox(item.box, item.place));
    const spots = Array.from({ length: SPACE_TRIES }, () => ({ x: Math.random() * scene.width, y: Math.random() * scene.height }));
    const free = spots.filter(({ x, y }) => !boxes.some(([bx, by, w, h]) => x >= bx && x <= bx + w && y >= by && y <= by + h));
    const room = ({ x, y }: Dab) => Math.min(Infinity, ...dabs.map((d) => Math.hypot(d.x - x, d.y - y)));
    const spot = (free.length ? free : spots).reduce((best, s) => (room(s) > room(best) ? s : best));
    dab(spot.x, spot.y);
    const matrix = svgRef.current?.getScreenCTM();
    if (!matrix) return;
    const { x, y } = new DOMPoint(spot.x, spot.y).matrixTransform(matrix);
    glow(x, y);
    playRandomNote();
  };

  /** Chain reaction: the items after this one react one by one, each telling its part of the story. */
  const runChain = (item: SceneItem) => {
    const chain = scene.chains?.find((c) => c.start === item.id);
    chain?.steps.forEach((step, i) => {
      later(
        () => {
          const next = itemsById.get(step.item);
          if (next) animate(next);
        },
        (i + 1) * CHAIN_STEP_MS,
      );
    });
  };

  /** A vehicle drives into the picture from behind itself, to where it stands. */
  const driveIn = useCallback(
    (item: SceneItem, road: Road) => {
      const dx = driveDistance(item, road.faces, scene.width, false);
      const ms = driveMs(dx);
      busyUntil.current.set(item.id, performance.now() + ms);
      setDrives((prev) => ({ ...prev, [item.id]: { phase: "in", dx, ms } }));
      later(() => setDrives(({ [item.id]: _, ...rest }) => rest), ms);
    },
    [scene, later],
  );

  // Arrived by following a vehicle: it drives in with its sound.
  useEffect(() => {
    if (!arrival) return;
    const { road } = arrival;
    const item = guest?.item ?? itemsById.get(road.item);
    if (!item) return;
    driveIn(item, road);
    playSound(item.sound);
    // So a reload doesn't bring it once more.
    const { trip: _, ...state } = location.state as { trip?: Trip };
    navigate(location.pathname, { replace: true, state });
  }, []);

  /**
   * The vehicle drives off forwards, out of the picture; a sign at that edge
   * follows it. A vehicle of this picture comes back after a while, a guest has gone home.
   */
  const driveOff = (item: SceneItem, road: Road) => {
    const goingHome = item === guest?.item;
    const to = goingHome ? road.from : road.to;
    // The other picture loads while the vehicle drives off, so following its sign shows it at once.
    preloadScene(to);
    const dx = driveDistance(item, road.faces, scene.width, true);
    const ms = driveMs(dx);
    busyUntil.current.set(item.id, Infinity);
    setDrives((prev) => ({ ...prev, [item.id]: { phase: "out", dx, ms } }));
    playSound(item.sound);
    later(() => {
      setDrives((prev) => ({ ...prev, [item.id]: { phase: "gone", dx, ms } }));
      const exit: Exit = { item, to, trip: { road: roadId(road), home: goingHome } };
      setExits((prev) => [...prev, exit]);
      later(() => {
        setExits((prev) => prev.filter((e) => e !== exit));
        if (!goingHome) driveIn(item, road);
      }, GONE_MS);
    }, ms);
  };

  /** Explore mode: every second tap on a vehicle that can drive off sends it away, once its animation is over. */
  const maybeDriveOff = (item: SceneItem) => {
    const road = item === guest?.item ? guest.road : roads.get(item.id);
    if (!roadsOn || !road) return;
    const taps = (driveTaps.current.get(item.id) ?? 0) + 1;
    driveTaps.current.set(item.id, taps);
    if (taps % 2) return;
    busyUntil.current.set(item.id, Infinity);
    later(() => driveOff(item, road), item.durationMs);
  };

  /** Into the other picture, where the vehicle arrives. The game stays open (fullscreen, kid mode). */
  const follow = (exit: Exit) => {
    navigate(`/bilder/${exit.to}/`, { replace: true, state: { ...(location.state as object | null), trip: exit.trip } });
  };

  /** Torch mode: puts the night's hole where the light is, in pixels (also after the screen changed size). */
  const showLight = useCallback(() => {
    const night = nightRef.current;
    const matrix = svgRef.current?.getScreenCTM();
    if (!night || !matrix) return;
    const box = night.getBoundingClientRect();
    const { x, y } = new DOMPoint(...lightAt.current).matrixTransform(matrix);
    night.style.setProperty("--torch-x", `${x - box.left}px`);
    night.style.setProperty("--torch-y", `${y - box.top}px`);
    night.style.setProperty("--torch-r", `${scene.width * TORCH_RADIUS * matrix.a}px`);
  }, [scene]);

  useEffect(() => {
    if (!torch) return;
    showLight();
    window.addEventListener("resize", showLight);
    return () => window.removeEventListener("resize", showLight);
  }, [torch, showLight]);

  /**
   * Torch mode: the light moves to (x, y) in picture units, and what comes into it wakes up – moves, sounds and is
   * counted. `started` is an item the tap or key starts itself anyway.
   */
  const moveLight = (x: number, y: number, started?: string | null) => {
    interacted();
    // The light goes wherever the screen shows the scene, the mirrored room beside the picture too (bleed.ts).
    const svg = svgRef.current;
    const matrix = svg?.getScreenCTM();
    const shown = svg?.getBoundingClientRect();
    const [left, top] = matrix && shown ? pointIn(matrix, shown.left, shown.top) : [0, 0];
    const [right, bottom] = matrix && shown ? pointIn(matrix, shown.right, shown.bottom) : [scene.width, scene.height];
    lightAt.current = [Math.min(right, Math.max(left, x)), Math.min(bottom, Math.max(top, y))];
    showLight();
    const lit = here(litItems(items, ...lightAt.current, scene.width * TORCH_RADIUS));
    const before = inLight.current;
    inLight.current = new Set(lit.map((item) => item.id));
    for (const item of lit) if (!before.has(item.id) && item.id !== started) wake(item);
  };

  /** Torch and road mode: an item the light or a vehicle reaches moves, sounds and is counted. */
  const wake = (item: SceneItem) => {
    animate(item);
    discover(item, ...screenPoint(item));
  };

  /** Torch mode: the light follows a tap, the finger and the mouse. */
  const lightToPointer = (e: PointerEvent) => {
    const matrix = svgRef.current?.getScreenCTM();
    if (!matrix) return;
    // A tapped item starts itself; one the light only moves over is woken by the light.
    const tapped = e.type === "pointerdown" && e.target instanceof Element ? e.target.closest("[data-item]")?.getAttribute("data-item") : null;
    moveLight(...pointIn(matrix, e.clientX, e.clientY), tapped);
  };

  /**
   * An item was tapped or its key was pressed (keys mode).
   */
  const activate = (item: SceneItem, x: number, y: number) => {
    interacted();
    // A vehicle that drove off: its sign (or its key) follows it.
    const exit = exits.find((e) => e.item === item);
    if (exit) {
      follow(exit);
      return;
    }
    // The arrow keys go on from the activated item, but it gets no frame; its key badge lights up instead.
    if (keysOn) {
      focusRef.current = item;
      setFocus(null);
      setLit((prev) => ({ id: item.id, count: (prev?.count ?? 0) + 1 }));
    }
    const quest = questRef.current;

    if (!quest) {
      const started = animate(item);
      if (!started) softTap(x, y);
      paint(x, y);
      discover(item, x, y);
      if (started) {
        runChain(item);
        maybeDriveOff(item);
      }
      return;
    }
    // "Was ist rot?": an item with only a red part is right too.
    const isPart = !quest.answers.includes(item) && quest.colour !== undefined && hasColour(item, quest.colour);
    const isAnswer = quest.answers.includes(item) || isPart;
    if (celebrating.current || (isAnswer && answeredRef.current.has(item.id))) {
      if (!animate(item)) softTap(x, y);
      return;
    }
    if (isAnswer) {
      answeredRef.current = new Set(answeredRef.current).add(item.id);
      setAnswered(answeredRef.current);
      // The item's own animation and the chime are the answer: no shapes fly up (root CLAUDE.md).
      animate(item);
      glow(x, y);
      playChime();
      setHint(false);
      setFound((n) => n + 1);
      misses.current = 0;
      if (answeredRef.current.size >= quest.needed) {
        celebrating.current = true;
        later(() => newQuestion(), NEXT_QUESTION_MS);
      } else {
        // More answers to find: ask again.
        lastQuestion.current = performance.now();
      }
      return;
    }
    animate(item);
    // Wrong item: no "wrong", just say what it is and ask again.
    misses.current++;
    if (hintsOn && misses.current >= HINT_AFTER_MISSES) setHint(true);
    lastQuestion.current = performance.now();
  };

  // The key handler is set up once; this way it always calls the current activate.
  const activateRef = useRef(activate);
  activateRef.current = activate;
  const paintSomewhereRef = useRef(paintSomewhere);
  paintSomewhereRef.current = paintSomewhere;
  const moveLightRef = useRef(moveLight);
  moveLightRef.current = moveLight;

  /** Where an item is on screen, for the glow where it was tapped. */
  const screenPoint = useCallback((item: SceneItem): [number, number] => {
    const [x, y, w, h] = placeBox(item.box, item.place);
    const matrix = svgRef.current?.getScreenCTM();
    if (!matrix) return [window.innerWidth / 2, window.innerHeight / 2];
    const point = new DOMPoint(x + w / 2, y + h / 2).matrixTransform(matrix);
    return [point.x, point.y];
  }, []);

  const keys = useMemo(() => assignKeys(scene.items, language.id, scene.id), [scene, language.id]);
  const keyTurns = useRef(new Map<string, number>());

  const tapItem = (item: SceneItem, e: PointerEvent) => {
    e.stopPropagation();
    activate(item, e.clientX, e.clientY);
  };

  /**
   * A tap on the background: a thing in it that can move (`<Poke>`) moves, and anywhere else something comes out of
   * that part of the picture – wind in the sky, a beetle from the floor (spots.tsx). Never a tap without a reaction.
   */
  const onBackgroundPointer = (e: PointerEvent) => {
    interacted();
    paint(e.clientX, e.clientY);
    const thing = e.target instanceof Element ? e.target.closest("[data-poke]") : null;
    if (thing) {
      const sound = poke(thing);
      playSound(sound);
      return;
    }
    const matrix = svgRef.current?.getScreenCTM();
    const [x, y] = matrix ? pointIn(matrix, e.clientX, e.clientY) : [Number.NaN, Number.NaN];
    const index = spotAt(scene.spots, scene.width, scene.height, x, y);
    if (index < 0) {
      softTap(e.clientX, e.clientY);
      return;
    }
    const turn = spotTaps.current.get(index) ?? 0;
    spotTaps.current.set(index, turn + 1);
    const { kinds } = scene.spots[index];
    const kind = kinds[turn % kinds.length];
    const id = nextEffect.current++;
    // Things walk off towards the middle, so they stay in the picture.
    const effect: SpotEffect = { id, kind, x, y, dir: x < scene.width / 2 ? 1 : -1, variant: Math.floor(turn / kinds.length) };
    setEffects((prev) => [...prev.slice(-5), effect]);
    later(() => setEffects((prev) => prev.filter((other) => other.id !== id)), SPOTS[kind].ms);
    const background = svgRef.current?.querySelector(`#${svgId}-bg`);
    if ((kind === "wind" || kind === "flurry") && svgRef.current && background) gust(svgRef.current, background);
    playSound(SPOTS[kind].sound);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      if (e.repeat) return;
      if (!keyboard) setKeyboard(true);

      /** Starts the item of a key; in torch mode the light goes to it first. */
      const start = (item: SceneItem) => {
        if (torch) moveLightRef.current(...centre(item), item.id);
        // Road mode: a road appears from the waiting vehicle to the item, and the vehicle drives there.
        if (lanes) laneRef.current?.driveTo(centre(item));
        const [x, y] = screenPoint(item);
        activateRef.current(item, x, y);
      };

      // Torch mode: the arrow keys move the light, whether the key badges are on or not.
      const arrow = ARROWS[e.key];
      if (torch && arrow) {
        const step = scene.width * TORCH_STEP;
        const [x, y] = lightAt.current;
        moveLightRef.current(x + arrow[0] * step, y + arrow[1] * step);
        playRandomNote();
        return;
      }

      // Colour mode: the space bar paints the background where nothing happens (Enter still starts the item in the frame).
      if (colouring && e.key === " ") {
        setSpaceDown(true);
        paintSomewhereRef.current();
        return;
      }

      // Keys mode: the key's own item; items sharing a key take turns.
      // Only the item's own animation limits how fast keys can be pressed.
      if (keysOn) {
        // Arrow keys move the glowing frame, Space and Enter start the item in it.
        if (arrow) {
          interacted();
          const from = focusRef.current;
          moveFocus(from ? nextInDirection(items, from, arrow) : middleItem(items, scene.width, scene.height));
          playRandomNote();
          return;
        }
        const key = pressedKey(e, language.id);
        const list = keys.byKey.get(key);
        const open = (i: SceneItem) => questRef.current?.answers.includes(i) && !answeredRef.current.has(i.id);
        let item: SceneItem;
        if (e.key === " " || e.key === "Enter") item = focusRef.current ?? pick(here(items));
        else if (!list) item = pick(here(scene.items));
        else if (list.some(open)) item = list.find(open)!;
        else {
          const turn = keyTurns.current.get(key) ?? 0;
          keyTurns.current.set(key, turn + 1);
          item = list[turn % list.length];
        }
        start(item);
        return;
      }

      const now = performance.now();
      if (now - lastKey.current < MIN_KEY_MS) {
        softTap();
        return;
      }
      lastKey.current = now;
      interacted();

      const quest = questRef.current;
      if (quest) {
        if (!celebrating.current && now - lastQuestion.current > REPEAT_QUESTION_MS) ask(quest);
        else softTap();
        return;
      }
      // Exploring: every key brings another item to life.
      const item = pick(here(items).filter((i) => i !== lastKeyItem.current));
      lastKeyItem.current = item;
      start(item);
    };
    const onKeyUp = (e: KeyboardEvent) => e.key === " " && setSpaceDown(false);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [scene, items, here, keys, screenPoint, colouring, torch, lanes, keyboard, keysOn, ask, softTap, moveFocus, language.id]);

  // Colour mode: everything not yet tapped is pale grey, the background too until the picture is done.
  const grey = colouring && !allDiscovered;
  const greyFilter = `url(#${greyId})`;
  // The grey copy of the background, with holes where it was painted.
  const greyCopy = { filter: greyFilter, mask: `url(#${svgId}-paint)` };
  const sceneClass = ["scene scene-root", colouring && "colouring", night && "night"].filter(Boolean).join(" ");

  return (
    <div
      ref={sceneRef}
      className={sceneClass}
      style={{ "--sky": grey ? paleGrey(scene.sky) : scene.sky, "--ground": grey ? paleGrey(scene.ground) : scene.ground } as CSSProperties}
      onPointerDown={onBackgroundPointer}
      onPointerDownCapture={torch ? lightToPointer : undefined}
      // The mouse moves the light by hovering, a finger by sliding over the picture.
      onPointerMove={torch ? (e) => (e.pointerType === "mouse" || e.buttons) && lightToPointer(e) : undefined}
    >
      <svg ref={svgRef} className="scene-svg" viewBox={`0 0 ${scene.width} ${scene.height}`} preserveAspectRatio="xMidYMid meet">
        {colouring && (
          <defs>
            <filter id={greyId} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
              <feColorMatrix type="saturate" values="0" />
              <feComponentTransfer>
                <feFuncR type="linear" slope={GREY_SLOPE} intercept={1 - GREY_SLOPE} />
                <feFuncG type="linear" slope={GREY_SLOPE} intercept={1 - GREY_SLOPE} />
                <feFuncB type="linear" slope={GREY_SLOPE} intercept={1 - GREY_SLOPE} />
              </feComponentTransfer>
            </filter>
            <radialGradient id={`${svgId}-dab`}>
              <stop offset="0.6" stopColor="#000" />
              <stop offset="1" stopColor="#000" stopOpacity="0" />
            </radialGradient>
            <mask id={`${svgId}-paint`} maskUnits="userSpaceOnUse" x={-scene.width} y={-scene.height} width={3 * scene.width} height={3 * scene.height}>
              <rect x={-scene.width} y={-scene.height} width={3 * scene.width} height={3 * scene.height} fill="#fff" />
              {dabs.map(({ x, y }, i) => (
                <circle key={i} className="scene-dab" cx={x} cy={y} r={scene.width * PAINT_RADIUS} fill={`url(#${svgId}-dab)`} />
              ))}
            </mask>
          </defs>
        )}
        <clipPath id={`${svgId}-box`}>
          <rect width={scene.width} height={scene.height} />
        </clipPath>
        <g id={`${svgId}-picture`} clipPath={`url(#${svgId}-box)`}>
          {/* Colour mode: the picture in colour, and its grey copy on top until it is all painted. */}
          <g id={`${svgId}-bg`}>{background}</g>
          {/* Taps go through the grey copy to the background, whose things move (`<Poke>`). */}
          {grey && <use href={`#${svgId}-bg`} {...greyCopy} pointerEvents="none" />}
        </g>
      </svg>
      {/* An svg of its own, so a background thing moving (`<Poke>`, the wind) never has the mirrored copies painted again. */}
      {mirrors.length > 0 && (
        <SceneLayer scene={scene} className="scene-mirrors">
          <MirroredEdges href={`#${svgId}-picture`} mirrors={mirrors} />
        </SceneLayer>
      )}
      {items.map((item) => {
        const play = plays[item.id];
        const place = item.place;
        const drive = drives[item.id];
        // A guest keeps the class of its own picture, which its animations use.
        const look = item === guest?.item ? guest.look : item.id;
        const peek = play?.playing && play.surprise !== undefined ? { surprise: SURPRISES[play.surprise], ...peekTimes(item) } : null;
        return (
          <SceneLayer key={item.id} scene={scene} taps moving={!!play?.playing || !!drive}>
            <g
              className={drive && `scene-drive ${drive.phase}`}
              style={drive && ({ "--drive-dx": `${drive.dx}px`, "--drive-ms": `${drive.ms}ms` } as CSSProperties)}
            >
              <g
                key={`${item.id}-${play?.count ?? 0}`}
                className={`scene-item item-${look}${play?.playing ? " playing" : ""}${bedtime && discovered.has(item.id) ? " asleep" : ""}`}
                filter={colouring && !discovered.has(item.id) ? greyFilter : undefined}
                data-item={item.id}
                data-tap={quest ? tapState({ goal: quest.answers.includes(item), done: answered.has(item.id) }) : tapState({ done: discovered.has(item.id) })}
                role="button"
                aria-label={capitalize(item.name)}
                onPointerDown={(e) => tapItem(item, e)}
              >
                <g transform={place && `translate(${place.x} ${place.y}) scale(${place.scale})`}>
                  {item.shadow && (
                    <ellipse className="scene-shadow" cx={item.shadow[0]} cy={item.shadow[1]} rx={item.shadow[2]} ry={Math.max(6, item.shadow[2] * 0.12)} />
                  )}
                  <HideoutContext.Provider value={peek}>{arts.get(item)}</HideoutContext.Provider>
                  {(item.hitAreas ?? [item.box]).map(([x, y, w, h], i) => (
                    <rect key={i} className="scene-hit" data-tap-area x={x} y={y} width={w} height={h} />
                  ))}
                </g>
              </g>
            </g>
          </SceneLayer>
        );
      })}
      <SceneLayer scene={scene} className="spot-layer">
        {effects.map((effect) => (
          <SpotEffectArt key={effect.id} effect={effect} />
        ))}
      </SceneLayer>
      {scene.Overlay && (
        <SceneLayer scene={scene} className="scene-overlay">
          <clipPath id={`${svgId}-overlay-box`}>
            <rect width={scene.width} height={scene.height} />
          </clipPath>
          <g id={`${svgId}-overlay-picture`} clipPath={`url(#${svgId}-overlay-box)`}>
            <g id={`${svgId}-overlay`}>{overlay}</g>
            {grey && <use href={`#${svgId}-overlay`} {...greyCopy} />}
          </g>
          <MirroredEdges href={`#${svgId}-overlay-picture`} mirrors={mirrors} />
        </SceneLayer>
      )}
      {/* All found: warm evening light over the picture, an HTML layer of its own that only fades in (B-21). */}
      <div className={`scene-evening${evening ? " on" : ""}`} aria-hidden />
      <SceneLayer scene={scene} className="scene-marks" taps>
        {exits.map((exit) => (
          <ExitSign
            key={exit.item.id}
            exit={exit}
            right={(drives[exit.item.id]?.dx ?? 0) > 0}
            width={scene.width}
            onFollow={(e) => {
              e.stopPropagation();
              interacted();
              follow(exit);
            }}
          />
        ))}
        {keysOn && <KeyBadges scene={scene} keyOf={keys.keyOf} lit={lit} />}
        {keysOn && focus && <FocusRing key={focus.id} box={placeBox(focus.box, focus.place)} />}
        {hint && hintItem && <HintRing box={placeBox(hintItem.box, hintItem.place)} />}
      </SceneLayer>
      {/* Torch mode: the night over everything but the light; it goes when all were found (a bedtime picture stays dark). */}
      {lanes && <LaneLayer ref={laneRef} width={scene.width} height={scene.height} items={items} onPass={wake} />}
      {torch && <TorchNight nightRef={nightRef} off={allDiscovered && !bedtime} />}

      {quest && (
        <button
          type="button"
          key={quest.id}
          ref={questionRef}
          className={quest.item ? "find-question find-item" : quest.sound ? "find-question find-sound" : "find-question"}
          aria-label={quest.question}
          onPointerDown={(e) => {
            e.stopPropagation();
            // The sound again only after a pause; tapped meanwhile, the bubble only ripples (root CLAUDE.md).
            if (quest.sound && performance.now() - lastQuestion.current < REPEAT_PAUSE_MS) ripple(e.clientX, e.clientY);
            else ask(quest);
          }}
        >
          {quest.item && <Thumbnail item={quest.item} />}
          {quest.emoji && <span className="find-emoji">{quest.emoji}</span>}
          {/* Find mode shows only the picture, the sound riddle only its loudspeaker: nothing to read, and the bubble covers less of the scene. */}
          {!quest.item && !quest.sound && <span>{quest.question}</span>}
          {quest.needed > 1 && (
            <span className="find-progress" aria-label={words.of(answered.size, quest.needed)}>
              {Array.from({ length: quest.needed }, (_, i) => (
                <span key={i} className={i < answered.size ? "done" : undefined} />
              ))}
            </span>
          )}
        </button>
      )}
      {found > 0 && (
        <div className="find-stars" aria-label={words.foundCount(found)}>
          {"⭐".repeat(Math.min(found, 10))}
          {found > 10 && <span className="find-count">{found}</span>}
        </div>
      )}
      {!questMode && (
        <div className={`scene-goal${allDiscovered ? " done" : ""}`} aria-label={words.discoveredCount(discovered.size, scene.items.length)}>
          <span className="scene-goal-star">{allDiscovered ? (bedtime ? "🌙" : "🎉") : "⭐"}</span>
          {discovered.size}/{scene.items.length}
        </div>
      )}
      {/* Counted to the end (evening light and bows, the room gone dark or the picture coloured in). */}
      {!questMode && allDiscovered && (
        <GameEnd
          delayMs={bedtime ? NIGHT_END_MS : curtainEndAt(items.length)}
          level={scene.id}
          onAgain={startOver}
          next={{ name: sceneTitle(nextId, appLanguage.id), onNext: goToNextScene, picture: previews[`${nextId}.webp`] }}
        />
      )}
      {/* Colour mode with the key badges on: the space bar, small at the bottom, paints where nothing happens. */}
      {colouring && keysOn && !allDiscovered && (
        <button
          type="button"
          className={`scene-space${spaceDown ? " down" : ""}`}
          aria-label={words.spaceBar}
          onPointerDown={(e) => {
            e.stopPropagation();
            paintSomewhere();
          }}
        >
          <span className="scene-space-top">
            <svg className="scene-space-bar" viewBox="-40 -14 80 28" aria-hidden>
              <path d="M-34 -8 V8 H34 V-8" />
            </svg>
          </span>
        </button>
      )}
      {/* For grown-ups, small in the bottom left corner: keys mode off and on again. Only where there is a keyboard. */}
      {keyboard && settings.mode !== "torch" && (
        <button
          type="button"
          className={`scene-keys-toggle${keysOn ? "" : " off"}`}
          aria-label={words.keysToggle}
          aria-pressed={keysOn}
          onPointerDown={(e) => {
            e.stopPropagation();
            onKeys(!settings.keys);
          }}
        >
          ⌨️
        </button>
      )}
      {!questMode && !touched && (
        <p className="scene-prompt">{(colouring ? words.colourPrompts : lanes ? words.roadPrompts : words.prompts)[keysOn ? "keys" : "tap"]}</p>
      )}
      {/* Only shown by CSS on a phone held upright, where the wide picture gets tiny. */}
      <p className="scene-rotate">
        <span className="scene-rotate-phone" aria-hidden>
          📱
        </span>
        {words.rotate}
      </p>
      <FeedbackLayer effects={feedback} />
    </div>
  );
}
