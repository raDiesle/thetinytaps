import { expect } from "bun:test";
import * as THREE from "three";
import { heavyTest } from "@/heavyTest";
import { CLOUD_TRIP } from "../stories/cloudTrip";
import { FIRE_RESCUE } from "../stories/fireRescue";
import { TREASURE_ISLAND } from "../stories/treasureIsland";
import type { Story } from "../stories/story";
import { WINTER_FOREST } from "../stories/winterForest";
import { Guide } from "./guide";
import { quietStage, shown, withoutScreen } from "./headless";
import { storyFrame, storyPose, storyTimes, worldPose } from "./player";

// A companion flying along (Kiki the parrot in Fire Rescue) goes round things, never through them, and is seen: never
// hidden behind a thing for long, nor out of the picture, nor under the dancer's box in the bottom right corner (user
// feedback, November 2026: Kiki flew through the house and hovered behind the bell's post the whole greeting). The
// story is played frame by frame without a screen, as the player plays it.

/** Seconds between the frames checked. */
const EVERY = 0.1;
/** The longest a companion may be hidden, out of the picture or under the dancer's box at a time, in seconds: flying
 * past a thing, or across the picture's edge while the camera swings round to the next step, is fine. */
const AT_MOST = 1.5;
/** Seconds into the first step the companion flies in from afar, and is not looked for yet. */
const FLYING_IN = 3;
/** The screen's shape the pictures are checked at (a tablet on its side, 1024 × 640). */
const ASPECT = 1.6;
/** The dancer's box in the bottom right corner, in the picture's -1…1 space (measured at 1024 × 640), with a margin. */
const DANCER = { left: 0.5, top: -0.02 };
/** How far in from the picture's edges the companion's middle stays, in the picture's -1…1 space. */
const EDGE = 0.92;

/**
 * The meshes something can't go through nor be seen through: shown, not see-through, Tapsi among them, not the
 * companion itself, nor what a story marks as `userData.passable` (the Wolkenreise's clouds).
 */
function solids(scene: THREE.Scene, companion: THREE.Object3D) {
  const out: THREE.Mesh[] = [];
  const skip = new Set<THREE.Object3D>([companion]);
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    for (let at: THREE.Object3D | null = o; at; at = at.parent) if (skip.has(at) || at.userData.passable) return;
    const materials = Array.isArray(o.material) ? o.material : [o.material];
    if (materials.some((m: THREE.Material) => m.transparent || m.opacity < 1)) return;
    if (shown(o)) out.push(o);
  });
  return out;
}

const box = new THREE.Box3();
const span = new THREE.Box3();
/** The side of a cell of a geometry's grid, in its own units. */
const CELL = 1;

/** A geometry's triangles sorted into cells of CELL, so a short line tests only the few near it. */
interface Grid {
  /** Which geometry state it was made for: the positions' version and the draw range, which a story may change. */
  key: string;
  cells: Map<string, number[]>;
  /** The three corners of every triangle, by its number. */
  corners: Uint32Array;
}
const grids = new WeakMap<THREE.BufferGeometry, Grid>();

/** The grid of `geometry` as it is now, made again when its positions or draw range changed. */
function gridOf(geometry: THREE.BufferGeometry): Grid {
  const position = geometry.getAttribute("position");
  const { start, count } = geometry.drawRange;
  const version = position instanceof THREE.InterleavedBufferAttribute ? position.data.version : position.version;
  const key = `${version} ${start} ${count}`;
  const had = grids.get(geometry);
  if (had?.key === key) return had;
  const index = geometry.index;
  const total = index ? index.count : position.count;
  const from = Math.max(0, start);
  const to = Math.min(total, count === Number.POSITIVE_INFINITY ? total : from + count);
  const corners = new Uint32Array(Math.max(0, Math.floor((to - from) / 3)) * 3);
  for (let i = 0; i < corners.length; i++) corners[i] = index ? index.getX(from + i) : from + i;
  const cells = new Map<string, number[]>();
  const tri = new THREE.Box3();
  const at = new THREE.Vector3();
  for (let t = 0; t < corners.length / 3; t++) {
    tri.makeEmpty();
    for (let c = 0; c < 3; c++) tri.expandByPoint(at.fromBufferAttribute(position, corners[t * 3 + c]));
    for (let x = Math.floor(tri.min.x / CELL); x <= Math.floor(tri.max.x / CELL); x++)
      for (let y = Math.floor(tri.min.y / CELL); y <= Math.floor(tri.max.y / CELL); y++)
        for (let z = Math.floor(tri.min.z / CELL); z <= Math.floor(tri.max.z / CELL); z++) {
          const name = `${x},${y},${z}`;
          const list = cells.get(name);
          if (list) list.push(t);
          else cells.set(name, [t]);
        }
  }
  const grid = { key, cells, corners };
  grids.set(geometry, grid);
  return grid;
}

const [a, b, c, hitAt, localFrom, localTo, way] = Array.from({ length: 7 }, () => new THREE.Vector3());
const inverse = new THREE.Matrix4();
const placed = new THREE.Matrix4();
const localRay = new THREE.Ray();

/** Where the line from `from` to `to` (world) first passes through `geometry` placed by `matrix`, in the world; undefined where it doesn't. */
function meshHit(geometry: THREE.BufferGeometry, matrix: THREE.Matrix4, from: THREE.Vector3, to: THREE.Vector3) {
  inverse.copy(matrix).invert();
  localFrom.copy(from).applyMatrix4(inverse);
  localTo.copy(to).applyMatrix4(inverse);
  const length = localFrom.distanceTo(localTo);
  if (length < 1e-9) return undefined;
  localRay.set(localFrom, way.subVectors(localTo, localFrom).divideScalar(length));
  const { cells, corners } = gridOf(geometry);
  const position = geometry.getAttribute("position");
  span.makeEmpty().expandByPoint(localFrom).expandByPoint(localTo);
  const tested = new Set<number>();
  let best = Number.POSITIVE_INFINITY;
  for (let x = Math.floor(span.min.x / CELL); x <= Math.floor(span.max.x / CELL); x++)
    for (let y = Math.floor(span.min.y / CELL); y <= Math.floor(span.max.y / CELL); y++)
      for (let z = Math.floor(span.min.z / CELL); z <= Math.floor(span.max.z / CELL); z++)
        for (const t of cells.get(`${x},${y},${z}`) ?? []) {
          if (tested.has(t)) continue;
          tested.add(t);
          a.fromBufferAttribute(position, corners[t * 3]);
          b.fromBufferAttribute(position, corners[t * 3 + 1]);
          c.fromBufferAttribute(position, corners[t * 3 + 2]);
          if (!localRay.intersectTriangle(a, b, c, false, hitAt)) continue;
          const d = hitAt.distanceTo(localFrom);
          if (d <= length && d < best) best = d;
        }
  if (best === Number.POSITIVE_INFINITY) return undefined;
  return localRay.at(best, new THREE.Vector3()).applyMatrix4(matrix);
}

/**
 * The first solid thing the line from `from` to `to` passes through, and where. Only meshes whose box the line's box
 * touches are looked at, and in those only the triangles near the line (`gridOf`): three.js's raycast tests every
 * triangle of the baked scenery, one big mesh, which made the Schatzinsel's six minutes take over half a minute.
 * Skinned meshes (Tapsi's limbs) lie in their bones' spaces and go through three.js's raycast.
 */
function through(ray: THREE.Raycaster, meshes: THREE.Mesh[], from: THREE.Vector3, to: THREE.Vector3) {
  const line = new THREE.Box3().expandByPoint(from).expandByPoint(to);
  let found: { object: THREE.Object3D; point: THREE.Vector3; distance: number } | undefined;
  for (const mesh of meshes) {
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    // Each copy of an InstancedMesh (the apples) is a thing of its own; one scaled to nothing is hidden.
    const copies = mesh instanceof THREE.InstancedMesh ? mesh.count : 1;
    for (let i = 0; i < copies; i++) {
      if (mesh instanceof THREE.InstancedMesh) {
        mesh.getMatrixAt(i, placed);
        if (placed.determinant() === 0) continue;
        placed.premultiply(mesh.matrixWorld);
      } else placed.copy(mesh.matrixWorld);
      if (
        !box
          .copy(mesh.geometry.boundingBox as THREE.Box3)
          .applyMatrix4(placed)
          .intersectsBox(line)
      )
        continue;
      let point: THREE.Vector3 | undefined;
      if (mesh instanceof THREE.SkinnedMesh) {
        ray.set(from, way.subVectors(to, from).normalize());
        ray.far = from.distanceTo(to);
        point = ray.intersectObject(mesh, false)[0]?.point;
      } else point = meshHit(mesh.geometry, placed, from, to);
      const distance = point ? point.distanceTo(from) : Number.POSITIVE_INFINITY;
      if (point && (!found || distance < found.distance)) found = { object: mesh, point, distance };
    }
  }
  return found;
}

/** A thing's name for the report: its own, else the nearest named one above it. */
function nameOf(o: THREE.Object3D) {
  for (let at: THREE.Object3D | null = o; at; at = at.parent) if (at.name) return at.name;
  return "a solid thing";
}

/**
 * What goes wrong with the companion named `name`, as short lines naming the step and the time. `seen` also asks that it
 * stays in the picture and in sight; without it, only that it flies through nothing.
 */
function companionTrouble(story: Story, name: string, { seen: checkSeen = true } = {}) {
  const stage = quietStage();
  stage.camera.aspect = ASPECT;
  stage.camera.updateProjectionMatrix();
  const guide = new Guide();
  stage.scene.add(guide.root);
  const world = withoutScreen(() => story.build(stage, guide, () => {}));
  const companion = stage.scene.getObjectByName(name);
  if (!companion) return [`no ${name} in the scene`];
  const { starts, total } = storyTimes(story);
  const trouble = new Set<string>();
  const ray = new THREE.Raycaster();
  const [now, was, dir, seen] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  /** Since when each problem lasts. */
  const since = new Map<string, number>();
  let before = -EVERY;
  let first = true;
  for (let t = 0; t <= total; t += EVERY) {
    const f = storyFrame(story, starts, t, before, EVERY);
    before = t;
    const result = world.update(f);
    guide.apply(worldPose(storyPose(story, f, result.walking ? 1 : 0), result), t);
    world.afterPose?.(f);
    stage.scene.updateMatrixWorld(true);
    companion.getWorldPosition(now);
    const at = `step ${f.opening === null ? f.step : "opening"} at ${t.toFixed(1)} s`;
    // Through nothing: the way since the last frame crosses no solid thing, Tapsi included.
    if (!first && now.distanceTo(was) > 1e-4) {
      const hit = through(ray, solids(stage.scene, companion), was, now);
      if (hit) {
        const p = hit.point;
        trouble.add(`${name} flies through ${nameOf(hit.object)} in ${at} (at ${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)})`);
      }
    }
    first = false;
    was.copy(now);
    if (f.opening !== null || !checkSeen) continue;
    // Seen: in the picture, clear of the dancer's box, and not hidden behind a thing – each for no longer than AT_MOST.
    // Not while it flies in at the start, nor as it flies off in the last step's praise.
    if ((f.step === 0 && f.local < FLYING_IN) || (f.step === story.sequence.steps.length - 1 && f.praise > 0)) continue;
    const camera = stage.camera;
    camera.updateMatrixWorld(true);
    seen.copy(now).project(camera);
    const out = Math.abs(seen.x) > EDGE || Math.abs(seen.y) > EDGE || seen.z > 1;
    const eye = dir.subVectors(camera.position, now).setLength(0.15).add(now);
    const problems = {
      "out of the picture": out,
      "under the dancer's box": !out && seen.x > DANCER.left && seen.y < DANCER.top,
      "hidden behind something": through(ray, solids(stage.scene, companion), camera.position, eye) !== undefined,
    };
    // COMPANION_LOG=1 bun test … prints where the companion is in the picture at every frame with a problem.
    if (process.env.COMPANION_LOG && Object.values(problems).some(Boolean)) console.log(at, seen.x.toFixed(2), seen.y.toFixed(2), JSON.stringify(problems));
    for (const [what, on] of Object.entries(problems)) {
      if (!on) since.delete(what);
      else if (!since.has(what)) since.set(what, t);
      else if (t - (since.get(what) ?? t) > AT_MOST) trouble.add(`${name} ${what} in step ${f.step} from ${since.get(what)?.toFixed(1)} s`);
    }
  }
  return [...trouble].slice(0, 12);
}

heavyTest("in Fire Rescue Kiki flies round things and is always seen", () => {
  expect(companionTrouble(FIRE_RESCUE, "Kiki")).toEqual([]);
});

heavyTest("in Snowy Forest Kiki flies round things and is always seen", () => {
  expect(companionTrouble(WINTER_FOREST, "Kiki")).toEqual([]);
});

// In the older stories only that Kiki flies through nothing (user feedback, 29 November 2026, Die Schatzinsel).
heavyTest("in Die Schatzinsel Kiki flies round things", () => {
  expect(companionTrouble(TREASURE_ISLAND, "Kiki", { seen: false })).toEqual([]);
});

heavyTest("in the shorter Schatzinsel versions Kiki flies round things", () => {
  for (const length of ["normal", "kurz"] as const) expect(companionTrouble(TREASURE_ISLAND.versions![length]!, "Kiki", { seen: false })).toEqual([]);
});

heavyTest("in Die Wolkenreise Kiki flies round things", () => {
  expect(companionTrouble(CLOUD_TRIP, "Kiki", { seen: false })).toEqual([]);
});
