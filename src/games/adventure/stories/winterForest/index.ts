import * as THREE from "three";
import { CHEER_PERIOD, clipPose, duckDepth, LEAN_PERIOD, sitProgress } from "../../three/clips";
import { type Guide, lerpPose } from "../../three/guide";
import { updateMoved } from "../../three/matrices";
import { sitDown } from "../../three/player";
import { mergeStatic } from "../../three/props";
import type { SkyColors, Stage } from "../../three/stage";
import { crossed, type Cue, type Story, type StoryFrame, type StoryWorld } from "../story";
import {
  AHEAD,
  BALL_END,
  BALL_START,
  CURVE_SWING,
  HEAD_RADIUS,
  HOUSE_CORDS,
  HOUSES_AHEAD,
  HOUSES_BOTTOM,
  PARTY_ASIDE,
  PARTY_BACK,
  SLED_TOP,
  smooth,
  START_Z,
  STUMP_TOP,
  STUMP_X,
  TAU,
  v3,
} from "./layout";
import { LANGUAGE, LINES, OPENING_LINES } from "./lines";
import { HOUSE_BELOW_CORD, makeBough, makeHouseBeam, makeStump } from "./scenery";
import {
  boughZ,
  brushTime,
  clipLength,
  curveZ,
  DEMO,
  duckZ,
  FLY,
  goes,
  hitTime,
  LANDING,
  LEAD,
  OPENING,
  PRAISE,
  PUSH_END,
  PUSH_Z,
  passTime,
  ROLL_FROM,
  ROLL_PERIOD,
  rolled,
  S,
  SIT_Z,
  STAND_Z,
  sequence,
  THROW_AT,
  THROW_PERIOD,
  THROW_Z,
  throwTime,
  TRAVEL,
} from "./script";
import { TRANSLATIONS } from "./translations";
import { makeWorld } from "./world";

// „Snowy Forest“: it snowed in the forest, and the snowman's head waits on a stump in a clearing – but where is his
// tummy? Tapsi never walks: it stands on Zippy, a red magic sled with a face, which glides it everywhere – so the child
// moves along on the spot. Tapsi waves Kiki over, ducks under the snowy fir boughs across the path, throws snowballs at
// the snow stuck in front of the bird houses' doors so each bird can look out, sits down on Zippy for the fast part,
// leans into the slalom's curves brushing the snow off the little firs, stands up again on the clearing, pushes the
// snowball on until it is big enough for the snowman's tummy, cheers while the head hops on top, and waves goodbye.
// Tapsi faces the way and the camera looks from behind, so left is left; only at the start and the end does it look
// from the front.
//
// Positions are in layout.ts, the props in scenery.ts, put together in world.ts, the steps and their timing in
// script.ts; here they move.

const UP = new THREE.Vector3(0, 1, 0);
/** A bright winter day: a pale blue sky going white at the horizon. */
const WINTER: SkyColors = { top: "#7fb2e6", horizon: "#eef6ff", sun: "#fff8e8" };
/** How far behind Tapsi the camera stands while it ducks: far enough to see Zippy under its feet too. */
const DUCK_CAMERA_BACK = 4.2;
/** How high the camera stands while Tapsi ducks, as a share of Tapsi's standing height: under the boughs. */
const DUCK_CAMERA_HEIGHT = 0.6;
/** How high a snowball's flight bows up over the straight line to its bird house. */
const ARC = 0.55;
/** How far out from the reaching paw a little fir of the slalom stands, so the paw touches its side, never its middle. */
const SAPLING_OUT = 0.2;
/** How far the bird houses stand apart, side by side under their branch, and how much bigger than built they hang, so a bird looking out is seen from Zippy. */
const HOUSE_GAP = 0.95;
const HOUSE_SCALE = 1.5;
/** Seconds into the hooray's travel when the snowman's head hops off its stump, and how long it is in the air. */
const HOP_AT = 0.25;
const HOP = 0.7;

/** Zippy's place and turn for a frame. */
interface Place {
  x: number;
  z: number;
  yaw: number;
  roll: number;
  squash: number;
}

function build(stage: Stage, guide: Guide, cue: (c: Cue) => void): StoryWorld {
  const scene = stage.scene;
  stage.setSky(WINTER, WINTER, 0);
  // Snow throws back the light: the fill from below is white, not the meadow's warm brown.
  stage.fill.groundColor.set("#eef2f8");
  stage.updateReflections();
  const { zippy, parrot, houses, saplings, snowball, flying, big, head, arms, confetti, flakes } = makeWorld(scene);

  const focus = v3(0, 0, START_Z);
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const fromPos = new THREE.Vector3();
  const fromLook = new THREE.Vector3();
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const tmpC = new THREE.Vector3();
  let lastTime = 0;

  // --- Measuring the paws --------------------------------------------------
  // Tapsi is posed at the world's middle, facing +z, to find where the paws (or the head) will be at a moment of a
  // clip, so each thing is put exactly there. The poses blend in from standing like the player's.
  let measureTime = -1e5;
  function measure(motion: Parameters<typeof clipPose>[0], clip: number, sitting = 0) {
    const pose = lerpPose(clipPose("idle", 0), clipPose(motion, clip), Math.min(1, clip / 0.7));
    guide.root.position.set(0, 0, 0);
    guide.root.rotation.set(0, 0, 0);
    // Far apart in time, so the springs of the paws and ears settle at once.
    measureTime -= 10;
    guide.apply(sitDown(pose, sitting), measureTime);
    updateMoved(guide.root);
    const L = guide.gripPoint("L", new THREE.Vector3());
    const R = guide.gripPoint("R", new THREE.Vector3());
    return { L, R, top: new THREE.Box3().setFromObject(guide.root).max.y };
  }
  /** A point measured in Tapsi's own space (x to its left, z ahead) in the world, Tapsi standing at `root` turned by `yaw`. */
  const fromTapsi = (local: THREE.Vector3, root: THREE.Vector3, yaw: number, out: THREE.Vector3) => out.copy(local).applyAxisAngle(UP, yaw).add(root);

  // The boughs hang between the ducked head and where the standing head would be.
  const standTop = measure("idle", 1).top;
  const duckTop = measure("duck", passTime(0)).top;
  const BOUGH_BOTTOM = SLED_TOP + (duckTop + standTop) / 2;
  const boughs = new THREE.Group();
  for (let n = 0; n < goes(S.duck); n++) boughs.add(makeBough(boughZ(n), BOUGH_BOTTOM, 500 + n * 11));
  scene.add(mergeStatic(boughs));

  // The bird houses hang side by side from a thick branch ahead of where Zippy stops, high enough for Tapsi to glide
  // under them afterwards; the snowballs fly from where the paw lets go to each house's door.
  const HOUSES_Z = THROW_Z - HOUSES_AHEAD;
  const BEAM_Y = HOUSES_BOTTOM + (Math.max(...HOUSE_CORDS) + HOUSE_BELOW_CORD) * HOUSE_SCALE + 0.1;
  scene.add(mergeStatic(makeHouseBeam(HOUSES_Z, BEAM_Y, 4.6)));
  const doors = houses.map((house, n) => {
    house.group.position.set((n - (houses.length - 1) / 2) * HOUSE_GAP, BEAM_Y - 0.1, HOUSES_Z);
    house.group.scale.setScalar(HOUSE_SCALE);
    updateMoved(house.group);
    return house.group.localToWorld(house.door.clone());
  });
  const throwRoot = v3(0, SLED_TOP, THROW_Z);
  const RELEASE = fromTapsi(measure("throw_overhand", throwTime(0)).R, throwRoot, AHEAD, new THREE.Vector3());

  // A little fir of the slalom where the reaching paw is at the furthest lean of every curve, where Zippy carries
  // Tapsi then: the left paw's on even goes, the right one's on odd.
  const place: Place = { x: 0, z: START_Z, yaw: AHEAD, roll: 0, squash: 0 };
  const brushAt = saplings.map((_, n) => {
    const left = n % 2 === 0;
    const m = measure("lean_side", brushTime(n), 1);
    const paw = (left ? m.L : m.R).clone().add(v3(left ? 0.1 : -0.1, 0.03, 0));
    const p = zippyAt(S.curves, TRAVEL[S.curves] + brushTime(n), { ...place });
    setZippy(p);
    return fromTapsi(paw, rootOn(p, 1, new THREE.Vector3()), p.yaw, new THREE.Vector3());
  });
  saplings.forEach((sapling, n) => {
    // Out past the paw, away from Zippy, standing on the snow.
    const side = Math.sign(brushAt[n].x - curveX(brushTime(n))) || 1;
    sapling.group.position.set(brushAt[n].x + side * SAPLING_OUT, 0, brushAt[n].z);
    updateMoved(sapling.group);
  });

  // The snowball rolls ahead of Zippy, its back just where the paws are out at a push; it grows as it rolls, and the
  // snowman's head waits on a stump beside where it stops.
  const pushPaw = measure("push_forward", ROLL_PERIOD * 0.5).R;
  const PAW_Y = SLED_TOP + pushPaw.y;
  /** How far ahead of Zippy's middle the snowball's middle is when it has radius `r`: touching the paws at their height. */
  const ballAhead = (r: number) => pushPaw.z + Math.sqrt(Math.max(0, r * r - (PAW_Y - r) ** 2)) + 0.05;
  const BALL_Z = PUSH_END - ballAhead(BALL_END);
  const stumpGroup = makeStump(STUMP_TOP);
  stumpGroup.position.set(STUMP_X, 0, BALL_Z);
  scene.add(mergeStatic(stumpGroup));
  const HEAD_REST = v3(STUMP_X, STUMP_TOP + HEAD_RADIUS - 0.04, BALL_Z);
  const HEAD_ON = v3(0, BALL_END * 2 + HEAD_RADIUS - 0.1, BALL_Z);

  // --- Zippy's way ---------------------------------------------------------
  /** How far Zippy is out to the side at angle `a` of a curve: quick across the middle, a long while out at the side. */
  function swing(a: number) {
    const k = Math.sin(a);
    return CURVE_SWING * Math.sign(k) * Math.abs(k) ** 0.45;
  }
  /** Zippy's x `clip` s into the slalom. */
  function curveX(clip: number) {
    return clip > 0 && clip < clipLength(S.curves) ? swing((clip / LEAN_PERIOD) * TAU) : 0;
  }
  /** Where Zippy is `local` seconds into a step. */
  function zippyAt(step: number, local: number, out: Place) {
    const clip = local - TRAVEL[step];
    out.x = 0;
    out.z = START_Z;
    out.yaw = AHEAD;
    out.roll = 0;
    out.squash = 0;
    switch (step) {
      case S.hello:
        break;
      case S.duck:
        out.z = duckZ(local);
        break;
      case S.throw:
        out.z = THROW_Z;
        break;
      case S.sit:
        // On under the bird houses, then Tapsi sits down.
        out.z = THROW_Z + (SIT_Z - THROW_Z) * smooth(local / TRAVEL[step]);
        break;
      case S.curves: {
        // Round the little firs: swinging out to the right while leaning left into the curve, and the other way.
        out.z = curveZ(local);
        const curving = clip > 0 && clip < clipLength(step);
        const a = (Math.max(0, clip) / LEAN_PERIOD) * TAU;
        out.x = curveX(clip);
        const dx = curving ? ((swing(a + 0.01) - swing(a - 0.01)) / 0.02) * (TAU / LEAN_PERIOD) : 0;
        out.yaw = AHEAD - 0.35 * Math.atan2(dx, 2);
        out.roll = curving ? -0.12 * Math.sin(a) : 0;
        break;
      }
      case S.stand:
        out.z = STAND_Z;
        break;
      case S.push:
        // Up to the snowball, then on with it at every push.
        out.z = clip < 0 ? STAND_Z + (PUSH_Z - STAND_Z) * smooth(local / TRAVEL[step]) : PUSH_Z - (PUSH_Z - PUSH_END) * (rolled(clip) / goes(S.push));
        break;
      case S.hooray: {
        // Zippy backs away from the snowman, aside so it shows beside Tapsi, and turns round with Tapsi, to us; then
        // bounces under every landing.
        const k = smooth(local / TRAVEL[step]);
        out.x = PARTY_ASIDE * k;
        out.z = PUSH_END + PARTY_BACK * k;
        out.yaw = AHEAD - Math.PI * k;
        if (clip > 0 && clip < clipLength(step)) {
          const c = (clip / CHEER_PERIOD) % 1;
          out.squash = Math.max(0, 1 - Math.abs(c - LANDING - 0.04) / 0.12);
        }
        break;
      }
      default:
        out.x = PARTY_ASIDE;
        out.z = PUSH_END + PARTY_BACK;
        out.yaw = AHEAD - Math.PI;
    }
    return out;
  }
  function setZippy(p: Place) {
    zippy.group.position.set(p.x, 0, p.z);
    zippy.group.rotation.set(0, p.yaw, p.roll, "YXZ");
    zippy.squash(p.squash);
    updateMoved(zippy.group);
  }
  /** Where Tapsi's feet (or, sitting, its bottom) are on Zippy: the guide's root. */
  function rootOn(p: Place, sitting: number, out: THREE.Vector3) {
    return zippy.group.localToWorld(out.set(0, SLED_TOP * (1 - p.squash * 0.14) - 0.02 * sitting, 0));
  }

  // --- Camera --------------------------------------------------------------
  /** How far the camera stands from Tapsi, so the whole body with the arms up fills most of the picture. */
  const frameDistance = () => {
    const cam = stage.camera;
    const v = THREE.MathUtils.degToRad(cam.fov / 2);
    const h = Math.atan(Math.tan(v) * cam.aspect);
    return Math.max(1.15 / Math.tan(v), 0.95 / Math.tan(h));
  };
  /** Tapsi at `at` seen from the world direction `angle` (0: from +z, behind Tapsi while it faces the way). */
  function around(at: THREE.Vector3, angle: number, far: number, height: number, pos: THREE.Vector3, look: THREE.Vector3, lookY = 0.8) {
    const d = frameDistance() * far;
    pos.set(at.x + Math.sin(angle) * d, at.y + height, at.z + Math.cos(angle) * d);
    look.set(at.x, at.y + lookY, at.z);
  }

  /** Where the camera looks from in a step, `local` seconds into it, at Tapsi standing at `g`. */
  function actShot(step: number, local: number, g: THREE.Vector3, pos: THREE.Vector3, look: THREE.Vector3) {
    const praise = local - LEAD[step] - (sequence.steps[step].seconds - TRAVEL[step] - PRAISE[step] - DEMO[step]);
    switch (step) {
      case S.hello:
        // From the front: the first look at Tapsi's face, on Zippy, with Kiki beside it.
        around(g, Math.PI + 0.15, 1.4, 0.9, pos, look, 0.45);
        return;
      case S.duck:
        // Behind, under the boughs and looking a little up the path: the whole ducking body shows, and every bough
        // passes over the head.
        pos.set(g.x, g.y + standTop * DUCK_CAMERA_HEIGHT, g.z + DUCK_CAMERA_BACK);
        look.set(g.x, g.y + standTop * 0.7, g.z - 6);
        return;
      case S.throw:
        // Behind on the right and a little raised, looking up ahead: the throwing paw beside the head, each snowball's
        // flight and the bird houses up on their branch.
        pos.set(g.x + 1.1, g.y + 1.3, g.z + 2.6);
        look.set(g.x, g.y + 1.85, g.z - 4);
        return;
      case S.sit:
      case S.stand:
        around(g, 0.5, 1, 1.2, pos, look, 0.6);
        return;
      case S.curves:
        // Low behind, a little under the reaching paws and looking along the way: the little firs come nearer. The
        // camera swings out only a third as far as Zippy, so Tapsi slides over to each fir.
        around(g, 0, 1.2, 0.35, pos, look, 0.75);
        pos.x -= place.x * 0.65;
        look.x -= place.x * 0.5;
        look.z -= 3;
        return;
      case S.push:
        // From Tapsi's right, a little behind: the paws on the snowball's back, the snowball growing ahead, and the
        // snowman's head waiting on its stump beyond it.
        around(g, 0.9, 1.5, 0.9, pos, look, 0.9);
        look.z -= 0.9;
        return;
      default: {
        // Turned round to us: from the front, Tapsi and the snowman beside it in the middle between them; at the very
        // end up and away.
        const away = step === S.bye ? smooth(praise / PRAISE[step]) : 0;
        around(g, 0.15, 1.3 + away * 2.5, 1.2 + away * 3, pos, look, 1);
        const between = g.x * 0.45;
        pos.x -= between;
        look.x -= between;
        look.z -= 2;
      }
    }
  }

  /** Blends two camera shots by going round `center` (Tapsi) instead of straight through: from the front to behind the camera circles past. */
  function orbitBlend(
    center: THREE.Vector3,
    aPos: THREE.Vector3,
    aLook: THREE.Vector3,
    bPos: THREE.Vector3,
    bLook: THREE.Vector3,
    k: number,
    pos: THREE.Vector3,
    look: THREE.Vector3,
  ) {
    const ax = aPos.x - center.x;
    const az = aPos.z - center.z;
    const bx = bPos.x - center.x;
    const bz = bPos.z - center.z;
    const from = Math.atan2(ax, az);
    let turn = Math.atan2(bx, bz) - from;
    turn -= Math.round(turn / TAU) * TAU;
    // Nearly opposite: always the same way round, so it never flips between frames.
    if (Math.abs(turn) > Math.PI - 0.25) turn = Math.abs(turn);
    const a = from + turn * k;
    const r = Math.hypot(ax, az) + (Math.hypot(bx, bz) - Math.hypot(ax, az)) * k;
    const y = aPos.y + (bPos.y - aPos.y) * k;
    look.lerpVectors(aLook, bLook, k);
    pos.set(center.x + Math.sin(a) * r, y, center.z + Math.cos(a) * r);
  }

  // The opening: the camera looks over the clearing at the snowball lying in the snow and the snowman's head on its
  // stump, comes close to the head, then turns round and flies back high over the forest, down to Tapsi's front.
  const HEAD_FAR = v3(3.4, 2.4, BALL_Z + 9);
  const HEAD_NEAR = v3(STUMP_X + 1.1, 1.3, BALL_Z + 2.6);
  const HEAD_LOOK = HEAD_REST.clone();
  const flight = new THREE.CatmullRomCurve3([HEAD_NEAR.clone(), v3(0, 9, BALL_Z + 18), v3(0, 14, -15), v3(0, 6.5, 10), v3(0, 3.6, START_Z - 9), v3(0, 0, 0)]);
  /** Seconds into the opening when the camera leaves the snowman's head. */
  const LEAVE = 5.4;
  function openingShot(t: number, g: THREE.Vector3, pos: THREE.Vector3, look: THREE.Vector3) {
    actShot(S.hello, 0, g, tmpA, tmpB);
    flight.points[flight.points.length - 1].copy(tmpA);
    if (t < LEAVE) {
      pos.copy(HEAD_FAR).lerp(HEAD_NEAR, smooth(t / LEAVE));
      look.copy(HEAD_LOOK).lerp(tmpC.set(0, 0.6, BALL_Z + 4.6), 0.5 * (1 - smooth((t - 1) / 3)));
      return;
    }
    flight.getPoint(smooth((t - LEAVE) / (OPENING - LEAVE)), pos);
    // Turning from the head round to the way back (looking along the path), then down onto Tapsi.
    const yaw = Math.PI * (1 - smooth((t - LEAVE) / 1.8));
    const ahead = tmpC.set(Math.sin(yaw), -0.12, Math.cos(yaw)).multiplyScalar(6).add(pos);
    look.copy(HEAD_LOOK).lerp(ahead, smooth((t - LEAVE) / 0.6));
    look.lerp(tmpB, smooth((t - (OPENING - 2)) / 2));
  }

  // --- Kiki ----------------------------------------------------------------
  /**
   * Where Kiki flies in each step, in Tapsi's space (x to its left, z ahead), and how wide its loop round that place
   * is: always on the same side of the way (Tapsi's right until it turns round to us), a good way off and clear of the paws and of what comes, below the boughs and the bird
   * houses, away from the firs and where the step's camera sees it (`companions.test.ts` follows it through the story).
   */
  const KIKI = [
    // Hello: beside Tapsi, below the waving paw.
    { at: v3(-0.95, 1.0, 0.05), loop: 0.3 },
    // Boughs: low beside Zippy and a little ahead, ducking under them with Tapsi.
    { at: v3(-0.9, 0.75, 1.4), loop: 0.4 },
    // Snowballs: on the right, below the bird houses and clear of the snowballs' flight.
    { at: v3(-1.5, 1.6, 1.0), loop: 0.35 },
    // Sitting down past the houses: low and ahead on the right, where the close camera from behind sees it.
    { at: v3(-1.1, 0.8, 2.2), loop: 0.3 },
    // Through the slalom high on the right; standing up low ahead again.
    { at: v3(-0.8, 2.0, 1.5), loop: 0.4 },
    { at: v3(-1.1, 0.8, 2.2), loop: 0.3 },
    // Snowball: ahead on the right, beside the snowball, between it and the camera's side.
    { at: v3(-1.4, 1.3, 1.6), loop: 0.3 },
    // Turned round to us: Kiki stays on the same side of the way, now Tapsi's left – crossing over it flew through the
    // snowman, and beside the snowman it would hide it – up beside the shoulder, clear of the cheering paws.
    { at: v3(1.0, 1.9, -0.3), loop: 0.25 },
    { at: v3(1.0, 1.9, -0.3), loop: 0.25 },
  ];
  /** Kiki doesn't hang still: a slow loop round its place, on its own side of Tapsi always. */
  const kikiLoop = (time: number, size: number, out: THREE.Vector3) =>
    out.set(0.6 * Math.sin(time * 0.43), 0.25 * Math.sin(time * 0.71 + 1), 1.1 * Math.sin(time * 0.29 + 2)).multiplyScalar(size);
  /** Where Kiki waits through the opening: high over the path in front of Zippy, so it flies down to Tapsi through open air. */
  const kikiFar = v3(2.5, 5, START_Z - 6);
  function placeKiki(f: StoryFrame, g: THREE.Vector3) {
    const { step, time } = f;
    const p = parrot.group.position;
    const loop = kikiLoop(time, KIKI[step].loop, new THREE.Vector3());
    // While Zippy turns round in the hooray, Kiki's places are taken as Tapsi faces before and after the turn.
    const yawOf = (s: number) => (s >= S.hooray ? AHEAD - Math.PI : step >= S.hooray ? AHEAD : place.yaw);
    const here = fromTapsi(loop.add(KIKI[step].at), g, yawOf(step), tmpA);
    if (f.opening !== null) {
      p.copy(kikiFar);
    } else if (step === S.hello) {
      p.copy(kikiFar).lerp(here, smooth((f.local - 0.3) / 2.4));
      if (f.act + f.demo > 0) p.y += Math.abs(Math.sin(time * 4.5)) * 0.12;
    } else {
      const before = fromTapsi(kikiLoop(time, KIKI[step - 1].loop, tmpB).add(KIKI[step - 1].at), g, yawOf(step - 1), tmpB);
      p.copy(before).lerp(here, smooth(f.local / 1.5));
    }
    p.y += Math.sin(time * 2.3) * 0.08;
    // At the very end Kiki flies off up over the forest.
    if (step === S.bye) p.lerp(tmpB.set(-8, 12, PUSH_END + 14), smooth((f.praise - 0.3) / 2.5) * 0.5);
    parrot.group.rotation.set(0, Math.atan2(camPos.x - p.x, camPos.z - p.z), 0);
    parrot.flap(time, true);
    if (step === S.hello) {
      // Kiki chirps rarely and softly: once as it comes in, once when Tapsi waves to it.
      for (const at of [TRAVEL[S.hello] + 0.6, LEAD[S.hello] + 1]) if (crossed(f, at)) cue("tweet");
    } else if (step === S.bye && crossed(f, LEAD[S.bye] + 0.5)) cue("tweet");
  }

  // --- The world in step with the movements --------------------------------
  /** The clip time of a step as seen from any frame: before the step -99, after it 99. */
  const clipOf = (f: StoryFrame, step: number) => (f.opening !== null || f.step < step ? -99 : f.step > step ? 99 : f.act + f.demo);

  function updateWorld(f: StoryFrame, g: THREE.Vector3) {
    const { step, time } = f;
    const clip = f.act + f.demo;
    const inOpening = f.opening !== null;
    /** True if this frame passed the moment `c` of the step's clip. */
    const atClip = (c: number) => !inOpening && crossed(f, TRAVEL[step] + c);

    // A bough passes right over the ducked head in every duck, and shakes a little snow down.
    if (step === S.duck) {
      for (let n = 0; n < goes(S.duck); n++) {
        if (!atClip(passTime(n) - 0.35)) continue;
        cue("whoosh");
        flakes.burst(tmpA.set(g.x, BOUGH_BOTTOM + 0.2, boughZ(n)), 14, 0.9, true);
      }
    }
    guide.earsBack = step === S.duck && clip > 0 ? duckDepth(clip) * 0.8 : 0;

    // The snowballs: one flies from the paw to each bird house's door, knocks its snow off, and the bird looks out;
    // the house swings on its cords.
    const throwClip = clipOf(f, S.throw);
    houses.forEach((house, n) => {
      const since = throwClip - hitTime(n);
      house.lump.visible = since < 0;
      house.peek(Math.min(1, Math.max(0, since / 0.6)), time);
      house.group.rotation.x = since > 0 ? 0.22 * Math.exp(-since * 1.8) * Math.sin(since * 6) : 0;
      if (step === S.throw && atClip(hitTime(n))) {
        cue("pop");
        flakes.burst(tmpA.copy(doors[n]).add(v3(0, 0, 0.1)), 22, 1.6, true);
      }
    });
    const n = Math.floor((throwClip - throwTime(0)) / THROW_PERIOD + 1e-6);
    const u = (throwClip - throwTime(Math.max(0, n))) / FLY;
    flying.visible = n >= 0 && n < houses.length && u >= 0 && u < 1;
    if (flying.visible) {
      flying.position.lerpVectors(RELEASE, doors[n], u);
      flying.position.y += Math.sin(u * Math.PI) * ARC;
    }

    // The little firs of the slalom lose their snow as the paw brushes them.
    const curveClip = clipOf(f, S.curves);
    saplings.forEach((sapling, i) => {
      sapling.snow.visible = curveClip < brushTime(i);
      if (step === S.curves && atClip(brushTime(i))) {
        cue("sparkle");
        flakes.burst(tmpA.copy(brushAt[i]).add(v3(0, 0.25, 0)), 26, 1.8, true);
      }
    });

    // The snowball rolls on at every push, growing as it goes, and becomes the snowman's tummy.
    const pushClip = clipOf(f, S.push);
    const pushes = pushClip < 0 ? 0 : rolled(pushClip);
    const r = BALL_START + ((BALL_END - BALL_START) * pushes) / goes(S.push);
    const zippyZ = PUSH_Z - (PUSH_Z - PUSH_END) * (pushes / goes(S.push));
    const ballZ = zippyZ - ballAhead(r);
    big.ball.scale.setScalar(r);
    big.ball.position.set(0, r, ballZ);
    big.ball.rotation.x = -(PUSH_Z - ballAhead(BALL_START) - ballZ) / r;
    if (step === S.push) for (let i = 0; i < goes(S.push); i++) if (atClip((i + ROLL_FROM) * ROLL_PERIOD)) cue("whoosh");

    // The head hops from its stump onto the tummy as Zippy turns round; then the snowman gets its arms and buttons,
    // and waves goodbye with one of them.
    const hop = inOpening || step < S.hooray ? -1 : step > S.hooray ? 2 : (f.local - HOP_AT) / HOP;
    head.position.copy(HEAD_REST).lerp(HEAD_ON, smooth(hop));
    head.position.y += Math.sin(Math.min(1, Math.max(0, hop)) * Math.PI) * 0.9;
    if (step === S.hooray && crossed(f, HOP_AT + HOP)) {
      cue("pop");
      flakes.burst(tmpA.copy(HEAD_ON).add(v3(0, -HEAD_RADIUS, 0)), 20, 1.4, true);
    }
    const dressed = inOpening || step < S.hooray ? 0 : step > S.hooray ? 1 : smooth((f.local - HOP_AT - HOP) / 0.5);
    big.buttons.visible = dressed > 0.01;
    big.buttons.position.set(0, BALL_END, BALL_Z);
    big.buttons.scale.setScalar(BALL_END * dressed);
    arms.forEach((arm, i) => {
      arm.visible = dressed > 0.01;
      const side = i === 0 ? 1 : -1;
      arm.position.set(side * BALL_END * 0.8, BALL_END * 1.45, BALL_Z);
      const wave = i === 0 && step === S.bye ? Math.sin(time * 5) * 0.4 : 0;
      arm.rotation.set(0, i === 0 ? 0 : Math.PI, 0.5 + wave);
      arm.scale.setScalar(dressed);
    });

    // Hooray: confetti when Tapsi has turned round, and again with every other landing.
    if (step === S.hooray) {
      if (atClip(0)) {
        confetti.burst(tmpA.copy(g).add(v3(0, 1.4, 0)), 60, 4.5, true);
        cue("chime");
      }
      for (let i = 0; i * CHEER_PERIOD < clipLength(step); i += 2) {
        if (atClip((i + LANDING) * CHEER_PERIOD)) confetti.burst(tmpA.copy(g).add(v3(0, 1.8, 0)), 14, 3);
      }
    }

    const dt = Math.max(0, Math.min(0.1, time - lastTime));
    lastTime = time;
    confetti.update(dt);
    flakes.update(dt);
  }

  // --- What the paw holds, placed after the pose -----------------------------
  /** A snowball grows in the throwing paw as each go begins, and leaves it at the throw. */
  function holdSnowball(f: StoryFrame) {
    const clip = clipOf(f, S.throw);
    const n = Math.floor(clip / THROW_PERIOD);
    const k = clip - n * THROW_PERIOD < THROW_AT * THROW_PERIOD && n >= 0 && n < houses.length ? smooth((clip - n * THROW_PERIOD) / (0.3 * THROW_PERIOD)) : 0;
    snowball.visible = k > 0.01;
    if (!snowball.visible) return;
    guide.gripPoint("R", snowball.position);
    snowball.scale.setScalar(k);
  }

  return {
    focus,
    update(f) {
      const { step } = f;
      const inOpening = f.opening !== null;
      zippyAt(step, f.local, place);
      setZippy(place);
      const clip = f.act + f.demo;
      const sitting = inOpening ? 0 : step === S.sit ? sitProgress(clip) : step === S.curves ? 1 : step === S.stand ? 1 - sitProgress(clip) : 0;
      const g = rootOn(place, sitting, guide.root.position);
      guide.root.rotation.set(0, place.yaw, 0);
      guide.joy = step >= S.hooray ? smooth(f.local / 1) : f.praise > 0 ? smooth(f.praise / 0.5) * (1 - smooth((f.praise - PRAISE[step] + 0.3) / 0.3)) : 0;

      // Camera: from the last step's shot round to this step's while Zippy glides on.
      if (inOpening) {
        openingShot(f.opening ?? 0, g, camPos, camLook);
      } else {
        actShot(step, f.local, g, camPos, camLook);
        if (step === S.hello) {
          openingShot(OPENING, g, fromPos, fromLook);
        } else {
          actShot(step - 1, sequence.steps[step - 1].seconds + DEMO[step - 1], g, fromPos, fromLook);
        }
        const travel = f.lead - f.demo;
        orbitBlend(g, fromPos, fromLook, camPos, camLook, smooth(f.local / Math.max(1.2, travel)), camPos, camLook);
      }
      // A gentle breathing of the camera, like it is held by hand.
      camPos.x += Math.sin(f.time * 0.6) * 0.03;
      camPos.y += Math.sin(f.time * 0.8) * 0.02;
      camPos.y = Math.max(camPos.y, 0.3);
      stage.camera.position.copy(camPos);
      stage.camera.lookAt(camLook);
      // Lean the view a little with Zippy in the curves.
      if (step === S.curves && clip > 0 && clip < clipLength(step)) stage.camera.rotateZ(Math.sin((clip / LEAN_PERIOD) * TAU) * 0.05);
      focus.copy(g);

      placeKiki(f, g);
      updateWorld(f, g);
      return { walking: false, flash: 0, sitting, bend: 0 };
    },
    afterPose(f) {
      updateMoved(guide.root);
      holdSnowball(f);
    },
    held: () => [snowball, flying],
  };
}

export const WINTER_FOREST: Story = {
  sequence,
  language: LANGUAGE,
  opening: { seconds: OPENING, lines: OPENING_LINES },
  lead: LEAD,
  demo: DEMO,
  praise: PRAISE,
  lines: LINES,
  translations: TRANSLATIONS,
  build,
};
