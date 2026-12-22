import type { CSSProperties, ReactNode } from "react";
import { type OwnSurprise, ownSurprise } from "@/games/letters/Surprises";
import { pick } from "@/lib/random";
import { playGiggle, playWhale } from "@/lib/realSounds";
import { playBlub, playBoing, playClap, playLaugh, playPlop, playPoof, playPop, playSizzle, playSlide, playSplash, playSqueak, playWhee } from "@/lib/sfx";
import "./funny.css";

// „Tippzauber“'s funny figures (user request, 22 December 2026: „coole und lustige und interessante Dinge“): each is one
// little figure with a face that does one surprising thing at its spot and goes again – a bunny popping out of a
// magician's hat and flopping an ear, a whale surfacing to spout, a jelly wobbling under a falling cherry, a popcorn
// kernel popping and somersaulting, a shy snail peeking out and zipping back, a penguin belly-sliding in and flapping.
// Each is a few small HTML layers moved only by transform and opacity (`funny.css`, prefix `tw-fn-`), drawn by the app
// in SVG, never with emojis.
//
// Every drawing is laid out in one coordinate space round the spot: 100 units are the surprise's size (`--s`), so a
// layer's `viewBox` is its own box in those units and all layers of a figure line up at any size.

/** The outline round every drawing, as on Frei tippen's surprises. */
const LINE = "#5a3a2a";
const EYE = "#3a2a22";
const CHEEK = "#ff9fb0";
const BRIGHT = ["#ff5d73", "#ffb703", "#3ec300", "#00b4d8", "#8e7dff", "#ff7bd0", "#ff8c42", "#2ec4b6"];

/** A length of `n` units (100 units = the surprise's size). */
const u = (n: number) => `calc(var(--s) * ${n / 100})`;

/** A box in units round the spot: x, y, width, height. */
type Box = readonly [number, number, number, number];
/** A point in units round the spot. */
type Point = readonly [number, number];

/** One small svg layer, placed at `box`; `origin` (a point round the spot) is where it turns and scales. */
function Pic({ className, box, origin, children }: { className?: string; box: Box; origin?: Point; children: ReactNode }) {
  const [x, y, w, h] = box;
  const style: CSSProperties = { left: u(x), top: u(y), width: u(w), height: u(h) };
  if (origin) style.transformOrigin = `${u(origin[0] - x)} ${u(origin[1] - y)}`;
  return (
    <svg className={`tw-fn-part${className ? ` ${className}` : ""}`} viewBox={`${x} ${y} ${w} ${h}`} role="presentation" style={style}>
      {children}
    </svg>
  );
}

/** A layer of no size right at the spot that moves the layers inside it together, turning round `origin`. */
function Mover({ className, origin, children }: { className: string; origin: Point; children: ReactNode }) {
  return (
    <div className={`tw-fn-part tw-fn-mover ${className}`} style={{ transformOrigin: `${u(origin[0])} ${u(origin[1])}` }}>
      {children}
    </div>
  );
}

/**
 * A still window at `box` that hides what lies outside it, so a figure can rise out of a hat, the water or its shell:
 * the window itself never moves (a static clip costs nothing), only what is inside it.
 */
function Clip({ box, children }: { box: Box; children: ReactNode }) {
  const [x, y, w, h] = box;
  return (
    <div className="tw-fn-part tw-fn-clip" style={{ left: u(x), top: u(y), width: u(w), height: u(h) }}>
      <div className="tw-fn-part tw-fn-mover" style={{ left: u(-x), top: u(-y) }}>
        {children}
      </div>
    </div>
  );
}

/** Two dark eyes with a light in each, at `(±dx, y)`. */
function Eyes({ dx, y, r }: { dx: number; y: number; r: number }) {
  return (
    <>
      {[-dx, dx].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill={EYE} />
          <circle cx={x + r * 0.35} cy={y - r * 0.4} r={r * 0.4} fill="#ffffff" />
        </g>
      ))}
    </>
  );
}

/** A four-pointed twinkle star at (x, y). */
const twinkle = (x: number, y: number, r: number) =>
  `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`;

// ---------- The magician's hat: it hops, a bunny pops out, flops an ear, and ducks back in. ----------

type HatLook = { hat: string; band: string; fur: string };

function Hat({ p }: { p: HatLook; size: number }) {
  const ear = (side: 1 | -1) => (
    <Pic className={side < 0 ? "tw-fn-hat-ear-l" : "tw-fn-hat-ear-r"} box={side < 0 ? [-15, -48, 13, 28] : [2, -48, 13, 28]} origin={[5 * side, -22]}>
      <ellipse cx={8 * side} cy={-35} rx={4.6} ry={11.5} transform={`rotate(${14 * side} ${8 * side} -35)`} fill={p.fur} stroke={LINE} strokeWidth={1.2} />
      <ellipse cx={8 * side} cy={-34} rx={2.2} ry={8} transform={`rotate(${14 * side} ${8 * side} -34)`} fill="#ffb3c4" />
    </Pic>
  );
  return (
    <Mover className="tw-fn-hat" origin={[0, 30]}>
      {/* The brim and the dark inside behind the bunny … */}
      <Pic box={[-28, -4, 56, 16]}>
        <ellipse cx={0} cy={4} rx={26} ry={6.5} fill={p.hat} stroke={LINE} strokeWidth={1.4} />
        <ellipse cx={0} cy={4} rx={18} ry={4.2} fill="#241d38" />
      </Pic>
      {/* … the bunny, seen only above the hat's opening … */}
      <Clip box={[-36, -52, 72, 61]}>
        <Mover className="tw-fn-hat-bunny" origin={[0, 0]}>
          {ear(-1)}
          {ear(1)}
          <Pic box={[-15, -27, 30, 36]}>
            <ellipse cx={0} cy={6} rx={11} ry={9} fill={p.fur} stroke={LINE} strokeWidth={1.2} />
            <circle cx={0} cy={-14} r={11.5} fill={p.fur} stroke={LINE} strokeWidth={1.2} />
            <circle cx={-6.5} cy={-10} r={2.3} fill={CHEEK} opacity={0.8} />
            <circle cx={6.5} cy={-10} r={2.3} fill={CHEEK} opacity={0.8} />
            <Eyes dx={4.3} y={-16} r={2.1} />
            <rect x={-1.5} y={-9.9} width={3} height={2.6} rx={0.5} fill="#ffffff" stroke={LINE} strokeWidth={0.6} />
            <path d="M-2.8 -9.6 Q-1.4 -8.4 0 -10.2 Q1.4 -8.4 2.8 -9.6" fill="none" stroke={LINE} strokeWidth={0.9} strokeLinecap="round" />
            <ellipse cx={0} cy={-12} rx={1.9} ry={1.4} fill="#ff7a9a" stroke={LINE} strokeWidth={0.6} />
            <path d="M-6 -11.5 L-12 -12.5 M-6 -10.5 L-12 -9.5 M6 -11.5 L12 -12.5 M6 -10.5 L12 -9.5" stroke={LINE} strokeWidth={0.5} opacity={0.6} />
            <ellipse cx={-7} cy={5.5} rx={3.4} ry={2.4} fill={p.fur} stroke={LINE} strokeWidth={1} />
            <ellipse cx={7} cy={5.5} rx={3.4} ry={2.4} fill={p.fur} stroke={LINE} strokeWidth={1} />
          </Pic>
        </Mover>
      </Clip>
      {/* … and the hat's body with the front of its brim over the bunny's foot. */}
      <Pic box={[-28, 2, 56, 32]}>
        <path d="M-18 4 A18 4.2 0 0 0 18 4 L19.5 28 Q0 33 -19.5 28 Z" fill={p.hat} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
        <path d="M-18.3 10 L-18.7 16 Q0 18.5 18.7 16 L18.3 10 Q0 12.5 -18.3 10 Z" fill={p.band} stroke={LINE} strokeWidth={0.9} />
        <path d="M-13 19 L-13.8 27" stroke="#ffffff44" strokeWidth={2.4} strokeLinecap="round" />
        <path d="M-26 4 A26 6.5 0 0 0 26 4 L18 4 A18 4.2 0 0 1 -18 4 Z" fill={p.hat} />
        <path d="M-26 4 A26 6.5 0 0 0 26 4" fill="none" stroke={LINE} strokeWidth={1.4} />
        <path d="M-18 4 A18 4.2 0 0 0 18 4" fill="none" stroke={LINE} strokeWidth={1} />
      </Pic>
      <Pic className="tw-fn-hat-sparks" box={[-32, -34, 64, 30]} origin={[0, -2]}>
        {[twinkle(-24, -14, 5), twinkle(23, -18, 5.5), twinkle(-14, -28, 3.6), twinkle(13, -29, 3.6)].map((d) => (
          <path key={d} d={d} fill="#ffd23f" stroke={LINE} strokeWidth={0.7} strokeLinejoin="round" />
        ))}
      </Pic>
    </Mover>
  );
}

const hat = ownSurprise<HatLook>({
  name: "hat",
  lifeMs: 2900,
  params: () => ({
    hat: pick(["#4b3f72", "#2f4f7f", "#7a2e4a", "#3d3d4f"]),
    band: pick(["#ff5d73", "#ffb703", "#2ec4b6", "#ff7bd0"]),
    fur: pick(["#fdfbf7", "#f3e3d0", "#e8e4f0"]),
  }),
  View: Hat,
  sound: (_p, later, extra) => {
    playPoof();
    later(playBoing, 650);
    if (extra) later(playGiggle, 1400);
  },
});

// ---------- The whale: it surfaces, spouts a fountain with its eyes shut for joy, waves its tail and dives. ----------

type WhaleLook = { body: string; belly: string };

const WATER = "#8fd8ff";
const WATER_LINE = "#2f8fd0";

function Whale({ p }: { p: WhaleLook; size: number }) {
  return (
    <>
      <Pic className="tw-fn-whale-water" box={[-36, 1, 72, 18]} origin={[0, 10]}>
        <ellipse cx={0} cy={10} rx={34} ry={7.5} fill={WATER} stroke={WATER_LINE} strokeWidth={1.2} />
        <ellipse cx={0} cy={9} rx={24} ry={4.2} fill="none" stroke="#ffffffaa" strokeWidth={0.9} />
      </Pic>
      <Clip box={[-46, -52, 92, 63]}>
        <Mover className="tw-fn-whale-rise" origin={[0, 0]}>
          <Pic className="tw-fn-whale-tail" box={[-44, -17, 21, 31]} origin={[-28, 12]}>
            <path
              d="M-30 13 C-31 6 -32 2 -34 -2 C-39 -3 -42 -8 -42 -14 C-39 -11.5 -36 -10 -33 -9.5 C-31 -11.5 -28 -13.5 -25 -15 C-24.5 -9.5 -27 -5 -30.5 -3 C-28.5 2 -26.5 7 -25 13 Z"
              fill={p.body}
              stroke={LINE}
              strokeWidth={1.3}
              strokeLinejoin="round"
            />
          </Pic>
          <Pic box={[-30, -22, 62, 36]}>
            <path d="M-27 13 C-29 -4 -15 -18 3 -18 C20 -18 29 -6 29 5 C29 9 28 13 26 13 Z" fill={p.body} stroke={LINE} strokeWidth={1.4} />
            <path d="M-23 7 C-6 11 12 10 28.4 4 C28.8 8 28 13 26 13 L-25 13 Z" fill={p.belly} />
            <ellipse cx={-8} cy={-11} rx={6} ry={2.2} transform="rotate(-18 -8 -11)" fill="#ffffff44" />
            <ellipse cx={2} cy={-17.2} rx={2} ry={0.8} fill={LINE} />
            <circle cx={15} cy={-4} r={2.6} fill={EYE} />
            <circle cx={15.9} cy={-4.9} r={0.9} fill="#ffffff" />
            <ellipse cx={19.5} cy={2} rx={2.6} ry={1.6} fill={CHEEK} />
            <path d="M11 3 Q18 8.5 25 2" fill="none" stroke={LINE} strokeWidth={1.1} strokeLinecap="round" />
          </Pic>
          {/* The eye shut happily while it spouts: a lid over the eye, shown for a moment. */}
          <Pic className="tw-fn-whale-joy" box={[11, -8.5, 8, 8]}>
            <circle cx={15} cy={-4} r={3.3} fill={p.body} />
            <path d="M12.6 -3.4 Q15 -6.6 17.4 -3.4" fill="none" stroke={LINE} strokeWidth={1} strokeLinecap="round" />
          </Pic>
        </Mover>
      </Clip>
      <Pic className="tw-fn-whale-front" box={[-36, 9, 72, 10]} origin={[0, 10]}>
        <path d="M-34 10 A34 7.5 0 0 0 34 10 Z" fill={WATER} />
        <path d="M-34 10 A34 7.5 0 0 0 34 10" fill="none" stroke={WATER_LINE} strokeWidth={1.2} />
        <path d="M-28 11 q3.5 -2 7 0 t7 0 t7 0 t7 0 t7 0 t7 0 t7 0 t7 0" fill="none" stroke="#ffffff" strokeWidth={0.9} strokeLinecap="round" />
      </Pic>
      <Pic className="tw-fn-whale-spout" box={[-14, -46, 32, 30]} origin={[2, -17]}>
        {["M2 -34 C-2 -40 -7 -40 -10 -35", "M2 -34 C6 -40 11 -40 14 -35", "M2 -34 C1 -38 1 -40 2 -43"].map((d) => (
          <path key={d} d={d} fill="none" stroke="#7fcfff" strokeWidth={2.2} strokeLinecap="round" />
        ))}
        <path d="M0.6 -17 C0 -24 0.4 -30 1 -34 L3 -34 C3.6 -30 4 -24 3.4 -17 Z" fill="#c6ecff" stroke={WATER_LINE} strokeWidth={0.8} />
        {[
          [-10.5, -33, 1.8],
          [14.5, -33, 1.8],
          [-6, -29, 1.3],
          [10, -29, 1.3],
          [2, -44, 1.6],
        ].map(([cx, cy, r]) => (
          <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r={r} fill="#c6ecff" stroke={WATER_LINE} strokeWidth={0.6} />
        ))}
      </Pic>
    </>
  );
}

const whale = ownSurprise<WhaleLook>({
  name: "whale",
  lifeMs: 3000,
  params: () =>
    pick([
      { body: "#4f8fe0", belly: "#d4e9ff" },
      { body: "#5aa7c9", belly: "#dff3f7" },
      { body: "#7b7fd6", belly: "#e6e4ff" },
      { body: "#6f8aa8", belly: "#e8eef5" },
    ]),
  View: Whale,
  sound: (_p, later, extra) => {
    playBlub();
    later(playSplash, 950);
    if (extra) later(playWhale, 1600);
  },
});

// ---------- The jelly: it drops onto its plate, a cherry lands on top, it wobbles and hops for joy. ----------

type JellyLook = { main: string; light: string };

function Jelly({ p }: { p: JellyLook; size: number }) {
  return (
    <>
      <Pic className="tw-fn-jelly-plate" box={[-30, 13, 60, 12]} origin={[0, 19]}>
        <ellipse cx={0} cy={19} rx={27} ry={4.8} fill="#f4f7ff" stroke={LINE} strokeWidth={1.2} />
        <ellipse cx={0} cy={18.5} rx={19} ry={2.6} fill="#dfe8f7" />
      </Pic>
      <Mover className="tw-fn-jelly" origin={[0, 18]}>
        <Pic box={[-23, -30, 46, 50]}>
          <path
            d="M-19 18 C-21.5 18 -21 14 -20 10 C-18 0 -16 -8 -13 -14 C-11 -18 -7 -19 0 -19 C7 -19 11 -18 13 -14 C16 -8 18 0 20 10 C21 14 21.5 18 19 18 Z"
            fill={p.main}
            stroke={LINE}
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
          <ellipse cx={0} cy={-17.2} rx={11.5} ry={2.2} fill={p.light} />
          {["M-8 -18 C-11 -6 -13 6 -13.5 17", "M8 -18 C11 -6 13 6 13.5 17"].map((d) => (
            <path key={d} d={d} fill="none" stroke="#00000018" strokeWidth={1.4} />
          ))}
          <path d="M-14.5 -7 C-15.5 -1 -16.5 5 -17 10" fill="none" stroke="#ffffffaa" strokeWidth={2.6} strokeLinecap="round" />
          <circle cx={-11.5} cy={-12.5} r={1.4} fill="#ffffffaa" />
          <path
            d="M-10 -18 C-13 -22 -9 -27 -4.5 -24.5 C-3 -29 4 -29 5 -24.5 C9.5 -26.5 13 -21.5 10 -18 C4 -16 -4 -16 -10 -18 Z"
            fill="#ffffff"
            stroke={LINE}
            strokeWidth={1.1}
            strokeLinejoin="round"
          />
          <ellipse cx={-10} cy={5.5} rx={2.6} ry={1.6} fill="#ff4f7f" opacity={0.45} />
          <ellipse cx={10} cy={5.5} rx={2.6} ry={1.6} fill="#ff4f7f" opacity={0.45} />
          <Eyes dx={6} y={1} r={2.3} />
          <path d="M-4.5 5.5 Q0 11 4.5 5.5 Z" fill="#c2414f" stroke={LINE} strokeWidth={1} strokeLinejoin="round" />
        </Pic>
        <Pic className="tw-fn-jelly-cherry" box={[-7, -37, 15, 13]} origin={[0, -24]}>
          <path d="M0.5 -32.3 C1 -34.5 3 -36 5.5 -36.5" fill="none" stroke="#5a8a2a" strokeWidth={1} strokeLinecap="round" />
          <circle cx={0} cy={-28.5} r={4} fill="#e8243c" stroke={LINE} strokeWidth={1} />
          <circle cx={-1.3} cy={-29.8} r={1.1} fill="#ffffff" />
        </Pic>
      </Mover>
    </>
  );
}

const jelly = ownSurprise<JellyLook>({
  name: "jelly",
  lifeMs: 2800,
  params: () =>
    pick([
      { main: "#ff7aa8", light: "#ffc2d8" },
      { main: "#6fd36a", light: "#c5f5b8" },
      { main: "#ffa24a", light: "#ffd9a8" },
      { main: "#b07aff", light: "#e2ccff" },
      { main: "#ff6b6b", light: "#ffc4c4" },
    ]),
  View: Jelly,
  sound: (_p, later, extra) => {
    playPlop();
    later(playBoing, 1150);
    if (extra) later(playLaugh, 2000);
  },
});

// ---------- The popcorn: a nervous kernel shakes and swells, pops into a big laughing popcorn that somersaults. ----------

type PopcornLook = { butter: string };

/** The jagged flash of the pop, round (0, -4). */
const POP_FLASH = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  const r = i % 2 ? 12 : 21;
  return `${(Math.cos(a) * r).toFixed(1)},${(-4 + Math.sin(a) * r).toFixed(1)}`;
}).join(" ");

/** The little puffs flying out of the pop, round (0, -4). */
const POP_BITS = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 + 0.3;
  return [Math.cos(a) * 27, -4 + Math.sin(a) * 25] as const;
});

/** The lumps of the popcorn, drawn twice: once outlined, once filled over, so only its outer edge shows a line. */
const LUMPS = [
  [-9, -8, 8],
  [0, -13, 9],
  [9, -8, 8],
  [-11, 2, 7.5],
  [11, 2, 7.5],
  [0, 3, 10],
] as const;

function Popcorn({ p }: { p: PopcornLook; size: number }) {
  return (
    <>
      <Pic className="tw-fn-pop-kernel" box={[-8, -9, 16, 17]} origin={[0, 0]}>
        <path d="M0 -7 C5.5 -7 6.5 -1 4.5 3.5 C3 6.5 -3 6.5 -4.5 3.5 C-6.5 -1 -5.5 -7 0 -7 Z" fill="#ffb020" stroke={LINE} strokeWidth={1} />
        <path d="M-3 3 C-1 5.5 1 5.5 3 3 C1.5 2 -1.5 2 -3 3 Z" fill="#fff1c2" />
        <circle cx={-2.6} cy={-4.6} r={1} fill="#ffffffaa" />
        <circle cx={-1.8} cy={-1.5} r={0.9} fill={EYE} />
        <circle cx={1.8} cy={-1.5} r={0.9} fill={EYE} />
        <path d="M-1.2 1 Q-0.6 0.4 0 1 Q0.6 1.6 1.2 1" fill="none" stroke={LINE} strokeWidth={0.5} strokeLinecap="round" />
      </Pic>
      <Pic className="tw-fn-pop-flash" box={[-24, -28, 48, 48]} origin={[0, -4]}>
        <polygon points={POP_FLASH} fill="#ffe066" stroke="#ff9f1c" strokeWidth={1.2} strokeLinejoin="round" />
      </Pic>
      <Pic className="tw-fn-pop-bits" box={[-34, -36, 68, 64]} origin={[0, -4]}>
        {POP_BITS.map(([x, y]) => (
          <g key={`${x} ${y}`} fill="#fff8e6" stroke={LINE} strokeWidth={0.6}>
            <circle cx={x - 1.3} cy={y} r={1.8} />
            <circle cx={x + 1.3} cy={y - 0.6} r={1.8} />
            <circle cx={x} cy={y + 1.2} r={1.6} />
          </g>
        ))}
      </Pic>
      <Mover className="tw-fn-pop-corn" origin={[0, -4]}>
        <Pic box={[-20, -23, 40, 37]}>
          {LUMPS.map(([cx, cy, r]) => (
            <circle key={`o${cx} ${cy}`} cx={cx} cy={cy} r={r} fill="#fff8e6" stroke={LINE} strokeWidth={2.2} />
          ))}
          {LUMPS.map(([cx, cy, r]) => (
            <circle key={`f${cx} ${cy}`} cx={cx} cy={cy} r={r} fill="#fff8e6" />
          ))}
          {[
            [-12, -10, 3],
            [8, -16, 2.6],
            [14, 4, 2.4],
            [-7, 8, 2],
          ].map(([cx, cy, r]) => (
            <circle key={`b${cx} ${cy}`} cx={cx} cy={cy} r={r} fill={p.butter} />
          ))}
          <path d="M-4 11.5 Q0 14 4 11.5 Q0 10 -4 11.5 Z" fill="#ffb020" stroke={LINE} strokeWidth={0.7} />
          <circle cx={-7.5} cy={0.5} r={1.8} fill={CHEEK} opacity={0.7} />
          <circle cx={7.5} cy={0.5} r={1.8} fill={CHEEK} opacity={0.7} />
          <Eyes dx={4} y={-4} r={2} />
          <path d="M-4 0.5 Q0 7.5 4 0.5 Z" fill="#c2414f" stroke={LINE} strokeWidth={0.9} strokeLinejoin="round" />
        </Pic>
      </Mover>
    </>
  );
}

const popcorn = ownSurprise<PopcornLook>({
  name: "popcorn",
  lifeMs: 2600,
  params: () => ({ butter: pick(["#ffd66b", "#ffe08a", "#ffc94a"]) }),
  View: Popcorn,
  sound: (_p, later, extra) => {
    playSizzle();
    later(playPop, 800);
    if (extra) later(() => playWhee(1.4), 1000);
  },
});

// ---------- The snail: its shell plops down, the snail peeks out, looks round, gets shy and zips back in. ----------

type SnailLook = { shell: string; swirl: string; body: string };

/** The swirl on the shell, an Archimedean spiral round (-4, -4). */
const SHELL_SWIRL = Array.from({ length: 64 }, (_, i) => {
  const t = (i / 63) * Math.PI * 4.2;
  const r = 1 + 1.05 * t;
  return `${i ? "L" : "M"}${(-4 + Math.cos(t + Math.PI) * r).toFixed(2)} ${(-4 + Math.sin(t + Math.PI) * r).toFixed(2)}`;
}).join(" ");

function Snail({ p }: { p: SnailLook; size: number }) {
  return (
    <>
      {/* The snail comes out only right of the shell's middle, so it seems to slide out from under it. */}
      <Clip box={[-4, -38, 46, 54]}>
        <Mover className="tw-fn-snail-body" origin={[0, 0]}>
          <Pic box={[-24, -10, 56, 25]}>
            <path
              d="M-20 14 C-23 14 -23 8 -16 7 L13 7 C14 -3 17 -9 22.5 -9 C28.5 -9 30.5 -3 30 4 C29.8 9 29 14 24 14 Z"
              fill={p.body}
              stroke={LINE}
              strokeWidth={1.3}
              strokeLinejoin="round"
            />
            <path d="M-18 12 L27 12" stroke="#00000020" strokeWidth={2} strokeLinecap="round" />
            <ellipse cx={24.5} cy={-1} rx={2} ry={1.3} fill={CHEEK} />
            <path d="M21.5 2 Q24.5 5 27.5 2" fill="none" stroke={LINE} strokeWidth={1} strokeLinecap="round" />
          </Pic>
          <Pic className="tw-fn-snail-eyes" box={[12, -30, 21, 26]} origin={[22, -6]}>
            {["M20 -6 L16.5 -22", "M24 -6 L27.5 -23"].map((d) => (
              <g key={d}>
                <path d={d} stroke={LINE} strokeWidth={3.4} strokeLinecap="round" />
                <path d={d} stroke={p.body} strokeWidth={2} strokeLinecap="round" />
              </g>
            ))}
            <circle cx={16.3} cy={-23.5} r={3.3} fill="#ffffff" stroke={LINE} strokeWidth={0.9} />
            <circle cx={17} cy={-23.2} r={1.6} fill={EYE} />
            <circle cx={27.7} cy={-24.5} r={3.3} fill="#ffffff" stroke={LINE} strokeWidth={0.9} />
            <circle cx={28.4} cy={-24.2} r={1.6} fill={EYE} />
          </Pic>
        </Mover>
      </Clip>
      <Pic className="tw-fn-snail-shell" box={[-23, -23, 38, 38]} origin={[-4, 13]}>
        <circle cx={-4} cy={-4} r={16.5} fill={p.shell} stroke={LINE} strokeWidth={1.4} />
        <path d={SHELL_SWIRL} fill="none" stroke={p.swirl} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx={-11} cy={-12} rx={3.5} ry={2} transform="rotate(-35 -11 -12)" fill="#ffffff88" />
      </Pic>
    </>
  );
}

const snail = ownSurprise<SnailLook>({
  name: "snail",
  lifeMs: 3000,
  params: () => {
    const [shell, swirl] = pick([
      ["#ff8c42", "#c2541a"],
      ["#8e7dff", "#5a48c8"],
      ["#2ec4b6", "#177f76"],
      ["#ff7bd0", "#c23f93"],
    ] as const);
    return { shell, swirl, body: pick(["#f6d27a", "#b8e07a", "#f7b8a8"]) };
  },
  View: Snail,
  sound: (_p, later, extra) => {
    playPlop();
    later(playSlide, 500);
    if (extra) later(playSqueak, 2100);
  },
});

// ---------- The penguin: it belly-slides in on a patch of ice, springs up, flaps its flippers and hops. ----------

type PenguinLook = { scarf: string };

const NAVY = "#2d3a5a";
const WHITE = "#fffaf0";
const ORANGE = "#ffa53a";

function Penguin({ p }: { p: PenguinLook; size: number }) {
  const flipper = (side: 1 | -1) => (
    <Pic className={side < 0 ? "tw-fn-peng-flip-l" : "tw-fn-peng-flip-r"} box={side < 0 ? [-22, -12, 11, 20] : [11, -12, 11, 20]} origin={[11.5 * side, -8]}>
      <ellipse cx={15 * side} cy={-0.5} rx={3.4} ry={8.2} transform={`rotate(${-18 * side} ${15 * side} -0.5)`} fill={NAVY} stroke={LINE} strokeWidth={1.2} />
    </Pic>
  );
  return (
    <>
      <Pic className="tw-fn-peng-ice" box={[-42, 8, 84, 14]} origin={[0, 15]}>
        <ellipse cx={0} cy={15} rx={38} ry={5} fill="#e3f5ff" stroke="#8cc7e6" strokeWidth={1.1} />
        <path d="M-22 14 L-12 14 M8 16 L20 16" stroke="#ffffff" strokeWidth={1.2} strokeLinecap="round" />
      </Pic>
      <Pic className="tw-fn-peng-snow" box={[8, -2, 30, 20]} origin={[14, 12]}>
        {[
          [18, 10, 3],
          [24, 6.5, 2.4],
          [29, 11, 2],
        ].map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r} fill="#ffffff" stroke="#8cc7e6" strokeWidth={0.8} />
        ))}
      </Pic>
      <Mover className="tw-fn-peng" origin={[0, -2]}>
        {flipper(-1)}
        {flipper(1)}
        <Pic box={[-16, -24, 32, 41]}>
          <ellipse cx={-5.5} cy={14.5} rx={4.5} ry={2.2} fill={ORANGE} stroke={LINE} strokeWidth={1} />
          <ellipse cx={5.5} cy={14.5} rx={4.5} ry={2.2} fill={ORANGE} stroke={LINE} strokeWidth={1} />
          <ellipse cx={0} cy={-3} rx={13} ry={17} fill={NAVY} stroke={LINE} strokeWidth={1.4} />
          <ellipse cx={0} cy={1.5} rx={9} ry={12} fill={WHITE} />
          <path d="M-9 -12 C-9 -18 -4 -19 0 -15.5 C4 -19 9 -18 9 -12 C9 -7 4 -5 0 -5 C-4 -5 -9 -7 -9 -12 Z" fill={WHITE} />
          <circle cx={-6.6} cy={-8.3} r={1.6} fill={CHEEK} />
          <circle cx={6.6} cy={-8.3} r={1.6} fill={CHEEK} />
          <Eyes dx={3.8} y={-12} r={1.9} />
          <path d="M-2.6 -8.8 L2.6 -8.8 L0 -5.6 Z" fill={ORANGE} stroke={LINE} strokeWidth={0.8} strokeLinejoin="round" />
          <path d="M-11 -4 Q0 0 11 -4 L11.4 -0.6 Q0 3.4 -11.4 -0.6 Z" fill={p.scarf} stroke={LINE} strokeWidth={0.9} strokeLinejoin="round" />
          <path d="M5 0 L8 8.5 L11.5 7 L8.5 -0.5 Z" fill={p.scarf} stroke={LINE} strokeWidth={0.9} strokeLinejoin="round" />
        </Pic>
      </Mover>
    </>
  );
}

const penguin = ownSurprise<PenguinLook>({
  name: "penguin",
  lifeMs: 3000,
  params: () => ({ scarf: pick(BRIGHT) }),
  View: Penguin,
  sound: (_p, later, extra) => {
    playSlide();
    later(playBoing, 1000);
    if (extra) later(playClap, 1400);
  },
});

/** This file's surprises: funny figures that do one surprising thing at their spot. */
export const FUNNY: readonly OwnSurprise[] = [hat, whale, jelly, popcorn, snail, penguin];
