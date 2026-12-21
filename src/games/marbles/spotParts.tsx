// The parts that fit into a run's six spots (X-08): how any of them is put in, popped up and drawn (`Spot`), the two
// wrappers every world's parts are drawn with (`InSpot`, `SpotLayer`), and the four that came first – bell, trampoline,
// funnel and paddle wheel – which belong to the wooden run. Every other world has parts of its own in its own file.
import { createContext, memo, type ReactNode, useContext } from "react";
import { playBoing, playDing, playSwirl, playTick } from "@/lib/sfx";
import { decay, wobble, wobbleSeconds } from "./level";
import { still } from "./parts";
import { bellIn, CLASSIC_WAYS, funnelIn, type Piece, type Slot, slotBoard, slotMiddle, trampolineIn, wheelIn } from "./track";
import { TrackRail, useLook } from "./trackLook";
import { Piece as Layer, type PieceTurn, stirring, type WorldBox } from "./trackPieces";
import { INK, type SpotArtProps, type SpotPart } from "./trackTheme";

/** How a hit bell swings and a hit funnel shakes: how far, how fast and how quickly it dies away (`wobble`'s arguments). */
const BELL_SWING = [24, 13, 2.2] as const;
const FUNNEL_SHAKE = [0.07, 24, 6] as const;

/** The spot a part is drawn in, and how big it is just now (1 but while it pops up after being put in). */
const SpotRoom = createContext<{ slot: Slot; pop: number }>({ slot: { from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, dir: 1 }, pop: 1 });

/** The slightly darker board a spot sits on, with a dashed edge: here something can be swapped. */
export const SpotBoard = still(function SpotBoard({ slot }: { slot: Slot }) {
  const { board } = useLook();
  const b = slotBoard(slot);
  return <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="28" fill={board.fill} stroke={board.edge} strokeWidth="4" strokeDasharray="14 10" />;
});

/** From a spot's own frame (`localWay`: the way in at 0, 0, the way out to the right and below) onto the wall, mirrored where the things roll left. */
const toWall = ({ from, dir }: Slot) => `translate(${from.x} ${from.y}) scale(${dir} 1)`;

/** What lies still of a spot's part, drawn in the spot's own frame, the same one its `localWay` is laid out in. */
export function InSpot({ children }: { children: ReactNode }) {
  return <g transform={toWall(useContext(SpotRoom).slot)}>{children}</g>;
}

/**
 * What moves of a spot's part: a `Piece` (see there for its props) laid out in the spot's own frame. `rest` says that
 * it lies still just now (`!stirring(age, seconds)`), and it is asked for always, since a layer costs a phone in every
 * frame. Never inside an `InSpot`, which would place it twice.
 */
export function SpotLayer({
  layer,
  box,
  turn,
  fade,
  rest,
  children,
}: {
  layer: "back" | "front";
  box: WorldBox;
  turn?: PieceTurn;
  fade?: number;
  rest: boolean;
  children: ReactNode;
}) {
  const { slot, pop } = useContext(SpotRoom);
  const { from, dir } = slot;
  const wallBox = { ...box, x: dir > 0 ? from.x + box.x : from.x - box.x - box.w, y: from.y + box.y };
  const wallTurn = turn && { ...turn, deg: turn.deg * dir, x: from.x + dir * turn.x, y: from.y + turn.y, dx: turn.dx && turn.dx * dir };
  return (
    // While the part pops up it is drawn with the rest of the spot, which grows as a whole.
    <Layer layer={layer} box={wallBox} turn={wallTurn} fade={fade} rest={rest || pop !== 1}>
      <g transform={toWall(slot)}>{children}</g>
    </Layer>
  );
}

/** How long a part just put in pops up from small (seconds). */
const POP_S = 1.5;
/** How far a spot's parts may reach out of its board (the bell's chain above it, a wheel's rim). */
const SPOT_REACH = 90;

/**
 * The part in one spot, behind the marbles (`back`) or in front of them
 * (`front`). A part that has just been put in (`age` seconds ago) pops up from small: meanwhile the whole spot is a
 * small layer, grown by a transform – grown in the wall's svg, it had the phone paint all of the wall again in every
 * frame of it.
 */
export const Spot = still(function Spot({ piece, age, ...art }: SpotArtProps & { piece: Piece; age: number }) {
  const part = useLook().pieces.find((p) => p.id === piece);
  if (!part) return null;
  const pop = age >= 0 && age < POP_S ? 1 - 0.45 * decay(age * 7) * Math.cos(age * 22) : 1;
  const m = slotMiddle(art.slot);
  const b = slotBoard(art.slot);
  return (
    <SpotRoom.Provider value={{ slot: art.slot, pop }}>
      <Layer
        layer={art.layer}
        rest={pop === 1}
        box={{ x: b.x - SPOT_REACH, y: b.y - SPOT_REACH, w: b.w + 2 * SPOT_REACH, h: b.h + 2 * SPOT_REACH }}
        turn={{ deg: 0, x: m.x, y: m.y, scale: pop }}
      >
        {/* The run keeps as many ages for every spot as any part could need; the part gets its own steps' */}
        <part.Art {...art} ages={art.ages.slice(0, part.steps ?? 1)} />
      </Layer>
    </SpotRoom.Provider>
  );
});

/** A chute with a bell over it, which swings when a marble touches it: a layer of its own while it swings (A-41). */
function BellArt({ slot, layer, ages: [hit] }: SpotArtProps) {
  const { pop } = useContext(SpotRoom);
  const { pivot } = bellIn(slot);
  if (layer === "back") return <TrackRail a={slot.from} b={slot.to} />;
  return (
    <g>
      <line x1={pivot.x} y1={pivot.y - 44} x2={pivot.x} y2={pivot.y} stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <circle cx={pivot.x} cy={pivot.y - 44} r="7" fill="#8a5a2b" stroke={INK} strokeWidth="3" />
      <Layer
        layer="front"
        rest={pop !== 1 || !stirring(hit, wobbleSeconds(BELL_SWING[2]))}
        box={{ x: pivot.x - 40, y: pivot.y - 6, w: 80, h: 86 }}
        turn={{ deg: wobble(hit, ...BELL_SWING), x: pivot.x, y: pivot.y }}
      >
        <Bell x={pivot.x} y={pivot.y} />
      </Layer>
    </g>
  );
}

/** How long a trampoline's mat swings after a landing (seconds). */
const MAT_S = 1;

/** A trampoline, its mat sagging after a landing: the mat is a small layer of its own while it swings. */
function TrampolineArt({ slot, layer, ages: [hit] }: SpotArtProps) {
  const { pop } = useContext(SpotRoom);
  if (layer === "front") return null;
  const { x, y, half } = trampolineIn(slot);
  const dip = stirring(hit, MAT_S) ? 16 * decay(hit * 7) * Math.cos(hit * 24) : 0;
  return (
    <g>
      <TrampolineLegs slot={slot} />
      <Layer layer="back" rest={pop !== 1 || !stirring(hit, MAT_S)} box={{ x: x - half - 14, y: y - 50, w: 2 * half + 28, h: 100 }}>
        <TrampolineMat slot={slot} dip={dip} />
      </Layer>
    </g>
  );
}

/** The funnel with the rail out of it: the whole shakes round the spot's middle as a marble swirls in, one layer behind the rolling things and one in front. */
function FunnelArt({ slot, layer, ages: [hit] }: SpotArtProps) {
  const { pop } = useContext(SpotRoom);
  const m = slotMiddle(slot);
  const f = funnelIn(slot);
  const out = { x: f.cx - slot.dir * 20, y: slot.to.y };
  const x0 = Math.min(f.cx - f.rx, out.x, slot.to.x) - 24;
  const x1 = Math.max(f.cx + f.rx, out.x, slot.to.x) + 24;
  const y0 = f.rimY - f.ry - 24;
  return (
    <Layer
      layer={layer}
      rest={pop !== 1 || !stirring(hit, wobbleSeconds(FUNNEL_SHAKE[2]))}
      box={{ x: x0, y: y0, w: x1 - x0, h: Math.max(f.spoutY + 12, slot.to.y) + 24 - y0 }}
      turn={{ deg: 0, x: m.x, y: m.y, scale: 1 + wobble(hit, ...FUNNEL_SHAKE) }}
    >
      {layer === "back" ? (
        <g>
          <ellipse cx={f.cx} cy={f.rimY} rx={f.rx} ry={f.ry} fill="#1b8fc4" opacity="0.45" />
          <TrackRail a={out} b={slot.to} />
        </g>
      ) : (
        <Funnel slot={slot} />
      )}
    </Layer>
  );
}

/** The paddle wheel, drawn once round its middle (all round, so it may turn whole) and turned as a layer of its own. */
const PaddleWheelArt = memo(function PaddleWheelArt({ slot }: { slot: Slot }) {
  const WHEEL = wheelIn(slot);
  return (
    <g transform={`translate(${WHEEL.cx} ${WHEEL.cy})`}>
      <circle r={WHEEL.r} fill="#bde9ff88" stroke={INK} strokeWidth="4" />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 45})`}>
          <line x1="14" y1="0" x2={WHEEL.r - 4} y2="0" stroke="#3a86ff" strokeWidth="9" strokeLinecap="round" />
          <rect x={WHEEL.r - 30} y="-5" width="26" height="22" rx="4" fill="#00b4d8" stroke={INK} strokeWidth="2.5" />
        </g>
      ))}
      <circle r="18" fill="#ffb703" stroke={INK} strokeWidth="4" />
    </g>
  );
});

/**
 * The wheel turning (`angle`, radians) as a small layer of its own while it turns (`turning`): turning inside the run's
 * big svg, it had a phone paint all of that svg again in every frame while it spun and slowly stopped (perf, 26
 * November 2026). Standing still it lies in the wall at its last angle, and popping up it grows with its whole spot.
 */
function WheelArt({ slot, angle, turning = false }: SpotArtProps) {
  const { pop } = useContext(SpotRoom);
  const WHEEL = wheelIn(slot);
  const r = WHEEL.r + 6;
  return (
    <Layer
      layer="back"
      rest={pop !== 1 || !turning}
      box={{ x: WHEEL.cx - r, y: WHEEL.cy - r, w: 2 * r, h: 2 * r }}
      turn={{ deg: (angle * 180) / Math.PI, x: WHEEL.cx, y: WHEEL.cy }}
    >
      <PaddleWheelArt slot={slot} />
    </Layer>
  );
}

/** A bell hanging from `x`, `y` (its `Layer` swings it). */
function Bell({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-4 0 L4 0 L5 12 C22 16 28 34 30 58 L34 64 L-34 64 L-30 58 C-28 34 -22 16 -5 12 Z"
        fill="#ffc93c"
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M-18 28 C-16 22 -12 19 -8 18" stroke="#fff9" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="0" cy="70" r="7" fill="#c98a00" stroke={INK} strokeWidth="3" />
    </g>
  );
}

/** A little trampoline's four legs (two seen from the side). */
function TrampolineLegs({ slot }: { slot: Slot }) {
  const { x, y, half } = trampolineIn(slot);
  return (
    <g>
      {[-half + 10, half - 10].map((dx) => (
        <line key={dx} x1={x + dx} y1={y} x2={x + dx * 1.15} y2={y + 34} stroke={INK} strokeWidth="6" strokeLinecap="round" />
      ))}
    </g>
  );
}

/** A little trampoline's mat, sagging by `dip` when a marble lands, between its two red springs. */
function TrampolineMat({ slot, dip }: { slot: Slot; dip: number }) {
  const { x, y, half } = trampolineIn(slot);
  return (
    <g>
      <path d={`M${x - half} ${y} Q${x} ${y + 2 * dip} ${x + half} ${y}`} fill="none" stroke="#3a86ff" strokeWidth="9" strokeLinecap="round" />
      {[-half, half].map((dx) => (
        <circle key={dx} cx={x + dx} cy={y} r="8" fill="#ff5d73" stroke={INK} strokeWidth="3" />
      ))}
    </g>
  );
}

function Funnel({ slot }: { slot: Slot }) {
  const { cx, rimY, rx, ry, spoutY, spoutW } = funnelIn(slot);
  const half = spoutW / 2;
  return (
    <g>
      <path
        d={`M${cx - rx} ${rimY} A${rx} ${ry} 0 0 0 ${cx + rx} ${rimY} L${cx + half} ${spoutY - 24} L${cx + half} ${spoutY + 12} L${cx - half} ${spoutY + 12} L${cx - half} ${spoutY - 24} Z`}
        fill="#4cc9f0"
        opacity="0.38"
      />
      <path
        d={`M${cx - rx} ${rimY} L${cx - half} ${spoutY - 24} L${cx - half} ${spoutY + 12} L${cx + half} ${spoutY + 12} L${cx + half} ${spoutY - 24} L${cx + rx} ${rimY}`}
        fill="none"
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <ellipse cx={cx} cy={rimY} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth="4" />
      <path d={`M${cx - rx + 28} ${rimY + 26} L${cx - half - 4} ${spoutY - 30}`} stroke="#fffa" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

/** The four parts that came first. */
export const BELL: SpotPart = { id: "bell", way: CLASSIC_WAYS.bell, Art: BellArt, sound: playDing };
export const TRAMPOLINE: SpotPart = { id: "trampoline", way: CLASSIC_WAYS.trampoline, Art: TrampolineArt, sound: playBoing, cheer: true };
export const FUNNEL: SpotPart = { id: "funnel", way: CLASSIC_WAYS.funnel, Art: FunnelArt, sound: playSwirl, cheer: true };
export const WHEEL: SpotPart = {
  id: "wheel",
  way: CLASSIC_WAYS.wheel,
  Art: (props) => (props.layer === "back" ? <WheelArt {...props} /> : null),
  sound: playTick,
};
