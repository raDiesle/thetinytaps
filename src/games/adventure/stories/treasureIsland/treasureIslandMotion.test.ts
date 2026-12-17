import { expect } from "bun:test";
import * as THREE from "three";
import { heavyTest } from "@/heavyTest";
import { HAND_PADDLE_DIP, HAND_PADDLE_PERIOD } from "../../three/clips";
import { GUIDE_SIZE, Guide, LEG_THICKNESS } from "../../three/guide";
import { quietStage, withoutScreen } from "../../three/headless";
import { storyFrame, storyPose, storyTimes, worldPose } from "../../three/player";
import { PADDLE_REACH, TURTLE_BACK, TURTLE_HALF_WIDTH, turtleTop } from "../../three/props";
import type { StoryFrame, StoryWorld } from "../story";
import { TREASURE_ISLAND } from ".";
import { ROLL_MIDDLE_RADIUS, ROLL_RADIUS, SIT_DROP, TURTLE_FLOAT } from "./layout";
import { goes, S } from "./script";

// How Tapsi's body meets what it moves in the Schatzinsel, played frame by frame without a screen: heavy tests, run
// before every commit and skipped on CI (`src/heavyTest.ts`).

/**
 * Plays the whole Schatzinsel without a screen, as the player does, and calls `look` with every frame of step `step`
 * once Tapsi is posed (every `every` s there; coarser before).
 */
function playStep(step: number, every: number, look: (f: StoryFrame, guide: Guide, scene: THREE.Scene, world: StoryWorld, camera: THREE.Camera) => void) {
  const stage = quietStage();
  const guide = new Guide();
  stage.scene.add(guide.root);
  const world = withoutScreen(() => TREASURE_ISLAND.build(stage, guide, () => {}));
  const { starts } = storyTimes(TREASURE_ISLAND);
  let before = -0.1;
  for (let t = 0; t < starts[step + 1]; t += t < starts[step] - 0.2 ? 0.1 : every) {
    const f = storyFrame(TREASURE_ISLAND, starts, t, before, t - before);
    before = t;
    const result = world.update(f);
    guide.apply(worldPose(storyPose(TREASURE_ISLAND, f, result.walking ? 1 : 0), result), t);
    world.afterPose?.(f);
    if (f.step === step && f.opening === null) look(f, guide, stage.scene, world, stage.camera);
  }
}

// Rowing with a double paddle was too hard for a toddler to copy (user feedback, December 2026): Tapsi paddles with
// its paws, one after the other, reaching forwards and down into the water beside Ole.
heavyTest("paddling with the paws, each paw comes down into the water beside Ole's shell and never into the shell", () => {
  const half = HAND_PADDLE_PERIOD / 2;
  const dips: { n: number; out: number; above: number }[] = [];
  let deepest = 0;
  playStep(S.paddle, 0.025, (f, guide) => {
    // Tapsi sits in the middle of the shell, Ole looking at the island (-z), so the fox's right is +x.
    const ole = guide.root.getWorldPosition(new THREE.Vector3());
    ole.y -= TURTLE_BACK - SIT_DROP;
    const clip = f.act + f.demo;
    for (const hand of ["L", "R"] as const) {
      const paw = guide.gripPoint(hand, new THREE.Vector3());
      const shell = ole.y + turtleTop(ole.x - paw.x, ole.z - paw.z);
      deepest = Math.min(deepest, paw.y - shell);
      const n = Math.round((clip - HAND_PADDLE_DIP) / half);
      if ((n % 2 === 0) === (hand === "R") && n >= 0 && n < 2 * goes(S.paddle) && Math.abs(clip - (n * half + HAND_PADDLE_DIP)) < 0.0125) {
        // Out past the shell's edge on the paw's own side, and down at the water that Ole floats in.
        dips.push({ n, out: (paw.x - ole.x) * (hand === "R" ? 1 : -1), above: paw.y - (ole.y + TURTLE_FLOAT) });
      }
    }
  });
  expect(dips.length).toBe(2 * goes(S.paddle));
  for (const { n, out, above } of dips) {
    expect(out, `stroke ${n}: how far out`).toBeGreaterThan(TURTLE_HALF_WIDTH - 0.02);
    expect(above, `stroke ${n}: above the water`).toBeLessThan(0.08);
  }
  expect(deepest, "a paw in Ole's shell").toBeGreaterThan(-0.02);
});

// The double paddle comes back late and only in the long version (user request, December 2026): after the treasure
// Tapsi rows away from the island with it. Each blade dips into the water once a go, and neither the blades nor the
// shaft ever go into Ole's shell.
heavyTest("rowing away in the long version, each blade dips into the water once a go and the paddle stays out of Ole's shell", () => {
  const dips = [0, 0];
  const wasAbove = [true, true];
  let deepest = 0;
  playStep(S.row, 0.025, (f, guide, _scene, world) => {
    const paddle = world.held!()[1];
    if (!paddle.visible) return;
    // Tapsi sits in the middle of the shell facing Ole's head, so its own space is Ole's, up by its seat.
    const ole = guide.root.getWorldPosition(new THREE.Vector3());
    ole.y -= TURTLE_BACK - SIT_DROP;
    const toOle = guide.root.quaternion.clone().invert();
    paddle.updateWorldMatrix(true, false);
    for (let k = -1; k <= 1; k += 0.05) {
      const at = paddle
        .localToWorld(new THREE.Vector3(0, k * (PADDLE_REACH - 0.15), 0))
        .sub(ole)
        .applyQuaternion(toOle);
      deepest = Math.min(deepest, at.y - turtleTop(at.x, at.z));
    }
    const clip = f.act + f.demo;
    if (clip < 0 || f.praise >= 0) return;
    for (const [i, end] of [1, -1].entries()) {
      const tip = paddle.localToWorld(new THREE.Vector3(0, end * (PADDLE_REACH - 0.15), 0));
      const above = tip.y - (ole.y + TURTLE_FLOAT) > 0.12;
      if (wasAbove[i] && !above) dips[i]++;
      wasAbove[i] = above;
    }
  });
  expect(dips, "dips of each blade").toEqual([goes(S.row), goes(S.row)]);
  expect(deepest, "the paddle in Ole's shell").toBeGreaterThan(-0.02);
});

// From the low camera behind Tapsi the small coconuts were hard to see between the legs (user feedback, December
// 2026): the middle round's are bigger, as big as the straddled legs leave room for.
heavyTest("the big coconuts rolling between Tapsi's feet stay clear of the straddled legs", () => {
  expect(ROLL_MIDDLE_RADIUS).toBeGreaterThan(ROLL_RADIUS * 1.5);
  let closest = Infinity;
  let passed = 0;
  const segment = new THREE.Line3();
  const near = new THREE.Vector3();
  playStep(S.rollMiddle, 0.02, (_, guide, scene) => {
    const nuts = scene.children.filter((o) => o.visible && Math.abs(o.scale.x - ROLL_MIDDLE_RADIUS / 0.5) < 1e-6);
    for (const nut of nuts) {
      const at = nut.position;
      const tapsi = guide.root.position;
      if (Math.abs(at.z - tapsi.z) > 0.5) continue;
      if (Math.abs(at.z - tapsi.z) < 0.05) passed++;
      for (const side of ["L", "R"] as const) {
        const line = guide.legLine(side);
        for (let i = 1; i < line.length; i++) {
          segment.set(line[i - 1], line[i]).closestPointToPoint(at, true, near);
          closest = Math.min(closest, near.distanceTo(at) - ROLL_MIDDLE_RADIUS - LEG_THICKNESS * GUIDE_SIZE);
        }
      }
    }
  });
  expect(passed, "frames with a coconut right between the feet").toBeGreaterThan(0);
  expect(closest, "room between a coconut and a leg (m)").toBeGreaterThan(0.02);
});

// The camera looked at the lock itself, and as the lock dropped off the chest into the water it dipped after it: Tapsi
// stood there without a head for three seconds (found looking through the story's video, 16 December 2026).
heavyTest("while the key turns and the lock falls, Tapsi's head stays in the picture", () => {
  let highest = -Infinity;
  const forehead = new THREE.Vector3(0, 0.75, 0);
  const head = new THREE.Vector3();
  playStep(S.key, 0.05, (_, guide, _scene, _world, camera) => {
    camera.updateMatrixWorld(true);
    // The forehead, in the space of Tapsi's spine (the head sits 0.55 above it).
    guide.bodyPoint(forehead, head);
    highest = Math.max(highest, head.project(camera).y);
  });
  expect(highest, "Tapsi's head in the picture, 1 is its upper edge").toBeLessThan(1);
});
