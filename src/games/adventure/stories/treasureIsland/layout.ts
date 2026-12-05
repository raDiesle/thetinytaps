import * as THREE from "three";
import { GUIDE_SIZE } from "../../three/guide";
import { TURTLE_BACK, TURTLE_HALF_WIDTH } from "../../three/props";

// Island layout along the path (x ≈ 0), from the sea at +z to the bay at -z:
// beach 31.5 · brook 25.4 · swinging log 21 · drums 15.5 · gate 10.5 ·
// rolling coconuts 6.6 · monkeys 2.4 · apple tree -1.4 · stone door in the
// cliff -9.9 with the cobwebs behind it · hidden bay with the chest around -30.
//
// Shared by the scenery and the story: ground height, positions along the path, small maths helpers.

export const TAU = Math.PI * 2;
export const clamp01 = (k: number) => Math.max(0, Math.min(1, k));
export const smooth = (k: number) => {
  const c = clamp01(k);
  return c * c * (3 - 2 * c);
};
/** Smoothstep that also works with edge0 > edge1. */
export const ss = (edge0: number, edge1: number, x: number) => smooth((x - edge0) / (edge1 - edge0));
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export const LAGOON = new THREE.Vector2(0, -30);
export const LAGOON_LEVEL = 0.34;

/** Island ground height at (x, z); below 0 is under the sea. */
export function groundHeight(x: number, z: number) {
  const dx = x / 28;
  const dz = (z + 4) / 42;
  const theta = Math.atan2(dz, dx);
  const r = Math.hypot(dx, dz) / (1 + 0.05 * Math.sin(3 * theta) + 0.035 * Math.sin(5 * theta + 2) + 0.02 * Math.sin(9 * theta + 1));
  let h = -1.4 + 2.3 * ss(1.08, 0.78, r);
  h += 0.18 * Math.sin(x * 0.31 + 1) * Math.sin(z * 0.23) * ss(1.0, 0.7, r) * ss(1.5, 4, Math.abs(x));
  // The brook across the path.
  h -= 0.85 * Math.exp(-(((z - 25.4) / 1.25) ** 2)) * ss(1.0, 0.85, r);
  // The hill with its cliff, cut through by a narrow gorge where the door is.
  const hill = 8 * ss(-8.6, -10.6, z) * ss(-22, -18, z) * ss(17, 9, Math.abs(x));
  h += hill * ss(1.5, 2.7, Math.abs(x)) * (1 + 0.08 * Math.sin(x * 0.9) * Math.sin(z * 0.7));
  // The hidden bay behind the hill.
  h -= 2.4 * ss(8.5, 5.5, Math.hypot(x - LAGOON.x, z - LAGOON.y));
  // A bank across the path in front of Ole's head at the rolling coconuts, nearly as high as Ole's back.
  h += ROLL_BANK * ss(ROLL_BANK_END - 1.7, ROLL_BANK_END - 1.1, z) * ss(ROLL_BANK_END, ROLL_BANK_END - 0.4, z) * ss(2.4, 1.8, Math.abs(x));
  return h;
}

/** True where trees and bushes may grow: on land, off the path and away from the stations. */
export function freeSpot(x: number, z: number) {
  const h = groundHeight(x, z);
  if (h < 0.7) return false;
  if (Math.abs(x) < 4 && z > -12) return false;
  if (Math.abs(z - 25.4) < 2.5) return false;
  if (Math.hypot(x - LAGOON.x, z - LAGOON.y) < 9.5) return false;
  if (Math.abs(x) < 3.5) return false;
  // Where the camera stands behind Tapsi at the winch, and beside the brook.
  if (x > -7 && x < 1 && z > 10 && z < 17) return false;
  if (x > 0 && x < 10 && z > 20 && z < 30) return false;
  return true;
}

/** Water or ground at (x, z), whichever is higher: where the trail lies. */
export function surface(x: number, z: number) {
  let y = Math.max(groundHeight(x, z), 0.02);
  if (Math.abs(z - 25.4) < 1.8) y = Math.max(y, 0.44);
  y = Math.max(y, bridgeTop(x, z));
  if (Math.hypot(x - LAGOON.x, z - LAGOON.y) < 7.8) y = Math.max(y, LAGOON_LEVEL + 0.02);
  return y;
}

/** Where things happen; z along the path. */
export const BOAT_START = 62;
/**
 * How long the fishing rod is, where along it the left paw (above) and the right paw (at the end) hold it, how far
 * ahead the float lands and how high its arc goes on the way: far out, so the big swing has a big throw.
 */
export const ROD_LENGTH = 1.25;
export const ROD_GRIP_L = 0.27;
export const ROD_GRIP_R = 0.08;
export const CAST_REACH = 5.6;
export const CAST_ARC = 1.7;
/**
 * Where the left paw, the upper one on the rod, is in Tapsi's body space (x to its left, y up from the waist, z ahead)
 * while it holds the rod in front of the chest, swung back behind the right shoulder (beside the neck, clear of the
 * head) and cast out high ahead. Both paws go over to the right for the wind-up, the left one on top.
 */
export const ROD_PAW = { rest: v3(-0.04, 0.24, 0.32), back: v3(-0.26, 0.6, 0), out: v3(-0.06, 0.62, 0.34) };
/** Which way the rod points (body space, to Tapsi's right, up and ahead) as it is swung back, cast out and followed through. */
export const ROD_DIR = {
  right: (back: number, follow: number) => 0.12 + back * 0.95 - follow * 0.08,
  up: (back: number, follow: number) => 1 - 0.6 * back - 0.8 * follow,
  ahead: (back: number, out: number, follow: number) => 0.3 - back * 1.2 + out * 0.6 + follow * 0.75,
};
/**
 * Where the left elbow points (body space) while that arm holds the rod: down while the rod is in front of the chest
 * or cast out, forwards as the paw goes behind the right shoulder, so the arm crosses in front, under the chin, and
 * never through chest or head (`collisions.*.test.ts` measures the arms too).
 */
export const rodElbowL = (back: number, out: THREE.Vector3) => out.set(0.25, -1 + back, 0.1 + 0.9 * back);
/** How many short pieces the fishing line is drawn of, so it can sag in a curve. */
export const LINE_PIECES = 12;
/** Where the rod lies on Ole's back after the fishing (Ole's own space, x to Ole's left): along its left side, behind Tapsi. */
export const ROD_REST = v3(0.5, 0, -0.05);
export const BOAT_END = 35;
/** Where Ole has crawled up the beach after the paddling, with Tapsi still on its back. */
export const BEACH_Z = 32.2;
/** On the beach, where the scorpions come. */
export const STOMP_Z = 31.5;
export const BROOK_FROM = 27.3;
/** The little wooden bridge: where it starts and ends (z), half its width (Ole walks over it), the top of its deck at the ends and how much higher it arches in the middle. */
export const BRIDGE_FROM = BROOK_FROM + 0.75;
export const BRIDGE_TO = BRIDGE_FROM - 4.9;
/**
 * Ole walks from the sand before the bridge over it to the other bank while Tapsi hops on its back:
 * far enough that a box hangs over every jump with room between them.
 */
export const JUMP_FROM = BRIDGE_FROM + 2.35;
export const JUMP_TO = BRIDGE_TO - 0.15;
export const BRIDGE_HALF = 0.98;
const BRIDGE_END = 0.87;
export const BRIDGE_ARCH = 0.12;
/** How high above where Tapsi stands the star boxes float: the head just reaches them at the top of a jump. */
export const BOX_ABOVE = 1.88;
export const SWING_Z = 21;
/** The log hangs right over Tapsi and swings through above the head, from the front towards us and back. */
export const SWING_PIVOT_Z = SWING_Z;
/** How far up in front the log waits (rad), and where it is hooked up afterwards, out of the way. */
export const SWING_HELD = 0.77;
export const SWING_PARKED = 1.1;
export const DRUMS_Z = 15.5;
/** Where the beating paw comes down (measured on the drum clip), from Tapsi: x to Tapsi's left; and how wide the drums are. */
export const DRUM_HAND = v3(0.49, 0.73, 0.44).multiplyScalar(GUIDE_SIZE);
export const DRUM_RADIUS = 0.15;
/** How many birds every drum beat scares off the path together. */
export const BIRDS_PER_BEAT = 2;
/** How much bigger than `makeBird` draws them the birds at the drums are, to be seen beside Tapsi from behind. */
export const BIRD_SCALE = 3;
/** About how far behind Tapsi the drums' camera stands (m), on a wide screen: the birds sit clear of Tapsi and the drums from there. */
export const DRUMS_CAMERA_BACK = 2;

/**
 * Where bird n at the drums sits on the path, relative to Tapsi at the drums: a little flock for every beat, on
 * the side of its drum (even beats on Tapsi's left, -x), the nearest first. They sit well ahead and out to the
 * side as the camera close behind Tapsi's shoulders sees them, beside the drums and the body and never behind
 * them (right behind Tapsi, seen from high up, they were hidden by its legs and the drums). `r` gives the jitter.
 */
export function drumBirdSpot(n: number, r: () => number) {
  const beat = Math.floor(n / BIRDS_PER_BEAT);
  const inFlock = n % BIRDS_PER_BEAT;
  const side = beat % 2 === 0 ? -1 : 1;
  const ahead = 2.3 + Math.floor(beat / 2) * 0.35 + inFlock * 0.2 + r() * 0.15;
  const x = side * (DRUMS_CAMERA_BACK + ahead) * (0.3 + inFlock * 0.09 + r() * 0.04);
  return { beat, side, x, ahead };
}
/**
 * The wooden gate across the path; half its opening, and how high it rises: its stakes' feet end well above
 * the tips of Tapsi's ears on Ole's back (2.2 m over the ground), so Tapsi rides through without touching it.
 */
export const GATE_Z = 10.5;
export const GATE_HALF = 1.3;
export const GATE_LIFT = 2.7;
/** How high the beam over the gate is: above the stakes' tips when the gate is up, so they never go into it. */
export const GATE_BEAM = GATE_LIFT + 2.5;
/**
 * How far in front of Tapsi, how far to its left and how high the crank turns (measured on the clip): Tapsi
 * stands beside it, so the camera straight behind sees its whole big circle beside the body. The body goes
 * along (down at the bottom, up on the toes at the top), so the paws stay on its handle.
 */
export const CRANK_REACH = 0.38 * GUIDE_SIZE;
export const CRANK_SIDE = 0.4;
const CRANK_HEIGHT = 0.88 * GUIDE_SIZE;
export const CRANK_ARM = 0.3 * GUIDE_SIZE;
/** The winch beside the gate on the left, its crank beside Tapsi on Ole's back, where Ole stands clear of the gate's post. */
export const WINCH_X = -2.55 - CRANK_SIDE;
export const WINCH_Z = GATE_Z + 0.35;
/**
 * The knob sticking out of the crank towards Tapsi, and the long level bar on it that both paws hold: it
 * reaches from the knob over to Tapsi's right, in front of Tapsi's chest, and the paws hold it this far
 * from the knob (m).
 */
export const CRANK_KNOB = 0.12;
export const CRANK_BAR = 0.6;
export const CRANK_GRIPS = { L: 0.28, R: 0.48 };
/** The crank's axle above the ground: Tapsi turns it standing on Ole's back. */
export const CRANK_Y = TURTLE_BACK + CRANK_HEIGHT;
/** How far behind the crank the winch's post stands: beyond Ole's head. */
export const WINCH_POST = 1.15;
export const ROLL_Z = 6.6;
/**
 * The bank in front of Ole where the coconuts land and roll down at Tapsi: this high, so the camera low
 * behind Tapsi sees them over Ole's shell all the way; it ends just before Ole's head (z), and the
 * coconuts hop from its edge over the head onto the shell. It starts behind where Ole stands at the monkeys.
 */
export const ROLL_BANK = 0.38;
export const ROLL_BANK_END = ROLL_Z - 1.6;
/** How big the rolling coconuts are: small enough to roll under Tapsi's lifted foot. */
export const ROLL_RADIUS = 0.11;
/**
 * How big the coconuts rolling between Tapsi's feet are: bigger, so they are plainly seen from the low camera behind
 * Tapsi (user feedback, December 2026), yet clear of the straddled legs (`treasureIsland.test.ts` measures the gap).
 */
export const ROLL_MIDDLE_RADIUS = 0.2;
/** Seconds from when a monkey holds a coconut up until it rolls past Tapsi. */
export const ROLL_LEAD = 3;
export const MONKEY_Z = 2.4;
export const APPLE_Z = -1.4;
export const DOOR_Z = -9.9;
/** A step back from the door, so the three pictures above it show. */
export const RIDDLE_Z = DOOR_Z + 3;
/** In the doorway where the door was, the cobwebs in front within reach of the sweeping paws. */
export const WEB_STAND = DOOR_Z + 0.15;
/** The cobwebs behind the door: layers one behind the other, each with a left and a right half, one layer for every go of the brush clip. */
export const WEB_Z = DOOR_Z - 0.3;
export const WEB_GAP = 0.1;
export const SHORE = v3(0, 0, -21.8);
/** How deep Ole's belly is under the water while swimming (m). */
export const TURTLE_FLOAT = 0.25;
/** How much lower Tapsi's feet are than Ole's back while sitting on it, legs stretched out forwards (see sitDown in player.ts): so the bottom and the heels just touch the shell. */
export const SIT_DROP = 0.015;
/** In the bay Ole swims at the water's edge, side on, with Tapsi on its back facing the water. */
export const BAY = v3(0.3, 0, -23);
/** Where the lock hangs on the chest (the chest's own space), and where the turning paw is, from Tapsi. */
export const LOCK = v3(0, 0.62, 0.45);
const KEY_HAND = v3(-0.08, 0.91, 0.53).multiplyScalar(GUIDE_SIZE);
/**
 * The camera for the key turn, from the lock: level with the key on Tapsi's right, side on, so the ring is
 * seen standing up and lying down as it turns, the paw on it and the chest beside it.
 */
export const KEY_VIEW = v3(1.9, 0.25, 0.2);
/** Where the key's ring is when it is in the lock, from the lock (it sticks out of it towards Tapsi). */
export const KEY_RING = v3(0, 0.05, 0.36);
/** Where the lock is from Tapsi: a key's length beyond the turning paw, so the key never reaches into Tapsi's body. */
const KEY_LOCK = v3(KEY_HAND.x, KEY_HAND.y - KEY_RING.y, KEY_HAND.z + KEY_RING.z);
export const RAFT_FROM = -35;
/** Where the rope is tied to the chest, from the chest. */
export const ROPE_TIE = v3(0, 0.4, 0.45);
/** How far along the rope the paws reach out from the belly (fox units). */
export const ROPE_REACH = 0.26;
/**
 * Where the pulled-in rope goes after the paws: past Tapsi's right side, clear of the body (the first two
 * from the hips), then down onto Ole's back and along it (from Tapsi's feet), all in fox units.
 */
export const ROPE_TAIL = [v3(-0.22, 0.22, 0.17), v3(-0.3, -0.05, 0.08), v3(-0.36, 0.03, 0.02), v3(-0.42, 0.03, -0.4)];
/** Pulled in to Ole's side, the chest right in front of Tapsi: x so the lock is at the turning paw, z just clear of the shell. */
export const RAFT_TO = BAY.z - TURTLE_HALF_WIDTH - 1.12;
export const RAFT_X = BAY.x - KEY_LOCK.x - LOCK.x;
/**
 * The chest on its crate at the near end of the raft (the raft's own space): high enough that the
 * lock is where Tapsi's paw turns the key, standing on Ole's back, and close enough to reach.
 */
export const CHEST_Y = TURTLE_BACK - TURTLE_FLOAT + KEY_LOCK.y - LOCK.y;
export const CHEST_Z = BAY.z - KEY_LOCK.z - LOCK.z - RAFT_TO;
/** Where Tapsi celebrates, facing us: Ole has turned round and crawled up the beach. */
export const PARTY = v3(BAY.x, 0, BAY.z + 1.9);
/**
 * At the end Tapsi stays on Ole's back (it never jumps off its friend): it steps here, to the edge of the shell
 * towards the bay (Ole lies side on, so world z runs across its back), and turns round to the bay …
 */
export const COIN_STAND = v3(PARTY.x, 0, PARTY.z - 0.45);
/** … before the open chest the crabs set down in the sand right behind Ole, its front to Tapsi and the lid open away, so the paws reach down into it. */
export const CHEST_SAND = v3(COIN_STAND.x, 0, COIN_STAND.z - 0.8);
/** The way the crabs carry the chest from the raft (x, z): out past Ole on the right and up the beach. */
export const CARRY_PATH: [number, number][] = [
  [RAFT_X + 1.3, CHEST_Z + RAFT_TO + 0.3],
  [CHEST_SAND.x + 0.2, CHEST_SAND.z - 0.8],
  [CHEST_SAND.x, CHEST_SAND.z],
];
/**
 * Where the paddle lies on Ole's back in the long version's ending (Ole's own space): along the left side of the shell,
 * low, the side away from the chest, where the crabs lift it up from the sand and Tapsi's left paw finds it.
 */
export const PADDLE_REST = v3(0.55, 0.47, -0.1);
/** Where the crabs carry the paddle before lifting it onto the shell (Ole's own space): in the sand beside its left side. */
export const PADDLE_SAND = v3(1.15, 0, -0.1);
/**
 * The way Ole goes when Tapsi rows away from the island (x, z): from where Tapsi cheered, head first along the beach
 * and down into the bay (while Tapsi takes up the paddle), …
 */
export const ROW_LAND: [number, number][] = [
  [PARTY.x, PARTY.z],
  [-1.3, -21.4],
  [-2.6, -22.3],
  [-3.3, -23.5],
];
/** … then swimming out into the bay with every stroke, the beach with the open chest falling behind. */
export const ROW_WATER: [number, number][] = [
  [-3.3, -23.5],
  [-3.6, -25.3],
  [-3.1, -27.3],
  [-2.1, -29.1],
];
/** Coins at every throw at the end; they fall this fast (m/s²), slower than real, so they can be seen. */
export const COINS_PER_TOSS = 8;
export const COIN_FALL = 6;

/** The top of the bridge's deck at (x, z), or -Infinity off the bridge. */
export function bridgeTop(x: number, z: number) {
  if (Math.abs(x) > BRIDGE_HALF || z > BRIDGE_FROM || z < BRIDGE_TO) return -Infinity;
  return BRIDGE_END + BRIDGE_ARCH * Math.sin((Math.PI * (BRIDGE_FROM - z)) / (BRIDGE_FROM - BRIDGE_TO));
}
