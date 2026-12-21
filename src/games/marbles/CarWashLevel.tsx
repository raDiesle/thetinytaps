import { memo, useId, useMemo } from "react";
import { MASCOT_COLORS, MASCOT_INK, MascotHead, type MascotEyes, type MascotMouth } from "@/components/Mascot";
import { VIEW_H, type LevelProps, wobble } from "./level";
import { deg } from "./machineKit";
import { MachineStage } from "./MachineStage";
import { FlowingDashes, Sprite, still, type ScreenAt } from "./parts";
import { INK, Sparkles } from "./scenery";
import type { Pt } from "./path";
import {
  AERIAL,
  BARRIER,
  BIRD,
  BLOB_R,
  BLOWER,
  BRUSH,
  BUTTON,
  bucketHang,
  buildCarWash,
  CABIN,
  CAR,
  CAR_X0,
  carTop,
  type CarWash,
  CHUTE,
  COLUMN,
  CONVEYOR,
  CORD,
  DANCER,
  type DancerPose,
  DUCT_Y,
  FLAPS,
  FLOOR,
  FOAM,
  FOAM_COLORS,
  foamTop,
  HALL,
  IN_BUCKET,
  PADDLE,
  PLATE_X,
  restAngle,
  RINSE,
  RINSE_BUTTON,
  SLOT,
  SOAK,
  TANK,
  TOKEN_R,
  TREADLE_X,
  WORLD_W,
} from "./carwash";

const CAR_BLUE = "#4aa8ff";
const CAR_DARK = "#2f7fd6";
const MUD = "#8a6236";
const WATER = "#3fa9f5";
const STEEL = "#b9c6d8";
const TILE = "#dff3ff";
const TILE_LINE = "#c3e3f6";
const ASPHALT = "#9aa1b2";
/** Where the car's sprite has its middle: this far above the floor, at the car's middle. */
const CAR_UP = 110;
/** The nozzles of an arch, every 40 units along its bar. */
const nozzles = (x0: number, x1: number) => Array.from({ length: Math.round((x1 - x0) / 40) + 1 }, (_, i) => x0 + i * 40);

/**
 * Level 22: the car wash (R-17). A muddy little car with a fox at the wheel; one tap on the pay column's button sends a
 * token down a chute onto the car's roof and into the barrier's bucket, the barrier lifts, and the fox drives onto the
 * tow chain, which pulls the car through the tunnel: rubber flaps, a shower turned on by a treadle, whose water fills the
 * soap tank until its float opens the colourful foam, a foam mountain that pushes the paddle for the big roof brush, a
 * lump of foam flung onto the rinse button, the aerial pulling the blower's cord, and the blower's air standing up the
 * air dancer outside, which taps the clean car's roof. The fox honks and flashes its lights.
 */
export function CarWashLevel(props: LevelProps) {
  const wash = useMemo(buildCarWash, []);
  const ids = useId();

  // The backdrop and the hall's roof never change: layers of their own, painted once.
  const backdrop = useMemo(() => [{ content: <Scenery /> }], []);
  const roof = useMemo(() => [{ content: <HallRoof /> }], []);

  return (
    <MachineStage
      back={backdrop}
      front={roof}
      machine={wash}
      level="carwash"
      start={{ x: BUTTON.x, y: BUTTON.y, r: 80, side: "left" }}
      over={(t, at) => (
        <>
          <Streams wash={wash} t={t} at={at} />
          <Roller wash={wash} t={t} at={at} />
          <CarDriving wash={wash} t={t} at={at} ids={ids} />
          <TokenFlying wash={wash} t={t} at={at} />
          <Flaps wash={wash} t={t} at={at} x0={HALL.x0} />
          <Flaps wash={wash} t={t} at={at} x0={HALL.x1} />
          <BirdFlying wash={wash} t={t} at={at} />
          <Brush wash={wash} t={t} at={at} />
          <BlobFlying wash={wash} t={t} at={at} />
          <Air wash={wash} t={t} at={at} />
          <Dancer pose={wash.dancerAt(t)} at={at} />
        </>
      )}
      {...props}
    >
      {(t) => (
        <>
          {t < 0 && <StartGlow id={`${ids}-glow`} />}
          <PayButton pressed={t >= 0 && t < 0.3} />
          <Barrier angle={wash.barrierAngle(t)} token={t >= wash.tCup} />
          <Plate pressed={t >= wash.tPlate && t < wash.tConveyorStop + 0.4} />
          <Treadle pressed={treadlePressed(wash, t)} />
          <Tank level={Math.round(wash.tankLevel(t) * 100) / 100} valve={Math.round(wash.valve(t) * 20) / 20} />
          <Paddle angle={wash.paddleAngle(t)} />
          <RinseButton pressed={wash.buttonIn(t)} blob={t >= wash.tSplat} />
          <Cord angle={Math.round(wash.cordAngle(t) * 1000) / 1000} />
          <Sparkles x={wash.carX(t)} y={FLOOR - 120} age={t - wash.tTap - 0.3} n={10} spread={200} />
        </>
      )}
    </MachineStage>
  );
}

/* ---------- The world ---------- */

/** The sky, the forecourt, the hall's back wall and everything standing still in it: drawn once, it never changes. */
const Scenery = memo(function Scenery() {
  return (
    <g>
      <rect x="-400" y="-200" width={WORLD_W + 800} height={FLOOR + 200} fill="#bfe8ff" />
      {[
        [520, 130],
        [1500, 90],
        [5800, 120],
        [6350, 200],
      ].map(([x, y]) => (
        <g key={x} fill="#fff" opacity="0.9">
          <ellipse cx={x} cy={y} rx="90" ry="34" />
          <ellipse cx={x + 60} cy={y - 18} rx="60" ry="34" />
          <ellipse cx={x - 50} cy={y - 10} rx="50" ry="28" />
        </g>
      ))}
      {/* Hedges along the back outside the hall */}
      {[
        [-100, 1760],
        [5440, WORLD_W + 400],
      ].map(([x0, x1]) => (
        <g key={x0}>
          <rect x={x0} y={FLOOR - 70} width={x1 - x0} height="70" fill="#7ccf63" />
          {Array.from({ length: Math.ceil((x1 - x0) / 70) }, (_, i) => (
            <circle key={i} cx={x0 + 35 + i * 70} cy={FLOOR - 70} r="38" fill="#7ccf63" stroke="#5aae46" strokeWidth="4" />
          ))}
        </g>
      ))}
      {/* The forecourt and the hall's floor */}
      <rect x="-400" y={FLOOR} width={WORLD_W + 800} height={VIEW_H - FLOOR + 200} fill={ASPHALT} />
      <rect x={HALL.x0} y={FLOOR} width={HALL.x1 - HALL.x0} height={VIEW_H - FLOOR + 200} fill="#7f8aa3" />
      <line x1="-400" y1={FLOOR} x2={WORLD_W + 400} y2={FLOOR} stroke={INK} strokeWidth="4" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={i * 180 - 40} y={FLOOR + 48} width="90" height="12" rx="6" fill="#fff" opacity="0.8" />
      ))}
      {Array.from({ length: 4 }, (_, i) => (
        <rect key={i} x={5500 + i * 260} y={FLOOR + 48} width="120" height="12" rx="6" fill="#fff" opacity="0.8" />
      ))}
      <MudPuddle />
      <Hall />
      <HallThings />
      <PayColumn />
      <Chute />
      <BarrierPost />
      <ChainSlot />
      <Arch x0={SOAK.x0} x1={SOAK.x1} y={SOAK.y} colors={[WATER]} />
      <Gutter />
      <Arch x0={FOAM.x0} x1={FOAM.x1} y={FOAM.y} colors={FOAM_COLORS} />
      <FoamPipe />
      <BrushRail />
      <Arch x0={RINSE.x0} x1={RINSE.x1} y={RINSE.y} colors={["#5fe0c8"]} />
      <Blower />
      <Duct />
      <FanBox />
      <Flowers />
    </g>
  );
});

/** The muddy puddle the car stands in at first, and its muddy tracks coming from the left: why it needs a wash. */
function MudPuddle() {
  return (
    <g fill={MUD}>
      <ellipse cx={CAR_X0 - 20} cy={FLOOR + 26} rx="190" ry="13" opacity="0.85" />
      <ellipse cx={CAR_X0 - 150} cy={FLOOR + 22} rx="50" ry="7" opacity="0.85" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={CAR_X0 - 300 - i * 70} y={FLOOR + 16 + (i % 2) * 18} width="34" height="8" rx="4" opacity="0.5" />
      ))}
    </g>
  );
}

/** What stands in the hall besides the machines: a sign with a picture at each station, a mop in its bucket, puddles. */
function HallThings() {
  return (
    <g>
      {/* Puddles on the hall's floor under the showers */}
      {[SOAK, FOAM, RINSE].map(({ x0, x1 }) => (
        <ellipse key={x0} cx={(x0 + x1) / 2} cy={FLOOR + 32} rx={(x1 - x0) / 2 + 40} ry="9" fill="#a9d8f5" opacity="0.7" />
      ))}
      {/* A mop leaning in its bucket by the entrance */}
      <line x1="1900" y1={FLOOR - 60} x2="1958" y2={FLOOR - 300} stroke="#c98b4a" strokeWidth="10" strokeLinecap="round" />
      <line x1="1900" y1={FLOOR - 60} x2="1958" y2={FLOOR - 300} stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.4" />
      <path d="M1862 712 L1938 712 L1930 786 L1870 786 Z" fill="#ffd23f" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M1872 712 Q1900 690 1928 712" fill="none" stroke={INK} strokeWidth="3" />
      <path d="M1880 716 q6 18 12 0 q6 18 12 0 q6 18 12 0" fill="#e6ecf5" stroke={INK} strokeWidth="2.5" />
      {/* A sign at each station: what happens there, in a picture */}
      <StationSign x={1960} y={410} kind="shower" />
      <StationSign x={2660} y={360} kind="foam" />
      <StationSign x={3130} y={420} kind="brush" />
      <StationSign x={4190} y={400} kind="rinse" />
      <StationSign x={4840} y={420} kind="wind" />
    </g>
  );
}

/** A round sign on the hall's wall with a picture of what its station does. */
function StationSign({ x, y, kind }: { x: number; y: number; kind: "shower" | "foam" | "brush" | "rinse" | "wind" }) {
  const drop = (dx: number, dy: number, color: string) => (
    <path key={`${dx},${dy}`} d={`M${dx} ${dy - 10} q-7 11 0 15 q7 -4 0 -15 Z`} fill={color} stroke={INK} strokeWidth="2" />
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="32" fill="#fff" stroke={INK} strokeWidth="4" />
      {kind === "shower" && [drop(-12, -2, WATER), drop(2, 8, WATER), drop(14, -6, WATER)]}
      {kind === "rinse" && [drop(-12, 4, "#36c5e8"), drop(0, -8, "#36c5e8"), drop(12, 4, "#36c5e8")]}
      {kind === "foam" &&
        [
          [-10, 4, 11, 0],
          [9, 6, 10, 2],
          [0, -8, 11, 1],
        ].map(([cx, cy, r, c]) => <circle key={cx} cx={cx} cy={cy} r={r} fill={FOAM_COLORS[c]} stroke={INK} strokeWidth="2" />)}
      {kind === "brush" && (
        <g>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return (
              <line
                key={i}
                x1={7 * Math.cos(a)}
                y1={7 * Math.sin(a)}
                x2={20 * Math.cos(a)}
                y2={20 * Math.sin(a)}
                stroke={i % 2 ? "#ff7bd0" : "#3a86ff"}
                strokeWidth="5"
                strokeLinecap="round"
              />
            );
          })}
          <circle r="7" fill={STEEL} stroke={INK} strokeWidth="2" />
        </g>
      )}
      {kind === "wind" && (
        <path d="M-18 -10 h22 q8 0 8 -7 M-18 0 h28 q8 0 8 7 M-18 10 h16" fill="none" stroke="#7aa7e0" strokeWidth="4.5" strokeLinecap="round" />
      )}
    </g>
  );
}

/** Flowers in the grass beyond the exit, where the clean car ends up. */
function Flowers() {
  return (
    <g>
      {[6200, 6260, 6330, 6400, 6460].map((x, i) => (
        <g key={x}>
          <line x1={x} y1={FLOOR} x2={x} y2={FLOOR - 40 - (i % 2) * 14} stroke="#3e9e3a" strokeWidth="5" />
          <circle cx={x} cy={FLOOR - 44 - (i % 2) * 14} r="12" fill={["#ff7bd0", "#ffd23f", "#ff8c42"][i % 3]} stroke={INK} strokeWidth="3" />
          <circle cx={x} cy={FLOOR - 44 - (i % 2) * 14} r="4" fill="#fff6b8" />
        </g>
      ))}
    </g>
  );
}

/** The tunnel's back wall, tiled, with its doorways' walls at both ends. */
function Hall() {
  const w = HALL.x1 - HALL.x0;
  return (
    <g>
      <rect x={HALL.x0} y={HALL.roof} width={w} height={FLOOR - HALL.roof} fill={TILE} />
      {Array.from({ length: Math.floor((FLOOR - HALL.roof) / 60) }, (_, i) => (
        <line key={`h${i}`} x1={HALL.x0} y1={HALL.roof + 60 * (i + 1)} x2={HALL.x1} y2={HALL.roof + 60 * (i + 1)} stroke={TILE_LINE} strokeWidth="3" />
      ))}
      {Array.from({ length: Math.floor(w / 60) }, (_, i) => (
        <line key={`v${i}`} x1={HALL.x0 + 60 * (i + 1)} y1={HALL.roof} x2={HALL.x0 + 60 * (i + 1)} y2={FLOOR} stroke={TILE_LINE} strokeWidth="3" />
      ))}
      {/* A blue band of tiles along the wall */}
      <rect x={HALL.x0} y={FLOOR - 150} width={w} height="34" fill="#8fd0f5" />
      {/* The walls round the doorways, seen from the side: down to the top of the doors */}
      {[HALL.x0 - 40, HALL.x1].map((x) => (
        <g key={x}>
          <rect x={x} y={HALL.roof - 10} width="40" height={HALL.door - HALL.roof + 10} fill="#ffd166" stroke={INK} strokeWidth="4" />
          <rect x={x - 6} y={HALL.door - 14} width="52" height="18" rx="4" fill="#ffb703" stroke={INK} strokeWidth="4" />
        </g>
      ))}
      <line x1={HALL.x0} y1={FLOOR - 1} x2={HALL.x1} y2={FLOOR - 1} stroke={INK} strokeWidth="4" />
    </g>
  );
}

/** The hall's roof over everything that moves (it hides the brush's rod going up through it), with the car-wash sign on top. */
const HallRoof = memo(function HallRoof() {
  const mid = (HALL.x0 + HALL.x1) / 2;
  return (
    <g>
      <rect x={HALL.x0 - 70} y={HALL.roof - 56} width={HALL.x1 - HALL.x0 + 140} height="58" rx="10" fill="#3a86ff" stroke={INK} strokeWidth="5" />
      {Array.from({ length: Math.floor((HALL.x1 - HALL.x0 + 100) / 120) }, (_, i) => (
        <rect key={i} x={HALL.x0 - 40 + i * 120} y={HALL.roof - 44} width="60" height="34" rx="8" fill="#fff" opacity="0.25" />
      ))}
      {[mid - 1100, mid + 1100].map((x) => (
        <g key={x} transform={`translate(${x} ${HALL.roof - 56})`}>
          <rect x="-8" y="-50" width="16" height="50" fill={STEEL} stroke={INK} strokeWidth="4" />
          <circle cy="-100" r="62" fill="#fff" stroke={INK} strokeWidth="6" />
          {/* A little car in the rain: what the hall is for, said without words */}
          <path
            d="M-38 -84 Q-38 -96 -26 -96 L-18 -96 L-8 -114 L14 -114 L26 -96 L32 -96 Q40 -96 40 -84 L40 -76 L-38 -76 Z"
            fill={CAR_BLUE}
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="-20" cy="-74" r="9" fill={INK} />
          <circle cx="24" cy="-74" r="9" fill={INK} />
          {[-30, -6, 18, 40].map((dx, i) => (
            <path key={dx} d={`M${dx} ${-146 + (i % 2) * 6} q-5 9 0 12 q5 -3 0 -12 Z`} fill={WATER} stroke={INK} strokeWidth="2.5" />
          ))}
        </g>
      ))}
    </g>
  );
});

/** A soft, still glow round the pay column's button: what to tap, until the machine starts. */
const StartGlow = still(function StartGlow({ id }: { id: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#fff6b8" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff6b8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={BUTTON.x} cy={BUTTON.y} r="170" fill={`url(#${id})`} />
    </g>
  );
});

/** The pay column, with a little screen and the slot the token comes out of on top. */
function PayColumn() {
  const { x0, x1, top } = COLUMN;
  return (
    <g>
      <rect x={x0 - 10} y={FLOOR - 16} width={x1 - x0 + 20} height="18" rx="6" fill={STEEL} stroke={INK} strokeWidth="4" />
      <rect x={x0} y={top} width={x1 - x0} height={FLOOR - top - 14} rx="18" fill="#ffb703" stroke={INK} strokeWidth="5" />
      <rect x={x0 + 16} y={top + 34} width={x1 - x0 - 32} height="70" rx="10" fill="#2a3a6e" stroke={INK} strokeWidth="4" />
      {/* The screen shows the token: a round coin with a little car on it */}
      <circle cx={(x0 + x1) / 2} cy={top + 69} r="22" fill="#ffd23f" stroke="#fff" strokeWidth="3" />
      <path d={`M${(x0 + x1) / 2 - 12} ${top + 74} h24 v-6 l-6 -6 h-12 l-6 6 Z`} fill={CAR_BLUE} />
      <rect x={SLOT.x - 26} y={top - 6} width="52" height="12" rx="6" fill={INK} />
      <rect x={x0 + 26} y={FLOOR - 140} width={x1 - x0 - 52} height="40" rx="8" fill="#ff8c42" stroke={INK} strokeWidth="4" />
    </g>
  );
}

/** The big red button on the pay column, pressed in for a moment by the tap. */
const PayButton = still(function PayButton({ pressed }: { pressed: boolean }) {
  return (
    <g transform={`translate(${BUTTON.x} ${BUTTON.y})`}>
      <circle r={BUTTON.r + 10} fill="#fff" stroke={INK} strokeWidth="5" />
      <circle r={BUTTON.r - (pressed ? 6 : 0)} fill={pressed ? "#d83a4f" : "#ff5d73"} stroke={INK} strokeWidth="5" />
      {!pressed && <ellipse cx="-10" cy="-12" rx="11" ry="7" fill="#fff" opacity="0.6" />}
    </g>
  );
});

/** The chute from the column's slot down towards the car. */
function Chute() {
  const off = TOKEN_R + 6;
  const { a, b } = CHUTE;
  return (
    <g>
      <line x1={a.x - 16} y1={a.y + off - 5} x2={b.x} y2={b.y + off} stroke={INK} strokeWidth="16" strokeLinecap="round" />
      <line x1={a.x - 16} y1={a.y + off - 5} x2={b.x} y2={b.y + off} stroke={STEEL} strokeWidth="9" strokeLinecap="round" />
      <line x1={(a.x + b.x) / 2} y1={(a.y + b.y) / 2 + off + 6} x2={(a.x + b.x) / 2} y2={COLUMN.top + 130} stroke={INK} strokeWidth="6" />
      <line x1={COLUMN.x1} y1={COLUMN.top + 130} x2={(a.x + b.x) / 2 + 3} y2={COLUMN.top + 130} stroke={INK} strokeWidth="6" />
    </g>
  );
}

/** The barrier's post and the housing its arm turns in. */
function BarrierPost() {
  return (
    <g>
      <rect x={BARRIER.x - 14} y={BARRIER.y} width="28" height={FLOOR - BARRIER.y} fill="#e0e6f0" stroke={INK} strokeWidth="4" />
      <rect x={BARRIER.x - 30} y={FLOOR - 12} width="60" height="14" rx="5" fill={STEEL} stroke={INK} strokeWidth="4" />
    </g>
  );
}

/** The barrier: its striped arm, its short end with the bucket hanging from it, and the token once it has landed in there. */
const Barrier = still(function Barrier({ angle, token }: { angle: number; token: boolean }) {
  const hang = bucketHang(angle);
  return (
    <g>
      <g transform={`translate(${BARRIER.x} ${BARRIER.y}) rotate(${angle})`}>
        <rect x={-BARRIER.short} y="-9" width={BARRIER.short + BARRIER.long} height="18" rx="9" fill="#fff" stroke={INK} strokeWidth="4" />
        {Array.from({ length: 5 }, (_, i) => (
          <rect key={i} x={30 + i * 62} y="-7" width="30" height="14" fill="#ff5d73" />
        ))}
        <rect x={-BARRIER.short} y="-9" width="40" height="18" rx="8" fill={STEEL} stroke={INK} strokeWidth="4" />
      </g>
      <circle cx={BARRIER.x} cy={BARRIER.y} r="22" fill="#ffb703" stroke={INK} strokeWidth="5" />
      <circle cx={BARRIER.x} cy={BARRIER.y} r="6" fill={INK} />
      {/* The bucket hangs straight down from the short end, whatever the arm's turn */}
      <g transform={`translate(${hang.x} ${hang.y})`}>
        <line x1="0" y1="0" x2="0" y2="10" stroke={INK} strokeWidth="4" />
        <path d="M-24 10 L24 10 L18 52 L-18 52 Z" fill="#5a6a8e" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        {token && <Token x={0} y={IN_BUCKET} spin={0} />}
        <path d="M-22 26 L22 26 L18 52 L-18 52 Z" fill="#8fa1c6" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      </g>
    </g>
  );
});

/** The wash token: a golden coin with a little car on it, turned by `spin` radians. */
function Token({ x, y, spin }: { x: number; y: number; spin: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${deg(spin)})`}>
      <circle r={TOKEN_R} fill="#ffd23f" stroke={INK} strokeWidth="4" />
      <circle r={TOKEN_R - 6} fill="none" stroke="#e09a00" strokeWidth="2.5" />
      <path d="M-10 4 h20 v-5 l-5 -5 h-10 l-5 5 Z" fill="#e09a00" />
    </g>
  );
}

/** The token while it flies: a small layer of its own over everything, until it lands in the bucket. */
function TokenFlying({ wash, t, at }: { wash: CarWash; t: number; at: ScreenAt }) {
  if (t < wash.tPopOut || t >= wash.tCup) return null;
  const { pt, spin } = wash.tokenAt(t);
  return (
    <Sprite at={at} x={pt.x} y={pt.y} pad={TOKEN_R + 4} angle={spin}>
      <Token x={0} y={0} spin={0} />
    </Sprite>
  );
}

/** The tow chain's slot in the floor. */
function ChainSlot() {
  return (
    <g>
      <rect x={CONVEYOR.x0} y={FLOOR - 4} width={CONVEYOR.x1 - CONVEYOR.x0} height="16" rx="8" fill="#3b4260" stroke={INK} strokeWidth="3" />
      {/* Yellow arrows on the floor before the plate: drive on here */}
      {[CONVEYOR.x0 - 190, CONVEYOR.x0 - 70].map((x) => (
        <path key={x} d={`M${x} ${FLOOR + 22} h50 v-12 l30 22 l-30 22 v-12 h-50 Z`} fill="#ffd23f" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      ))}
    </g>
  );
}

/** The start plate in the floor, pressed by the front wheel. */
const Plate = still(function Plate({ pressed }: { pressed: boolean }) {
  return (
    <g transform={`translate(${PLATE_X} ${FLOOR + (pressed ? 3 : 0)})`}>
      <rect x="-34" y="-7" width="68" height="12" rx="4" fill="#ffd23f" stroke={INK} strokeWidth="3.5" />
      {[-20, 0, 20].map((x) => (
        <line key={x} x1={x - 5} y1="-5" x2={x + 5} y2="3" stroke={INK} strokeWidth="3" />
      ))}
    </g>
  );
});

/** Whether a wheel is on the treadle. */
const treadlePressed = (wash: CarWash, t: number) => [1, -1].some((s) => Math.abs(wash.carX(t) + s * CAR.wheelDx - TREADLE_X) < 26);

/** The treadle in the floor that turns on the shower. */
const Treadle = still(function Treadle({ pressed }: { pressed: boolean }) {
  return (
    <g transform={`translate(${TREADLE_X} ${FLOOR})`}>
      <rect x="-30" y={pressed ? -2 : -8} width="60" height="10" rx="5" fill="#3ec300" stroke={INK} strokeWidth="3.5" />
      <line x1="-30" y1="-1" x2="-44" y2={pressed ? -1 : 1} stroke={INK} strokeWidth="3" />
    </g>
  );
});

/** An arch over the way: a post at each end (behind the car) and a bar with nozzles, in the colours of what comes out. */
function Arch({ x0, x1, y, colors }: { x0: number; x1: number; y: number; colors: string[] }) {
  return (
    <g>
      {[x0 - 24, x1 + 24].map((x) => (
        <rect key={x} x={x - 9} y={y - 10} width="18" height={FLOOR - y + 10} rx="6" fill={STEEL} stroke={INK} strokeWidth="4" />
      ))}
      <rect x={x0 - 36} y={y - 26} width={x1 - x0 + 72} height="24" rx="12" fill={STEEL} stroke={INK} strokeWidth="4" />
      {nozzles(x0, x1).map((x, i) => (
        <path
          key={x}
          d={`M${x - 9} ${y - 4} L${x + 9} ${y - 4} L${x + 5} ${y + 10} L${x - 5} ${y + 10} Z`}
          fill={colors[i % colors.length]}
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
}

/** The gutter under the shower: a grate in the floor, and the pipe below it running to the soap tank. */
function Gutter() {
  return (
    <g>
      <rect x={SOAK.x0 - 40} y={FLOOR + 6} width={SOAK.x1 - SOAK.x0 + 80} height="12" rx="4" fill="#5c6788" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={SOAK.x0 - 34 + i * 22} y1={FLOOR + 7} x2={SOAK.x0 - 34 + i * 22} y2={FLOOR + 17} stroke={INK} strokeWidth="2.5" />
      ))}
      <path d={gutterPath()} fill="none" stroke={INK} strokeWidth="24" strokeLinejoin="round" />
      <path d={gutterPath()} fill="none" stroke={STEEL} strokeWidth="16" strokeLinejoin="round" />
    </g>
  );
}
/** The gutter's pipe, from under the shower along under the floor and up into the tank's bottom. */
const GUTTER_PIPE: Pt[] = [
  { x: SOAK.x1, y: FLOOR + 30 },
  { x: (TANK.x0 + TANK.x1) / 2, y: FLOOR + 30 },
  { x: (TANK.x0 + TANK.x1) / 2, y: TANK.bottom },
];
const gutterPath = () => `M${GUTTER_PIPE.map((p) => `${p.x} ${p.y}`).join(" L")}`;

/** The pipe from the foam tap on the tank to the foam arch's bar. */
const FOAM_PIPE: Pt[] = [
  { x: TANK.x1 + 14, y: TANK.top - 8 },
  { x: FOAM.x0 - 24, y: TANK.top - 8 },
  { x: FOAM.x0 - 24, y: FOAM.y - 12 },
];
function FoamPipe() {
  const d = `M${FOAM_PIPE.map((p) => `${p.x} ${p.y}`).join(" L")}`;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth="22" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#ffc2e2" strokeWidth="14" strokeLinejoin="round" />
    </g>
  );
}

/** The glass soap tank on its stand: the water's level, the float with its rod, and the foam tap's lever it tips. */
const Tank = still(function Tank({ level, valve }: { level: number; valve: number }) {
  const { x0, x1, top, bottom } = TANK;
  const inner = { top: top + 30, bottom: bottom - 10 };
  const waterY = inner.bottom - level * (inner.bottom - inner.top);
  const floatY = Math.min(inner.bottom - 16, waterY);
  const rodTop = floatY - 52;
  const mid = (x0 + x1) / 2;
  const pivot = { x: x1 + 14, y: top - 8 };
  return (
    <g>
      {/* Stand */}
      <rect x={x0 + 10} y={bottom} width="14" height={FLOOR - bottom} fill={STEEL} stroke={INK} strokeWidth="3" />
      <rect x={x1 - 24} y={bottom} width="14" height={FLOOR - bottom} fill={STEEL} stroke={INK} strokeWidth="3" />
      <rect x={x0} y={top} width={x1 - x0} height={bottom - top} rx="16" fill="#eef9ff" stroke={INK} strokeWidth="5" />
      {level > 0.005 && <rect x={x0 + 6} y={waterY} width={x1 - x0 - 12} height={inner.bottom - waterY + 4} rx="10" fill="#ffc2e2" />}
      {level > 0.005 && <path d={`M${x0 + 8} ${waterY + 6} q15 -8 30 0 t30 0 t30 0 t14 0`} fill="none" stroke="#fff" strokeWidth="3" opacity="0.8" />}
      {/* The float and its rod */}
      <line x1={mid} y1={floatY} x2={mid} y2={rodTop} stroke={INK} strokeWidth="5" />
      <circle cx={mid} cy={floatY} r="16" fill="#ff5d73" stroke={INK} strokeWidth="4" />
      <path d={`M${mid - 16} ${floatY} A16 16 0 0 0 ${mid + 16} ${floatY} Z`} fill="#fff" stroke={INK} strokeWidth="4" />
      <rect x={x0 + 10} y={top + 8} width="12" height={bottom - top - 40} rx="6" fill="#fff" opacity="0.6" />
      {/* The tap on the tank's top corner; its lever reaches over the float's rod, and the rod tips it up */}
      <g transform={`translate(${pivot.x} ${pivot.y}) rotate(${28 * valve})`}>
        <rect x={-(pivot.x - mid) - 14} y="-6" width={pivot.x - mid + 14} height="12" rx="6" fill="#ff8c42" stroke={INK} strokeWidth="4" />
      </g>
      <circle cx={pivot.x} cy={pivot.y} r="16" fill={valve > 0.5 ? "#3ec300" : "#ff5d73"} stroke={INK} strokeWidth="4" />
    </g>
  );
});

/** The hanging sensor paddle with its switch box under the roof; the foam mountain pushes it. */
const Paddle = still(function Paddle({ angle }: { angle: number }) {
  const len = PADDLE.bottom - PADDLE.top;
  return (
    <g>
      <rect x={PADDLE.x - 28} y={PADDLE.top - 30} width="56" height="34" rx="8" fill="#8e7dff" stroke={INK} strokeWidth="4" />
      <g transform={`translate(${PADDLE.x} ${PADDLE.top}) rotate(${-deg(angle)})`}>
        <line x1="0" y1="0" x2="0" y2={len - 60} stroke={INK} strokeWidth="7" />
        <rect x="-20" y={len - 64} width="40" height="64" rx="10" fill="#ffd23f" stroke={INK} strokeWidth="4" />
        <circle r="8" fill={INK} />
      </g>
    </g>
  );
});

/** The ceiling rail the brush's carriage runs on. */
function BrushRail() {
  return (
    <g>
      <rect x={BRUSH.x0} y={BRUSH.rail - 8} width={BRUSH.x1 - BRUSH.x0} height="16" rx="8" fill={STEEL} stroke={INK} strokeWidth="4" />
      {[BRUSH.x0 + 30, (BRUSH.x0 + BRUSH.x1) / 2, BRUSH.x1 - 30].map((x) => (
        <line key={x} x1={x} y1={HALL.roof} x2={x} y2={BRUSH.rail} stroke={INK} strokeWidth="6" />
      ))}
    </g>
  );
}

/** The rinse arch's button on its left post: a lump of foam lands on it and presses it in. */
const RinseButton = still(function RinseButton({ pressed, blob }: { pressed: number; blob: boolean }) {
  const { x, y, r } = RINSE_BUTTON;
  const down = 8 * pressed;
  return (
    <g>
      <rect x={x} y={y + 6} width={RINSE.x0 - 24 - x} height="12" fill={STEEL} stroke={INK} strokeWidth="3.5" />
      <rect x={x - 16} y={y} width="32" height="26" rx="6" fill="#5fe0c8" stroke={INK} strokeWidth="4" />
      <path d={`M${x - r} ${y + down} A${r} ${r * 0.9} 0 0 1 ${x + r} ${y + down} Z`} fill="#ff5d73" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      {blob && (
        <g transform={`translate(${x} ${y + down - 10})`}>
          <FoamLump squash={0.7} />
        </g>
      )}
    </g>
  );
});

/** A lump of foam in the three colours; `squash` flattens it where it lies. */
function FoamLump({ squash = 1 }: { squash?: number }) {
  const puffs = [
    [-8, 2, 0.75],
    [9, 0, 0.7],
    [0, -9, 0.7],
  ] as const;
  return (
    <g transform={`scale(1 ${squash})`}>
      {puffs.map(([x, y, r]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={BLOB_R * r} fill="#fffafc" stroke={INK} strokeWidth="3" />
      ))}
      {puffs.map(([x, y, r], i) => (
        <circle key={`tint${x},${y}`} cx={x + 2} cy={y + 2} r={BLOB_R * r * 0.62} fill={FOAM_COLORS[i]} opacity="0.5" />
      ))}
      <circle cx="-5" cy="-12" r="3.5" fill="#fff" stroke="#a9bfdc" strokeWidth="1.4" />
    </g>
  );
}

/** The flung lump of foam while it flies over the car. */
function BlobFlying({ wash, t, at }: { wash: CarWash; t: number; at: ScreenAt }) {
  if (t < wash.tFling || t >= wash.tSplat) return null;
  const pt = wash.blobAt(t);
  return (
    <Sprite at={at} x={pt.x} y={pt.y} pad={BLOB_R + 8} angle={4 * (t - wash.tFling)}>
      <FoamLump />
    </Sprite>
  );
}

/** The blower's pull cord with its ring: dragged by the aerial, it swings back when it slips off. */
const Cord = still(function Cord({ angle: a }: { angle: number }) {
  const len = CORD.ring - CORD.ringR - CORD.top;
  const end = { x: CORD.x + (len + CORD.ringR) * Math.sin(a), y: CORD.top + (len + CORD.ringR) * Math.cos(a) };
  return (
    <g>
      <rect x={CORD.x - 22} y={CORD.top - 24} width="44" height="30" rx="8" fill="#ff8c42" stroke={INK} strokeWidth="4" />
      <line x1={CORD.x} y1={CORD.top} x2={CORD.x + len * Math.sin(a)} y2={CORD.top + len * Math.cos(a)} stroke={INK} strokeWidth="4" />
      <circle cx={end.x} cy={end.y} r={CORD.ringR} fill="none" stroke="#ff5d73" strokeWidth="7" />
    </g>
  );
});

/** The blower's hood over the way, with its motor. */
function Blower() {
  const { x0, x1, y } = BLOWER;
  return (
    <g>
      <rect x={(x0 + x1) / 2 - 60} y={DUCT_Y - 10} width="120" height={y - DUCT_Y - 40} rx="14" fill="#8e7dff" stroke={INK} strokeWidth="5" />
      <path d={`M${x0} ${y} L${x0 + 30} ${y - 60} L${x1 - 30} ${y - 60} L${x1} ${y} Z`} fill={STEEL} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={x0 + 26 + i * 32} y={y - 10} width="18" height="8" rx="3" fill={INK} />
      ))}
    </g>
  );
}

/** The duct taking the blower's air along under the roof, out through the wall and down to the air dancer's fan. */
const DUCT: Pt[] = [
  { x: (BLOWER.x0 + BLOWER.x1) / 2, y: DUCT_Y },
  { x: DANCER.x + 120, y: DUCT_Y },
  { x: DANCER.x + 120, y: DANCER.base + 30 },
  { x: DANCER.x + 50, y: DANCER.base + 30 },
];
function Duct() {
  const d = `M${DUCT.map((p) => `${p.x} ${p.y}`).join(" L")}`;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth="34" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#c9d1e8" strokeWidth="24" strokeLinejoin="round" />
    </g>
  );
}

/** The air dancer's fan box in front of the exit. */
function FanBox() {
  const x = DANCER.x;
  return (
    <g>
      <rect x={x - 52} y={DANCER.base} width="104" height={FLOOR - DANCER.base} rx="10" fill="#3ec300" stroke={INK} strokeWidth="5" />
      {[-30, -10, 10, 30].map((dx) => (
        <line key={dx} x1={x + dx} y1={DANCER.base + 16} x2={x + dx} y2={FLOOR - 14} stroke={INK} strokeWidth="4" />
      ))}
    </g>
  );
}

/* ---------- Water, foam, air ---------- */

/** What flows while it flows: the shower, the foam, the rinse, the gutter's water, the tow chain, the duct's air. */
function Streams({ wash, t, at }: { wash: CarWash; t: number; at: ScreenAt }) {
  const fall = (x0: number, x1: number, y: number, colors: string[], width: number, dash: number) =>
    nozzles(x0, x1).map((x, i) => (
      <FlowingDashes
        key={x}
        at={at}
        pts={[
          { x, y: y + 12 },
          { x, y: FLOOR - 4 },
        ]}
        dash={dash}
        gap={dash * 0.8}
        speed={520}
        width={width}
        color={colors[i % colors.length]}
      />
    ));
  return (
    <>
      {t >= wash.tRain0 && t < wash.tRain1 && fall(SOAK.x0, SOAK.x1, SOAK.y, [WATER], 7, 26)}
      {t >= wash.tFoam0 && t < wash.tFoam1 && fall(FOAM.x0, FOAM.x1, FOAM.y, FOAM_COLORS, 18, 34)}
      {t >= wash.tRinse0 && t < wash.tRinse1 && fall(RINSE.x0, RINSE.x1, RINSE.y, ["#36c5e8"], 8, 26)}
      {t >= wash.tRain0 + 0.4 && t < wash.tFull && <FlowingDashes at={at} pts={GUTTER_PIPE} dash={16} gap={18} speed={160} width={7} color={WATER} />}
      {t >= wash.tValve && t < wash.tFoam1 && <FlowingDashes at={at} pts={FOAM_PIPE} dash={14} gap={16} speed={200} width={7} color="#ff7bd0" />}
      {wash.chainRuns(t) && (
        <FlowingDashes
          at={at}
          pts={[
            { x: CONVEYOR.x0 + 8, y: FLOOR + 4 },
            { x: CONVEYOR.x1 - 8, y: FLOOR + 4 },
          ]}
          dash={14}
          gap={14}
          speed={100}
          width={6}
          color="#c9d1e8"
        />
      )}
      {wash.blowing(t) && t >= wash.tBlow + 0.1 && <FlowingDashes at={at} pts={DUCT} dash={22} gap={26} speed={420} width={8} color="#fff" />}
    </>
  );
}

/** The blower's air rushing down onto the car while it blows. */
function Air({ wash, t, at }: { wash: CarWash; t: number; at: ScreenAt }) {
  if (!wash.blowing(t)) return null;
  return (
    <>
      {Array.from({ length: 6 }, (_, i) => {
        const x = BLOWER.x0 + 40 + i * 36;
        return (
          <FlowingDashes
            key={i}
            at={at}
            pts={[
              { x, y: BLOWER.y + 6 },
              { x: x - 70, y: FLOOR - 30 },
            ]}
            dash={30}
            gap={34}
            speed={700}
            width={6}
            color="#9fd8ff"
          />
        );
      })}
    </>
  );
}

/* ---------- The car ---------- */

/** The little bird: a small layer of its own, moved by its feet's point; its wings beat while it flies. */
function BirdFlying({ wash, t, at }: { wash: CarWash; t: number; at: ScreenAt }) {
  const b = wash.birdAt(t);
  return (
    <Sprite at={at} x={b.pt.x} y={b.pt.y - BIRD.h / 2} pad={BIRD.h} angle={b.spin}>
      <g transform={`translate(0 ${BIRD.h / 2})`}>
        <BirdShape facing={b.facing} wings={b.flying ? (Math.floor(t * 12) % 2 ? "up" : "down") : "folded"} ruffled={b.ruffled} />
      </g>
    </Sprite>
  );
}

/** A round little blue tit standing on 0, 0, looking right (or left), its wings folded or beating, a few feathers up once ruffled. */
const BirdShape = still(function BirdShape({ facing, wings, ruffled }: { facing: 1 | -1; wings: "folded" | "up" | "down"; ruffled: boolean }) {
  return (
    <g transform={`scale(${facing} 1)`}>
      <path d="M-3 -4 L-4 0 M5 -4 L6 0" stroke="#e07a1f" strokeWidth="3" strokeLinecap="round" />
      <path d="M-14 -16 L-28 -22 L-24 -10 Z" fill="#3a6fd8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx="0" cy="-15" rx={BIRD.half} ry="12" fill="#5bc0eb" stroke={INK} strokeWidth="3" />
      <ellipse cx="4" cy="-11" rx="10" ry="7" fill="#ffe066" />
      <circle cx="9" cy="-26" r="9" fill="#fff" stroke={INK} strokeWidth="3" />
      <path d="M1 -30 Q9 -38 17 -30 Q9 -33 1 -30 Z" fill="#3a6fd8" stroke={INK} strokeWidth="2" />
      <circle cx="12" cy="-27" r="2.4" fill={INK} />
      <path d="M17 -27 L25 -24 L17 -21 Z" fill="#ff9f1c" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      {ruffled && <path d="M4 -34 L1 -42 M9 -35 L10 -44 M13 -34 L17 -41" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />}
      {wings === "folded" && <path d="M-10 -20 Q2 -22 6 -12 Q-4 -8 -10 -20 Z" fill="#3a6fd8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />}
      {wings === "up" && <path d="M-6 -18 Q-10 -40 6 -44 Q4 -28 4 -16 Z" fill="#3a6fd8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />}
      {wings === "down" && <path d="M-6 -14 Q-12 4 4 6 Q2 -6 4 -14 Z" fill="#3a6fd8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />}
    </g>
  );
});

/** The tow chain's roller pushing the rear wheel: a small layer of its own while it is up. */
function Roller({ wash, t, at }: { wash: CarWash; t: number; at: ScreenAt }) {
  const { x, up } = wash.rollerAt(t);
  if (up <= 0) return null;
  return (
    <Sprite at={at} x={x} y={FLOOR + 14 - 28 * up} pad={18}>
      <circle r="14" fill="#ffd23f" stroke={INK} strokeWidth="4" />
      <circle r="4" fill={INK} />
    </Sprite>
  );
}

/** The car with the fox in it, its wheels and the foam on it: small layers of their own, moved by CSS transforms. */
function CarDriving({ wash, t, at, ids }: { wash: CarWash; t: number; at: ScreenAt; ids: string }) {
  const x = wash.carX(t);
  const bob = wash.carBob(t);
  const turnBy = wash.wheelTurn(t);
  const q = (v: number) => Math.round(v * 20) / 20;
  const { eyes, mouth } = wash.face(t);
  return (
    <>
      <Sprite at={at} x={x} y={FLOOR - CAR_UP + bob} pad={190}>
        <g transform={`translate(0 ${CAR_UP})`}>
          <CarShape
            id={ids}
            mud={q(wash.mud(t))}
            foam={q(wash.foam(t))}
            heap={q(wash.heap(t))}
            wet={q(wash.wet(t))}
            shine={q(wash.shine(t))}
            lights={wash.lights(t)}
            eyes={eyes}
            mouth={mouth}
            aerial={Math.round(deg(wash.aerialBend(t)))}
            glass={q(wash.glass(t))}
            spray={q(wash.spray(t))}
            shake={Math.round(wash.shake(t))}
            foxWet={q(wash.foxWet(t))}
            beard={q(wash.beard(t))}
            fluff={q(wash.fluff(t))}
          />
        </g>
      </Sprite>
      {[-1, 1].map((s) => (
        <Sprite key={s} at={at} x={x + s * CAR.wheelDx} y={FLOOR - CAR.wheelR + bob * 0.3} pad={CAR.wheelR + 4} angle={turnBy}>
          <Wheel />
        </Sprite>
      ))}
    </>
  );
}

/** A wheel round 0, 0, with spokes that show it turning. */
const Wheel = still(function Wheel() {
  return (
    <g>
      <circle r={CAR.wheelR} fill="#3b3550" stroke={INK} strokeWidth="5" />
      <circle r="15" fill="#e6ecf5" stroke={INK} strokeWidth="3" />
      {[0, 72, 144, 216, 288].map((a) => (
        <line key={a} x1="0" y1="0" x2={13 * Math.cos((a * Math.PI) / 180)} y2={13 * Math.sin((a * Math.PI) / 180)} stroke="#7d8aa8" strokeWidth="4" />
      ))}
      <circle r="5" fill={INK} />
    </g>
  );
});

/** Where the mud sits on the car, and the drops of water when it is wet. */
const MUD_SPOTS = [
  [-104, -62, 18, 11],
  [-60, -52, 26, 12],
  [-12, -70, 14, 9],
  [30, -50, 24, 10],
  [80, -66, 20, 12],
  [112, -52, 12, 8],
  [-40, -96, 12, 6],
  [56, -94, 16, 6],
  [-6, -172, 18, 5],
  [-120, -100, 8, 5],
] as const;
const DROPS = [
  [-110, -96],
  [-74, -70],
  [-30, -84],
  [8, -58],
  [44, -80],
  [98, -94],
  [118, -62],
  [-20, -176],
  [20, -176],
  [64, -128],
];

/** The car body, the fox in the front window, the aerial, and its mud, foam, water and shine. */
const CarShape = still(function CarShape({
  id,
  mud,
  foam,
  heap,
  wet,
  shine,
  lights,
  eyes,
  mouth,
  aerial,
  glass,
  spray,
  shake,
  foxWet,
  beard,
  fluff,
}: {
  id: string;
  mud: number;
  foam: number;
  heap: number;
  wet: number;
  shine: number;
  lights: boolean;
  eyes: MascotEyes;
  mouth: MascotMouth;
  aerial: number;
  /** How far up the side window is (0 down, 1 shut). */
  glass: number;
  /** How far the shower's splash has flown in through the open window (0–1). */
  spray: number;
  /** The fox shaking its head (degrees). */
  shake: number;
  /** How wet the fox's fur is (0–1). */
  foxWet: number;
  /** The foam beard (0–1). */
  beard: number;
  /** How puffed up the fox's fur is (0–1). */
  fluff: number;
}) {
  const body = `M${-CAR.half} -70 Q${-CAR.half} ${CAR.body} ${-CAR.half + CAR.corner} ${CAR.body} L${CAR.half - CAR.corner} ${CAR.body} Q${CAR.half} ${CAR.body} ${CAR.half} -70 L${CAR.half} -44 Q${CAR.half} -38 ${CAR.half - 6} -38 L${-CAR.half + 6} -38 Q${-CAR.half} -38 ${-CAR.half} -44 Z`;
  const cabin = `M${CABIN.x0} ${CABIN.foot} L${CABIN.top0} ${CAR.roof} L${CABIN.top1} ${CAR.roof} L${CABIN.x1} ${CABIN.foot} Z`;
  const foamPath = foam > 0 || heap > 0 ? foamOutline(foam, heap) : "";
  return (
    <g>
      <ellipse cx="0" cy="-2" rx={CAR.half + 6} ry="10" fill={INK} opacity="0.18" />
      {/* The aerial, bending back as it drags the cord */}
      <g transform={`rotate(${aerial} ${AERIAL.foot.x} ${AERIAL.foot.y})`}>
        <line x1={AERIAL.foot.x} y1={AERIAL.foot.y} x2={AERIAL.tip.x} y2={AERIAL.tip.y} stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <circle cx={AERIAL.tip.x} cy={AERIAL.tip.y} r="7" fill="#ff5d73" stroke={INK} strokeWidth="3" />
      </g>
      <path d={cabin} fill={CAR_BLUE} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      {/* The back window, and the front window with the fox at the wheel behind it */}
      <path d={`M${CABIN.x0 + 12} -112 L${CABIN.top0 + 6} -168 L-16 -168 L-16 -112 Z`} fill="#d9f2ff" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <clipPath id={`${id}-window`}>
        <path d={`M-6 -112 L-6 -168 L${CABIN.top1 - 4} -168 L${CABIN.x1 - 14} -112 Z`} />
      </clipPath>
      <path d={`M-6 -112 L-6 -168 L${CABIN.top1 - 4} -168 L${CABIN.x1 - 14} -112 Z`} fill="#d9f2ff" />
      <g clipPath={`url(#${id}-window)`}>
        <Driver eyes={eyes} mouth={mouth} shake={shake} fluff={fluff} foxWet={foxWet} beard={beard} />
        {spray > 0 && <Spray k={spray} />}
        {glass > 0 && <WindowGlass up={glass} />}
      </g>
      <path d={`M-6 -112 L-6 -168 L${CABIN.top1 - 4} -168 L${CABIN.x1 - 14} -112 Z`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d={`M${CABIN.top1 + 10} -160 L${CABIN.top1 + 26} -136`} stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
      <path d={body} fill={CAR_BLUE} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      {/* Wheel arches, door, handle, bumpers and lights */}
      {[-1, 1].map((s) => (
        <path key={s} d={`M${s * CAR.wheelDx - 38} -38 A38 38 0 0 1 ${s * CAR.wheelDx + 38} -38 Z`} fill="#26213d" stroke={INK} strokeWidth="4" />
      ))}
      <path d="M-14 -108 L-14 -48 M50 -108 L46 -48" stroke={CAR_DARK} strokeWidth="4" />
      <rect x="22" y="-94" width="18" height="7" rx="3" fill={CAR_DARK} />
      <rect x={CAR.half - 16} y="-58" width="26" height="14" rx="7" fill="#e6ecf5" stroke={INK} strokeWidth="4" />
      <rect x={-CAR.half - 10} y="-58" width="26" height="14" rx="7" fill="#e6ecf5" stroke={INK} strokeWidth="4" />
      {lights && <circle cx={CAR.half - 6} cy="-86" r="26" fill="#fff6b8" opacity="0.8" />}
      <circle cx={CAR.half - 8} cy="-86" r="10" fill={lights ? "#fff38a" : "#fffbe0"} stroke={INK} strokeWidth="3.5" />
      <rect x={-CAR.half - 2} y="-96" width="10" height="18" rx="4" fill="#ff5d73" stroke={INK} strokeWidth="3" />
      {/* Mud, washed off bit by bit */}
      {mud > 0 && (
        <g opacity={mud} fill={MUD}>
          {MUD_SPOTS.map(([x, y, rx, ry]) => (
            <ellipse key={`${x},${y}`} cx={x} cy={y} rx={rx} ry={ry} />
          ))}
          <path d={`M${-CAR.half + 4} -50 Q-40 -66 0 -50 T${CAR.half - 4} -50 L${CAR.half - 4} -40 L${-CAR.half + 4} -40 Z`} />
        </g>
      )}
      {/* Drops of water while it is wet */}
      {wet > 0 && (
        <g opacity={wet} fill="#e8f8ff" stroke={CAR_DARK} strokeWidth="1.5">
          {DROPS.map(([x, y]) => (
            <path key={`${x},${y}`} d={`M${x} ${y - 7} q-5 8 0 11 q5 -3 0 -11 Z`} />
          ))}
        </g>
      )}
      {/* The foam over the car's top and the mountain over the cabin, with the fox's eyes still peeking out */}
      {foamPath && <Foam id={`${id}-foam`} d={foamPath} foam={foam} heap={heap} />}
      {shine > 0 && (
        <g opacity={shine} stroke="#fff" strokeWidth="6" strokeLinecap="round">
          <path d="M-100 -100 L-80 -100" />
          <path d="M70 -100 L100 -100" />
          <path d="M-40 -170 L-20 -170" />
        </g>
      )}
    </g>
  );
});

/** The fox's shirt, seen through the car's front window. */
const SHIRT = "#ffd23f";
const SHIRT_SHADE = "#e9b81f";

/**
 * The fox at the wheel, in the car's units, clipped by the front window: its head turned to look ahead where the car goes,
 * its shoulders in a yellow shirt, and its near paw on the steering wheel – never a head alone floating in the window
 * (user feedback, 21 December 2026).
 */
function Driver({
  eyes,
  mouth,
  shake,
  fluff,
  foxWet,
  beard,
}: {
  eyes: MascotEyes;
  mouth: MascotMouth;
  /** How far the head is turned in its shake after the splash (degrees). */
  shake: number;
  /** How fluffed up its fur is after the blower (0–1). */
  fluff: number;
  /** How wet its fur is (0–1). */
  foxWet: number;
  /** How big its foam beard is (0–1). */
  beard: number;
}) {
  const fur = MASCOT_COLORS.fox;
  return (
    <g>
      {/* The steering wheel, seen from the side as a tilted ring on its column from the dashboard */}
      <path d="M70 -112 L54 -126" stroke="#3b3550" strokeWidth="4" strokeLinecap="round" />
      {/* The body under the head: shoulders and chest in the shirt, down behind the door */}
      <path d="M4 -108 C4 -124 10 -134 24 -135 C38 -134 45 -124 45 -108 Z" fill={SHIRT} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M38 -131 C43 -126 45 -118 45 -108 L39 -108 C39 -117 38 -125 34 -130 Z" fill={SHIRT_SHADE} />
      <path d="M18 -134 Q26 -129 32 -134" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <g transform={`translate(5 -168) scale(0.4) rotate(${shake} 50 62)`}>
        {fluff > 0 && <FluffyFur fluff={fluff} />}
        <MascotHead kind="fox" eyes={eyes} mouth={mouth} turn={0.9}>
          {foxWet > 0 && <WetFur wet={foxWet} />}
          {/* The beard follows the face, slid and squeezed as the head's own turn of 0.9 does */}
          {beard > 0 && (
            <g transform="translate(62.6 0) scale(0.82 1) translate(-50 0)">
              <FoamBeard beard={beard} />
            </g>
          )}
        </MascotHead>
      </g>
      <ellipse cx="52" cy="-129" rx="4.5" ry="11" transform="rotate(-18 52 -129)" fill="none" stroke="#3b3550" strokeWidth="3.5" />
      {/* The near arm in its sleeve from the shoulder to the wheel, the paw dark like a fox's, holding on */}
      <path d="M16 -124 Q30 -112 46 -124" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
      <path d="M16 -124 Q30 -112 46 -124" fill="none" stroke={SHIRT} strokeWidth="6.5" strokeLinecap="round" />
      <circle cx="48" cy="-126" r="4.5" fill={fur.paw} stroke={INK} strokeWidth="2" />
    </g>
  );
}

/** How thick the foam lies at `dx` from the car's middle. */
const foamDepth = (dx: number, foam: number, heap: number) => carTop(dx) - foamTop(dx, foam, heap);

/**
 * The outline of the foam lying on the car: a row of soft round puffs along its top – their tops on the foam's surface,
 * dipping between them – and back along the car's top below.
 */
function foamOutline(foam: number, heap: number) {
  const top: string[] = [];
  const under: string[] = [];
  for (let dx = -CAR.half + 2; dx <= CAR.half - 2; dx += 3) {
    const dip = Math.min(7, 0.35 * foamDepth(dx, foam, heap)) * (1 - Math.abs(Math.sin((Math.PI * (dx + 300)) / 26)));
    top.push(`${dx} ${(foamTop(dx, foam, heap) + dip).toFixed(1)}`);
    under.unshift(`${dx} ${(carTop(dx) + 3).toFixed(1)}`);
  }
  return `M${top.join(" L")} L${under.join(" L")} Z`;
}

/** Where soft patches of colour lie in the foam, along the car, and where little bubbles shine near its top. */
const FOAM_TINTS = [-92, -30, 30, 92];
const FOAM_RINGS = [
  [-112, 4],
  [-74, 6],
  [-40, 3.5],
  [-6, 5],
  [26, 3.5],
  [58, 6],
  [96, 4],
  [118, 3],
] as const;

/**
 * The foam on the car: white and puffy like a bubble bath, with soft clouds of pink, yellow and blue in it (it is the
 * colourful foam) and a few little bubbles shining near its top – never a row of coloured dots, which read as beads, not
 * foam (user feedback, December 2026).
 */
function Foam({ id, d, foam, heap }: { id: string; d: string; foam: number; heap: number }) {
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill="#fffafc" />
      <g clipPath={`url(#${id})`}>
        {FOAM_TINTS.map((dx, i) => {
          const depth = foamDepth(dx, foam, heap);
          return (
            <ellipse key={dx} cx={dx} cy={carTop(dx) - depth * 0.45} rx="40" ry={depth * 0.55 + 6} fill={FOAM_COLORS[i % FOAM_COLORS.length]} opacity="0.5" />
          );
        })}
        {FOAM_RINGS.map(([dx, r]) =>
          foamDepth(dx, foam, heap) > 3 * r ? (
            <g key={dx}>
              <circle cx={dx} cy={foamTop(dx, foam, heap) + r + 4} r={r} fill="#fff" stroke="#a9bfdc" strokeWidth="1.6" />
              <circle cx={dx - r * 0.35} cy={foamTop(dx, foam, heap) + r * 0.6 + 4} r={r * 0.3} fill="#a9bfdc" opacity="0.7" />
            </g>
          ) : null,
        )}
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    </g>
  );
}

/** The side window's glass, wound up from the door to `up` of the window's height, with a shine on it. */
function WindowGlass({ up }: { up: number }) {
  const top = -112 - 56 * up;
  return (
    <g>
      <rect x="-8" y={top} width="90" height={-112 - top + 2} fill="#bfe6ff" opacity="0.45" />
      <line x1="-8" y1={top} x2="82" y2={top} stroke={INK} strokeWidth="3" />
      <path d={`M8 ${-114} L${8 + 30 * up} ${top + 4}`} stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
    </g>
  );
}

/** The shower's water splashing in through the open window onto the fox, `k` of its way. */
function Spray({ k }: { k: number }) {
  return (
    <g fill={WATER} stroke={INK} strokeWidth="1.5">
      {[
        [70, -166, 20, -150],
        [76, -150, 30, -132],
        [66, -140, 10, -128],
        [80, -134, 40, -118],
      ].map(([x0, y0, x1, y1], i) => {
        const x = x0 + (x1 - x0) * k;
        const y = y0 + (y1 - y0) * k;
        return <path key={i} d={`M${x} ${y - 6} q-5 7 0 10 q5 -3 0 -10 Z`} />;
      })}
    </g>
  );
}

/** Drops in the fox's fur while it is wet: on its ears' tips and cheeks, in the head's own units. */
function WetFur({ wet }: { wet: number }) {
  return (
    <g opacity={wet} fill="#dff4ff" stroke={MASCOT_INK} strokeWidth="2">
      {[
        [22, 8],
        [78, 8],
        [12, 70],
        [88, 70],
        [50, 96],
      ].map(([x, y]) => (
        <path key={`${x},${y}`} d={`M${x} ${y - 9} q-7 10 0 14 q7 -4 0 -14 Z`} />
      ))}
    </g>
  );
}

/** A beard of foam round the fox's chin, squeezed in through the window's gap, in the head's own units. */
function FoamBeard({ beard }: { beard: number }) {
  return (
    <g transform={`translate(50 84) scale(${beard}) translate(-50 -84)`}>
      {[
        [30, 80, 13],
        [50, 88, 16],
        [70, 80, 13],
        [40, 94, 11],
        [60, 94, 11],
      ].map(([x, y, r]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={r} fill="#fffafc" stroke={MASCOT_INK} strokeWidth="2.4" />
      ))}
      <circle cx="44" cy="84" r="9" fill={FOAM_COLORS[0]} opacity="0.45" />
      <circle cx="62" cy="90" r="8" fill={FOAM_COLORS[2]} opacity="0.45" />
      <circle cx="38" cy="78" r="4" fill="#fff" stroke="#a9bfdc" strokeWidth="1.4" />
    </g>
  );
}

/** The fox's fur blown up into a big fluffy ball round its head by the blower's warm air, in the head's own units. */
function FluffyFur({ fluff }: { fluff: number }) {
  const c = MASCOT_COLORS.fox;
  const n = 16;
  const r = 36 + 16 * fluff;
  const tuft = 6 + 8 * fluff;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI;
    const b = ((i + 0.5) / n) * 2 * Math.PI;
    return `Q${(50 + (r + tuft) * Math.cos(a)).toFixed(1)} ${(56 + (r + tuft) * Math.sin(a)).toFixed(1)} ${(50 + r * Math.cos(b)).toFixed(1)} ${(56 + r * Math.sin(b)).toFixed(1)}`;
  });
  const start = `M${(50 + r * Math.cos(-Math.PI / n)).toFixed(1)} ${(56 + r * Math.sin(-Math.PI / n)).toFixed(1)}`;
  return <path d={`${start} ${pts.join(" ")} Z`} fill={c.fur} stroke={MASCOT_INK} strokeWidth="3.2" strokeLinejoin="round" />;
}

/* ---------- Flaps, brush, dancer ---------- */

/** The rubber flaps in a doorway: they lie on the car as it pushes through and swing back after it. */
function Flaps({ wash, t, at, x0 }: { wash: CarWash; t: number; at: ScreenAt; x0: number }) {
  const cx = wash.carX(t);
  const angles = Array.from({ length: FLAPS.n }, (_, i) => {
    const xs = x0 + i * FLAPS.step;
    const pushed = Math.abs(cx - xs) < CAR.half + FLAPS.len ? restAngle(xs, HALL.door, FLAPS.len, (x) => FLOOR + carTop(x - cx)) : 0;
    // After the car has gone they swing back and settle.
    return Math.round(deg(pushed + wobble(t - wash.tPassed(xs), -0.3, 7, 1.6)));
  });
  return (
    <Sprite at={at} x={x0} y={HALL.door} pad={FLAPS.len + 20}>
      <FlapStrips angles={angles} />
    </Sprite>
  );
}

const FlapStrips = still(function FlapStrips({ angles }: { angles: number[] }) {
  return (
    <g>
      {angles.map((a, i) => (
        <g key={i} transform={`translate(${i * FLAPS.step} 0) rotate(${-a})`}>
          <rect x="-7" y="0" width="14" height={FLAPS.len} rx="6" fill={i % 2 ? "#3ec300" : "#00b4d8"} stroke={INK} strokeWidth="3" opacity="0.92" />
        </g>
      ))}
      <rect x="-14" y="-8" width={(FLAPS.n - 1) * FLAPS.step + 28} height="14" rx="6" fill={STEEL} stroke={INK} strokeWidth="3.5" />
    </g>
  );
});

/** The roof brush: its carriage on the rail, its rod down to the hub, and the spinning brush. */
function Brush({ wash, t, at }: { wash: CarWash; t: number; at: ScreenAt }) {
  const b = wash.brushAt(t);
  return (
    <>
      <Sprite at={at} x={b.x} y={b.y - ROD / 2} pad={ROD / 2 + 8}>
        <RodShape />
      </Sprite>
      <Sprite at={at} x={b.x} y={CARRIAGE_Y} pad={TUBE + 8}>
        <Carriage />
      </Sprite>
      <Sprite at={at} x={b.x} y={b.y} pad={BRUSH.r + 6} angle={b.spin}>
        <BrushShape />
      </Sprite>
    </>
  );
}
/**
 * The brush hangs on a telescope: a rod going up from its hub slides in a tube going down from the carriage. The rod
 * is as long as the brush parked lies under the roof, so its top hides in the roof there and stays in the tube when
 * the brush is down on the car.
 */
const ROD = 195;
const CARRIAGE_Y = BRUSH.rail + 18;
const TUBE = 400 - CARRIAGE_Y;
const RodShape = still(function RodShape() {
  return (
    <g>
      <rect x="-8" y={-ROD / 2} width="16" height={ROD} fill={STEEL} stroke={INK} strokeWidth="4" />
    </g>
  );
});
const Carriage = still(function Carriage() {
  return (
    <g>
      <rect x="-15" y="0" width="30" height={TUBE} rx="5" fill="#ffb703" stroke={INK} strokeWidth="4" />
      <rect x="-38" y="-24" width="76" height="40" rx="10" fill="#ff8c42" stroke={INK} strokeWidth="4" />
      <circle cx="-22" cy="-24" r="8" fill={INK} />
      <circle cx="22" cy="-24" r="8" fill={INK} />
    </g>
  );
});
/** The brush seen end on: bristles all round in stripes of colour, and the hub. */
const BrushShape = still(function BrushShape() {
  const colors = ["#ff7bd0", "#ffd23f", "#3a86ff", "#3ec300"];
  return (
    <g>
      <circle r={BRUSH.r - 8} fill="#ffe3f3" />
      {Array.from({ length: 36 }, (_, i) => {
        const a = (i * 2 * Math.PI) / 36;
        return (
          <line
            key={i}
            x1={28 * Math.cos(a)}
            y1={28 * Math.sin(a)}
            x2={(BRUSH.r - 2) * Math.cos(a)}
            y2={(BRUSH.r - 2) * Math.sin(a)}
            stroke={colors[Math.floor(i / 3) % colors.length]}
            strokeWidth="11"
            strokeLinecap="round"
          />
        );
      })}
      <circle r="28" fill={STEEL} stroke={INK} strokeWidth="5" />
      <circle r="9" fill={INK} />
    </g>
  );
});

/** The air dancer: a small layer of its own, drawn from its pose. */
function Dancer({ pose, at }: { pose: DancerPose; at: ScreenAt }) {
  return (
    <Sprite at={at} x={DANCER.x} y={DANCER.base - 230} pad={320}>
      <g transform={`translate(${-DANCER.x} ${-(DANCER.base - 230)})`}>
        <DancerShape pose={pose} />
      </g>
    </Sprite>
  );
}

/** The dancer's tube, arms and face, in world units. */
function DancerShape({ pose }: { pose: DancerPose }) {
  const k = pose.full;
  const body = 26 + 22 * k;
  const armW = 12 + 10 * k;
  const line = (pts: Pt[]) => `M${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L")}`;
  const top = pose.joints[pose.joints.length - 1];
  const headR = 18 + 16 * k;
  return (
    <g>
      {pose.arms.map((a, i) => (
        <g key={i}>
          <path d={line([top, a])} stroke={INK} strokeWidth={armW + 7} strokeLinecap="round" fill="none" />
          <path d={line([top, a])} stroke={i ? "#ffb703" : "#ff8c42"} strokeWidth={armW} strokeLinecap="round" fill="none" />
        </g>
      ))}
      <path d={line(pose.joints)} stroke={INK} strokeWidth={body + 8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={line(pose.joints)} stroke="#ff5d73" strokeWidth={body} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {pose.joints.slice(1, -1).map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={body * 0.32} fill="#ffd23f" />
      ))}
      <g transform={`translate(${pose.head.x.toFixed(1)} ${pose.head.y.toFixed(1)})`}>
        <path
          d={`M${-headR * 0.7} ${-headR * 0.7} l8 ${-headR * 0.6} l8 ${headR * 0.4} l8 ${-headR * 0.6} l8 ${headR * 0.5} l8 ${-headR * 0.5} l6 ${headR * 0.6}`}
          fill="#ffd23f"
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle r={headR} fill="#ff5d73" stroke={INK} strokeWidth="4" />
        {k > 0.5 ? (
          <>
            <circle cx={-headR * 0.36} cy={-headR * 0.15} r={headR * 0.22} fill="#fff" stroke={INK} strokeWidth="2.5" />
            <circle cx={headR * 0.36} cy={-headR * 0.15} r={headR * 0.22} fill="#fff" stroke={INK} strokeWidth="2.5" />
            <circle cx={-headR * 0.32} cy={-headR * 0.12} r={headR * 0.1} fill={INK} />
            <circle cx={headR * 0.4} cy={-headR * 0.12} r={headR * 0.1} fill={INK} />
            <path
              d={`M${-headR * 0.45} ${headR * 0.25} Q0 ${headR * 0.75} ${headR * 0.45} ${headR * 0.25} Z`}
              fill="#fff"
              stroke={INK}
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <>
            <path
              d={`M${-headR * 0.5} ${-headR * 0.1} h${headR * 0.3} M${headR * 0.2} ${-headR * 0.1} h${headR * 0.3}`}
              stroke={INK}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d={`M${-headR * 0.3} ${headR * 0.35} Q0 ${headR * 0.5} ${headR * 0.3} ${headR * 0.35}`}
              fill="none"
              stroke={INK}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}
      </g>
    </g>
  );
}
