/**
 * Where the ladybug on the shelf's sign „All Stories“ walks (`StoryTag`, user decision, 22 December 2026): at random
 * over the whole sign, its body always wholly on the sign – never sticking out over its edge, where the sign above or
 * anything round it could cover it – and resting only where it covers neither the sign's name nor its symbol, so it
 * crosses them on its way and never sits on them.
 */

/** A point on the sign, in px from its top left corner. */
export interface Point {
  x: number;
  y: number;
}

/** A rectangle on the sign, in px from its top left corner. */
export interface Rect extends Point {
  w: number;
  h: number;
}

/** What the walk is planned on: the sign's size, where its name and symbol stand and how big the ladybug is. */
export interface WalkArea {
  /** The sign's width and height. */
  w: number;
  h: number;
  /** The boxes of the sign's name and symbol, which the ladybug never rests on. */
  keepOff: Rect[];
  /** The ladybug's box (square), drawn so that it stays within its middle's circle of half this size. */
  bug: number;
}

/**
 * How far the ladybug's body reaches from its middle, at any heading, and a pixel more: the shelf's perspective tilts
 * the sign a little, and without it the bug's edge touched the sign's on a phone.
 */
export const reach = (area: WalkArea) => area.bug / 2 + 1;

/** Whether a ladybug with its middle at `p` lies wholly on the sign. */
export function onSign(p: Point, area: WalkArea): boolean {
  const r = reach(area);
  return p.x >= r - 0.01 && p.x <= area.w - r + 0.01 && p.y >= r - 0.01 && p.y <= area.h - r + 0.01;
}

/** Whether a ladybug with its middle at `p` covers any of the name or the symbol. */
export function coversText(p: Point, area: WalkArea): boolean {
  return fromText(p, area) < reach(area);
}

/** How far `p` lies from the nearest of the boxes kept free. */
function fromText(p: Point, area: WalkArea): number {
  return Math.min(
    ...area.keepOff.map((box) => Math.hypot(p.x - Math.max(box.x, Math.min(p.x, box.x + box.w)), p.y - Math.max(box.y, Math.min(p.y, box.y + box.h)))),
  );
}

/** A random place for the ladybug's middle on the sign. */
function anywhere(area: WalkArea, random: () => number): Point {
  const r = reach(area);
  return { x: r + random() * Math.max(0, area.w - 2 * r), y: r + random() * Math.max(0, area.h - 2 * r) };
}

/**
 * A random place on the sign off its name and symbol, where the ladybug may stop. Where the sign leaves no such place,
 * the one of its four corners farthest from them.
 */
export function restingPlace(area: WalkArea, random: () => number = Math.random): Point {
  for (let i = 0; i < 60; i++) {
    const p = anywhere(area, random);
    if (!coversText(p, area)) return p;
  }
  const r = reach(area);
  const corners = [
    { x: r, y: r },
    { x: area.w - r, y: r },
    { x: r, y: area.h - r },
    { x: area.w - r, y: area.h - r },
  ];
  return corners.sort((a, b) => fromText(b, area) - fromText(a, area))[0];
}

/**
 * One walk from `from`: one to three places anywhere on the sign, each at least a ladybug's length from the one before,
 * then a place off the name and symbol, where it rests. So it comes all over the sign and may cross the name on its
 * way, but never stops there for long.
 */
export function walkRound(area: WalkArea, from: Point, random: () => number = Math.random): Point[] {
  const count = 2 + Math.floor(random() * 3);
  const way: Point[] = [];
  let at = from;
  for (let i = 0; i < count; i++) {
    const pick = () => (i === count - 1 ? restingPlace(area, random) : anywhere(area, random));
    let next = pick();
    for (let tries = 0; tries < 20 && Math.hypot(next.x - at.x, next.y - at.y) < area.bug; tries++) next = pick();
    way.push(next);
    at = next;
  }
  return way;
}

/** A turn from `angle` to face `to`, the short way round (degrees; the ladybug is drawn facing right). */
export function turnTo(angle: number, to: Point, from: Point): number {
  const wanted = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
  const delta = ((((wanted - angle) % 360) + 540) % 360) - 180;
  return angle + delta;
}

/** One key frame of the walk: where the ladybug's middle is, which way it faces, and when (ms from the walk's start). */
export interface WalkFrame extends Point {
  angle: number;
  at: number;
}

/** How fast the ladybug walks, in its own lengths a second: slowly, as a ladybug crawls. */
export const BUG_LENGTHS_PER_SECOND = 1.3;

/** How long it takes to turn on the spot before it sets off again. */
export const TURN_MS = 350;

/**
 * The key frames of a walk along `way` from `from`, facing `angle` at the start: at each place it first turns on the
 * spot towards the next, then walks there in a straight line at its pace.
 */
export function walkFrames(area: WalkArea, from: Point, angle: number, way: Point[]): WalkFrame[] {
  const frames: WalkFrame[] = [{ ...from, angle, at: 0 }];
  let at = from;
  let facing = angle;
  let time = 0;
  for (const next of way) {
    facing = turnTo(facing, next, at);
    time += TURN_MS;
    frames.push({ ...at, angle: facing, at: time });
    time += (Math.hypot(next.x - at.x, next.y - at.y) / (area.bug * BUG_LENGTHS_PER_SECOND)) * 1000;
    frames.push({ ...next, angle: facing, at: time });
    at = next;
  }
  return frames;
}
