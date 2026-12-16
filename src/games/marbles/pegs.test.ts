import { describe, expect, test } from "bun:test";
import { BALL_R } from "./path";
import {
  BIN_TOP,
  BINS,
  BOARD,
  type BoardEvent,
  DIVIDER_R,
  DIVIDERS,
  type Falling,
  FLOOR,
  fall,
  freeSlot,
  type Gust,
  gustFor,
  HEADER_TOP,
  HEADER_Y,
  inTurbo,
  KICK_AGAIN_S,
  keySpot,
  kick,
  knockMushroom,
  LADYBUG,
  MUSHROOM_R,
  MUSHROOM_Y,
  type Mushroom,
  mushroomGone,
  newFalling,
  newMushroom,
  newTwistBag,
  nextTwist,
  PEG_R,
  PEGS,
  PILE_SLOTS,
  SPAWN_Y,
  STAR,
  TAP_AFTER_S,
  TURBO_S,
  TWISTS,
  type Twist,
  binAt,
  stepMovers,
  stillMovers,
  weatherAt,
  DONE_AFTER,
  DONE_DELAY_MS,
} from "./pegs";
import { LEVELS } from "./catalog";

/** A repeatable stand-in for Math.random. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

describe("Nagelbrett", () => {
  test("a marble fits between any two nails, and between a nail and a wall", () => {
    for (const [i, a] of PEGS.entries()) {
      for (const b of PEGS.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y) - 2 * PEG_R).toBeGreaterThan(2 * BALL_R);
      const wall = Math.min(a.x - BOARD.left, BOARD.right - a.x);
      if (wall > 0) expect(wall - PEG_R).toBeGreaterThan(2 * BALL_R);
    }
  });

  test("every marble gets down into a bin in a few seconds, wherever it starts", () => {
    const random = seeded(7);
    const reached = new Set<number>();
    for (let n = 0; n < 300; n++) {
      const b = newFalling(BOARD.left + random() * (BOARD.right - BOARD.left), random);
      while (b.y < BIN_TOP + BALL_R && b.age < 6) fall(b, 1 / 60, random, () => {});
      expect(b.age).toBeLessThan(6);
      expect(b.x).toBeGreaterThanOrEqual(BOARD.left + BALL_R);
      expect(b.x).toBeLessThanOrEqual(BOARD.right - BALL_R);
      for (const x of DIVIDERS) expect(Math.abs(b.x - x)).toBeGreaterThanOrEqual(BALL_R + DIVIDER_R - 0.01);
      reached.add(binAt(b.x));
    }
    expect(reached.size).toBe(BINS);
  });

  test("the nails ring on the way down", () => {
    const random = seeded(3);
    const rows = new Set<number>();
    const b = newFalling(800, random);
    while (b.y < BIN_TOP) fall(b, 1 / 60, random, (peg) => rows.add(PEGS[peg].row));
    expect(rows.size).toBeGreaterThan(3);
  });

  test("a bin fills from the floor up, nearest place first, then says it is full", () => {
    const taken = PILE_SLOTS.map(() => false);
    const first = freeSlot(taken, 200);
    expect(first).toBe(4);
    for (let n = 0; n < PILE_SLOTS.length; n++) {
      const k = freeSlot(taken, 0);
      expect(k).toBeGreaterThanOrEqual(0);
      expect(PILE_SLOTS[k].y).toBeGreaterThanOrEqual(Math.min(...PILE_SLOTS.filter((_, j) => !taken[j]).map((s) => s.y)));
      taken[k] = true;
    }
    expect(freeSlot(taken, 0)).toBe(-1);
  });

  test("the star and the ladybug leave a marble room to pass the nails, and never touch them", () => {
    for (const peg of PEGS) {
      expect(Math.hypot(peg.x - STAR.x, peg.y - STAR.y) - STAR.r - PEG_R).toBeGreaterThan(2 * BALL_R);
      expect(Math.abs(peg.y - LADYBUG.y)).toBeGreaterThan(PEG_R + LADYBUG.r);
    }
    expect(BIN_TOP - LADYBUG.y).toBeGreaterThan(DIVIDER_R + LADYBUG.r);
    expect(STAR.x - STAR.r).toBeGreaterThan(BOARD.left + 2 * BALL_R);
    expect(LADYBUG.left - LADYBUG.r).toBeGreaterThan(BOARD.left);
    expect(LADYBUG.right + LADYBUG.r).toBeLessThan(BOARD.right);
  });

  test("with the star turning and the ladybug crawling, every marble still gets down, and into every bin", () => {
    const random = seeded(11);
    const movers = stillMovers();
    movers.bug = true;
    const reached = new Set<number>();
    const knocked = new Set<string>();
    for (let n = 0; n < 400; n++) {
      const b = newFalling(BOARD.left + random() * (BOARD.right - BOARD.left), random);
      while (b.y < BIN_TOP + BALL_R && b.age < 6) {
        stepMovers(movers, 1 / 60, true);
        fall(
          b,
          1 / 60,
          random,
          () => {},
          movers,
          true,
          (part) => knocked.add(part),
        );
      }
      expect(b.age).toBeLessThan(6);
      expect(b.x).toBeGreaterThanOrEqual(BOARD.left + BALL_R);
      expect(b.x).toBeLessThanOrEqual(BOARD.right - BALL_R);
      for (const x of DIVIDERS) expect(Math.abs(b.x - x)).toBeGreaterThanOrEqual(BALL_R + DIVIDER_R - 0.01);
      reached.add(binAt(b.x));
    }
    expect(reached.size).toBe(BINS);
    expect([...knocked].sort()).toEqual(["bug", "star"]);
  });

  test("a marble knocks the star round, and the star slows down and stops by itself", () => {
    const random = seeded(5);
    const movers = stillMovers();
    let hits = 0;
    for (let n = 0; n < 20 && hits === 0; n++) {
      const b = newFalling(STAR.x + (random() - 0.5) * 60, random);
      while (b.y < BIN_TOP && b.age < 6)
        fall(
          b,
          1 / 60,
          random,
          () => {},
          movers,
          false,
          (part) => {
            if (part === "star") hits++;
          },
        );
    }
    expect(hits).toBeGreaterThan(0);
    expect(movers.starSpin).not.toBe(0);
    for (let i = 0; i < 60 * 12; i++) stepMovers(movers, 1 / 60, false);
    expect(movers.starSpin).toBe(0);
  });

  test("the ladybug crawls to and fro only while marbles fall", () => {
    const movers = stillMovers();
    movers.bug = true;
    const x = movers.bugX;
    stepMovers(movers, 1, false);
    expect(movers.bugX).toBe(x);
    const seen = new Set<number>();
    for (let i = 0; i < 60 * 20; i++) {
      stepMovers(movers, 1 / 60, true);
      seen.add(movers.bugDir);
      expect(movers.bugX).toBeGreaterThanOrEqual(LADYBUG.left);
      expect(movers.bugX).toBeLessThanOrEqual(LADYBUG.right);
    }
    expect(seen.size).toBe(2);
  });

  test("keys drop from left to right along their keyboard row", () => {
    expect(keySpot("KeyA")).toBeLessThan(keySpot("KeyG") ?? 0);
    expect(keySpot("KeyG")).toBeLessThan(keySpot("KeyL") ?? 0);
    expect(keySpot("Space")).toBeNull();
  });

  test("each marble gets another twist than the one before, and every twist comes in each round of five", () => {
    const random = seeded(19);
    const bag = newTwistBag();
    const given: Twist[] = Array.from({ length: 500 }, () => nextTwist(bag, random));
    for (let i = 1; i < given.length; i++) expect(given[i]).not.toBe(given[i - 1]);
    for (let i = 0; i + TWISTS.length <= given.length; i += TWISTS.length) expect(new Set(given.slice(i, i + TWISTS.length)).size).toBe(TWISTS.length);
    // Any nine in a row hold a whole round.
    for (let i = 0; i + 9 <= given.length; i++) expect(new Set(given.slice(i, i + 9)).size).toBe(TWISTS.length);
  });

  test("the mushroom stands clear of the drop and of the nails, so a marble can't rest between it and one", () => {
    expect(MUSHROOM_Y - MUSHROOM_R).toBeGreaterThan(SPAWN_Y + BALL_R);
    for (const peg of PEGS) expect(peg.y - PEG_R).toBeGreaterThan(MUSHROOM_Y + MUSHROOM_R);
    // A marble touching a nail lies lower than the mushroom's middle, so it can never rest on both at once.
    const top = Math.min(...PEGS.map((p) => p.y));
    expect(top - PEG_R - BALL_R).toBeGreaterThan(MUSHROOM_Y);
  });

  test("an animal heads a marble back up only inside its bin, never over the dividers' tops", () => {
    expect(HEADER_Y).toBeGreaterThan(BIN_TOP + BALL_R);
    expect(HEADER_TOP).toBeGreaterThan(BIN_TOP);
    expect(HEADER_Y).toBeLessThan(FLOOR + Math.min(...PILE_SLOTS.map((s) => s.y)));
  });

  /**
   * The level's marbles, simulated as `PegsLevel` plays them: a marble dropped every `every` seconds wherever, up to
   * `most` at once, each with the next twist from the bag, the star turning, the ladybug crawling, the gusts blowing,
   * the mushrooms standing – and with `tap`, now and then a tap on a falling marble. Each marble is followed until it
   * lies on the pile in its bin.
   */
  function playMany(seed: number, marbles: number, every: number, tap: boolean, most = 12) {
    const random = seeded(seed);
    const bag = newTwistBag();
    const movers = stillMovers();
    movers.bug = true;
    const dt = 1 / 60;
    let t = 0;
    let gust: Gust | null = null;
    let mushrooms: Mushroom[] = [];
    let dropped = 0;
    let nextDrop = 0;
    const falling: { b: Falling; bin: number; kicks: number }[] = [];
    const reached = new Set<number>();
    const events = new Map<BoardEvent, number>();
    const given = new Map<Twist, number>();
    const problems: string[] = [];
    let kicked = 0;
    while (dropped < marbles || falling.length > 0) {
      if (dropped < marbles && t >= nextDrop && falling.length < most) {
        const twist = nextTwist(bag, random);
        const b = newFalling(BOARD.left + random() * (BOARD.right - BOARD.left), random, twist);
        given.set(twist, (given.get(twist) ?? 0) + 1);
        if (twist === "mushroom") mushrooms.push(newMushroom(b.x, t));
        falling.push({ b, bin: -1, kicks: 0 });
        dropped++;
        nextDrop = t + every;
      }
      t += dt;
      mushrooms = mushrooms.filter((m) => !mushroomGone(m, t));
      const weather = weatherAt(t, gust, mushrooms);
      stepMovers(movers, dt, falling.length > 0);
      for (const f of [...falling]) {
        const { b } = f;
        if (tap && f.bin < 0 && b.age > TAP_AFTER_S && f.kicks < 2 && random() < 0.01) {
          const before = b.y;
          if (kick(b, b.x + (random() - 0.5) * 60, random)) {
            f.kicks++;
            kicked++;
            if (b.vy >= 0 || b.y !== before) problems.push("a kick didn't send the marble up");
          }
        }
        fall(
          b,
          dt,
          random,
          () => {},
          movers,
          true,
          (part, _speed, marble, at) => {
            events.set(part, (events.get(part) ?? 0) + 1);
            if (part === "gust") gust = gustFor(marble, t);
            if (part === "mushroom") knockMushroom(mushrooms[at], t);
          },
          weather,
        );
        if (f.bin < 0 && b.y > BIN_TOP + BALL_R) {
          f.bin = binAt(b.x);
          reached.add(f.bin);
          if (b.age > 6 + 2 * f.kicks) problems.push(`slow to its bin: ${b.age.toFixed(1)} s`);
        }
        const rest = FLOOR + Math.min(...PILE_SLOTS.map((s) => s.y));
        if (f.bin >= 0 && b.y >= rest && b.vy > 0) {
          if (binAt(b.x) !== f.bin) problems.push(`left its bin ${f.bin} for ${binAt(b.x)} with ${b.twist}, wind ${weather.wind}`);
          falling.splice(falling.indexOf(f), 1);
          continue;
        }
        if (b.age > 8 + 2 * f.kicks) {
          problems.push(`stuck at ${b.x.toFixed(0)}, ${b.y.toFixed(0)} with ${b.twist}`);
          falling.splice(falling.indexOf(f), 1);
          continue;
        }
        if (b.x < BOARD.left + BALL_R - 0.01 || b.x > BOARD.right - BALL_R + 0.01 || b.y < BOARD.top + BALL_R - 0.01) problems.push("left the board");
        if (b.y > BIN_TOP) for (const x of DIVIDERS) if (Math.abs(b.x - x) < BALL_R + DIVIDER_R - 0.01) problems.push("inside a divider");
      }
      if (t > marbles * (every + 8) + 60) throw new Error("the simulation never ended");
    }
    return { reached, events, given, problems, kicked, t };
  }

  test("the card tells how long a round takes with its marbles dropped one after the other", () => {
    const rounds = Array.from({ length: 30 }, (_, i) => playMany(i + 1, DONE_AFTER, 0, false, 1).t + DONE_DELAY_MS / 1000);
    const usual = rounds.reduce((sum, s) => sum + s, 0) / rounds.length;
    const told = LEVELS.find((l) => l.id === "pegs")?.seconds ?? 0;
    expect(Math.abs(told - usual), `${usual.toFixed(1)} s`).toBeLessThanOrEqual(2.5);
  });

  test("with every twist on the board, marbles one after the other all get down, stay in their bins and reach every bin", () => {
    const { reached, events, problems } = playMany(23, 400, 0.9, false);
    expect(problems).toEqual([]);
    expect(reached.size).toBe(BINS);
    for (const part of ["star", "bug", "mushroom", "spring", "gust", "pop", "head"] as BoardEvent[]) expect(events.get(part) ?? 0).toBeGreaterThan(0);
  });

  test("with many marbles at once and the child tapping them, none gets stuck and every bin is reached", () => {
    const { reached, problems, kicked } = playMany(31, 400, 0.25, true);
    expect(problems).toEqual([]);
    expect(reached.size).toBe(BINS);
    expect(kicked).toBeGreaterThan(50);
  });

  test("every twist happens to nearly every marble that has it", () => {
    const { events, given } = playMany(41, 500, 0.9, false);
    const share = (event: BoardEvent, twist: Twist) => (events.get(event) ?? 0) / (given.get(twist) ?? 1);
    // A gust, a bubble and a header happen to every marble; the spring row needs a good knock from the third row down,
    // and the mushroom stands right under its marble.
    expect(share("gust", "gust")).toBe(1);
    expect(share("pop", "bubble")).toBe(1);
    expect(share("head", "header")).toBe(1);
    expect(share("spring", "spring")).toBeGreaterThan(0.9);
    expect(share("mushroom", "mushroom")).toBeGreaterThan(0.9);
  });

  test("a tapped marble hops up away from the finger, falls in turbo for a while, and hops only once for a quick double tap", () => {
    const random = seeded(9);
    const b = newFalling(700, random);
    for (let i = 0; i < 30; i++) fall(b, 1 / 60, random, () => {});
    const y = b.y;
    expect(kick(b, b.x - 20, random)).toBe(true);
    expect(b.vy).toBeLessThan(0);
    expect(b.vx).toBeGreaterThan(0);
    expect(inTurbo(b)).toBe(true);
    expect(kick(b, b.x + 20, random)).toBe(false);
    expect(b.vx).toBeGreaterThan(0);
    let top = y;
    for (let i = 0; i < 20; i++) {
      fall(b, 1 / 60, random, () => {});
      top = Math.min(top, b.y);
    }
    expect(top).toBeLessThan(y - 40);
    for (let i = 0; i < 60 * (TURBO_S + KICK_AGAIN_S); i++) fall(b, 1 / 60, random, () => {});
    expect(inTurbo(b)).toBe(false);
  });

  test("in turbo a marble gets down faster than without", () => {
    const time = (turbo: boolean) => {
      const random = seeded(13);
      let total = 0;
      for (let n = 0; n < 200; n++) {
        const b = newFalling(BOARD.left + random() * (BOARD.right - BOARD.left), random);
        if (turbo) b.tappedAt = 0;
        while (b.y < BIN_TOP + BALL_R && b.age < 6) fall(b, 1 / 60, random, () => {});
        total += b.age;
      }
      return total;
    };
    expect(time(true)).toBeLessThan(time(false));
  });
});
