import { describe, expect, test } from "bun:test";
import { BALL_R, type Pt } from "./path";
import {
  BASKET,
  BASKET_FULL,
  BASKET_IN,
  BASKET_SLOTS,
  BARS,
  buildRoutes,
  HOPPER,
  JOIN,
  KICK_AT,
  LEFT1,
  type Place,
  PLACE_NAMES,
  PLACES,
  partHeights,
  pointAt,
  ROLLER,
  ROLLERS,
  ROW1A,
  ROW1B,
  ROW2,
  rolled,
  rowY,
  type Route,
  type Section,
  SHELF,
  shelfSpot,
  slotBoard,
  SLOTS,
  SONG_HANDOVER,
  SWITCH,
  TRACK_H,
  TRACK_W,
  TURBO_FADE,
  TURNS,
} from "./track";
import { LEVELS } from "./catalog";
import { BOOT, bootAngle, DRAWN_BACK, KICK_LEAD, KICK_TURBO, KICKER } from "./kicker";
import { COLOR_END } from "./trackStretches";
import { WORLDS } from "./worlds";

// The run is many hand-placed numbers; these checks catch a marble that would
// jump between sections or roll off the wall when one of them changes.

const near = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y) < 1;
const first = (route: { pts: Pt[] }) => route.pts[0];
const last = (route: { pts: Pt[] }) => route.pts[route.pts.length - 1];
const routes = buildRoutes(WORLDS[0]);

/** How far round a spot's board its part's way may reach: a ball tossed up out of it. */
const SPOT_ROOM = { side: 30, above: 130, below: 10 };

describe.each(WORLDS.map((w) => [w.level, w] as const))("the way down the %s", (_, world) => {
  const built = buildRoutes(world);
  const ids = world.pieces.map((p) => p.id);
  /** Every way a marble can take through a section. */
  const choices = (sec: Section): Route[] =>
    sec.kind === "fixed" ? [sec.route] : sec.kind === "spot" ? ids.map((id) => built.pieces[sec.spot][id]) : Object.values(built.ways);

  test("every spot has a part of the world's own palette and a section, and the basket has room for a full load", () => {
    expect(world.build).toHaveLength(SLOTS.length);
    for (const id of world.build) expect(ids).toContain(id);
    SLOTS.forEach((_, i) => expect(built.sections.filter((sec) => sec.kind === "spot" && sec.spot === i)).toHaveLength(1));
    expect(built.sections.filter((sec) => sec.kind === "switch")).toHaveLength(1);
    expect(built.sections[0].kind).toBe("fixed");
    expect(built.sections[built.sections.length - 1].kind).toBe("fixed");
    expect(BASKET_SLOTS.length).toBeGreaterThanOrEqual(BASKET_FULL);
  });

  test("the sections join up: every way through a section starts where every way through the one before ends", () => {
    built.sections.slice(1).forEach((sec, i) => {
      for (const before of choices(built.sections[i]))
        for (const after of choices(sec)) expect(near(last(before), first(after)), `sections ${i} and ${i + 1}`).toBe(true);
    });
    for (const route of Object.values(built.ways)) expect(near(last(route), JOIN)).toBe(true);
  });

  test("it stays on the wall, and no step is a jump", () => {
    for (const route of built.sections.flatMap(choices)) {
      route.pts.forEach((pt, i) => {
        expect(pt.x).toBeGreaterThanOrEqual(BALL_R);
        expect(pt.x).toBeLessThanOrEqual(TRACK_W - BALL_R);
        expect(pt.y).toBeLessThanOrEqual(TRACK_H - BALL_R);
        if (i) expect(Math.hypot(pt.x - route.pts[i - 1].x, pt.y - route.pts[i - 1].y)).toBeLessThan(80);
      });
    }
  });

  test.each(ids)("%s fits every spot: from its way in to its way out, near its board, each step in turn", (id) => {
    const steps = world.pieces.find((p) => p.id === id)?.steps ?? 1;
    SLOTS.forEach((slot, i) => {
      const route = built.pieces[i][id];
      const at = `${id} in spot ${i}`;
      expect(near(first(route), slot.from), `${at} starts at its top`).toBe(true);
      expect(near(last(route), slot.to), `${at} ends at its bottom`).toBe(true);
      const b = slotBoard(slot);
      for (const pt of route.pts) {
        expect(pt.x, at).toBeGreaterThanOrEqual(b.x - SPOT_ROOM.side);
        expect(pt.x, at).toBeLessThanOrEqual(b.x + b.w + SPOT_ROOM.side);
        expect(pt.y, at).toBeGreaterThanOrEqual(b.y - SPOT_ROOM.above);
        expect(pt.y, at).toBeLessThanOrEqual(b.y + b.h - SPOT_ROOM.below);
      }
      expect(
        route.events.map((e) => e.event),
        at,
      ).toEqual(Array.from({ length: steps }, (_, step) => ({ kind: "spot", slot: i, step })));
      const took = seconds([route]);
      expect(took, at).toBeGreaterThan(0.4);
      expect(took, at).toBeLessThan(4.5);
    });
  });

  test.each(PLACE_NAMES.filter((place) => world.stations?.[place]))(
    "its own station at „%s“ keeps to its room, and everything in it happens",
    (place: Place) => {
      const station = world.stations?.[place];
      if (!station) return;
      const { from, to, room } = PLACES[place];
      const pts = station.parts.flatMap((p) => p.pts);
      expect(near(pts[0], from), "starts where its place begins").toBe(true);
      expect(near(pts[pts.length - 1], to), "ends where its place ends").toBe(true);
      const inside = (pt: Pt) => room.some((b) => pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h);
      expect(pts.filter((pt) => !inside(pt))).toEqual([]);
      const cues = station.parts.flatMap((p) => (p.event?.kind === "cue" ? [p.event.cue] : []));
      expect(new Set(cues)).toEqual(new Set(Array.from({ length: station.cues }, (_, i) => i)));
      expect(station.cues).toBeGreaterThanOrEqual(1);
      const bumps = station.parts.flatMap((p) => (p.event?.kind === "bump" ? [p.event.turn] : []));
      expect(bumps).toEqual(station.turns.map((_, i) => i));
      for (const turn of station.turns) {
        expect(Math.sign(turn.x - turn.from.x)).toBe(Math.sign(turn.x - turn.to.x));
        expect(turn.to.y).toBeGreaterThan(turn.from.y + BALL_R);
      }
    },
  );

  test("both ways of the switch take about as long, and the left one starts at the flap", () => {
    const left = seconds([built.ways.left]);
    const right = seconds([built.ways.right]);
    expect(left / right).toBeGreaterThan(0.7);
    expect(left / right).toBeLessThan(1.7);
    expect(built.ways.left.events[0].event.kind).toBe("flap");
    if (!world.stations?.left) expect(built.ways.left.events.filter((e) => e.event.kind === "note")).toHaveLength(4);
    // Hanging, the flap lets no marble past its face.
    for (const pt of built.ways.left.pts) expect(pt.x + BALL_R).toBeLessThanOrEqual(SWITCH.face + 1);
  });
});

test("spot boards don't overlap, so a tap swaps one part only", () => {
  const boards = SLOTS.map(slotBoard);
  boards.forEach((a, i) =>
    boards.slice(i + 1).forEach((b, k) => {
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
      expect(apart, `spots ${i} and ${i + k + 1}`).toBe(true);
    }),
  );
});

test("at every turn the wall is on the far side of where the marble comes from", () => {
  for (const turn of TURNS) {
    expect(Math.sign(turn.x - turn.from.x)).toBe(Math.sign(turn.x - turn.to.x));
    expect(turn.to.y).toBeGreaterThan(turn.from.y + BALL_R);
  }
});

// The shelf of things to pick from (K-07) is easy to break when a thing or a place is added.

test("a thing taken from the shelf always has something new to make room for", () => {
  // The taken one and the two left on the shelf are out; at least two others must be there to pick from.
  expect(ROLLERS.length).toBeGreaterThanOrEqual(SHELF.things.length + 2);
  expect(new Set(ROLLERS).size).toBe(ROLLERS.length);
  for (const kind of ROLLERS) expect(ROLLER[kind].pace, kind).toBeGreaterThan(0);
});

test("the shelf lies between the hopper and the first spot, over row 1a, with room for a finger", () => {
  const xs = SHELF.things;
  for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1], "places on the shelf").toBeGreaterThanOrEqual(110);
  expect(xs[0] - 58).toBeGreaterThan(HOPPER.x + 58);
  expect(xs[xs.length - 1] + 58).toBeLessThan(SLOTS[0].from.x);
  // The shelf stays above the marbles rolling along row 1a under it.
  for (const x of [SHELF.x0, SHELF.x1]) expect(SHELF.y + 13).toBeLessThan(rowY(ROW1A, x) - BALL_R);
  for (const kind of ROLLERS) expect(shelfSpot(0, kind).y).toBeLessThan(SHELF.y);
});

// The switch (K-01) and the boot (K-27).

test("the lifted flap stays clear of the right way", () => {
  // Lifted, the flap lies flat to the right of its hinge, above every marble on the right way.
  const lifted = { y: SWITCH.hinge.y + 9 };
  for (const pt of routes.ways.right.pts)
    if (pt.x > SWITCH.hinge.x - 10 && pt.x < SWITCH.hinge.x + SWITCH.length + 10) expect(pt.y - BALL_R).toBeGreaterThan(lifted.y);
});

// The boot (K-27), hanging from `KICKER` and turned by `angle` degrees: where a point of it lies on the wall.
const onBoot = (p: Pt, angle: number): Pt => {
  const a = (angle * Math.PI) / 180;
  return { x: KICKER.x + p.x * Math.cos(a) - p.y * Math.sin(a), y: KICKER.y + p.x * Math.sin(a) + p.y * Math.cos(a) };
};
/** The boot's outline, from its toe along the sole to the heel and up its back and front. */
const OUTLINE: Pt[] = [
  BOOT.toe,
  ...Array.from({ length: 9 }, (_, i) => ({ x: -42 + (i * (42 + BOOT.heel)) / 8, y: BOOT.sole })),
  { x: BOOT.heel, y: 60 },
  { x: -BOOT.heel, y: 60 },
  { x: -26, y: 84 },
];
/** How far the boot at `angle` is from the edge of a marble at `x` on row 2 (negative: inside it). */
const gapTo = (x: number, angle: number) => Math.min(...OUTLINE.map((p) => onBoot(p, angle)).map((p) => Math.hypot(p.x - x, p.y - rowY(ROW2, x)))) - BALL_R;

test("the boot hangs over row 2, before a spot, and its toe just meets the marble it kicks", () => {
  const { section, s } = routes.kick;
  const sec = routes.sections[section];
  if (sec.kind !== "fixed") throw new Error("the boot's section is fixed");
  expect(pointAt(sec.route, s).pt.x).toBeCloseTo(KICK_AT.x, 0);
  expect(routes.sections[section + 1].kind).toBe("spot");
  expect(Math.abs(gapTo(KICK_AT.x, 0))).toBeLessThan(3);
});

test("swinging, the boot never goes into the marble, not before the kick nor after it", () => {
  for (const from of [DRAWN_BACK, -80])
    for (let k = 0; k < 1; k += 0.02)
      expect(gapTo(KICK_AT.x + KICK_LEAD * (1 - k), bootAngle({ kind: "swing", id: 1, from, k }, 0)), `swing ${k.toFixed(2)}`).toBeGreaterThan(-3);
  // Kicked, the marble goes on at least this fast, its turbo fading a little.
  for (const speed of [250, 400, 700])
    for (let t = 0; t < 2500; t += 20) {
      const x = KICK_AT.x - (speed * 0.9 * t) / 1000;
      expect(gapTo(x, bootAngle({ kind: "after", at: 0, speed, sore: false }, t)), `${speed} after ${t} ms`).toBeGreaterThan(-3);
    }
});

test("the boot stays above row 2 and clear of what stands beside it, and comes back to rest", () => {
  const row1 = BARS.filter((bar) => bar.row === ROW1B).map((bar) => rowY(ROW1B, bar.x));
  for (let angle = DRAWN_BACK; angle <= 45; angle += 5)
    for (const p of OUTLINE.map((pt) => onBoot(pt, angle))) {
      expect(p.y, `row 2 at ${angle}`).toBeLessThan(rowY(ROW2, p.x) + BALL_R);
      expect(p.y, `row 1 at ${angle}`).toBeGreaterThan(Math.max(...row1) + 2 * BALL_R);
      expect(p.x, `the second spot at ${angle}`).toBeLessThan(slotBoard(SLOTS[1]).x);
    }
  // Drawn back it hangs clear of everything rolling below it, a hopping tennis ball too.
  for (const p of OUTLINE.map((pt) => onBoot(pt, DRAWN_BACK))) expect(rowY(ROW2, p.x) - p.y, "room below").toBeGreaterThan(BALL_R + 46);
  for (const kick of [
    { kind: "after", at: 0, speed: 400, sore: false },
    { kind: "after", at: 0, speed: 200, sore: true },
    { kind: "air", at: 0 },
  ] as const)
    expect(bootAngle(kick, 2500)).toBe(DRAWN_BACK);
});

// Each world ends in a stretch of its own (`trackStretches.ts`): the same checks for every one of them.

/** Seconds a marble takes along `routes`, rolling as `TrackLevel` rolls it, kicked on by the boot. */
function seconds(rs: Route[], until?: (r: Route, s: number) => boolean) {
  const dt = 1 / 120;
  let t = 0;
  let v = 0;
  let turbo = 0;
  for (const r of rs) {
    let s = 0;
    const kickS = r.events.find((e) => e.event.kind === "kick")?.s ?? Infinity;
    while (s < r.total) {
      if (until?.(r, s)) return t;
      const zone = r.zones.find((z) => s >= z.s0 && s < z.s1);
      v = zone?.speed ?? rolled(v, pointAt(r, s).slope, dt);
      const before = s;
      s += v * (zone?.carry ? 1 : 1 + turbo) * dt;
      turbo = Math.max(0, turbo - TURBO_FADE * dt);
      if (before < kickS && s >= kickS) turbo = KICK_TURBO;
      t += dt;
    }
  }
  return t;
}

describe.each(WORLDS.map((w) => [w.level, w] as const))("the stretch of the %s", (name, world) => {
  const { stretch } = world;
  const built = buildRoutes(world);
  const end = built.sections[built.sections.length - 1];
  const route = end.kind === "fixed" ? end.route : null;

  test("it joins the run and stays on the wall, with no jump", () => {
    expect(route).not.toBeNull();
    if (!route) return;
    route.pts.forEach((pt, i) => {
      expect(pt.x, `${name} point ${i}`).toBeGreaterThanOrEqual(BALL_R);
      expect(pt.x, `${name} point ${i}`).toBeLessThanOrEqual(TRACK_W - BALL_R);
      expect(pt.y, `${name} point ${i}`).toBeLessThanOrEqual(TRACK_H - BALL_R);
      if (i) expect(Math.hypot(pt.x - route.pts[i - 1].x, pt.y - route.pts[i - 1].y), `${name} step ${i}`).toBeLessThan(80);
    });
    for (const rail of stretch.rails)
      for (const pt of [rail.from, rail.to]) {
        expect(pt.x).toBeGreaterThanOrEqual(BALL_R);
        expect(pt.x).toBeLessThanOrEqual(TRACK_W - BALL_R);
        expect(pt.y).toBeLessThan(TRACK_H - BALL_R);
      }
  });

  test("it ends in the basket (or, sorting colours, where the hop into the tubes starts)", () => {
    if (!route) return;
    const last = route.pts[route.pts.length - 1];
    if (name === "colortrack") expect(near(last, COLOR_END)).toBe(true);
    else {
      expect(last.y).toBe(BASKET_IN.y);
      expect(last.x).toBeGreaterThanOrEqual(BASKET.x0 + BALL_R);
      expect(last.x).toBeLessThan(BASKET.x1 - BALL_R);
    }
  });

  test("its walls are on the far side, and every cue fires on the way", () => {
    const own = PLACE_NAMES.reduce((n, place) => n + (world.stations?.[place]?.turns.length ?? (place === "left" ? 1 : 0)), 0);
    expect(built.turns.length).toBe(TURNS.length + stretch.turns.length + own);
    for (const turn of stretch.turns) {
      expect(Math.sign(turn.x - turn.from.x)).toBe(Math.sign(turn.x - turn.to.x));
      expect(turn.to.y).toBeGreaterThan(turn.from.y + BALL_R);
      expect(turn.x).toBeGreaterThanOrEqual(0);
      expect(turn.x).toBeLessThanOrEqual(TRACK_W);
    }
    const fired = (route?.events ?? []).flatMap((e) => (e.event.kind === "cue" ? [e.event.cue] : []));
    expect(new Set(fired)).toEqual(new Set(Array.from({ length: stretch.cues }, (_, i) => i)));
    expect(stretch.cues).toBeGreaterThanOrEqual(3);
  });

  test("a round with things let out promptly takes about a minute", () => {
    // Six things, the child letting out each two seconds after the one before but not before that one has played its
    // line of the song on row 1 (K-11): the last comes five such gaps later and rolls on down. The right way of the switch is the
    // shorter one.
    const seq = built.sections.map((sec) =>
      sec.kind === "fixed" ? sec.route : sec.kind === "spot" ? built.pieces[sec.spot][world.build[sec.spot]] : built.ways.right,
    );
    const handover = (r: Route, s: number) => r.events.some((e) => e.event.kind === "note" && e.event.bar === SONG_HANDOVER && e.s <= s);
    const gap = Math.max(2, 0.38 + seconds(seq, handover));
    expect(gap, name).toBeLessThan(3.2);
    const round = (BASKET_FULL - 1) * gap + seconds(seq) + 0.8;
    expect(round, name).toBeGreaterThan(55);
    expect(round, name).toBeLessThan(65);
  });
});

// The card's tag says how long one tap's marble rolls (`LevelEntry.seconds`): it stays true to the rolling.
test.each(WORLDS.map((w) => [w.level, w] as const))("the card of the %s tells how long one marble rolls", (name, world) => {
  const built = buildRoutes(world);
  const seq = built.sections.map((sec) =>
    sec.kind === "fixed" ? sec.route : sec.kind === "spot" ? built.pieces[sec.spot][world.build[sec.spot]] : built.ways.right,
  );
  // As the round above, with the drop into the basket.
  const alone = seconds(seq) + 0.8;
  const told = LEVELS.find((l) => l.id === name)?.seconds;
  expect(told, name).toBeDefined();
  expect(told ?? 0, name).toBeGreaterThanOrEqual(alone - 2.5);
  expect(told ?? 0, name).toBeLessThanOrEqual(alone + 2.5);
  expect((told ?? 0) % 5, name).toBe(0);
});

test("every world's stretch is its own", () => {
  const all = WORLDS.map((w) => w.stretch);
  const shapes = all.map((st) => st.parts.map((p) => `${Math.round(p.pts[p.pts.length - 1].x)},${Math.round(p.pts[p.pts.length - 1].y)}`).join(" "));
  expect(new Set(shapes).size).toBe(all.length);
});

// The song's dance stirs only the parts the camera shows, found by where their events lie on the wall (`partHeights`):
// a part it can't find would never dance, and one found far from where it is drawn would dance off the screen.
test("the song's dance finds every part a thing sets off, at its height on the wall", () => {
  for (const world of WORLDS) {
    const { level: name, stretch, stations } = world;
    const built = buildRoutes(world);
    const heights = partHeights(built);
    const keys = [
      ...BARS.flatMap((bar, i) => (stations?.left && bar.row === LEFT1 ? [] : [`note:${i}`])),
      ...SLOTS.map((_, i) => `spot:${i}`),
      ...Array.from({ length: built.cues }, (_, i) => `cue:${i}`),
      ...(stations?.swing ? [] : ["seesaw"]),
      ...(stations?.round ? [] : ["loop"]),
      "kick",
      "flap",
      "basket",
    ];
    expect(
      keys.filter((key) => !heights.get(key)?.length),
      name,
    ).toEqual([]);
    const ys = [...heights.values()].flat();
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(TRACK_H);
    // Row 1's first bar lies at the top, and the stretch's last cue far down the wall.
    expect(Math.max(...(heights.get("note:0") ?? []))).toBeLessThan(200);
    expect(Math.min(...(heights.get(`cue:${stretch.cues - 1}`) ?? []))).toBeGreaterThan(TRACK_H / 2);
  }
});
