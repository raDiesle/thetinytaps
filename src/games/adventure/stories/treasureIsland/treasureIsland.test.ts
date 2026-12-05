import { expect, test } from "bun:test";
import * as THREE from "three";
import { Guide, restPose } from "../../three/guide";
import { seeded, TURTLE_BACK, TURTLE_HALF_WIDTH } from "../../three/props";
import { TREASURE_ISLAND } from ".";
import {
  BIRD_SCALE,
  BIRDS_PER_BEAT,
  CHEST_SAND,
  COIN_STAND,
  DRUM_HAND,
  DRUM_RADIUS,
  DRUMS_CAMERA_BACK,
  drumBirdSpot,
  GATE_BEAM,
  GATE_LIFT,
  MONKEY_Z,
  PARTY,
  APPLE_Z,
} from "./layout";
import { CYCLES, clipLength, goes, S, TRAVEL } from "./script";
import { PLANS } from "./versions";

test("every movement of the Schatzinsel ends after whole goes, so each go has its target", () => {
  CYCLES.forEach((cycle, step) => {
    if (!cycle) return;
    const goes = (clipLength(step) - cycle.from) / cycle.seconds;
    expect(Math.abs(goes - Math.round(goes)), `step ${step}: ${goes} goes`).toBeLessThan(0.01);
    expect(Math.round(goes), `step ${step}`).toBeGreaterThanOrEqual(2);
  });
});

test("the Schatzinsel has a cycle and lines for every step", () => {
  const steps = TREASURE_ISLAND.sequence.steps.length;
  expect(CYCLES.length).toBe(steps);
  expect(TREASURE_ISLAND.lines.length).toBe(steps);
  expect(TREASURE_ISLAND.lead.length).toBe(steps);
  expect(TREASURE_ISLAND.demo.length).toBe(steps);
});

test("Die Schatzinsel comes in three lengths: the shorter ones without the star boxes, the short one without the crank too", () => {
  const { normal, kurz } = PLANS;
  expect(PLANS.lang.order).toEqual(Object.values(S));
  for (const plan of [normal, kurz]) {
    expect(plan.order).not.toContain(S.jump);
    // Up to the coconuts, then straight to the treasure, which stands in the way there.
    expect(plan.order.slice(-3)).toEqual([S.coins, S.hooray, S.bye]);
    expect(plan.order).not.toContain(S.apples);
    expect(plan.order).not.toContain(S.key);
    expect(plan.whole).toBe(false);
  }
  expect(normal.order[normal.order.indexOf(S.coins) - 1]).toBe(S.monkeys);
  expect(kurz.order).not.toContain(S.gate);
  const length = (story: typeof TREASURE_ISLAND) => story.sequence.steps.reduce((sum, step, i) => sum + step.seconds + story.demo[i], 0);
  const short = TREASURE_ISLAND.versions!.kurz!;
  const middle = TREASURE_ISLAND.versions!.normal!;
  expect(length(short)).toBeLessThan(length(middle));
  expect(length(middle)).toBeLessThan(length(TREASURE_ISLAND));
});

// The double paddle was too hard to copy early on (user feedback, December 2026): it comes back only at the long
// version's end, after the treasure and the hooray, once the child has paddled with its paws.
test("only the long version rows away with the double paddle, after the hooray and long after paddling with the paws", () => {
  expect(PLANS.lang.order.slice(-4)).toEqual([S.hooray, S.sitBack, S.row, S.bye]);
  expect(PLANS.lang.order.indexOf(S.paddle)).toBeLessThan(PLANS.lang.order.indexOf(S.row));
  for (const plan of [PLANS.normal, PLANS.kurz]) {
    expect(plan.order).not.toContain(S.row);
    expect(plan.order).not.toContain(S.sitBack);
  }
  for (const length of ["normal", "kurz"] as const) {
    const moves = TREASURE_ISLAND.versions![length]!.sequence.steps.map((step) => step.movement);
    expect(moves, length).not.toContain("canoe_paddle");
  }
});

test("in the shorter versions every movement lasts as long as in the whole story, so its goes still meet their targets", () => {
  for (const length of ["normal", "kurz"] as const) {
    const story = TREASURE_ISLAND.versions![length]!;
    const plan = PLANS[length];
    expect(story.lines.length).toBe(plan.order.length);
    expect(story.lead.length).toBe(plan.order.length);
    story.sequence.steps.forEach((step, i) => {
      const full = plan.order[i];
      expect(step.movement).toBe(TREASURE_ISLAND.sequence.steps[full].movement);
      // Only the travel before it changes: the movement and its praise stay.
      expect(step.seconds - (story.lead[i] - story.demo[i])).toBeCloseTo(TREASURE_ISLAND.sequence.steps[full].seconds - TRAVEL[full], 6);
      // Ole never walks faster than in the whole story; only before the coins it is shorter, with nothing carried up.
      if (full !== S.coins) expect(story.lead[i] - story.demo[i]).toBeGreaterThanOrEqual(TRAVEL[full]);
    });
    // Nobody brings the chest standing in the way, so Tapsi says nothing of the crabs.
    expect(story.lines[plan.order.indexOf(S.coins)].situation).toBeUndefined();
  }
});

test("the chest standing in the way waits clear of Ole and the apple tree, and Tapsi still reaches it from Ole's back", () => {
  for (const plan of [PLANS.normal, PLANS.kurz]) {
    const { party } = plan;
    const chestZ = party.z - (PARTY.z - CHEST_SAND.z);
    // Ole stands where the coconuts stopped rolling, the chest before it on the path, the apple tree further on.
    expect(party.z).toBeLessThan(MONKEY_Z);
    expect(chestZ).toBeGreaterThan(APPLE_Z + 0.9);
  }
});

test("the gate rises high enough for Tapsi on Ole's back to ride through without touching it", () => {
  const guide = new Guide();
  guide.apply(restPose(), 0);
  guide.root.updateMatrixWorld(true);
  // From Tapsi's feet to the tips of the ears, standing on Ole's back.
  const top = new THREE.Box3().setFromObject(guide.root).max.y;
  expect(top).toBeGreaterThan(1.4);
  expect(GATE_LIFT, `ears at ${(TURTLE_BACK + top).toFixed(2)} m`).toBeGreaterThan(TURTLE_BACK + top + 0.3);
  // And the stakes' tips stay below the beam.
  expect(GATE_LIFT + 2.3).toBeLessThan(GATE_BEAM - 0.13);
});

test("at the end Tapsi stays on Ole's back, and the chest comes to Tapsi instead", () => {
  // Ole lies side on at the party, so world z runs across its shell (the shell's half width).
  const onShell = Math.hypot(COIN_STAND.x - PARTY.x, COIN_STAND.z - PARTY.z);
  expect(onShell).toBeLessThan(TURTLE_HALF_WIDTH * 0.7);
  // The chest stands in the sand just past the shell's edge, within reach of the paws.
  const chest = Math.hypot(CHEST_SAND.x - PARTY.x, CHEST_SAND.z - PARTY.z);
  expect(chest).toBeGreaterThan(TURTLE_HALF_WIDTH + 0.3);
  expect(Math.hypot(CHEST_SAND.x - COIN_STAND.x, CHEST_SAND.z - COIN_STAND.z)).toBeLessThan(0.9);
});

test("the birds at the drums sit big beside the drums as the camera behind Tapsi sees them, never behind a drum or Tapsi", () => {
  // From high up and far back they sat small behind Tapsi's legs and the drums, and nobody saw what the drumming was for.
  expect(BIRDS_PER_BEAT).toBeGreaterThanOrEqual(2);
  expect(BIRD_SCALE).toBeGreaterThanOrEqual(2.5);
  // How far out to the side a drum's outer edge reaches, seen from the camera (tangent of the angle).
  const drumEdge = (DRUM_HAND.x + DRUM_RADIUS) / (DRUMS_CAMERA_BACK + DRUM_HAND.z);
  const beats = goes(S.drums) * 2;
  for (let n = 0; n < beats * BIRDS_PER_BEAT; n++) {
    const { x, ahead, side } = drumBirdSpot(n, seeded(40 + n));
    expect(Math.sign(x), `bird ${n}`).toBe(side);
    expect(Math.abs(x) / (DRUMS_CAMERA_BACK + ahead), `bird ${n}`).toBeGreaterThan(drumEdge);
    expect(ahead, `bird ${n}`).toBeGreaterThan(DRUM_HAND.z + 1);
  }
});
