// „Nagelbrett“ (K-13): the board's numbers and the marbles' simple physics, kept
// free of React so the test can drop many marbles and check none gets stuck.

import { BALL_R, type Pt } from "./path";

/** The inside of the board, between its two side walls, in the picture's pixels. */
export const BOARD = { left: 160, right: 1440, top: 40 } as const;
/** Where a new marble appears, above the nails. */
export const SPAWN_Y = 86;
/** A new marble never starts closer than this to a side wall. */
export const SPAWN_MARGIN = 40;

/** Rows of nails, top to bottom. */
export const PEG_ROWS = 7;
/** Height of the first row and the distance between rows. */
export const PEG_TOP = 176;
export const PEG_ROW_STEP = 66;
/** Distance between nails in a row; every other row is shifted by half of it. */
export const PEG_STEP = 128;
/** A nail's head. */
export const PEG_R = 9;

/** After this many marbles have landed, the level ends. */
export const DONE_AFTER = 20;
/** Between the last marble landing and the party: every animal does its trick once more, one after the other. */
export const DONE_DELAY_MS = 3000;
/** The five bins at the bottom, each with an animal waiting in it. */
export const BINS = 5;
export const BIN_W = (BOARD.right - BOARD.left) / BINS;
/** Where the dividers between the bins start, and the bins' floor. */
export const BIN_TOP = 640;
export const FLOOR = 870;
/** Half the thickness of a divider. */
export const DIVIDER_R = 7;

/** A nail: where it is and which row it's in (the row picks its note). */
export interface Peg extends Pt {
  row: number;
}

/**
 * The wooden star in the middle of the board, turning on its axle: a marble
 * that hits one of its five arms knocks it round, and a turning star flicks
 * the marble off to the side. For the marbles it is a round thing as big as
 * its arms reach (`r`); the nails that would stand in its way are left out.
 */
export const STAR = { x: 800, y: PEG_TOP + 3 * PEG_ROW_STEP, r: 58 } as const;
/** How many arms the star has. */
export const STAR_ARMS = 5;

/**
 * The ladybug that comes once the board has started to fill: it crawls to and
 * fro along a painted vine below the last row of nails, over the bins' tops,
 * and a marble landing on its back bounces off with a „boing“ – often into
 * the next bin. Round for the marbles; `r` is its shell.
 */
export const LADYBUG = { y: 611, r: 20, left: BOARD.left + 60, right: BOARD.right - 60, speed: 130 } as const;

/** Whether a nail at `p` would stand too close to the star for a marble to pass between. */
const besideStar = (p: Pt) => Math.hypot(p.x - STAR.x, p.y - STAR.y) < STAR.r + 2 * BALL_R + PEG_R + 8;

/**
 * The nails, row by row. Rows with an odd number also get a nail in each side
 * wall, so a marble that slides down along the wall is pushed back in. Round
 * the star in the middle there are none.
 */
export const PEGS: Peg[] = Array.from({ length: PEG_ROWS }, (_, row) => {
  const y = PEG_TOP + row * PEG_ROW_STEP;
  const count = (BOARD.right - BOARD.left) / PEG_STEP;
  return row % 2 === 0
    ? Array.from({ length: count }, (_, k) => ({ x: BOARD.left + PEG_STEP * (k + 0.5), y, row }))
    : Array.from({ length: count + 1 }, (_, k) => ({ x: BOARD.left + PEG_STEP * k, y, row }));
})
  .flat()
  .filter((p) => !besideStar(p));

/** What moves on the board besides the marbles: the star's turn and the ladybug on its vine. */
export interface Movers {
  /** The star's angle (radians) and how fast it turns (radians a second, + clockwise in the picture). */
  starAngle: number;
  starSpin: number;
  /** Whether the ladybug is on its vine yet, where it is, and which way it crawls (+1 right, -1 left). */
  bug: boolean;
  bugX: number;
  bugDir: 1 | -1;
}

/** The board as it stands before the first tap: the star still, no ladybug yet. */
export const stillMovers = (): Movers => ({ starAngle: 0, starSpin: 0, bug: false, bugX: (LADYBUG.left + LADYBUG.right) / 2, bugDir: 1 });

/** How fast the star slows down by itself, per second. */
const STAR_FRICTION = 1.1;
/** The star never turns faster than this, however many marbles hit it. */
const STAR_MAX_SPIN = 9;

/**
 * Moves the star and the ladybug on by `dt` seconds. The ladybug crawls only
 * while marbles fall (`busy`), so the board is still again once they all lie.
 */
export function stepMovers(m: Movers, dt: number, busy: boolean) {
  m.starAngle += m.starSpin * dt;
  m.starSpin *= Math.exp(-dt * STAR_FRICTION);
  if (Math.abs(m.starSpin) < 0.05) m.starSpin = 0;
  if (m.bug && busy) {
    m.bugX += m.bugDir * LADYBUG.speed * dt;
    if (m.bugX > LADYBUG.right) {
      m.bugX = LADYBUG.right;
      m.bugDir = -1;
    } else if (m.bugX < LADYBUG.left) {
      m.bugX = LADYBUG.left;
      m.bugDir = 1;
    }
  }
}

/** Whether the star or the ladybug is moving (the level draws on while they do). */
export const moversMoving = (m: Movers, busy: boolean) => m.starSpin !== 0 || (m.bug && busy);

/** The dividers between the bins: x of each, running from `BIN_TOP` to the floor. */
export const DIVIDERS = Array.from({ length: BINS - 1 }, (_, j) => BOARD.left + BIN_W * (j + 1));

/** The middle of bin `i`. */
export const binCenter = (i: number) => BOARD.left + BIN_W * (i + 0.5);

/** Which bin is under `x`. */
export const binAt = (x: number) => Math.max(0, Math.min(BINS - 1, Math.floor((x - BOARD.left) / BIN_W)));

/** Keeps a drop point inside the board, away from the walls. */
export const clampDrop = (x: number) => Math.max(BOARD.left + SPAWN_MARGIN, Math.min(BOARD.right - SPAWN_MARGIN, x));

/** Marbles in a bin lie in rows on its floor: five, then four in the dips between them. */
export const PILE_ROWS = [5, 4] as const;
/** Every place a marble can lie in a bin, relative to the bin's middle and the floor; lowest row first. */
export const PILE_SLOTS: Pt[] = PILE_ROWS.flatMap((n, r) =>
  Array.from({ length: n }, (_, c) => ({ x: (c - (n - 1) / 2) * (BALL_R * 2 + 2), y: -BALL_R - r * (BALL_R * 1.7) })),
);

/**
 * The free place in a bin a marble at `x` (relative to the bin's middle) rolls
 * to: the nearest one in the lowest row with room, or -1 when the bin is full.
 */
export function freeSlot(taken: boolean[], x: number) {
  let start = 0;
  for (const n of PILE_ROWS) {
    let best = -1;
    for (let k = start; k < start + n; k++) {
      if (!taken[k] && (best < 0 || Math.abs(PILE_SLOTS[k].x - x) < Math.abs(PILE_SLOTS[best].x - x))) best = k;
    }
    if (best >= 0) return best;
    start += n;
  }
  return -1;
}

/** Gravity, slower than real so the child can follow the marble down. */
const GRAVITY = 1500;
/** How much of its speed into a nail a marble keeps when it bounces off. */
const PEG_BOUNCE = 0.45;
const WALL_BOUNCE = 0.4;
/** A random sideways push on every bounce, so a marble never balances on top of a nail. */
const NUDGE = 60;
const MAX_SPEED = 1000;
/** Small fixed steps, so a fast marble can't jump through a nail. */
const SUBSTEP = 1 / 240;
/** A nail rings only when hit at least this hard, and not again right after (while the marble rolls over it). */
const RING_SPEED = 70;
const RING_AGAIN_S = 0.15;

/**
 * What a marble finds different on the board, a new one for every marble (user request, 12 December 2026: „every time a
 * ball goes through, at least one thing should behave differently, so it stays exciting“), each set off by that marble
 * and seen and heard as it happens:
 * - `spring`: the first row from `SPRING_FROM_ROW` down that it hits turns springy – the whole row flashes green and the
 *   marble boings up high;
 * - `gust`: as it passes `GUST_Y` a little cloud at the nearer wall blows, and every falling marble drifts to the middle
 *   for a moment;
 * - `mushroom`: a red mushroom pops up right under it in the drop strip and throws it off to the side (a bumper for
 *   every marble while it stands);
 * - `bubble`: it floats down slowly in a soap bubble, which pops at `BUBBLE_POP_Y` (or when tapped);
 * - `header`: the animal of the bin it falls into heads it up once before it lands.
 */
export type Twist = "spring" | "gust" | "mushroom" | "bubble" | "header";
/** Every twist, in the order a fresh bag is shuffled from. */
export const TWISTS: readonly Twist[] = ["spring", "gust", "mushroom", "bubble", "header"];

/** The twists still to come in this round of them, and the last one given (so a new round never starts with it). */
export interface TwistBag {
  left: Twist[];
  last: Twist | null;
}

/** A bag with nothing given yet. */
export const newTwistBag = (): TwistBag => ({ left: [], last: null });

/**
 * The next marble's twist: drawn from a shuffled bag of all of them, so each comes once in every round of five and the
 * same one never comes twice in a row (a new bag never starts with the one the last bag ended with).
 */
export function nextTwist(bag: TwistBag, random: () => number): Twist {
  if (bag.left.length === 0) {
    const fresh = [...TWISTS];
    for (let i = fresh.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [fresh[i], fresh[j]] = [fresh[j], fresh[i]];
    }
    // The bag is drawn from its end: the one drawn first must not be the last one given.
    if (fresh[fresh.length - 1] === bag.last) [fresh[0], fresh[fresh.length - 1]] = [fresh[fresh.length - 1], fresh[0]];
    bag.left = fresh;
  }
  const twist = bag.left.pop() as Twist;
  bag.last = twist;
  return twist;
}

/** A marble on its way down. */
export interface Falling extends Pt {
  vx: number;
  vy: number;
  /** Seconds since it appeared. */
  age: number;
  /** The nail it hit last (an index into `PEGS`), and when. */
  lastPeg: number;
  lastPegAt: number;
  /** What it finds different on the board (see `Twist`), and whether that has happened yet. */
  twist: Twist | null;
  twisted: boolean;
  /** Its age when the child last tapped it (-Infinity: never): for `TURBO_S` after that it falls faster and bouncier. */
  tappedAt: number;
}

/** A new marble above `x`, about to fall, finding `twist` on its way. */
export const newFalling = (x: number, random: () => number, twist: Twist | null = null): Falling => ({
  x: clampDrop(x),
  y: SPAWN_Y,
  vx: (random() - 0.5) * 20,
  vy: 0,
  age: 0,
  lastPeg: -1,
  lastPegAt: -1,
  twist,
  twisted: false,
  tappedAt: Number.NEGATIVE_INFINITY,
});

/** Whether the marble still floats in its soap bubble. */
export const inBubble = (b: Falling) => b.twist === "bubble" && !b.twisted;

/** Whether the marble is still in its turbo after a tap. */
export const inTurbo = (b: Falling) => b.age - b.tappedAt < TURBO_S;

/** A marble younger than this can't be tapped yet: a quick second tap at the top drops another marble rather than kicking the new one. */
export const TAP_AFTER_S = 0.3;
/** The same marble hops again at most this often, however fast the child taps it. */
export const KICK_AGAIN_S = 0.35;
/** A tapped marble's hop up (about 75 high with turbo's gravity) and its push away from the finger. */
const TAP_KICK = 620;
const TAP_PUSH = 170;
/** How long a tapped marble falls in turbo, and how much faster and bouncier it is then. */
export const TURBO_S = 2;
const TURBO_GRAVITY = 1.8;
const TURBO_BOUNCE = 0.55;
const TURBO_MAX_SPEED = 1250;

/**
 * The child tapped the marble at `fromX`: it hops up, pushed away from the finger (or to a random side when tapped
 * right in the middle), and falls in turbo for `TURBO_S`. False (nothing happens) when it was kicked just before.
 */
export function kick(b: Falling, fromX: number, random: () => number) {
  if (b.age - b.tappedAt < KICK_AGAIN_S) return false;
  const dx = b.x - fromX;
  const side = Math.abs(dx) > 4 ? Math.sign(dx) : random() < 0.5 ? -1 : 1;
  b.vy = -TAP_KICK;
  b.vx = side * TAP_PUSH * (0.6 + 0.4 * random());
  b.tappedAt = b.age;
  return true;
}

/** From this row down the `spring` twist turns a row springy; and how high it throws the marble (about 100 up). */
export const SPRING_FROM_ROW = 2;
const SPRING_KICK = 560;
/** Where the `gust` twist's marble sets the gust off: as it passes the third row. */
export const GUST_Y = PEG_TOP + 2 * PEG_ROW_STEP;
/** A gust pushes every falling marble this hard (per second²) to the middle, for `GUST_PUSH_S` after a short breath in. */
export const GUST_ACC = 1100;
export const GUST_BREATH_S = 0.15;
export const GUST_PUSH_S = 0.75;
/** The wind a gust set off `age` seconds ago blows with: `dir` times `GUST_ACC` while it pushes, exactly 0 before and after. */
export const gustWind = (age: number, dir: 1 | -1) => (age >= GUST_BREATH_S && age < GUST_BREATH_S + GUST_PUSH_S ? dir * GUST_ACC : 0);
/** The mushroom of the `mushroom` twist: its cap, where it stands under the marble, and how hard it throws a marble off. */
export const MUSHROOM_R = 20;
export const MUSHROOM_Y = SPAWN_Y + BALL_R + MUSHROOM_R + 12;
const MUSHROOM_KICK = 380;
/** A bubble falls this slowly and never faster than `BUBBLE_MAX_SPEED`; it pops once it reaches the third row, or after `BUBBLE_MAX_S`. */
const BUBBLE_GRAVITY = 0.22;
const BUBBLE_MAX_SPEED = 230;
export const BUBBLE_POP_Y = PEG_TOP + 2 * PEG_ROW_STEP;
const BUBBLE_MAX_S = 3;
/** Where the animal heads a `header` marble (its head's top), and how high: about 45 up, never back over the dividers' tops (a gust would blow it into the next bin). */
export const HEADER_Y = FLOOR - 180;
const HEADER_KICK = 370;
/** The highest a headed marble's middle gets (in the plain gravity; turbo's is stronger). */
export const HEADER_TOP = HEADER_Y - HEADER_KICK ** 2 / (2 * GRAVITY);

/** A round thing a twist put on the board for a while (the mushroom), which every marble bounces off. */
export interface Bumper extends Pt {
  r: number;
  /** Which one it is, told to `onMover` when hit (the mushroom's index in the level's list). */
  id: number;
}

/** What the twists put on the board for every falling marble at the moment: the wind and the mushrooms. */
export interface Weather {
  wind: number;
  bumpers: Bumper[];
}

/** No wind, nothing standing. */
export const calm = (): Weather => ({ wind: 0, bumpers: [] });

/** A gust set off at `at` (seconds on the level's clock), blowing from the wall at `-dir` towards the middle, at height `y`. */
export interface Gust {
  at: number;
  dir: 1 | -1;
  y: number;
}

/** The gust a marble at `b` sets off at `t`: from the nearer wall, so it pushes the marble back towards the middle. */
export const gustFor = (b: Pt, t: number): Gust => ({ at: t, dir: b.x < (BOARD.left + BOARD.right) / 2 ? 1 : -1, y: Math.min(b.y, BIN_TOP - 120) });

/** How long a gust's cloud shows: it puffs up, blows, and fades. */
export const GUST_SHOW_S = GUST_BREATH_S + GUST_PUSH_S + 0.3;

/**
 * A mushroom a `mushroom` marble made pop up at `at` (seconds), standing until `until`: it grows in `MUSHROOM_GROW_S`,
 * and shrinks back into the board in `MUSHROOM_SHRINK_S` once `MUSHROOM_LINGER_S` lie behind its first knock, or
 * `MUSHROOM_LIFE_S` behind its popping up. `hitAt` is its last knock (for its squash), -Infinity before.
 */
export interface Mushroom extends Pt {
  at: number;
  until: number;
  hitAt: number;
}
export const MUSHROOM_GROW_S = 0.18;
export const MUSHROOM_SHRINK_S = 0.3;
export const MUSHROOM_LIFE_S = 2.4;
export const MUSHROOM_LINGER_S = 0.7;

/** A new mushroom under a marble dropped above `x`, popping up at `t`. */
export const newMushroom = (x: number, t: number): Mushroom => ({
  x: clampDrop(x),
  y: MUSHROOM_Y,
  at: t,
  until: t + MUSHROOM_LIFE_S,
  hitAt: Number.NEGATIVE_INFINITY,
});

/** A mushroom was knocked at `t`: it squashes, and goes a little later. */
export function knockMushroom(m: Mushroom, t: number) {
  if (m.hitAt < m.at) m.until = Math.min(m.until, t + MUSHROOM_LINGER_S);
  m.hitAt = t;
}

/** How much of a mushroom stands at `t`, 0 to 1: growing, standing, shrinking; 0 before and after. */
export function mushroomSize(m: Mushroom, t: number) {
  const up = (t - m.at) / MUSHROOM_GROW_S;
  const down = (m.until + MUSHROOM_SHRINK_S - t) / MUSHROOM_SHRINK_S;
  return Math.max(0, Math.min(1, up, down));
}

/** Whether a mushroom is over for good at `t`. */
export const mushroomGone = (m: Mushroom, t: number) => t >= m.until + MUSHROOM_SHRINK_S;

/** The wind and the bumpers at `t`, from the gust (if any) and the mushrooms; a mushroom is a bumper once half grown. */
export function weatherAt(t: number, gust: Gust | null, mushrooms: Mushroom[]): Weather {
  return {
    wind: gust ? gustWind(t - gust.at, gust.dir) : 0,
    bumpers: mushrooms.flatMap((m, id) => (mushroomSize(m, t) >= 0.5 ? [{ x: m.x, y: m.y, r: MUSHROOM_R * mushroomSize(m, t), id }] : [])),
  };
}

/** Pushes the marble out of a round thing at `c` (a nail, the top of a divider) and bounces it off; the speed it hit with, or 0. */
function bounceOff(b: Falling, c: Pt, r: number, bounce: number, random: () => number) {
  const dx = b.x - c.x;
  const dy = b.y - c.y;
  const reach = BALL_R + r;
  const d2 = dx * dx + dy * dy;
  if (d2 >= reach * reach) return 0;
  const d = Math.sqrt(d2);
  // Exactly on top: pick a side, so it can't stay there.
  const nx = d > 0.01 ? dx / d : random() < 0.5 ? -1 : 1;
  const ny = d > 0.01 ? dy / d : 0;
  b.x = c.x + nx * reach;
  b.y = c.y + ny * reach;
  const vn = b.vx * nx + b.vy * ny;
  if (vn >= 0) return 0;
  b.vx -= (1 + bounce) * vn * nx;
  b.vy -= (1 + bounce) * vn * ny;
  // A little push along the surface, more to the side the marble is already on.
  const side = Math.abs(nx) < 0.15 ? (random() < 0.5 ? -1 : 1) : Math.sign(nx);
  b.vx += side * NUDGE * (0.3 + random() * 0.7);
  return -vn;
}

/**
 * Something happened to a marble on the board, this hard: it hit the star, the ladybug or a mushroom (`at` its
 * `Bumper.id`), its spring row threw it up (`at` the nail), it set off its gust, its bubble popped, or the animal of
 * bin `at` headed it.
 */
export type BoardEvent = "star" | "bug" | "mushroom" | "spring" | "gust" | "pop" | "head";
export type OnMover = (part: BoardEvent, speed: number, b: Falling, at: number) => void;

/** The star: bounce off its round reach, turn it by the push along its rim, and let a turning star carry the marble along. */
function hitStar(b: Falling, m: Movers, random: () => number) {
  const vx = b.vx;
  const vy = b.vy;
  const hit = bounceOff(b, STAR, STAR.r, 0.35, random);
  if (hit === 0) return 0;
  // Along the rim, clockwise in the picture (y points down).
  const reach = STAR.r + BALL_R;
  const nx = (b.x - STAR.x) / reach;
  const ny = (b.y - STAR.y) / reach;
  const along = vx * -ny + vy * nx;
  m.starSpin = Math.max(-STAR_MAX_SPIN, Math.min(STAR_MAX_SPIN, m.starSpin + (along / STAR.r) * 0.6));
  const rim = m.starSpin * STAR.r * 0.35;
  b.vx += -ny * rim;
  b.vy += nx * rim;
  return hit;
}

/** The ladybug: bounce off its shell as it crawls, with a spring in it. */
function hitBug(b: Falling, m: Movers, busy: boolean, random: () => number) {
  const bugV = busy ? m.bugDir * LADYBUG.speed : 0;
  b.vx -= bugV;
  const hit = bounceOff(b, { x: m.bugX, y: LADYBUG.y }, LADYBUG.r, 0.75, random);
  b.vx += bugV;
  return hit;
}

/**
 * Moves a falling marble on by `dt` seconds: gravity, the nails, the star and
 * the ladybug (`movers` as they stand; `busy` while the ladybug crawls), the
 * side walls, the top and the dividers, and what the twists bring (`weather`,
 * and the marble's own twist and turbo). `onPeg` hears each nail that rings,
 * with how hard it was hit, and `onMover` each knock on the star, the ladybug
 * or a mushroom and each twist as it happens.
 */
export function fall(
  b: Falling,
  dt: number,
  random: () => number,
  onPeg: (peg: number, speed: number) => void,
  movers?: Movers,
  busy = true,
  onMover?: OnMover,
  weather: Weather = calm(),
) {
  const steps = Math.max(1, Math.ceil(dt / SUBSTEP));
  const h = dt / steps;
  for (let s = 0; s < steps; s++) {
    b.age += h;
    const turbo = inTurbo(b);
    const bubble = inBubble(b);
    b.vy += GRAVITY * (turbo ? TURBO_GRAVITY : 1) * (bubble ? BUBBLE_GRAVITY : 1) * h;
    b.vx += weather.wind * h;
    const speed = Math.hypot(b.vx, b.vy);
    const max = bubble ? BUBBLE_MAX_SPEED : turbo ? TURBO_MAX_SPEED : MAX_SPEED;
    if (speed > max) {
      b.vx *= max / speed;
      b.vy *= max / speed;
    }
    b.x += b.vx * h;
    b.y += b.vy * h;
    // Only the nails in the rows next to the marble can touch it.
    const row = Math.round((b.y - PEG_TOP) / PEG_ROW_STEP);
    if (row >= -1 && row <= PEG_ROWS) {
      for (let i = 0; i < PEGS.length; i++) {
        const peg = PEGS[i];
        if (Math.abs(peg.row - row) > 1) continue;
        const hit = bounceOff(b, peg, PEG_R, turbo ? TURBO_BOUNCE : PEG_BOUNCE, random);
        if (hit > RING_SPEED && (i !== b.lastPeg || b.age - b.lastPegAt > RING_AGAIN_S)) onPeg(i, hit);
        if (hit > 0) {
          b.lastPeg = i;
          b.lastPegAt = b.age;
        }
        // The spring row: the first good hit from `SPRING_FROM_ROW` down throws the marble up high, a little to a side.
        if (hit > RING_SPEED && b.twist === "spring" && !b.twisted && peg.row >= SPRING_FROM_ROW) {
          b.twisted = true;
          b.vy = -SPRING_KICK;
          b.vx += (b.x < peg.x ? -1 : 1) * (60 + 60 * random());
          onMover?.("spring", hit, b, i);
        }
      }
    }
    if (movers) {
      const star = hitStar(b, movers, random);
      if (star > RING_SPEED) onMover?.("star", star, b, 0);
      if (movers.bug) {
        const bug = hitBug(b, movers, busy, random);
        if (bug > RING_SPEED) onMover?.("bug", bug, b, 0);
      }
    }
    for (const m of weather.bumpers) {
      const hit = bounceOff(b, m, m.r, 0.85, random);
      if (hit === 0) continue;
      // A mushroom is springy: it throws the marble off at least this fast, and to a side when hit on top.
      const nx = (b.x - m.x) / (m.r + BALL_R);
      const ny = (b.y - m.y) / (m.r + BALL_R);
      const out = b.vx * nx + b.vy * ny;
      if (out < MUSHROOM_KICK) {
        b.vx += (MUSHROOM_KICK - out) * nx;
        b.vy += (MUSHROOM_KICK - out) * ny;
      }
      if (Math.abs(nx) < 0.3) b.vx += (nx < 0 ? -1 : nx > 0 ? 1 : random() < 0.5 ? -1 : 1) * 200;
      if (hit > RING_SPEED) onMover?.("mushroom", hit, b, m.id);
    }
    if (!b.twisted) {
      if (b.twist === "gust" && b.y > GUST_Y) {
        b.twisted = true;
        onMover?.("gust", 0, b, 0);
      } else if (b.twist === "bubble" && (b.y > BUBBLE_POP_Y || b.age > BUBBLE_MAX_S)) {
        b.twisted = true;
        onMover?.("pop", 0, b, 0);
      } else if (b.twist === "header" && b.y > HEADER_Y && b.vy > 0) {
        // Headed back up towards the bin's middle, never over the dividers' tops, so it stays in the bin it fell into.
        const bin = binAt(b.x);
        b.twisted = true;
        onMover?.("head", b.vy, b, bin);
        b.vy = -HEADER_KICK;
        b.vx = Math.max(-220, Math.min(220, (binCenter(bin) - b.x) * 1.6));
      }
    }
    // The dividers: a round top, then a straight wall down to the floor.
    if (b.y > BIN_TOP - BALL_R) {
      for (const x of DIVIDERS) {
        if (b.y < BIN_TOP) bounceOff(b, { x, y: BIN_TOP }, DIVIDER_R, WALL_BOUNCE, random);
        else if (Math.abs(b.x - x) < BALL_R + DIVIDER_R) {
          const side = b.x < x ? -1 : 1;
          b.x = x + side * (BALL_R + DIVIDER_R);
          if (b.vx * side < 0) b.vx = -b.vx * WALL_BOUNCE;
        }
      }
    }
    if (b.x < BOARD.left + BALL_R) {
      b.x = BOARD.left + BALL_R;
      b.vx = Math.abs(b.vx) * WALL_BOUNCE;
    } else if (b.x > BOARD.right - BALL_R) {
      b.x = BOARD.right - BALL_R;
      b.vx = -Math.abs(b.vx) * WALL_BOUNCE;
    }
    // The frame's top: a marble hopping up after a tap or off a mushroom stays on the board.
    if (b.y < BOARD.top + BALL_R) {
      b.y = BOARD.top + BALL_R;
      b.vy = Math.abs(b.vy) * WALL_BOUNCE;
    }
  }
}

/** Physical keyboard rows (by `KeyboardEvent.code`, so the same place on any layout), top to bottom. */
const KEY_ROWS = [
  ["Backquote", "Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus", "Equal"],
  ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP", "BracketLeft", "BracketRight"],
  ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote"],
  ["IntlBackslash", "KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period", "Slash"],
];

/**
 * Where on the board a key drops its marble, from 0 (left) to 1 (right): as far
 * along as the key sits in its keyboard row. Null for keys outside the rows.
 */
export function keySpot(code: string): number | null {
  for (const row of KEY_ROWS) {
    const i = row.indexOf(code);
    if (i >= 0) return (i + 0.5) / row.length;
  }
  return null;
}

/** The x a key drops its marble at; keys outside the letter rows drop at a random place. */
export function keyDropX(code: string, random: () => number) {
  const spot = keySpot(code) ?? random();
  return BOARD.left + SPAWN_MARGIN + spot * (BOARD.right - BOARD.left - 2 * SPAWN_MARGIN);
}
