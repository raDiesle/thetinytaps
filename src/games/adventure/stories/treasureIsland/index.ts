import * as THREE from "three";
import {
  BRUSH_HIT,
  BRUSH_PERIOD,
  CAST_PERIOD,
  castSwing,
  castWindup,
  CRANK_PERIOD,
  DODGE_PASS,
  DODGE_PERIOD,
  DRUM_HIT,
  DRUM_PERIOD,
  HAND_PADDLE_DIP,
  HAND_PADDLE_PERIOD,
  JUMP_LANDING,
  JUMP_PEAK,
  JUMP_PERIOD,
  KEY_PICKUP,
  KEY_TURN,
  keyTurn,
  PULL_PERIOD,
  pulledIn,
  pullReach,
  SHAPE_SECONDS,
  sitProgress,
} from "../../three/clips";
import { GUIDE_SIZE, type Guide } from "../../three/guide";
import { updateMoved } from "../../three/matrices";
import { PADDLE_REACH, TURTLE_BACK, TURTLE_HALF_WIDTH, turtleTop } from "../../three/props";
import { DAY, SUNSET, type Stage } from "../../three/stage";
import type { TargetLanguageId } from "@/content/targetLanguages";
import { crossed, type Cue, type Story, type StoryFrame, type StoryTranslation, type StoryWorld } from "../story";
import {
  APPLE_Z,
  BAY,
  BEACH_Z,
  BOAT_END,
  BOAT_START,
  bridgeTop,
  BROOK_FROM,
  CARRY_PATH,
  CAST_ARC,
  CAST_REACH,
  CHEST_SAND,
  CHEST_Y,
  CHEST_Z,
  COIN_FALL,
  COIN_STAND,
  COINS_PER_TOSS,
  clamp01,
  CRANK_GRIPS,
  CRANK_REACH,
  CRANK_SIDE,
  DOOR_Z,
  DRUMS_Z,
  GATE_LIFT,
  GATE_Z,
  groundHeight,
  JUMP_FROM,
  JUMP_TO,
  KEY_RING,
  KEY_VIEW,
  LAGOON,
  LAGOON_LEVEL,
  LOCK,
  MONKEY_Z,
  PADDLE_REST,
  PADDLE_SAND,
  PARTY,
  RAFT_FROM,
  RAFT_TO,
  RAFT_X,
  RIDDLE_Z,
  ROD_GRIP_L,
  ROD_GRIP_R,
  ROD_LENGTH,
  ROD_DIR,
  ROD_PAW,
  ROD_REST,
  rodElbowL,
  ROLL_LEAD,
  ROLL_BANK_END,
  ROLL_MIDDLE_RADIUS,
  ROLL_RADIUS,
  ROLL_Z,
  SHORE,
  SIT_DROP,
  smooth,
  ROPE_REACH,
  ROPE_TAIL,
  ROPE_TIE,
  ss,
  STOMP_Z,
  SWING_HELD,
  SWING_PARKED,
  SWING_Z,
  TAU,
  TURTLE_FLOAT,
  v3,
  WEB_GAP,
  WEB_STAND,
  ROW_LAND,
  ROW_WATER,
  WEB_Z,
  WINCH_X,
  WINCH_Z,
} from "./layout";
import {
  ACROSS,
  actLength,
  ALONG,
  bumpTime,
  CARRY,
  CAST_LANDS,
  CAST_OUT,
  clipLength,
  DEMO,
  goes,
  ISLAND,
  jumpZ,
  LEAD,
  LEAN_PERIOD,
  LEAP_FROM,
  LEAP_TO,
  HOP_FROM,
  HOP_LAND,
  OPENING,
  OPENING_CUT,
  PADDLE_CARRY,
  PADDLE_GRIP,
  PADDLE_LAY,
  PADDLE_PERIOD,
  PADDLE_TAKE,
  PADDLE_TILT,
  PRAISE,
  REACH_PERIOD,
  REEL,
  REEL_TIME,
  S,
  sequence,
  SWING_PERIOD,
  TRAIL_FROM,
  tossAt,
  TRAIL_TO,
  TRAVEL,
} from "./script";
import { LINES, OPENING_LINES } from "./lines";
import { TRANSLATIONS } from "./translations";
import { type IslandPlan, PLANS } from "./versions";
import { makeWorld } from "./world";

// "Die Schatzinsel": Tapsi stands on the back of Ole, a big sea turtle, greets
// Kiki the parrot and casts a fishing rod (a fish leaps at every cast), sits
// down and paddles with its paws to an island, stands up again on the beach,
// stomps the scorpions on the beach away, hops over the little bridge across
// the brook and bumps a star box with the head at every jump, ducks under a swinging log,
// beats two hanging drums (every beat scares a bird off the path), cranks a
// wooden gate open, steps aside for rolling coconuts,
// dodges the monkeys' nuts in slow motion, picks apples, solves the riddle of
// the stone door, brushes the cobwebs out of the passage behind it, pulls the
// treasure chest ashore and unlocks it with the key Kiki brings – then two crabs
// carry the open chest up the beach behind Ole, Tapsi turns round to it on Ole's back,
// reaches deep into it and throws the coins up, so they rain down all round, turns round to us and
// jumps for joy, and waves goodbye. Every world reaction is timed to the
// guide's clip, so it happens together with the child's movement. Every
// movement stays on the spot: the child in front of the screen never has to
// go forwards. So Tapsi never walks either: Ole carries Tapsi the whole way,
// swimming and crawling from station to station, through the gorge into the
// hidden bay, and at the treasure turns round under Tapsi to face us.
//
// First a red dotted trail draws the way across the island to the chest, like
// on a treasure map. Then we see Tapsi from the front and Tapsi waves to us and
// Kiki, and the camera swings round behind for the fishing. At every station Tapsi first shows
// the movement alone and the child joins in, the same number of times at every
// station's target as the clip hits it. Tapsi faces the island and the camera looks from behind, a
// little raised and to the side where the arms would hide behind the body:
// the child sees what Tapsi sees, and left is left. Over the brook it looks
// from the side, like a jump-and-run game. Where things come at Tapsi (the log,
// the apples above) it looks from right behind the head, the way Tapsi looks.
// After the gold rain Tapsi turns round and celebrates facing us.
//
// Positions along the path are in layout.ts, the props in scenery.ts, putting them
// together in world.ts, the steps and their timing in script.ts; here they move.

const UP = new THREE.Vector3(0, 1, 0);
/** How long after the beat that scared them the birds at the drums chirp (s): the beat is heard first and alone. */
const STARTLE_AFTER = 0.25;
/** How high over Tapsi the camera follows through the gorge. */
const GORGE_CAM = new THREE.Vector3(0, 2.0, 0);

function build(stage: Stage, guide: Guide, cue: (c: Cue) => void, plan: IslandPlan = PLANS.lang): StoryWorld {
  const scene = stage.scene;
  // The steps of the whole story this version plays (versions.ts): every step below is one of `S`.
  const { order, whole, party } = plan;
  /** Where Tapsi stands on the edge of Ole's back to throw the coins, and where the chest stands then: as at the end of the whole story. */
  const coinStand = v3(party.x, 0, party.z - (PARTY.z - COIN_STAND.z));
  const chestSpot = v3(coinStand.x, 0, coinStand.z - (COIN_STAND.z - CHEST_SAND.z));
  /** True if this version plays the step. */
  const has = (step: number) => order.includes(step);
  /** True once a step of this version is over (what it did stays done); a step left out never happens. */
  const past = (step: number, now: number) => has(step) && now > step;
  /** The step played before `step` in this version. */
  const before = (step: number) => order[order.indexOf(step) - 1];
  /** Seconds of a step as this version plays it: longer travel where Ole walks past a station left out. */
  const stepSeconds = (step: number) => sequence.steps[step].seconds - TRAVEL[step] + plan.travel[order.indexOf(step)];
  /** In the shorter versions, seconds into the coins step when Ole has walked up to the chest standing in the way. */
  const arriveAt = (f: StoryFrame) => f.lead - f.demo - 2.6;
  /** Seconds into the coins step when Tapsi steps to the edge of Ole's back, and how long that takes. */
  const hopFrom = (f: StoryFrame) => f.lead - f.demo - (TRAVEL[S.coins] - HOP_FROM);
  const HOP_TIME = HOP_LAND - HOP_FROM;
  stage.setSky(DAY, SUNSET, 0);
  stage.updateReflections();

  const {
    sea,
    clouds,
    turtle,
    paddle,
    parrot,
    scorpions,
    bridge,
    boxes,
    swing,
    rod,
    rodTip,
    bobber,
    line,
    fishes,
    drums,
    beats,
    riddleRounds,
    keyTurns,
    lastTurn,
    birds,
    flock,
    gate,
    rollers,
    monkeys,
    RING_TIMES,
    throws,
    basketAt,
    apples,
    appleBunch,
    REACH_TOP,
    door,
    riddle,
    webGround,
    webs,
    spider,
    raft,
    chest,
    lock,
    key,
    ropeMat,
    crabs,
    spray,
    gold,
    sand,
    porters,
    coins,
    trail,
  } = makeWorld(scene, whole ? undefined : chestSpot.z);
  /** Where each cloud hangs as the story begins; from there it drifts slowly. */
  const cloudsAt = clouds.map((cloud) => cloud.position.x);
  if (!whole) {
    // The chest stands in the way on the path from the start, closed and without a lock: nothing brings it, nobody
    // carries it. Off the raft, which stays out of these versions.
    scene.add(chest.group);
    chest.group.position.set(chestSpot.x, groundHeight(chestSpot.x, chestSpot.z), chestSpot.z);
    chest.group.quaternion.identity();
    lock.group.visible = false;
    for (const crab of porters) crab.group.visible = false;
    updateMoved(chest.group);
  }
  const ropeParts: THREE.Mesh[] = [];

  // --- Helpers -------------------------------------------------------------
  const focus = v3(0, 0, BOAT_START);
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const fromPos = new THREE.Vector3();
  const fromLook = new THREE.Vector3();
  const midPos = new THREE.Vector3();
  const midLook = new THREE.Vector3();
  const spot = new THREE.Vector3();
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const tmpC = new THREE.Vector3();
  const tmpD = new THREE.Vector3();
  const carryPos = new THREE.Vector3();
  const carryLook = new THREE.Vector3();
  const restQ = new THREE.Quaternion();
  const heldQ = new THREE.Quaternion();
  const sideQ = new THREE.Quaternion();
  const lapQ = new THREE.Quaternion();
  const paddleQ = new THREE.Quaternion();
  const paddleRestQ = new THREE.Quaternion();
  const tmpQ = new THREE.Quaternion();
  const basis = new THREE.Matrix4();
  /** How high each blade's tip was over the water in the frame before, to splash once as it dips in. */
  const bladeY = [1, 1];
  let sunsetDone = -1;
  let lastTime = 0;
  let lastOpening = -1;

  /**
   * Ole's place (z) at sea: waiting, swimming to the island while Tapsi paddles with its paws, and up onto the beach in
   * the praise. Ole glides on steadily and surges a little more after every stroke, from when the paw splashes into
   * the water until the next paw reaches out (`HAND_PADDLE_DIP`), so each stroke is seen to push it.
   */
  const boatZ = (step: number, act: number, praise = -1) => {
    if (step < S.paddle) return BOAT_START;
    if (step > S.paddle) return BEACH_Z;
    if (praise > 0) return BOAT_END + (BEACH_Z - BOAT_END) * smooth(praise / 2);
    const clip = act + DEMO[S.paddle];
    if (clip <= 0) return BOAT_START;
    const len = clipLength(S.paddle);
    const half = HAND_PADDLE_PERIOD / 2;
    const strokes = 2 * goes(S.paddle);
    const c = Math.min(clip, len);
    const n = Math.floor(c / half);
    const push = (x: number) => 1 - (1 - clamp01(x)) ** 2;
    const pushed = Math.min(strokes, n + push((c - n * half - HAND_PADDLE_DIP) / (half - HAND_PADDLE_DIP)));
    const k = (c / len) * 0.7 + (pushed / strokes) * 0.3;
    return BOAT_START + (BOAT_END - BOAT_START) * k;
  };

  /**
   * Raft position (z) at a moment of the story: pulled in with the rope from when Tapsi starts to pull,
   * tug by tug as each paw comes back to the body, so it is there when the praise begins.
   */
  const raftAt = (step: number, act: number) => {
    if (step < S.rope) return RAFT_FROM;
    if (step > S.rope) return RAFT_TO;
    const pulls = goes(S.rope);
    const clip = Math.max(0, Math.min(pulls * PULL_PERIOD, act + DEMO[S.rope]));
    return RAFT_FROM + ((RAFT_TO - RAFT_FROM) * pulledIn(clip)) / (2 * pulls);
  };

  /** How far the camera stands from Tapsi, so Tapsi is big: the whole body with the arms up just fills the picture. */
  const frameDistance = () => {
    const cam = stage.camera;
    const v = THREE.MathUtils.degToRad(cam.fov / 2);
    const h = Math.atan(Math.tan(v) * cam.aspect);
    return Math.max(0.95 / Math.tan(v), 0.72 / Math.tan(h));
  };

  /**
   * Right behind Tapsi's head, looking straight ahead the way Tapsi looks, `up` metres up at 4 m ahead:
   * what comes at Tapsi comes at us too. `height` is the camera over Tapsi's feet, `back` how far behind.
   */
  function overHead(at: THREE.Vector3, pos: THREE.Vector3, look: THREE.Vector3, height: number, back: number, up: number) {
    const a = ISLAND + Math.PI;
    pos.set(at.x + Math.sin(a) * back, at.y + height, at.z + Math.cos(a) * back);
    look.set(at.x - Math.sin(a) * 4, at.y + height + up, at.z - Math.cos(a) * 4);
  }

  /**
   * Tapsi standing at `at`, seen from the sea's side (from behind while
   * Tapsi faces the island), big in the middle. `side` turns the camera round
   * towards Tapsi's right (radians), so arms in front of the body still show;
   * `height` raises it to look over Tapsi's shoulders.
   */
  function rear(at: THREE.Vector3, pos: THREE.Vector3, look: THREE.Vector3, side = 0, height = 1.45, far = 1) {
    const d = frameDistance() * far;
    const a = ISLAND + Math.PI + side;
    pos.set(at.x + Math.sin(a) * d, at.y + height, at.z + Math.cos(a) * d);
    look.set(at.x, at.y + 0.75, at.z);
  }

  /** Where Ole carries Tapsi for a step's movement, (x, z). */
  function standAt(step: number): [number, number] {
    switch (step) {
      case S.stand:
        return [0, BEACH_Z];
      case S.stomp:
        return [0, STOMP_Z];
      case S.jump:
        return [0, JUMP_FROM];
      case S.duck:
        return [0, SWING_Z];
      case S.drums:
        return [0, DRUMS_Z];
      case S.gate:
        return [WINCH_X + CRANK_SIDE, WINCH_Z + CRANK_REACH];
      case S.roll:
      case S.rollLeft:
      case S.rollMiddle:
        return [0, ROLL_Z];
      case S.monkeys:
        return [0, MONKEY_Z];
      case S.apples:
        return [0, APPLE_Z];
      case S.riddle:
        return [0, RIDDLE_Z];
      case S.webs:
        return [0, WEB_STAND];
      case S.rope:
      case S.key:
        return [BAY.x, BAY.z];
      case S.hooray:
      case S.coins:
      case S.sitBack:
      case S.bye:
        return [party.x, party.z];
      case S.row:
        return ROW_WATER[ROW_WATER.length - 1];
      default:
        return [SHORE.x, SHORE.z];
    }
  }

  /** Where Ole is when a step's movement is over. */
  const endAt = (step: number): [number, number] => (step === S.jump ? [0, JUMP_TO] : standAt(step));

  /**
   * The way to a step's place: from where the step before ended (up the beach to the scorpions), round
   * the winch after the gate, and from the cobwebs through the gorge down into the bay; past a station a
   * shorter version leaves out, straight on (over the bridge, through the open gate).
   */
  const route = (step: number): [number, number][] =>
    step === S.roll && before(step) === S.gate
      ? [endAt(S.gate), [-0.2, WINCH_Z + CRANK_REACH + 0.1], standAt(S.roll)]
      : step === S.rope
        ? [standAt(S.webs), [0, -19.5], [BAY.x, BAY.z + 1.2], standAt(S.rope)]
        : [endAt(before(step)), standAt(step)];

  /** A point `k` (0..1) of the way along a route, by distance. */
  function along(points: [number, number][], k: number): [number, number] {
    const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    let d = k * lengths.reduce((a, b) => a + b, 0);
    for (const [i, len] of lengths.entries()) {
      if (d <= len || i === lengths.length - 1) {
        const u = len > 0 ? clamp01(d / len) : 1;
        return [points[i][0] + (points[i + 1][0] - points[i][0]) * u, points[i][1] + (points[i + 1][1] - points[i][1]) * u];
      }
      d -= len;
    }
    return points[points.length - 1];
  }
  const routeLength = (points: [number, number][]) => points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);

  /** The sea's waves at (x, z), as the water's shader moves them. */
  const wave = (x: number, z: number, time: number) =>
    Math.sin(x * 0.35 + time * 1.1) * 0.12 + Math.sin(z * 0.28 - time * 0.9) * 0.1 + Math.sin((x + z) * 0.9 + time * 2.0) * 0.035;
  /** The water at (x, z): the sea with its waves, or the lagoon. */
  const waterAt = (x: number, z: number, time: number) => Math.max(wave(x, z, time), Math.hypot(x - LAGOON.x, z - LAGOON.y) < 7.8 ? LAGOON_LEVEL : -Infinity);
  /** Where Ole's belly is at (x, z): on the ground or the bridge, or swimming in the water. */
  const turtleY = (x: number, z: number, time: number) => Math.max(groundHeight(x, z), bridgeTop(x, z), waterAt(x, z, time) - TURTLE_FLOAT);

  /** Where Tapsi's feet are while showing and doing a step's movement, for the cameras: on Ole's back. */
  function actSpot(step: number, f: { local: number; act: number; praise: number }, out: THREE.Vector3) {
    const { act } = f;
    // Rowing away: sitting on Ole as it crawls down into the water and swims out into the bay.
    if (step === S.row || (step === S.bye && has(S.row))) {
      rowPlace(step, f);
      return out.set(rowAt.x, turtleY(rowAt.x, rowAt.z, 0) + TURTLE_BACK - SIT_DROP, rowAt.z);
    }
    if (step <= S.paddle) return out.set(0, TURTLE_BACK - TURTLE_FLOAT - (step >= S.sit ? SIT_DROP : 0), boatZ(step, act));
    // At the end Tapsi stands on Ole's back: at its edge by the chest behind Ole, then in its middle again.
    if (step >= S.coins) {
      const [x, z] = step === S.coins ? [coinStand.x, coinStand.z] : [party.x, party.z];
      return out.set(x, Math.max(groundHeight(party.x, party.z), -TURTLE_FLOAT) + TURTLE_BACK, z);
    }
    const [x, z] = step === S.jump ? [0, jumpZ(act + DEMO[S.jump])] : standAt(step);
    return out.set(x, Math.max(groundHeight(x, z), bridgeTop(x, z), (step >= S.rope && step <= S.key ? LAGOON_LEVEL : 0) - TURTLE_FLOAT) + TURTLE_BACK, z);
  }

  /** How far the bridge gives way under Tapsi's landings (m), `clip` seconds into the jump clip; it springs back. */
  function bridgeDip(clip: number) {
    if (clip < JUMP_LANDING || clip > clipLength(S.jump) + JUMP_PERIOD) return 0;
    const since = (clip - JUMP_LANDING) % JUMP_PERIOD;
    return 0.035 * Math.exp(-since * 7) * Math.cos(since * 22);
  }

  /** How far the crank has turned (whole turns) at a moment of the gate step; the gate follows. */
  const crankTurns = (clip: number) => Math.max(0, clip) / CRANK_PERIOD;

  /** The camera of a step from when Tapsi shows the movement until the praise: position and point looked at. */
  function actShot(step: number, f: { local: number; act: number; demo: number; praise: number; time: number }, pos: THREE.Vector3, look: THREE.Vector3) {
    const at = actSpot(step, f, spot);
    const clip = f.act + DEMO[step];
    switch (step) {
      case S.fish:
        // Behind Tapsi, a little raised and to the side: the rod swings back over us and the float flies out ahead.
        rear(at, pos, look, 0.75, 1.45, 1.3);
        look.set(at.x, at.y + 0.9, at.z - 1.6);
        return;
      case S.hello:
        // Straight in front of Tapsi, Tapsi in the middle of the picture: the waving paw on one side, Kiki
        // fluttering on the other, and the hello is to us too.
        rear(at, pos, look, Math.PI, 1.3, 1.3);
        look.y += 0.05;
        return;
      case S.sit:
      case S.stand:
        // From the left side, where sitting down and getting up show best.
        rear(at, pos, look, -1.15, 1.3, 1.3);
        look.y -= 0.1;
        return;
      case S.paddle:
        // Straight behind Tapsi, as if riding on Ole too: left is left, both paws dip into the water at Ole's sides,
        // and the whole shell shows below.
        rear(at, pos, look, 0, 1.15, 1.25);
        look.y -= 0.25;
        return;
      case S.stomp:
        // Raised and to the side, looking down at the feet and the scorpions.
        rear(at, pos, look, 0.4, 2.0);
        look.y = at.y + 0.3;
        return;
      case S.jump: {
        // From the side, like a jump-and-run game: Tapsi jumps from left to right over the bridge,
        // the boxes above; the camera glides along with the jumps.
        const k = clamp01(clip / clipLength(step));
        const z = JUMP_FROM - 0.9 - (JUMP_FROM - JUMP_TO - 0.4) * (k * 0.7 + smooth(k) * 0.3);
        const d = frameDistance() * 1.45;
        // Up with the far bank at the end, so the boxes stay in the picture.
        pos.set(d, at.y + 1.35, z);
        look.set(0, at.y + 1.3, z - 0.2);
        return;
      }
      case S.duck:
        // Far back behind Tapsi and low, below Tapsi's head, looking up: the whole swing stays in the picture, the
        // log coming down out of the sky in front, over Tapsi's ducked head and up again towards us.
        overHead(at, pos, look, 0.45, 4.2, 1.6);
        return;
      case S.drums:
        // Close behind Tapsi's shoulders in the middle and only a little over the head, looking along the path:
        // both paws and both drums beside the body, and the birds sitting on the path beyond, big. From high up
        // and far back, looking down on the drums, the birds were small behind Tapsi's legs and nobody saw them.
        // Still looking down a little keeps the far island out of the picture, which a phone couldn't draw in
        // time along with the glow (a level look cost a third more draws).
        rear(at, pos, look, 0, 1.45, 1.0);
        look.set(at.x, at.y + 0.8, at.z - 2.4);
        return;
      case S.gate: {
        // Straight behind Tapsi in the middle: the crank turns beside the body on the left, its whole circle in
        // the picture, the gate beyond; then through the open gate.
        const open = smooth(f.praise / 1.6);
        rear(at, pos, look, 0, 1.55, 1.3);
        look.x -= CRANK_SIDE * 0.4 * (1 - open);
        look.x += open * 1.1;
        look.y += 0.3 + open * 0.4;
        return;
      }
      case S.roll:
      case S.rollLeft:
        // Right behind Tapsi in the middle and a little from below, looking up the path where the coconuts come from.
        rear(at, pos, look, 0, 0.55, 1.3);
        look.set(at.x + 0.15, at.y + 1.05, at.z - 2.5);
        return;
      case S.rollMiddle:
        // Close behind Tapsi in the middle and low, at the knees, looking up a little: the big coconut comes down the
        // path straight at us, through between the straddled legs and on below the camera. Further back and higher,
        // as for the other two rounds, it was small between the legs (user feedback, December 2026); closer still, the
        // head left the picture.
        rear(at, pos, look, 0, 0.3, 1);
        look.set(at.x, at.y + 1.05, at.z - 1.2);
        return;
      case S.monkeys:
        // Behind Tapsi, swinging round a little with every nut like a slow-motion film; the monkeys up ahead.
        rear(at, pos, look, 0.2 + Math.sin((clip / LEAN_PERIOD) * TAU) * 0.25, 1.25, 1.0);
        look.set(at.x, at.y + 1.1, at.z - 1.2);
        return;
      case S.apples:
        // Centred behind Tapsi and far back, at chest height: the whole body stretching from Ole's shell up to
        // the paws, the apples clear above them under the bough and the basket on the ground beside Ole. Closer
        // and looking up into the tree, only the stretched arms showed, cut at the waist, and no basket.
        rear(at, pos, look, 0, 1.25, 2.1);
        look.set(at.x - 0.2, at.y + 0.95, at.z - 0.4);
        return;
      case S.riddle:
        // Further back, so the three pictures over the door show above Tapsi.
        rear(at, pos, look, 0.15, 1.2, 1.55);
        look.lerp(tmpB.set(0, groundHeight(0, DOOR_Z) + 3.1, DOOR_Z), 0.6);
        return;
      case S.webs: {
        // Behind Tapsi and raised, so the cobwebs left and right of the head show against the light;
        // once they are gone, up a little to look through the gorge.
        const reveal = smooth(f.praise / 1.6);
        rear(at, pos, look, 0.3, 1.6 + reveal * 0.6, 1.1 + reveal * 0.3);
        look.y = at.y + 1.25;
        look.lerp(tmpB.set(0, at.y + 1.4, DOOR_Z - 3), reveal * 0.6);
        return;
      }
      case S.rope:
        // From the right, so the paws on the rope show beside the body, and looking a little ahead to
        // where the chest comes from.
        rear(at, pos, look, 0.85, 1.9, 1.25);
        look.z -= 0.9;
        return;
      case S.key: {
        // From behind on the right while Kiki brings the key and Tapsi picks it up; for the turning round to
        // Tapsi's right side, level with the key: the ring stands up and lies down as it turns.
        rear(at, pos, look, 0.7, 1.4, 0.9);
        // Where the lock hangs, not the lock itself: opened, it falls into the water, and the camera must not fall with it.
        const keyhole = chest.group.localToWorld(LOCK.clone());
        look.copy(keyhole);
        const k = smooth((f.act + f.demo - KEY_PICKUP + 0.9) / 1.1) * (1 - smooth((f.praise - 0.4) / 1.5));
        look.lerp(keyhole.clone().addScaledVector(KEY_RING, 0.5), k);
        pos.lerp(keyhole.add(KEY_VIEW), k);
        return;
      }
      case S.coins: {
        // Behind Tapsi on the left and high over Ole's shell, so the shell doesn't hide the chest behind
        // it: down into the chest and up with the coins over it.
        pos.set(coinStand.x - 1.9 + Math.sin(f.local * 0.3) * 0.1, at.y + 2.3, coinStand.z + 1.9);
        look.set(coinStand.x - 0.1, at.y + 0.5, coinStand.z - 0.9);
        // Before that, while the chest opens and the crabs carry it up the beach behind Ole; in the shorter
        // versions the chest stands in the way, and the camera comes in from behind while Ole walks up to it.
        const toss = smooth((f.local - HOP_FROM + 0.4) / 1.8);
        if (whole && toss < 1) {
          carryShot(f.local, carryPos, carryLook);
          pos.lerpVectors(carryPos, pos, toss);
          look.lerpVectors(carryLook, look, toss);
        }
        return;
      }
      case S.sitBack:
        // From the beach on Tapsi's left and a little ahead: the crabs bring the paddle up out of the sand to Ole's
        // side, Tapsi turns round to face the way Ole looks and sits down, where sitting down shows best.
        rear(at, pos, look, -0.35, 1.3, 1.35);
        look.y -= 0.05;
        return;
      case S.row: {
        // Straight behind Tapsi, the way Ole swims, as for the paddling at sea: left is left, both blades dip into
        // the water at Ole's sides and the whole shell shows below. In the praise round to the front, where the beach
        // with the open chest and the island lie behind Tapsi (actSpot has just placed Ole: rowAt).
        const { yaw } = rowAt;
        rear(at, pos, look, yaw - ISLAND, 1.15, 1.3);
        look.y -= 0.2;
        const k = smooth((f.praise - 0.3) / 2);
        if (k > 0) {
          rowFront(at, yaw, tmpA, tmpB);
          orbitBlend(at, pos, look, tmpA, tmpB, k, pos, look);
        }
        return;
      }
      case S.hooray:
        // In front: Tapsi has turned round to us and jumps for joy, the gold glittering out of the chest behind.
        rear(at, pos, look, 0.1, 1.5, 1.25);
        look.y += 0.45;
        return;
      case S.bye: {
        // In front; at the end the camera rises and flies back to show the whole island at sunset. Rowed out into the
        // bay, in front of Tapsi out on the water, the beach and the island behind.
        if (whole) {
          rowFront(at, rowAt.yaw, pos, look);
        } else {
          rear(at, pos, look, 0, 1.6, 1.3);
          look.y += 0.6;
        }
        const k = smooth((f.act - actLength(step) + 1.5) / 7);
        if (whole) {
          pos.lerp(tmpA.set(-12, 21, SHORE.z - 26), k);
          look.lerp(tmpA.set(0, 2, 2), k);
        } else {
          // Tapsi in the middle of the island: back over the way it came, looking across the island behind it.
          pos.lerp(tmpA.set(party.x - 12, 21, party.z + 26), k);
          look.lerp(tmpA.set(0, 2, party.z - 16), k);
        }
        return;
      }
      default:
        rear(at, pos, look, 0, 1.6);
    }
  }

  /** In front of Tapsi rowing away, looking back at it: Tapsi and Ole big, the beach with the open chest and the island behind. */
  function rowFront(at: THREE.Vector3, yaw: number, pos: THREE.Vector3, look: THREE.Vector3) {
    rear(at, pos, look, yaw - ISLAND + Math.PI, 1.2, 1.45);
    look.y += 0.3;
  }

  /**
   * While the chest opens and is carried up the beach, `local` seconds into the coins step: first behind
   * Tapsi and above, the opening chest in front; Ole turns round, and we see Tapsi's face; then back and
   * over to the right, so the crabs bringing the chest up the beach show too.
   */
  function carryShot(local: number, pos: THREE.Vector3, look: THREE.Vector3) {
    const at = tmpC.set(PARTY.x, Math.max(groundHeight(PARTY.x, PARTY.z), -TURTLE_FLOAT) + TURTLE_BACK, PARTY.z);
    tmpA.set(at.x - 0.6, at.y + 2.2, at.z + 3.6);
    tmpB.set(RAFT_X - 0.4, at.y + 0.7, RAFT_TO + 0.4);
    const follow = smooth((local - CARRY.off) / 3);
    at.lerp(tmpD.set(CHEST_SAND.x, at.y, CHEST_SAND.z), follow * 0.5);
    rear(at, pos, look, 0.25 - follow * 0.6, 1.3 + follow * 0.4, 1.15 + follow * 0.3);
    const k = smooth((local - 1.2) / 1.6);
    pos.lerpVectors(tmpA, pos, k);
    look.lerpVectors(tmpB, look, k);
  }

  /**
   * Blends two camera shots by going round `center` (Tapsi) instead of
   * straight through: from behind to the front the camera circles past.
   */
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

  /** The camera in the opening: the island from above the sea, then along the trail to the chest; after the cut, Tapsi on Ole at sea from the front. */
  function openingShot(t: number, pos: THREE.Vector3, look: THREE.Vector3) {
    if (t >= OPENING_CUT) {
      const k = smooth((t - OPENING_CUT) / (OPENING - OPENING_CUT));
      pos.set(2.2 - k * 0.6, 3.6 - k * 1.2, BOAT_START - 6.5 + k * 1.5);
      look.set(0, 1, BOAT_START);
      return;
    }
    const head = trail.head(trailAt(t), tmpA);
    // High up like over a map, so the drawn part of the trail shows; closer once it has reached the chest.
    const near = 1 - 0.45 * smooth((t - TRAIL_TO) / 1);
    const into = smooth((t - 0.2) / 1.4);
    pos.set(12, 30, BOAT_START + 24).lerp(tmpB.set(head.x + 2 * near, head.y + 24 * near, head.z + 18 * near), into);
    look.set(0, 0, 12).lerp(tmpB.set(head.x, head.y, head.z - 3), into);
  }

  /** How far the trail is drawn at a moment of the opening, 0..1. */
  const trailAt = (t: number) => smooth((t - TRAIL_FROM) / (TRAIL_TO - TRAIL_FROM));

  /** Which step's place the trail is passing in the opening. */
  function pointingAt(t: number) {
    if (t >= OPENING_CUT) return undefined;
    if (t < TRAIL_FROM) return S.hello;
    const z = trail.head(trailAt(t), tmpA).z;
    const places: [number, number][] = [
      [S.rope, SHORE.z + 1],
      [S.webs, DOOR_Z + 1.5],
      [S.riddle, RIDDLE_Z + 1.5],
      [S.apples, APPLE_Z + 1.5],
      [S.monkeys, MONKEY_Z + 1.5],
      [S.roll, ROLL_Z + 1.5],
      [S.gate, GATE_Z + 1.5],
      [S.drums, DRUMS_Z + 2],
      [S.duck, SWING_Z + 2],
      [S.jump, BROOK_FROM + 1],
      [S.stomp, STOMP_Z + 2],
    ];
    const kept = places.filter(([step]) => has(step));
    // Where the chest stands in the way, the trail ends there.
    if (!whole) kept.unshift([S.coins, chestSpot.z + 1]);
    return kept.find(([, at]) => z < at)?.[0] ?? S.paddle;
  }

  /**
   * Where Ole is, which way it looks, how much it walks and how far through its steps it is, and how
   * far it has turned side on in the bay (0..1), with Tapsi still facing the way.
   */
  const ride = { x: 0, z: 0, yaw: ISLAND, walking: 0, stride: 0, side: 0 };
  /** Ole takes a step every this many metres. */
  const STRIDE = 0.8;
  /** 0 → 1 → 0 over a walk that takes k from 0 to 1: Ole starts and stops its steps softly. */
  const walkingAt = (k: number) => (k > 0 && k < 1 ? ss(0, 0.08, k) * ss(1, 0.9, k) : 0);

  /** The way Ole goes when Tapsi rows away: head first down the beach into the bay, then out into it. */
  const ROW: [number, number][] = [...ROW_LAND, ...ROW_WATER.slice(1)];
  const ROW_LENGTH = routeLength(ROW);
  /** How far along `ROW` (0..1) Ole has crawled down into the water, where the rowing starts. */
  const ROW_SHORE = routeLength(ROW_LAND) / ROW_LENGTH;
  /** Ole side on where Tapsi cheered, its head along the beach: where the rowing away starts. */
  const ROW_YAW = ISLAND - Math.PI * 1.5;
  /** Where Ole is while Tapsi rows away (`rowPlace`), which way it looks and how much it walks. */
  const rowAt = { x: 0, z: 0, yaw: ROW_YAW, walking: 0, stride: 0 };

  /**
   * Ole while Tapsi rows away, at a moment of the row step (or after it, in the goodbye): head first along the beach
   * and down into the water while Tapsi takes up the paddle; then out into the bay, gliding on steadily and surging a
   * little more after every stroke, so each stroke is seen to push it; and on to a stop in the praise.
   */
  function rowPlace(step: number, f: { local: number; act: number; praise: number }) {
    rowAt.walking = 0;
    let e = 1;
    if (step === S.row && f.act < -DEMO[S.row]) {
      const k = clamp01((f.local - 0.2) / (TRAVEL[S.row] - 0.4));
      e = (smooth(k) * 0.5 + k * 0.5) * ROW_SHORE;
      rowAt.walking = walkingAt(k);
    } else if (step === S.row && f.praise < 0) {
      const len = clipLength(S.row);
      const half = PADDLE_PERIOD / 2;
      const strokes = 2 * goes(S.row);
      const c = Math.min(f.act + DEMO[S.row], len);
      const n = Math.floor(c / half);
      const push = (x: number) => 1 - (1 - clamp01(x)) ** 2;
      const pushed = Math.min(strokes, n + push((c - n * half - 0.25) / (half - 0.25)));
      e = ROW_SHORE + (1 - ROW_SHORE) * 0.9 * ((c / len) * 0.6 + (pushed / strokes) * 0.4);
    } else if (step === S.row) {
      e = ROW_SHORE + (1 - ROW_SHORE) * (0.9 + 0.1 * (1 - (1 - clamp01(f.praise / 2.2)) ** 2));
    }
    [rowAt.x, rowAt.z] = along(ROW, e);
    rowAt.stride = ((e * ROW_LENGTH) / STRIDE) * TAU;
    // Facing the way it goes, from the way it stood side on.
    const d = 0.4 / ROW_LENGTH;
    const [ax, az] = along(ROW, Math.max(0, e - d));
    const [bx, bz] = along(ROW, Math.min(1, e + d));
    let turn = Math.atan2(bx - ax, bz - az) - ROW_YAW;
    turn -= Math.round(turn / TAU) * TAU;
    rowAt.yaw = ROW_YAW + turn * ss(0, 0.06, e);
    return rowAt;
  }

  /**
   * Ole carries Tapsi through the story: swimming at sea, up the beach, along
   * the routes between the stations and across the bridge, through the door
   * and the gorge behind it, and in the bay side on at the water's edge; at
   * the treasure it turns round to face us and crawls up the beach.
   */
  function rideAt(f: StoryFrame) {
    const { step } = f;
    const travel = f.lead - f.demo;
    ride.yaw = ISLAND;
    ride.walking = 0;
    ride.stride = 0;
    ride.side = step > S.rope || (step === S.rope && f.act >= -f.demo) ? 1 : 0;
    const go = (points: [number, number][], k: number) => {
      const e = smooth(k) * 0.3 + k * 0.7;
      [ride.x, ride.z] = along(points, e);
      ride.walking = walkingAt(k);
      ride.stride = ((e * routeLength(points)) / STRIDE) * TAU;
      // Facing the way it goes, and round to the island again at the end.
      const [ax, az] = along(points, Math.max(0, e - 0.08));
      const [bx, bz] = along(points, Math.min(1, e + 0.08));
      if (Math.hypot(bx - ax, bz - az) > 1e-3) {
        let turn = Math.atan2(bx - ax, bz - az) - ISLAND;
        turn -= Math.round(turn / TAU) * TAU;
        ride.yaw = ISLAND + turn * ss(0, 0.15, k) * ss(1, 0.8, k);
      }
    };
    if (step <= S.paddle) {
      ride.x = 0;
      ride.z = boatZ(step, f.act, step === S.paddle ? f.praise : -1);
      if (step === S.paddle && f.praise > 0) {
        ride.walking = walkingAt(f.praise / 2);
        ride.stride = ((BOAT_END - ride.z) / STRIDE) * TAU;
      }
    } else if (step === S.stand || step === S.rollLeft || step === S.rollMiddle) {
      // Lying still on the beach while Tapsi gets up, and where the coconuts roll.
      [ride.x, ride.z] = standAt(step);
    } else if (step === S.rope && f.act < -f.demo) {
      // Through the gorge into the light of the bay, and round side on at the water's edge at the end.
      const k = clamp01((f.local - 0.3) / (travel - 0.6));
      go(route(step), k);
      ride.side = ss(0.75, 1, k);
      ride.yaw -= (Math.PI / 2) * ride.side;
    } else if (step === S.rope || step === S.key) {
      // Side on, its head to the right, so the raft comes right up to Tapsi in front.
      [ride.x, ride.z] = standAt(step);
      ride.yaw = ISLAND - Math.PI / 2;
    } else if (step === S.coins && !whole) {
      // Up to the chest standing in the way; there Ole turns side on under Tapsi with a few small steps, as it
      // stands at the end of the whole story, so Tapsi can step to the edge of its back by the chest.
      const arrive = arriveAt(f);
      const way = route(step);
      go(way, clamp01((f.local - 0.3) / (arrive - 0.3)));
      const k = clamp01((f.local - arrive + 0.2) / 1.2);
      if (k > 0) {
        ride.yaw = ISLAND + (Math.PI / 2) * smooth(k);
        ride.walking = walkingAt(k) * 0.6;
        ride.stride = (routeLength(way) / STRIDE + smooth(k) * 1.5) * TAU;
      }
      ride.side = 0;
    } else if (step === S.coins) {
      // Once the lid is open, Ole turns round under Tapsi to face us and crawls up the beach.
      const k = clamp01((f.local - 1.3) / 1.8);
      const e = smooth(k);
      ride.x = BAY.x;
      ride.z = BAY.z + (PARTY.z - BAY.z) * e;
      ride.yaw = ISLAND - Math.PI / 2 - Math.PI * e;
      ride.walking = walkingAt(k);
      ride.stride = e * 5 * TAU;
    } else if (step === S.sitBack) {
      // Still where Tapsi cheered while the crabs bring the paddle; Tapsi turns round from us to face the way Ole looks.
      [ride.x, ride.z] = standAt(step);
      ride.yaw = ROW_YAW;
      ride.side = 1 - smooth((f.local - 0.4) / 1.6);
    } else if (step === S.row || (step === S.bye && has(S.row))) {
      // Rowing away from the island, out into the bay.
      rowPlace(step, f);
      ride.x = rowAt.x;
      ride.z = rowAt.z;
      ride.yaw = rowAt.yaw;
      ride.walking = rowAt.walking;
      ride.stride = rowAt.stride;
      ride.side = 0;
    } else if (step > S.coins) {
      [ride.x, ride.z] = standAt(step);
      ride.yaw = ISLAND - Math.PI * 1.5;
    } else if (f.act < -f.demo) {
      go(route(step), clamp01((f.local - 0.3) / (travel - 0.8)));
    } else if (step === S.jump) {
      // Steadily across the bridge while Tapsi hops on Ole's back.
      const clip = f.act + f.demo;
      ride.x = 0;
      ride.z = jumpZ(clip);
      ride.walking = clip < clipLength(S.jump) ? 0.6 : 0;
      ride.stride = ((JUMP_FROM - ride.z) / STRIDE) * TAU;
    } else {
      [ride.x, ride.z] = standAt(step);
    }
  }

  /** Ole on the water or the ground, tipped with the slope and the waves, rocking a little with its steps. */
  function placeTurtle(f: StoryFrame) {
    rideAt(f);
    const { x, z, yaw } = ride;
    const t = f.time;
    const hx = Math.sin(yaw);
    const hz = Math.cos(yaw);
    const front = turtleY(x + hx * 0.75, z + hz * 0.75, t);
    const back = turtleY(x - hx * 0.75, z - hz * 0.75, t);
    const left = turtleY(x + hz * 0.6, z - hx * 0.6, t);
    const right = turtleY(x - hz * 0.6, z + hx * 0.6, t);
    const ground = Math.max(groundHeight(x, z), bridgeTop(x, z));
    const y = Math.max(turtleY(x, z, t), (front + back) / 2, (left + right) / 2);
    const swimming = clamp01((waterAt(x, z, t) - TURTLE_FLOAT - ground) / 0.15);
    const dip = f.step === S.jump && bridgeTop(x, z) > -Infinity ? bridgeDip(f.act + f.demo) : 0;
    const step = Math.sin(ride.stride) * ride.walking * (1 - swimming);
    turtle.group.position.set(x, y + Math.abs(step) * 0.025 - dip, z);
    turtle.group.rotation.set(Math.atan2(back - front, 1.5), yaw, Math.atan2(left - right, 1.2) + step * 0.03, "YXZ");
    turtle.move(ride.stride, ride.walking, swimming, t);
    updateMoved(turtle.group);
  }

  /** The top of Ole's back at (x, z) in the world, e.g. where something lies on it. */
  function onOle(x: number, z: number, out: THREE.Vector3) {
    turtle.group.worldToLocal(out.set(x, turtle.group.position.y, z));
    out.y = turtleTop(out.x, out.z);
    return turtle.group.localToWorld(out);
  }

  /** The paddle lying along the left side of Ole's shell, the blades flat. */
  function paddleResting(pos: THREE.Vector3, q: THREE.Quaternion) {
    turtle.group.localToWorld(pos.copy(PADDLE_REST));
    return q.copy(turtle.group.quaternion).multiply(ALONG);
  }

  /**
   * Which way the elbows point as the paddle is laid down (body space, the left arm's; the right one's mirrored): out
   * to their own side, forwards and down, so the arms bend round the body, never into it.
   */
  /**
   * The way point between the lap and the paddle's place on Ole's back: up and out to the side, but no nearer the
   * tummy than the lap, so the shaft passes in front of it.
   */
  function overTheSide(lap: THREE.Vector3, rest: THREE.Vector3, out: THREE.Vector3) {
    const forward = tmpD.set(0, 0, 1).applyQuaternion(guide.root.quaternion).setY(0).normalize();
    out.copy(lap).lerp(rest, 0.4);
    out.addScaledVector(forward, Math.max(0, lap.dot(forward) + 0.08 - out.dot(forward)));
    out.y = lap.y + 0.3;
    return out;
  }

  /** The paddle turned end for end about its blades' normal, so it looks the same (`holdPaddle` lays it down so). */
  const TURNED = new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), Math.PI);
  const PADDLE_ELBOW_L = v3(1, -0.6, 0.4);
  const PADDLE_ELBOW_R = v3(-1, -0.6, 0.4);

  /**
   * Only in the long version, before sitting down again: two crabs come up out of the sand beside Ole with the paddle
   * on their backs, carry it to Ole's left side, lift it up onto the shell and dig themselves in again (`PADDLE_CARRY`).
   */
  function carryPaddle(f: StoryFrame) {
    if (!whole || f.step !== S.sitBack || f.opening !== null) return;
    const t = f.local;
    const C = PADDLE_CARRY;
    if (t < C.up || t > C.gone + 0.3) return;
    updateMoved(turtle.group);
    const out = turtle.group.localToWorld(tmpA.copy(PADDLE_SAND).setX(PADDLE_SAND.x + 0.75));
    const beside = turtle.group.localToWorld(tmpB.copy(PADDLE_SAND));
    out.y = groundHeight(out.x, out.z) + 0.32;
    beside.y = groundHeight(beside.x, beside.z) + 0.32;
    const rise = smooth((t - C.up) / (C.risen - C.up));
    const walk = smooth((t - C.risen) / (C.at - C.risen));
    const lift = smooth((t - C.at) / (C.lifted - C.at));
    const dig = smooth((t - C.lifted - 0.1) / (C.gone - C.lifted - 0.1));
    // Up out of the sand on the crabs' backs, carried to Ole's side, and up over the shell's edge onto it.
    const p = paddle.position.lerpVectors(out, beside, walk);
    p.y -= 0.75 * (1 - rise) - (walk > 0 && walk < 1 ? Math.abs(Math.sin(f.time * 9)) * 0.03 : 0);
    if (lift > 0) {
      p.lerp(turtle.group.localToWorld(tmpC.copy(PADDLE_REST)), lift);
      p.y += Math.sin(lift * Math.PI) * 0.25;
    }
    paddle.quaternion.copy(turtle.group.quaternion).multiply(ALONG);
    updateMoved(paddle);
    // Under the paddle's two ends while carrying it; beside Ole they stay where they are while lifting it up, then go.
    const along = tmpD.set(0, 1, 0).applyQuaternion(paddle.quaternion);
    porters.forEach((crab, i) => {
      crab.group.visible = true;
      const at = crab.group.position.copy(lift > 0 ? beside : p).addScaledVector(along, (i ? 1 : -1) * (PADDLE_REACH - 0.35));
      at.y = groundHeight(at.x, at.z) - 0.6 * (1 - rise) - 0.6 * dig;
      crab.group.rotation.y = Math.atan2(turtle.group.position.x - at.x, turtle.group.position.z - at.z);
      crab.dance(f.time * 1.5 + i, 0.3);
    });
    if (crossed(f, C.up)) sand.burst(out, 18, 2);
    if (crossed(f, C.lifted)) cue("knock");
    if (crossed(f, C.lifted + 0.2)) sand.burst(beside, 14, 2);
  }

  /**
   * The paddle in the long version's ending: on Ole's back once the crabs have put it there. Before the rowing Tapsi
   * lifts it onto the lap, the left paw first (it lies on Ole's left); rowing, its shaft runs through both paws, tipped
   * a little more, so the low blade reaches the water and splashes as it dips in; in the praise it goes back across the
   * lap and Tapsi lays it on Ole's back again, the right paw letting go first, so the paws are free to wave goodbye.
   */
  function holdPaddle(f: StoryFrame) {
    const { step, praise } = f;
    paddle.visible = whole && f.opening === null && (step > S.sitBack || (step === S.sitBack && f.local >= PADDLE_CARRY.up));
    // Carried by the crabs (carryPaddle).
    if (!paddle.visible || (step === S.sitBack && f.local < PADDLE_CARRY.lifted)) return;
    updateMoved(guide.root);
    if (step !== S.row) {
      paddleResting(paddle.position, paddle.quaternion);
      updateMoved(paddle);
      return;
    }
    const clip = f.act + f.demo;
    // Across the lap, the blades flat; the paddle's own y (the shaft) to Tapsi's left.
    const lapPos = guide.lap.getWorldPosition(tmpA);
    lapQ.copy(guide.lap.getWorldQuaternion(tmpQ)).multiply(ACROSS);
    const pick = smooth((f.local - PADDLE_TAKE.from) / PADDLE_TAKE.soft);
    const grabL = smooth((f.local - 0.1) / 0.5);
    const grabR = smooth((f.local - (PADDLE_TAKE.from + 0.7)) / 0.5);
    const hold = smooth(clip / 0.7) * (1 - smooth(praise / 0.9));
    const lay = smooth((praise - PADDLE_LAY.from) / PADDLE_LAY.soft);
    const left = guide.gripPoint("L", new THREE.Vector3());
    const right = guide.gripPoint("R", new THREE.Vector3());
    const mid = left.clone().add(right).multiplyScalar(0.5);
    if (lay > 0) {
      // Up and out to the left, over the side of the shell, and down onto it.
      const rest = paddleResting(tmpC, paddleRestQ);
      const over = overTheSide(lapPos, tmpC, tmpB);
      const u = 1 - lay;
      paddle.position
        .set(0, 0, 0)
        .addScaledVector(lapPos, u * u)
        .addScaledVector(over, 2 * u * lay)
        .addScaledVector(tmpC, lay * lay);
      // Turned along Ole only once it is out over the side, its inner end swinging forwards, away from Tapsi: turned
      // the other way round (the paddle looks the same either way) that end swept back through the tummy.
      paddle.quaternion.slerpQuaternions(lapQ, rest.multiply(TURNED), smooth((lay - 0.35) / 0.65));
    } else if (hold > 0) {
      // The shaft runs from paw to paw; tipped a little more than the paws, so the low blade reaches the water.
      // Worked out in Ole's own space, which turns as Ole swims out.
      const shaftAlong = left.clone().sub(right).applyQuaternion(tmpQ.copy(turtle.group.quaternion).invert());
      const flat = Math.hypot(shaftAlong.x, shaftAlong.z);
      let tilt = Math.atan2(shaftAlong.y, flat) * PADDLE_TILT;
      // But never so much that the shaft goes through Ole: on the low side it has to pass over the shell.
      const lowX = (shaftAlong.x / flat) * (tilt > 0 ? -1 : 1);
      if (Math.abs(lowX) > 0.2) {
        const m = turtle.group.worldToLocal(mid.clone());
        let most = Infinity;
        for (const k of [0.3, 0.55, 0.8, 1]) {
          const x = Math.sign(lowX) * TURTLE_HALF_WIDTH * k;
          const toShell = (x - m.x) / lowX;
          if (toShell > 0.05) most = Math.min(most, Math.atan2(m.y - (turtleTop(x, 0) + 0.08), toShell));
        }
        tilt = Math.sign(tilt) * Math.min(Math.abs(tilt), Math.max(0, most));
      }
      const shaft = v3((shaftAlong.x / flat) * Math.cos(tilt), Math.sin(tilt), (shaftAlong.z / flat) * Math.cos(tilt)).applyQuaternion(turtle.group.quaternion);
      // The blades face the way Ole swims.
      const ahead = v3(Math.sin(guide.root.rotation.y), 0, Math.cos(guide.root.rotation.y));
      ahead.addScaledVector(shaft, -ahead.dot(shaft)).normalize();
      paddleQ.setFromRotationMatrix(basis.makeBasis(new THREE.Vector3().crossVectors(shaft, ahead), shaft, ahead));
      // Lifted clear of the thighs while it turns from lying flat to upright.
      paddle.position.lerpVectors(lapPos, mid, hold).y += Math.sin(hold * Math.PI) * 0.1;
      paddle.quaternion.slerpQuaternions(lapQ, paddleQ, hold);
    } else if (pick < 1) {
      // Lifted off Ole's back, turned across while still out over the side, and laid across the lap.
      const rest = paddleResting(tmpC, paddleRestQ);
      const over = overTheSide(lapPos, tmpC, tmpB);
      const u = 1 - pick;
      paddle.position
        .set(0, 0, 0)
        .addScaledVector(tmpC, u * u)
        .addScaledVector(over, 2 * u * pick)
        .addScaledVector(lapPos, pick * pick);
      paddle.quaternion.slerpQuaternions(rest.multiply(TURNED), lapQ, smooth(pick / 0.65));
    } else {
      paddle.position.copy(lapPos);
      paddle.quaternion.copy(lapQ);
    }
    updateMoved(paddle);

    // The paws on the shaft: a shoulder's width apart on the lap, where they are when rowing.
    const along = tmpC.set(0, 1, 0).applyQuaternion(paddle.quaternion);
    const center = paddle.position;
    const letR = smooth((praise - PADDLE_LAY.from) / 0.3);
    const letL = smooth((praise - (PADDLE_LAY.from + PADDLE_LAY.soft) + 0.1) / 0.3);
    const steer = smooth((praise - 0.9) / 0.4);
    for (const [hand, at, lap, weight, elbow] of [
      ["L", left, PADDLE_GRIP, (1 - letL) * grabL, PADDLE_ELBOW_L],
      ["R", right, -PADDLE_GRIP, (1 - letR) * grabR, PADDLE_ELBOW_R],
    ] as const) {
      const s = lap + (at.clone().sub(center).dot(along) - lap) * hold;
      guide.hold(hand, center.clone().addScaledVector(along, s), along, weight, elbow, steer);
    }
    if (crossed(f, LEAD[S.row] + actLength(S.row) + PADDLE_LAY.from + PADDLE_LAY.soft)) cue("knock");

    // A splash whenever a blade dips into the water.
    for (const [i, end] of [1, -1].entries()) {
      const tip = paddle.localToWorld(tmpB.set(0, end * (PADDLE_REACH - 0.15), 0));
      const water = waterAt(tip.x, tip.z, f.time);
      if (hold > 0.9 && bladeY[i] >= 0.12 && tip.y - water < 0.12) {
        spray.burst(v3(tip.x, water + 0.1, tip.z), 22, 3);
        cue("splash");
      }
      bladeY[i] = tip.y - water;
    }
  }

  /**
   * The paddling with the paws: a splash of spray beside Ole wherever a paw comes down into the water, once a stroke
   * (`HAND_PADDLE_DIP`), outside the shell on the paw's own side even where the paw only just reaches past its edge.
   */
  function paddleSplash(f: StoryFrame) {
    if (f.step !== S.paddle || f.opening !== null) return;
    const half = HAND_PADDLE_PERIOD / 2;
    const start = f.lead - f.demo;
    const strokes = 2 * goes(S.paddle);
    for (let n = 0; n < strokes; n++) {
      if (!crossed(f, start + n * half + HAND_PADDLE_DIP)) continue;
      // The right paw first, then the left.
      const paw = guide.gripPoint(n % 2 === 0 ? "R" : "L", tmpA);
      const at = turtle.group.worldToLocal(tmpB.copy(paw));
      at.x = Math.sign(at.x) * Math.max(Math.abs(at.x), TURTLE_HALF_WIDTH + 0.08);
      turtle.group.localToWorld(at);
      spray.burst(v3(at.x, 0.1, at.z), 22, 3);
      cue("splash");
    }
  }

  /**
   * Where the float is now: hanging from the rod's tip, swung out behind it as the rod goes back and snaps
   * forwards, flying out in a high arc from where it let go, on the water by `landing`, or reeled in.
   */
  function floatAt(clip: number, tip: THREE.Vector3, out: THREE.Vector3, time: number) {
    const u = clip / CAST_PERIOD;
    const n = Math.floor(u);
    const k = u - n;
    const casting = clip >= 0 && n < fishes.length;
    // How far the float trails behind the tip: swung back with the rod, and still behind it while the rod
    // snaps forwards, until it lets go.
    const { back } = clip > 0 ? castSwing(clip) : { back: 0 };
    const snap = casting && k >= 0.42 && k < CAST_OUT ? 0.8 : 0;
    const hang = (trail: number) => {
      const yaw = guide.root.rotation.y;
      return out.copy(tip).add(tmpC.set(-Math.sin(yaw) * 0.4 * trail, -0.22 * (1 - 0.5 * trail), -Math.cos(yaw) * 0.4 * trail));
    };
    if (casting && k >= CAST_OUT && k < CAST_LANDS) {
      // Out in a high arc, fast at first and slower as the line holds it back.
      const t = (k - CAST_OUT) / (CAST_LANDS - CAST_OUT);
      const e = 1 - (1 - t) ** 1.6;
      const land = landing(n, tmpB);
      land.y = wave(land.x, land.z, time);
      return hang(0.8 * (1 - t))
        .lerp(land, e)
        .add(tmpC.set(0, 4 * e * (1 - e) * CAST_ARC, 0));
    }
    if (casting && k >= CAST_LANDS && k < REEL) {
      const land = landing(n, out);
      land.y = wave(land.x, land.z, time) + Math.sin(time * 5) * 0.02;
      return land;
    }
    // Reeled in quickly, on into the first moment of the next cast.
    let reeling = -1;
    let r = 0;
    if (casting && k >= REEL) [reeling, r] = [n, (k - REEL) / REEL_TIME];
    else if (clip >= 0 && n >= 1 && n - 1 < fishes.length && k + 1 - REEL < REEL_TIME) [reeling, r] = [n - 1, (k + 1 - REEL) / REEL_TIME];
    if (reeling >= 0) {
      const land = landing(reeling, tmpB);
      land.y = wave(land.x, land.z, time);
      return hang(0)
        .lerp(land, 1 - smooth(r))
        .add(tmpC.set(0, Math.sin(r * Math.PI) * 0.15, 0));
    }
    return hang(Math.max(back, snap));
  }

  /**
   * The line from the rod's tip to the float: nearly straight while the float flies and pulls it, hanging
   * down in a curve once the float lies on the water – never below the water.
   */
  function drawLine(tip: THREE.Vector3, float: THREE.Vector3, sag: number) {
    const pieces = line.children;
    const from = new THREE.Vector3();
    const to = new THREE.Vector3();
    const at = (s: number, v: THREE.Vector3) => {
      v.lerpVectors(tip, float, s);
      v.y = Math.max(v.y - sag * 4 * s * (1 - s), Math.min(float.y, tip.y) - 0.01);
      return v;
    };
    pieces.forEach((piece, i) => {
      at(i / pieces.length, from);
      at((i + 1) / pieces.length, to);
      piece.position.lerpVectors(from, to, 0.5);
      piece.scale.y = Math.max(0.001, from.distanceTo(to));
      piece.quaternion.setFromUnitVectors(UP, to.sub(from).normalize());
    });
  }

  /** Where the float of cast n lands, ahead of Tapsi on the sea. */
  const landing = (n: number, out: THREE.Vector3) => out.set([0.3, -0.5, 0.6, -0.2, 0.1][n % 5], 0, BOAT_START - CAST_REACH - (n % 2) * 0.5);

  /**
   * Which way the right elbow points as the rod is laid down (body space): out to the right and down, so the arm
   * following the rod's end to and from the left side bends round the body instead of flipping into the chest. Taken
   * only while the rod is taken up or laid down; the cast bends as before.
   */
  const ROD_ELBOW_R = v3(-1, -1, 0.2);

  /**
   * The fishing rod lies on Ole's back while Tapsi waves; Tapsi picks it up and holds it in both paws,
   * tipped up, the float on its line. Each cast swings it back sideways over the right shoulder and out
   * ahead, and a fish leaps over the float. After the fishing Tapsi lays the rod down on Ole's back
   * again, where it stays for the rest of the way.
   */
  function holdRod(f: StoryFrame) {
    const { step, praise } = f;
    // Held at the clip's end in the praise, where the rod is in front of the chest: laying it down never starts another swing.
    const clip = Math.min(f.act + f.demo, clipLength(S.fish));
    // Lying on the round shell, it touches it once, halfway along, and is clear of it everywhere else:
    // along the shell's slope there, never through it.
    const shell = (z: number) => turtleTop(ROD_REST.x, z);
    const touch = ROD_REST.z - ROD_LENGTH * 0.4;
    const slope = (shell(touch + 0.01) - shell(touch - 0.01)) / 0.02;
    const onShell = (z: number) => shell(touch) + 0.05 + slope * (z - touch);
    const resting = turtle.group.localToWorld(tmpA.set(ROD_REST.x, onShell(ROD_REST.z), ROD_REST.z));
    const behind = turtle.group.localToWorld(tmpB.set(ROD_REST.x, onShell(ROD_REST.z - 0.6), ROD_REST.z - 0.6));
    restQ.setFromUnitVectors(UP, behind.sub(resting).normalize());
    const fishing = step === S.fish && f.opening === null;
    // Picked up in the travel before the fishing, laid down again in the praise after it.
    const down = fishing ? Math.max(1 - smooth((f.local - 0.7) / 1.0), smooth((praise - 0.2) / 0.8)) : 1;
    const grip = fishing ? smooth((f.local - 0.2) / 0.5) * (1 - smooth((praise - 0.4) / 0.5)) : 0;
    // The left paw takes it up on its own side; the right one takes hold only once it is in front of the chest,
    // and lets go first when it is laid down, so it never reaches across through the body.
    const gripR = grip * smooth((0.45 - down) / 0.3);
    if (down < 1) {
      updateMoved(guide.root);
      // The left paw holds the rod above the right one. Swung back, both paws go over to the right side: the left one
      // first across in front of the chest, low, under the chin, and only once it is beside the head up behind the
      // right shoulder, the arm past the head, never through it; the right paw holds the rod's end lower down in front
      // of the right shoulder. Cast out the left paw is up ahead, then follows the float down.
      const { back, out, follow } = clip > 0 ? castSwing(clip) : { back: 0, out: 0, follow: 0 };
      const rest = Math.max(0, 1 - back - out);
      const { across, up } = castWindup(back);
      const local =
        out > 0
          ? new THREE.Vector3().addScaledVector(ROD_PAW.rest, rest).addScaledVector(ROD_PAW.back, back).addScaledVector(ROD_PAW.out, out)
          : new THREE.Vector3(
              THREE.MathUtils.lerp(ROD_PAW.rest.x, ROD_PAW.back.x, across),
              THREE.MathUtils.lerp(ROD_PAW.rest.y, ROD_PAW.back.y, up),
              THREE.MathUtils.lerp(ROD_PAW.rest.z, ROD_PAW.back.z, back) + 0.06 * Math.sin(Math.PI * back),
            );
      const paw = guide.bodyPoint(local.add(tmpC.set(0, -0.26 * follow, 0.04 * follow)), tmpB);
      // Tipped up and a little forwards; swung back, it points back and out over the right shoulder, nearly level,
      // snapped out it stops high ahead, and then follows the float down until it points nearly level at it. In the
      // body's own space, so it turns with the body.
      const dir = guide
        .bodyPoint(tmpC.set(-ROD_DIR.right(back, follow), ROD_DIR.up(back, follow), ROD_DIR.ahead(back, out, follow)), tmpC)
        .sub(guide.bodyPoint(tmpD.set(0, 0, 0), tmpD))
        .normalize();
      heldQ.setFromUnitVectors(UP, dir);
      const held = paw.addScaledVector(dir, -ROD_GRIP_L);
      if (down > 0) {
        // Taken up round Tapsi's left side, tipped up, outside the body, and only then brought round in front of the
        // chest (laid down the same way back): never straight across through the body.
        const yaw = guide.root.rotation.y;
        const ahead = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
        const left = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
        const beside = guide.bodyPoint(new THREE.Vector3(0.5, 0.05, 0.12), new THREE.Vector3());
        sideQ.setFromUnitVectors(UP, new THREE.Vector3(0, 1, 0).addScaledVector(ahead, 0.25).addScaledVector(left, 0.2).normalize());
        const u = 1 - down;
        rod.position
          .copy(resting)
          .multiplyScalar(down * down)
          .addScaledVector(beside, 2 * u * down)
          .addScaledVector(held, u * u);
        if (u < 0.5) rod.quaternion.slerpQuaternions(restQ, sideQ, smooth(u * 2));
        else rod.quaternion.slerpQuaternions(sideQ, heldQ, smooth(u * 2 - 1));
      } else {
        rod.position.copy(held);
        rod.quaternion.copy(heldQ);
      }
    } else {
      rod.position.copy(resting);
      rod.quaternion.copy(restQ);
    }
    updateMoved(rod);
    if (grip > 0) {
      const along = new THREE.Vector3(0, 1, 0).applyQuaternion(rod.quaternion);
      guide.hold(
        "R",
        rod.position.clone().addScaledVector(along, ROD_GRIP_R),
        along,
        gripR,
        ROD_ELBOW_R,
        fishing ? Math.max(smooth(praise / 0.25), smooth((down - 0.05) / 0.3)) : 0,
      );
      // The left arm reaches across in front of the body: its elbow forwards and down, under the chin.
      guide.hold("L", rod.position.clone().addScaledVector(along, ROD_GRIP_L), along, grip, rodElbowL(clip > 0 ? castSwing(clip).back : 0, tmpD));
    }

    // The float and its line, while fishing.
    const casting = fishing && praise < 0.2 && down < 0.6;
    bobber.visible = line.visible = casting;
    const tip = rodTip.getWorldPosition(new THREE.Vector3());
    if (casting) {
      floatAt(clip, tip, bobber.position, f.time);
      // Slack once the float lies on the water, taut while it flies or is reeled in.
      const k = clip / CAST_PERIOD - Math.floor(clip / CAST_PERIOD);
      const slack = clip > 0 ? smooth((k - CAST_LANDS) / 0.08) * (1 - smooth((k - REEL) / 0.04)) : 0;
      drawLine(tip, bobber.position, 0.05 + slack * 0.35);
    }

    // A fish leaps over the float after every cast: out on one side, in on the other.
    fishes.forEach((fish, n) => {
      const t = (clip / CAST_PERIOD - n - LEAP_FROM) / (LEAP_TO - LEAP_FROM);
      fish.visible = step === S.fish && f.opening === null && t > 0 && t < 1;
      const land = landing(n, tmpB);
      const sea = wave(land.x, land.z, f.time);
      if (fish.visible) {
        fish.position.set(land.x + 0.7 - 1.4 * t, sea - 0.15 + Math.sin(t * Math.PI) * 1.1, land.z - 0.25);
        fish.lookAt(tmpC.copy(fish.position).add(tmpA.set(-1.4, Math.cos(t * Math.PI) * Math.PI * 1.1, 0)));
      }
      if (step !== S.fish) return;
      const at = (k: number) => crossed(f, TRAVEL[S.fish] + (n + k) * CAST_PERIOD);
      if (at(0.45)) cue("whoosh");
      for (const [k, x] of [
        [CAST_LANDS, land.x],
        [LEAP_FROM, land.x + 0.7],
        [LEAP_TO, land.x - 0.7],
      ]) {
        if (at(k)) {
          spray.burst(tmpA.set(x, sea + 0.05, land.z - 0.25), 16, 2);
          cue("splash");
        }
      }
    });
  }

  /**
   * Which way the right elbow points while the paw holds the key (body space): out to the right and down. Left to
   * itself the bend flips from one side of the arm to the other as the ring turns, and one of them goes into the chest.
   */
  const KEY_ELBOW = v3(-1, -1, 0);

  /** While the key turns in the lock, the right paw holds its ring and turns with it. */
  function holdKey(f: StoryFrame) {
    const clip = f.act + f.demo;
    if (f.step !== S.key || !key.visible) return;
    const weight = smooth((clip - KEY_PICKUP + 0.3) / 0.3) * (1 - smooth((clip - lastTurn - 0.1) / 0.4));
    if (weight <= 0) return;
    key.updateMatrixWorld(true);
    const ring = key.localToWorld(new THREE.Vector3(0, 0, -0.19));
    const across = new THREE.Vector3(0, 1, 0).applyQuaternion(key.quaternion);
    guide.hold("R", ring, across, weight, KEY_ELBOW);
  }

  /**
   * Which way the elbows point at the crank (body space): out to their own side and forwards, so an arm reaching
   * across in front of the chest (the left one with the bar on the right, the right one low on the left) bends round
   * the body instead of down and back into it.
   */
  const CRANK_ELBOW_L = v3(1, -0.5, 0.5);
  const CRANK_ELBOW_R = v3(-1, -0.5, 0.5);

  /** Both paws on the level bar of the crank, all the way round, from just before Tapsi starts to turn it. */
  function holdCrank(f: StoryFrame) {
    if (f.step !== S.gate) return;
    const clip = f.act + f.demo;
    const weight = smooth((clip + 0.6) / 0.6) * (1 - smooth((f.praise - 0.3) / 0.6));
    if (weight <= 0) return;
    gate.group.updateMatrixWorld(true);
    const bar = gate.bar.getWorldPosition(new THREE.Vector3());
    const across = new THREE.Vector3(1, 0, 0);
    // Tapsi's right is +x here, facing the island: the bar reaches from the knob over to it.
    guide.hold("L", bar.clone().addScaledVector(across, CRANK_GRIPS.L), across, weight, CRANK_ELBOW_L);
    guide.hold("R", bar.clone().addScaledVector(across, CRANK_GRIPS.R), across, weight, CRANK_ELBOW_R);
  }

  /**
   * Hand over hand on the rope: the pulling paw holds it and comes back to the body while the other goes
   * out open, a little above and beside it, to take hold further on. The rope runs from the chest
   * through the holding paws, past Tapsi's right side and down onto Ole's back, never through the body.
   */
  function holdRope(f: StoryFrame) {
    for (const part of ropeParts) {
      scene.remove(part);
      part.geometry.dispose();
    }
    ropeParts.length = 0;
    const len = actLength(S.rope);
    if (f.step !== S.rope || f.act < -f.demo || f.act >= len + 0.5) return;
    const clip = Math.min(f.act + f.demo, goes(S.rope) * PULL_PERIOD);
    const weight = smooth(clip / 0.3) * (1 - smooth((f.act - len) / 0.4));
    const tie = chest.group.getWorldPosition(new THREE.Vector3()).add(ROPE_TIE);
    // Where the rope passes in front of the belly, and from there straight to the chest.
    const near = guide.hipsPoint(v3(-0.03, 0.27, 0.21), new THREE.Vector3());
    const along = tie.clone().sub(near).normalize();
    // Once the chest is close, the paws stay short of where the rope is tied.
    const span = Math.min(ROPE_REACH * GUIDE_SIZE, Math.max(0, near.distanceTo(tie) - 0.15));
    const zero = guide.hipsPoint(v3(0, 0, 0), new THREE.Vector3());
    const reach = pullReach(clip);
    const held: THREE.Vector3[] = [];
    (["L", "R"] as const).forEach((hand, i) => {
      // Holding on while it comes back to the body (the middle of its period), open while it goes out.
      const k = (clip / PULL_PERIOD + i * 0.5) % 1;
      const grip = ss(0.2, 0.27, k) * ss(0.8, 0.73, k);
      const onRope = near.clone().addScaledVector(along, span * (i ? 1 - reach : reach));
      const open = guide.hipsPoint(v3((i ? -1 : 1) * 0.07, 0.06, 0), new THREE.Vector3()).sub(zero);
      guide.hold(hand, onRope.clone().addScaledVector(open, 1 - grip), along, weight);
      if (grip > 0.5) held.push(onRope.lerp(guide.gripPoint(hand, new THREE.Vector3()), weight));
    });
    held.sort((a, b) => a.distanceTo(tie) - b.distanceTo(tie));
    if (held.length === 0) held.push(near.clone().addScaledVector(along, span * 0.5));
    const tube = (points: THREE.Vector3[], segments: number) => {
      const part = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, false, "centripetal"), segments, 0.03, 6), ropeMat);
      part.castShadow = true;
      scene.add(part);
      ropeParts.push(part);
    };
    // Out to the chest: taut while a paw pulls, sagging a little in between (less when it is short).
    const far = held[0];
    const tug = clamp01((pulledIn(clip + 0.05) - pulledIn(clip)) / 0.1);
    const mid = far.clone().lerp(tie, 0.5);
    mid.y -= (0.05 + 0.2 * (1 - tug)) * clamp01(far.distanceTo(tie) / 3);
    tube([tie, mid, far], 24);
    // Through the paws and off to the right side, down onto Ole's back and lying along it.
    const tail = ROPE_TAIL.map((p, n) => (n < 2 ? guide.hipsPoint(p, new THREE.Vector3()) : guide.root.localToWorld(p.clone())));
    tube([far.clone().addScaledVector(along, 0.1), ...held, ...tail], 32);
  }

  /** How far Tapsi leans forward: picking up and laying down the rod, taking up and laying down the paddle. */
  function bendAt(f: StoryFrame) {
    if (f.opening !== null) return 0;
    const bump = (t: number, from: number, to: number, soft: number) => smooth((t - from) / soft) * (1 - smooth((t - to) / soft));
    if (f.step === S.fish) return 0.3 * (bump(f.local, 0.3, 1.2, 0.4) + bump(f.praise, 0.2, 0.9, 0.4));
    if (f.step === S.row) {
      const take = PADDLE_TAKE.from + PADDLE_TAKE.soft;
      const lay = PADDLE_LAY.from + PADDLE_LAY.soft;
      return 0.2 * (bump(f.local, PADDLE_TAKE.from - 0.1, take - 0.3, 0.4) + bump(f.praise, PADDLE_LAY.from - 0.1, lay - 0.2, 0.4));
    }
    return 0;
  }

  /**
   * Tapsi on Ole's back: standing to wave and fish, sitting down slowly before the paddling, getting up
   * slowly on the beach, and always facing the way Ole carries it.
   */
  function placeGuide(f: StoryFrame) {
    const { step } = f;
    const clip = f.act + f.demo;
    const sitting =
      step === S.sit || step === S.sitBack
        ? sitProgress(clip)
        : step === S.paddle || step === S.row || (step === S.bye && has(S.row))
          ? 1
          : step === S.stand
            ? 1 - sitProgress(clip)
            : 0;
    // The ears fold back flat when the head bumps a star box.
    const bumpNow = step === S.jump ? Math.round((clip - JUMP_PEAK) / JUMP_PERIOD) : -1;
    guide.earsBack = bumpNow >= 0 && bumpNow < boxes.length ? clamp01(1.4 - Math.abs(clip - bumpTime(bumpNow)) / 0.3) : 0;
    // In the bay Ole lies side on, Tapsi across its back facing the water; turning round, Ole turns Tapsi with it.
    turtle.group.localToWorld(guide.root.position.set(0, TURTLE_BACK - SIT_DROP * sitting, 0));
    guide.root.rotation.y = ride.yaw + (Math.PI / 2) * ride.side;
    // At the end Tapsi stays on Ole's back (never jumps off its friend): it steps to the shell's edge by the
    // chest, turning round to it with small steps; for the hooray it turns back to us and steps back into
    // the middle, so seen from the front it stands on Ole, not in the chest behind.
    // Where the chest stands in the way, Tapsi already faces it while Ole turns side on, and only steps forwards.
    const off = step === S.coins ? clamp01((f.local - hopFrom(f)) / HOP_TIME) : step === S.hooray ? 1 - clamp01(f.local / 1.2) : 0;
    if (off > 0) {
      guide.root.position.x += (coinStand.x - guide.root.position.x) * smooth(off);
      guide.root.position.z += (coinStand.z - guide.root.position.z) * smooth(off);
      guide.root.position.y += Math.abs(Math.sin(off * Math.PI * 2)) * 0.06;
      guide.root.rotation.y += Math.PI * smooth(off);
    }
    if (step === S.coins && !whole) guide.root.rotation.y = ISLAND;
    guide.joy = step === S.coins ? smooth((f.local - (whole ? 0.8 : arriveAt(f))) / 0.6) : step > S.coins ? 1 : 0;
    return { sitting };
  }

  /** Where the chest is (world), for the crabs carrying it. */
  const chestAt = new THREE.Vector3();

  /**
   * Before the coins two crabs come up out of the water at the raft, lift the open chest off it onto their
   * backs, carry it up the beach past Ole and set it down in the sand where Tapsi will stand before it;
   * then they dig themselves in. Before that it sits on the raft.
   */
  function placeChest(f: StoryFrame) {
    if (!whole) return;
    const { step, time } = f;
    const h = step === S.coins ? f.local : step > S.coins ? 99 : -1;
    const show = h >= CARRY.up && h < CARRY.gone + 0.6;
    porters.forEach((crab) => {
      crab.group.visible = show;
    });
    if (h < CARRY.lift) {
      chest.group.position.set(0, CHEST_Y, CHEST_Z);
      chest.group.quaternion.identity();
    }
    // The crabs' backs: a little under the water out in the bay, on the sand up the beach.
    const base = (x: number, z: number) => Math.max(groundHeight(x, z), LAGOON_LEVEL - 0.2);
    const onCrate = raft.localToWorld(tmpB.set(0, CHEST_Y, CHEST_Z));
    const [sx, sz] = CARRY_PATH[0];
    const start = tmpC.set(sx, base(sx, sz) + 0.32, sz);
    let k = 0;
    if (h < CARRY.lift) {
      chestAt.copy(start);
    } else if (h < CARRY.off) {
      // Off the crate in a little arc onto the crabs.
      const e = smooth((h - CARRY.lift) / (CARRY.off - CARRY.lift));
      chestAt.lerpVectors(onCrate, start, e);
      chestAt.y += Math.sin(e * Math.PI) * 0.2;
    } else {
      k = clamp01((h - CARRY.off) / (CARRY.down - CARRY.off));
      const [x, z] = along(CARRY_PATH, smooth(k) * 0.3 + k * 0.7);
      const down = smooth((h - CARRY.down) / (CARRY.set - CARRY.down));
      chestAt.set(x, base(x, z) + 0.32 * (1 - down) + (k < 1 ? Math.abs(Math.sin(time * 9)) * 0.03 : 0), z);
    }
    if (h >= CARRY.lift) {
      // Level, whichever way the raft rocks.
      updateMoved(raft);
      chest.group.position.copy(raft.worldToLocal(tmpB.copy(chestAt)));
      chest.group.quaternion.copy(raft.quaternion).invert();
    }
    if (!show) return;
    // Under the chest's two ends while carrying; then out to the sides and down into the sand.
    const rise = smooth((h - CARRY.up) / (CARRY.lift - CARRY.up));
    const leave = smooth((h - CARRY.set) / 0.6);
    const dig = smooth((h - CARRY.gone) / 0.6);
    porters.forEach((crab, i) => {
      const side = i ? 1 : -1;
      const p = tmpB.set(side * (0.35 + leave * 0.7), 0, 0).add(chestAt);
      p.y = base(p.x, p.z) - 0.6 * (1 - rise) - 0.6 * dig;
      crab.group.position.copy(p);
      crab.dance(time * 1.5 + i, 0.3);
    });
  }

  /** The steps after the hooray this version plays, while the sun sets (the long one rows away first). */
  const AFTER_HOORAY: number[] = [S.sitBack, S.row, S.bye].filter(has);
  /** How far the sun has set (0.7..1) in a step after the hooray: a share of the dusk for each. */
  const afterHooray = (step: number, local: number) => {
    const share = 0.3 / AFTER_HOORAY.length;
    return 0.7 + share * (AFTER_HOORAY.indexOf(step) + smooth(local / Math.min(6, stepSeconds(step))));
  };

  /** Where the star boxes float over the jumps, before they fly off. */
  const boxHome = boxes.map((box) => box.group.position.y);

  function updateWorld(f: StoryFrame) {
    const { step, act, time } = f;
    const len = actLength(step);
    const inAct = act >= 0 && act <= len;
    /** Time in the step's clip: from when Tapsi starts to show the movement. */
    const clip = act + f.demo;
    /** True if this frame passed the moment `c` of the step's clip. */
    const travel = f.lead - f.demo;
    const atClip = (c: number) => crossed(f, travel + c);
    updateMoved(guide.root);

    // Scorpions crawl over the sand and up onto Ole's shell, one for every stomp of the clip, straight
    // to a foot at an even pace: they are still crawling when it comes down on them – plopp, flat, and
    // gone in a puff of sand. They live on Ole, so x is Ole's left, which is Tapsi's left here.
    const CRAWL = 1.6;
    scorpions.forEach((sc, n) => {
      const t = clip - sc.land;
      const on = step === S.stomp && f.opening === null && t > -CRAWL && t < 0.6;
      sc.group.visible = on;
      if (!on) return;
      // Even ones come to the left foot, which stamps first.
      const side = n % 2 === 0 ? 1 : -1;
      const footX = side * 0.13 * GUIDE_SIZE;
      const footZ = 0.05;
      const fromX = side * (TURTLE_HALF_WIDTH + 0.55 + (n % 3) * 0.15);
      // From the front half, so they never cross the rod lying behind Tapsi on the left.
      const fromZ = 0.75 - (n % 3) * 0.25;
      const at = (k: number) => [fromX + (footX - fromX) * k, fromZ + (footZ - fromZ) * k] as const;
      const k = Math.min(1, (t + CRAWL) / CRAWL);
      const [px, pz] = at(k);
      const [qx, qz] = at(Math.min(1, k + 0.04));
      sc.group.position.set(px, turtleTop(px, pz), pz);
      // Nose up while climbing the shell's side.
      const climb = Math.atan2(turtleTop(qx, qz) - turtleTop(px, pz), Math.hypot(qx - px, qz - pz) || 1);
      sc.group.rotation.set(-climb, Math.atan2(footX - fromX, footZ - fromZ), 0, "YXZ");
      if (t < 0) sc.walk(time * 1.5 + n);
      const flat = t > 0 ? Math.min(1, t * 10) : 0;
      const gone = 1 - smooth((t - 0.3) / 0.3);
      sc.group.scale.set((1 + flat * 0.45) * gone, (1 - flat * 0.85) * gone, (1 + flat * 0.45) * gone);
      if (atClip(sc.land)) {
        sand.burst(turtle.group.localToWorld(tmpA.set(footX, TURTLE_BACK + 0.05, footZ)), 16, 2.2);
        cue("pop");
      }
    });

    // Over the brook: the bridge gives a little under every landing, and a star comes out of every box the head bumps.
    bridge.position.y = step === S.jump ? -bridgeDip(clip) : 0;
    // Their stars given, the boxes float up into the sky while Tapsi rides on, so they never hang between the
    // camera and the swinging log behind them.
    const flown = step < S.duck ? 0 : step === S.duck ? smooth(f.local / 3) : 1;
    boxes.forEach((box, n) => {
      const since = step === S.jump ? clip - bumpTime(n) : step > S.jump ? 99 : -99;
      box.set(since, time);
      box.group.position.y = boxHome[n] + flown * flown * 9;
      box.group.visible = has(S.jump) && flown < 1;
      if (step === S.jump && atClip(bumpTime(n))) {
        gold.burst(box.group.getWorldPosition(tmpA).add(v3(0, 0.6, 0)), 22, 3);
        cue("knock");
        cue("sparkle");
      }
    });

    // The swinging log waits hooked up in front, so Tapsi can walk in under it. It is let go when Tapsi
    // shows the ducking: one pass right over the head for every duck of the clip, front to back and back
    // again; at the end it is up in front again and is hooked up higher, so Tapsi walks on below it.
    let swingAngle = -SWING_HELD + Math.sin(time * 0.8) * 0.03;
    if (step === S.duck && clip > 0) {
      swingAngle = -SWING_HELD * Math.cos((clip / SWING_PERIOD) * TAU);
      if (clip >= clipLength(step)) swingAngle = -SWING_HELD - (SWING_PARKED - SWING_HELD) * smooth((clip - clipLength(step)) / 1.5);
      for (let n = 0; n * 3 < clipLength(step); n++) if (atClip(0.9 + n * 3)) cue("whoosh");
    } else if (step > S.duck) {
      swingAngle = -SWING_PARKED + Math.sin(time * 0.8) * 0.03;
    }
    swing.pivot.rotation.x = -swingAngle;

    // Drums: beat n comes down on the left drum when even, the right one when odd. The drum bounces
    // and swings, and the nearest little flock on the path on that side startles, hops and flies off the path
    // to that side, over the bushes and away; with the last beat the way is free.
    const beatAt = (n: number) => DRUM_HIT + n * (DRUM_PERIOD / 2);
    for (const side of [0, 1]) {
      let since = -1;
      for (let n = side; n < beats; n += 2) if (step === S.drums && clip >= beatAt(n)) since = clip - beatAt(n);
      drums.set(side, since);
    }
    // The birds chirp a moment after the beat that scared them, softly: with it and at full loudness, the chirp was
    // all a phone played of the drums (user feedback, November 2026).
    for (let n = 0; n < beats; n++) {
      if (step !== S.drums) break;
      if (atClip(beatAt(n))) cue("drum");
      // Only every fourth beat: at every other one it chirped far too often (user feedback, 29 November 2026).
      if (n % 4 === 0 && atClip(beatAt(n) + STARTLE_AFTER)) cue("startle");
    }
    birds.forEach((b, n) => {
      const t = step === S.drums ? clip - beatAt(b.beat) : step > S.drums ? 99 : -1;
      b.group.visible = t < 2.5;
      if (!b.group.visible) return;
      if (t < 0) {
        b.group.position.copy(b.home);
        b.group.rotation.set(0, b.look, 0);
        b.pose(time + n * 0.7, false);
        return;
      }
      // A startled hop on the spot, then up and away sideways, faster and faster.
      const hop = t < 0.18 ? Math.sin((t / 0.18) * Math.PI) * 0.12 : 0;
      const fly = Math.max(0, t - 0.12);
      b.group.position.set(
        b.home.x + b.side * (fly * 1.6 + fly * fly * 1.4),
        b.home.y + hop + fly * 1.5 + fly * fly * 0.5 + Math.sin(fly * 9) * 0.04,
        b.home.z - fly * 0.5,
      );
      // Turned to fly out sideways, nose a little up.
      const turn = smooth(t / 0.25);
      b.group.rotation.set(-0.35 * turn, b.look + ((b.side * Math.PI) / 2 - b.look) * turn, 0, "YXZ");
      b.pose(time, t > 0.08);
    });
    flock.update();

    // The gate: the crank follows Tapsi's paws, and every half turn the gate clicks up a bit.
    // Where a shorter version leaves out the crank, the gate stands open from the start.
    let lift = past(S.gate, step) || !has(S.gate) ? GATE_LIFT : 0;
    let crankAngle = 0;
    if (step === S.gate && clip > 0) {
      const q = crankTurns(clip) * 2;
      const all = crankTurns(clipLength(step)) * 2;
      lift = GATE_LIFT * clamp01((Math.floor(q) + smooth(((q % 1) - 0.2) / 0.5)) / all);
      // Where the clip's paws are on their circle: to Tapsi's left at its start, then up, right and down.
      crankAngle = Math.PI / 2 - (clip / CRANK_PERIOD) * TAU;
      for (let n = 1; n <= all; n++) if (atClip((n * CRANK_PERIOD) / 2 - 0.3)) cue("knock");
      if (atClip(clipLength(step) - 0.2)) cue("rumble");
    }
    gate.set(lift, crankAngle);

    // The monkeys up in the palms drop small coconuts that roll down the path at Tapsi: first right through
    // where it stood (a big step aside), then on its left under the lifted foot, then in the middle between
    // its feet. Each is held up, dropped, bounces and rolls, and passes Tapsi when the step is furthest out.
    const throwing = [0, 0];
    rollers.forEach(({ nut, step: at, n }) => {
      const pass = DODGE_PASS + n * DODGE_PERIOD;
      const dt = clip - pass;
      const on = step === at && f.opening === null && dt > -ROLL_LEAD && dt < 1.2 && pass < clipLength(step);
      nut.visible = on;
      if (!on) return;
      // From the monkey on Tapsi's right (+x) first, from the left one for the left foot, in turns for the middle.
      const side = at === S.roll ? 1 : at === S.rollLeft ? -1 : n % 2 === 0 ? 1 : -1;
      const hand = monkeys[side > 0 ? 1 : 0].hand.getWorldPosition(tmpA);
      const x = at === S.roll ? 0.05 : at === S.rollLeft ? -0.15 * GUIDE_SIZE : 0;
      const radius = at === S.rollMiddle ? ROLL_MIDDLE_RADIUS : ROLL_RADIUS;
      const drop = -ROLL_LEAD + 0.6;
      const land = drop + 0.55;
      // Onto the bank in front of Ole.
      const landAt = tmpB.set(hand.x * 0.6, 0, ROLL_BANK_END - 1.0);
      landAt.y = groundHeight(landAt.x, landAt.z) + radius;
      if (dt < drop) {
        // Held up by the monkey, its arm going back to throw.
        throwing[side > 0 ? 1 : 0] = clamp01((dt + ROLL_LEAD) / 0.5);
        nut.position.copy(hand);
      } else if (dt < land) {
        // Falling, faster and faster.
        const v = (dt - drop) / (land - drop);
        nut.position.lerpVectors(hand, landAt, v);
        nut.position.y = hand.y + (landAt.y - hand.y) * v * v;
      } else {
        // Rolling, steadily, into its lane before it reaches Tapsi and straight on past.
        const u = (dt - land) / -land;
        const speed = (ROLL_Z - landAt.z) / -land;
        const z = u < 1 ? landAt.z + (ROLL_Z - landAt.z) * u : ROLL_Z + speed * dt;
        const nx = x + (landAt.x - x) * (1 - smooth(clamp01(u * 1.3)));
        // Off the bank's edge in a hop over Ole's head and onto the shell.
        const off = (z - ROLL_BANK_END + 0.4) / 1.25;
        const hop = off > 0 && off < 1 ? groundHeight(nx, ROLL_BANK_END - 0.4) + 0.25 * Math.sin(Math.PI * off) : -Infinity;
        const over = Math.max(groundHeight(nx, z), onOle(nx, z, tmpC).y, hop);
        const since = dt - land;
        const bounce = 0.3 * Math.exp(-5 * since) * Math.abs(Math.sin(since * 10));
        nut.position.set(nx, over + radius + bounce, z);
        nut.rotation.set(z / radius, 0, 0);
      }
      if (atClip(pass + land)) cue("knock");
      if (atClip(pass - 0.5)) cue("whoosh");
    });

    // The monkeys throw small coconuts; each flies, in slow motion as it passes, right where Tapsi's head was.
    throws.forEach((th, n) => {
      const pass = LEAN_PERIOD / 4 + n * (LEAN_PERIOD / 2);
      const dt = clip - pass;
      const valid = step === S.monkeys && f.opening === null && pass < clipLength(step) - 0.2;
      // Even: Tapsi leans to its left (-x), the nut comes from the monkey on the right.
      const side = n % 2 === 0 ? 1 : -1;
      const monkey = monkeys[side > 0 ? 1 : 0];
      if (valid && dt > -1.6 && dt < -0.95) throwing[side > 0 ? 1 : 0] = clamp01((dt + 1.6) / 0.65);
      const flying = valid && dt > -1 && dt < 0.7;
      th.nut.visible = flying;
      if (!th.curve) {
        monkey.hand.updateMatrixWorld(true);
        const start = monkey.hand.getWorldPosition(new THREE.Vector3());
        const g = groundHeight(0, MONKEY_Z) + TURTLE_BACK;
        // Through where the head was, close to the head leaning away, and on out to the same side.
        const passAt = v3(side * 0.12, g + 1.25, MONKEY_Z);
        const end = v3(side * 1.2, g + 0.3, MONKEY_Z + 3.5);
        const control = passAt.clone().multiplyScalar(2).sub(start.clone().add(end).multiplyScalar(0.5));
        th.curve = new THREE.QuadraticBezierCurve3(start, control, end);
      }
      // Fast far away, nearly still right at the head: u goes 0 → 0.5 (passing) → 1.
      const u = (d: number) => (d < 0 ? 0.5 - 0.5 * (0.12 * (-d / 1) + 0.88 * (-d / 1) ** 2) : 0.5 + 0.5 * (0.12 * (d / 0.7) + 0.88 * (d / 0.7) ** 2));
      if (flying) {
        th.curve.getPoint(clamp01(u(dt)), th.nut.position);
        th.nut.rotation.set(time * 7, time * 5, 0);
      }
      // Rings in the air behind the nut, like in a slow-motion film.
      th.rings.forEach((ring, i) => {
        const age = dt - RING_TIMES[i];
        ring.visible = valid && age > 0 && age < 0.8;
        if (!ring.visible) return;
        const at = clamp01(u(RING_TIMES[i]));
        th.curve!.getPoint(at, ring.position);
        ring.lookAt(th.curve!.getPoint(Math.min(1, at + 0.01), tmpC));
        ring.scale.setScalar(0.12 + age * 0.45);
        (ring.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - age / 0.8);
      });
      if (valid && atClip(pass - 0.55)) cue("whoosh");
    });
    // Where the chest stands by their palms (the shorter versions), they go on clapping at the treasure.
    const nearTreasure = !whole && step >= S.coins ? (has(S.monkeys) || step > S.coins ? 1 : smooth((f.local - arriveAt(f)) / 0.5)) : 0;
    const monkeysCheer = step === S.monkeys ? smooth(f.praise / 0.5) : nearTreasure;
    monkeys.forEach((m, i) => m.pose(throwing[i], monkeysCheer, time + i));

    // Apples: each reach picks one from the bunch above that paw; it plumps into the basket.
    apples.forEach((ap, n) => {
      const pick = REACH_PERIOD / 4 + n * (REACH_PERIOD / 2);
      // Even: the left paw (Tapsi's left is -x).
      const side = n % 2 === 0 ? -1 : 1;
      const g = groundHeight(0, APPLE_Z) + TURTLE_BACK;
      const hang = tmpA.set(side * REACH_TOP.x, g + REACH_TOP.y + 0.07, APPLE_Z - REACH_TOP.z).add(ap.jitter);
      const slot = tmpB.set(basketAt.x + Math.cos(n * 2.4) * 0.13, basketAt.y + 0.13 + Math.floor(n / 4) * 0.08, basketAt.z + Math.sin(n * 2.4) * 0.13);
      const dt = step === S.apples ? clip - pick : past(S.apples, step) ? 99 : -99;
      ap.stem.visible = dt < 0;
      if (dt < 0) ap.group.position.copy(hang);
      else if (dt < 0.25) (side < 0 ? guide.handL : guide.handR).getWorldPosition(ap.group.position);
      else if (dt < 0.75) {
        const k = (dt - 0.25) / 0.5;
        ap.group.position.lerpVectors(hang, slot, k);
        ap.group.position.y += Math.sin(k * Math.PI) * 0.25;
      } else ap.group.position.copy(slot);
      if (step === S.apples) {
        if (atClip(pick)) cue("pop");
        if (atClip(pick + 0.75)) cue("knock");
      }
    });
    appleBunch.update();

    // The riddle, twice round: the picture of the shape that comes next blinks, and lights up once the
    // shape is made, brighter in the second round.
    const shapes = riddleRounds * 3;
    let solved = past(S.riddle, step) ? shapes : 0;
    for (let i = 0; i < 3; i++) {
      let k = past(S.riddle, step) ? 1 : 0;
      if (step === S.riddle && clip > 0) {
        for (let n = i; n < shapes; n += 3) {
          const from = n * SHAPE_SECONDS;
          const done = from + SHAPE_SECONDS * 0.4;
          if (atClip(done)) {
            tmpA.set((i - 1) * 1.55, groundHeight(0, DOOR_Z) + 4.05, DOOR_Z + 0.9);
            gold.burst(tmpA, 18, 3);
            cue("chime");
          }
          if (clip >= done) {
            k = 0.7 + (0.3 * (Math.floor(n / 3) + 1)) / riddleRounds;
            solved = Math.max(solved, n + 1);
          } else {
            if (clip >= from - 0.5) k = k > 0 ? k - 0.2 + 0.2 * Math.sin(time * 9) : 0.25 + 0.2 * Math.sin(time * 9);
            break;
          }
        }
      }
      riddle.set(i, past(S.webs, step) ? 0.4 : k);
    }

    // With the riddle solved the spiral glows bright and the door sinks into the ground.
    const open = past(S.riddle, step) ? 1 : step === S.riddle ? smooth((f.praise - 0.3) / 2) : 0;
    if (step === S.riddle && crossed(f, f.lead + len + 0.3)) cue("rumble");
    // Light flashes in the doorway while the door sinks and is gone once it is down: through the cobwebs one
    // sees the gorge behind them, not a white wall.
    const shine = step === S.riddle ? Math.sin(open * Math.PI) * 0.8 : 0;
    door.set(open, step === S.riddle ? Math.max((solved / shapes) * 0.3, smooth(f.praise / 0.5)) : open, shine);

    // Cobwebs in the passage: each sweep of a paw tears the front one on its side; it blows away
    // to that side and is gone. The little spider climbs up its thread when the way is free.
    webs.forEach(({ web, home, side }, n) => {
      const torn = BRUSH_HIT + n * (BRUSH_PERIOD / 2);
      const since = step === S.webs ? clip - torn : past(S.webs, step) ? 99 : -99;
      const material = web.material as THREE.MeshBasicMaterial;
      web.visible = since < 0.8 && has(S.riddle) && step >= S.riddle;
      if (!web.visible) return;
      const k = clamp01(since / 0.8);
      web.position.copy(home);
      web.position.x += side * (k * k * 2.2);
      web.position.y += Math.sin(time * 1.3 + n) * 0.02 + k * 0.4;
      web.rotation.set(0, side * k * 1.1, side * k * 0.9);
      // The paw pulls it a little before it tears.
      const tug = since > -0.25 && since < 0 ? Math.sin(((since + 0.25) / 0.25) * Math.PI) : 0;
      web.scale.set(1 - k * 0.5 + tug * 0.08, 1 - k * 0.6, 1);
      material.opacity = 0.85 * (1 - k);
      if (step === S.webs && atClip(torn)) {
        spray.burst(tmpA.copy(home).add(v3(side * 0.4, 0, 0.2)), 10, 1.5);
        cue("whoosh");
      }
    });
    const lastWeb = BRUSH_HIT + (webs.length - 1) * (BRUSH_PERIOD / 2);
    const climb = past(S.webs, step) ? 1 : step === S.webs ? smooth((clip - lastWeb - 0.3) / 1.5) : 0;
    spider.group.visible = has(S.riddle) && step >= S.riddle && climb < 1;
    const hang = 2.0 + TURTLE_BACK + Math.sin(time * 1.6) * 0.05 + climb * 1.6;
    spider.group.position.set(0.05, webGround + hang, WEB_Z - WEB_GAP * 0.5);
    spider.group.rotation.set(0, Math.sin(time * 0.9) * 0.4, 0);
    // The thread goes up to the stone above the door.
    const thread = Math.max(0.02, 3.5 - hang - 0.1);
    spider.thread.scale.y = thread;
    spider.thread.position.y = 0.1 + thread / 2;
    if (step === S.webs && atClip(lastWeb + 0.4)) cue("sparkle");

    // The chest on its raft comes closer with every pull: a tug, its front lifting a little and water
    // splashing up at the front; in between it stops.
    const raftZ = raftAt(step, act);
    const tug = step === S.rope ? clamp01((raftAt(step, act + 0.1) - raftZ) / 0.25) : 0;
    if (step === S.rope) {
      for (let n = 1; n * (PULL_PERIOD / 2) <= goes(step) * PULL_PERIOD; n++) {
        if (atClip(n * (PULL_PERIOD / 2) - 0.45)) {
          cue("splash");
          spray.burst(tmpA.set(RAFT_X, LAGOON_LEVEL + 0.05, raftZ + 0.9), 10, 1.5);
        }
      }
    }
    raft.position.set(RAFT_X, LAGOON_LEVEL + Math.sin(time * 1.4) * 0.03, raftZ);
    raft.rotation.set(-tug * 0.06, 0, Math.sin(time * 1.1) * 0.03);
    // In the opening the chest waits far out in the bay, at the end of the trail.
    raft.visible = whole && (step >= S.webs || f.opening !== null);
    updateMoved(raft);

    // The key: Kiki drops it in front of Tapsi, Tapsi picks it up, puts it in the lock and turns it.
    const [keyX, keyZ] = standAt(S.key);
    const unlocked = step > S.key ? 1 : step === S.key ? smooth((clip - lastTurn) / 0.3) : 0;
    key.visible = step === S.key && f.local > 0.4 && clip < lastTurn + 0.5;
    if (key.visible) {
      // On Ole's back in front of Tapsi's feet.
      const lying = onOle(keyX + 0.15, keyZ - 0.35, new THREE.Vector3()).add(v3(0, 0.03, 0));
      if (f.local < 1.3) {
        // Falling from Kiki's feet.
        const k = clamp01((f.local - 0.9) / 0.4);
        key.position
          .copy(parrot.group.position)
          .add(v3(0, -0.15, 0))
          .lerp(lying, k * k);
        key.rotation.set(0, time * 3, 0);
        if (crossed(f, 1.3)) {
          gold.burst(lying, 14, 2);
          cue("sparkle");
        }
      } else if (clip < 0.75) {
        key.position.copy(lying);
        key.rotation.set(-Math.PI / 2, 0.4, 0);
      } else if (clip < KEY_PICKUP - 0.1) {
        guide.handR.getWorldPosition(key.position);
        key.rotation.set(0, Math.PI, 0);
      } else {
        lock.group.getWorldPosition(key.position);
        // Its ring stands KEY_RING out of the lock towards Tapsi, at the turning paw.
        key.position.z += KEY_RING.z - 0.19;
        key.rotation.set(0, Math.PI, keyTurn(clip) * (Math.PI / 2));
      }
    }
    if (step === S.key) for (let n = 0; n < keyTurns; n++) if (atClip(KEY_PICKUP + n * KEY_TURN + KEY_TURN * 0.45)) cue(n === keyTurns - 1 ? "chime" : "knock");
    lock.open(unlocked);
    // Unlocked, it drops off the chest into the water.
    const drop = step > S.key ? 1 : step === S.key ? clamp01((clip - lastTurn - 0.4) / 0.5) : 0;
    lock.group.position.set(LOCK.x, LOCK.y - drop * drop * 0.9, LOCK.z + drop * 0.1);
    lock.group.visible = whole && drop < 1;
    if (step === S.key && atClip(lastTurn + 0.9)) {
      spray.burst(chest.group.getWorldPosition(tmpA).add(v3(0, 0, 0.6)), 14, 2);
      cue("splash");
    }

    let lid = step > S.coins ? 1.2 : 0;
    if (step === S.coins && !whole) {
      // Standing in the way, it opens as Ole comes up to it, gold glittering out of it, and opens all the way as
      // Tapsi steps up to it.
      const arrive = arriveAt(f);
      lid = smooth((f.local - arrive + 0.4) / 1.2) + 0.2 * smooth((f.local - hopFrom(f) + 0.1) / 0.6);
      if (crossed(f, arrive - 0.2)) cue("chime");
      for (let n = 0; n < 2; n++) {
        if (crossed(f, arrive + n * 1.1)) {
          gold.burst(chest.group.getWorldPosition(tmpA).add(v3(0, 0.9, 0)), 18, 4.5);
          cue("sparkle");
        }
      }
    } else if (step === S.coins) {
      // It opens first, gold glittering out of it, then the crabs carry it; set down in the sand it opens all the way.
      lid = smooth((f.local - 0.6) / 1.2) + 0.2 * smooth((f.local - CARRY.set) / 0.6);
      if (crossed(f, 0.8)) cue("chime");
      for (let n = 0; n < 2; n++) {
        if (crossed(f, 1.0 + n * 1.1)) {
          gold.burst(chest.group.getWorldPosition(tmpA).add(v3(0, 0.9, 0)), 18, 4.5);
          cue("sparkle");
        }
      }
    }
    chest.open(lid);
    placeChest(f);
    carryPaddle(f);
    if (whole && step === S.coins && crossed(f, CARRY.set)) {
      sand.burst(tmpA.set(CHEST_SAND.x, groundHeight(CHEST_SAND.x, CHEST_SAND.z), CHEST_SAND.z), 20, 2);
      cue("knock");
    }
    // At every second jump for joy, at its top, a soft sound; the open chest's gold glows from inside, nothing flies.
    if (step === S.hooray) {
      for (let n = 0; travel + n * 1.6 < f.lead + len; n++) {
        if (crossed(f, travel + 0.4 + n * 1.6)) cue(n % 2 ? "pop" : "sparkle");
      }
    }
    // The coins of every throw fly up out of Tapsi's paws over the chest, spread all round but away from Ole
    // behind Tapsi, spin, and stay lying in the sand close by where they land (or fall back into the chest).
    const sandY = groundHeight(chestSpot.x, chestSpot.z) + 0.006;
    const pawsY = Math.max(groundHeight(party.x, party.z), -TURTLE_FLOAT) + TURTLE_BACK + 1.45;
    let landed = Infinity;
    coins.forEach((coin, i) => {
      const n = Math.floor(i / COINS_PER_TOSS);
      const t = step === S.coins ? clip - tossAt(n) : step > S.coins ? 99 : -1;
      coin.visible = t > 0;
      if (!coin.visible) return;
      const j = i % COINS_PER_TOSS;
      const a = -Math.PI + 0.45 + ((Math.PI - 0.9) * (j + 0.5)) / COINS_PER_TOSS + Math.sin(i * 12.9898) * 0.15;
      const speed = 0.3 + ((i * 7) % 5) * 0.07;
      const rise = 3 + ((i * 3) % 4) * 0.2;
      const from = tmpA.set(coinStand.x, pawsY, coinStand.z - 0.3);
      const flight = (rise + Math.sqrt(rise * rise + 2 * COIN_FALL * (from.y - sandY))) / COIN_FALL;
      const u = Math.min(t, flight);
      coin.position.set(from.x + Math.cos(a) * speed * u, from.y + rise * u - 0.5 * COIN_FALL * u * u, from.z + Math.sin(a) * speed * u);
      coin.rotation.set(t < flight ? u * 11 : 0, i, t < flight ? u * 7 : 0);
      if (j === 0) {
        if (step === S.coins && atClip(tossAt(n))) {
          gold.burst(from, 24, 3.5);
          cue("whoosh");
        }
        if (step === S.coins && atClip(tossAt(n) + flight)) cue("sparkle");
        if (t >= flight) landed = Math.min(landed, t - flight);
      }
    });

    // Crabs come out of the sand at the treasure and wave their claws; they hop whenever the coins come down,
    // and with Tapsi's hoorays.
    const out = step === S.coins ? smooth((f.local - 3) / 1.5) : step > S.coins ? 1 : 0;
    const cheer = step === S.hooray && act > -f.demo && act < len ? Math.abs(Math.sin(((act + f.demo) / 0.8) * Math.PI)) * 0.12 : 0;
    const hop = step === S.coins && landed < 0.6 ? Math.sin((landed / 0.6) * Math.PI) * 0.15 : cheer;
    crabs.forEach((crab, i) => {
      crab.holder.position.y = crab.ground - 0.6 + out * 0.6 + hop * (0.7 + (i % 3) * 0.15);
      crab.holder.visible = whole && step >= S.coins;
      crab.dance(time + i * 0.4, 0.3);
    });

    // Kiki: flies in from the island to be waved at, watches the fishing from
    // a little ahead on the left, leads the way to the beach, then circles Tapsi; brings the key, sits on the chest from the
    // treasure on, and at the end flies off over the bay to be waved goodbye.
    const g = guide.root.position;
    const p = parrot.group.position;
    // Circling ahead of Tapsi, never back towards the camera behind it, where it would fill the picture.
    const around = v3(g.x + Math.cos(time * 1.1) * 1.1, g.y + 2.3 + Math.sin(time * 2.3) * 0.2, g.z - 0.8 + Math.sin(time * 1.1) * 0.6);
    // Beside Tapsi on its left, the other side from the waving right paw, so the two never overlap seen
    // from the front; on this side Kiki stays for the fishing and the paddling too.
    const beside = v3(g.x - 0.8 + Math.sin(time * 1.3) * 0.05, g.y + 1.2 + Math.sin(time * 2.3) * 0.06, g.z + 0.2 + Math.cos(time * 1.3) * 0.08);
    // A little ahead and behind the brook as the camera sees it, below the boxes, showing the way.
    const ahead = v3(g.x - 0.6, g.y + 1.3 + Math.sin(time * 2.3) * 0.12, g.z - 1.2 + Math.sin(time * 1.3) * 0.2);
    // Far out on Tapsi's right and ahead, watching the float: right in the picture of the camera behind Tapsi's right
    // shoulder, clear of the rod's whole swing and the float's arc – in the middle, Kiki looked in front of the rod
    // cast out, though it was further away (user feedback, November 2026).
    const watch = v3(g.x + 1.0 + Math.sin(time * 1.3) * 0.12, g.y + 2.0 + Math.sin(time * 2.3) * 0.1, g.z - 3.4);
    // On the way there it crosses over far ahead of Tapsi, once the camera has come round behind.
    const crossing = v3(g.x + 0.6, g.y + 2.4, g.z - 3.2);
    // High above the bow, leading the way to the island out of the paws' reach, and right of the first star box,
    // which hangs over the beach where Ole lands: in the middle Ole carried Kiki into it.
    const leading = v3(g.x + 1.1 + Math.sin(time * 1.3) * 0.2, g.y + 2.6 + Math.sin(time * 2.3) * 0.15, g.z - 4.5);
    // Beyond the webs on the left, beside the spider hanging in the middle.
    const beyond = v3(g.x - 0.75, g.y + 1.75 + Math.sin(time * 2.3) * 0.08, g.z - 1.1 + Math.sin(time * 1.3) * 0.1);
    // Where something hangs over the way, Kiki never circles over Tapsi, where it flew through it (user feedback,
    // 29 November 2026; `three/companions.test.ts`): it waits beside it, low, clear of everything.
    // Beyond the left end of the swinging log, where neither the log, its leaves nor its ropes ever come.
    const aside = v3(g.x - 2.4, g.y + 1.3 + Math.sin(time * 2.3) * 0.08, g.z - 0.6 + Math.sin(time * 1.3) * 0.15);
    // Left of the apples, below the bough and above the basket: on the right it was under the dancer's box.
    const byApples = v3(g.x - 1.1 + Math.sin(time * 1.3) * 0.08, g.y + 1.5 + Math.sin(time * 2.3) * 0.08, g.z - 0.4);
    // Ahead on the right, high, clear of the star box hanging over the beach (in front of Tapsi it hid behind the
    // fox for the stomping).
    const onRight = v3(g.x + 1.1 + Math.sin(time * 1.3) * 0.1, g.y + 2.0 + Math.sin(time * 2.3) * 0.1, g.z - 1.4);
    // At the gate on Tapsi's right, the other side from the crank, and on this side of the gate until Tapsi is through;
    // then low ahead (`ahead`) through the gate with Tapsi, under the stakes pulled up.
    const atGate = v3(g.x + 1.2, g.y + 1.5 + Math.sin(time * 2.3) * 0.08, Math.max(g.z - 0.3, GATE_Z + 0.6));
    /** Where Kiki is in a step of the walk: circling over Tapsi, or waiting beside it where something hangs over the way. */
    const placeOf = (s: number) =>
      s === S.paddle
        ? leading
        : s === S.stand || s === S.stomp
          ? onRight
          : s === S.jump || s === S.roll
            ? ahead
            : s === S.duck
              ? aside
              : s === S.gate
                ? atGate
                : s === S.apples
                  ? byApples
                  : s === S.webs
                    ? beyond
                    : around;
    const perch = chest.group.getWorldPosition(new THREE.Vector3()).add(v3(0.3, 1.0, 0));
    let flying = true;
    let circling = false;
    if (f.opening !== null || step === S.hello) {
      // Far over the sea in the opening; comes in for the hello.
      const come = step === S.hello && f.opening === null ? smooth((f.local - 0.3) / 2.2) : 0;
      p.set(-5, 7, BOAT_START - 22).lerp(beside, come);
      // A little hop in the air whenever Tapsi waves.
      if (step === S.hello && act + f.demo > 0) p.y += Math.abs(Math.sin(time * 4.5)) * 0.15;
    } else if (step === S.fish || step === S.sit) {
      // Off at once: the rod is taken up round Tapsi's left side, through where Kiki waited for the hello.
      const k = step === S.fish ? smooth(f.local / 1.6) : 1;
      p.copy(beside)
        .multiplyScalar((1 - k) ** 2)
        .addScaledVector(crossing, 2 * k * (1 - k))
        .addScaledVector(watch, k * k);
    } else if (step === S.paddle) {
      p.copy(watch).lerp(leading, smooth(f.local / 2));
    } else if (step === S.key) {
      // Over Tapsi with the key, lets it fall, then circles again.
      // Further ahead than where it lands, so it falls in front of Tapsi's face, never through the muzzle.
      const over = v3(keyX + 0.15, g.y + 1.45 + Math.sin(time * 4) * 0.08, keyZ - 0.8);
      p.copy(around).lerp(over, smooth(f.local / 0.8) * (1 - smooth((f.local - 1.4) / 1.2)));
      circling = f.local > 2.6;
    } else if (step === S.webs) {
      // Waiting to the left beyond the webs, out of the way of the camera close behind Tapsi.
      p.copy(around).lerp(beyond, smooth(f.local / 1.5));
    } else if (step < S.coins) {
      // From where it was in the step kept before: a shorter version leaves steps out.
      const here = placeOf(step);
      circling = here === around;
      p.copy(placeOf(before(step))).lerp(here, smooth(f.local / 2));
    } else if (step === S.bye) {
      const away = v3(1.2 + Math.sin(time * 0.9) * 0.5, 2.5 + Math.sin(time * 1.7) * 0.25, SHORE.z - 5 + party.z - PARTY.z + Math.cos(time * 0.9) * 0.5);
      if (has(S.row)) {
        // Rowed out into the bay: Kiki flies out from the chest to Tapsi to say goodbye, and flutters beside it on its right.
        const yaw = guide.root.rotation.y;
        away.set(g.x - Math.cos(yaw) * 1.1 + Math.sin(yaw) * 0.6, g.y + 1.5 + Math.sin(time * 1.7) * 0.15, g.z + Math.sin(yaw) * 1.1 + Math.cos(yaw) * 0.6);
      }
      const k = smooth((f.local - 0.3) / 3);
      // Up first, then away: straight off the chest it flew through the open lid behind it.
      const up = tmpB.copy(perch).add(v3(0.8, 1.5, 0));
      p.copy(perch)
        .multiplyScalar((1 - k) ** 2)
        .addScaledVector(up, 2 * k * (1 - k))
        .addScaledVector(away, k * k);
      flying = k > 0.02;
    } else {
      // Where the chest stands in the way, onto it only once Ole is there and its lid is open: before, it flew through the lid.
      const settle = step === S.coins ? smooth((f.local - (whole ? 1 : arriveAt(f) + 0.2)) / 1.5) : 1;
      p.copy(around).lerp(perch, settle);
      flying = settle < 0.95;
      // Hopping on the chest with joy.
      p.y += Math.abs(Math.sin(time * 6)) * 0.12;
    }
    // Looking at Tapsi, except while circling; sitting on the chest it looks at us.
    const face = circling
      ? Math.atan2(-Math.sin(time * 1.1), Math.cos(time * 1.1))
      : flying
        ? Math.atan2(g.x - p.x, g.z - p.z)
        : Math.atan2(camPos.x - p.x, camPos.z - p.z);
    parrot.group.rotation.set(0, face, 0);
    parrot.flap(time, flying || step >= S.coins);
    if (step === S.hello) {
      // Kiki chirps rarely and softly (user feedback, 29 November 2026): once as it comes in, once when Tapsi waves to it.
      for (const at of [TRAVEL[S.hello] + 0.6, LEAD[S.hello] + 1]) if (crossed(f, at)) cue("tweet");
    } else if (step === S.bye) {
      if (crossed(f, LEAD[S.bye] + 0.5)) cue("tweet");
    } else if (step === S.key && crossed(f, 0.6)) cue("tweet");

    // Sunset during the coins, the hooray and the goodbye.
    const dusk =
      step === S.coins
        ? smooth(f.local / stepSeconds(S.coins)) * 0.45
        : step === S.hooray
          ? 0.45 + clamp01(f.local / (stepSeconds(S.hooray) + DEMO[S.hooray])) * 0.25
          : step > S.hooray
            ? afterHooray(step, f.local)
            : 0;
    stage.setSky(DAY, SUNSET, dusk);
    const band = Math.floor(dusk * 4);
    if (band !== sunsetDone) {
      sunsetDone = band;
      stage.updateReflections();
    }

    // The opening: the trail draws itself to the chest, which sparkles when it gets there.
    const opening = f.opening ?? OPENING;
    trail.show(opening < OPENING_CUT ? trailAt(opening) : 0);
    if (lastOpening < TRAIL_TO + 0.2 && opening >= TRAIL_TO + 0.2 && opening < OPENING_CUT) {
      gold.burst(chest.group.getWorldPosition(tmpA).add(v3(0, 0.9, 0)), 40, 5);
      cue("chime");
    }
    lastOpening = opening;

    // By the story's clock, not a bit per frame: the same second shows the same sky on every screen and in a video.
    for (const [i, cloud] of clouds.entries()) cloud.position.x = cloudsAt[i] + Math.sin(i) * 0.12 * time;
    sea.time.value = time;
    const dt = Math.max(0, Math.min(0.1, time - lastTime));
    lastTime = time;
    spray.update(dt);
    gold.update(dt);
    sand.update(dt);
    return inAct;
  }

  /** A frame of this version as a frame of the whole story: its step as one of `S`. */
  const full = (f: StoryFrame): StoryFrame => (whole ? f : { ...f, step: order[f.step] });

  return {
    focus,
    update(frame) {
      const f = full(frame);
      placeTurtle(f);
      const { sitting } = placeGuide(f);
      updateWorld(f);

      // Camera: follow the walk from behind, then come round to where the
      // step's movement shows best before Tapsi shows it.
      const g = guide.root.position;
      const travel = f.lead - f.demo;
      if (f.opening !== null) {
        openingShot(f.opening, camPos, camLook);
      } else if (f.step === S.hello) {
        actShot(f.step, f, camPos, camLook);
        openingShot(OPENING, fromPos, fromLook);
        orbitBlend(g, fromPos, fromLook, camPos, camLook, smooth(f.local / travel), camPos, camLook);
      } else {
        actShot(f.step, f, camPos, camLook);
        const prev = before(f.step);
        const prevEnd = {
          local: stepSeconds(prev) + DEMO[prev],
          act: actLength(prev) + PRAISE[prev],
          demo: DEMO[prev],
          praise: PRAISE[prev],
          time: f.time,
        };
        actShot(prev, prevEnd, fromPos, fromLook);
        midPos.copy(fromPos);
        midLook.copy(fromLook);
        // Not at sea or on the beach before the walk: there the camera swings round Tapsi, e.g. from the
        // greeting in front to behind for the fishing.
        const chase = travel >= 3 && f.step > S.stand && f.step !== S.sitBack && f.step !== S.row && (f.step !== S.coins || !whole);
        if (chase && f.step === S.rope) {
          // In the narrow gorge close behind Tapsi, the way it looks, so the camera never goes into the rock.
          tmpC.set(Math.sin(guide.root.rotation.y), 0, Math.cos(guide.root.rotation.y));
          tmpA.copy(g).addScaledVector(tmpC, -3).add(GORGE_CAM);
          tmpB.copy(g).addScaledVector(tmpC, 3).add(UP);
          midPos.lerpVectors(fromPos, tmpA, smooth(f.local / 1.2));
          midLook.lerpVectors(fromLook, tmpB, smooth(f.local / 1.2));
        } else if (chase) {
          // A chase camera behind the fox while it walks.
          tmpA.set(g.x + 0.9, g.y + 2.4, g.z + 4.6);
          tmpB.set(g.x, g.y + 1.0, g.z - 3);
          orbitBlend(g, fromPos, fromLook, tmpA, tmpB, smooth(f.local / 1.2), midPos, midLook);
        }
        // Into the chest's opening as quickly as before, though the coins' travel is long.
        const settle = chase ? smooth((f.local - (travel - 1.5)) / 1.6) : smooth(f.local / Math.max(1.2, Math.min(travel, 2.5)));
        orbitBlend(g, midPos, midLook, camPos, camLook, settle, camPos, camLook);
      }
      // A gentle breathing of the camera, like it is held by hand.
      camPos.x += Math.sin(f.time * 0.6) * 0.03;
      camPos.y += Math.sin(f.time * 0.8) * 0.02;
      // Never below the ground (the low camera under the swinging log).
      camPos.y = Math.max(camPos.y, groundHeight(camPos.x, camPos.z) + 0.2);
      stage.camera.position.copy(camPos);
      stage.camera.lookAt(camLook);
      // Lean the view with the fox while dodging the monkeys' nuts.
      if (f.step === S.monkeys && f.act + f.demo > 0 && f.act < actLength(f.step)) {
        stage.camera.rotateZ(Math.sin(((f.act + f.demo) / LEAN_PERIOD) * TAU) * 0.06);
      }
      focus.copy(guide.root.position);

      // Only the cut from the map to the sea; everywhere else the camera travels with Tapsi.
      const pointing = f.opening !== null ? pointingAt(f.opening) : undefined;
      const flash = f.opening !== null ? Math.max(0, 1 - Math.abs(f.opening - OPENING_CUT) / 0.5) : 0;
      return {
        // Ole walks; Tapsi never does.
        walking: false,
        flash,
        sitting: f.opening !== null ? 0 : sitting,
        bend: bendAt(f),
        // The step of this version whose place the map shows.
        pointing: pointing === undefined ? undefined : order.indexOf(pointing),
      };
    },
    afterPose(frame) {
      const f = full(frame);
      paddleSplash(f);
      holdPaddle(f);
      holdRod(f);
      holdCrank(f);
      holdKey(f);
      holdRope(f);
    },
    held: () => [rod, paddle, key, gate.bar, ...ropeParts],
  };
}

/**
 * A shorter version of the story: only the steps of its plan, each as long as in the whole story but for the
 * travel before it. At the chest standing in the way Tapsi says nothing of crabs bringing it.
 */
function version(plan: IslandPlan): Story {
  const { order } = plan;
  const own = <T extends { situation?: string }>(lines: T[]) =>
    order.map((step) => (step === S.coins ? { ...lines[step], situation: undefined } : lines[step]));
  // The translations fill in as a language's texts arrive (translations.ts), so each is picked when it is asked for.
  const picked = new Map<StoryTranslation, StoryTranslation>();
  const translations = new Proxy<Partial<Record<TargetLanguageId, StoryTranslation>>>(
    {},
    {
      get(_, language) {
        const all = TRANSLATIONS[language as TargetLanguageId];
        if (!all) return undefined;
        let t = picked.get(all);
        if (!t) {
          t = { ...all, steps: own(all.steps) };
          picked.set(all, t);
        }
        return t;
      },
    },
  );
  return {
    sequence: {
      ...sequence,
      steps: order.map((step, i) => ({ ...sequence.steps[step], seconds: sequence.steps[step].seconds - TRAVEL[step] + plan.travel[i] })),
    },
    opening: { seconds: OPENING, lines: OPENING_LINES },
    lead: order.map((step, i) => plan.travel[i] + DEMO[step]),
    demo: order.map((step) => DEMO[step]),
    praise: order.map((step) => PRAISE[step]),
    lines: own(LINES),
    translations,
    build: (stage, guide, cue) => build(stage, guide, cue, plan),
  };
}

export const TREASURE_ISLAND: Story = {
  sequence,
  opening: { seconds: OPENING, lines: OPENING_LINES },
  lead: LEAD,
  demo: DEMO,
  praise: PRAISE,
  lines: LINES,
  translations: TRANSLATIONS,
  build,
  versions: { kurz: version(PLANS.kurz), normal: version(PLANS.normal) },
};
