import { describe, expect, test } from "bun:test";
import { APP_LANGUAGES } from "@/lib/language";
import { EFFECTS_GAIN, VOICE_LUFS } from "@/lib/loudness";
import { BEAT_MS, BOOM_AFTER_ROAR, BOTH_SEEN_BEAT, COUNT_BEATS, LION_LINE_SECONDS, lionCues, lionTiming, ROAR_LUFS, ROUNDS, roundStart } from "./lion";

// The lion (X-26, user requests, November 2026): first the lion is seen briefly, then the child beside it already in its
// lion costume, and both roar together three times, each roar louder and a little longer than the one before – one
// phase, the voice saying when (lines.ts) and three knocks counting in, nothing on the picture counting or showing it
// (three marks did, and were taken out). Every moving thing is an HTML layer of its own, each round's animations start
// with the round, and its roars fall where the mouths are open.

const css = await Bun.file("src/games/teeth/teeth.css").text();
const lion = await Bun.file("src/games/teeth/lion.tsx").text();
const play = await Bun.file("src/games/teeth/TeethPlay.tsx").text();

/** The body of a `@keyframes` rule in teeth.css. */
const keyframes = (name: string) => css.match(new RegExp(`@keyframes ${name} \\{([\\s\\S]*?)\\n\\}`))?.[1] ?? "";
/** Each `.lion-…` rule with animations: its class and each animation's keyframes, seconds and delay. */
const animated = [...css.matchAll(/\.(lion-[\w-]+) \{[^}]*?animation:([^;]+);/g)].map(([, name, list]) => ({
  name,
  animations: list.split(",").map((one) => {
    const [frames, s, , delay] = one.trim().split(/\s+/);
    return { frames, s: Number(s.replace("s", "")), delay };
  }),
}));
/** The percent of a round's keyframes `beat` beats after they start. */
const percentIn = (beat: number, k: number) => `${Number(((beat * 100) / (ROUNDS[k].open + 2)).toFixed(4)).toString()}%`;
const seconds = (beats: number) => Number(((beats * BEAT_MS) / 1000).toFixed(3));

test("every part of it moves only as an HTML layer, each round's animations as long as the round and started by it", () => {
  expect(animated.length).toBeGreaterThan(5);
  for (const { name, animations } of animated) {
    for (const { frames } of animations) expect(frames.startsWith("teeth-lion-")).toBe(true);
    // The camera is an HTML element of its own, drawn back within its beats; everything else is a `Piece`, one
    // animation for each round, from a beat before its roar to a beat after its mouths close.
    if (name === "lion-camera") {
      expect(animations).toEqual([{ frames: "teeth-lion-camera", s: seconds(BOTH_SEEN_BEAT), delay: "forwards" }]);
      continue;
    }
    // What the loudness meter's burst leaves and throws acts in the last round only.
    const rounds = name.startsWith("lion-boom-") ? ROUNDS.map((r, k) => ({ r, k })).slice(-1) : ROUNDS.map((r, k) => ({ r, k }));
    expect({ name, rounds: animations.map((a) => [a.s, a.delay]) }).toEqual({
      name,
      rounds: rounds.map(({ r, k }) => [seconds(r.open + 2), `var(--round-${k + 1})`]),
    });
    const tags = [...lion.matchAll(new RegExp(`<(\\w+)\\b[^<>]*?className="${name}"`, "g"))].map((m) => m[1]);
    expect({ name, tags: tags.length > 0 && tags.every((t) => t === "Piece") }).toEqual({ name, tags: true });
  }
  // The camera is the one whole layer moved, an HTML div round the picture; the rounds start where the timing says.
  expect(lion).toContain('<div className="lion-camera"');
  expect(lion).toContain("timing.roars.map((roar, k) => [`--round-${k + 1}`, `${roundStart(roar).toFixed(3)}s`])");
  expect(roundStart(10)).toBeCloseTo((9 * BEAT_MS) / 1000, 6);
});

test("the lion is seen only briefly, then the child beside it in its costume, which is on from the start", () => {
  // The camera starts close on the lion and has drawn back to both within a few beats (user feedback, November 2026:
  // the lion alone took too long), before the first knock.
  expect(lion).toContain("fitBox(room, FOCUS_LION)");
  expect(keyframes("teeth-lion-camera")).toContain(
    "33.3333% {\n    transform: translate(var(--zoom-x), var(--zoom-y)) scale(var(--zoom));\n  }\n  100% {\n    transform: translate(0, 0) scale(1);",
  );
  expect(BOTH_SEEN_BEAT).toBeLessThanOrEqual(3);
  for (const language of APP_LANGUAGES) expect(lionTiming(language).roars[0] - COUNT_BEATS).toBeGreaterThan(BOTH_SEEN_BEAT);
  // The mane never grows in: it is part of the still picture.
  expect(css).not.toContain("teeth-lion-mane");
  expect(lion).toMatch(/<Piece area=\{MANE_AREA\} className="lion-still">/);
});

test("three rounds of both roaring together, each louder and a little longer, nothing on the picture counting them", () => {
  expect(ROUNDS).toHaveLength(3);
  // No numbers counted down and no marks filling (user feedback, November 2026): the voice and the knocks say when.
  for (const gone of ["lion-count", "lion-mark", "MarkRing"]) {
    expect({ gone, css: css.includes(gone) }).toEqual({ gone, css: false });
    expect({ gone, lion: lion.includes(gone) }).toEqual({ gone, lion: false });
  }
  for (const [k, round] of ROUNDS.entries()) {
    const roar = percentIn(1, k);
    // The roar's waves go out from both mouths on the roar, a beat into the round's keyframes.
    expect({ k, waves: keyframes(`teeth-lion-waves-${k + 1}`).includes(`${roar} {`) }).toEqual({ k, waves: true });
    // Both mouths are just wide open on the roar.
    for (const mouth of [`teeth-lion-mouth-${k + 1}`, ...(k === 2 ? ["teeth-lion-mouth-stay"] : [])])
      expect({ mouth, open: keyframes(mouth).includes(`${roar} {\n    transform: scale(1);`) }).toEqual({ mouth, open: true });
    if (k === 0) continue;
    const before = ROUNDS[k - 1];
    expect(round.gain).toBeGreaterThan(before.gain);
    expect(round.open).toBeGreaterThan(before.open);
  }
  // Loud enough (user feedback, 1 and 2 December 2026): each roar of the first round clearly over the voice, the last
  // round's far over it – from loud recordings (`ROAR_LUFS`), never a quiet file pushed into the limiter by its gain.
  const played = ROUNDS.map((r) => ROAR_LUFS + 20 * Math.log10(r.gain * EFFECTS_GAIN));
  expect(played[0]).toBeGreaterThanOrEqual(VOICE_LUFS + 2);
  expect(played[2]).toBeGreaterThanOrEqual(VOICE_LUFS + 5);
  expect(ROAR_LUFS).toBeGreaterThanOrEqual(-12);
  for (const r of ROUNDS) expect(r.gain).toBeLessThanOrEqual(1.2);
  // Every roar is a recording of its own.
  const names = ROUNDS.flatMap((r) => [r.lion, r.child]);
  expect(new Set(names).size).toBe(names.length);
  // The child's mouth stays open after the last roar to the end, as it comes back in the mirror; the lion's closes.
  expect(css).toMatch(/\.lion-kid-roar \{[^}]*teeth-lion-mouth-stay [^}]*var\(--round-3\)/);
  expect(keyframes("teeth-lion-mouth-stay")).toMatch(/,\s*100% \{\s*transform: scale\(1\);\s*opacity: 1;\s*\}\s*$/);
  expect(keyframes("teeth-lion-mouth-3")).toMatch(/\s*100% \{\s*transform: scale\(0\.4, 0\.2\);\s*opacity: 0;\s*\}\s*$/);
});

// A loudness meter beside the lion shows each roar louder than the one before, and the last one bursts it (user
// request, 2 December 2026). It shows how loud, never when: dark until a roar, lit only while the mouths are open.
test("the loudness meter climbs higher with each roar and bursts at the last", () => {
  /** Each keyframe's percent and the translateY it gives, of a level's (or the lit column's) keyframes. */
  const levels = (name: string) =>
    [...keyframes(name).matchAll(/((?:[\d.]+%,?\s*)+)\{\s*transform: translateY\((-?[\d.]+)%\);/g)].flatMap(([, at, y]) =>
      at.split(",").map((p) => [Number.parseFloat(p), Number(y)]),
    );
  const peaks = ROUNDS.map((_, k) => {
    const level = levels(`teeth-lion-level-${k + 1}`);
    // The lit column moves up exactly as far as its window moves down, so the lights light up where they stand.
    expect(levels(`teeth-lion-lit-${k + 1}`)).toEqual(level.map(([p, y]) => [p, y === 0 ? 0 : -y]));
    // Dark until the roar, a beat into the round.
    const roar = Number.parseFloat(percentIn(1, k));
    for (const [p, y] of level) if (p <= roar) expect(y).toBe(100);
    return Math.min(...level.map(([, y]) => y));
  });
  // Higher each round, to the very top at the last.
  expect(peaks[0]).toBeGreaterThan(peaks[1]);
  expect(peaks[1]).toBeGreaterThan(peaks[2]);
  expect(peaks[2]).toBe(0);
  // It bursts when the burst's sound plays: the meter is gone and its bits fly from that moment.
  const boom = percentIn(1 + BOOM_AFTER_ROAR, 2);
  expect(keyframes("teeth-lion-meter-3")).toContain(`${boom} {`);
  expect(keyframes("teeth-lion-boom-flash")).toContain(`${boom} {`);
  expect(keyframes("teeth-lion-meter-3")).toMatch(/100% \{\s*transform: [^;]+;\s*opacity: 0;\s*\}\s*$/);
  expect(keyframes("teeth-lion-boom-stump")).toMatch(/100% \{\s*opacity: 1;\s*\}\s*$/);
});

// The phase was long (user feedback, 1 December 2026): no pause without voice, knocks or a roar, in any language.
describe("no beat without voice, knocks or a roar", () => {
  for (const language of APP_LANGUAGES)
    test(language, () => {
      const timing = lionTiming(language);
      const lines = LION_LINE_SECONDS[language];
      let quiet = lines.intro * 1000;
      for (const [k, roar] of timing.roars.entries()) {
        // The call begins as soon as the voice is free, at the latest as the mouths of the round before close.
        const said = Math.max(timing.calls[k], quiet) + lines.calls[k] * 1000;
        const knocks = (roar - COUNT_BEATS) * BEAT_MS;
        // The call has ended when the knocks begin, and they begin on the first beat after it.
        expect(said).toBeLessThanOrEqual(knocks);
        expect(knocks - said).toBeLessThan(BEAT_MS);
        if (k > 0) expect(timing.calls[k]).toBeCloseTo((timing.roars[k - 1] + ROUNDS[k - 1].open) * BEAT_MS, 3);
        quiet = said;
      }
      // The scene ends a beat after the last mouths have closed.
      const last = ROUNDS.length - 1;
      expect(timing.beats).toBe(timing.roars[last] + ROUNDS[last].open + 1);
      expect(timing.ms).toBeCloseTo(timing.beats * BEAT_MS, 3);
    });
});

test("three knocks count in to each roar, a beat apart, higher and louder, the roar on the beat after them", () => {
  const timing = lionTiming("de");
  const calls: number[] = [];
  const cues = lionCues(timing, (k) => calls.push(k));
  // Each round's call, knocks and roar, and after the last roar the meter's burst.
  expect(cues).toHaveLength(ROUNDS.length * (COUNT_BEATS + 2) + 1);
  const boom = cues[cues.length - 1];
  expect((boom.at + 120) / BEAT_MS).toBeCloseTo(timing.roars[ROUNDS.length - 1] + BOOM_AFTER_ROAR, 6);
  expect(boom.play.toString()).toContain("playMeterBoom");
  expect([...cues.map((c) => c.at)]).toEqual([...cues.map((c) => c.at)].sort((a, b) => a - b));
  for (const [k, roar] of timing.roars.entries()) {
    const round = cues.slice(k * (COUNT_BEATS + 2), (k + 1) * (COUNT_BEATS + 2));
    expect(round[0].at).toBe(timing.calls[k]);
    // Knocks and roar are cued a moment early and wait the rest themselves, so they fall exactly on their beats.
    const beats = round.slice(1).map((c) => (c.at + 120) / BEAT_MS);
    for (const [i, beat] of beats.entries()) expect(beat).toBeCloseTo(roar - COUNT_BEATS + i, 6);
    for (const knock of round.slice(1, -1)) expect(knock.play.toString()).toContain("playCountIn");
  }
  cues[0].play(0);
  expect(calls).toEqual([0]);
  // One sound for counting in, its own in music.ts.
  expect(lion).toContain("playCountIn(i, (AHEAD_MS - late) / 1000)");
});

test("no words on the picture, and the step is a scene of its own in the camera's round", () => {
  expect(lion).not.toMatch(/<text\b/);
  // One part of the prelude, its scene the lion's.
  expect(play).toMatch(/before === "lion"\s*\?\s*"lion"/);
  expect(play).toContain("<Lion ");
  // Its pause follows the game's.
  expect(css).toContain(".teeth-play.paused .lion-scene *");
});

test("the bar's phase names are classes of its tiles, so no rule styles one of them alone", () => {
  // The scene's root was `.lion` (position: absolute, inset: 0) and laid the bar's lion tile over the sweets' (November 2026).
  for (const phase of ["eat", "fetch", "lion", "spit", "tidy"])
    expect({ phase, bare: new RegExp(`(^|[\\s,>+~(])\\.${phase}(?![\\w-])`, "m").test(css) }).toEqual({ phase, bare: false });
});
