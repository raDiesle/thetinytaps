// The car wash ("Waschanlage", R-17), a Rube Goldberg machine round a muddy
// little car with a fox at the wheel. One tap on the pay column's big red button
// spits out a wash token: it rolls down a chute, bonks the roof of the car –
// the fox wakes up – and hops into the little bucket on the barrier's short end,
// whose weight lifts the barrier. The fox honks and drives onto the start plate
// of the tow chain, whose roller pushes the car through the tunnel at one slow,
// steady speed: through the rubber flaps, over a treadle that turns on the
// pre-soak shower, whose water runs along the gutter into the soap tank. The
// full tank's float tips a lever and opens the foam tap: colourful foam pours
// over the car until it is a foam mountain with a fox peeking out. The mountain
// pushes the hanging sensor paddle, and the big roof brush comes down, follows
// the car's shape back and forth and scrubs the mud off; lifting, it flings a
// lump of foam over the car onto the rinse arch's button, and clear water rinses
// the foam away. The car's aerial catches the blower's pull cord: the blower
// roars, dries the car, and its air runs through a duct out to the air dancer in
// front of the exit, which stands up and dances. The car rolls out into the sun,
// the dancer's arm taps its roof, and the fox honks and flashes the lights: clean
// and shiny. The blower stops, the dancer sinks onto its box, and all is still.
// Everything is worked out ahead as a function of the seconds since the tap, so
// CarWashLevel.tsx only asks where each thing is at a moment. Coordinates are
// those of the world, `WORLD_W` × 900; the screen shows 1600 of it at a time.

import {
  playBlub,
  playBoing,
  playClick,
  playClonk,
  playCoin,
  playCreak,
  playDing,
  playGlug,
  playInflate,
  playJet,
  playKnock,
  playPlop,
  playPop,
  playPuff,
  playRain,
  playRattle,
  playRumble,
  playRustle,
  playScrub,
  playSqueak,
  playTwinkle,
  playWhirr,
  playWhoosh,
} from "@/lib/sfx";
import { playEngine, playGiggle, playHonk, playSplash, playTweet } from "@/lib/realSounds";
import type { MascotEyes, MascotMouth } from "@/components/Mascot";
import { decay, VIEW_W, WOBBLE_REST, wobble } from "./level";
import { cameraOn, easeIn, easeInOut, easeOut, hop, hump, lerp, rad, seg, timeline, turn } from "./machineKit";
import type { Pt } from "./path";

export const FLOOR = 790;
export const WORLD_W = 6500;

/* ---------- The car ---------- */

/**
 * The little car, facing right, in units round its middle on the floor (`dx` along, `y` up from the floor as negative
 * numbers): a body as a rounded box, a cabin on it, two wheels. `roof` is the cabin's top.
 */
export const CAR = { half: 132, wheelR: 30, wheelDx: 84, body: -112, corner: 30, roof: -178 };
/** The cabin's corners from left to right: its foot on the body and its flat top. */
export const CABIN = { x0: -80, top0: -52, top1: 36, x1: 86, foot: -108 };
/** The aerial on the car's back: its foot and its tip with the ball, which catches the blower's pull cord. */
export const AERIAL = { foot: { x: -96, y: -110 }, tip: { x: -112, y: -200 } };

/** How high the car's top is at `dx` from its middle (negative: above the floor); 0 beside the car. */
export function carTop(dx: number) {
  const ax = Math.abs(dx);
  if (ax > CAR.half) return 0;
  const flat = CAR.half - CAR.corner;
  const body = ax <= flat ? CAR.body : CAR.body + CAR.corner - Math.sqrt(Math.max(0, CAR.corner ** 2 - (ax - flat) ** 2));
  let cabin = 0;
  if (dx >= CABIN.x0 && dx < CABIN.top0) cabin = lerp(CABIN.foot, CAR.roof, (dx - CABIN.x0) / (CABIN.top0 - CABIN.x0));
  else if (dx >= CABIN.top0 && dx <= CABIN.top1) cabin = CAR.roof;
  else if (dx > CABIN.top1 && dx <= CABIN.x1) cabin = lerp(CAR.roof, CABIN.foot, (dx - CABIN.top1) / (CABIN.x1 - CABIN.top1));
  return Math.min(body, cabin);
}

/** How thick the foam lies all over the car's top when it is covered, and the foam mountain's height and half width over the cabin. */
export const FOAM_LAYER = 16;
export const HEAP = { h: 58, half: 86 };
/** The foam mountain's height at `dx`, when it is whole. */
export const heapAt = (dx: number) => (Math.abs(dx) >= HEAP.half ? 0 : HEAP.h * Math.cos((Math.PI * dx) / (2 * HEAP.half)) ** 2);
/** The top of the car with its foam (`foam` and `heap` from 0 to 1), as `carTop`. */
export const foamTop = (dx: number, foam: number, heap: number) => (Math.abs(dx) > CAR.half ? 0 : carTop(dx) - foam * FOAM_LAYER - heap * heapAt(dx));

/* ---------- Layout ---------- */

/** The pay column with its big red button (what the child taps) and the token's slot on top. */
export const COLUMN = { x0: 270, x1: 390, top: 360 };
export const BUTTON = { x: 330, y: 560, r: 34 };
export const TOKEN_R = 20;
/** Where the token comes out of the column's top, and the chute it rolls down (its middle's way). */
export const SLOT = { x: 360, y: COLUMN.top + 4 };
export const CHUTE = { a: { x: 408, y: 396 }, b: { x: 600, y: 458 } };
/** Where the car waits at first. */
export const CAR_X0 = 860;
/** Where the token hits the car's roof. */
export const ROOF_HIT = { x: CAR_X0 - 6, y: FLOOR + CAR.roof - TOKEN_R };
/**
 * The barrier: its pivot on the post, its long arm across the way to the right and its short end on the left with a
 * little bucket hanging from it. Open, it stands nearly upright (`open`, degrees, negative: turned up).
 */
export const BARRIER = { x: 1180, y: 600, long: 330, short: 72, open: -82 };
/** Where the token sits in the bucket, below the point it hangs from. */
export const IN_BUCKET = 30;
/** The bucket's hanging point at an arm's turn of `angle` degrees. */
export const bucketHang = (angle: number) => turn({ x: BARRIER.x - BARRIER.short, y: BARRIER.y }, BARRIER, rad(angle));

/** The tow chain's slot in the floor, from before the hall to after it, and the start plate the front wheel stops on. */
export const CONVEYOR = { x0: 1400, x1: 5560 };
export const PLATE_X = 1644;
/** The car's middle with its front wheel on the plate. */
export const CAR_PLATE = PLATE_X - CAR.wheelDx;
/** How fast the tow chain pulls the car, in units a second, and how long it takes to get there. */
export const SPEED = 100;
const RAMP = 0.6;
/** The car leaves the chain when its rear wheel passes the chain's end; then it rolls on by itself and stops at `CAR_STOP`. */
export const CAR_OFF = CONVEYOR.x1 + CAR.wheelDx;
export const CAR_STOP = 5710;

/** The tunnel: its walls, its roof's underside and the top of its doorways. */
export const HALL = { x0: 1800, x1: 5400, roof: 250, door: 450 };
/** The rubber flaps hanging in each doorway: their tops, how many and how far apart, and how long they are. */
export const FLAPS = { n: 5, step: 13, len: FLOOR - 18 - HALL.door };
/** The pre-soak arch with its nozzles, and the treadle in the floor that turns it on. */
export const SOAK = { x0: 2060, x1: 2240, y: 340 };
export const TREADLE_X = 2080;
/** The glass soap tank, filled by the gutter's water; its float works the lever of the foam tap. */
export const TANK = { x0: 2470, x1: 2590, top: 470, bottom: 760 };
/** The foam arch with its three colours of foam. */
export const FOAM = { x0: 2730, x1: 2890, y: 340 };
export const FOAM_COLORS = ["#ff9fd0", "#ffe36e", "#8fd8ff"];
/** The hanging sensor paddle: its pivot under the roof and its lower end, which only the foam mountain reaches. */
export const PADDLE = { x: 3250, top: 300, bottom: 556 };
/** The roof brush: its radius, how far its bristles give, its parking spot and the ceiling rail its carriage runs on. */
export const BRUSH = { r: 86, squish: 10, park: { x: 3420, y: 390 }, rail: 268, x0: 3290, x1: 4090 };
/** How far in front of and behind the car's middle the brush goes on each pass. */
export const BRUSH_REACH = 118;
/** The lump of foam the brush flings, and the rinse arch with the button on its left post that the lump lands on. */
export const BLOB_R = 22;
export const RINSE = { x0: 4350, x1: 4510, y: 340 };
export const RINSE_BUTTON = { x: 4282, y: 500, r: 20 };
/** The rinse button sits on a bracket out from the arch's left post, so the lump falls onto it clear of the arch's bar. */
/** The blower's pull cord hanging from the roof, with its ring. */
export const CORD = { x: 4700, top: HALL.roof + 12, ring: FLOOR + AERIAL.tip.y - 4, ringR: 14 };
/** How far the aerial drags the ring before it slips off. */
const DRAG = 46;
/** The blower's hood over the way, and the duct taking its air out to the air dancer. */
export const BLOWER = { x0: 4960, x1: 5220, y: 440 };
export const DUCT_Y = 300;
/** The air dancer in front of the exit: its fan box's top, its body's pieces and its arms. */
export const DANCER = { x: 5960, base: FLOOR - 62, seg: 70, segs: 4, arm: 160, head: 34 };
/** Where the dancer's arm taps the car's roof at the end. */
export const TAP_SPOT = { x: CAR_STOP + 26, y: FLOOR + CAR.roof };

/**
 * The little bird: it sits on the barrier's arm (`onArm` from the pivot), flutters onto the car's roof as the barrier
 * lifts and rides along (`dx` from the car's middle, facing ahead), until the entrance's rubber flaps sweep it off; its
 * height and half its width, round its feet.
 */
export const BIRD = { onArm: 200, dx: 6, h: 32, half: 17 };
/** Where the swept-off bird sits for the rest of the wash: on the bar the entrance's flaps hang from. */
export const BIRD_PERCH = { x: HALL.x0 + 2 * FLAPS.step, y: HALL.door - 8 };
/** How far the fox's side window winds up before it sticks (0 down, 1 shut): the gap lets in water, foam and air. */
export const GLASS_STUCK = 0.5;

/* ---------- The dancer's pose ---------- */

/** How the deflated dancer lies over its box: each piece's bend (radians, positive to the right). */
const SLUMP = [0.55, 0.85, 0.95, 0.75];
/** The dancer's pose: the joints of its body from the box up, its shoulders' point, its arms' tips and how full it is. */
export interface DancerPose {
  joints: Pt[];
  head: Pt;
  arms: [Pt, Pt];
  /** How full of air it is, 0 to 1. */
  full: number;
}

/** The dancer at full `k` (0–1) with its body's bends `bends` and its arms' angles (radians from up, absolute). */
export function dancerPose(k: number, bends: number[], armL: number, armR: number): DancerPose {
  const len = DANCER.seg * (0.16 + 0.84 * k);
  const joints: Pt[] = [{ x: DANCER.x, y: DANCER.base }];
  let a = 0;
  for (let i = 0; i < DANCER.segs; i++) {
    a += bends[i];
    const p = joints[i];
    joints.push({ x: p.x + len * Math.sin(a), y: p.y - len * Math.cos(a) });
  }
  const top = joints[DANCER.segs];
  const arm = DANCER.arm * (0.2 + 0.8 * k);
  const tip = (ang: number) => ({ x: top.x + arm * Math.sin(ang), y: top.y - arm * Math.cos(ang) });
  const headUp = DANCER.head * (0.5 + 0.5 * k);
  return { joints, head: { x: top.x + headUp * Math.sin(a), y: top.y - headUp * Math.cos(a) }, arms: [tip(armL), tip(armR)], full: k };
}

/* ---------- The machine ---------- */

export type CarWash = ReturnType<typeof buildCarWash>;

export function buildCarWash() {
  const { at, sorted } = timeline();

  /* The button, the token out of the column, down the chute, onto the roof and into the barrier's bucket. */
  at(0, { sound: playClick });
  at(0.15, { sound: playRattle });
  const tPopOut = 0.85;
  at(tPopOut, { sound: playPop });
  const tChute = tPopOut + 0.5;
  at(tChute, { sound: () => playKnock(1400) });
  const tOffChute = tChute + 0.65;
  const tRoof = tOffChute + 0.45;
  at(tRoof, { sound: () => playKnock(900) });
  at(tRoof + 0.03, { sound: playBoing });
  const tWake = tRoof + 0.35;
  const tCup = tRoof + 0.8;
  at(tCup, { sound: () => playCoin(3) });
  const tLift0 = tCup + 0.12;
  const tLift1 = tLift0 + 1.0;
  at(tLift0, { sound: playCreak });
  at(tLift1, { sound: () => playKnock(520) });
  const cupSpot = (angle: number) => {
    const h = bucketHang(angle);
    return { x: h.x, y: h.y + IN_BUCKET };
  };
  /** The barrier's turn in degrees: up as the bucket sinks, with a little bounce at the top. */
  const barrierAngle = (t: number) => {
    if (t < tLift0) return 0;
    return BARRIER.open * easeOut(seg(t, tLift0, tLift1)) + wobble(t - tLift1, 4, 14, 3.5);
  };
  /** The token's middle, and how far it has turned (radians). */
  const tokenAt = (t: number): { pt: Pt; spin: number } => {
    if (t < tPopOut) return { pt: SLOT, spin: 0 };
    if (t < tChute) return { pt: hop(SLOT, CHUTE.a, 90, seg(t, tPopOut, tChute)), spin: 0 };
    if (t < tOffChute) {
      const k = easeIn(seg(t, tChute, tOffChute));
      const len = Math.hypot(CHUTE.b.x - CHUTE.a.x, CHUTE.b.y - CHUTE.a.y);
      return { pt: { x: lerp(CHUTE.a.x, CHUTE.b.x, k), y: lerp(CHUTE.a.y, CHUTE.b.y, k) }, spin: (k * len) / TOKEN_R };
    }
    const rolled = Math.hypot(CHUTE.b.x - CHUTE.a.x, CHUTE.b.y - CHUTE.a.y) / TOKEN_R;
    if (t < tRoof) return { pt: hop(CHUTE.b, ROOF_HIT, 26, seg(t, tOffChute, tRoof)), spin: rolled + 3 * seg(t, tOffChute, tRoof) };
    if (t < tCup) return { pt: hop(ROOF_HIT, cupSpot(0), 140, seg(t, tRoof, tCup)), spin: rolled + 3 + 5 * seg(t, tRoof, tCup) };
    return { pt: cupSpot(barrierAngle(t)), spin: rolled + 8 };
  };

  /* The fox honks, says where it goes and drives onto the start plate; the tow chain takes over. */
  const tHonk = tLift1 + 0.25;
  at(tHonk, { sound: playHonk });
  at(tHonk + 0.5, {
    say: {
      de: "Ab in die Waschanlage!",
      en: "Off to the car wash!",
      zh: "去洗车啦！",
      hi: "चलो, गाड़ी धुलवाने चलें!",
      es: "¡A lavar el coche!",
      ar: "هيّا نغسل السيارة!",
      ru: "Едем на мойку!",
    },
  });
  const tDrive = tHonk + 2.0;
  at(tDrive - 0.2, { sound: playEngine });
  const tPlate = tDrive + 4.0;
  at(tPlate, { sound: playClonk });
  const tGo = tPlate + 0.6;
  at(tGo, { sound: playRumble });
  /** When the car's middle gets to `x` on the chain (past its first metres). */
  const onChain = (x: number) => tGo + RAMP / 2 + (x - CAR_PLATE) / SPEED;
  const tOff = onChain(CAR_OFF);
  const COAST = (2 * (CAR_STOP - CAR_OFF)) / SPEED;
  const tStop = tOff + COAST;
  /** The car's middle. */
  const carX = (t: number) => {
    if (t < tDrive) return CAR_X0;
    if (t < tPlate) return lerp(CAR_X0, CAR_PLATE, easeInOut(seg(t, tDrive, tPlate)));
    if (t < tGo) return CAR_PLATE;
    if (t < tOff) {
      const u = t - tGo;
      return CAR_PLATE + (u < RAMP ? (SPEED * u * u) / (2 * RAMP) : SPEED * (u - RAMP / 2));
    }
    const u = Math.min(t - tOff, COAST);
    return CAR_OFF + SPEED * u - (SPEED * u * u) / (2 * COAST);
  };
  /** How far the wheels have turned (radians). */
  const wheelTurn = (t: number) => (carX(t) - CAR_X0) / CAR.wheelR;
  /** The chain's roller behind the rear wheel: where it is and how far it is up out of its slot (0–1). */
  const tConveyorStop = tOff + 0.25;
  at(tConveyorStop, { sound: playClonk });
  const rollerAt = (t: number) => {
    const behind = CAR.wheelDx + Math.sqrt((CAR.wheelR + 14) ** 2 - (CAR.wheelR - 14) ** 2);
    const up = seg(t, tPlate + 0.1, tGo - 0.05) * (1 - seg(t, tConveyorStop, tConveyorStop + 0.4));
    return { x: Math.min(carX(t), CAR_OFF) - behind, up };
  };
  /** Whether the tow chain runs. */
  const chainRuns = (t: number) => t >= tGo && t < tConveyorStop;

  /** When the car's back leaves a spot `x`: what pushed against it swings back from then on. */
  const tPassed = (x: number) => (x + CAR.half < CAR_OFF ? onChain(x + CAR.half) : tOff + 0.01);

  /* The pre-soak: the front wheel presses the treadle, water rains until the car is through. */
  const tTreadle = onChain(TREADLE_X - CAR.wheelDx);
  at(tTreadle, { sound: playClick });
  const tRain0 = tTreadle + 0.15;
  const tRain1 = onChain(SOAK.x1 + CAR.half) + 0.4;
  at(tRain0, { sound: playRain });
  at(tRain0 + 1.4, { sound: playSplash });
  at(tRain0 + 2.4, { sound: playRain });
  /** How wet the car is (0–1): drops and a darker shine, gone once the blower has dried it. */
  const tAerial = onChain(CORD.x - AERIAL.tip.x);
  const tSlip = tAerial + DRAG / SPEED;
  const tBlow = tSlip + 0.25;
  const tDry = onChain(BLOWER.x1 + CAR.half);
  const wet = (t: number) => seg(t, tRain0, tRain0 + 1.5) * (1 - seg(t, tBlow, tDry));

  /* The gutter fills the tank; its float tips the lever and opens the foam tap. */
  const tFill0 = tRain0 + 0.9;
  const tFull = tRain1 + 1.4;
  at(tFill0, { sound: playBlub });
  at(tFill0 + 2, { sound: playBlub });
  const tValve = tFull + 0.15;
  at(tValve, { sound: playClick });
  at(tValve + 0.1, { sound: playDing });
  const tFoam0 = tValve + 0.25;
  const tFoam1 = onChain(FOAM.x1 + CAR.half) + 0.3;
  at(tFoam0, { sound: playWhoosh });
  at(tFoam0 + 0.6, { sound: playBlub });
  at(tFoam0 + 1.8, { sound: playBlub });
  at(tFoam0 + 3.0, { sound: playBlub });
  /** How full the tank is: it fills from the gutter and empties as the foam pours. */
  const tankLevel = (t: number) => easeInOut(seg(t, tFill0, tFull)) - 0.85 * seg(t, tFoam0, tFoam1);
  /** How far the foam tap is open (0–1). */
  const valve = (t: number) => seg(t, tValve - 0.1, tValve + 0.15) * (1 - seg(t, tFoam1, tFoam1 + 0.3));
  at(tFoam1, { sound: playGlug });

  /* The foam on the car, and the foam mountain over the cabin. */
  const tCoverIn = onChain(FOAM.x0 - CAR.half);
  const tCoverOut = onChain(FOAM.x1 + CAR.half);
  const tSay = tCoverIn + 1.7;
  at(tSay, {
    say: {
      de: "Bunter Schaum!",
      en: "Colorful foam!",
      zh: "彩色泡沫！",
      hi: "रंग-बिरंगा झाग!",
      es: "¡Espuma de colores!",
      ar: "رغوة ملوّنة!",
      ru: "Разноцветная пена!",
    },
  });
  const tGiggle = tSay + 1.6;
  at(tGiggle, { sound: playGiggle });

  /* The foam mountain pushes the paddle: the switch clicks and the roof brush comes down. */
  const foamUntilBrush = (t: number) => easeOut(seg(t, tCoverIn, tCoverOut));
  const heapUntilBrush = (t: number) => easeOut(seg(t, onChain(FOAM.x0 + CABIN.top0), onChain(FOAM.x1 + CABIN.top1)));
  let tPaddle = tCoverOut;
  while (foamTop(PADDLE.x - carX(tPaddle), foamUntilBrush(tPaddle), heapUntilBrush(tPaddle)) > PADDLE.bottom - FLOOR && tPaddle < tCoverOut + 20) {
    tPaddle += 1 / 240;
  }
  at(tPaddle, { sound: playRustle });
  const tSwitch = tPaddle + 0.1;
  at(tSwitch, { sound: playClick });
  const tSpin0 = tSwitch + 0.1;
  at(tSpin0, { sound: playWhirr });
  const tB0 = tSwitch + 0.6;
  const PASSES = [2.6, 2.6, 2.4];
  const tPass = [tB0];
  for (const d of PASSES) tPass.push(tPass[tPass.length - 1] + d);
  const tB1 = tPass[PASSES.length];
  for (let i = 0; i < PASSES.length; i++) {
    at(tPass[i] + 0.2, { sound: playScrub });
    at(tPass[i] + PASSES[i] / 2, { sound: playScrub });
  }
  const tLifted = tB1 + 0.8;
  const tParked = tLifted + 2.0;
  at(tLifted, { sound: playWhirr });
  const tSpin1 = tLifted + 0.6;

  /* The rinse: from when the car comes under it until it is through; the foam slides off. */
  const tFling = tB1;
  const tSplat = tFling + 1.0;
  at(tFling, { sound: playWhoosh });
  at(tSplat, { sound: playPlop });
  at(tSplat + 0.08, { sound: playClick });
  const tRinse0 = tSplat + 0.35;
  const tRinse1 = onChain(RINSE.x1 + CAR.half) + 0.3;
  at(tRinse0, { sound: playSplash });
  at(tRinse0 + 0.3, { sound: playRain });
  at(tRinse0 + 2.4, { sound: playRain });
  at(tRinse1 - 0.4, { sound: playGlug });
  const tRinseIn = onChain(RINSE.x0 - CAR.half);

  /** How much foam lies on the car (0–1) and how much of its mountain is left. */
  const foam = (t: number) => foamUntilBrush(t) * lerp(1, 0.6, seg(t, tB0, tB1)) * (1 - easeIn(seg(t, Math.max(tRinseIn, tRinse0), tRinse1 - 0.3)));
  const heap = (t: number) => heapUntilBrush(t) * (1 - easeInOut(seg(t, tB0, tB0 + PASSES[0])));
  /** How muddy the car is: half of it goes in the shower, the rest under the brush. */
  const mud = (t: number) => 1 - 0.45 * seg(t, tRain0, tRain1) - 0.55 * seg(t, tB0, tB1 - 0.4);

  /** The paddle's turn (radians, positive: its lower end pushed to the right). */
  const paddleAngle = (t: number) => {
    if (t < tPaddle - 0.5) return 0;
    const len = PADDLE.bottom - PADDLE.top;
    const cx = carX(t);
    const pushed = restAngle(PADDLE.x, PADDLE.top, len, (x) => FLOOR + foamTop(x - cx, foam(t), heap(t)));
    return pushed + wobble(t - tPaddleOff, -0.22, 8, 1.8);
  };
  let tPaddleOff = tPaddle;
  {
    const len = PADDLE.bottom - PADDLE.top;
    while (
      tPaddleOff < tPaddle + 5 &&
      restAngle(PADDLE.x, PADDLE.top, len, (x) => FLOOR + foamTop(x - carX(tPaddleOff), foam(tPaddleOff), heap(tPaddleOff))) > 0
    ) {
      tPaddleOff += 1 / 240;
    }
  }

  /** Where the brush is relative to the car's middle on its passes: from the front to the back, forward and back again. */
  const passDx = (t: number) => {
    for (let i = 0; i < PASSES.length; i++) {
      if (t < tPass[i + 1]) {
        const from = i % 2 ? -BRUSH_REACH : BRUSH_REACH;
        return lerp(from, -from, easeInOut(seg(t, tPass[i], tPass[i + 1])));
      }
    }
    return -BRUSH_REACH;
  };
  /** How low the brush's hub may come at `dx` from the car's middle: its bristles just pressed into the foam. */
  const restOn = (dx: number, t: number) => {
    let y = Infinity;
    const r = BRUSH.r - BRUSH.squish;
    for (let u = -BRUSH.r; u <= BRUSH.r; u += 4) {
      const x = dx + u;
      if (Math.abs(x) > CAR.half) continue;
      const top = FLOOR + foamTop(x, foam(t), heap(t));
      y = Math.min(y, top - Math.sqrt(Math.max(0, r * r - u * u)));
    }
    return Math.min(y, BRUSH.park.y + 260);
  };
  /** The brush's hub and its spin (radians). */
  const brushAt = (t: number) => {
    // Full speed from the switch on, slowing down to a stop over its last `SLOW` seconds.
    const SLOW = 0.6;
    const m = Math.min(Math.max(t, tSpin0), tSpin1);
    const slow = Math.max(0, m - (tSpin1 - SLOW));
    const spin = 9 * (m - tSpin0 - (slow * slow) / (2 * SLOW));
    if (t < tSwitch + 0.1) return { x: BRUSH.park.x, y: BRUSH.park.y, spin: 0 };
    const cx = carX(t);
    if (t < tB0) {
      const k = easeInOut(seg(t, tSwitch + 0.1, tB0));
      const x = lerp(BRUSH.park.x, cx + BRUSH_REACH, k);
      return { x, y: lerp(BRUSH.park.y, restOn(x - cx, t), k), spin };
    }
    if (t < tB1) {
      const dx = passDx(t);
      return { x: cx + dx, y: restOn(dx, t), spin };
    }
    const xEnd = carX(tB1) - BRUSH_REACH;
    const yEnd = restOn(-BRUSH_REACH, tB1);
    if (t < tLifted) return { x: xEnd, y: lerp(yEnd, BRUSH.park.y, easeInOut(seg(t, tB1, tLifted))), spin };
    return { x: lerp(xEnd, BRUSH.park.x, easeInOut(seg(t, tLifted, tParked))), y: BRUSH.park.y, spin };
  };
  /** The lump of foam flung off the brush onto the rinse button, and where it rests on the button. */
  const blobFrom = (() => {
    const b = brushAt(tFling);
    return { x: b.x + 30, y: b.y - BRUSH.r + 10 };
  })();
  const BLOB_ON = { x: RINSE_BUTTON.x, y: RINSE_BUTTON.y - RINSE_BUTTON.r - BLOB_R + 6 };
  const blobAt = (t: number) => hop(blobFrom, BLOB_ON, 170, seg(t, tFling, tSplat));
  /** How far the rinse button is pressed in (0–1). */
  const buttonIn = (t: number) => seg(t, tSplat, tSplat + 0.08);

  /* The brush rolls over the car's back and bends the aerial down; let go, it springs up with a boing. */
  /** The bend (radians, negative: back) that keeps the aerial and its ball out of the brush's bristles at `t`; 0 when clear. */
  const brushPress = (t: number) => {
    if (t < tSwitch || t > tParked) return 0;
    const b = brushAt(t);
    const hub = { x: b.x - carX(t), y: b.y - FLOOR };
    const reach = BRUSH.r + 6;
    const clear = (bend: number) => {
      for (let s = 0.2; s <= 1.0001; s += 0.05) {
        const dx = s * (AERIAL.tip.x - AERIAL.foot.x);
        const dy = s * (AERIAL.tip.y - AERIAL.foot.y);
        const x = AERIAL.foot.x + dx * Math.cos(bend) - dy * Math.sin(bend);
        const y = AERIAL.foot.y + dx * Math.sin(bend) + dy * Math.cos(bend);
        if (Math.hypot(x - hub.x, y - hub.y) < reach) return false;
      }
      return true;
    };
    if (clear(0)) return 0;
    let lo = -1.5;
    let hi = 0;
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) / 2;
      if (clear(mid)) lo = mid;
      else hi = mid;
    }
    return lo;
  };
  /** Each moment the brush lets go of the aerial, and how far down it had pressed it just before. */
  const twangs: { at: number; from: number }[] = [];
  {
    let deepest = 0;
    for (let t = tSwitch; t <= tParked + 1 / 120; t += 1 / 120) {
      const p = brushPress(t);
      if (p < 0) deepest = Math.min(deepest, p);
      else if (deepest < -0.15) {
        twangs.push({ at: t, from: deepest });
        deepest = 0;
      } else deepest = 0;
    }
  }
  for (const w of twangs) at(w.at, { sound: playBoing });
  /** The aerial while the brush is about: pressed down under it, then wobbling back up after each let-go. */
  const brushBend = (t: number) => {
    const p = brushPress(t);
    if (p < 0) return p;
    let last: { at: number; from: number } | undefined;
    for (const w of twangs) if (w.at <= t) last = w;
    return last ? wobble(t - last.at, 0.3 * last.from, 16, 3.2) : 0;
  };

  /* The aerial drags the pull cord: the blower roars and its air runs out to the air dancer. */
  at(tAerial, { sound: playSqueak });
  at(tSlip, { sound: playClick });
  at(tBlow, { sound: playJet });
  at(tBlow + 1.2, { sound: playRumble });
  /** How far the ring is dragged to the right (units), and the cord's swing back after it slips off (radians). */
  const hooked = (t: number) => t >= tAerial && t < tSlip;
  /** The aerial's tip in the world, bent back about its foot by `bend` radians. */
  const aerialTip = (t: number, bend: number) => {
    const dx = AERIAL.tip.x - AERIAL.foot.x;
    const dy = AERIAL.tip.y - AERIAL.foot.y;
    return {
      x: carX(t) + AERIAL.foot.x + dx * Math.cos(bend) - dy * Math.sin(bend),
      y: FLOOR + AERIAL.foot.y + dx * Math.sin(bend) + dy * Math.cos(bend),
    };
  };
  /** How far the car has gone since its aerial caught the ring: the aerial bends back the further, and the ring follows its tip. */
  const caught = (t: number) => carX(t) - carX(tAerial);
  const cordLen = CORD.ring - CORD.ringR - CORD.top;
  /** The aerial's bend back while it drags the cord (radians), springing on after it lets go. */
  const aerialBend = (t: number) => (hooked(t) ? -0.005 * caught(t) : t >= tSlip ? springBack(t - tSlip, -0.005 * DRAG, 16, 3) : brushBend(t));
  /** The cord's turn from hanging straight down (radians, positive: to the right): dragged, then swinging back. */
  const slipAngle = Math.atan2(aerialTip(tSlip, -0.005 * DRAG).x - CORD.x, cordLen);
  const cordAngle = (t: number) => (hooked(t) ? Math.atan2(aerialTip(t, aerialBend(t)).x - CORD.x, cordLen) : springBack(t - tSlip, slipAngle, 7, 1.6));
  const tAir = tBlow + 0.5;
  const tFull1 = tAir + 2.2;
  at(tAir, { sound: playInflate });
  at(tFull1, { sound: playWhoosh });

  /* Out of the tunnel: the car rolls off the chain and stops; the dancer taps its roof. */
  const tTap = tStop + 0.8;
  at(tTap, { sound: () => playKnock(1100) });
  at(tTap + 0.15, { sound: playHonk });
  at(tTap + 0.35, { sound: playTwinkle });
  at(tTap + 0.75, {
    say: {
      de: "Sauber und glänzend!",
      en: "Clean and shiny!",
      zh: "干干净净，亮晶晶！",
      hi: "साफ़ और चमकदार!",
      es: "¡Limpio y brillante!",
      ar: "نظيفة ولامعة!",
      ru: "Чистая и блестящая!",
    },
  });
  const tBlowOff = tTap + 1.9;
  at(tBlowOff, { sound: playPuff });
  const tSunk = tBlowOff + 1.8;
  at(tSunk - 0.3, { sound: playPlop });
  const tDone = tSunk + 0.4;
  at(tDone, { done: true });
  /** Whether the blower blows. */
  const blowing = (t: number) => t >= tBlow && t < tBlowOff;

  /**
   * How far the dancer leans over to the car for the tap (0–1): it holds still bent over from half a second before the tap
   * to half a second after, while its arm comes down onto the roof and goes up again, so the arm's tip touches the roof
   * at the tap and never reaches into the car.
   */
  const leanOver = (t: number) => easeInOut(seg(t, tTap - 1.0, tTap - 0.5)) * (1 - easeInOut(seg(t, tTap + 0.5, tTap + 1.0)));
  /** How far the arm is brought down onto the roof (0–1): 1 at the tap. */
  const armDown = (t: number) => {
    const k = (t - (tTap - 0.45)) / 0.9;
    return k <= 0 || k >= 1 ? 0 : Math.sin(Math.PI * k) ** 2;
  };
  /** The dancer's dance: its body's bends and its arms' angles (relative to its top) at `t`; it holds its body still to lean over. */
  const dance = (t: number) => {
    const u = t - tFull1;
    // Once the car stands beside it, it only sways a little, so its arms never swing into the car.
    const calm = 1 - 0.65 * seg(t, tTap - 1.0, tTap - 0.5);
    const amp = 0.24 * calm * easeInOut(seg(t, tFull1, tFull1 + 1.2)) * (1 - easeIn(seg(t, tBlowOff, tBlowOff + 0.6))) * (1 - leanOver(t));
    const bends = [0, 1, 2, 3].map((i) => amp * Math.sin(5 * u * (1 + 0.12 * i) + 1.3 * i));
    const armL = -1.6 + 0.55 * calm * Math.sin(6.3 * u + 0.5);
    const armR = 2.0 + 0.6 * Math.sin(5.7 * u + 2.1);
    return { bends, armL, armR };
  };
  /** How full the dancer is: up as the air comes, down again once the blower stops. */
  const full = (t: number) => easeOut(seg(t, tAir, tFull1)) * (1 - easeInOut(seg(t, tBlowOff, tSunk)));
  /** The lean towards the car (radians, negative: to the left) that brings its top exactly one arm's length from the tap spot. */
  const lean = (() => {
    const reach = (l: number) => {
      const top = dancerPose(1, [l, 0, 0, 0], 0, 0).joints[DANCER.segs];
      return Math.hypot(TAP_SPOT.x - top.x, TAP_SPOT.y - top.y) - DANCER.arm;
    };
    let lo = -1.2;
    let hi = 0;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (reach(mid) > 0) hi = mid;
      else lo = mid;
    }
    return (lo + hi) / 2;
  })();
  /** The dancer's pose at `t`. */
  const dancerAt = (t: number): DancerPose => {
    const k = full(t);
    const d = dance(t);
    const bends = d.bends.map((b, i) => lerp(SLUMP[i], b + (i === 0 ? leanOver(t) * lean : 0), k));
    const top = dancerPose(k, bends, 0, 0).joints[DANCER.segs];
    const absolute = bends.reduce((s, b) => s + b, 0);
    const aim = Math.atan2(TAP_SPOT.x - top.x, -(TAP_SPOT.y - top.y));
    const droop = absolute + 2.7;
    // While it leans over, its waving arm keeps up as it was, so only the tap brings it down to the roof.
    const armL = lerp(droop, lerp(absolute - leanOver(t) * lean + d.armL, aim, armDown(t)), k);
    const armR = lerp(droop - 0.25, absolute + d.armR, k);
    return dancerPose(k, bends, armL, armR);
  };

  /**
   * The car's bounce (units down): when the token bonks it, when the dancer taps it, and a giggly jiggle while the brush
   * tickles it – always down, away from the brush.
   */
  const tickle = (t: number) => (t > tB0 && t < tB1 ? 2.5 * Math.abs(Math.sin(2 * Math.PI * 6 * (t - tB0))) * hump(seg(t, tB0, tB1)) : 0);
  const carBob = (t: number) => wobble(t - tRoof, 5, 18, 3.5) + wobble(t - tTap, 6, 16, 3) + tickle(t);

  /* The bird: it rides the barrier until it lifts, flutters onto the car's roof, and the flaps sweep it off onto their bar. */
  const tStartle = tLift0 + 0.12;
  const tLand = tStartle + 1.1;
  at(tStartle, { sound: playTweet });
  at(tLand, { sound: () => playKnock(1600) });
  const armSpot = (angle: number) => turn({ x: BARRIER.x + BIRD.onArm, y: BARRIER.y - 9 }, BARRIER, rad(angle));
  const roofSpot = (t: number) => ({ x: carX(t) + BIRD.dx, y: FLOOR + CAR.roof + carBob(t) });
  /** The first flap's edge facing the bird, at height `y`, while the car pushes it (the bird doesn't). */
  const flapEdge = (t: number, y: number) => {
    const a = restAngle(HALL.x0, HALL.door, FLAPS.len, (x) => FLOOR + carTop(x - carX(t)));
    return HALL.x0 + (y - HALL.door) * Math.tan(a) - 7 / Math.cos(a);
  };
  /** The bird's front top corner, where the flap meets it first (the flap slopes down to the right). */
  const birdCorner = (t: number) => ({ x: carX(t) + BIRD.dx + BIRD.half, y: FLOOR + CAR.roof - BIRD.h });
  let tSwept = tGo;
  while (birdCorner(tSwept).x < flapEdge(tSwept, birdCorner(tSwept).y) && tSwept < tGo + 20) tSwept += 1 / 240;
  at(tSwept, { sound: playRustle });
  at(tSwept + 0.08, { sound: playTweet });
  const tPerch = tSwept + 1.2;
  at(tPerch, { sound: () => playKnock(1500) });
  /** The bird: its feet, how far it has flipped over (radians), whether its wings beat, which way it looks and whether it is ruffled. */
  const birdAt = (t: number): { pt: Pt; spin: number; flying: boolean; facing: 1 | -1; ruffled: boolean } => {
    if (t < tStartle) return { pt: armSpot(barrierAngle(t)), spin: 0, flying: false, facing: -1, ruffled: false };
    if (t < tLand)
      return {
        pt: hop(armSpot(barrierAngle(tStartle)), roofSpot(t), 120, easeInOut(seg(t, tStartle, tLand))),
        spin: 0,
        flying: true,
        facing: -1,
        ruffled: false,
      };
    if (t < tSwept) return { pt: roofSpot(t), spin: 0, flying: false, facing: 1, ruffled: false };
    if (t < tPerch) {
      const k = seg(t, tSwept, tPerch);
      const from = roofSpot(tSwept);
      return {
        pt: hop(from, BIRD_PERCH, 130, easeOut(k)),
        spin: -2 * Math.PI * easeOut(seg(t, tSwept, tSwept + 0.55)),
        flying: true,
        facing: 1,
        ruffled: true,
      };
    }
    return { pt: BIRD_PERCH, spin: 0, flying: false, facing: 1, ruffled: true };
  };
  /** The headlights: they flash after the tap. */
  const lights = (t: number) => t >= tTap + 0.15 && t < tTap + 1.75 && Math.floor((t - tTap - 0.15) * 5) % 2 === 0;
  /** How much the car shines at the end (0–1). */
  const shine = (t: number) => seg(t, tTap + 0.2, tTap + 0.8);

  /*
   * The fox left its side window open. The shower splashes in; it shakes its head and winds the window up, which sticks
   * half way. Through the gap the foam gives it a foam beard (it giggles), the rinse washes the beard off, and the
   * blower's warm air puffs its fur up into a big fluffy ball. The dancer's tap on the roof unsticks the window: it shuts.
   */
  const tSplash = tRain0 + 0.1;
  at(tSplash, { sound: playSplash });
  const tGlass0 = tSplash + 0.9;
  const tGlass1 = tGlass0 + 0.9;
  at(tGlass0, { sound: playSqueak });
  at(tGlass0 + 0.45, { sound: playSqueak });
  at(tGlass1, { sound: () => playKnock(700) });
  const tShut0 = tTap + 0.3;
  const tShut1 = tShut0 + 0.4;
  at(tShut1, { sound: playClick });
  /** How far up the side window is (0 down, 1 shut); it jiggles where it sticks. */
  const glass = (t: number) =>
    GLASS_STUCK * easeInOut(seg(t, tGlass0, tGlass1)) +
    (1 - GLASS_STUCK) * easeInOut(seg(t, tShut0, tShut1)) +
    (t < tShut0 ? wobble(t - tGlass1, 0.04, 34, 5) : 0);
  /** How far the shower's splash has flown in through the window (0–1), only while it flies. */
  const spray = (t: number) => (t > tSplash && t < tSplash + 0.7 ? seg(t, tSplash, tSplash + 0.7) : 0);
  /** The fox shaking the water off its head (degrees). */
  const shake = (t: number) => {
    const u = seg(t, tSplash + 0.7, tSplash + 1.9);
    return u > 0 && u < 1 ? 14 * Math.sin(2 * Math.PI * 3.5 * u) * (1 - u) : 0;
  };
  /** How wet the fox's fur is: from the splash until the blower's warm air. */
  const foxWet = (t: number) => seg(t, tSplash, tSplash + 0.3) * (1 - seg(t, tBlow + 0.3, tBlow + 1.8));
  /** The foam beard: squeezed in through the gap as the first foam nozzles come over the window, washed off by the rinse. */
  const tBeard0 = onChain(FOAM.x0 - 20);
  const tBeardOff = Math.max(tRinse0, onChain(RINSE.x0 - 20));
  at(tBeard0, { sound: playPlop });
  const beard = (t: number) => easeOut(seg(t, tBeard0, tBeard0 + 0.6)) * (1 - easeIn(seg(t, tBeardOff, tBeardOff + 0.7)));
  /** How puffed up the fox's fur is: the blower's air through the gap blows it up, and so it stays. */
  const tFluff1 = tBlow + 2.2;
  at(tFluff1, { sound: playPop });
  const fluff = (t: number) => easeOut(seg(t, tBlow + 0.4, tFluff1));

  /** The fox's face. */
  const face = (t: number): { eyes: MascotEyes; mouth: MascotMouth } => {
    if (t < tWake) return { eyes: "shut", mouth: "smile" };
    if (t < tWake + 1.1) return { eyes: "wide", mouth: "o" };
    if (t >= tHonk && t < tHonk + 0.6) return { eyes: "open", mouth: "open" };
    if (t >= tSwept && t < tSwept + 1.2) return { eyes: "wide", mouth: "o" };
    if (t >= tSplash && t < tSplash + 0.7) return { eyes: "wide", mouth: "o" };
    if (t >= tSplash + 0.7 && t < tGlass1) return { eyes: "shut", mouth: "open" };
    if (t >= tGlass1 && t < tGlass1 + 1.0) return { eyes: "wide", mouth: "o" };
    if (t >= tBeard0 && t < tGiggle - 0.3) return { eyes: "wide", mouth: "o" };
    if (t >= tGiggle - 0.3 && t < tGiggle + 1.6) return { eyes: "happy", mouth: "grin" };
    if (t >= tSwitch && t < tB1) return { eyes: "happy", mouth: "grin" };
    if (t >= tBeardOff && t < tBeardOff + 1.2) return { eyes: "shut", mouth: "o" };
    if (t >= tBlow && t < tBlow + 3.2) return { eyes: "shut", mouth: "o" };
    if (t >= tTap) return { eyes: "happy", mouth: "grin" };
    return { eyes: "open", mouth: "smile" };
  };

  /* The camera: on the column and the car, then with the car through the tunnel, and ahead to the dancer at the end. */
  const START_FOCUS = VIEW_W * 0.42;
  const focusX = (t: number) => {
    if (t < tDrive) return START_FOCUS;
    const follow = carX(t) + 100;
    if (t < tBlow) return lerp(START_FOCUS, follow, easeInOut(seg(t, tDrive, tDrive + 1.6)));
    return follow + 460 * easeInOut(seg(t, tBlow, tBlow + 2.5));
  };
  const cameraTarget = (t: number) => cameraOn(WORLD_W, focusX(t));

  return {
    events: sorted(),
    duration: tDone,
    width: WORLD_W,
    cameraTarget,
    tPopOut,
    tRoof,
    tCup,
    tLift0,
    tLift1,
    tWake,
    tHonk,
    tDrive,
    tPlate,
    tGo,
    tOff,
    tStop,
    tConveyorStop,
    tTreadle,
    tRain0,
    tRain1,
    tFill0,
    tFull,
    tValve,
    tFoam0,
    tFoam1,
    tCoverIn,
    tCoverOut,
    tPaddle,
    tPaddleOff,
    tSwitch,
    tB0,
    tB1,
    tLifted,
    tParked,
    tSpin1,
    tFling,
    tSplat,
    tRinse0,
    tRinse1,
    tAerial,
    tSlip,
    tBlow,
    tDry,
    tAir,
    tFull1,
    tTap,
    tBlowOff,
    tSunk,
    tDone,
    tPassed,
    tStartle,
    tLand,
    tSwept,
    tPerch,
    tSplash,
    tGlass0,
    tGlass1,
    tShut0,
    tShut1,
    tBeard0,
    tBeardOff,
    tFluff1,
    twangs,
    birdAt,
    glass,
    spray,
    shake,
    foxWet,
    beard,
    fluff,
    brushPress,
    onChain,
    carX,
    carBob,
    wheelTurn,
    rollerAt,
    chainRuns,
    tokenAt,
    barrierAngle,
    wet,
    mud,
    foam,
    heap,
    tankLevel,
    valve,
    paddleAngle,
    brushAt,
    blobAt,
    buttonIn,
    cordAngle,
    aerialBend,
    blowing,
    full,
    dancerAt,
    lights,
    shine,
    face,
  };
}

/** A spring let go at `from`: it swings back through its rest and settles, exactly 0 once too small to see. */
export const springBack = (age: number, from: number, freq: number, damp: number) => {
  if (age < 0) return from;
  const left = decay(age * damp);
  return left < WOBBLE_REST ? 0 : from * left * Math.cos(age * freq);
};

/**
 * How far a strip hanging from (`px`, `py`), `len` long, is pushed to the right (radians from straight down) by a
 * surface below it whose height at `x` is `surfaceY(x)`: the smallest turn at which none of it lies under the surface.
 * The rubber flaps and the sensor paddle rest on the car (and its foam) this way while it passes under them.
 */
export function restAngle(px: number, py: number, len: number, surfaceY: (x: number) => number) {
  const clear = (a: number) => {
    for (let s = 8; s <= len; s += 8) {
      if (py + s * Math.cos(a) > surfaceY(px + s * Math.sin(a))) return false;
    }
    return true;
  };
  if (clear(0)) return 0;
  let lo = 0;
  let hi = 1.45;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (clear(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}
