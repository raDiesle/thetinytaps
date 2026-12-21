import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { BRIGHT_COLORS } from "@/components/TapFeedback";
import {
  boxSize,
  cameraLayer,
  cameraPoint,
  glide,
  gliding,
  type LevelProps,
  useAnyKey,
  useFrames,
  useLevelName,
  levelNow,
  useLevelTimers,
  VIEW_H,
  VIEW_W,
  wobble,
  wobbleSeconds,
  worldHint,
} from "./level";
import { TapHint } from "@/components/TapHint";
import type { BallLook } from "./parts";
import { SITE_TRACK } from "./siteTrack";
import { SLIDE_TRACK } from "./slideTrack";
import { SNOW_TRACK } from "./snowTrack";
import { SPACE_TRACK } from "./spaceTrack";
import { COLOR_TRACK } from "./colorTrack";
import { settledAges } from "./settles";
import { Spot, SpotBoard } from "./spotParts";
import { TrackRail } from "./trackLook";
import { anyStirring, Piece as Layer, PieceRoom, SETTLED_S, stirring } from "./trackPieces";
import { cheerSound, RIDER_R, RIDERS, type Rider, type RiderLook } from "./riders";
import { EXTRA_SOUND_GAP_MS } from "@/lib/spacing";
import { type ColorSort, INK, TrackLook, type TrackTheme } from "./trackTheme";
import { BALL_R, type Pt } from "./path";
import { type Quirk, quirkDealer } from "./trackQuirks";
import { bootAngle, DRAWN_BACK, type Kick, KICK_LEAD, KICK_TURBO, KICK_TURBO_IRON, ready } from "./kicker";
import { useDevice } from "@/lib/device";
import { useAppLanguage, useT } from "@/lib/language";
import { songBeat, songFor } from "./song";
import { shuffle } from "@/lib/random";
import {
  playBoing,
  playHop,
  playChime,
  playChimeNote,
  playClick,
  playCountNote,
  playDeepNote,
  playClonk,
  playDrumNote,
  playKnock,
  playPlop,
  playPop,
  playSongNote,
  playSqueak,
  playThump,
  playTwinkle,
  playWhoosh,
} from "@/lib/sfx";
import { loadRealSounds } from "@/lib/realSounds";
import {
  BAR_STEP,
  BARS,
  BASKET_FULL,
  BASKET_SLOTS,
  buildRoutes,
  CHIMES,
  DRUMS,
  HOPPER,
  LEDGE,
  SONG_BARS,
  SONG_SPEED,
  LEFT1,
  LEFT2,
  PLACE_NAMES,
  partHeights,
  pointAt,
  ROW1A,
  ROW1B,
  ROW2,
  ROW2B,
  ROW3,
  ROW4,
  ROW5,
  ROW5B,
  ROW6,
  ROW7,
  ROW8,
  type Row,
  ROW9,
  ROLL,
  ROLLER,
  ROLLERS,
  rolled,
  rowY,
  SEESAW,
  seesawSpot,
  SHELF,
  shelfSpot,
  slotBoard,
  SLOTS,
  TRACK_H,
  TUNNEL,
  TURBO_FADE,
  ZIGS,
  type Piece,
  type Place,
  type Roller,
  type Route,
  type TrackEvent,
  type Way,
} from "./track";
import {
  BubblePop,
  Chimes,
  Drum,
  FLAP_DOWN,
  FLAP_UP,
  Kicker,
  Hopper,
  inset,
  Loop,
  Peek,
  RollerBody,
  Shelf,
  SHELF_SPOT,
  ShelfKeys,
  Sparkles,
  STAR_GOLD,
  StationArt,
  StretchArt,
  Switch,
  Tunnel,
  Wall,
  WOODEN,
  Xylophone,
} from "./trackParts";
import "./track.css";

const LAND_MS = 380;
const DONE_AFTER_FULL_MS = 2200;
/** A thing picked from the shelf flies into the hopper first. */
const FLY_MS = 380;
/** The tennis ball's hops on the rows: how high, and how far apart. */
const HOP_H = 34;
const HOP_LEN = 130;
/** The soap bubble bursts above the basket. */
const POP_MS = 600;
/**
 * A tapped thing hops this high and this long, twirling, and zooms on faster for a moment (K-03, made plain on 12
 * December 2026: the old push of 320 units a second was eaten at once wherever a part sets the speed – the song's bars,
 * a wheel, a funnel, the loop – so children hardly saw their tap do anything). The turbo multiplies how fast a thing
 * goes everywhere (`pace`), each tap adding `TURBO_TAP` up to `TURBO_MAX`, and fades by `TURBO_FADE` a second.
 */
const NUDGE_MS = 650;
const NUDGE_H = 110;
const TURBO_TAP = 0.8;
const TURBO_MAX = 1.4;
/** How high a quirk throws a thing (`trackQuirks.ts`): a springy wall, the seesaw's fling, a drum's bounce, a hop in the lower stretch, the boot's big kick. */
const QUIRK_HOP = { spring: 80, fling: 150, drum: 70, stretch: 90, kick: 100 };
/** When a hop's landing thump sounds, in seconds. */
const HOP_LAND_S = (NUDGE_MS / 1000) * 0.9;
/** The bars of row 9, first and last, whose scale a thing with the quirk `scaleDown` plays downwards. */
const ROW9_BARS = [BARS.findIndex((b) => b.row === ROW9), BARS.findLastIndex((b) => b.row === ROW9)] as const;
/** Whether a thing meets this surprise on its way. */
const has = (m: Marble, quirk: Quirk) => m.quirks.includes(quirk);
/** The turbo a quirk gives (the loop's, the tunnel's). */
const QUIRK_TURBO = 1;
/** Speed streaks show behind a thing from this much turbo on. */
const STREAKS_FROM = 0.15;
/** Just before and in the tunnel nothing hops, or it would show over the tunnel's roof. */
const NO_HOP = { x0: TUNNEL.x0 - 260, x1: TUNNEL.x1 + BALL_R };
/** A flap or plank this close to where it goes (degrees) is there: less than a tenth of a pixel at its end. */
const NEAR_DEG = 0.05;
/** A spot's wheel turning slower than this (radians a second) stands still: its rim would creep on by about a pixel more. */
const SPIN_REST = 0.03;
/** A tap on the seesaw holds it tipped this long. */
const SEESAW_TAP_MS = 380;
const GLITTER_MS = 900;
/** An animal looks out over the tunnel's roof this long. */
const PEEK_MS = 1700;
/** The switch flips by itself this long after a marble has taken a way (K-01), so the next one takes the other. */
const AUTO_FLIP_MS = 700;
/** A rider (K-05) cheers with its arms up this long after a curve, the loop, the funnel, the trampoline or a tap. */
const CHEER_MS = 900;
/** Riders call „Juhuu!“ at most this often, all of them together, so curves one after the other never make a din. */
const RIDER_CALL_GAP_MS = 2 * EXTRA_SOUND_GAP_MS;
/** How long a bar of the xylophone dips and shines after a hit. */
const BAR_S = 1;
/** In the basket a rider climbs out onto its ball, then waves: how long each takes, in seconds after it came to rest. */
const CLIMB_S = 0.55;
const WAVE_S = 1.8;
/** How fast its arm swings while it waves, in radians a second. */
const WAVE_SPEED = 9;
/** How far above or below the screen a part still joins the song's dance (`dance`), in units of the wall. */
const DANCE_MARGIN = 100;
/**
 * One tap lets out one thing, never more, and nothing leaves the shelf by itself (user decision, 25 November 2026: the
 * shelf letting out the next every two seconds looked as if one tap dropped several marbles). Once nothing is on the
 * run any more and the basket isn't full, the camera goes back up to the shelf this long after, where the hint marks
 * the next thing to tap.
 */
const LOOK_UP_AFTER_MS = 2500;

/**
 * What the magic tunnel does to a marble (K-06), in turn from a random start,
 * so each one comes out different: another colour, stripes, a golden star,
 * dots, or an animal looks out. Other things keep their look; for them an
 * animal looks out.
 */
type Magic = "color" | "stripes" | "star" | "peek" | "dots";
const MAGIC: Magic[] = ["color", "stripes", "star", "peek", "dots"];

/** The camera keeps the lowest marble at least this far above the bottom edge, so it sees where it goes. */
const LEAD_ROOM = 260;
/** How quickly the camera catches up, per second. */
const CAMERA_PULL = 4;
/**
 * The camera may go this far above the wall's top, so the shelf and the hopper
 * sit a bit lower in the picture, clear of the top edge and the ✕.
 */
const TOP_ROOM = 160;
/** All of the wall the camera can show, drawn once as a layer of its own that the camera moves. */
const WALL = { x: 0, y: -TOP_ROOM, w: VIEW_W, h: TRACK_H + TOP_ROOM };
/** With the camera's top lower than this on the wall, the shelf is cut off, and the ⬆ button shows. */
const UP_SHOWN_BELOW = 40;

/** Half the side, in world units, of the small layer a rolling thing is drawn in: its tap circle (56) and a bit more; what reaches beyond it (the speed streaks, `Streaks`) shows by `overflow: visible`, while taps land only inside. */
const MARBLE_PAD = 60;

/**
 * How far above its path a thing is drawn: bigger things sit higher on the
 * rail, the tennis ball hops along the rows, the apple bumps a little because
 * it isn't round, and the soap bubble floats over the rail, bobbing.
 */
function lift(m: Marble, t: number): number {
  const sit = radius(m) - BALL_R;
  switch (m.kind) {
    case "tennis":
      return sit + HOP_H * m.hop * Math.abs(Math.sin((m.dist * Math.PI) / HOP_LEN));
    case "apple":
      return sit + 4 * Math.abs(Math.sin(m.spin));
    case "bubble":
      return sit + 14 + 6 * Math.sin(t / 260);
    default:
      return sit;
  }
}

/** How big a thing is on the run: a rider's clear ball is bigger than a marble (K-05). */
const radius = (m: { kind: Roller; rider: Rider | null }) => (m.rider ? RIDER_R : ROLLER[m.kind].r);

/** The parts in each run's spots, kept from one round to the next while the game is open. */
const keptBuilds = new Map<string, Piece[]>();

interface Marble {
  id: number;
  /** What it is; without the shelf always a marble. */
  kind: Roller;
  color: string;
  /** A marble's pattern, which the tunnel changes. */
  look: BallLook;
  /** The animal riding in it, which makes it a clear ball (K-05); the tunnel leaves such a ball as it is. */
  rider: Rider | null;
  /** When its rider last cheered (ms). */
  cheered: number;
  /** When it was tapped and hopped (K-03), or a quirk threw it up. */
  nudged: number;
  /** How high its latest hop goes. */
  hopH: number;
  /** Its turbo just now (0 – `TURBO_MAX`): how much faster than usual it goes, fading by itself. */
  turbo: number;
  /** Which way it moves, in radians, for its speed streaks. */
  heading: number;
  /** The surprises it meets on its way (`trackQuirks.ts`), and how many drums and walls it has bounced off. */
  quirks: Quirk[];
  /** It has hopped at its lower stretch already (`stretchHop` throws it up once). */
  stretchHopped: boolean;
  /** How far above its path it was drawn last frame, so its heading follows the path, not its hops. */
  lastLift?: number;
  /** The line of the song it plays on row 1 (K-11), counted from the round's first; -1 before its first bar. */
  line: number;
  /** Picked from the shelf: it flies from there into the hopper, starting at `at`. */
  fly: { from: Pt; at: number } | null;
  /** Distance rolled in all, for the tennis ball's hops. */
  dist: number;
  /** How much the tennis ball hops just now (0–1): on the rows, not in the parts. */
  hop: number;
  /** Which section of the run it is on (`Routes.sections`). */
  section: number;
  /** The part in the spot it is passing through, taken when it got there. */
  piece: Piece;
  /** The way it takes at the switch, taken when it got there. */
  way: Way;
  /** Distance along the section. */
  s: number;
  v: number;
  /** The next event in the section this marble will fire. */
  next: number;
  /** Rolling turn in radians, for the stripe on the marble. */
  spin: number;
  x: number;
  y: number;
}

interface Landed {
  id: number;
  kind: Roller;
  color: string;
  look: BallLook;
  rider: Rider | null;
  /** When its rider began to wave last (ms): once it has climbed out, and again at each tap. */
  waveAt: number;
  from: Pt;
  to: Pt;
  at: number;
}

/** What moves in a spot: when its part was last hit and swapped, and how its wheel turns. */
interface SpotState {
  /** When each step of its part last happened. */
  hits: number[];
  swapped: number;
  angle: number;
  spin: number;
  /** A part tapped in while a marble was inside; it goes in as soon as the marble is out. */
  pending: Piece | null;
}

/** Sparkles rising from where the wall was tapped, or where a marble leaves the tunnel. */
interface Glitter {
  id: number;
  x: number;
  y: number;
  at: number;
}

/** The most steps a spot's part has (`SpotKind.steps`). */
const MAX_STEPS = 6;

/** Times something along the way was last hit, one per thing, for its flash or swing. */
const never = (n: number) => Array.from({ length: n }, () => -Infinity);

/**
 * A long wooden marble run down a tall wall. Three big things lie on a shelf
 * over the first row (K-07), and tapping one lets out just that one. Each rolls
 * over a xylophone, through spots that hold a bell, a funnel, a paddle wheel or
 * another of its world's parts, rides the seesaw, goes through the tunnel, zigzags down past
 * bumpers, loops the loop, hops over three drums, knocks the chimes and plays
 * a whole scale, and goes down its world's own stretch (`trackStretches.ts`: the
 * wooden run's helix tower, step lifter and tipping troughs) into the basket – each its own way: the tennis
 * ball hops, the iron ball rumbles slowly with deep notes, the soap bubble
 * floats and bursts above the basket. The camera follows them down. When the
 * basket is full a flag springs up out of it. Tapping a spot swaps its part,
 * and the next thing takes the new way.
 *
 * The child can join in all the time: a tapped thing hops and twirls (K-03),
 * the bars, seesaw, drums, chimes, looping, tunnel and basket sound and move
 * when tapped, and the bare wall sparkles (K-04). Every marble comes out of
 * the tunnel changed (K-06).
 *
 * The same run comes in other worlds too (K-18, `look`): colours, snow, space, a water
 * slide and a building site, each with its own wall, things, parts for the spots, stations in place of the seesaw, the
 * looping, the drums and the chimes, stretch down the lower wall and end.
 */
function Run({ sound, say, onDone, onGoal, look }: LevelProps & { look: TrackTheme }) {
  const label = useLevelName(look.level);
  // `t` is the time everywhere here, so the translation helper gets another name.
  const tr = useT();
  // What comes a moment after a landing (its note, the end) is dropped when the run is left before it.
  const { later } = useLevelTimers();
  const routes = useMemo(() => buildRoutes(look), [look]);
  const heights = useMemo(() => partHeights(routes), [routes]);
  useEffect(() => loadRealSounds([...Object.values(look.release), look.landSound, look.fullSound]), [look]);
  /** How long the whole run is with the parts it starts with, for how much of it lies behind a thing. */
  const runLength = useMemo(
    () =>
      routes.sections.reduce(
        (sum, sec) =>
          sum +
          (sec.kind === "fixed"
            ? sec.route.total
            : sec.kind === "spot"
              ? routes.pieces[sec.spot][look.build[sec.spot]].total
              : Math.min(routes.ways.left.total, routes.ways.right.total)),
        0,
      ),
    [routes, look],
  );
  const build = useRef<Piece[]>([...(keptBuilds.get(look.level) ?? look.build)]);
  const spots = useRef<SpotState[]>(SLOTS.map(() => ({ hits: never(MAX_STEPS), swapped: -Infinity, angle: 0, spin: 0, pending: null })));
  const marbles = useRef<Marble[]>([]);
  const landed = useRef<Landed[]>([]);
  const nextId = useRef(0);
  const fullAt = useRef(Infinity);
  /** The tube that got full first, in a run that sorts by colour. */
  const fullTube = useRef(-1);
  /** How long a thing takes from the run's end to where it comes to rest. */
  const landMs = look.sort?.hopMs ?? LAND_MS;
  const bars = useRef(never(BARS.length));
  const bumps = useRef(never(routes.turns.length));
  /** When each cue of the world's own stretch last fired (its tower, ski jump, orbit, …). */
  const cues = useRef(never(routes.cues));
  const drums = useRef(never(DRUMS.length));
  const chimes = useRef(never(CHIMES.length));
  const looped = useRef(-Infinity);
  /** The song row 1 plays (K-11), the one children of the app language know, and the next line to give out. */
  const song = songFor(useAppLanguage().id);
  const songLine = useRef(0);
  const tilt = useRef(SEESAW.rest);
  const seesawTapped = useRef(-Infinity);
  const basketTapped = useRef(-Infinity);
  const glitters = useRef<Glitter[]>([]);
  const peek = useRef({ at: -Infinity, animal: look.peekers[0] });
  const [magicStart] = useState(() => Math.floor(Math.random() * MAGIC.length));
  /** Deals each thing let out its surprises, never one the thing before had (`trackQuirks.ts`). */
  const [dealQuirks] = useState(() => quirkDealer());
  const svg = useRef<SVGSVGElement>(null);
  // Where the moving pieces of the world's stretch land, behind and in front of the rolling things (`Piece`).
  const [backPieces, setBackPieces] = useState<HTMLDivElement | null>(null);
  const [frontPieces, setFrontPieces] = useState<HTMLDivElement | null>(null);
  const [overPieces, setOverPieces] = useState<HTMLDivElement | null>(null);
  const done = useRef(false);
  const now = useRef(levelNow());
  /** The top of the view and its height, in the wall's coordinates. */
  const camera = useRef({ y: -TOP_ROOM, h: VIEW_H });
  /**
   * The ⬆ button was pressed: the camera stays up at the shelf until the next
   * thing is let out, and from then on follows only the things let out since.
   */
  const lookingUp = useRef(false);
  const followFrom = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  /** The three things on the shelf, when each was put there, and which a key or a tap on the wall lets out next. */
  // A run that sorts by colour (K-10) always has one marble of each colour there.
  const [firstShelf] = useState<Roller[]>(() => {
    if (look.sort) return look.sort.colors.map(() => "marble");
    const three = shuffle(ROLLERS).slice(0, SHELF.things.length);
    // Where animals ride (K-05), the first shelf always holds a marble, and that one carries the first rider.
    if (look.riders && !three.includes("marble")) three[Math.floor(Math.random() * three.length)] = "marble";
    return three;
  });
  const shelf = useRef(firstShelf);
  /** How many marbles have come onto the shelf, and how many riders: every other marble carries the next animal in turn (K-05). */
  const marblesShown = useRef(look.riders && firstShelf.includes("marble") ? 1 : 0);
  const ridersShown = useRef(marblesShown.current);
  const shelfRiders = useRef<(Rider | null)[]>(firstShelf.map((kind) => (look.riders && kind === "marble" ? RIDERS[0] : null)));
  /** When a rider last called „Juhuu!“, any of them (ms). */
  const riderCalled = useRef(-Infinity);
  const filled = useRef(SHELF.things.map(() => -Infinity));
  const turn = useRef(0);
  const pops = useRef<{ id: number; x: number; y: number; at: number }[]>([]);
  /** The key held down just now, so its cap on the screen goes down too (the picture is drawn on every frame anyway). */
  const held = useRef<string | null>(null);
  const { touchOnly } = useDevice();
  /** What the boot over row 2 is doing (K-27). */
  const kick = useRef<Kick>({ kind: "rest" });
  /** Since when nothing is on the run (ms; Infinity while something is), for the camera to go back up (`LOOK_UP_AFTER_MS`). */
  const emptySince = useRef(Infinity);
  /** The switch (K-01): the way it is set to, its flap's angle, when a marble last knocked the flap, and when it flips by itself. */
  const way = useRef<Way>("right");
  const flap = useRef(FLAP_UP);
  /** The angle the flap goes to, the way it is set. */
  const flapTo = () => (way.current === "left" ? FLAP_DOWN : FLAP_UP);
  const flapHit = useRef(-Infinity);
  const flipAt = useRef(Infinity);
  /** When a tap or key last reached the run (ms): what it set off draws until `SETTLED_S` later. */
  const stirred = useRef(-Infinity);
  const lastSection = routes.sections.length - 1;

  const routeOf = (m: Marble): Route => {
    const sec = routes.sections[m.section];
    return sec.kind === "fixed" ? sec.route : sec.kind === "spot" ? routes.pieces[sec.spot][m.piece] : routes.ways[m.way];
  };
  /** The spot a section holds, or -1. */
  const spotOf = (section: number) => {
    const sec = routes.sections[section];
    return sec.kind === "spot" ? sec.spot : -1;
  };
  const zoneAt = (route: Route, s: number) => route.zones.find((z) => s >= z.s0 && s < z.s1);

  const playBar = (i: number, t: number, kind: Roller = "marble") => {
    bars.current[i] = t;
    sound(() => (kind === "iron" ? playDeepNote(i) : playCountNote(i)));
  };

  /**
   * „Kugel-Lied“ (K-11): a thing reaching the first bar of row 1 takes the song's next line, and each bar it rolls over
   * plays that line's next beat – a note ringing as long as it is held, or, on a held beat, only the bar lights up. Over
   * these bars it rolls at an even speed (`SONG_SPEED`), so the beat is steady; something heavy plays the line deep.
   * After the bar of the song's last line the whole run dances once (`dance`).
   */
  const singBar = (bar: number, t: number, m: Marble) => {
    if (bar === 0 || m.line < 0) m.line = songLine.current++;
    bars.current[bar] = t;
    const lines = song.lines;
    const line = lines[m.line % lines.length];
    const beat = songBeat(line, bar);
    if (beat) {
      const beatS = BAR_STEP / (SONG_SPEED * ROLLER[m.kind].pace * (1 + m.turbo));
      sound(() => playSongNote(beat.freq, beat.beats * beatS, m.kind === "iron"));
    }
    if (bar === SONG_BARS - 1 && m.line % lines.length === lines.length - 1) dance(t);
  };

  /** Whether the part `key` (see `heights`) is in the camera's view just now, or a little outside it. */
  const inView = (key: string) => {
    const cam = camera.current;
    return (heights.get(key) ?? []).some((y) => y > cam.y - DANCE_MARGIN && y < cam.y + cam.h + DANCE_MARGIN);
  };

  /**
   * The song is over: every part of the run the camera shows sways, swings, flashes or hops once at the same moment,
   * with a soft twinkle. Only what is in view: the whole wall dancing at once made every part of its lower stretch a
   * layer of its own and drew them all again for seconds, and the run stuttered hard once five things were let out,
   * the fifth ending the German song (user feedback, 1 December 2026).
   */
  const dance = (t: number) => {
    const stir = (ats: number[], kind: string) => {
      for (let i = 0; i < ats.length; i++) if (inView(`${kind}:${i}`)) ats[i] = t;
    };
    stirred.current = t;
    stir(bars.current, "note");
    stir(drums.current, "drum");
    stir(chimes.current, "chime");
    stir(cues.current, "cue");
    spots.current.forEach((spot, i) => {
      if (inView(`spot:${i}`)) spot.hits = spot.hits.map(() => t);
    });
    if (inView("seesaw")) seesawTapped.current = t;
    if (inView("basket")) basketTapped.current = t;
    if (inView("kick")) kickAir(t);
    if (inView("flap")) flapHit.current = t;
    if (inView("loop")) looped.current = t;
    sound(playTwinkle);
  };

  const playDrum = (i: number, t: number) => {
    drums.current[i] = t;
    sound(() => playDrumNote(i));
  };

  const playChimeAt = (i: number, t: number) => {
    chimes.current[i] = t;
    sound(() => playChimeNote(i));
  };

  const sparkle = (x: number, y: number, t: number) => {
    glitters.current = [...glitters.current.filter((g) => t - g.at < GLITTER_MS), { id: t + Math.random(), x, y, at: t }];
  };

  const peekOut = (t: number) => {
    const others = look.peekers.filter((a) => a !== peek.current.animal);
    peek.current = { at: t, animal: others[Math.floor(Math.random() * others.length)] };
    sound(playSqueak);
  };

  /** In the middle of the tunnel, out of sight, a marble changes; with anything else (or in another world) an animal looks out. */
  const magic = (m: Marble, t: number) => {
    const changes = look.magic && m.kind === "marble" && !m.rider;
    const change = changes ? MAGIC[(magicStart + m.id) % MAGIC.length] : "peek";
    if (changes) {
      const others = BRIGHT_COLORS.filter((c) => c !== m.color);
      m.color = change === "star" ? STAR_GOLD : others[Math.floor(Math.random() * others.length)];
      if (change === "stripes" || change === "dots" || change === "star") m.look = change;
    }
    if (change === "peek") peekOut(t);
    sparkle(TUNNEL.x1 + 20, rowY(ROW3, TUNNEL.x1) - 30, t);
    sound(playChime);
  };

  /** The sound of cue `cue` of the run: its station's, or the stretch's. */
  const cueSound = (cue: number, kind: Roller) => {
    const place = PLACE_NAMES.find((p) => cue >= routes.stations[p].cue0 && cue < routes.stations[p].cue0 + routes.stations[p].cues);
    if (place) look.stations?.[place]?.sound(cue - routes.stations[place].cue0, kind);
    else look.cue(cue, kind);
  };

  /** The quirks of the wooden run's seesaw, looping and drums, at what another world has in their places. */
  const stationQuirk = (place: Place, cue: number, t: number, m: Marble) => {
    const first = cue === routes.stations[place].cue0;
    if (place === "swing" && first && has(m, "seesawFling")) {
      hopUp(m, t, QUIRK_HOP.fling);
      sound(() => playHop(HOP_LAND_S));
    } else if (place === "round" && first) {
      cheer(m, t);
      if (has(m, "loopTurbo")) boost(m, QUIRK_TURBO);
    } else if (place === "hops" && has(m, "drumBounce")) hopUp(m, t, QUIRK_HOP.drum);
  };

  const fire = (event: TrackEvent, t: number, m: Marble) => {
    const kind = m.kind;
    switch (event.kind) {
      case "note":
        if (event.bar < SONG_BARS) singBar(event.bar, t, m);
        // Row 9's scale runs downwards under a thing with that quirk: its bars light up as it passes, the notes mirrored.
        else if (has(m, "scaleDown") && event.bar >= ROW9_BARS[0] && event.bar <= ROW9_BARS[1]) {
          bars.current[event.bar] = t;
          sound(() => playCountNote(ROW9_BARS[0] + ROW9_BARS[1] - event.bar));
        } else playBar(event.bar, t, kind);
        break;
      case "spot": {
        const part = look.pieces.find((p) => p.id === m.piece);
        // Another part may have been put in behind it meanwhile only once it was out, so the hit is this part's own.
        spots.current[event.slot].hits[event.step] = t;
        sound(() => part?.sound(event.step, kind));
        if (part?.cheer && event.step === 0) cheer(m, t);
        break;
      }
      case "seesaw":
        sound(kind === "iron" ? playThump : playBoing);
        if (has(m, "seesawFling")) {
          seesawTapped.current = t;
          hopUp(m, t, QUIRK_HOP.fling);
          sound(() => playHop(HOP_LAND_S));
        }
        break;
      case "bump":
        bumps.current[event.turn] = t;
        sound(() => playKnock(520 + (event.turn % 4) * 130));
        cheer(m, t);
        if (has(m, "springWalls")) {
          hopUp(m, t, QUIRK_HOP.spring);
          sound(playBoing);
        }
        break;
      case "loop":
        looped.current = t;
        sound(playWhoosh);
        cheer(m, t);
        if (has(m, "loopTurbo")) boost(m, QUIRK_TURBO);
        break;
      case "drum":
        playDrum(event.drum, t);
        if (has(m, "drumBounce")) hopUp(m, t, QUIRK_HOP.drum);
        break;
      case "chime":
        playChimeAt(event.chime, t);
        break;
      case "tunnel":
        magic(m, t);
        if (has(m, "tunnelZoom")) boost(m, QUIRK_TURBO);
        break;
      case "flap":
        flapHit.current = t;
        sound(() => playKnock(760));
        break;
      case "cue":
        cues.current[event.cue] = t;
        sound(() => cueSound(event.cue, kind));
        if (event.place) {
          stationQuirk(event.place, event.cue, t, m);
          break;
        }
        if (has(m, "stretchHop") && !m.stretchHopped) {
          m.stretchHopped = true;
          hopUp(m, t, QUIRK_HOP.stretch);
          sound(() => playHop(HOP_LAND_S));
        }
        break;
      case "kick":
        kicked(m, t);
        break;
      case "basket":
        break;
    }
  };

  const land = (m: Marble, t: number) => {
    // The first thing in the basket or a tube wins the level's trophy.
    if (landed.current.length === 0) onGoal?.();
    if (look.sort) {
      landInTube(m, t, look.sort);
      return;
    }
    const slot = Math.min(landed.current.length, BASKET_SLOTS.length - 1);
    const to = look.landAt?.(landed.current.length) ?? BASKET_SLOTS[slot];
    const climbed = t + landMs + CLIMB_S * 1000;
    landed.current.push({ id: m.id, kind: m.kind, color: m.color, look: m.look, rider: m.rider, waveAt: climbed, from: { x: m.x, y: m.y }, to, at: t });
    sound(() => look.landSound(m.kind));
    // A rider climbs out onto its ball and waves, calling „Juhuu!“ – its own moment, so it calls whoever called last.
    const { rider } = m;
    if (rider) later(() => callRider(rider, levelNow(), true), climbed - t);
    if (!done.current && landed.current.length >= BASKET_FULL) {
      done.current = true;
      // Full once the last thing is in, not when it sets off from the run.
      fullAt.current = t + LAND_MS;
      sound(look.fullSound);
      say(look.full);
      later(onDone, DONE_AFTER_FULL_MS);
    }
  };

  /**
   * A run that sorts by colour (K-10): the marble hops into the tube of its
   * colour, a note one step higher for each marble already in it, and the
   * voice counts „Drei rote!“ – the newest count cutting off the one before,
   * so it never lags behind the tube. The first full tube ends the run.
   */
  const landInTube = (m: Marble, t: number, sort: ColorSort) => {
    const tube = Math.max(0, sort.colors.indexOf(m.color));
    const n = landed.current.filter((l) => l.color === m.color).length;
    const to = sort.landAt(tube, n);
    landed.current.push({ id: m.id, kind: m.kind, color: m.color, look: m.look, rider: m.rider, waveAt: -Infinity, from: { x: m.x, y: m.y }, to, at: t });
    sound(playWhoosh);
    later(() => {
      sound(() => {
        look.landSound(m.kind);
        playCountNote(n);
      });
      const line = sort.count(tube, n + 1);
      if (line) say(line, false);
    }, sort.hopMs);
    if (!done.current && n + 1 >= sort.full) {
      done.current = true;
      fullTube.current = tube;
      fullAt.current = t + sort.hopMs;
      later(() => {
        sound(look.fullSound);
        say(look.full);
      }, sort.hopMs);
      later(onDone, sort.hopMs + DONE_AFTER_FULL_MS);
    }
  };

  const busy = (i: number) => marbles.current.some((m) => spotOf(m.section) === i);

  const put = (i: number, piece: Piece, t: number) => {
    build.current[i] = piece;
    keptBuilds.set(look.level, [...build.current]);
    // Out of the camera's view nobody sees it pop up.
    Object.assign(spots.current[i], { pending: null, swapped: inView(`spot:${i}`) ? t : -Infinity, hits: never(MAX_STEPS), angle: 0, spin: 0 });
    sound(() => playKnock(520));
  };

  /** The next part in turn goes into spot i, or waits until the marble inside has rolled out. True when it is back at the first part. */
  const advance = (i: number) => {
    const spot = spots.current[i];
    const ids = look.pieces.map((p) => p.id);
    const next = (ids.indexOf(spot.pending ?? build.current[i]) + 1) % ids.length;
    if (busy(i)) spot.pending = ids[next];
    else put(i, ids[next], levelNow());
    return next === 0;
  };

  /**
   * Before each new thing the run rebuilds one of its spots by itself (user request, 12 December 2026: every ball should
   * find something behaving differently): a spot picked at random, never the one rebuilt last, takes another part, also
   * one the child put in. A spot a thing rolls through takes it once that thing is out, as a tap does.
   */
  const rebuiltLast = useRef(-1);
  const rebuildOne = () => {
    const choices = SLOTS.map((_, i) => i).filter((i) => i !== rebuiltLast.current);
    const i = choices[Math.floor(Math.random() * choices.length)];
    rebuiltLast.current = i;
    const now = spots.current[i].pending ?? build.current[i];
    const others = look.pieces.map((p) => p.id).filter((p) => p !== now);
    const piece = others[Math.floor(Math.random() * others.length)];
    if (busy(i)) spots.current[i].pending = piece;
    else put(i, piece, levelNow());
  };

  /** A tap on a spot swaps its part. */
  const swap = (i: number, e: PointerEvent) => {
    if (done.current) return;
    e.stopPropagation();
    advance(i);
  };

  /**
   * The space bar (on a computer) rebuilds the run to the next of all its
   * builds, counting like a car's mileage: the first spot takes its next part,
   * and each time it comes back to the first part the next spot moves on too.
   */
  const rebuildNext = () => {
    if (done.current) return;
    let i = 0;
    while (i < SLOTS.length && advance(i)) i++;
  };

  /** Something on the run was tapped: it reacts, and the wall behind doesn't sparkle. */
  const tapped = (e: PointerEvent) => e.stopPropagation();

  /** A finger on a thing of the world's own stretch: it moves and sounds as when a marble passes (the tap's time is `stirred`, set as the finger landed). */
  const tapCue = (cue: number, e: PointerEvent) => {
    tapped(e);
    cues.current[cue] = stirred.current;
    sound(() => cueSound(cue, "marble"));
  };

  /**
   * A thing hops `h` high with a twirl – unless it rides a chair or a bucket, shrinks into a wormhole, is inside something, or is about to
   * go into the tunnel, whose roof it would show over. A hop already going on is not cut short by a lower one.
   */
  const hopUp = (m: Marble, t: number, h: number) => {
    if (m.fly) return;
    const nearTunnel = m.x > NO_HOP.x0 && m.x < NO_HOP.x1 && Math.abs(m.y - rowY(ROW3, m.x)) < 60;
    const zone = zoneAt(routeOf(m), m.s);
    if (nearTunnel || zone?.carry || zone?.scale || zone?.inside) return;
    const k = (t - m.nudged) / NUDGE_MS;
    if (k >= 0 && k < 0.5 && m.hopH > h) return;
    m.nudged = t;
    m.hopH = h;
  };

  /** A thing zooms on faster for a moment (its turbo, fading by itself); the soap bubble floats on as it does. */
  const boost = (m: Marble, amount: number) => {
    if (ROLLER[m.kind].float) return;
    m.turbo = Math.min(TURBO_MAX, m.turbo + amount);
    sound(playWhoosh);
  };

  /** A rolling thing tapped: it hops with a twirl and zooms on faster (K-03); every tap adds to its turbo. */
  const nudge = (m: Marble, t: number) => {
    if (m.fly) return;
    hopUp(m, t, NUDGE_H);
    cheer(m, t);
    if (ROLLER[m.kind].float) sound(playWhoosh);
    else boost(m, TURBO_TAP);
  };

  /** The switch flips to the other way, „klack“ (K-01); a marble that hasn't got there yet takes the new way. */
  const flip = (to: Way = way.current === "left" ? "right" : "left") => {
    if (to === way.current) {
      flapHit.current = levelNow();
      sound(playClick);
      return;
    }
    way.current = to;
    sound(() => {
      playKnock(900);
      playClick();
    });
  };

  /** The boot over row 2 (K-27) swings at the first thing that comes near it, and is drawn back again after its kick. */
  const swingBoot = (t: number) => {
    const { section, s } = routes.kick;
    const now = kick.current;
    if (now.kind === "swing") {
      const m = marbles.current.find((it) => it.id === now.id);
      now.k = m ? 1 - (s - m.s) / KICK_LEAD : 1;
      return;
    }
    const from = bootAngle(now, t);
    if (now.kind !== "rest" && from === DRAWN_BACK) kick.current = { kind: "rest" };
    if (!ready(from)) return;
    const next = marbles.current.find((m) => m.section === section && m.s < s && s - m.s <= KICK_LEAD);
    if (next) kick.current = { kind: "swing", id: next.id, from, k: 1 - (s - next.s) / KICK_LEAD };
  };

  /**
   * The boot meets a thing and kicks it on: off it zooms, one thing in a few high through the air (`bigKick`), the soap
   * bubble floats up, and the iron ball hardly minds while the foot comes back trembling. A thing that came too soon
   * after the last kick just rolls on.
   */
  const kicked = (m: Marble, t: number) => {
    const now = kick.current;
    if (now.kind !== "swing" || now.id !== m.id) return;
    const iron = m.kind === "iron";
    cheer(m, t);
    boost(m, iron ? KICK_TURBO_IRON : KICK_TURBO);
    sound(iron ? playClonk : () => playKnock(300));
    // Never up into a part that hides it or carries it: it would show over that part's roof.
    const ahead = routes.sections[m.section + 1];
    const open = ahead.kind === "spot" && !routes.pieces[ahead.spot][build.current[ahead.spot]].zones.some((z) => z.inside || z.carry || z.scale);
    if (open && (has(m, "bigKick") || m.kind === "bubble") && !iron) {
      hopUp(m, t, QUIRK_HOP.kick);
      sound(playBoing);
    }
    kick.current = { kind: "after", at: t, speed: m.v * ROLLER[m.kind].pace * (1 + m.turbo), sore: iron };
  };

  /** A finger on the boot (or Enter, or the song's dance): it kicks into the air, unless it is kicking just now. */
  const kickAir = (t: number) => {
    if (kick.current.kind !== "rest") return;
    kick.current = { kind: "air", at: t };
    sound(playWhoosh);
  };

  /** A rider calls „Juhuu!“, unless one called a moment ago (`RIDER_CALL_GAP_MS`); `always` for its climb out of the basket. */
  const callRider = (rider: Rider, t: number, always = false) => {
    if (!always && t - riderCalled.current < RIDER_CALL_GAP_MS) return;
    riderCalled.current = t;
    sound(cheerSound(rider));
  };

  /** A curve, the loop, the funnel, the trampoline or a tap: the rider throws up its arms and calls „Juhuu!“ (K-05). */
  const cheer = (m: Marble, t: number) => {
    if (!m.rider) return;
    m.cheered = t;
    callRider(m.rider, t);
  };

  /** A tap on a rider in the basket: it waves again (and calls, unless one did just now). */
  const waveAgain = (l: Landed, e: PointerEvent) => {
    tapped(e);
    if (!l.rider) return;
    const t = levelNow();
    l.waveAt = t;
    callRider(l.rider, t);
  };

  /** A tap on the basket makes the things in it jump, one after the other. */
  const tapBasket = (e: PointerEvent) => {
    tapped(e);
    basketTapped.current = levelNow();
    sound(playPlop);
  };

  useFrames((dt, t) => {
    now.current = t;
    /** How fast each spot's wheel is turned by a thing riding it (radians a second), 0 where none does. */
    const onWheel = SLOTS.map(() => 0);
    let onSeesaw = false;
    backToShelf(t);
    if (t >= flipAt.current) {
      flipAt.current = Infinity;
      flip();
    }
    flap.current = glide(flap.current, flapTo(), dt * 14, NEAR_DEG);
    for (const m of marbles.current) {
      if (m.fly) {
        const k = (t - m.fly.at) / FLY_MS;
        if (k < 1) {
          // Up out of the shelf and over into the hopper.
          m.x = m.fly.from.x + (HOPPER.x - m.fly.from.x) * k;
          m.y = m.fly.from.y + (HOPPER.y - m.fly.from.y) * k - 90 * Math.sin(Math.PI * k);
          continue;
        }
        m.fly = null;
      }
      const kind = ROLLER[m.kind];
      const zone = zoneAt(routeOf(m), m.s);
      if (zone?.speed) m.v = zone.speed;
      else if (kind.float) m.v = ROLL.float;
      else m.v = rolled(m.v, pointAt(routeOf(m), m.s).slope, dt);
      // A turbo speeds it up everywhere but where it rides a chair or bucket, whose machine keeps its own pace.
      const pace = kind.pace * (zone?.carry ? 1 : 1 + m.turbo);
      m.turbo = Math.max(0, m.turbo - TURBO_FADE * dt);
      m.s += m.v * pace * dt;
      m.dist += m.v * pace * dt;
      // Fire what it passed; at the end of a section go on to the next one, taking the part that is in the spot, or the way the switch is set to, now.
      for (;;) {
        const route = routeOf(m);
        while (m.next < route.events.length && route.events[m.next].s <= m.s) fire(route.events[m.next++].event, t, m);
        if (m.s < route.total || m.section === lastSection) break;
        m.s -= route.total;
        m.section++;
        m.next = 0;
        const sec = routes.sections[m.section];
        if (sec.kind === "spot") m.piece = build.current[sec.spot];
        else if (sec.kind === "switch") {
          m.way = way.current;
          flipAt.current = t + AUTO_FLIP_MS;
        }
      }
      const route = routeOf(m);
      const here = zoneAt(route, m.s);
      const pt = here?.seesaw ? seesawSpot((m.s - here.s0) / (here.s1 - here.s0), tilt.current) : pointAt(route, m.s).pt;
      if (here?.seesaw) onSeesaw = true;
      else if (here?.spins && spotOf(m.section) >= 0) onWheel[spotOf(m.section)] = (here.speed ?? m.v) / here.spins;
      // The tennis ball hops along the rows, also over the song's bars, which only set an even speed (K-11).
      m.hop += (((!here || here.kind === "note") && spotOf(m.section) < 0 ? 1 : 0) - m.hop) * Math.min(1, dt * 10);
      m.spin += (pt.x - m.x) / kind.r;
      const ground = m.y + (m.lastLift ?? 0);
      if (Math.hypot(pt.x - m.x, pt.y - ground) > 0.5) m.heading = Math.atan2(pt.y - ground, pt.x - m.x);
      m.x = pt.x;
      const k = (t - m.nudged) / NUDGE_MS;
      const up = lift(m, t) + (k >= 0 && k < 1 ? m.hopH * 4 * k * (1 - k) : 0);
      m.lastLift = up;
      m.y = pt.y - up;
    }
    swingBoot(t);
    const arrived = marbles.current.filter((m) => m.section === lastSection && m.s >= routeOf(m).total);
    if (arrived.length) {
      marbles.current = marbles.current.filter((m) => !arrived.includes(m));
      arrived.forEach((m) => {
        // The soap bubble doesn't land: "Plopp", and it is gone.
        if (m.kind === "bubble") {
          pops.current.push({ id: m.id, x: m.x, y: m.y, at: t });
          sound(playPop);
        } else land(m, t);
      });
    }
    pops.current = pops.current.filter((p) => t - p.at < POP_MS);
    spots.current.forEach((spot, i) => {
      if (spot.pending && !busy(i)) put(i, spot.pending, t);
      // A wheel turns while a marble rides it, then slowly stops.
      spot.spin = onWheel[i] ? SLOTS[i].dir * onWheel[i] : spot.spin * Math.exp(-dt * 1.2);
      if (Math.abs(spot.spin) < SPIN_REST) spot.spin = 0;
      spot.angle += spot.spin * dt;
    });
    // The seesaw tips under a marble and swings back.
    const pushed = onSeesaw || t - seesawTapped.current < SEESAW_TAP_MS;
    const target = pushed ? SEESAW.tipped : SEESAW.rest;
    tilt.current = glide(tilt.current, target, dt * (pushed ? 10 : 4), NEAR_DEG);
    if (glitters.current.some((g) => t - g.at >= GLITTER_MS)) glitters.current = glitters.current.filter((g) => t - g.at < GLITTER_MS);
    const panning = follow(dt);
    // Still while nothing is on the run, every part has swung back and the last tap's, key's or landing's wobble is over
    // (`SETTLED_S`); once full, the end draws on, since some ends keep moving (the pool's fountains).
    const lastStir = Math.max(stirred.current, ...cues.current, ...landed.current.map((l) => l.at + landMs));
    return (
      done.current ||
      panning ||
      marbles.current.length > 0 ||
      pops.current.length > 0 ||
      glitters.current.length > 0 ||
      flap.current !== flapTo() ||
      tilt.current !== target ||
      spots.current.some((spot) => spot.spin !== 0) ||
      t - lastStir < SETTLED_S * 1000
    );
  });

  /**
   * Nothing leaves the shelf by itself: once the run is empty and the basket not yet full, the camera goes back up to the
   * shelf a moment later (`LOOK_UP_AFTER_MS`), quietly, where the hint waits for the next tap.
   */
  const backToShelf = (t: number) => {
    if (done.current || nextId.current === 0 || marbles.current.length > 0 || lookingUp.current) {
      emptySince.current = Infinity;
      return;
    }
    if (emptySince.current === Infinity) emptySince.current = t;
    else if (t - emptySince.current >= LOOK_UP_AFTER_MS) lookUp(false);
  };

  /**
   * The camera: on a tall screen it shows more of the wall. It stays in the
   * middle of the marbles on their way, but low enough for the first one to
   * see where it goes; before the tap it shows the hopper, afterwards the basket.
   */
  const follow = (dt: number) => {
    const cam = camera.current;
    const fromY = cam.y;
    const fromH = cam.h;
    if (box.current) {
      const { w, h } = boxSize(box.current);
      cam.h = Math.min(TRACK_H + TOP_ROOM, Math.max(VIEW_H, (VIEW_W * h) / w));
    }
    let highest = Infinity;
    let lowest = -Infinity;
    for (const m of marbles.current) {
      if (m.id < followFrom.current) continue;
      highest = Math.min(highest, m.y);
      lowest = Math.max(lowest, m.y);
    }
    let middle = landed.current.length && !lookingUp.current ? TRACK_H : -TOP_ROOM;
    if (lowest > -Infinity && !lookingUp.current) middle = Math.max((highest + lowest) / 2, lowest + LEAD_ROOM - cam.h / 2);
    const top = Math.min(TRACK_H - cam.h, Math.max(-TOP_ROOM, middle - cam.h / 2));
    cam.y += (top - cam.y) * Math.min(1, dt * CAMERA_PULL);
    cam.y = Math.min(TRACK_H - cam.h, Math.max(-TOP_ROOM, cam.y));
    // Whether the camera is still on its way (or the screen's shape changed it).
    return gliding(fromY, top) || fromH !== cam.h;
  };

  /** The ⬆ button (or the up arrow key, or the run being empty): back up to the shelf, to let out the next thing. */
  const lookUp = (whoosh = true) => {
    if (lookingUp.current) return;
    lookingUp.current = true;
    followFrom.current = nextId.current;
    if (whoosh) sound(playWhoosh);
  };

  /** Lets a thing into the run at the hopper, or first flies it there from the shelf. */
  const release = (kind: Roller, from?: Pt, color?: string, rider: Rider | null = null) => {
    const id = nextId.current++;
    // From the second thing on the run rebuilds one spot itself, so each finds it changed.
    if (id > 0) rebuildOne();
    const start = from ?? HOPPER;
    lookingUp.current = false;
    marbles.current.push({
      id,
      kind,
      color: color ?? BRIGHT_COLORS[id % BRIGHT_COLORS.length],
      look: "plain",
      rider,
      cheered: -Infinity,
      nudged: -Infinity,
      hopH: NUDGE_H,
      turbo: 0,
      heading: 0,
      quirks: dealQuirks(),
      stretchHopped: false,
      line: -1,
      fly: from ? { from, at: levelNow() } : null,
      dist: 0,
      hop: 0,
      section: 0,
      piece: build.current[0],
      way: way.current,
      s: 0,
      v: 0,
      next: 0,
      spin: 0,
      x: start.x,
      y: start.y,
    });
    sound(look.release[kind]);
  };

  /** The i-th thing on the shelf goes into the hopper, and something else pops up in its place (sorting by colour, the same again). */
  const take = (i: number) => {
    if (done.current) return;
    if (look.sort) {
      release("marble", shelfSpot(i, "marble"), look.sort.colors[i]);
      filled.current[i] = levelNow();
      return;
    }
    const rider = shelfRiders.current[i];
    release(shelf.current[i], shelfSpot(i, shelf.current[i], rider ? RIDER_R : undefined), undefined, rider);
    const others = shelf.current.filter((_, j) => j !== i);
    const choices = ROLLERS.filter((r) => r !== shelf.current[i] && !others.includes(r));
    shelf.current[i] = choices[Math.floor(Math.random() * choices.length)];
    shelfRiders.current[i] = nextRider(shelf.current[i]);
    filled.current[i] = levelNow();
  };

  /** Who rides the thing that just came onto the shelf: every other marble carries the next animal in turn (K-05). */
  const nextRider = (kind: Roller): Rider | null => {
    if (!look.riders || kind !== "marble") return null;
    return marblesShown.current++ % 2 === 0 ? RIDERS[ridersShown.current++ % RIDERS.length] : null;
  };

  /**
   * A key or a tap on the wall: the next thing on the shelf goes, in turn – but only while nothing is on the run (user
   * request, 1 December 2026: tapping the screen while a marble rolled let out one more at every tap). Only a tap on a
   * thing on the shelf, or its number key, lets out another beside those already rolling.
   */
  const open = () => {
    if (marbles.current.length === 0) take(turn.current++ % SHELF.things.length);
  };

  /**
   * A key: 1, 2 and 3 let out the thing in that place, any other key the next
   * thing in turn; the space bar rebuilds the run, the up arrow looks up to the shelf.
   */
  useAnyKey((e) => {
    stirred.current = levelNow();
    held.current = e.key;
    const place = SHELF.things.findIndex((_, i) => e.key === `${i + 1}`);
    if (e.key === " ") {
      e.preventDefault();
      rebuildNext();
    } else if (e.key === "ArrowUp" && camera.current.y > UP_SHOWN_BELOW) {
      e.preventDefault();
      lookUp();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      flip(e.key === "ArrowLeft" ? "left" : "right");
    } else if (e.key === "Enter" || e.key === "ArrowDown") {
      e.preventDefault();
      kickAir(levelNow());
    } else if (place >= 0) take(place);
    else open();
  });

  useEffect(() => {
    const onKeyUp = () => {
      stirred.current = levelNow();
      held.current = null;
    };
    window.addEventListener("keyup", onKeyUp);
    return () => window.removeEventListener("keyup", onKeyUp);
  }, []);

  /** A tap on the bare wall does what a key does (takes the next thing while the run is empty), and sparkles rise there. */
  const tapWall = (e: PointerEvent) => {
    open();
    const ctm = svg.current?.getScreenCTM();
    if (!ctm) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    sparkle(p.x, p.y, levelNow());
    sound(playTwinkle);
  };

  const t = now.current;
  const started = nextId.current > 0;
  /** What the end needs to draw itself: when each thing arrived, when it got full and when it was tapped. */
  const end = {
    parts: landed.current.map((l) => l.at + landMs).filter((at) => at <= t),
    t,
    fullAge: (t - fullAt.current) / 1000,
    tapAge: (t - basketTapped.current) / 1000,
    fullTube: fullTube.current,
  };
  const spot = (i: number, layer: "back" | "front") => (
    <Spot
      key={i}
      slot={SLOTS[i]}
      piece={build.current[i]}
      age={age(spots.current[i].swapped)}
      ages={settledAges(look.level, `spot:${build.current[i]}`, spots.current[i].hits.map(age))}
      angle={spots.current[i].angle}
      turning={spots.current[i].spin !== 0}
      layer={layer}
    />
  );
  const cam = camera.current;
  const age = (hit: number) => Math.min(SETTLED_S, (t - hit) / 1000);
  // A row of the xylophone gets only its own bars' ages, and only while they ring: with all of them each of the four rows
  // was drawn again in every frame a marble rolled over one, and for eight seconds after it.
  const barAges = (row: Row) => bars.current.map((hit, i) => (BARS[i].row === row && stirring(age(hit), BAR_S) ? age(hit) : SETTLED_S));
  const cueAges = cues.current.map(age);
  /** Whether one of the drums still jumps: a thing hops over all of them, so they are layers together. */
  const drumming = anyStirring(drums.current.map(age), 1);
  const flapHitAge = age(flapHit.current);
  const stretchAges = settledAges(look.level, "stretch", cueAges.slice(0, look.stretch.cues));
  /** Whether the wooden run's station stands at `place`, since this world has none of its own there. */
  const classic = (place: Place) => !look.stations?.[place];
  /** The world's own stations, behind or in front of the rolling things. */
  const stations = (layer: "back" | "front") =>
    PLACE_NAMES.map((place) => {
      const { cue0, cues: n } = routes.stations[place];
      const ages = settledAges(look.level, `at:${place}`, cueAges.slice(cue0, cue0 + n));
      return <StationArt key={place} place={place} layer={layer} ages={ages} onTap={(cue, e) => tapCue(cue0 + cue, e)} />;
    });
  const basketAge = age(basketTapped.current);
  /** Where a landed thing is drawn just now: on its way into the basket (`k` below 1), bouncing, or lifted with the pile. */
  const landedAt = (l: Landed, i: number) => {
    const k = Math.min(1, (t - l.at) / landMs);
    const bounce = (k < 1 ? 0 : wobble((t - l.at - landMs) / 1000, 6, 20, 8)) + wobble(basketAge - i * 0.06, 22, 16, 6);
    const hop = look.sort?.hop(l.from, l.to, k);
    const x = hop?.x ?? l.from.x + (l.to.x - l.from.x) * k;
    const y = (hop?.y ?? l.from.y + (l.to.y - l.from.y) * k * k) - Math.abs(bounce) - (radius(l) - BALL_R) - (look.pileLift?.(end.fullAge) ?? 0);
    return { k, x, y };
  };
  /** Whether a landed thing is still on its way in, bouncing, jumping after a tap or being lifted with the pile. */
  const landedMoves = (l: Landed, i: number) =>
    t - l.at < landMs ||
    stirring((t - l.at - landMs) / 1000, wobbleSeconds(8)) ||
    stirring(basketAge - i * 0.06, wobbleSeconds(6)) ||
    (!!look.pileLift && end.fullAge >= 0 && end.fullAge < SETTLED_S);
  /**
   * How a rider sits just now (K-05): it hides its eyes on the seesaw, is turned over once in a paddle wheel (the way
   * the wheel turns), and cheers in the loop and a moment after a curve, the funnel, the trampoline or a tap.
   */
  const riderNow = (m: Marble, zone: Route["zones"][number] | undefined, along: number): RiderLook | null => {
    if (!m.rider) return null;
    const turn = zone?.spins ? 360 * along * (SLOTS[spotOf(m.section)]?.dir ?? 1) : 0;
    const pose = zone?.seesaw ? "hide" : zone?.kind === "loop" || t - m.cheered < CHEER_MS ? "cheer" : "sit";
    return { rider: m.rider, pose, turn };
  };
  const tapBar = (i: number, e: PointerEvent) => {
    tapped(e);
    playBar(i, levelNow());
  };

  // What stands still for the whole run is built once: the same elements again, React passes them over without a look.
  const boards = useMemo(() => SLOTS.map((slot, i) => <SpotBoard key={i} slot={slot} />), []);
  const rails = useMemo(() => {
    const wooden = (place: Place) => !look.stations?.[place];
    return (
      <>
        <TrackRail a={{ x: ROW2.from.x + 10, y: ROW2.from.y - 1 }} b={ROW2.to} />
        {wooden("swing") && <TrackRail a={{ x: ROW2B.from.x + 12, y: ROW2B.from.y - 1 }} b={ROW2B.to} />}
        {[
          ...ZIGS,
          ROW4,
          ROW6,
          ROW8,
          ...(wooden("left") ? [LEFT2] : []),
          ...(wooden("hops") ? [ROW5, ROW5B] : []),
          ...(wooden("hang") ? [ROW7] : []),
          ...PLACE_NAMES.flatMap((place) => look.stations?.[place]?.rails ?? []),
        ].map((row, i) => (
          <TrackRail key={i} a={inset(row.from, row, 10)} b={row.to} />
        ))}
      </>
    );
  }, [look]);
  const stretchRails = useMemo(() => look.stretch.rails.map((row, i) => <TrackRail key={i} a={inset(row.from, row, 10)} b={row.to} />), [look]);

  const layerBox = `0 ${-TOP_ROOM} ${VIEW_W} ${TRACK_H + TOP_ROOM}`;
  const layerStyle = cameraLayer(box.current, WALL, { x: 0, y: cam.y, w: VIEW_W, h: cam.h });
  const unit = (Number(layerStyle.width) || VIEW_W) / VIEW_W;
  const at = cameraPoint(box.current, WALL, { x: 0, y: cam.y, w: VIEW_W, h: cam.h });
  // Kept from frame to frame: a new one draws every piece of the run again, also all those lying still.
  const pieceRoom = useMemo(
    () => ({ back: backPieces, front: frontPieces, over: overPieces, unit, top: TOP_ROOM }),
    [backPieces, frontPieces, overPieces, unit],
  );
  return (
    <div
      className="run-level"
      ref={box}
      onPointerDown={tapWall}
      // Every tap – also on a part, which stops its event there – draws the run again until its wobble is over.
      onPointerDownCapture={() => {
        stirred.current = levelNow();
      }}
    >
      <TrackLook.Provider value={look}>
        <PieceRoom.Provider value={pieceRoom}>
          {/* The world's backdrop (pegboard, stars, bricks, …), a layer of its own drawn once: inside the svg below, every
            wobbling bar or rocking part had the phone raster its pattern again round it (perf, 26 November 2026) */}
          <svg className="marble-camera" viewBox={layerBox} style={layerStyle} aria-hidden>
            <look.Backdrop />
          </svg>
          <svg ref={svg} className="marble-camera" viewBox={layerBox} style={layerStyle} aria-label={label}>
            {boards}

            {/* Rows 1a and 1b with the xylophone */}
            <Xylophone row={ROW1A} ages={barAges(ROW1A)} onTap={tapBar} />
            <Xylophone row={ROW1B} ages={barAges(ROW1B)} onTap={tapBar} />

            {/* The ledge, the walls the marble turns at, and the rows */}
            <TrackRail a={{ x: LEDGE.x0, y: LEDGE.y }} b={{ x: LEDGE.x1, y: LEDGE.y }} />
            {routes.turns.map((turn, i) => (
              <Wall key={i} turn={turn} index={i} age={age(bumps.current[i])} />
            ))}
            {rails}
            {classic("left") && <Xylophone row={LEFT1} ages={barAges(LEFT1)} onTap={tapBar} />}
            {classic("round") && (
              <g
                data-tap
                onPointerDown={(e) => {
                  tapped(e);
                  looped.current = levelNow();
                  sound(playWhoosh);
                }}
              >
                <Loop age={age(looped.current)} />
              </g>
            )}
            {classic("hops") &&
              DRUMS.map((_, i) => (
                <g
                  key={i}
                  data-tap
                  onPointerDown={(e) => {
                    tapped(e);
                    playDrum(i, levelNow());
                  }}
                >
                  <Drum i={i} age={age(drums.current[i])} moving={drumming} />
                </g>
              ))}
            {classic("hang") && (
              <Chimes
                ages={chimes.current.map(age)}
                onTap={(i, e) => {
                  tapped(e);
                  playChimeAt(i, levelNow());
                }}
              />
            )}
            <Xylophone row={ROW9} ages={barAges(ROW9)} onTap={tapBar} />

            {/* The world's own stretch down the lower wall: its rails, and its towers, hills and things */}
            {stretchRails}
            <StretchArt layer="back" ages={stretchAges} onTap={tapCue} />
            {stations("back")}

            {SLOTS.map((_, i) => spot(i, "back"))}

            {/* Seesaw; a tap tips it */}
            {classic("swing") && (
              <g
                data-tap
                onPointerDown={(e) => {
                  tapped(e);
                  seesawTapped.current = levelNow();
                  sound(playBoing);
                }}
              >
                <rect x={SEESAW.cx - SEESAW.half - 10} y={SEESAW.cy - 70} width={SEESAW.half * 2 + 20} height="140" fill="transparent" />
                <path
                  d={`M${SEESAW.cx} ${SEESAW.cy} L${SEESAW.cx - 34} ${SEESAW.cy + 62} L${SEESAW.cx + 34} ${SEESAW.cy + 62} Z`}
                  fill="#8a5a2b"
                  stroke={INK}
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                {/* The plank is a layer of its own while it tips or swings back, turned as a whole: tipping in the wall's svg
                had the phone paint the wall's bands again in every frame of it (A-41). Its pin turns with it, unchanged. */}
                <Layer
                  layer="back"
                  rest={tilt.current === SEESAW.rest || tilt.current === SEESAW.tipped}
                  box={{ x: SEESAW.cx - SEESAW.half - 8, y: SEESAW.cy - 40, w: SEESAW.half * 2 + 16, h: 52 }}
                  turn={{ deg: tilt.current, x: SEESAW.cx, y: SEESAW.cy }}
                >
                  <g transform={`translate(${SEESAW.cx} ${SEESAW.cy})`}>
                    <rect x={-SEESAW.half} y="-7" width={SEESAW.half * 2} height="14" rx="7" fill="#ffb703" stroke={INK} strokeWidth="3" />
                    <rect x={-SEESAW.half + 6} y="-33" width="30" height="26" rx="6" fill="#ff5d73" stroke={INK} strokeWidth="3" />
                    <circle r="6" fill={INK} />
                  </g>
                </Layer>
              </g>
            )}

            {/* The boot that kicks everything on towards the third spot by itself (K-27); a tap has it kick into the air */}
            <g
              data-tap
              onPointerDown={(e) => {
                tapped(e);
                kickAir(levelNow());
              }}
            >
              <Kicker angle={bootAngle(kick.current, t)} />
            </g>

            {/* The switch at the end of row 3: a tap flips it (K-01) */}
            <g
              data-tap
              onPointerDown={(e) => {
                tapped(e);
                flip();
              }}
            >
              <Switch angle={flap.current + wobble(flapHitAge, 7, 30, 7)} moving={flap.current !== flapTo() || stirring(flapHitAge, wobbleSeconds(7))} />
            </g>

            {/* Row 3, and the back of the end at the bottom (with the flag, the snowman, …) */}
            <TrackRail a={{ x: ROW3.from.x - 16, y: ROW3.from.y - 1 }} b={ROW3.to} />
            <g data-tap onPointerDown={tapBasket}>
              <look.End layer="back" {...end} />
            </g>

            {/* An animal looks out of the tunnel, from behind its roof */}
            <Peek animal={peek.current.animal} age={(t - peek.current.at) / PEEK_MS} />

            <g data-tap onPointerDown={tapBasket}>
              {landed.current.map((l, i) => {
                const { k, x, y } = landedAt(l, i);
                // A thing that becomes part of the end (a snowman's ball) is gone once it is there; a rider is drawn below.
                if ((look.absorb && k >= 1) || l.rider) return null;
                // A layer while it flies in, bounces or jumps; it takes no tap of its own there, the basket's is in front.
                return (
                  <Layer
                    key={l.id}
                    layer="back"
                    rest={!landedMoves(l, i)}
                    box={{ x: l.to.x - 40, y: l.to.y - 40, w: 80, h: 80 }}
                    turn={{ deg: 0, x: l.to.x, y: l.to.y, dx: x - l.to.x, dy: y - l.to.y }}
                  >
                    <RollerBody kind={l.kind} color={l.color} look={l.look} x={l.to.x} y={l.to.y} spin={0} grow={1} />
                  </Layer>
                );
              })}
            </g>
            {/* A rider climbs out onto its ball and waves (K-05): a small layer of its own while it moves, with a tap of its
              own beside the basket's (a piece is a portal, whose events would reach the basket's group too) */}
            {landed.current.map((l, i) => {
              if (!l.rider) return null;
              const { k, x, y } = landedAt(l, i);
              const rested = (t - l.at - landMs) / 1000;
              const out = k < 1 ? 0 : Math.min(1, rested / CLIMB_S);
              const waving = (t - l.waveAt) / 1000;
              const wave = waving >= 0 && waving < WAVE_S;
              const moving = k < 1 || out < 1 || wave || stirring(rested, wobbleSeconds(8)) || stirring(basketAge - i * 0.06, wobbleSeconds(6));
              const x0 = Math.min(l.from.x, l.to.x) - 60;
              const y0 = Math.min(l.from.y, l.to.y) - 160;
              return (
                <Layer
                  key={l.id}
                  layer="back"
                  rest={!moving}
                  box={{ x: x0, y: y0, w: Math.max(l.from.x, l.to.x) + 60 - x0, h: Math.max(l.from.y, l.to.y) + 60 - y0 }}
                >
                  <g data-tap onPointerDown={(e) => waveAgain(l, e)}>
                    <RollerBody
                      kind={l.kind}
                      color={l.color}
                      x={x}
                      y={y}
                      spin={0}
                      rider={{ rider: l.rider, out, pose: wave ? "wave" : "sit", wave: waving * WAVE_SPEED }}
                    />
                  </g>
                </Layer>
              );
            })}
            {/* On a computer the keys 1, 2 and 3 under the shelf; behind the marbles rolling past */}
            {!touchOnly && <ShelfKeys held={held.current} onTake={take} />}
          </svg>
          {/* Each thing rolling on the run is a small layer of its own, moved by a transform: moving inside the big svg made a phone paint all of it again in every frame (A-29) */}
          <div className="marble-camera run-layer" style={layerStyle}>
            <div ref={setBackPieces} className="run-pieces" />
            {marbles.current.map((m) => {
              const k = (t - m.nudged) / NUDGE_MS;
              // Riding a chair or a bucket (`carry`), or shrinking into a wormhole and growing out of it (`scale`).
              const zone = m.fly ? undefined : zoneAt(routeOf(m), m.s);
              const along = zone ? Math.min(1, Math.max(0, (m.s - zone.s0) / (zone.s1 - zone.s0))) : 0;
              const size = zone?.scale ? zone.scale[0] + (zone.scale[1] - zone.scale[0]) * along : 1;
              const Carrier = zone?.carry ? look.Carrier : undefined;
              const by = typeof zone?.carry === "string" ? zone.carry : undefined;
              return (
                <svg
                  key={m.id}
                  className="run-marble"
                  data-tap
                  viewBox={`${-MARBLE_PAD} ${-MARBLE_PAD} ${2 * MARBLE_PAD} ${2 * MARBLE_PAD}`}
                  style={{
                    width: 2 * MARBLE_PAD * unit,
                    height: 2 * MARBLE_PAD * unit,
                    transform: `translate3d(${(m.x - MARBLE_PAD) * unit}px, ${(m.y + TOP_ROOM - MARBLE_PAD) * unit}px, 0)`,
                  }}
                  aria-hidden
                  onPointerDown={(e) => {
                    tapped(e);
                    nudge(m, levelNow());
                  }}
                >
                  <circle r="56" fill="transparent" />
                  {m.turbo > STREAKS_FROM && !zone?.carry && <Streaks r={radius(m)} heading={m.heading} strength={m.turbo / TURBO_MAX} />}
                  {Carrier && <Carrier layer="back" by={by} />}
                  <RollerBody
                    kind={m.kind}
                    color={m.color}
                    look={m.look}
                    x={0}
                    y={0}
                    spin={m.spin + (k >= 0 && k < 1 ? 4 * Math.PI * k : 0)}
                    grow={Math.min(1, m.dist / runLength)}
                    scale={m.fly ? SHELF.scale - (SHELF.scale - 1) * Math.min(1, (t - m.fly.at) / FLY_MS) : size}
                    rider={riderNow(m, zone, along)}
                  />
                  {Carrier && <Carrier layer="front" by={by} />}
                </svg>
              );
            })}
            <div ref={setFrontPieces} className="run-pieces" />
            {pops.current.length > 0 && (
              <svg className="marble-camera" viewBox={layerBox} style={layerStyle} aria-hidden>
                {pops.current.map((p) => (
                  <BubblePop key={p.id} x={p.x} y={p.y} age={(t - p.at) / POP_MS} />
                ))}
              </svg>
            )}
          </div>
          <svg className="marble-camera run-layer" viewBox={layerBox} style={layerStyle} aria-hidden>
            {/* In front of the marbles */}
            <Hopper />
            {SLOTS.map((_, i) => spot(i, "front"))}
            <g
              data-tap
              onPointerDown={(e) => {
                tapped(e);
                peekOut(levelNow());
              }}
            >
              <Tunnel />
            </g>
            {stations("front")}
            <StretchArt layer="front" ages={stretchAges} onTap={tapCue} />
            <g data-tap onPointerDown={tapBasket}>
              <look.End layer="front" {...end} />
            </g>
            {glitters.current.map((g) => (
              <Sparkles key={g.id} x={g.x} y={g.y} age={(t - g.at) / GLITTER_MS} />
            ))}

            {/* Where a tap swaps the part: the whole board, with a wrench in the corner */}
            {SLOTS.map((slot, i) => {
              const b = slotBoard(slot);
              const pending = spots.current[i].pending;
              const wx = slot.dir > 0 ? b.x + b.w - 30 : b.x + 30;
              return (
                <g key={i} className="run-spot-tap" data-tap onPointerDown={(e) => swap(i, e)}>
                  <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="28" fill="transparent" />
                  <circle cx={wx} cy={b.y + 30} r="24" fill="#fff8e8" stroke="#c48a4d" strokeWidth="3" />
                  <text x={wx} y={b.y + 41} fontSize="28" textAnchor="middle" className={pending ? "run-wrench busy" : "run-wrench"}>
                    🔧
                  </text>
                </g>
              );
            })}

            <Shelf
              things={shelf.current}
              riders={shelfRiders.current}
              filled={filled.current}
              colors={look.sort?.colors ?? shelf.current.map(() => BRIGHT_COLORS[nextId.current % BRIGHT_COLORS.length])}
              t={t}
              onTake={take}
            />
          </svg>
          {/* Over all of it, what pops up on the shelf and the stars flying off, each a small layer while it moves */}
          <div className="marble-camera run-layer" style={layerStyle}>
            <div ref={setOverPieces} className="run-pieces" />
          </div>
        </PieceRoom.Provider>
      </TrackLook.Provider>
      {/* Before the first tap and after ⬆: the shared hint on the middle thing on the shelf says „tap me“ */}
      {(!started || lookingUp.current) && <TapHint key={`shelf${nextId.current}`} {...worldHint(at, SHELF_SPOT)} side="right" />}
      {/* Down the run, the ⬆ button in the bottom left corner takes the camera back up to the shelf */}
      {!done.current && !lookingUp.current && cam.y > UP_SHOWN_BELOW && (
        <button
          type="button"
          className="run-up"
          data-tap
          aria-label={tr({ de: "Nach oben", en: "Back to the top", zh: "回到上面", hi: "ऊपर चलें", es: "Arriba", ar: "إلى الأعلى", ru: "Наверх" })}
          onPointerDown={(e) => {
            e.stopPropagation();
            lookUp();
          }}
        >
          <svg viewBox="-32 -32 64 64" aria-hidden>
            <path className="run-up-arrow" d="M0 -26 L24 2 H10 V26 H-10 V2 H-24 Z" />
          </svg>
        </button>
      )}
      {/* On a computer the space bar at the bottom rebuilds the run */}
      {!touchOnly && !done.current && (
        <button
          type="button"
          className={`run-space${held.current === " " ? " down" : ""}`}
          aria-label={tr({ de: "Leertaste", en: "Space", zh: "空格键", hi: "स्पेस", es: "Espacio", ar: "مسافة", ru: "Пробел" })}
          onPointerDown={(e) => {
            e.stopPropagation();
            rebuildNext();
          }}
        >
          <span className="run-space-wrench" aria-hidden>
            🔧
          </span>
          <svg className="run-space-bar" viewBox="-40 -14 80 28" aria-hidden>
            <path d="M-34 -8 V8 H34 V-8" />
          </svg>
        </button>
      )}
    </div>
  );
}

/**
 * Three soft speed streaks behind a thing with a turbo (`strength` 0–1), pointing away from where it goes. Drawn in the
 * thing's own small layer (reaching out of its `MARBLE_PAD`), so they cost no painting of the wall.
 */
function Streaks({ r, heading, strength }: { r: number; heading: number; strength: number }) {
  const long = 22 + 30 * Math.min(1, strength);
  return (
    <g transform={`rotate(${(heading * 180) / Math.PI})`} opacity={Math.min(1, 0.35 + strength)} aria-hidden>
      {/* Each streak white on a dark edge, so it shows on the light walls and in the starry sky alike */}
      {[-10, 0, 10].map((dy, i) => {
        const x2 = -r - 5 - long * (i === 1 ? 1 : 0.7);
        return (
          <g key={dy} strokeLinecap="round">
            <line x1={-r - 5} y1={dy} x2={x2} y2={dy * 1.25} stroke={INK} strokeOpacity="0.45" strokeWidth="11" />
            <line x1={-r - 5} y1={dy} x2={x2} y2={dy * 1.25} stroke="#fff" strokeWidth="6" />
          </g>
        );
      })}
    </g>
  );
}

/** „Klingende Kugelbahn“: the wooden run. */
export const TrackLevel = (props: LevelProps) => <Run {...props} look={WOODEN} />;
/** „Schneebahn“: snowballs that grow on the way and build a snowman at the end (K-18). */
export const SnowTrackLevel = (props: LevelProps) => <Run {...props} look={SNOW_TRACK} />;
/** „Weltraumbahn“: planets, moon and stars roll down to the moon; shooting stars at the end (K-18). */
export const SpaceTrackLevel = (props: LevelProps) => <Run {...props} look={SPACE_TRACK} />;
/** „Wasserrutsche“: beach ball, swim ring and rubber duck slide down blue chutes into a pool (K-18). */
export const SlideTrackLevel = (props: LevelProps) => <Run {...props} look={SLIDE_TRACK} />;
/** „Farbenbahn“: the child picks each marble's colour, and the tubes at the end count them (K-10). */
export const ColorTrackLevel = (props: LevelProps) => <Run {...props} look={COLOR_TRACK} />;
/** „Baustellen-Bahn“: tyre, stone and log ride conveyor belts into a skip that the crane lifts (K-18). */
export const SiteTrackLevel = (props: LevelProps) => <Run {...props} look={SITE_TRACK} />;
