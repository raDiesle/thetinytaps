import { type ArmPose, lerpArm, type Pose } from "../guide";
import {
  ARC,
  arcAngle,
  arcDraw,
  arcLean,
  arcRadius,
  brushArm,
  BRUSH_PERIOD,
  castSwing,
  castWindup,
  CATCH_CLOSED,
  CATCH_OPEN,
  CATCH_PERIOD,
  CHEER_PERIOD,
  clamp01,
  clips,
  CRANK_PERIOD,
  crouch,
  DRUM_HIT,
  DRUM_PERIOD,
  FLAP_PERIOD,
  HAND_PADDLE_DIP,
  HAND_PADDLE_PERIOD,
  hold,
  TAP_PERIOD,
  tapReach,
  jump,
  KEY_PICKUP,
  keyTurn,
  linger,
  phase,
  PULL_DOWN_AT,
  PULL_DOWN_PERIOD,
  pullReach,
  PUMP_DOWN_AT,
  PUMP_PERIOD,
  PUSH_PERIOD,
  smooth,
  sprayAim,
  steps,
  swing,
  TAU,
  TOGETHER,
  TOSS_PERIOD,
} from "./motion";

// Clips about the arms: only the arms glow while they move (the crank, the paddles, waving).
// Where a clip is decides which part of Tapsi glows (`clipFocus` in index.ts).

export const ARM_CLIPS = clips({
  wave: (t, p) => {
    // The whole forearm swings from side to side, big and not too fast.
    const s = linger(Math.sin(t * 6.5));
    p.armR.spread = 2.4 + s * 0.45;
    p.armR.raise = 0.3;
    p.armR.elbow = 0.55 + s * 0.3;
    p.headTilt = 0.12;
    p.lean = -0.05;
    p.lift = Math.abs(Math.sin(t * 4.5)) * 0.015;
  },

  push_forward: (t, p) => {
    const k = hold(phase(t, 2.6), 0.05, 0.4, 0.65, 0.95);
    for (const a of [p.armL, p.armR]) {
      a.raise = 1.1 + k * 0.45;
      a.spread = 0.05;
      a.elbow = 2.0 - k * 1.9;
    }
    p.bend = 0.1 + k * 0.25;
    p.legR.lift = -0.35 * k;
    p.legL.lift = 0.15 * k;
    p.legL.knee = 0.3 * k;
    p.headPitch = 0.1;
  },

  push_up: (t, p) => {
    const k = hold(phase(t, PUSH_PERIOD), 0.05, 0.4, 0.65, 0.95);
    for (const a of [p.armL, p.armR]) {
      a.raise = 1.2 + k * 1.3;
      a.spread = 0.15;
      a.elbow = 2.0 - k * 1.9;
      // Palms up against what is pushed.
      a.palm = 1;
    }
    p.toes = k * 0.6;
    p.headPitch = -0.35 * k;
  },

  pull_rope: (t, p) => {
    // Hand over hand: one paw reaches out along the rope while the other pulls it in to the body.
    const r = pullReach(t);
    const s = r * 2 - 1;
    const reach = (a: Pose["armL"], k: number) => {
      a.raise = 0.6 + k * 1.1;
      a.spread = -0.15;
      a.elbow = 1.75 - k * 1.6;
    };
    reach(p.armL, r);
    reach(p.armR, 1 - r);
    p.bend = -0.08 + Math.abs(s) * 0.05;
    p.twist = s * 0.18;
    p.legL.lift = 0.35;
    p.legL.knee = 0.25;
    p.legR.lift = -0.2;
  },

  scoop_toss: (t, p) => {
    // From standing, bent over deep with both paws down into the chest in front; then straight up, high
    // on the toes, the arms flung up over the head, so the coins fly – and slowly down again.
    const k = phase(t, TOSS_PERIOD);
    const down = hold(k, 0.02, 0.3, 0.42, 0.55);
    const up = hold(k, 0.45, 0.6, 0.7, 0.95);
    p.bend = down * 0.6;
    crouch(p, down * 0.15);
    p.toes = up * 0.6;
    for (const a of [p.armL, p.armR]) {
      a.raise = 0.25 + down * 0.6 + up * 2.6;
      a.spread = 0.15 + up * 0.45;
      a.elbow = 0.3 + down * 0.3 - up * 0.2;
      // The paws scoop palm up and keep it so as they fling the coins.
      a.palm = Math.max(down, up);
    }
    p.headPitch = down * 0.4 - up * 0.35;
  },

  pull_down: (t, p) => {
    // Up high first, stretched as far as the paws go, on the toes, looking up at the handle (user feedback,
    // November 2026: the child should stretch), then pulled down into the knees.
    const k = hold(phase(t, PULL_DOWN_PERIOD), 0.0, PULL_DOWN_AT, 0.55, 0.9);
    for (const a of [p.armL, p.armR]) {
      a.raise = 3.08 - k * 2.48;
      a.spread = 0.12 + k * 0.08;
      a.elbow = 0.02 + k * 1.98;
    }
    crouch(p, k * 0.25);
    p.toes = (1 - k) * 0.9;
    p.headPitch = -0.45 + k * 0.5;
  },

  robot: (t, p) => {
    // Stiff poses, one after the other, each held for a beat.
    const n = Math.floor(t / 0.6) % 6;
    p.armL.elbow = p.armR.elbow = Math.PI / 2;
    p.armL.raise = n === 1 || n === 4 ? Math.PI / 2 : 0.1;
    p.armR.raise = n === 2 || n === 4 ? Math.PI / 2 : 0.1;
    p.armL.spread = n === 3 ? Math.PI / 2 : 0.25;
    p.armR.spread = n === 5 ? Math.PI / 2 : 0.25;
    p.headYaw = n === 3 ? 0.4 : n === 5 ? -0.4 : 0;
    p.twist = n === 1 ? 0.2 : n === 2 ? -0.2 : 0;
  },

  snake: (t, p) => {
    const s = Math.sin(t * 2.6);
    for (const a of [p.armL, p.armR]) {
      a.raise = 1.45 + Math.sin(t * 5.2) * 0.12;
      a.elbow = 0.25;
    }
    p.armL.spread = TOGETHER + s * 0.35;
    p.armR.spread = TOGETHER - s * 0.35;
    p.twist = s * 0.15;
    p.lean = -s * 0.06;
  },

  flutter: (t, p) => {
    for (const a of [p.armL, p.armR]) {
      a.raise = 0.3;
      a.spread = 0.75 + Math.sin(t * 28) * 0.18;
      a.elbow = 2.3;
    }
    steps(p, t, 1.4, 0.25);
    p.toes = 0.4;
    p.headYaw = Math.sin(t * 0.9) * 0.3;
  },

  cheer: (t, p) => {
    // Jumping for joy with both arms up: into the knees, off the toes, land softly.
    jump(p, phase(t, CHEER_PERIOD), 0.14, 0.35, 0.72);
    for (const a of [p.armL, p.armR]) {
      a.raise = 0.4;
      a.spread = 2.6 + Math.sin(t * 7) * 0.2;
      a.elbow = 0.2;
    }
    p.headPitch = -0.2;
  },

  arms_wide: (t, p) => {
    const s = Math.sin(t * 0.8);
    for (const a of [p.armL, p.armR]) {
      a.raise = 0.15;
      a.spread = Math.PI / 2;
      a.elbow = 0.05;
    }
    p.lean = s * 0.3;
    p.bend = 0.15;
    p.headTilt = s * 0.15;
  },

  flap: (t, p) => {
    const k = swing(t, FLAP_PERIOD);
    for (const a of [p.armL, p.armR]) {
      a.raise = 0.1;
      a.spread = 0.6 + k * 1.6;
      a.elbow = 0.25 - k * 0.15;
    }
    p.toes = k * 0.4;
    p.headPitch = -0.1;
  },

  paddle: (t, p) => {
    // A double paddle in both hands: the first half of the loop the right blade
    // pulls through the water from front to back, the second half the left one.
    const k = phase(t, 2.8) * TAU;
    const s = linger(Math.sin(k));
    p.twist = Math.cos(k) * 0.55;
    p.lean = -s * 0.26;
    p.bend = 0.15;
    p.armL.raise = 1.15 + s * 0.65;
    p.armR.raise = 1.15 - s * 0.65;
    p.armL.spread = p.armR.spread = 0.25;
    p.armL.elbow = 0.9 - s * 0.45;
    p.armR.elbow = 0.9 + s * 0.45;
    p.headYaw = -s * 0.2;
  },

  hand_paddle: (t, p) => {
    // Sitting, paddling with the paws: the right paw reaches out in front, then sweeps straight down along one line
    // into the water beside the body, stays a moment and comes back to rest; then the left. One arm at a time and
    // the same line up and down, so a toddler sitting on the floor can copy it (rowing with a double paddle was too
    // hard to follow, user feedback, December 2026). The body leans a little to the stroking side, so the paw
    // reaches the water beside the shell.
    const half = HAND_PADDLE_PERIOD / 2;
    const right = phase(t, HAND_PADDLE_PERIOD) < 0.5;
    const u = phase(t, half);
    const part = (from: number, to: number) => smooth(clamp01((u - from) / (to - from)));
    const dip = HAND_PADDLE_DIP / half;
    const reach = part(0.04, 0.38);
    const sweep = part(0.44, dip);
    const back = part(dip + 0.16, 0.98);
    const REST: ArmPose = { raise: 0.15, spread: 0.3, elbow: 0.55, twist: 0 };
    const FRONT: ArmPose = { raise: 1.6, spread: 0.3, elbow: 0.1, twist: 0 };
    const WATER: ArmPose = { raise: -0.3, spread: 1.3, elbow: 0.05, twist: 0 };
    const stroke = sweep > 0 ? (back > 0 ? lerpArm(WATER, REST, back) : lerpArm(FRONT, WATER, sweep)) : lerpArm(REST, FRONT, reach);
    // Over to the stroking side as the paw goes down, and back up straight; the resting arm keeps hanging down
    // beside the body meanwhile instead of turning up and out with the leaning shoulders.
    const over = sweep * (1 - back);
    const resting = { ...REST, spread: REST.spread - 0.6 * over };
    p.armL = { ...p.armL, ...(right ? resting : stroke) };
    p.armR = { ...p.armR, ...(right ? stroke : resting) };
    p.lean = (right ? -1 : 1) * over * 0.7;
    p.headYaw = (right ? -1 : 1) * (0.25 * reach * (1 - back));
    p.headPitch = 0.15 + over * 0.2;
  },

  row: (t, p) => {
    const k = hold(phase(t, 2.4), 0.05, 0.45, 0.55, 0.95);
    for (const a of [p.armL, p.armR]) {
      a.raise = 1.55 - k * 1.1;
      a.spread = 0.05;
      a.elbow = 0.1 + k * 1.9;
    }
    p.bend = 0.35 - k * 0.5;
  },

  swim: (t, p) => {
    const k = phase(t, 2.4);
    const open = hold(k, 0.1, 0.45, 0.45, 0.7);
    const reach = 1 - hold(k, 0.4, 0.65, 0.8, 1);
    for (const a of [p.armL, p.armR]) {
      a.raise = 1.0 + reach * 0.5;
      a.spread = TOGETHER + 0.1 + open * 1.2;
      a.elbow = 0.15 + (1 - reach) * 1.8;
    }
    p.bend = 0.15;
    p.headPitch = -0.1;
  },

  steer: (t, p) => {
    const s = Math.sin(t * 1.2);
    p.armL.raise = 1.25 + s * 0.3;
    p.armR.raise = 1.25 - s * 0.3;
    p.armL.spread = p.armR.spread = -0.05;
    p.armL.elbow = p.armR.elbow = 0.9;
    p.lean = s * 0.15;
    p.headTilt = s * 0.1;
  },

  reach_up: (t, p) => {
    // Stretching the whole body, one side after the other: up on the toes, the paw as high as it
    // goes, the side long, the other arm and leg reaching away, the head looking up.
    const s = linger(Math.sin(phase(t, 2.6) * TAU));
    const l = Math.max(0, s);
    const r = Math.max(0, -s);
    const reach = (a: Pose["armL"], up: number, other: number) => {
      a.raise = 0.3 + up * 2.75 - other * 0.5;
      a.spread = 0.25 + up * 0.1 + other * 0.45;
      a.elbow = 0.5 - up * 0.48;
    };
    reach(p.armL, l, r);
    reach(p.armR, r, l);
    // High up on the toes, the side long: the apples hang just within reach.
    p.toes = Math.abs(s) * 1.5;
    p.lift = Math.abs(s) * 0.02;
    p.shift = s * 0.04;
    p.lean = -s * 0.22;
    p.bend = -0.12 * Math.abs(s);
    p.legL.spread = 0.04 + r * 0.32;
    p.legR.spread = 0.04 + l * 0.32;
    p.legL.lift = -r * 0.2;
    p.legR.lift = -l * 0.2;
    p.headPitch = -0.45 * Math.abs(s);
    p.headTilt = s * 0.12;
  },

  tap_forward: (t, p) => {
    // Both paws wait half up in front of the body; in turn each reaches forwards and out to its own side, to the
    // balloon floating in there, and comes back – flowing, never jumping from one paw to the other (user
    // feedback, November 2026: the arms jerked up, and reaching straight ahead they hid the balloons).
    const l = tapReach(t);
    const r = tapReach(t - TAP_PERIOD);
    for (const [arm, k] of [
      [p.armL, l],
      [p.armR, r],
    ] as const) {
      arm.raise = 0.75 + k * 0.85;
      arm.spread = 0.25 + k * 0.5;
      arm.elbow = 1.3 - k * 1.2;
      // The paw opens towards the balloon it taps.
      arm.palm = k;
    }
    // The body and the eyes go a little with the reaching paw (to the fox's left is positive).
    p.lean = (l - r) * 0.06;
    p.headYaw = (l - r) * 0.25;
    p.bend = Math.max(l, r) * 0.08;
  },

  point: (t, p) => {
    p.armL.raise = 1.7 + Math.sin(t * 0.9) * 0.6;
    p.armL.spread = 0.5 + Math.sin(t * 0.6) * 0.6;
    p.armL.elbow = 0.05;
    p.headYaw = Math.sin(t * 0.6) * 0.4;
    p.headPitch = -Math.sin(t * 0.9) * 0.3;
    p.lean = Math.sin(t * 0.6) * 0.1;
  },

  wipe: (t, p) => {
    const s = Math.sin(t * 2.4);
    p.armL.raise = 1.35;
    p.armL.spread = 0.4 + s * 0.85;
    p.armL.elbow = 0.25;
    p.twist = s * 0.25;
    p.lean = s * 0.06;
  },

  clap: (t, p) => {
    const k = swing(t, 1.3);
    for (const a of [p.armL, p.armR]) {
      a.raise = 1.3;
      a.spread = TOGETHER + 0.05 + k * 1.0;
      a.elbow = 0.5;
      // Palm to palm.
      a.palm = 0.5;
    }
    p.lift = (1 - k) * 0.01;
  },

  throw_overhand: (t, p) => {
    const k = phase(t, 2.6);
    const wind = hold(k, 0.05, 0.4, 0.45, 0.55);
    const thrown = hold(k, 0.45, 0.55, 0.75, 0.95);
    p.armR.raise = 0.2 + wind * 2.6 + thrown * 1.2 - wind * thrown * 2.6;
    p.armR.spread = 0.3;
    p.armR.elbow = 0.3 + wind * 1.8 - thrown * 1.8;
    p.twist = -wind * 0.35 + thrown * 0.25;
    p.bend = thrown * 0.2 - wind * 0.1;
    p.armL.raise = 0.6 + wind * 0.5;
  },

  throw_underhand: (t, p) => {
    const k = phase(t, 2.6);
    const back = hold(k, 0.05, 0.35, 0.4, 0.5);
    const up = hold(k, 0.4, 0.55, 0.75, 0.95);
    p.armR.raise = -0.6 * back + up * 1.9;
    p.armR.spread = 0.15;
    p.armR.elbow = 0.15;
    p.armR.palm = 1;
    crouch(p, back * 0.25);
    p.bend += back * 0.15;
    p.toes = up * 0.4;
  },

  cast: (t, p) => {
    // Both paws on the rod, the left one above: swung back, both go over to the right side – the left arm first
    // across in front of the chest, low under the chin, then up until the paw is behind the right shoulder, past the
    // head, never through it; the right paw holds the rod's end in front of the right shoulder, its elbow out. The
    // body turns with it, then the rod snaps out ahead and the paws follow the float down. The angles are those the
    // story's grip on the rod brings the arms to (`holdRod`), so the child figure moves as the fox does.
    const { back, out, follow } = castSwing(t);
    const { across, up } = castWindup(back);
    // Swung back the weights follow the paw's path; snapped out they go straight over from back to ahead.
    const [side, high] = out > 0 ? [back, back] : [across, up];
    const mix = (r: number, b: number, o: number, by: number) => r * (1 - by - out) + b * by + o * out;
    p.armL.raise = mix(0.5, 2.1, 1.45, high) - 0.15 * follow;
    p.armL.spread = mix(-0.15, -0.95, -0.45, side);
    p.armL.twist = mix(-0.8, -1.0, -0.35, side);
    p.armL.elbow = mix(1.1, 0.85, 0.7, high) + 0.2 * follow;
    p.armR.raise = mix(0.75, 1.07, 1.2, high) - 0.45 * follow;
    p.armR.spread = mix(0.15, 0.98, 0.3, side);
    p.armR.twist = mix(-1.7, -0.47, -0.9, side);
    p.armR.elbow = mix(0.9, 2.4, 1.75, high) - 0.25 * follow;
    p.twist = -back * 0.8 + out * 0.12;
    p.lean = -back * 0.1;
    p.bend = -back * 0.12 + out * 0.18 + follow * 0.15;
    p.headYaw = back * 0.35;
    p.headPitch = follow * 0.15;
  },

  scatter: (t, p) => {
    const k = phase(t, 2);
    const out = hold(k, 0.15, 0.45, 0.55, 0.85);
    p.armR.raise = 0.3 + out * 0.8;
    p.armR.spread = 0.1 + out * 1.1;
    p.armR.elbow = 1.7 - out * 1.6;
    p.armR.palm = 1;
    p.armL.raise = 0.4;
    p.armL.elbow = 1.6;
    p.twist = -0.15 + out * 0.3;
  },

  catch: (t, p) => {
    const k = hold(phase(t, CATCH_PERIOD), 0.45, CATCH_CLOSED, CATCH_OPEN, 1);
    for (const a of [p.armL, p.armR]) {
      a.raise = 1.1;
      a.spread = 1.15 - k * 1.55;
      a.elbow = 0.3 + k * 1.5;
      // Open paws to catch with.
      a.palm = 1;
    }
    p.bend = k * 0.1 - (1 - k) * 0.05;
    p.lift = 0;
    p.headPitch = -0.1 * (1 - k);
  },

  spray: (t, p) => {
    // Both paws hold the hose's nozzle together in front of the chest; the body turns it over to the left, holds,
    // and over to the right, the head looking where the water goes. Knees a little soft, feet stay put.
    const aim = sprayAim(t);
    for (const a of [p.armL, p.armR]) {
      a.raise = 1.3;
      a.elbow = 0.6;
    }
    p.armL.spread = p.armR.spread = TOGETHER + 0.14;
    crouch(p, 0.1);
    p.twist = aim * 0.42;
    p.headYaw = aim * 0.3;
    p.headPitch = -0.12;
    p.lean = -aim * 0.03;
  },

  stretch_up: (t, p) => {
    const k = hold(phase(t, 4.5), 0.05, 0.35, 0.65, 0.9);
    for (const a of [p.armL, p.armR]) {
      a.raise = 0.1 + k * 2.75;
      a.spread = 0.25 + k * 0.1;
      a.elbow = 0.3 - k * 0.3;
    }
    p.toes = k * 0.9;
    p.headPitch = -0.35 * k;
  },

  bloom: (t, p) => {
    const k = hold(phase(t, 4), 0.1, 0.4, 0.72, 0.95);
    for (const a of [p.armL, p.armR]) {
      a.raise = 1.3 - k * 0.7;
      a.spread = TOGETHER + 0.05 + k * 2.45;
      a.elbow = 0.6 - k * 0.55;
    }
    p.toes = k * 0.5;
    p.headPitch = -0.2 * k;
  },

  arc: (t, p) => {
    // Bent forwards, the arm dips its long brush into the paint bucket in front of the feet; then it goes out to
    // the band's end, the brush's tip goes round the band up over the head, stays a moment and the arm drops
    // back; the left arm first, then the right one. The body leans out with the arm and over to the other side
    // at the top.
    const { left, band, dip, reach, along, down } = arcDraw(t);
    const side = left ? 1 : -1;
    const angle = arcAngle(along);
    const r = arcRadius(band);
    const lean = arcLean(side, angle);
    const dipping: ArmPose = { raise: dip * 0.5, spread: 0.3 - dip * 0.5, elbow: 0.1 - dip * 0.1, twist: 0 };
    const stroke = brushArm(side, side * r * Math.cos(angle), ARC.y + r * Math.sin(angle), ARC.z, lean);
    const draw = reach * (1 - down);
    if (left) p.armL = lerpArm(dipping, stroke, draw);
    else p.armR = lerpArm(dipping, stroke, draw);
    p.bend = dip * 0.8;
    p.lean = lean * draw;
    p.headTilt = -side * along * draw * 0.15;
    p.headPitch = -along * draw * 0.35 + dip * 0.25;
  },

  kite: (t, p) => {
    const tug = hold(phase(t, 1.4), 0.1, 0.25, 0.3, 0.6);
    for (const a of [p.armL, p.armR]) {
      a.raise = 2.2 - tug * 0.35;
      a.spread = 0.0;
      a.elbow = 0.4 + tug * 0.5;
    }
    p.lean = Math.sin(t * 0.8) * 0.12;
    p.headPitch = -0.45;
    p.bend = -0.08;
  },

  trunk_swing: (t, p) => {
    const s = Math.sin(t * 1.7);
    p.bend = 0.45;
    for (const a of [p.armL, p.armR]) {
      a.raise = 0.45 + s * 0.45;
      a.elbow = 0;
    }
    p.armL.spread = TOGETHER + 0.15 + s * 0.12;
    p.armR.spread = TOGETHER + 0.15 - s * 0.12;
    p.twist = s * 0.15;
    p.headPitch = -0.2;
    p.lean = s * 0.05;
  },

  snap: (t, p) => {
    const open = 1 - hold(phase(t, 1.5), 0.35, 0.45, 0.6, 0.9);
    p.armL.raise = 1.55 + open * 0.5;
    p.armR.raise = 1.55 - open * 0.35;
    p.armL.spread = p.armR.spread = TOGETHER + 0.15;
    p.armL.elbow = p.armR.elbow = 0;
    p.bend = 0.15;
  },

  scratch: (t, p) => {
    const s = Math.sin(t * 12) * 0.12;
    p.armR.raise = 2.0;
    p.armR.spread = 0.9;
    p.armR.elbow = 2.3 + s;
    p.armL.raise = 0.2;
    p.armL.spread = 0.55 + s;
    p.armL.elbow = 1.9;
    p.headTilt = -0.2;
    crouch(p, 0.2 + Math.abs(Math.sin(t * 4)) * 0.1);
  },

  hammer: (t, p) => {
    const hit = hold(phase(t, 0.9), 0.0, 0.4, 0.45, 0.6);
    p.armR.raise = 1.8 - hit * 1.0;
    p.armR.spread = 0.1;
    p.armR.elbow = 1.9 - hit * 1.3;
    p.armL.raise = 0.9;
    p.armL.spread = 0;
    p.armL.elbow = 1.0;
    p.bend = 0.25;
    p.headPitch = 0.25;
  },

  dig: (t, p) => {
    const k = phase(t, 2.6);
    const scoop = hold(k, 0.05, 0.3, 0.4, 0.5);
    const toss = hold(k, 0.45, 0.65, 0.75, 0.95);
    crouch(p, scoop * 0.35);
    p.bend += scoop * 0.3;
    for (const a of [p.armL, p.armR]) {
      a.raise = 0.6 + toss * 1.4 - scoop * 0.2;
      a.spread = -0.1;
      a.elbow = 0.5 + toss * 0.5;
    }
    p.twist = toss * 0.4;
  },

  pour: (t, p) => {
    const tilt = hold(phase(t, 3.4), 0.15, 0.4, 0.75, 0.95);
    p.armR.raise = 0.9 + tilt * 0.35;
    p.armR.elbow = 1.3 - tilt * 0.6;
    p.armR.spread = 0.15;
    p.armL.raise = 0.9;
    p.armL.elbow = 1.4;
    p.armL.spread = 0;
    p.bend = tilt * 0.2;
    p.lean = -tilt * 0.08;
    p.headPitch = 0.25;
  },

  stir: (t, p) => {
    const a = t * 2.8;
    for (const arm of [p.armL, p.armR]) {
      arm.raise = 1.0 + Math.sin(a) * 0.2;
      arm.elbow = 1.1;
    }
    p.armL.spread = TOGETHER + 0.4 + Math.cos(a) * 0.25;
    p.armR.spread = TOGETHER + 0.4 - Math.cos(a) * 0.25;
    p.twist = Math.cos(a) * 0.15;
    p.bend = 0.2;
    p.headPitch = 0.3;
  },

  pump: (t, p) => {
    // Both paws on a pump's handle in front of the chest: pushed down slowly and far into the knees, held a moment
    // at the bottom (the water gushes), and pulled up again to the chin, on the toes.
    const down = hold(phase(t, PUMP_PERIOD), 0.08, PUMP_DOWN_AT, 0.55, 0.95);
    for (const a of [p.armL, p.armR]) {
      a.raise = 1.9 - down * 1.15;
      a.spread = TOGETHER + 0.25;
      a.elbow = 1.25 - down * 0.95;
    }
    crouch(p, down * 0.32);
    p.toes = (1 - down) * 0.4;
    p.headPitch = 0.1 + down * 0.15;
  },

  drum: (t, p) => {
    // Left, then right: the paw goes up high, waits a moment and comes down hard on a drum in front
    // beside the body, bounces up off it and goes up again.
    const k = phase(t, DRUM_PERIOD);
    const beat = (a: Pose["armL"], hit: number) => {
      // 0 right at the beat, up after it; down fast just before the next one.
      const u = (k - hit + 1) % 1;
      const up = u < 0.45 ? smooth(u / 0.45) : u < 0.8 ? 1 : 1 - ((u - 0.8) / 0.2) ** 2;
      a.raise = 0.85 + up * 1.15;
      // Out to the side, so the paw on the drum shows beside the body from behind.
      a.spread = 0.62 - up * 0.1;
      a.elbow = 0.7 + up * 0.75;
      return up;
    };
    const left = beat(p.armL, DRUM_HIT / DRUM_PERIOD);
    const right = beat(p.armR, DRUM_HIT / DRUM_PERIOD + 0.5);
    // Leaning into the beat a little.
    p.lean = (right - left) * 0.06;
    p.bend = 0.12;
    p.headPitch = 0.15;
  },

  wand: (t, p) => {
    const k = phase(t, 3.2);
    if (k < 0.65) {
      const a = (k / 0.65) * TAU;
      p.armR.raise = 1.7 + Math.sin(a) * 0.45;
      p.armR.spread = 0.5 + Math.cos(a) * 0.45;
      p.armR.elbow = 0.25;
    } else {
      const tap = hold(k, 0.7, 0.8, 0.85, 1);
      p.armR.raise = 1.5 + (1 - tap) * 0.4;
      p.armR.spread = 0.2;
      p.armR.elbow = (1 - tap) * 0.8;
      p.toes = tap * 0.4;
    }
  },

  ring_bell: (t, p) => {
    p.armR.raise = 1.9;
    p.armR.spread = 0.4 + Math.sin(t * 13) * 0.15;
    p.armR.elbow = 0.9;
    p.headTilt = Math.sin(t * 6.5) * 0.12;
    p.lift = Math.abs(Math.sin(t * 6.5)) * 0.01;
  },

  crank: (t, p) => {
    // Both hands on the long handle of a big crank beside the body on the left, turning big circles in front:
    // from the left up, over to the right, down and back. The whole body goes along: the chest follows the
    // handle from side to side, the knees bend at the bottom and the toes lift at the top. The elbows stay out to
    // their own side, so the arm reaching across in front of the chest bends round it, never into it; the angles
    // are those the story's grip on the handle brings the arms to (`holdCrank`), so the child figure moves alike.
    const a = phase(t, CRANK_PERIOD) * TAU;
    const side = Math.cos(a);
    const up = Math.sin(a);
    p.armL.raise = 1.11 + up * 0.43;
    p.armL.spread = 0.46 + side * 0.33;
    p.armL.twist = -1.23 + side * 0.15 + up * 0.34;
    p.armL.elbow = 1.54 + up * 0.14;
    p.armR.raise = 1.05 + side * 0.12 + up * 0.41;
    p.armR.spread = 0.58 - side * 0.39;
    p.armR.twist = -1.19 - side * 0.2 + up * 0.4;
    p.armR.elbow = 1.64 - side * 0.15 + up * 0.16;
    p.turn = 0.1;
    p.twist = side * 0.3;
    p.shift = side * 0.06;
    p.lean = side * 0.12;
    p.bend = 0.12 - up * 0.1;
    crouch(p, Math.max(0, -up) * 0.3);
    p.toes = Math.max(0, up) * 0.5;
  },

  turn_key: (t, p) => {
    if (t < KEY_PICKUP) {
      // Bend down, pick the key up from the ground with the right paw, come back up.
      const down = hold(t / KEY_PICKUP, 0.05, 0.35, 0.5, 0.9);
      const rise = smooth(clamp01((t / KEY_PICKUP - 0.5) / 0.4));
      crouch(p, down * 0.6);
      p.bend += down * 0.35 + rise * 0.12;
      p.headPitch = down * 0.4;
      p.armR.raise = 0.3 + down * 0.6 + (1 - down) * rise * 0.95;
      p.armR.spread = 0.1 - rise * 0.22;
      p.armR.elbow = 0.2 + (1 - down) * rise * 0.35;
      p.armL.raise = 0.05 + rise * 0.55;
      p.armL.spread = 0.18 + rise * 0.12;
      p.armL.elbow = 0.25 + rise * 0.95;
      return;
    }
    // The key in the lock in front: the paw turns it a quarter round and back, the elbow out to the right and down
    // (the angles the story's grip on the ring brings the arm to, `holdKey`); the forearm turns the paw with the key.
    const k = keyTurn(t);
    p.armR.raise = 0.55 + k * 0.09;
    p.armR.spread = 0.35 - k * 0.21;
    p.armR.twist = -0.89 - k * 0.08;
    p.armR.elbow = 1.39 - k * 0.18;
    p.armR.palm = k;
    p.armL.raise = 0.6;
    p.armL.spread = 0.3;
    p.armL.elbow = 1.2;
    p.twist = -k * 0.16;
    p.lean = -k * 0.07;
    p.headTilt = -k * 0.2;
    p.bend = 0.12;
  },

  brush_away: (t, p) => {
    // The left paw reaches high across in front and sweeps out wide to the side, then the right:
    // like wiping a cobweb away.
    const sweep = (a: Pose["armL"], q: number) => {
      const reach = smooth(clamp01(q / 0.35));
      const out = smooth(clamp01((q - 0.35) / 0.3));
      const back = smooth(clamp01((q - 0.68) / 0.32));
      const up = reach * (1 - back);
      a.raise = 0.3 + up * 1.45 - out * up * 0.3;
      a.spread = 0.2 - reach * 0.5 + out * 2.0 - back * 1.5;
      a.elbow = 0.3 + reach * 0.9 - out * 1.05 + back * 0.15;
      return out * (1 - back);
    };
    const q = phase(t, BRUSH_PERIOD) * 2;
    const left = q < 1;
    const k = left ? q : q - 1;
    const busy = left ? p.armL : p.armR;
    const other = left ? p.armR : p.armL;
    const swept = sweep(busy, k);
    other.raise = 0.25;
    other.spread = 0.25;
    other.elbow = 0.6;
    // The chest turns with the sweep, the head follows the paw.
    const dir = left ? 1 : -1;
    const turn = Math.sin(clamp01((k - 0.2) / 0.7) * Math.PI);
    p.twist = dir * (swept - 0.4) * 0.45 * turn;
    p.lean = dir * swept * 0.06;
    p.headYaw = dir * (swept - 0.3) * 0.45 * turn;
    p.headPitch = -0.15;
  },

  press_button: (t, p) => {
    const press = hold(phase(t, 2.6), 0.3, 0.45, 0.6, 0.85);
    p.armL.raise = 1.15 + press * 0.4;
    p.armL.spread = 0.05;
    p.armL.elbow = 1.6 - press * 1.55;
    p.bend = press * 0.25;
    p.legR.lift = -press * 0.2;
  },
});
