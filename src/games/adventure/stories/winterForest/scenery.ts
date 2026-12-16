import * as THREE from "three";
import { mat, mergeParts, seeded, solid } from "../../three/props";
import { BALL_START, BIRD_COLORS, CURL_TOP, HEAD_RADIUS, HOUSE_COLORS, SLED_BACK, SLED_FRONT, SLED_HALF, SLED_TOP, TAU } from "./layout";

// The props of „Snowy Forest“, modelled from simple shapes like the rest: Zippy the red magic sled with a face, the snowy
// firs and the boughs across the path, the bird houses with snow stuck at their doors and a bird in each, the little
// firs of the slalom, the snowball that becomes the snowman's tummy, and the snowman's head with its hat.

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** The materials many props share, made once (a material made in a loop can't be baked together). */
const SNOW = mat("#f7fbff", 0.95);
const NEEDLES = [mat("#2f6f4f", 0.9), mat("#357a55", 0.9), mat("#28634a", 0.9)];
const BARK = mat("#6b4a33", 0.95);
const COAL = mat("#2a2a30", 0.6);

/**
 * Zippy, the red magic sled Tapsi stands on: a red deck on golden runners that curl up at the front, a front board with
 * a friendly face (two eyes and a smile, looking ahead, +z), and a little golden star on it. `squash(k)` presses it
 * flat a little, when Tapsi lands on it.
 */
export function makeZippy() {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const red = mat("#d93a36", 0.45);
  const darkRed = mat("#a92a2c", 0.55);
  const gold = mat("#f2c14e", 0.3, { metalness: 0.4 });
  const white = mat("#ffffff", 0.4);
  const dark = mat("#1d2330", 0.3);
  // The deck, its top at SLED_TOP, with a darker rim round it.
  const length = SLED_FRONT - SLED_BACK;
  const deck = solid(new THREE.BoxGeometry(SLED_HALF * 2, 0.08, length), red);
  deck.position.set(0, SLED_TOP - 0.04, (SLED_FRONT + SLED_BACK) / 2);
  body.add(deck);
  const rim = solid(new THREE.BoxGeometry(SLED_HALF * 2 + 0.04, 0.04, length + 0.04), darkRed);
  rim.position.set(0, SLED_TOP - 0.09, (SLED_FRONT + SLED_BACK) / 2);
  body.add(rim);
  // The front board, rising from the deck's front edge and leaning forwards.
  const board = solid(new THREE.BoxGeometry(SLED_HALF * 2, CURL_TOP - SLED_TOP + 0.06, 0.06), red);
  board.position.set(0, (SLED_TOP + CURL_TOP) / 2, SLED_FRONT + 0.05);
  board.rotation.x = 0.45;
  body.add(board);
  const face = new THREE.Group();
  face.position.copy(board.position);
  face.rotation.x = 0.45;
  body.add(face);
  for (const side of [1, -1]) {
    const eye = solid(new THREE.SphereGeometry(0.045, 14, 10), white, false);
    eye.scale.z = 0.5;
    eye.position.set(side * 0.13, 0.03, 0.035);
    face.add(eye);
    const pupil = solid(new THREE.SphereGeometry(0.024, 10, 8), dark, false);
    pupil.scale.z = 0.5;
    pupil.position.set(side * 0.13, 0.025, 0.055);
    face.add(pupil);
  }
  const smile = solid(new THREE.TorusGeometry(0.06, 0.012, 6, 16, Math.PI), dark, false);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.035, 0.035);
  face.add(smile);
  // The runners: golden tubes along each side, curling up and back at the front, on struts under the deck.
  for (const side of [1, -1]) {
    const x = side * (SLED_HALF - 0.07);
    const curve = new THREE.CatmullRomCurve3([
      v3(x, 0.05, SLED_BACK - 0.05),
      v3(x, 0.03, SLED_BACK + 0.3),
      v3(x, 0.03, SLED_FRONT - 0.1),
      v3(x, 0.1, SLED_FRONT + 0.1),
      v3(x, 0.26, SLED_FRONT + 0.14),
      v3(x, 0.36, SLED_FRONT + 0.06),
    ]);
    body.add(solid(new THREE.TubeGeometry(curve, 28, 0.025, 8), gold));
    for (const z of [SLED_BACK + 0.15, SLED_FRONT - 0.2]) {
      const strut = solid(new THREE.CylinderGeometry(0.02, 0.02, SLED_TOP - 0.12, 8), gold);
      strut.position.set(x, (SLED_TOP - 0.08) / 2 + 0.03, z);
      body.add(strut);
    }
  }
  mergeParts(body);
  return {
    group,
    /** Presses Zippy flat a little (0..1). */
    squash(k: number) {
      body.scale.set(1 + k * 0.07, 1 - k * 0.14, 1 + k * 0.07);
    },
  };
}

/** A snowy fir: a brown trunk, three tiers of green cones and snow lying on each. Static: put it into `mergeStatic`. */
export function makeFir(height: number, seed: number) {
  const rnd = seeded(seed);
  const group = new THREE.Group();
  const trunk = solid(new THREE.CylinderGeometry(height * 0.035, height * 0.05, height * 0.25, 7), BARK);
  trunk.position.y = height * 0.125;
  group.add(trunk);
  const needles = NEEDLES[Math.floor(rnd() * NEEDLES.length)];
  for (let i = 0; i < 3; i++) {
    const r = height * (0.3 - i * 0.07);
    const h = height * (0.42 - i * 0.06);
    const y = height * (0.18 + i * 0.25);
    const cone = solid(new THREE.ConeGeometry(r, h, 9), needles);
    cone.position.y = y + h / 2;
    cone.rotation.y = rnd() * TAU;
    group.add(cone);
    const snow = solid(new THREE.ConeGeometry(r * 0.72, h * 0.45, 9), SNOW, false);
    snow.position.y = y + h * 0.78;
    group.add(snow);
  }
  return group;
}

/**
 * A low bough across the path: a branch from a fir on each side meeting over the middle, with tufts of needles hanging
 * down to `bottom` and snow on top. Static.
 */
export function makeBough(z: number, bottom: number, seed: number) {
  const rnd = seeded(seed);
  const group = new THREE.Group();
  for (const side of [1, -1]) {
    const branch = solid(new THREE.CylinderGeometry(0.05, 0.09, 3.4, 7), BARK);
    branch.rotation.z = (side * Math.PI) / 2 - side * 0.05;
    branch.position.set(side * 1.5, bottom + 0.3, z);
    group.add(branch);
  }
  for (let i = 0; i < 9; i++) {
    const x = -2.8 + i * 0.7 + (rnd() - 0.5) * 0.2;
    const tuft = solid(new THREE.SphereGeometry(0.38, 10, 7), NEEDLES[i % NEEDLES.length]);
    tuft.scale.set(1, 0.42, 0.7);
    tuft.position.set(x, bottom + 0.16, z + (rnd() - 0.5) * 0.12);
    group.add(tuft);
    const snow = solid(new THREE.SphereGeometry(0.34, 10, 6, 0, TAU, 0, Math.PI / 2), SNOW, false);
    snow.scale.set(1, 0.4, 0.62);
    snow.position.set(x, bottom + 0.24, tuft.position.z);
    group.add(snow);
  }
  return group;
}

/** A thick branch across the path at height `y`, between two firs at ±`x`: the bird houses hang from it. Static. */
export function makeHouseBeam(z: number, y: number, x: number) {
  const group = new THREE.Group();
  const beam = solid(new THREE.CylinderGeometry(0.11, 0.14, x * 2, 9), BARK);
  beam.rotation.z = Math.PI / 2;
  beam.position.set(0, y, z);
  group.add(beam);
  const snow = solid(new THREE.BoxGeometry(x * 2 - 1.5, 0.08, 0.2), SNOW, false);
  snow.position.set(0, y + 0.13, z);
  group.add(snow);
  for (const side of [1, -1]) {
    const fir = makeFir(7.5, 40 + side);
    fir.position.set(side * x, 0, z);
    group.add(fir);
  }
  return group;
}

/** How wide, tall and deep a bird house's box is. */
export const HOUSE_W = 0.42;
export const HOUSE_H = 0.4;
export const HOUSE_D = 0.36;
/** How far a bird house's bottom hangs below the cords' end. */
export const HOUSE_BELOW_CORD = 0.12 + HOUSE_H;

/**
 * A bird house hanging on two cords from its pivot (the group's origin, where the cords meet the beam) so it can swing:
 * a box with a gable roof with snow on it, a round door with a perch, a lump of snow stuck in front of the door, and a
 * bird inside that peeks out once the lump is knocked off (`peek(k)`, 0 hidden … 1 looking out).
 */
export function makeBirdHouse(n: number, cord: number) {
  const group = new THREE.Group();
  const wood = mat(HOUSE_COLORS[n % HOUSE_COLORS.length], 0.8);
  const roof = mat("#8b3a2e", 0.8);
  const dark = mat("#2b1d16", 0.9);
  const top = -cord;
  // Where the door's middle is, from the pivot (+z the house's front).
  const door = v3(0, top - 0.12 - HOUSE_H / 2, HOUSE_D / 2 + 0.01);
  for (const side of [1, -1]) {
    const string = solid(new THREE.CylinderGeometry(0.008, 0.008, cord, 4), BARK, false);
    string.position.set(side * 0.12, -cord / 2, 0);
    group.add(string);
  }
  const box = solid(new THREE.BoxGeometry(HOUSE_W, HOUSE_H, HOUSE_D), wood);
  box.position.y = top - 0.12 - HOUSE_H / 2;
  group.add(box);
  for (const side of [1, -1]) {
    const half = solid(new THREE.BoxGeometry(HOUSE_W * 0.62, 0.035, HOUSE_D + 0.12), roof);
    half.position.set(side * HOUSE_W * 0.24, top - 0.07, 0);
    half.rotation.z = -side * 0.6;
    group.add(half);
    const snow = solid(new THREE.BoxGeometry(HOUSE_W * 0.55, 0.04, HOUSE_D + 0.08), SNOW, false);
    snow.position.set(side * HOUSE_W * 0.22, top - 0.04, 0);
    snow.rotation.z = -side * 0.6;
    group.add(snow);
  }
  const hole = solid(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), dark, false);
  hole.rotation.x = Math.PI / 2;
  hole.position.copy(door);
  group.add(hole);
  const perch = solid(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6), BARK, false);
  perch.rotation.x = Math.PI / 2;
  perch.position.set(0, door.y - 0.11, door.z + 0.05);
  group.add(perch);
  // The lump of snow stuck in front of the door.
  const lump = solid(new THREE.SphereGeometry(0.11, 12, 9), SNOW, false);
  lump.scale.z = 0.6;
  lump.position.copy(door).add(v3(0, 0, 0.04));
  group.add(lump);
  // The bird: a round body, its breast in its own colour, two eyes and a yellow beak, looking out of the door.
  const bird = new THREE.Group();
  const colors = BIRD_COLORS[n % BIRD_COLORS.length];
  const head = solid(new THREE.SphereGeometry(0.065, 12, 9), mat(colors.body, 0.7), false);
  bird.add(head);
  const breast = solid(new THREE.SphereGeometry(0.05, 10, 8), mat(colors.breast, 0.7), false);
  breast.position.set(0, -0.04, 0.03);
  bird.add(breast);
  const beak = solid(new THREE.ConeGeometry(0.018, 0.045, 6), mat("#f2b33d", 0.5), false);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0, 0.075);
  bird.add(beak);
  for (const side of [1, -1]) {
    const eye = solid(new THREE.SphereGeometry(0.012, 6, 5), COAL, false);
    eye.position.set(side * 0.03, 0.02, 0.055);
    bird.add(eye);
  }
  mergeParts(bird);
  bird.position.copy(door);
  bird.visible = false;
  group.add(bird);
  mergeParts(group, [lump, bird]);
  return {
    group,
    lump,
    /** Where the door's middle is, in the house's own space. */
    door,
    /** Lets the bird look out of its door (0 inside … 1 out), bobbing its head a little at `time`. */
    peek(k: number, time: number) {
      bird.visible = k > 0.01;
      bird.position.copy(door).add(v3(0, Math.sin(time * 3 + n) * 0.012 * k, -0.07 + k * 0.1));
      bird.rotation.y = Math.sin(time * 1.3 + n * 2) * 0.4 * k;
    },
  };
}

/**
 * A little fir of the slalom, as high as a child: its green is static, the snow on its branches is a group of its own
 * (`snow`) that flies off when the paw brushes it.
 */
export function makeSapling(seed: number) {
  const rnd = seeded(seed);
  const group = new THREE.Group();
  const green = new THREE.Group();
  const trunk = solid(new THREE.CylinderGeometry(0.025, 0.035, 0.14, 6), BARK);
  trunk.position.y = 0.07;
  green.add(trunk);
  const snow = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const r = 0.24 - i * 0.06;
    const h = 0.3 - i * 0.04;
    const y = 0.08 + i * 0.17;
    const cone = solid(new THREE.ConeGeometry(r, h, 8), NEEDLES[(seed + i) % NEEDLES.length]);
    cone.position.y = y + h / 2;
    cone.rotation.y = rnd() * TAU;
    green.add(cone);
    const cap = solid(new THREE.ConeGeometry(r * 0.8, h * 0.45, 8), SNOW, false);
    cap.position.y = y + h * 0.78;
    snow.add(cap);
  }
  mergeParts(green);
  mergeParts(snow);
  group.add(green, snow);
  return { group, snow };
}

/** A snowball for the paw: thrown at the bird houses. */
export function makeSnowball() {
  return solid(new THREE.IcosahedronGeometry(0.085, 2), SNOW);
}

/**
 * The big snowball that is rolled into the snowman's tummy: radius 1, scaled to its size, with a few bluish lumps on it
 * so its rolling is seen; and the three coal buttons on its front, shown once it is the tummy (`buttons`).
 */
export function makeBigBall() {
  const ball = new THREE.Group();
  ball.add(solid(new THREE.IcosahedronGeometry(1, 3), SNOW));
  const lumpMat = mat("#dce8f4", 0.95);
  const rnd = seeded(77);
  for (let i = 0; i < 9; i++) {
    const lump = solid(new THREE.SphereGeometry(0.16, 8, 6), lumpMat, false);
    const a = rnd() * TAU;
    const b = Math.acos(rnd() * 2 - 1);
    lump.position.set(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)).multiplyScalar(0.93);
    lump.scale.setScalar(0.6 + rnd() * 0.6);
    ball.add(lump);
  }
  mergeParts(ball);
  ball.scale.setScalar(BALL_START);
  const buttons = new THREE.Group();
  for (const [y, z] of [
    [0.45, 0.89],
    [0.05, 0.99],
    [-0.35, 0.93],
  ]) {
    const button = solid(new THREE.SphereGeometry(0.07, 8, 6), COAL, false);
    button.position.set(0, y, z);
    buttons.add(button);
  }
  mergeParts(buttons);
  return { ball, buttons };
}

/** One of the snowman's twig arms, from its shoulder (the group's origin) out along +x, with two little twig fingers. */
export function makeTwigArm() {
  const arm = new THREE.Group();
  const stick = solid(new THREE.CylinderGeometry(0.02, 0.03, 0.75, 6), BARK);
  stick.rotation.z = Math.PI / 2;
  stick.position.x = 0.37;
  arm.add(stick);
  for (const a of [0.6, -0.5]) {
    const finger = solid(new THREE.CylinderGeometry(0.012, 0.016, 0.2, 5), BARK);
    finger.rotation.z = Math.PI / 2 - a;
    finger.position.set(0.72 + Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0);
    arm.add(finger);
  }
  mergeParts(arm);
  return arm;
}

/** The snowman's head: a snowball with coal eyes and smile, a carrot nose and a red bobble hat, looking ahead (+z). */
export function makeSnowmanHead() {
  const head = new THREE.Group();
  head.add(solid(new THREE.IcosahedronGeometry(HEAD_RADIUS, 3), SNOW));
  for (const side of [1, -1]) {
    const eye = solid(new THREE.SphereGeometry(0.045, 8, 6), COAL, false);
    eye.position.set(side * 0.14, 0.1, HEAD_RADIUS * 0.92);
    head.add(eye);
  }
  for (let i = 0; i < 5; i++) {
    const a = -0.6 + i * 0.3;
    const stone = solid(new THREE.SphereGeometry(0.025, 6, 5), COAL, false);
    stone.position.set(Math.sin(a) * 0.2, -0.14 - Math.cos(a) * 0.05 + 0.05, HEAD_RADIUS * 0.9);
    head.add(stone);
  }
  const carrot = solid(new THREE.ConeGeometry(0.05, 0.28, 8), mat("#f08a24", 0.6), false);
  carrot.rotation.x = Math.PI / 2;
  carrot.position.set(0, 0, HEAD_RADIUS + 0.12);
  head.add(carrot);
  const wool = mat("#d8343a", 0.9);
  const hat = solid(new THREE.SphereGeometry(HEAD_RADIUS * 0.95, 16, 10, 0, TAU, 0, Math.PI / 2), wool);
  hat.scale.y = 0.95;
  hat.position.y = HEAD_RADIUS * 0.28;
  head.add(hat);
  const brim = solid(new THREE.TorusGeometry(HEAD_RADIUS * 0.93, 0.05, 8, 24), mat("#f4f1ea", 0.9));
  brim.rotation.x = Math.PI / 2;
  brim.position.y = HEAD_RADIUS * 0.3;
  head.add(brim);
  const bobble = solid(new THREE.SphereGeometry(0.1, 10, 8), mat("#f4f1ea", 0.95));
  bobble.position.y = HEAD_RADIUS * 1.25;
  head.add(bobble);
  mergeParts(head);
  return head;
}

/** A tree stump with snow on it, its top at `top`, where the snowman's head waits. Static. */
export function makeStump(top: number) {
  const group = new THREE.Group();
  const stump = solid(new THREE.CylinderGeometry(0.34, 0.42, top, 12), BARK);
  stump.position.y = top / 2;
  group.add(stump);
  const ring = solid(new THREE.CylinderGeometry(0.31, 0.31, 0.02, 12), mat("#c99c6d", 0.9));
  ring.position.y = top + 0.005;
  group.add(ring);
  const snow = solid(new THREE.SphereGeometry(0.33, 12, 6, 0, TAU, 0, Math.PI / 2), SNOW, false);
  snow.scale.y = 0.15;
  snow.position.y = top;
  group.add(snow);
  return group;
}
