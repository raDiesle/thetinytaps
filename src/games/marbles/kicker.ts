// The kicking boot over row 2 (K-27): drawn back against the wall, it kicks everything that rolls under it on towards the
// third spot, by itself. Its swing follows the thing's way, not the clock, so the toe meets it whatever its speed; what
// comes after the kick follows the clock. Here are its numbers and angles, for `TrackLevel` and the tests.

import { BALL_R, type Pt } from "./path";
import { KICK_AT, ROW2, rowY } from "./track";

/** The boot hanging straight down from its pivot (0, 0), toe to the left: where its toe, its heel and its sole are. */
export const BOOT = { toe: { x: -46, y: 102 }, heel: 18, sole: 118 };

/** Where the boot hangs on the wall: hanging down, its toe just touches a marble at `KICK_AT`. */
export const KICKER: Pt = { x: KICK_AT.x + BALL_R - BOOT.toe.x, y: rowY(ROW2, KICK_AT.x) - 108 };

/** Drawn back, the boot waits up here (degrees, 0 hanging down), clear of the highest hop of a tennis ball below it. */
export const DRAWN_BACK = -100;
/** Lower than this it is still on its way back from the last kick and lets the next thing roll on. */
const READY = -80;
/** The boot starts to swing when a thing is this far before the kick. */
export const KICK_LEAD = 78;
/** After the kick it swings on this far. */
const FOLLOW = 40;
/** How long it takes to draw back again, and how long after something too heavy for it. */
const BACK_S = 0.9;
const SORE_S = 1.2;
/** A kick into the air, for a finger: how long it swings, and how fast the thing would be that isn't there. */
const AIR_S = 0.26;
const AIR_SPEED = 500;

/** The turbo the kick gives a thing; the iron ball hardly minds it. */
export const KICK_TURBO = 0.9;
export const KICK_TURBO_IRON = 0.35;

/** What the boot is doing. */
export type Kick =
  | { kind: "rest" }
  /** Swinging at the thing `id`, from the angle it had as that one came near; `k` is how much of the swing is done. */
  | { kind: "swing"; id: number; from: number; k: number }
  /** It has kicked something that goes on at `speed` (units a second), `at` (ms); `sore` after the iron ball. */
  | { kind: "after"; at: number; speed: number; sore: boolean }
  /** Kicking into the air since `at` (ms). */
  | { kind: "air"; at: number };

const smooth = (k: number) => k * k * (3 - 2 * k);

/** The angle of a swing that began at `from`, `k` of its way (0 to 1) to the kick: slow first, fastest as it hits. */
const swinging = (from: number, k: number) => from * (1 - Math.min(1, Math.max(0, k)) ** 2.2);

/** How long it swings on behind a thing going on at `speed`: no faster than that, so the toe never runs into it. */
const followS = (speed: number) => ((Math.PI / 2) * ((FOLLOW * Math.PI) / 180) * BOOT.toe.y) / (0.85 * speed);

/** The angle `age` seconds after a kick: on behind the thing, then slowly back; a sore foot trembles on its way back. */
function after(age: number, speed: number, sore: boolean) {
  if (sore) {
    const k = Math.min(1, Math.max(0, age) / SORE_S);
    return k >= 1 ? DRAWN_BACK : DRAWN_BACK * smooth(k) - 9 * (1 - k) * Math.abs(Math.sin(age * 22));
  }
  const on = followS(speed);
  if (age < on) return FOLLOW * Math.sin((Math.PI / 2) * (Math.max(0, age) / on));
  return FOLLOW + (DRAWN_BACK - FOLLOW) * smooth(Math.min(1, (age - on) / BACK_S));
}

/** The boot's angle at `t` (ms); exactly `DRAWN_BACK` once it is at rest. */
export function bootAngle(kick: Kick, t: number): number {
  switch (kick.kind) {
    case "rest":
      return DRAWN_BACK;
    case "swing":
      return swinging(kick.from, kick.k);
    case "after":
      return after((t - kick.at) / 1000, kick.speed, kick.sore);
    case "air": {
      const age = (t - kick.at) / 1000;
      return age < AIR_S ? swinging(DRAWN_BACK, age / AIR_S) : after(age - AIR_S, AIR_SPEED, false);
    }
  }
}

/** Whether the boot is drawn back far enough to kick the next thing. */
export const ready = (angle: number) => angle <= READY;
