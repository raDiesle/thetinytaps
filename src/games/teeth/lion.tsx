import { type CSSProperties, memo, type ReactNode, type RefObject, useRef } from "react";
import { useFigure } from "@/lib/common";
import type { Daytime } from "@/lib/days";
import { useT } from "@/lib/language";
import { playCountIn, playLittleRoar, playMeterBoom, playRecorded, playRoar } from "@/lib/sfx";
import type { Cue } from "./cues";
import { EyeBall, EyeLid, INK, Iris, IRIS_REST, LIP } from "./face";
import { fitBox, FrameStroke, screenFrame, useRoom, type Box } from "./mouth";
import { CLOSED_AREA, ClosedMouth, HEAD } from "./origin";
import { Piece, pictureSpace } from "./piece";
import { StoryHead, StoryShoulders } from "./storyChild";

// The lion (X-26), right after the toothpaste and before the mirror shows the open mouth, one phase of the bar (user
// requests, November 2026: the lion's and the roaring's two phases became one, and the lion alone is seen only
// briefly): the lion is seen close up and the camera draws back to the story's child beside it, already in its lion
// costume (the mane is on from the start, never grown in). Meanwhile the voice tells the child what comes – before
// brushing, roar like a lion three times (`PRELUDE_TEXTS.lion`) – and before each round a call of its own says to roar
// (`LION_CALLS` in lines.ts). Right after the call three knocks count in, higher and louder each (`playCountIn`), and
// on the next beat both roar together, each roar louder and a little longer than the one before, each a recording of
// its own. Nothing on the picture counts or shows when to roar: three marks between the heads did, and were taken out
// (user feedback, November 2026) – the voice and the knocks say it. The child's mouth stays open after the last roar,
// so the mirror after it shows the mouth already wide open.
//
// No pause without voice, knocks or a roar (user feedback, 1 December 2026: the phase was long): when everything
// happens follows how long the lines take in the language spoken (`lionTiming`), so the scene is as long as its
// language needs and no longer.
//
// As everywhere in this game the picture is still and every moving thing an HTML layer of its own (`Piece`): the
// camera, the child's mouths, the lion and its mouths and the roar's waves. Their keyframes are `teeth-lion-…` in
// teeth.css, one set per round, a whole number of beats long and started by the round's delay (`--round-1` …, set by
// `Lion` from the timing). The lion is drawn here in SVG; a painted one may take its place later.

/** One beat of the song (112 BPM). */
export const BEAT_MS = 60000 / 112;
/** When the camera has drawn back from the lion alone to the lion and the child (`teeth-lion-camera`). */
export const BOTH_SEEN_BEAT = 3;
/** How many knocks count in to each roar, a beat apart, the roar on the beat after the last. */
export const COUNT_BEATS = 3;
/** How long before its beat a knock or roar is cued, so the clock's tick (80 ms) finds it in time and it waits the rest. */
const AHEAD_MS = 120;

/** One round of roaring: the voice calls to roar, three knocks count in, then both roar. */
export interface RoarRound {
  /** How many beats the mouths stay wide open after the roar: longer round by round. */
  open: number;
  /** How loud both roars are played: louder round by round, already the first as loud as the voice. */
  gain: number;
  /** The lion's roar of this round, a recording from ElevenLabs. */
  lion: string;
  /** The child's roar of this round, a recording from ElevenLabs too. */
  child: string;
}

/**
 * How loud the six roar recordings are, in LUFS (`src/lib/sounds/README.md`): compressed and limited to about −12 (peaks
 * at −1 dBFS), since at −18 and −20 even played at 1.45 the roaring stayed too quiet (user feedback, 1 and 2 December
 * 2026) – a gain over 1 only pushes a quiet file into the limiter, a loud file is loud.
 */
export const ROAR_LUFS = -11.8;

/**
 * The three rounds, each roar louder and a little longer than the one before (user request, November 2026): each roar
 * of the first round plays about 2 dB over the voice, the last about 6 dB over it (`lion.test.ts` computes it from
 * `ROAR_LUFS`); the limiter (`speaker()`) keeps the last round's two roars together clean.
 */
export const ROUNDS: RoarRound[] = [
  { open: 3, gain: 0.75, lion: "lion-roar-1", child: "child-roar-1" },
  { open: 4, gain: 0.95, lion: "lion-roar-2", child: "child-roar-2" },
  { open: 5, gain: 1.15, lion: "lion-roar-3", child: "child-roar-3" },
];

/**
 * When the loudness meter bursts in the last round, in beats after its roar: the meter has climbed to its top with the
 * roar (beat 0.6) and shaken there for a moment (`teeth-lion-meter-3`, `teeth-lion-boom-…` at 34.2857 % of the round's
 * seven beats, a beat before the roar plus this).
 */
export const BOOM_AFTER_ROAR = 1.4;

/**
 * How many seconds the voice's recordings of the scene's lines last in each app language: the part's own line
 * (`PRELUDE_TEXTS.lion`) and the three calls (`LION_CALLS`), as ffprobe gives them. `prelude.test.ts` checks them
 * against the files, so a line recorded again fails there until its length is written here.
 */
export const LION_LINE_SECONDS: Record<string, { intro: number; calls: number[] }> = {
  de: { intro: 4.08, calls: [3.12, 2.64, 2.88] },
  en: { intro: 4.64, calls: [2.96, 2.88, 2.96] },
  zh: { intro: 3.52, calls: [2.64, 2.32, 2.56] },
  hi: { intro: 4.64, calls: [4.0, 2.96, 2.96] },
  es: { intro: 4.64, calls: [3.12, 2.8, 2.72] },
  ar: { intro: 5.44, calls: [3.44, 2.96, 3.84] },
  ru: { intro: 4.64, calls: [2.8, 2.72, 2.8] },
};

/** When everything in the lion's scene happens, for one language. */
export interface LionTiming {
  /** When each round's call is said, in ms from the scene's start (the first is queued after the scene's own line). */
  calls: number[];
  /** The beat each round's roar falls on; its three knocks come on the beats before it. */
  roars: number[];
  /** How many beats the scene lasts: up to a beat after the last roar's mouths stay open. */
  beats: number;
  /** How long the scene lasts, in ms. */
  ms: number;
}

/**
 * When the calls, knocks and roars come in `language` (English's timing where it has no recordings, as its English
 * lines play then). The scene's line starts with it and the first call is queued after it; each round's knocks begin
 * on the first beat after its call has ended, and the next call comes as the mouths of the round before start to close
 * – no beat without voice, knocks or a roar.
 */
export function lionTiming(language: string): LionTiming {
  const lines = LION_LINE_SECONDS[language] ?? LION_LINE_SECONDS.en;
  const calls: number[] = [];
  const roars: number[] = [];
  /** When the voice is free again, in ms: after the scene's own line. */
  let quiet = lines.intro * 1000;
  for (let k = 0; k < ROUNDS.length; k++) {
    const at = k === 0 ? BEAT_MS : (roars[k - 1] + ROUNDS[k - 1].open) * BEAT_MS;
    calls.push(at);
    const said = Math.max(at, quiet) + lines.calls[k] * 1000;
    roars.push(Math.ceil(said / BEAT_MS - 1e-6) + COUNT_BEATS);
    quiet = said;
  }
  const last = ROUNDS.length - 1;
  const beats = roars[last] + ROUNDS[last].open + 1;
  return { calls, roars, beats, ms: beats * BEAT_MS };
}

/** When a round's keyframes start, in seconds from the scene's start: a beat before its roar, on its last knock. */
export const roundStart = (roar: number) => ((roar - 1) * BEAT_MS) / 1000;

/** The scene's sounds, in ms from its start: each round's call, its three knocks and both roars together. */
export function lionCues(timing: LionTiming, call: (round: number) => void): Cue[] {
  return ROUNDS.flatMap((round, k) => {
    const roar = timing.roars[k];
    const knocks: Cue[] = Array.from({ length: COUNT_BEATS }, (_, i) => ({
      at: (roar - COUNT_BEATS + i) * BEAT_MS - AHEAD_MS,
      play: (late: number) => playCountIn(i, (AHEAD_MS - late) / 1000),
    }));
    const cues: Cue[] = [{ at: timing.calls[k], play: () => call(k) }, ...knocks, { at: roar * BEAT_MS - AHEAD_MS, play: roarTogether(round) }];
    // The last roar is too much for the meter: it bursts with a bang, a spring's boing and its bits clattering down.
    if (k === ROUNDS.length - 1)
      cues.push({ at: (roar + BOOM_AFTER_ROAR) * BEAT_MS - AHEAD_MS, play: (late: number) => playMeterBoom((AHEAD_MS - late) / 1000) });
    return cues;
  });
}

/**
 * Both roars of a round at once, exactly on the beat: the round's own ElevenLabs recordings at the round's loudness,
 * loaded before the prelude (synthesized roars only where a recording could not load).
 */
const roarTogether = (round: RoarRound) => (late: number) => {
  const delay = (AHEAD_MS - late) / 1000;
  playRecorded(round.lion, playRoar, round.gain, delay);
  playRecorded(round.child, playLittleRoar, round.gain, delay);
};

/** The recordings the step plays, loaded before the prelude: each round's two roars. */
export const LION_RECORDINGS = ROUNDS.flatMap((r) => [r.lion, r.child]);

/** The lion alone: what the camera shows first. */
const FOCUS_LION: Box = { x: 440, y: 10, width: 480, height: 470 };
/** The child, the lion beside it and the loudness meter beside the lion: what the camera draws back to. */
const FOCUS_BOTH: Box = { x: -20, y: 0, width: 1050, height: 480 };

/** The lion's head's middle, beside the child's at about its height. */
const LION = { x: 680, y: 238 };
/** How much bigger the lion is drawn than its parts' numbers below: about as big as the child with its mane. */
const LION_SIZE = 1.3;
/** A box of the lion's parts, grown round its head's middle to its size. */
const grown = (b: Box): Box => ({
  x: LION.x + (b.x - LION.x) * LION_SIZE,
  y: LION.y + (b.y - LION.y) * LION_SIZE,
  width: b.width * LION_SIZE,
  height: b.height * LION_SIZE,
});
/** The lion's layer: its mane, head and chest, down past the picture's foot. */
const LION_AREA: Box = grown({ x: LION.x - 160, y: LION.y - 165, width: 320, height: 370 });

/** The child's roaring mouth, wide open under the nose, and where it opens from. */
const KID_MOUTH = { x: HEAD.x, y: 302, rx: 58, ry: 52 };
const KID_JAW: Box = { x: KID_MOUTH.x - 64, y: KID_MOUTH.y - 58, width: 128, height: 116 };
const KID_JAW_PIVOT = { x: KID_MOUTH.x, y: KID_MOUTH.y - 44 };

/** The costume's mane round the child's face: tufts in a ring, its ears on top. */
const MANE = { x: HEAD.x, y: HEAD.y, r: 180 };
const MANE_AREA: Box = { x: MANE.x - 230, y: MANE.y - 230, width: 460, height: 460 };

/** The lion's mouth wide open (in the picture, at its size), where its roar's waves go out from. */
const LION_ROAR_AT = { x: LION.x, y: LION.y + 66 * LION_SIZE };
/** The roar's waves: arcs from this far out from a mouth, `WAVE_GAP` apart. */
const WAVE_FROM = 130;
const WAVE_GAP = 24;
const WAVE_COUNT = 3;
const wavesArea = (at: { x: number; y: number }): Box => ({ x: at.x - 200, y: at.y - 125, width: 400, height: 250 });

/** The lion's muzzle, its mouths under it. */
const MUZZLE = { y: LION.y + 26 };
const LION_MOUTH = { x: LION.x, y: LION.y + 66, rx: 30, ry: 32 };
const LION_JAW: Box = grown({ x: LION_MOUTH.x - 36, y: LION_MOUTH.y - 40, width: 72, height: 78 });
const LION_SHUT: Box = grown({ x: LION.x - 22, y: MUZZLE.y + 14, width: 44, height: 22 });
const MUZZLE_AREA: Box = grown({ x: LION.x - 58, y: LION.y - 4, width: 116, height: 54 });

/** Draws the lion's parts at its size. */
function Grown({ children }: { children: ReactNode }) {
  return <g transform={`translate(${LION.x} ${LION.y}) scale(${LION_SIZE}) translate(${-LION.x} ${-LION.y})`}>{children}</g>;
}

const MANE_DARK = "#b8601f";
const MANE_LIGHT = "#de8a34";
const LION_FUR = "#f6c165";
const LION_BODY = "#f0b552";
const MOUTH_DARK = "#7a2338";
const TONGUE = "#ff8fab";

/** A ring of round tufts, for a mane. */
function Tufts({ x, y, r, size, count, fill, stroke }: { x: number; y: number; r: number; size: number; count: number; fill: string; stroke?: boolean }) {
  return (
    <g fill={fill} stroke={stroke ? INK : "none"} strokeWidth={4}>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * 2 * Math.PI;
        return <circle key={i} cx={(x + r * Math.sin(a)).toFixed(1)} cy={(y - r * Math.cos(a)).toFixed(1)} r={size} />;
      })}
    </g>
  );
}

/** The costume: a fluffy lion's mane round the child's face, with two round lion's ears on top. */
function CostumeMane() {
  return (
    <>
      <Tufts {...MANE} size={40} count={22} fill={MANE_DARK} stroke />
      <Tufts x={MANE.x} y={MANE.y} r={MANE.r - 18} size={36} count={22} fill={MANE_LIGHT} />
      {([-1, 1] as const).map((s) => {
        const ear = { x: MANE.x + s * 116, y: MANE.y - 140 };
        return (
          <g key={s} stroke={INK} strokeWidth={4}>
            <circle cx={ear.x} cy={ear.y} r={32} fill={MANE_LIGHT} />
            <circle cx={ear.x} cy={ear.y + 2} r={17} fill="#ffc89a" strokeWidth={0} />
          </g>
        );
      })}
    </>
  );
}

/** The child's mouth wide open, roaring: lips round a dark opening, milk teeth above and below, the tongue. */
function KidRoar() {
  const { x, y, rx, ry } = KID_MOUTH;
  const inner = { rx: rx - 10, ry: ry - 10 };
  const edge = (dx: number) => inner.ry * Math.sqrt(1 - (dx / inner.rx) ** 2);
  return (
    <g strokeLinejoin="round">
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={LIP} stroke={INK} strokeWidth={4} />
      <ellipse cx={x} cy={y} rx={inner.rx} ry={inner.ry} fill={MOUTH_DARK} stroke={INK} strokeWidth={3} />
      <ellipse cx={x} cy={y + 18} rx={22} ry={11} fill={TONGUE} />
      {[-24, -12, 0, 12, 24].map((dx) => (
        <rect key={dx} x={x + dx - 5.5} y={y - edge(dx) - 1} width={11} height={12} rx={4} fill="#fff" stroke={INK} strokeWidth={1.5} />
      ))}
      {[-14, 0, 14].map((dx) => (
        <rect key={dx} x={x + dx - 5.5} y={y + edge(dx) - 10} width={11} height={10} rx={4} fill="#fff" stroke={INK} strokeWidth={1.5} />
      ))}
      <path
        d={`M${x - 18} ${y + ry - 5} Q${x} ${y + ry - 1} ${x + 18} ${y + ry - 5}`}
        fill="none"
        stroke="#fff"
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.55}
      />
    </g>
  );
}

/** The lion's still parts: chest, mane, ears, face and friendly eyes (muzzle and mouths are layers of their own). */
function LionHead() {
  const { x, y } = LION;
  return (
    <g strokeLinejoin="round">
      <path
        d={`M${x - 125} 600 C${x - 125} 450 ${x - 85} 360 ${x} 360 C${x + 85} 360 ${x + 125} 450 ${x + 125} 600 Z`}
        fill={LION_BODY}
        stroke={INK}
        strokeWidth={5}
      />
      <path d={`M${x - 40} 600 C${x - 40} 470 ${x - 20} 420 ${x} 420 C${x + 20} 420 ${x + 40} 470 ${x + 40} 600`} fill="#fbe1a6" />
      <Tufts x={x} y={y} r={112} size={36} count={18} fill={MANE_DARK} stroke />
      <Tufts x={x} y={y} r={96} size={30} count={18} fill={MANE_LIGHT} />
      {([-1, 1] as const).map((s) => (
        <g key={s} stroke={INK} strokeWidth={4}>
          <circle cx={x + s * 62} cy={y - 74} r={22} fill={LION_FUR} />
          <circle cx={x + s * 62} cy={y - 72} r={11} fill="#f2a37a" strokeWidth={0} />
        </g>
      ))}
      <circle cx={x} cy={y} r={90} fill={LION_FUR} stroke={INK} strokeWidth={5} />
      {([-1, 1] as const).map((s) => (
        <g key={s}>
          <EyeBall x={x + s * 36} y={y - 22} rx={15} ry={17} />
          <Iris x={x + s * 36} y={y - 22 + IRIS_REST * 2 * 17} r={12.5} />
          <EyeLid x={x + s * 36} y={y - 22} rx={15} ry={17} />
          <path
            d={`M${x + s * 22} ${y - 50} Q${x + s * 36} ${y - 58} ${x + s * 50} ${y - 50}`}
            fill="none"
            stroke="#8a4a1c"
            strokeWidth={5}
            strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  );
}

/** Arcs going out on both sides of a mouth at (x, y): the roar seen, white with the ink line round it. */
function RoarArcs({ x, y, from, gap, count, width }: { x: number; y: number; from: number; gap: number; count: number; width: number }) {
  const a = (35 * Math.PI) / 180;
  const arcs = Array.from({ length: count }, (_, i) => {
    const r = from + i * gap;
    const [dx, dy] = [r * Math.cos(a), r * Math.sin(a)];
    return ([-1, 1] as const).map(
      (s) => `M${(x + s * dx).toFixed(1)} ${(y - dy).toFixed(1)} A${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${(x + s * dx).toFixed(1)} ${(y + dy).toFixed(1)}`,
    );
  }).flat();
  return (
    <g fill="none" strokeLinecap="round">
      {arcs.map((d) => (
        <path key={`o${d}`} d={d} stroke={INK} strokeWidth={width * 1.8} />
      ))}
      {arcs.map((d) => (
        <path key={`i${d}`} d={d} stroke="#fff8e6" strokeWidth={width} />
      ))}
    </g>
  );
}

// The loudness meter (user request, 2 December 2026: a funny meter showing that each roar is louder than the one
// before, and the last one bursts it): a toy level meter standing right of the lion, a loudspeaker at its foot and a
// red cap on top. Its lights climb with each roar – a little, then most of the way, then to the top – and fall back as
// the mouths close; at the last roar it shakes at its top and bursts: a flash and a cloud, its cap, a spring and three
// of its lights flying off, and only its scorched foot left, smoking a little. Its lights are lit by a window over the
// lit column moving down while the column inside it moves up as much (`teeth-lion-level-…`, `teeth-lion-lit-…`), so
// they light up where they stand and the phone only moves layers.

/** The meter's middle, its body (housing) and the column of its ten lights. */
const METER_X = 950;
const METER_BODY: Box = { x: 906, y: 144, width: 88, height: 326 };
const METER_COLUMN: Box = { x: 920, y: 158, width: 60, height: 250 };
/** The meter's layer: its body with the cap on top. */
const METER_AREA: Box = { x: 896, y: 106, width: 108, height: 370 };
/** How many lights it has, a light's pitch and its height. */
const LIGHTS = 10;
const LIGHT_PITCH = METER_COLUMN.height / LIGHTS;
const LIGHT_H = 19;
/** The lights' colours from the bottom: green, then yellow, orange and red at the top. */
const LIGHT_COLORS = ["#6cc24a", "#6cc24a", "#6cc24a", "#6cc24a", "#ffd23f", "#ffd23f", "#ffd23f", "#ff9a3c", "#ff9a3c", "#ff4d4d"];
const LIGHT_OFF = "#4c3f57";
const METER_SHELL = "#fff3dc";
const METER_RED = "#e5484d";
/** Where the light `i` (0 at the bottom) lies. */
const lightBox = (i: number): Box => ({
  x: METER_COLUMN.x + 4,
  y: METER_COLUMN.y + METER_COLUMN.height - (i + 1) * LIGHT_PITCH + (LIGHT_PITCH - LIGHT_H) / 2,
  width: METER_COLUMN.width - 8,
  height: LIGHT_H,
});

/** The meter's lights, all off or all lit. */
function MeterLights({ lit }: { lit: boolean }) {
  return (
    <g stroke={INK} strokeWidth={2.5}>
      {LIGHT_COLORS.map((color, i) => {
        const b = lightBox(i);
        return <rect key={i} {...b} rx={6} fill={lit ? color : LIGHT_OFF} />;
      })}
      {lit &&
        LIGHT_COLORS.map((_, i) => {
          const b = lightBox(i);
          return <rect key={`s${i}`} x={b.x + 6} y={b.y + 4} width={b.width * 0.35} height={5} rx={2.5} fill="#fff" stroke="none" opacity={0.55} />;
        })}
    </g>
  );
}

/** The loudspeaker printed on the meter's foot, with its two sound waves: the sign for loudness grown-ups know. */
function MeterSpeaker() {
  const y = 440;
  const x = METER_X - 10;
  return (
    <g stroke={INK} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${x - 16} ${y - 8} H${x - 6} L${x + 8} ${y - 20} V${y + 20} L${x - 6} ${y + 8} H${x - 16} Z`} fill={INK} />
      <path d={`M${x + 16} ${y - 9} Q${x + 23} ${y} ${x + 16} ${y + 9}`} fill="none" />
      <path d={`M${x + 24} ${y - 17} Q${x + 36} ${y} ${x + 24} ${y + 17}`} fill="none" />
    </g>
  );
}

/** The meter's red cap on top. */
function MeterCap() {
  return (
    <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
      <path d={`M${METER_X - 34} 148 Q${METER_X - 34} 120 ${METER_X} 120 Q${METER_X + 34} 120 ${METER_X + 34} 148 Z`} fill={METER_RED} />
      <circle cx={METER_X} cy={118} r={8} fill={METER_RED} />
      <path d={`M${METER_X - 20} 134 Q${METER_X - 14} 126 ${METER_X - 4} 125`} fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
    </g>
  );
}

/** The whole meter before it bursts: body, lights off, loudspeaker and cap (the lit lights are a layer over it). */
function Meter() {
  const { x, y, width, height } = METER_BODY;
  return (
    <g strokeLinejoin="round">
      <rect x={x} y={y} width={width} height={height} rx={24} fill={METER_SHELL} stroke={INK} strokeWidth={5} />
      <rect {...METER_COLUMN} rx={10} fill="#2f2538" stroke={INK} strokeWidth={3} />
      <MeterLights lit={false} />
      <MeterSpeaker />
      <MeterCap />
    </g>
  );
}

/** The column of lit lights, which the level's window shows from the bottom up. */
function MeterLit() {
  return <MeterLights lit />;
}

/** What is left of the meter after it burst: its scorched foot with the loudspeaker and three green lights. */
const STUMP_TOP = 340;
const STUMP_AREA: Box = { x: 896, y: 320, width: 108, height: 156 };
function MeterStump() {
  const { x, width } = METER_BODY;
  const bottom = METER_BODY.y + METER_BODY.height;
  // Its broken edge: jagged, scorched dark below it.
  const teeth = [0, 12, 26, 38, 50, 62, 76, 88].map((dx, i) => `L${x + dx} ${STUMP_TOP + (i % 2 ? -14 : 6)}`).join(" ");
  const shell = `M${x} ${bottom - 24} V${STUMP_TOP} ${teeth} L${x + width} ${STUMP_TOP} V${bottom - 24} Q${x + width} ${bottom} ${x + width - 24} ${bottom} H${x + 24} Q${x} ${bottom} ${x} ${bottom - 24} Z`;
  return (
    <g strokeLinejoin="round">
      <path d={shell} fill={METER_SHELL} />
      <path d={`M${x} ${STUMP_TOP + 36} V${STUMP_TOP} ${teeth} L${x + width} ${STUMP_TOP} V${STUMP_TOP + 36} Z`} fill="#3a2e33" opacity={0.3} />
      <path d={shell} fill="none" stroke={INK} strokeWidth={5} />
      <rect
        x={METER_COLUMN.x}
        y={STUMP_TOP + 12}
        width={METER_COLUMN.width}
        height={METER_COLUMN.y + METER_COLUMN.height - STUMP_TOP - 12}
        rx={8}
        fill="#2f2538"
        stroke={INK}
        strokeWidth={3}
      />
      <g stroke={INK} strokeWidth={2.5}>
        {[0, 1, 2].map((i) => (
          <rect key={i} {...lightBox(i)} rx={6} fill={LIGHT_COLORS[i]} />
        ))}
      </g>
      <MeterSpeaker />
    </g>
  );
}

/** The burst: a jagged flash, warm yellow with an orange heart. */
const FLASH_AREA: Box = { x: 830, y: 140, width: 240, height: 240 };
function BoomFlash() {
  const c = { x: METER_X, y: 260 };
  const points = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * 2 * Math.PI;
    const r = i % 2 ? 62 : 116 - (i % 4) * 14;
    return `${(c.x + r * Math.sin(a)).toFixed(1)},${(c.y - r * Math.cos(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <g strokeLinejoin="round">
      <polygon points={points} fill="#ffd23f" stroke={INK} strokeWidth={4} />
      <circle cx={c.x} cy={c.y} r={46} fill="#ff9a3c" />
    </g>
  );
}

/** The burst's cloud: round white puffs with grey shadows, a cartoon's "poof". */
const CLOUD_AREA: Box = { x: 825, y: 150, width: 220, height: 220 };
const CLOUD_PUFFS = [
  { x: 935, y: 218, r: 48 },
  { x: 887, y: 250, r: 40 },
  { x: 983, y: 248, r: 42 },
  { x: 905, y: 302, r: 40 },
  { x: 967, y: 304, r: 40 },
  { x: 935, y: 272, r: 50 },
];
function BoomCloud() {
  return (
    <g>
      {CLOUD_PUFFS.map((p, i) => (
        <circle key={`o${i}`} cx={p.x} cy={p.y} r={p.r + 4} fill={INK} />
      ))}
      {CLOUD_PUFFS.map((p, i) => (
        <circle key={`f${i}`} cx={p.x} cy={p.y} r={p.r} fill="#f4f1f7" />
      ))}
      {CLOUD_PUFFS.map((p, i) => (
        <circle key={`s${i}`} cx={p.x + p.r * 0.25} cy={p.y + p.r * 0.3} r={p.r * 0.55} fill="#d9d2e2" />
      ))}
    </g>
  );
}

/** A coiled spring, what pops out of every cartoon machine that breaks. */
const SPRING_AREA: Box = { x: 926, y: 172, width: 48, height: 84 };
function BoomSpring() {
  const { x, y, width, height } = SPRING_AREA;
  const turns = 6;
  const d = Array.from({ length: turns * 2 + 1 }, (_, i) => `${i ? "L" : "M"}${x + (i % 2 ? width - 8 : 8)} ${y + 6 + (i * (height - 12)) / (turns * 2)}`).join(
    " ",
  );
  return <path d={d} fill="none" stroke="#8d95a3" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />;
}

/** A light of the meter flying off when it bursts, `i` from the bottom (5, 8 and 9 fly, each its own way: `.lion-boom-light-<i>`). */
function BoomLight({ i }: { i: number }) {
  return <rect {...lightBox(i)} rx={6} fill={LIGHT_COLORS[i]} stroke={INK} strokeWidth={2.5} />;
}
const boomLightArea = (i: number): Box => {
  const b = lightBox(i);
  return { x: b.x - 4, y: b.y - 4, width: b.width + 8, height: b.height + 8 };
};
const CAP_AREA: Box = { x: 912, y: 106, width: 76, height: 46 };

/** A little smoke rising from the stump after the burst. */
const SMOKE_AREA: Box = { x: 910, y: 236, width: 80, height: 110 };
function StumpSmoke() {
  return (
    <g fill="#c9c2d1" stroke={INK} strokeWidth={3}>
      <circle cx={950} cy={318} r={16} />
      <circle cx={962} cy={286} r={13} />
      <circle cx={946} cy={258} r={10} />
    </g>
  );
}

/** The lion's muzzle and nose, over its mouths. */
function Muzzle() {
  const { x } = LION;
  const { y } = MUZZLE;
  return (
    <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
      <ellipse cx={x - 21} cy={y} rx={29} ry={20} fill="#fff0d2" />
      <ellipse cx={x + 21} cy={y} rx={29} ry={20} fill="#fff0d2" />
      <path
        d={`M${x - 15} ${y - 22} Q${x} ${y - 28} ${x + 15} ${y - 22} Q${x + 8} ${y - 8} ${x} ${y - 6} Q${x - 8} ${y - 8} ${x - 15} ${y - 22} Z`}
        fill="#6b3226"
      />
      <path d={`M${x} ${y - 6} V${y + 6}`} fill="none" />
      {[-1, 1].map((s) => (
        <g key={s} fill="#8a4a1c" stroke="none">
          <circle cx={x + s * 18} cy={y + 2} r={2.5} />
          <circle cx={x + s * 30} cy={y - 4} r={2.5} />
          <circle cx={x + s * 30} cy={y + 8} r={2.5} />
        </g>
      ))}
    </g>
  );
}

/** The lion's mouth shut: a little chin under the muzzle. */
function LionShut() {
  const { x } = LION;
  const y = MUZZLE.y + 18;
  return <path d={`M${x - 14} ${y} Q${x} ${y + 14} ${x + 14} ${y} Z`} fill="#c0504d" stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
}

/** The lion's mouth wide open, roaring – friendly, not fierce: round, its fangs short and round. */
function LionRoar() {
  const { x, y, rx, ry } = LION_MOUTH;
  return (
    <g strokeLinejoin="round">
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={MOUTH_DARK} stroke={INK} strokeWidth={4} />
      <ellipse cx={x} cy={y + 16} rx={18} ry={10} fill={TONGUE} />
      {[-1, 1].map((s) => (
        <g key={s} fill="#fff" stroke={INK} strokeWidth={1.5}>
          <path d={`M${x + s * 22} ${y - 24} Q${x + s * 20} ${y - 6} ${x + s * 15} ${y - 6} Q${x + s * 11} ${y - 10} ${x + s * 10} ${y - 28} Z`} />
          <path d={`M${x + s * 16} ${y + 26} Q${x + s * 15} ${y + 15} ${x + s * 11} ${y + 15} Q${x + s * 7} ${y + 17} ${x + s * 7} ${y + 29} Z`} />
        </g>
      ))}
    </g>
  );
}

/**
 * The lion's scene, both its parts, filling the screen; `free` is the part between the controls and the edges, where the picture has to
 * fit. Drawn once (`memo`): TeethPlay draws again on every frame of the mouth's glide in the mirror meanwhile.
 */
export const Lion = memo(function Lion({ daytime, free, timing }: { daytime: Daytime; free: RefObject<HTMLElement | null>; timing: LionTiming }) {
  const t = useT();
  const scene = useRef<HTMLDivElement>(null);
  const room = useRoom(scene, free);
  const { box, unit } = fitBox(room, FOCUS_BOTH);
  const frame = screenFrame(box, unit);
  const bottom = box.y + box.height;
  const viewBox = `${box.x.toFixed(1)} ${box.y.toFixed(1)} ${box.width.toFixed(1)} ${box.height.toFixed(1)}`;
  const space = pictureSpace(box, unit);
  const figure = useFigure();
  // The camera starts close on the lion and draws back to both: the whole picture is scaled as an HTML layer, which
  // the browser moves without painting it again, from showing `close` to showing `box`.
  const close = fitBox(room, FOCUS_LION);
  const camera = {
    "--zoom": (unit / close.unit).toFixed(4),
    "--zoom-x": `${((box.x - close.box.x) / close.unit).toFixed(1)}px`,
    "--zoom-y": `${((box.y - close.box.y) / close.unit).toFixed(1)}px`,
  } as CSSProperties;
  const rounds = Object.fromEntries(timing.roars.map((roar, k) => [`--round-${k + 1}`, `${roundStart(roar).toFixed(3)}s`])) as CSSProperties;
  const label = t({
    en: "A lion, and the child in a lion costume beside it: both roar together – three times, louder each time. A loudness meter beside them climbs higher with every roar, and the last one bursts it",
    de: "Ein Löwe und daneben das Kind im Löwenkostüm: Beide brüllen zusammen – dreimal, jedes Mal lauter. Ein Lautstärkemesser daneben steigt bei jedem Brüllen höher, und beim letzten platzt er",
    zh: "一只狮子，旁边是穿着狮子服的孩子：两个一起吼——吼三次，一次比一次响。旁边的音量表每吼一次就升得更高，最后一次把它震爆了",
    hi: "एक शेर, और उसके पास शेर की पोशाक में बच्चा: दोनों साथ दहाड़ते हैं – तीन बार, हर बार और ज़ोर से। पास का आवाज़-मीटर हर दहाड़ पर और ऊपर चढ़ता है, और आख़िरी दहाड़ पर फट जाता है",
    es: "Un león y, a su lado, el niño disfrazado de león: los dos rugen juntos, tres veces, cada vez más fuerte. Un medidor de volumen a su lado sube más con cada rugido, y el último lo hace estallar",
    ar: "أسد، وبجانبه الطفل في زيّ الأسد: يزأران معًا – ثلاث مرات، وكل مرة أعلى من سابقتها. ومقياس للصوت بجانبهما يرتفع أكثر مع كل زئير، والزئير الأخير يفجّره",
    ru: "Лев, а рядом ребёнок в костюме льва: оба рычат вместе – три раза, каждый раз громче. Измеритель громкости рядом поднимается выше с каждым рыком, а от последнего лопается",
  });
  return (
    <div ref={scene} className={`lion-scene ${daytime}`} style={rounds}>
      <div className="lion-camera" style={camera}>
        {/* A warm sky over a sunny savanna, and the child's shoulders. */}
        <svg className="lion-picture" viewBox={viewBox} role="img" aria-label={label}>
          <defs>
            <linearGradient id="lion-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffe3a3" />
              <stop offset="1" stopColor="#fff4d6" />
            </linearGradient>
          </defs>
          <rect {...frame} fill="url(#lion-sky)" />
          <path
            d={`M${box.x - 20} 360 C${box.x + 200} 320 420 350 600 330 C760 312 ${box.x + box.width} 340 ${box.x + box.width + 20} 335 V${bottom + 20} H${box.x - 20} Z`}
            fill="#f1cf73"
          />
          <path d={`M${box.x - 20} 420 C200 400 500 430 ${box.x + box.width + 20} 410 V${bottom + 20} H${box.x - 20} Z`} fill="#e7bb55" />
          <StoryShoulders id="lion" figure={figure} daytime={daytime} bottom={Math.max(500, bottom + 20)} />
        </svg>

        <div className="teeth-space" style={space}>
          {/* The costume's mane round the face, behind the head and over the shoulders: on from the start. */}
          <Piece area={MANE_AREA} className="lion-still">
            <CostumeMane />
          </Piece>
          <Piece area={{ x: -50, y: 0, width: 540, height: 400 }} className="lion-still">
            <StoryHead id="lion" figure={figure} />
          </Piece>
          {/* The smile gives way to the mouth wide open in each round, and after the last roar the mouth stays open. */}
          <Piece area={CLOSED_AREA} className="lion-kid-smile">
            <ClosedMouth />
          </Piece>
          <Piece area={KID_JAW} pivot={KID_JAW_PIVOT} className="lion-kid-roar">
            <KidRoar />
          </Piece>
          {/* The roar seen: waves going out from both mouths while they roar. */}
          <Piece area={wavesArea(KID_MOUTH)} className="lion-waves">
            <RoarArcs x={KID_MOUTH.x} y={KID_MOUTH.y} from={WAVE_FROM} gap={WAVE_GAP} count={WAVE_COUNT} width={7} />
          </Piece>
          <Piece area={wavesArea(LION_ROAR_AT)} className="lion-waves">
            <RoarArcs x={LION_ROAR_AT.x} y={LION_ROAR_AT.y} from={WAVE_FROM} gap={WAVE_GAP} count={WAVE_COUNT} width={7} />
          </Piece>

          {/* The lion beside the child, seen first; it leans into each roar a little more. */}
          <Piece
            area={LION_AREA}
            pivot={{ x: LION.x, y: 480 }}
            className="lion-lion"
            over={
              <>
                <Piece area={LION_SHUT} within={LION_AREA} className="lion-lion-shut">
                  <Grown>
                    <LionShut />
                  </Grown>
                </Piece>
                <Piece area={LION_JAW} within={LION_AREA} pivot={{ x: LION_MOUTH.x, y: LION_JAW.y }} className="lion-lion-jaw">
                  <Grown>
                    <LionRoar />
                  </Grown>
                </Piece>
                <Piece area={MUZZLE_AREA} within={LION_AREA} className="lion-still">
                  <Grown>
                    <Muzzle />
                  </Grown>
                </Piece>
              </>
            }
          >
            <Grown>
              <LionHead />
            </Grown>
          </Piece>

          {/* The loudness meter: its lights climb higher with each roar, and the last one bursts it. */}
          <Piece area={STUMP_AREA} className="lion-boom-stump">
            <MeterStump />
          </Piece>
          <Piece
            area={METER_AREA}
            pivot={{ x: METER_X, y: METER_BODY.y + METER_BODY.height }}
            className="lion-meter"
            over={
              <Piece
                area={METER_COLUMN}
                within={METER_AREA}
                className="lion-meter-level"
                over={
                  <Piece area={METER_COLUMN} within={METER_COLUMN} className="lion-meter-lit">
                    <MeterLit />
                  </Piece>
                }
              />
            }
          >
            <Meter />
          </Piece>
          <Piece area={SMOKE_AREA} pivot={{ x: METER_X, y: 330 }} className="lion-boom-smoke">
            <StumpSmoke />
          </Piece>
          <Piece area={FLASH_AREA} className="lion-boom-flash">
            <BoomFlash />
          </Piece>
          <Piece area={CLOUD_AREA} className="lion-boom-cloud">
            <BoomCloud />
          </Piece>
          <Piece area={CAP_AREA} className="lion-boom-cap">
            <MeterCap />
          </Piece>
          <Piece area={SPRING_AREA} className="lion-boom-spring">
            <BoomSpring />
          </Piece>
          <Piece area={boomLightArea(5)} className="lion-boom-light-5">
            <BoomLight i={5} />
          </Piece>
          <Piece area={boomLightArea(8)} className="lion-boom-light-8">
            <BoomLight i={8} />
          </Piece>
          <Piece area={boomLightArea(9)} className="lion-boom-light-9">
            <BoomLight i={9} />
          </Piece>
        </div>
      </div>

      {/* The mirror's frame stays at the screen's edge, over everything. */}
      <svg className="lion-frame" viewBox={viewBox} aria-hidden>
        <FrameStroke frame={frame} unit={unit} />
      </svg>
    </div>
  );
});
