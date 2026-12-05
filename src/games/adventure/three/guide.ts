import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { Contour, CONTOUR_PARTS, GLOW_LAYER, type ContourPart } from "./contour";
import { shadowSkin, skinRigid } from "./skin";
import { mergeParts } from "./props";

// Tapsi, the guide: a little fox explorer with a red bandana, built from
// simple rounded shapes and posed by joint angles, so any movement of the
// library can be shown without animation files.
//
// Axes (local): x to the fox's own left, y up, z forwards (the way it looks).
// Facing the camera, its left side is on the right of the screen, like a
// person standing opposite the child – it mirrors the child.

export interface ArmPose {
  /** Swing forwards: 0 hangs down, π/2 points ahead, π points up. */
  raise: number;
  /** Lift out to the side: 0 hangs down, π/2 is horizontal. */
  spread: number;
  /** Bend of the elbow, 0 straight. */
  elbow: number;
  /** Turn of the upper arm around itself: which way the elbow folds. */
  twist: number;
  /**
   * How open the paw is (0..1), for catching, throwing, tapping or pushing something up: 0 (or left out) turns
   * the forearm the natural way – the palm towards the body while the arm hangs, down while it reaches out,
   * forwards while it is up – and 1 turns the palm to the inside of the elbow's bend (up while the forearm
   * points ahead), the way a paw holds something out.
   */
  palm?: number;
}

export interface LegPose {
  /** Thigh forwards (rad). */
  lift: number;
  /** Thigh out to the side (rad). */
  spread: number;
  /** Knee bend (rad). */
  knee: number;
}

export interface Pose {
  /** Extra height above the ground, for hops (m). */
  lift: number;
  /** Hips shifted sideways (m), positive to the fox's left. */
  shift: number;
  /** Whole body turned around the vertical (rad). */
  turn: number;
  /** Upper body tilted to the side (rad), positive to the fox's left. */
  lean: number;
  /** Upper body bent forwards (rad). */
  bend: number;
  /** Upper body twisted (rad), positive turns the chest to the fox's left. */
  twist: number;
  headPitch: number;
  headYaw: number;
  headTilt: number;
  /** 0 flat feet, 1 on tiptoe. */
  toes: number;
  armL: ArmPose;
  armR: ArmPose;
  legL: LegPose;
  legR: LegPose;
}

export const restPose = (): Pose => ({
  lift: 0,
  shift: 0,
  turn: 0,
  lean: 0,
  bend: 0,
  twist: 0,
  headPitch: 0,
  headYaw: 0,
  headTilt: 0,
  toes: 0,
  armL: { raise: 0.05, spread: 0.18, elbow: 0.25, twist: 0 },
  armR: { raise: 0.05, spread: 0.18, elbow: 0.25, twist: 0 },
  legL: { lift: 0, spread: 0.04, knee: 0 },
  legR: { lift: 0, spread: 0.04, knee: 0 },
});

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Blends two arm poses. */
export const lerpArm = (a: ArmPose, b: ArmPose, k: number): ArmPose => ({
  raise: lerp(a.raise, b.raise, k),
  spread: lerp(a.spread, b.spread, k),
  elbow: lerp(a.elbow, b.elbow, k),
  twist: lerp(a.twist, b.twist, k),
  palm: lerp(a.palm ?? 0, b.palm ?? 0, k),
});
/** Blends two leg poses. */
export const lerpLeg = (a: LegPose, b: LegPose, k: number): LegPose => ({
  lift: lerp(a.lift, b.lift, k),
  spread: lerp(a.spread, b.spread, k),
  knee: lerp(a.knee, b.knee, k),
});

export function lerpPose(a: Pose, b: Pose, k: number): Pose {
  return {
    lift: lerp(a.lift, b.lift, k),
    shift: lerp(a.shift, b.shift, k),
    turn: lerp(a.turn, b.turn, k),
    lean: lerp(a.lean, b.lean, k),
    bend: lerp(a.bend, b.bend, k),
    twist: lerp(a.twist, b.twist, k),
    headPitch: lerp(a.headPitch, b.headPitch, k),
    headYaw: lerp(a.headYaw, b.headYaw, k),
    headTilt: lerp(a.headTilt, b.headTilt, k),
    toes: lerp(a.toes, b.toes, k),
    armL: lerpArm(a.armL, b.armL, k),
    armR: lerpArm(a.armR, b.armR, k),
    legL: lerpLeg(a.legL, b.legL, k),
    legR: lerpLeg(a.legR, b.legR, k),
  };
}

const turnQ = new THREE.Quaternion();
const partQ = new THREE.Quaternion();
const turnEuler = new THREE.Euler();
const along = new THREE.Vector3();
const aim = new THREE.Vector3();
const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const DOWN = new THREE.Vector3(0, -1, 0);
const AHEAD = new THREE.Vector3(0, 0, 1);

/**
 * How far the forearm turns the paw round its own length (rad, the paw's turn about its y), so the palm faces
 * where a real one would: towards the body while the arm hangs (the thumb ahead), down while the forearm
 * reaches out ahead or to the side, and forwards while it is raised – never up all the time, which looked
 * unnatural (user feedback, November 2026). `arm.palm` opens it the other way, for catching or throwing.
 * The paw is built with its palm ahead and the thumb outside (turn 0); a real forearm turns it from there
 * through the palm facing the body (π/2) to the palm facing back (π), and never further.
 */
export function forearmTurn(p: Pose, arm: ArmPose, side: 1 | -1) {
  // The forearm in the space of the hips, set up as apply() poses it.
  turnQ
    .setFromEuler(turnEuler.set(p.bend, p.twist, -p.lean))
    .multiply(partQ.setFromEuler(turnEuler.set(-arm.raise, 0, arm.spread * side)))
    .multiply(partQ.setFromAxisAngle(Y_AXIS, arm.twist * side))
    .multiply(partQ.setFromAxisAngle(X_AXIS, -arm.elbow));
  along.set(0, -1, 0).applyQuaternion(turnQ);
  // Down while the forearm points down or ahead, forwards as it rises above the shoulder.
  aim
    .copy(DOWN)
    .lerp(AHEAD, THREE.MathUtils.smoothstep(along.y, 0.1, 0.7))
    .normalize()
    .applyQuaternion(turnQ.invert());
  // How far that lies across the forearm: along it (a hanging arm), the palm stays towards the body.
  const across = THREE.MathUtils.smoothstep(Math.hypot(aim.x, aim.z), 0.25, 0.75);
  const wanted = -side * Math.atan2(aim.x, aim.z);
  // From the palm facing the body, at most a quarter turn each way; a palm that would have to turn further
  // turns back to it as smoothly, so the paw never snaps round.
  let off = THREE.MathUtils.euclideanModulo(wanted - Math.PI / 2 + Math.PI, Math.PI * 2) - Math.PI;
  if (Math.abs(off) > Math.PI / 2) off = Math.sign(off) * (Math.PI - Math.abs(off));
  const turn = (Math.PI / 2 + off * across) * (1 - (arm.palm ?? 0));
  return -side * turn;
}

/** How high a leg posed `l` reaches from the foot's sole to the hip. */
const legHeight = (l: LegPose) => THIGH * Math.cos(l.lift) * Math.cos(l.spread) + SHIN * Math.cos(l.lift - l.knee);
/** How high the hips stand above the root in `p` (the fox's own units), without breathing. */
export function hipsHeight(p: Pose) {
  return Math.max(legHeight(p.legL), legHeight(p.legR)) + FOOT + p.toes * 0.05 + p.lift;
}

/** The fox is built in the units below and shown this much bigger; the story scales what it measured on the fox with it. */
export const GUIDE_SIZE = 1.15;
/** How far a leg reaches out from its middle line (`Guide.legLine`) at most, in fox units: the thigh at the hip. */
export const LEG_THICKNESS = 0.075;
/** How solid the body and head stay where they hide an arm or a leg. */
const SEE_THROUGH = 0.4;

const THIGH = 0.24;
const SHIN = 0.24;
const FOOT = 0.07;
// Arms long enough to reach well over the head when raised, as a child's do, and no further than the lower thigh
// when they hang (user feedback, November 2026: raised, they ended below the ears). The shoulders sit high on the
// chest for it, so the arms need not be longer than the short legs allow.
export const UPPER_ARM = 0.26;
export const FOREARM = 0.24;
const SHOULDER_Y = 0.43;
/** Where the shoulder joints sit in the spine's space (x to each side). */
export const SHOULDER = { x: 0.2, y: SHOULDER_Y };
/** Where a paw holds a bar (hand space): in front of the palm, resting on the curled fingers. */
const GRIP = new THREE.Vector3(0, -0.045, 0.04);
/** How far the fingers curl round a bar they hold (rad). */
const GRIP_CURL = 1.75;

const FUR = "#f08a3c";
const CREAM = "#fff4e2";
const DARK = "#4a2c22";
const BANDANA = "#e8423f";
const PAW = "#ffe6c7";

function fur(color: string) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.75,
    sheen: 0.8,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.5),
  });
}

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, castShadow = true) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  return m;
}

/**
 * A limb hanging down from its pivot, `length` long: `top` thick at the pivot, slimmer towards `bottom`
 * at the end, and a little fuller (`full`) a third of the way down, like a muscle. Round at both ends.
 */
function limb(length: number, top: number, bottom: number, material: THREE.Material, full = 0.12) {
  const lower = -length + bottom * 0.5;
  const upper = -top * 0.5;
  const points: THREE.Vector2[] = [];
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    points.push(new THREE.Vector2(Math.sin(a) * bottom, lower - Math.cos(a) * bottom));
  }
  for (let i = 1; i < 12; i++) {
    const k = i / 12;
    const swell = Math.exp(-(((k - 0.68) / 0.24) ** 2)) * full * top;
    points.push(new THREE.Vector2(bottom + (top - bottom) * k + swell, lower + (upper - lower) * k));
  }
  for (let i = 0; i <= 6; i++) {
    const a = ((6 - i) / 6) * (Math.PI / 2);
    points.push(new THREE.Vector2(Math.sin(a) * top, upper + Math.cos(a) * top));
  }
  return mesh(new THREE.LatheGeometry(points, 18), material);
}

/** How deep the torso is from front to back, against its width: a child's is flatter than round. */
const TORSO_DEPTH = 0.84;
/** How big the head is drawn (the face's own units were made for a bigger one). */
const HEAD_SCALE = 0.74;
/** The skull in the face's own units: its radius, how it is stretched (x, y, z) and how high it sits. */
const SKULL = { radius: 0.27, scale: [1.08, 0.95, 0.95] as [number, number, number], y: 0.16 };

/** A soft bump round `at`, `width` wide, 1 at its top. */
const bump = (y: number, at: number, width: number) => Math.exp(-(((y - at) / width) ** 2));

/** The torso's outline (half width at each height, in the spine's space), from the crotch up through the neck. */
const TORSO_OUTLINE = new THREE.SplineCurve(
  [
    [0, -0.078],
    [0.06, -0.07],
    [0.108, -0.047],
    [0.138, -0.008],
    [0.147, 0.045],
    [0.139, 0.11],
    [0.128, 0.17],
    [0.134, 0.235],
    [0.149, 0.305],
    [0.16, 0.375],
    [0.162, 0.425],
    [0.146, 0.463],
    [0.1, 0.488],
    [0.064, 0.51],
    [0.058, 0.55],
    [0.056, 0.6],
    [0, 0.62],
  ].map(([x, y]) => new THREE.Vector2(x, y)),
);
/** The torso's outline as many points, from the bottom up: turned round to make the torso, and read to tell what is inside it. */
const TORSO_POINTS = TORSO_OUTLINE.getPoints(56);

/** How far the torso reaches out front (z > 0) or behind at height `y`, against its half width: flatter than round, with tummy and bottom. */
const torsoDepth = (y: number, front: boolean) =>
  TORSO_DEPTH * (front ? 1 + 0.2 * bump(y, 0.12, 0.1) : 1 + 0.3 * bump(y, 0.01, 0.07) + 0.06 * bump(y, 0.36, 0.08));

/** The torso's half width at height `y` of the spine's space, 0 above and below it. */
function torsoHalfWidth(y: number) {
  for (let i = 1; i < TORSO_POINTS.length; i++) {
    const [a, b] = [TORSO_POINTS[i - 1], TORSO_POINTS[i]];
    if ((y - a.y) * (y - b.y) <= 0 && a.y !== b.y) return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
  }
  return 0;
}

/**
 * The torso from the crotch up through the neck into the head, its half width at each height (in the spine's
 * space): round under the hips, the hips the thighs grow out of, a soft waist, a chest widening into shoulders
 * that reach over the shoulder joints (SHOULDER_Y), sloping down into the neck. Turned round its middle, flatter
 * front to back (`TORSO_DEPTH`), with a child's round tummy in front and its bottom behind. Coloured by its
 * vertices: the fox's cream runs from the throat down the chest to the tummy and fades softly into the fur,
 * instead of a patch laid on it.
 */
function torsoGeometry() {
  // Its seam at the back, and welded there, so no crease shows down the middle.
  const lathe = new THREE.LatheGeometry(TORSO_POINTS, 36, Math.PI);
  lathe.deleteAttribute("uv");
  lathe.deleteAttribute("normal");
  const geometry = mergeVertices(lathe, 1e-5);
  lathe.dispose();
  const pos = geometry.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const furColor = new THREE.Color(FUR);
  const creamColor = new THREE.Color(CREAM);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    pos.setZ(i, z * torsoDepth(y, z > 0));
    // How far round from the front, and how far round the cream reaches at this height.
    const round = Math.abs(Math.atan2(x, z));
    const reach = 0.55 + 0.25 * bump(y, 0.18, 0.14) - 0.08 * bump(y, 0.42, 0.05);
    const cream = (1 - THREE.MathUtils.smoothstep(round, reach - 0.12, reach + 0.12)) * THREE.MathUtils.smoothstep(y, -0.02, 0.05);
    c.copy(furColor)
      .lerp(creamColor, cream)
      .toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** A value that follows its target as if on a spring: it lags behind, overshoots a little and settles. */
class Spring {
  value = 0;
  private speed = 0;
  constructor(
    private readonly stiffness: number,
    private readonly damping: number,
  ) {}

  step(target: number, dt: number) {
    const n = Math.ceil(dt / 0.016);
    for (let i = 0; i < n; i++) {
      this.speed += (this.stiffness * (target - this.value) - this.damping * this.speed) * (dt / n);
      this.value += this.speed * (dt / n);
    }
    return this.value;
  }

  reset() {
    this.value = 0;
    this.speed = 0;
  }
}

interface Arm {
  shoulder: THREE.Group;
  upper: THREE.Group;
  elbow: THREE.Group;
  /** The four fingers, each turning at its knuckle, and their front joints. */
  fingers: THREE.Group[];
  tips: THREE.Group[];
  hand: THREE.Group;
  /** Which way is out: +1 for the left arm (the fox's +x). */
  side: 1 | -1;
}

interface Leg {
  hip: THREE.Group;
  knee: THREE.Group;
  foot: THREE.Group;
  /** The toes, bending at the ball of the foot. */
  toes: THREE.Group;
}

export class Guide {
  readonly root = new THREE.Group();
  private readonly hips = new THREE.Group();
  private readonly spine = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly tail = new THREE.Group();
  private readonly eyes: THREE.Object3D[] = [];
  private readonly mouth: THREE.Mesh;
  /** The happy face: eyes squeezed into arcs, a wide open laugh and red cheeks. */
  private readonly happyEyes: THREE.Object3D[] = [];
  private readonly laugh: THREE.Group;
  /** The open mouth while talking: a small dark half-moon with a tongue, like the laugh but smaller. */
  private readonly speech: THREE.Group;
  /** How far the talking mouth is open now (0..1), following the syllables smoothly. */
  private speechOpen = 0;
  /** How much the face talks (0..1): it eases in and out, so the mouth never snaps shut. */
  private speechWeight = 0;
  private readonly blush: THREE.Mesh[] = [];
  private readonly ears: THREE.Group[] = [];
  private readonly armL: Arm;
  private readonly armR: Arm;
  private readonly legL: Leg;
  private readonly legR: Leg;
  /** The hands, e.g. to hold a paddle, a rope or a crank bar. */
  readonly handL = new THREE.Group();
  readonly handR = new THREE.Group();
  /** On top of the thighs while sitting, e.g. for a paddle lying across them; x to the fox's left. */
  readonly lap = new THREE.Group();
  private talking = false;
  private readonly contour: Contour;
  /** How much moving body parts glow (0..1); the story turns it up during a movement. */
  highlight = 0;
  /** How happy the face looks (0..1): at the treasure Tapsi laughs with the whole face. */
  joy = 0;
  /** The ears folded back flat (0..1), e.g. when the head bumps into something. */
  earsBack = 0;
  /** The parts that may glow: only where the movement is (the arms for a crank), not everything that moves. */
  focus: readonly ContourPart[] = CONTOUR_PARTS;
  private readonly activity: Record<ContourPart, number> = { armL: 0, armR: 0, legL: 0, legR: 0, body: 0, head: 0 };
  private previous: Pose | null = null;
  private previousTime = 0;
  /** The limbs' materials that mark where they show through the body, by part. */
  private readonly markers: [ContourPart, THREE.Material][] = [];
  /** The see-through copies of body and head; they show something only while a limb marks where it is. */
  private readonly ghosts: THREE.Mesh[] = [];
  /** Follow-through: the paws trail behind a quick arm, ears and tail bounce after the body. */
  private readonly sway = {
    wristL: [new Spring(160, 15), new Spring(160, 15)],
    wristR: [new Spring(160, 15), new Spring(160, 15)],
    ears: new Spring(90, 8),
    tail: new Spring(70, 7),
    tailSide: new Spring(70, 7),
  };
  private previousHeight = 0;

  constructor() {
    const furMat = fur(FUR);
    const creamMat = fur(CREAM);
    const darkMat = new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.6 });
    const bandanaMat = new THREE.MeshStandardMaterial({ color: BANDANA, roughness: 0.55 });

    this.root.add(this.hips);
    this.hips.add(this.spine);

    // Body: one torso shaped like a child's, slim enough that the arms and legs stand clear of it – shoulders
    // that carry the arms, a soft waist, hips the thighs grow out of – and a short neck under the head. Two
    // balls for chest and pelvis looked like a snowman with a doll's ball joints (user feedback, November 2026).
    const torsoMat = fur("#ffffff");
    torsoMat.vertexColors = true;
    torsoMat.sheenColor.copy(furMat.sheenColor);
    this.spine.add(mesh(torsoGeometry(), torsoMat));

    // Head: round, with muzzle, nose, eyes, ears and bandana; small for the body and on a neck, as a child's
    // (about a quarter of its height, not a third), so it hides little of the arms.
    this.head.position.y = 0.55;
    this.spine.add(this.head);
    const face = new THREE.Group();
    face.scale.setScalar(HEAD_SCALE);
    this.head.add(face);
    const skull = mesh(new THREE.SphereGeometry(SKULL.radius, 40, 30), furMat);
    skull.scale.set(...SKULL.scale);
    skull.position.y = SKULL.y;
    face.add(skull);
    const cheeks = mesh(new THREE.SphereGeometry(0.2, 32, 24), creamMat);
    cheeks.scale.set(1.15, 0.6, 0.75);
    cheeks.position.set(0, 0.06, 0.12);
    face.add(cheeks);
    const muzzle = mesh(new THREE.SphereGeometry(0.11, 28, 20), creamMat);
    muzzle.scale.set(1, 0.75, 1.15);
    muzzle.position.set(0, 0.09, 0.25);
    face.add(muzzle);
    const nose = mesh(new THREE.SphereGeometry(0.042, 20, 16), new THREE.MeshPhysicalMaterial({ color: "#2b1b17", roughness: 0.2, clearcoat: 1 }));
    nose.scale.set(1.2, 0.85, 1);
    nose.position.set(0, 0.13, 0.37);
    face.add(nose);
    this.mouth = mesh(new THREE.TorusGeometry(0.035, 0.01, 8, 20, Math.PI), darkMat, false);
    this.mouth.rotation.z = Math.PI;
    this.mouth.position.set(0, 0.04, 0.33);
    face.add(this.mouth);
    // The laugh: a wide open half-moon with a pink tongue; talking opens a smaller one of the same kind.
    // Drawn a little in front of what lies at the same depth, so a mouth tucked into the round muzzle (and
    // not sticking out of it, seen from the side) still shows whole from the front.
    const onMuzzle = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 };
    const insideMat = new THREE.MeshStandardMaterial({ color: "#5a1a1f", roughness: 0.6, side: THREE.DoubleSide, ...onMuzzle });
    const tongueMat = new THREE.MeshStandardMaterial({ color: "#ff7c8f", roughness: 0.5, ...onMuzzle });
    const openMouth = (radius: number, y: number, z: number, tilt: number) => {
      const group = new THREE.Group();
      group.position.set(0, y, z);
      group.rotation.x = -tilt;
      const inside = new THREE.CircleGeometry(radius, 24, Math.PI, Math.PI);
      inside.scale(1.15, 1, 1);
      group.add(new THREE.Mesh(inside, insideMat));
      const tongue = new THREE.Mesh(new THREE.CircleGeometry(radius / 2, 16), tongueMat);
      tongue.scale.set(1.2, 0.6, 1);
      tongue.position.set(0, -radius * 0.7, 0.002);
      group.add(tongue);
      group.visible = false;
      face.add(group);
      return group;
    };
    this.laugh = openMouth(0.06, 0.045, 0.325, 0.35);
    // Its straight top edge where the closed smile's corners are, so the mouth opens downwards from them; a
    // little further out than the smile and tipped forward, following the round muzzle.
    this.speech = openMouth(0.045, 0.045, 0.345, 0.5);

    const eyeMat = new THREE.MeshPhysicalMaterial({ color: "#1d1411", roughness: 0.1, clearcoat: 1 });
    const shine = new THREE.MeshBasicMaterial({ color: "#ffffff" });
    for (const side of [1, -1]) {
      const eye = new THREE.Group();
      eye.position.set(0.1 * side, 0.2, 0.25);
      const ball = mesh(new THREE.SphereGeometry(0.045, 20, 16), eyeMat, false);
      ball.scale.set(0.9, 1.15, 0.7);
      eye.add(ball);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), shine);
      glint.position.set(0.012 * side, 0.02, 0.03);
      eye.add(glint);
      face.add(eye);
      this.eyes.push(eye);
      // A happy eye: a little arch, like ^.
      const arc = mesh(new THREE.TorusGeometry(0.04, 0.012, 8, 20, Math.PI), darkMat, false);
      arc.position.set(0.1 * side, 0.2, 0.262);
      arc.rotation.x = -0.25;
      arc.visible = false;
      face.add(arc);
      this.happyEyes.push(arc);
      const cheek = new THREE.Mesh(
        new THREE.CircleGeometry(0.045, 20),
        new THREE.MeshBasicMaterial({ color: "#ff6f8e", transparent: true, opacity: 0, depthWrite: false }),
      );
      cheek.position.set(0.16 * side, 0.1, 0.235);
      cheek.rotation.y = 0.55 * side;
      face.add(cheek);
      this.blush.push(cheek);

      const ear = new THREE.Group();
      ear.position.set(0.17 * side, 0.36, -0.02);
      ear.rotation.set(-0.15, 0, -0.35 * side);
      const outer = mesh(new THREE.ConeGeometry(0.1, 0.24, 20), furMat);
      outer.scale.z = 0.5;
      outer.position.y = 0.1;
      ear.add(outer);
      const inner = mesh(new THREE.ConeGeometry(0.06, 0.15, 16), creamMat, false);
      inner.scale.z = 0.4;
      inner.position.set(0, 0.07, 0.025);
      ear.add(inner);
      const tip = mesh(new THREE.ConeGeometry(0.045, 0.08, 16), darkMat, false);
      tip.scale.z = 0.55;
      tip.position.y = 0.19;
      ear.add(tip);
      face.add(ear);
      this.ears.push(ear);
    }

    // The bandana: a cap over the top of the head with a knot at the back.
    const cap = mesh(new THREE.SphereGeometry(0.285, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.38), bandanaMat);
    cap.scale.set(1.1, 0.95, 0.98);
    cap.position.y = 0.17;
    cap.rotation.x = -0.25;
    face.add(cap);
    const dotMat = new THREE.MeshStandardMaterial({ color: "#fff3e8", roughness: 0.6 });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const dot = mesh(new THREE.SphereGeometry(0.018, 8, 6), dotMat, false);
      dot.position.set(Math.cos(a) * 0.19, 0.39, Math.sin(a) * 0.17 - 0.06);
      face.add(dot);
    }
    for (const side of [1, -1]) {
      const knot = mesh(new THREE.ConeGeometry(0.05, 0.16, 12), bandanaMat);
      knot.position.set(0.05 * side, 0.22, -0.3);
      knot.rotation.set(-1.1, 0, 0.5 * side);
      face.add(knot);
    }

    // Tail: a short, slim brush with a cream tip, sticking out backwards from the hips and wagging;
    // small, so it does not draw the eye away from the arms and legs, nor hide them from behind.
    this.tail.position.set(0, 0.07, -0.11);
    this.tail.scale.setScalar(0.3);
    this.hips.add(this.tail);
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.01, -0.15),
      new THREE.Vector3(0, 0.07, -0.3),
      new THREE.Vector3(0, 0.17, -0.4),
    ]);
    const tailGeo = new THREE.TubeGeometry(tailCurve, 24, 1, 14);
    // Thick in the middle, thin at the root.
    const pos = tailGeo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const u = Math.floor(i / 15) / 24;
      const p = tailCurve.getPointAt(u);
      v.fromBufferAttribute(pos, i).sub(p);
      const r = 0.035 + Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.075;
      v.normalize().multiplyScalar(r).add(p);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    tailGeo.computeVertexNormals();
    this.tail.add(mesh(tailGeo, furMat));
    const tailTip = mesh(new THREE.SphereGeometry(0.06, 20, 16), creamMat);
    tailTip.scale.set(1, 1, 1.5);
    tailTip.position.set(0, 0.19, -0.42);
    tailTip.rotation.x = 0.75;
    this.tail.add(tailTip);

    // Arms: slim, orange fur above the elbow and dark below, like a real fox's legs, with round
    // joints so a bend reads clearly. The paws are light with a dark outline, so the four fingers
    // and the thumb show one by one; the fingers spread wider the higher the arm goes.
    const pawMat = fur(PAW);
    const padMat = fur("#e7a3a0");
    const makeArm = (side: 1 | -1, hand: THREE.Group): Arm => {
      const shoulder = new THREE.Group();
      shoulder.position.set(SHOULDER.x * side, SHOULDER.y, 0);
      const upper = new THREE.Group();
      shoulder.add(upper);
      // The shoulder's cap of muscle, running from the torso's shoulder down into the upper arm: a ball
      // standing out round the joint looked like a doll's.
      const deltoid = mesh(new THREE.SphereGeometry(0.056, 20, 16), furMat);
      deltoid.scale.set(1, 1.3, 0.95);
      deltoid.position.y = -0.03;
      upper.add(deltoid);
      upper.add(limb(UPPER_ARM, 0.05, 0.039, furMat));
      const elbow = new THREE.Group();
      elbow.position.y = -UPPER_ARM;
      upper.add(elbow);
      elbow.add(mesh(new THREE.SphereGeometry(0.042, 16, 12), furMat));
      // The forearm narrows to a slim wrist; the wrist is round, so the paw can bend at it.
      elbow.add(limb(FOREARM, 0.042, 0.028, darkMat, 0.1));
      hand.position.y = -FOREARM;
      // The forearm's turn first, then the wrist bending in the palm's own directions.
      hand.rotation.order = "YXZ";
      elbow.add(hand);
      hand.add(mesh(new THREE.SphereGeometry(0.029, 14, 10), darkMat));
      const palm = mesh(new THREE.SphereGeometry(0.048, 20, 16), pawMat);
      palm.scale.set(1.08, 1.05, 0.62);
      palm.position.y = -0.036;
      hand.add(palm);
      // The pad on the inside of the paw: towards us when the paw waves.
      const pad = mesh(new THREE.SphereGeometry(0.026, 14, 10), padMat, false);
      pad.scale.set(1, 1, 0.4);
      pad.position.set(0, -0.04, 0.026);
      hand.add(pad);
      // Fingers in two parts, so they curl softly; each ends in a round tip with a little pad.
      const fingers: THREE.Group[] = [];
      const tips: THREE.Group[] = [];
      const finger = (knuckle: THREE.Group, base: number, end: number, radius: number) => {
        const near = mesh(new THREE.CapsuleGeometry(radius, base, 4, 10), pawMat);
        near.position.y = -base / 2;
        knuckle.add(near);
        const tip = new THREE.Group();
        tip.position.y = -base;
        knuckle.add(tip);
        const far = mesh(new THREE.CapsuleGeometry(radius * 1.04, end, 4, 10), pawMat);
        far.position.y = -end / 2 - radius * 0.2;
        tip.add(far);
        const bean = mesh(new THREE.SphereGeometry(radius * 0.62, 10, 8), padMat, false);
        bean.scale.set(1, 1.1, 0.5);
        bean.position.set(0, -end - radius * 0.35, radius * 0.72);
        tip.add(bean);
        return tip;
      };
      for (let i = 0; i < 4; i++) {
        const knuckle = new THREE.Group();
        // The middle two are a little longer and the outer ones sit a little higher, like a real hand.
        const middle = i === 1 || i === 2;
        knuckle.position.set((i - 1.5) * 0.022, middle ? -0.068 : -0.064, 0);
        tips.push(finger(knuckle, middle ? 0.024 : 0.019, middle ? 0.016 : 0.013, 0.012));
        hand.add(knuckle);
        fingers.push(knuckle);
      }
      // The thumb on the outer side of the palm, as on a real hand with the palm ahead: on the inner side
      // the paw was a mirrored one. Which way the palm faces is the forearm's turn (`forearmTurn`).
      const thumb = new THREE.Group();
      thumb.position.set(0.04 * side, -0.033, 0.01);
      thumb.rotation.set(-0.35, 0, 0.95 * side);
      finger(thumb, 0.016, 0.012, 0.0135).rotation.x = -0.35;
      hand.add(thumb);
      this.spine.add(shoulder);
      return { shoulder, upper, elbow, fingers, tips, hand, side };
    };
    this.armL = makeArm(1, this.handL);
    this.armR = makeArm(-1, this.handR);

    // Legs like a child's: thighs full at the hip, where they grow out of the torso, narrowing to a small
    // knee; the calf round at the back of the shin, which narrows to a slim ankle; dark socks and light paws
    // with four toes in front.
    const makeLeg = (side: 1 | -1): Leg => {
      const hip = new THREE.Group();
      hip.position.set(0.11 * side, 0.02, 0);
      hip.add(limb(THIGH, 0.074, 0.046, furMat, 0.08));
      const knee = new THREE.Group();
      knee.position.y = -THIGH;
      hip.add(knee);
      knee.add(mesh(new THREE.SphereGeometry(0.047, 16, 12), furMat));
      knee.add(limb(SHIN, 0.046, 0.03, darkMat, 0.08));
      const calf = mesh(new THREE.SphereGeometry(0.042, 16, 12), darkMat);
      calf.scale.set(0.95, 1.75, 0.9);
      calf.position.set(0, -0.075, -0.016);
      knee.add(calf);
      const foot = new THREE.Group();
      foot.position.y = -SHIN;
      knee.add(foot);
      foot.add(mesh(new THREE.SphereGeometry(0.033, 14, 10), darkMat));
      // The paw: narrow at the heel, wide at the front, and soft round toes that bend at the ball.
      const heel = mesh(new THREE.SphereGeometry(0.045, 18, 12), pawMat);
      heel.scale.set(1, 0.72, 1.1);
      heel.position.set(0, -0.038, -0.002);
      foot.add(heel);
      const sole = mesh(new THREE.SphereGeometry(0.056, 20, 14), pawMat);
      sole.scale.set(1.06, 0.58, 1.05);
      sole.position.set(0, -0.038, 0.048);
      foot.add(sole);
      // Pink pads underneath: they show when the paw lifts, e.g. stamping, seen from behind.
      const ball = mesh(new THREE.SphereGeometry(0.03, 14, 10), padMat, false);
      ball.scale.set(1.3, 0.28, 0.95);
      ball.position.set(0, -0.069, 0.045);
      foot.add(ball);
      const toes = new THREE.Group();
      toes.position.set(0, -0.045, 0.08);
      foot.add(toes);
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 0.03;
        const reach = 0.026 - Math.abs(i - 1.5) * 0.009;
        const toe = mesh(new THREE.SphereGeometry(0.021, 14, 10), pawMat);
        toe.scale.set(0.95, 0.82, 1.2);
        toe.position.set(x, -0.003, reach);
        toes.add(toe);
        const bean = mesh(new THREE.SphereGeometry(0.011, 10, 8), padMat, false);
        bean.scale.set(1, 0.4, 1);
        bean.position.set(x, -0.02, reach + 0.004);
        toes.add(bean);
      }
      this.hips.add(hip);
      return { hip, knee, foot, toes };
    };
    this.legL = makeLeg(1);
    this.legR = makeLeg(-1);
    // Over the thighs halfway to the knees, as they lie when sitting (thighs forward).
    this.lap.position.set(0, 0.075, 0.19);
    this.hips.add(this.lap);

    // What does not move against its joint is one mesh per material: a third fewer objects to draw and
    // outline in every frame. Joints, fingers, toes, eyes, ears and the moving face stay apart.
    const joints = (o: THREE.Object3D) => o.children.filter((c) => !(c instanceof THREE.Mesh));
    mergeParts(this.spine, joints(this.spine), true);
    mergeParts(face, [...joints(face), this.mouth], true);
    for (const a of [this.armL, this.armR]) mergeParts(a.hand, a.fingers, true);
    for (const l of [this.legL, this.legR]) {
      mergeParts(l.foot, [l.toes], true);
      mergeParts(l.toes, [], true);
    }

    const parts: [THREE.Object3D, ContourPart][] = [
      [this.armL.shoulder, "armL"],
      [this.armR.shoulder, "armR"],
      [this.legL.hip, "legL"],
      [this.legR.hip, "legR"],
      [this.head, "head"],
    ];
    this.contour = new Contour(this.root, (mesh) => {
      for (let o: THREE.Object3D | null = mesh; o; o = o.parent) {
        const found = parts.find(([group]) => group === o);
        if (found) return found[1];
      }
      return "body";
    });
    // The root of the arm and leg sits inside the body anyway; only what reaches out of it shows through.
    this.seeThrough(parts.slice(0, 4) as [THREE.Object3D, ContourPart][], [
      this.armL.upper.children[0],
      this.armR.upper.children[0],
      this.legL.hip.children[0],
      this.legR.hip.children[0],
    ]);
    // Arms and legs, fingers and toes: one skinned mesh per look each, instead of a mesh for every part in every pass.
    this.contour.adopt(skinRigid(parts.slice(0, 4).map(([group]) => group)));
    // Its shadow: one draw instead of one per look.
    shadowSkin(this.root);
    this.root.scale.setScalar(GUIDE_SIZE);
  }

  /**
   * Where the body or head hides an arm or a leg from the camera, it turns half see-through there,
   * so the movement still shows from every side. The limbs are drawn first and mark where they show
   * in the stencil buffer; body and head are drawn after them, solid only where there is no mark,
   * and see-through on the marks that lie behind them. Only the limbs in `focus` mark: a leg that is
   * not part of the movement (paddling) stays hidden behind the body.
   */
  private seeThrough(limbParts: [THREE.Object3D, ContourPart][], inside: THREE.Object3D[]) {
    const limbs = limbParts.map(([group]) => group);
    const partOf = (o: THREE.Object3D) => {
      for (let p: THREE.Object3D | null = o; p; p = p.parent) {
        const found = limbParts.find(([group]) => group === p);
        if (found) return found[1];
      }
      return "body";
    };
    const markingByPart = new Map<ContourPart, Map<THREE.Material, THREE.Material>>();
    const solid = new Map<THREE.Material, THREE.Material>();
    const ghosts = new Map<THREE.Material, THREE.Material>();
    const once = (cache: Map<THREE.Material, THREE.Material>, m: THREE.Material, make: (c: THREE.Material) => void) => {
      let c = cache.get(m);
      if (!c) {
        c = m.clone();
        // The ink line's copy keeps sharing its uniforms.
        if (m instanceof THREE.ShaderMaterial) (c as THREE.ShaderMaterial).uniforms = m.uniforms;
        make(c);
        cache.set(m, c);
      }
      return c;
    };
    const under = (o: THREE.Object3D, groups: THREE.Object3D[]) => {
      for (let p: THREE.Object3D | null = o; p; p = p.parent) if (groups.includes(p)) return true;
      return false;
    };
    const meshes: THREE.Mesh[] = [];
    this.root.traverse((o) => {
      // The glow's mask is drawn in a pass of its own.
      if (o instanceof THREE.Mesh && !o.layers.isEnabled(GLOW_LAYER)) meshes.push(o);
    });
    for (const m of meshes) {
      const material = m.material as THREE.Material;
      if (under(m, limbs)) {
        if (under(m, inside)) continue;
        const part = partOf(m);
        if (!markingByPart.has(part)) markingByPart.set(part, new Map());
        m.material = once(markingByPart.get(part)!, material, (c) => {
          c.stencilWrite = true;
          c.stencilRef = 1;
          c.stencilFunc = THREE.AlwaysStencilFunc;
          c.stencilZPass = THREE.ReplaceStencilOp;
          this.markers.push([part, c]);
        });
        m.renderOrder = 10;
      } else if (!material.transparent) {
        m.material = once(solid, material, (c) => {
          c.stencilWrite = true;
          c.stencilRef = 1;
          c.stencilFunc = THREE.NotEqualStencilFunc;
        });
        m.renderOrder = 11;
        // The outline stays solid.
        if (material instanceof THREE.ShaderMaterial) continue;
        const ghost = new THREE.Mesh(
          m.geometry,
          once(ghosts, material, (c) => {
            c.transparent = true;
            c.opacity = SEE_THROUGH;
            c.depthWrite = false;
            c.stencilWrite = true;
            c.stencilRef = 1;
            c.stencilFunc = THREE.EqualStencilFunc;
          }),
        );
        ghost.renderOrder = 11;
        m.add(ghost);
        this.ghosts.push(ghost);
      }
    }
  }

  /** Lays the glow around the moving parts over the picture just rendered. */
  drawGlow(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    this.contour.draw(renderer, camera);
  }

  /** Talking moves the mouth while the voice speaks. */
  setTalking(on: boolean) {
    this.talking = on;
  }

  /** Puts the fox into `pose`; `time` (s) drives blinking, breathing and the tail. */
  apply(p: Pose, time: number) {
    const stand = Math.max(legHeight(p.legL), legHeight(p.legR));
    const breathe = Math.sin(time * 2.2) * 0.006;
    const height = hipsHeight(p) + breathe;
    this.hips.position.set(p.shift, height, 0);
    // The turn of a pose is on top of where the story points the fox (root).
    this.hips.rotation.y = p.turn;

    // How fast things move since the last frame, for the follow-through; after a jump in the story it settles at once.
    const q = this.previous;
    const dt = time - this.previousTime;
    const live = q !== null && dt > 0 && dt <= 0.2;
    if (!live) for (const spring of [...this.sway.wristL, ...this.sway.wristR, this.sway.ears, this.sway.tail, this.sway.tailSide]) spring.reset();
    const rate = (now: number, before: number | undefined, limit: number) =>
      live && before !== undefined ? THREE.MathUtils.clamp((now - before) / dt, -limit, limit) : 0;
    const rise = rate(height, this.previousHeight, 3);
    this.previousHeight = height;
    const step = live ? dt : 0;

    // Standing on one leg, the upper body leans a little over the other; the head stays more upright than the body.
    const lifted = (l: LegPose) => stand - legHeight(l);
    this.spine.rotation.set(p.bend, p.twist, -p.lean + THREE.MathUtils.clamp((lifted(p.legL) - lifted(p.legR)) * 0.4, -0.1, 0.1));
    this.head.rotation.set(p.headPitch, p.headYaw - p.twist * 0.2, -p.headTilt + p.lean * 0.3);

    const arm = (a: Arm, pose: ArmPose, before: ArmPose | undefined, wrist: Spring[]) => {
      const side = a.side;
      a.shoulder.rotation.set(-pose.raise, 0, pose.spread * side);
      a.upper.rotation.y = pose.twist * side;
      a.elbow.rotation.x = -pose.elbow;
      // The paw hangs a little bent at the wrist and trails behind when the arm swings fast.
      const flop = wrist[0].step(rate(pose.raise, before?.raise, 6) * 0.06 + rate(pose.elbow, before?.elbow, 6) * 0.04, step);
      const sway = wrist[1].step(-rate(pose.spread, before?.spread, 6) * 0.06 * side, step);
      a.hand.rotation.set(-0.14 + THREE.MathUtils.clamp(flop, -0.5, 0.5), forearmTurn(p, pose, side), THREE.MathUtils.clamp(sway, -0.4, 0.4));
      // Fingers close together and curl softly while the arm hangs, and stretch and spread once it
      // reaches out or up; the little finger curls most.
      const open = THREE.MathUtils.smoothstep(pose.raise + pose.spread, 0.5, 1.8);
      a.fingers.forEach((finger, i) => {
        const outward = side > 0 ? i : 3 - i;
        const curl = (0.2 + outward * 0.1) * (1 - open * 0.75);
        finger.rotation.set(-curl, 0, (i - 1.5) * (0.1 + open * 0.2));
        a.tips[i].rotation.x = -curl * 1.3;
      });
    };
    arm(this.armL, p.armL, q?.armL, this.sway.wristL);
    arm(this.armR, p.armR, q?.armR, this.sway.wristR);

    const leg = (l: Leg, pose: LegPose, side: 1 | -1) => {
      l.hip.rotation.set(-pose.lift, 0, pose.spread * side);
      l.knee.rotation.x = pose.knee;
      // Keep the sole level, also with the legs apart, tipped up onto the toes when asked; the toes stay
      // on the ground then. A paw in the air hangs a little, toes down, and lands flat again. A leg
      // stretched out forwards, sitting, rests on its heel with the toes up instead of digging the sole in.
      const hang = THREE.MathUtils.smoothstep(lifted(pose), 0.01, 0.1);
      const stretched = THREE.MathUtils.smoothstep(pose.lift - pose.knee, 0.9, 1.35);
      l.foot.rotation.x = (pose.lift - pose.knee) * (1 - stretched) + stretched * 0.3 + p.toes * 0.6 + hang * 0.3;
      l.foot.rotation.z = -pose.spread * side;
      l.toes.rotation.x = -p.toes * 0.6 + hang * 0.2;
    };
    leg(this.legL, p.legL, 1);
    leg(this.legR, p.legR, -1);

    // The tail swings after the hips: down when they go up, aside when they turn.
    const tailDip = this.sway.tail.step(-rise * 0.5, step);
    const tailSide = this.sway.tailSide.step(-rate(p.turn, q?.turn, 8) * 0.12 - rate(p.shift, q?.shift, 3) * 1.5, step);
    this.tail.rotation.set(Math.sin(time * 1.7) * 0.05 + tailDip, Math.sin(time * 2.6) * 0.35 + tailSide, 0);

    // Blink every few seconds.
    const blink = time % 3.7 < 0.12 ? 0.1 : 1;
    const happy = this.joy > 0.5;
    for (const eye of this.eyes) {
      eye.scale.y = blink;
      eye.visible = !happy;
    }
    for (const arc of this.happyEyes) arc.visible = happy;
    for (const cheek of this.blush) (cheek.material as THREE.MeshBasicMaterial).opacity = this.joy * 0.75;
    // The ears wiggle with joy, and flop back when the fox goes up and forwards when it lands.
    const earBounce = THREE.MathUtils.clamp(this.sway.ears.step(-rise * 0.35, step), -0.5, 0.4);
    this.ears.forEach((ear, i) => {
      const side = i === 0 ? 1 : -1;
      ear.rotation.z = (-0.35 + Math.sin(time * 9 + i) * 0.18 * this.joy) * side;
      ear.rotation.x = -0.15 - this.earsBack * 1.35 + earBounce;
    });

    // Talking: the mouth opens and closes smoothly about four syllables a second, some wider than others,
    // and eases shut when the voice stops – never a smile line stretched up and down, which looked odd.
    const syllable = 0.5 - 0.5 * Math.cos(time * 24);
    const stress = 0.65 + 0.35 * Math.sin(time * 2.3) * Math.sin(time * 1.3 + 1);
    this.speechWeight = live ? THREE.MathUtils.damp(this.speechWeight, this.talking ? 1 : 0, 12, dt) : this.talking ? 1 : 0;
    this.speechOpen = live ? THREE.MathUtils.damp(this.speechOpen, syllable * stress, 25, dt) : syllable * stress;
    const open = this.speechOpen * this.speechWeight;
    const talkingNow = this.speechWeight > 0.02;
    this.mouth.visible = !happy && !talkingNow;
    this.speech.visible = !happy && talkingNow;
    this.speech.scale.set(0.85 + open * 0.15, 0.3 + open * 0.7, 1);
    this.laugh.visible = happy;
    const laughOpen = 0.85 + (talkingNow ? open * 0.3 : Math.sin(time * 6) * 0.08);
    this.laugh.scale.set(1, laughOpen, 1);

    // Only the limbs the movement is about show through the body.
    let marking = false;
    for (const [part, m] of this.markers) {
      m.stencilWrite = this.focus.includes(part);
      marking ||= m.stencilWrite;
    }
    // Without a mark they would draw nothing, at the cost of a draw call each.
    for (const ghost of this.ghosts) ghost.visible = marking;

    this.glowMoving(p, time);
  }

  /** A point given in the body's own space (fox units, x to the fox's left, z ahead), in world space. */
  bodyPoint(local: THREE.Vector3, out: THREE.Vector3) {
    this.spine.updateWorldMatrix(true, false);
    return this.spine.localToWorld(out.copy(local));
  }

  /** A point given in the space of the hips (fox units, like bodyPoint but not bent or twisted with the body), in world space. */
  hipsPoint(local: THREE.Vector3, out: THREE.Vector3) {
    this.hips.updateWorldMatrix(true, false);
    return this.hips.localToWorld(out.copy(local));
  }

  /**
   * Tells how deep a point (world space) lies inside the torso or the skull, in fox units, 0 or less outside – for the
   * body as it stands now. So a test can tell that nothing the fox holds, and none of its own paws, reaches into its
   * body, nor any of its arms (`collisions.*.test.ts`).
   */
  insideNow() {
    this.spine.updateWorldMatrix(true, false);
    this.head.updateWorldMatrix(false, false);
    const toSpine = this.spine.matrixWorld.clone().invert();
    const toFace = this.head.matrixWorld
      .clone()
      .invert()
      .premultiply(new THREE.Matrix4().makeScale(1 / HEAD_SCALE, 1 / HEAD_SCALE, 1 / HEAD_SCALE));
    const p = new THREE.Vector3();
    const [sx, sy, sz] = SKULL.scale;
    return (world: THREE.Vector3) => {
      p.copy(world).applyMatrix4(toSpine);
      let deep = -Infinity;
      const r = torsoHalfWidth(p.y);
      if (r > 0) deep = (1 - Math.hypot(p.x / r, p.z / (r * torsoDepth(p.y, p.z > 0)))) * r;
      // The skull, as the face draws it.
      p.copy(world).applyMatrix4(toFace);
      const s = Math.hypot(p.x / sx, (p.y - SKULL.y) / sy, p.z / sz) / SKULL.radius;
      return Math.max(deep, (1 - s) * SKULL.radius * HEAD_SCALE * sy);
    };
  }

  /** The forearm's place in the world (elbow at the origin, the wrist at -FOREARM on y), e.g. for a brush held along it. */
  forearm(hand: "L" | "R", out: THREE.Matrix4) {
    const elbow = (hand === "L" ? this.armL : this.armR).elbow;
    elbow.updateWorldMatrix(true, false);
    return out.copy(elbow.matrixWorld);
  }

  /**
   * The middle line of a leg right now, in world space: hip, knee, ankle and the sole under the ball of the foot, e.g.
   * to tell that what rolls between the feet stays clear of the legs (treasureIsland.test.ts). The leg is at most
   * `LEG_THICKNESS` (fox units) from this line.
   */
  legLine(side: "L" | "R") {
    const leg = side === "L" ? this.legL : this.legR;
    leg.foot.updateWorldMatrix(true, false);
    return [leg.hip, leg.knee, leg.foot].map((g) => g.getWorldPosition(new THREE.Vector3())).concat(leg.foot.localToWorld(new THREE.Vector3(0, -0.04, 0.05)));
  }

  /** Where a paw would hold a bar right now, in world space. */
  gripPoint(hand: "L" | "R", out: THREE.Vector3) {
    return (hand === "L" ? this.handL : this.handR).localToWorld(out.copy(GRIP));
  }

  /**
   * Puts a paw on a bar: `target` (world space) comes to lie in the paw, the bar runs along `along`
   * and the fingers close round it. The arm bends in the plane across the bar, the elbow down and
   * back – or, given `elbow` (a direction in the body's own space, like bodyPoint's), towards that, the forearm
   * turning so the bar still lies across the paw: an arm reaching across in front of the body bends its elbow
   * forwards, under the chin, never back through the chest or the head. `elbowWeight` blends from the usual bend (0)
   * to that direction (1), so a hold can take it only for the moment it needs it (laying something down across the
   * body) and bend as before everywhere else. `weight` blends from the pose (0) to holding on (1). Called after
   * apply(), every frame.
   */
  hold(hand: "L" | "R", target: THREE.Vector3, along: THREE.Vector3, weight: number, elbow?: THREE.Vector3, elbowWeight = 1) {
    if (weight <= 0) return;
    const a = hand === "L" ? this.armL : this.armR;
    const side = hand === "L" ? 1 : -1;
    // In the space of the body the shoulder hangs from, in the fox's own units.
    this.spine.updateWorldMatrix(true, false);
    const toBody = new THREE.Matrix4().copy(this.spine.matrixWorld).invert();
    const reach = new THREE.Vector3().copy(target).applyMatrix4(toBody).sub(a.shoulder.position);
    const bar = new THREE.Vector3().copy(along).transformDirection(toBody);
    // The paw holds the bar a little in front of the forearm's line.
    const forearm = Math.hypot(FOREARM - GRIP.y, GRIP.z);
    const offset = Math.atan2(GRIP.z, FOREARM - GRIP.y);
    const dist = THREE.MathUtils.clamp(reach.length(), Math.abs(UPPER_ARM - forearm) + 0.001, UPPER_ARM + forearm - 0.001);
    const dir = reach.normalize();
    const across = bar.addScaledVector(dir, -bar.dot(dir));
    if (across.lengthSq() < 1e-6) across.set(1, 0, 0);
    across.normalize();
    const toElbow = new THREE.Vector3().crossVectors(across, dir);
    if (toElbow.dot(new THREE.Vector3(side * 0.3, -1, -0.6)) < 0) toElbow.negate();
    const steered = elbow !== undefined && elbowWeight > 0;
    if (steered) {
      const wanted = elbow.clone().addScaledVector(dir, -elbow.dot(dir));
      if (wanted.lengthSq() > 1e-6) {
        // Round the arm's axis from the usual bend towards the wanted one: both lie across it.
        const angle = Math.atan2(new THREE.Vector3().crossVectors(toElbow, wanted.normalize()).dot(dir), toElbow.dot(wanted));
        toElbow.applyAxisAngle(dir, angle * Math.min(1, elbowWeight)).normalize();
      }
    }
    const cosShoulder = (UPPER_ARM ** 2 + dist ** 2 - forearm ** 2) / (2 * UPPER_ARM * dist);
    const cosElbow = (UPPER_ARM ** 2 + forearm ** 2 - dist ** 2) / (2 * UPPER_ARM * forearm);
    const shoulderAngle = Math.acos(THREE.MathUtils.clamp(cosShoulder, -1, 1));
    const bend = Math.max(0, Math.PI - Math.acos(THREE.MathUtils.clamp(cosElbow, -1, 1)) - offset);
    const upperDir = dir.clone().multiplyScalar(Math.cos(shoulderAngle)).addScaledVector(toElbow, Math.sin(shoulderAngle));
    // The upper arm hangs along -y and the elbow bends it towards +z: towards where the paw goes.
    const y = upperDir.clone().negate();
    const z = dir.addScaledVector(upperDir, -dir.dot(upperDir)).normalize();
    const x = new THREE.Vector3().crossVectors(y, z);
    const held = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    a.shoulder.quaternion.multiply(a.upper.quaternion).slerp(held, weight);
    a.upper.quaternion.identity();
    a.elbow.rotation.x += (-bend - a.elbow.rotation.x) * weight;
    a.hand.rotation.x *= 1 - weight;
    a.hand.rotation.z *= 1 - weight;
    // Bent the usual way the bar already lies across the paw (along its x); bent another way, the forearm turns
    // round itself until it does again, the shorter way round.
    let turn = 0;
    if (steered) {
      a.shoulder.updateMatrixWorld(true);
      const inElbow = along.clone().transformDirection(a.elbow.matrixWorld.clone().invert());
      turn = Math.atan2(-inElbow.z, inElbow.x);
      if (turn > Math.PI / 2) turn -= Math.PI;
      if (turn < -Math.PI / 2) turn += Math.PI;
    }
    a.hand.rotation.y += (turn - a.hand.rotation.y) * weight;
    a.fingers.forEach((finger, i) => {
      finger.rotation.x += (-GRIP_CURL * 0.6 - finger.rotation.x) * weight;
      a.tips[i].rotation.x += (-GRIP_CURL * 0.5 - a.tips[i].rotation.x) * weight;
    });
    a.shoulder.updateMatrixWorld(true);
  }

  /** Lets the parts that move right now glow, so the movement stands out. */
  private glowMoving(p: Pose, time: number) {
    const q = this.previous;
    const dt = time - this.previousTime;
    this.previous = structuredClone(p);
    this.previousTime = time;
    // After a jump in the story there is no speed to measure.
    if (!q || dt <= 0 || dt > 0.2) return;
    const d = (a: number, b: number) => Math.abs(a - b);
    const arm = (a: ArmPose, b: ArmPose) => d(a.raise, b.raise) + d(a.spread, b.spread) + d(a.elbow, b.elbow) * 0.7 + d(a.twist, b.twist) * 0.5;
    const leg = (a: LegPose, b: LegPose) => d(a.lift, b.lift) + d(a.knee, b.knee) * 0.6 + d(a.spread, b.spread);
    const body = d(p.lean, q.lean) + d(p.bend, q.bend) + d(p.twist, q.twist) + d(p.turn, q.turn) * 0.5 + (d(p.lift, q.lift) + d(p.shift, q.shift)) * 4;
    const head = d(p.headPitch, q.headPitch) + d(p.headYaw, q.headYaw) + d(p.headTilt, q.headTilt);
    // Change per second (radians, roughly); a calm movement is about 1.
    const speed: Record<ContourPart, number> = {
      armL: arm(p.armL, q.armL) / dt,
      armR: arm(p.armR, q.armR) / dt,
      legL: leg(p.legL, q.legL) / dt,
      legR: leg(p.legR, q.legR) / dt,
      body: body / dt,
      head: Math.max(head, body * 0.8) / dt,
    };
    for (const part of CONTOUR_PARTS) {
      const target = this.focus.includes(part) ? THREE.MathUtils.smoothstep(speed[part], 0.25, 1.0) : 0;
      const now = this.activity[part];
      // Comes on quickly, fades slowly, so it stays on through the pauses of a movement.
      this.activity[part] = now + (target - now) * Math.min(1, dt * (target > now ? 8 : 1.2));
      this.contour.set(part, this.activity[part] * this.highlight);
    }
  }
}
