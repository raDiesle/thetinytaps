import { SEQUENCES } from "../../library/sequences";
import { CHEER_PERIOD, DUCK_PERIOD, LEAN_PERIOD } from "../../three/clips";
import { CURVES_LENGTH, DUCK_SPEED, PUSH_STEP, SIT_AHEAD, START_Z, smooth, TO_BALL } from "./layout";

// The steps of „Snowy Forest“ and when they happen: the step indices, travel and demo times, and the moments in each
// clip the world is timed to. Used by world.ts and build() in index.ts.

export const sequence = SEQUENCES.find((s) => s.id === "snowy_forest")!;

/** The step indices of the sequence, by name. */
export const S = {
  hello: 0,
  duck: 1,
  throw: 2,
  sit: 3,
  curves: 4,
  stand: 5,
  push: 6,
  hooray: 7,
  bye: 8,
} as const;

/** Seconds of one go of throw_overhand (its clip's own period): wound up behind the head, thrown, the paw back down. */
export const THROW_PERIOD = 2.6;
/** Where in each throw the snowball leaves the paw: the arm coming over in front of the shoulder. */
export const THROW_AT = 0.5;
/** Seconds a snowball flies to its bird house. */
export const FLY = 0.65;
/** Seconds of one go of push_forward (its clip's own period). */
export const ROLL_PERIOD = 2.6;
/** Where in each push the paws are out at the snowball, and where they come back: the ball rolls on in between. */
export const ROLL_FROM = 0.4;
export const ROLL_TO = 0.65;

/**
 * Seconds of travel before each step: Zippy gliding on to the next place while the camera comes round. Kiki flies in
 * for the hello; Zippy speeds up into the forest before the boughs, glides on under the bird houses before sitting
 * down, up to the snowball after standing up, and backs away and turns round with Tapsi before the hooray while the
 * snowman's head hops onto its belly.
 */
export const TRAVEL = [4, 4, 3, 2.5, 2, 1, 3, 3, 1.5];
/**
 * Seconds Tapsi shows each movement alone first: whole goes of its clip, so the world stays in step. Sitting down and
 * getting up are not shown first: Tapsi and the child do them together, once.
 */
export const DEMO = [2.5, DUCK_PERIOD, THROW_PERIOD, 0, LEAN_PERIOD, 0, ROLL_PERIOD, 3 * CHEER_PERIOD, 2];
/**
 * One go of each step's clip in which every target is met once (null where there is nothing to count): a bough passes
 * over the ducked head, a snowball knocks the snow off a bird house's door, a little fir on the left and one on the
 * right lose their snow, a push rolls the snowball on, Zippy bounces under a landing.
 */
export const CYCLES: ({ seconds: number; from: number } | null)[] = [
  null,
  { seconds: DUCK_PERIOD, from: 0 },
  { seconds: THROW_PERIOD, from: 0 },
  null,
  { seconds: LEAN_PERIOD, from: 0 },
  null,
  { seconds: ROLL_PERIOD, from: 0 },
  { seconds: CHEER_PERIOD, from: 0 },
  null,
];
export const LEAD = TRAVEL.map((t, i) => t + DEMO[i]);
/** Seconds of praise at the end of each step; short after sitting down and getting up, so nobody waits. */
export const PRAISE = sequence.steps.map((_, i) => (i === S.sit || i === S.stand ? 0.8 : 2.5));
/** Seconds the child moves along in a step, after Tapsi has shown it. */
export const actLength = (step: number) => sequence.steps[step].seconds - TRAVEL[step] - PRAISE[step];
/** Seconds of a step's clip that the world follows: from when Tapsi shows it until the praise. */
export const clipLength = (step: number) => DEMO[step] + actLength(step);
/** How many times a step's clip meets its target: boughs, snowballs, little firs, pushes … */
export const goes = (step: number) => Math.round((clipLength(step) - CYCLES[step]!.from) / CYCLES[step]!.seconds);

/** Seconds of the opening: at the snowman's head on its stump, then back over the forest to Tapsi. */
export const OPENING = 10;

/** Seconds into the duck clip when bough n is right over Tapsi: in the middle of every duck. */
export const passTime = (n: number) => (n + 0.5) * DUCK_PERIOD;
/** Seconds into the throw clip when snowball n leaves the paw. */
export const throwTime = (n: number) => (n + THROW_AT) * THROW_PERIOD;
/** Seconds into the throw clip when snowball n knocks the snow off its bird house's door. */
export const hitTime = (n: number) => throwTime(n) + FLY;
/** Seconds into the lean clip when the paw brushes little fir n: leaning furthest left (even n) or right. */
export const brushTime = (n: number) => (Math.floor(n / 2) + (n % 2 === 0 ? 0.25 : 0.75)) * LEAN_PERIOD;
/** Seconds into the cheer clip when the feet land on Zippy, in every jump. */
export const LANDING = 0.72;

/** Where Zippy is when the boughs begin to come: it sped up from the forest's edge. */
export const DUCK_START = START_Z - (DUCK_SPEED * TRAVEL[S.duck]) / 2;
/** Where Zippy is (z) `local` seconds into the duck step: speeding up, steady under the boughs, slowing down in the praise. */
export function duckZ(local: number) {
  const travel = TRAVEL[S.duck];
  if (local < travel) return START_Z - ((DUCK_SPEED * travel) / 2) * (local / travel) ** 2;
  const clip = local - travel;
  if (clip <= clipLength(S.duck)) return DUCK_START - DUCK_SPEED * clip;
  const p = Math.min(clip - clipLength(S.duck), PRAISE[S.duck]);
  return DUCK_START - DUCK_SPEED * (clipLength(S.duck) + p - (p * p) / (2 * PRAISE[S.duck]));
}
/** Where bough n hangs across the path: where Zippy is when Tapsi is ducked deepest under it. */
export const boughZ = (n: number) => duckZ(TRAVEL[S.duck] + passTime(n));
/** Where Zippy has slowed down after the boughs, and stays for the snowballs. */
export const THROW_Z = duckZ(Infinity);
/** Where Zippy stops past the bird houses, for Tapsi to sit down. */
export const SIT_Z = THROW_Z - SIT_AHEAD;
/** Where the slalom ends. */
export const CURVES_TO = SIT_Z - CURVES_LENGTH;

/** How fast Zippy glides through the slalom (m/s): it speeds up from the sitting place in the travel, and is at the end of the curves when the praise begins. */
export const CURVE_SPEED = (SIT_Z - CURVES_TO) / (clipLength(S.curves) + TRAVEL[S.curves] / 2);
/** Where Zippy is (z) `local` seconds into the slalom: speeding up, through the curves, slowing down in the praise. */
export function curveZ(local: number) {
  const travel = TRAVEL[S.curves];
  if (local < travel) return SIT_Z - ((CURVE_SPEED * travel) / 2) * (local / travel) ** 2;
  const clip = local - travel;
  if (clip <= clipLength(S.curves)) return SIT_Z - CURVE_SPEED * (travel / 2 + clip);
  const p = Math.min(clip - clipLength(S.curves), PRAISE[S.curves]);
  return CURVES_TO - CURVE_SPEED * (p - (p * p) / (2 * PRAISE[S.curves]));
}
/** Where Tapsi gets up again, after Zippy has slowed down. */
export const STAND_Z = curveZ(Infinity);
/** Where Zippy stops behind the snowball, the paws just at its back once they reach out. */
export const PUSH_Z = STAND_Z - TO_BALL;

/** How many pushes have rolled the snowball on `clip` s into the pushing (0 … goes): it rolls while the paws are out at it. */
export function rolled(clip: number) {
  let sum = 0;
  // Each push eased in and out: the ball starts rolling gently, and stops gently as the paws come back.
  for (let n = 0; n < goes(S.push); n++) sum += smooth((clip - (n + ROLL_FROM) * ROLL_PERIOD) / ((ROLL_TO - ROLL_FROM) * ROLL_PERIOD));
  return sum;
}
/** Where Zippy is after all the pushes: the snowman stands just ahead of it. */
export const PUSH_END = PUSH_Z - PUSH_STEP * goes(S.push);
