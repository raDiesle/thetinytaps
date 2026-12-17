// The building site's own five places on the run: a wrecking crane that knocks over a wall of soft blocks, warning lamps and
// a steamroller, a concrete mixer that swallows a thing and pours it out again, four jackhammers to hop down and hard hats
// with birds nesting in them. Each way is built from its place's beginning to its end (`Builder`) and drawn along the same
// numbers; what moves is a `Piece`, a layer of its own only while it moves.

import { memo, type PointerEvent, useId } from "react";
import { playClonk, playCountNote, playDrumNote, playKnock, playPlop, playRumble, playStamp, playTweet, playWhirr } from "@/lib/sfx";
import { decay, wobble, wobbleSeconds } from "./level";
import { arc, line, type Pt, quad } from "./path";
import { PAINT, ramp, Tyre } from "./siteSpots";
import { PLACES, type Place, rowY } from "./track";
import { TrackRail } from "./trackLook";
import { anyStirring, Piece, stirring } from "./trackPieces";
import { Builder, railPath, UNDER } from "./trackStretches";
import { INK, type StretchArtProps, type WorldStation } from "./trackTheme";

/** Draws a line twice, dark and wide, then in its colour: a pipe or beam with an outline. */
function Beam({ d, color, width }: { d: string; color: string; width: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={width + 7} />
      <path d={d} stroke={color} strokeWidth={width} />
    </g>
  );
}

/** Along a straight belt to `to`, firing a cue at each x in `cues`, as fast as the belt runs. */
function belt(b: Builder, to: Pt, speed: number, cues: number[] = []) {
  const before = b.parts.length;
  b.row(to, cues);
  for (const part of b.parts.slice(before)) part.speed = speed;
}

/* ---------- The wrecking crane ---------- */

/** The wrecking crane: where its ball hangs from, how far down, how big it is, and the ground its mast and wall stand on. */
const WRECKER = { x: 440, y: 402, long: 278, r: 46, mast: 338, ground: 812 };
/** Where a thing touches the hanging ball. */
const STRUCK = { x: WRECKER.x + WRECKER.r + 22, y: 681 };
/** The ball swings this far (degrees), this fast (radians a second), and dies away like this. */
const SWING = { deg: 49, speed: 4.4, damp: 1.25 };
/** When the ball reaches the wall of blocks, how long they tumble, how long they lie and how long they take to stand up again. */
const TUMBLE = { at: 0.22, seconds: 0.45, up: 2, back: 0.9 };

/** How far the wrecking ball hangs to the left, `age` seconds after a thing ran into it; still again after about five. */
const swingAt = (age: number) => SWING.deg * Math.sin(SWING.speed * age) * decay(SWING.damp * age) * (1 - ramp(age, 3.6, 1.2));

/** One soft block of the wall. */
const BLOCK = { w: 62, h: 42 };
/** The blocks: their column and row (from the ground), their colour, and where they tumble to – how far over, down and round. */
const BLOCKS = [
  { col: 0, row: 0, fill: "#3f88c5", dx: -10, dy: 0, deg: 0 },
  { col: 1, row: 0, fill: PAINT.red, dx: -8, dy: 0, deg: 0 },
  { col: 0, row: 1, fill: PAINT.yellow, dx: -18, dy: 0, deg: -4 },
  { col: 1, row: 1, fill: "#52b788", dx: -24, dy: 0, deg: 5 },
  { col: 0, row: 2, fill: PAINT.orange, dx: -66, dy: 74, deg: -104 },
  { col: 1, row: 2, fill: "#3f88c5", dx: -38, dy: -2, deg: -12 },
  { col: 0, row: 3, fill: "#52b788", dx: -62, dy: 68, deg: -160 },
  { col: 1, row: 3, fill: PAINT.yellow, dx: 72, dy: 126, deg: 180 },
];
/** The left edge of the wall of blocks. */
const WALL_X = 130;

/** A soft block with two studs on top, round its own middle. */
const Block = memo(function Block({ fill }: { fill: string }) {
  const { w, h } = BLOCK;
  return (
    <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="8" fill={fill} />
      {[-13, 13].map((x) => (
        <circle key={x} cx={x} cy="0" r="7" fill="#fff" fillOpacity="0.35" strokeWidth="2.5" />
      ))}
      <path d={`M${-w / 2 + 9} ${-h / 2 + 7} H${w / 2 - 16}`} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
    </g>
  );
});

/** The crane itself, which stands still: its mast and arm of steel lattice, the cab and the counterweight. */
const WreckerCrane = memo(function WreckerCrane() {
  const { x, y, mast, ground } = WRECKER;
  const top = y - 12;
  const steps = Math.floor((ground - top) / 46);
  const zig = Array.from({ length: steps + 1 }, (_, i) => `${i ? "L" : "M"}${mast + (i % 2 ? 13 : -13)} ${top + i * 46}`).join(" ");
  const arm = Array.from({ length: 8 }, (_, i) => `${i ? "L" : "M"}${mast + 18 + i * 14} ${top + (i % 2 ? -18 : 0)}`).join(" ");
  return (
    <g>
      <rect x="62" y={ground} width="316" height="18" rx="6" fill="#b8b2a7" stroke={INK} strokeWidth="4" />
      <path d={zig} fill="none" stroke={PAINT.amber} strokeWidth="6" strokeLinejoin="round" />
      <Beam d={`M${mast - 16} ${top} V${ground - 6} M${mast + 16} ${top} V${ground - 6}`} color={PAINT.yellow} width={6} />
      <path d={arm} fill="none" stroke={PAINT.amber} strokeWidth="5" strokeLinejoin="round" />
      <Beam d={`M${mast - 110} ${top} H${x + 18} L${x + 4} ${top - 19} H${mast}`} color={PAINT.yellow} width={6} />
      <rect x={mast - 124} y={top - 6} width="46" height="44" rx="6" fill={PAINT.dark} stroke={INK} strokeWidth="4" />
      <path d={`M${mast - 112} ${top + 6} V${top + 26} M${mast - 100} ${top + 6} V${top + 26}`} stroke="#767f99" strokeWidth="5" strokeLinecap="round" />
      <rect x={mast - 26} y={top + 8} width="52" height="50" rx="8" fill={PAINT.orange} stroke={INK} strokeWidth="4" />
      <rect x={mast - 16} y={top + 17} width="32" height="22" rx="4" fill={PAINT.glass} stroke={INK} strokeWidth="3" />
      <path d={`M${mast - 8} ${top + 34} l8 -11`} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
      <circle cx={x} cy={y - 10} r="9" fill={PAINT.steel} stroke={INK} strokeWidth="3.5" />
    </g>
  );
});

/** A thing runs into the crane's hanging ball, and the ball swings into a wall of soft blocks, which tumble and stand up again. */
function WreckerArt({ layer, ages: [hit], onTap }: StretchArtProps) {
  const { x, y, long, r, ground } = WRECKER;
  const knock = (e: PointerEvent) => onTap(0, e);
  if (layer === "back")
    return (
      <g data-tap onPointerDown={knock}>
        <WreckerCrane />
        <TrackRail a={PLACES.swing.from} b={{ x: STRUCK.x + 4, y: STRUCK.y }} />
        <TrackRail a={{ x: 452, y: 765 }} b={PLACES.swing.to} />
      </g>
    );
  const fallen = ramp(hit, TUMBLE.at, TUMBLE.seconds) - ramp(hit, TUMBLE.up, TUMBLE.back);
  const rest = !stirring(hit, 5);
  return (
    <g data-tap onPointerDown={knock}>
      <Piece layer="front" rest={rest} box={{ x: 40, y: ground - 4 * BLOCK.h - 46, w: 300, h: 4 * BLOCK.h + 50 }}>
        {BLOCKS.map((block, i) => {
          const at = {
            x: WALL_X + (block.col + 0.5) * BLOCK.w + block.dx * fallen,
            // In the air they go a little up before they come down.
            y: ground - (block.row + 0.5) * BLOCK.h + block.dy * fallen - (block.dy > 9 ? 46 * Math.sin(Math.PI * fallen) : 0),
          };
          return (
            <g key={i} transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${(block.deg * fallen).toFixed(1)})`}>
              <Block fill={block.fill} />
            </g>
          );
        })}
      </Piece>
      <Piece layer="front" rest={rest} box={{ x: x - r - 8, y: y - 12, w: 2 * r + 16, h: long + r + 20 }} turn={{ deg: swingAt(hit), x, y }}>
        <line x1={x} y1={y} x2={x} y2={y + long - r} stroke={INK} strokeWidth="7" />
        <line x1={x} y1={y} x2={x} y2={y + long - r} stroke={PAINT.steel} strokeWidth="3" strokeDasharray="9 6" />
        <rect x={x - 11} y={y + long - r - 13} width="22" height="18" rx="5" fill={PAINT.steel} stroke={INK} strokeWidth="3.5" />
        <circle cx={x} cy={y + long} r={r} fill={PAINT.dark} stroke={INK} strokeWidth="4" />
        <path d={`M${x - 27} ${y + long - 12} A30 30 0 0 1 ${x - 4} ${y + long - 30}`} fill="none" stroke="#97a1ba" strokeWidth="8" strokeLinecap="round" />
        <path d={`M${x - 43} ${y + long + 14} Q${x} ${y + long + 34} ${x + 43} ${y + long + 14}`} fill="none" stroke={PAINT.yellow} strokeWidth="9" />
      </Piece>
    </g>
  );
}

function wreckerStation(): WorldStation {
  const b = new Builder(PLACES.swing.from, 0);
  b.line(STRUCK, { speed: 240 });
  // It stands still for a moment as the ball takes its push, then drops onto the belt below.
  b.line({ x: STRUCK.x - 5, y: STRUCK.y }, { event: b.cue(), speed: 20 });
  b.curve({ x: STRUCK.x - 32, y: STRUCK.y + 24 }, { x: STRUCK.x - 30, y: 767 });
  b.line(PLACES.swing.to, { speed: 560 });
  return {
    ...b.done(),
    Art: WreckerArt,
    sound: () => {
      playClonk();
      playStamp(TUMBLE.at + 0.05);
    },
  };
}

/* ---------- Warning lamps and the steamroller ---------- */

/** The belt past the warning lamps: where a thing lands on it and where it meets the steamroller. */
const LAMP_ROW = { from: { x: 1085, y: 926 }, to: { x: 417, y: 950 } };
/** The middles of the barriers with their lamps, in the order they are passed, and how high a lamp sits over the belt's way. */
const LAMPS = { x: [1010, 885, 760, 635, 510], up: 66 };
/** A lamp stays lit this long, then fades. */
const LIT = { seconds: 0.9, fade: 0.6 };
/** The steamroller's front drum, and the ground it stands on. */
const DRUM = { x: 350, y: 990, r: 56, ground: 1048 };
/** How long the drum turns and the engine shakes after a thing rolled down the drum. */
const ROLLS = 1.3;

/** A red and white barrier with an unlit warning lamp, its lamp's middle at 0, 0. */
const Barrier = memo(function Barrier() {
  const id = useId();
  return (
    <g strokeLinejoin="round">
      <defs>
        <clipPath id={`${id}board`}>
          <rect x="-43" y="15" width="86" height="21" rx="5" />
        </clipPath>
      </defs>
      <Beam d="M-29 24 V77 M29 24 V77" color={PAINT.steel} width={5} />
      <rect x="-43" y="15" width="86" height="21" rx="5" fill="#fff" />
      <g clipPath={`url(#${id}board)`}>
        {[-50, -18, 14, 46].map((x) => (
          <path key={x} d={`M${x} 36 l14 -21 h16 l-14 21 Z`} fill={PAINT.red} />
        ))}
      </g>
      <rect x="-43" y="15" width="86" height="21" rx="5" fill="none" stroke={INK} strokeWidth="3.5" />
      <rect x="-12" y="7" width="24" height="9" rx="3" fill={PAINT.dark} stroke={INK} strokeWidth="3" />
      <path d="M-13 8 V0 A13 13 0 0 1 13 0 V8 Z" fill="#c9742a" stroke={INK} strokeWidth="3.5" />
      <path d="M-6 1 A7 7 0 0 1 0 -6" fill="none" stroke="#f3b887" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
});

/** A lit lamp with its glow, round the lamp's middle at 0, 0. */
const LampLight = memo(function LampLight() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle r="27" fill="#ffd166" opacity="0.45" />
      <circle r="20" fill="#ffe08a" opacity="0.75" />
      <path d="M-13 8 V0 A13 13 0 0 1 13 0 V8 Z" fill="#ffb300" stroke={INK} strokeWidth="3.5" />
      <path d="M-6 1 A7 7 0 0 1 0 -6" fill="none" stroke="#fff" strokeWidth="4" />
    </g>
  );
});

/** The steamroller all but its front drum: boiler, chimney, the driver's roof and the big back wheel. */
const RollerBodywork = memo(function RollerBodywork() {
  const { x, y } = DRUM;
  return (
    <g strokeLinejoin="round">
      <path d="M84 1014 V944 H150 V926 H296 Q312 926 312 942 V984 Q312 1000 296 1000 H262 L250 1014 Z" fill={PAINT.yellow} stroke={INK} strokeWidth="4" />
      <path d="M166 938 H292" stroke="#ffe08a" strokeWidth="6" strokeLinecap="round" />
      <path d="M190 958 V986 M212 958 V986 M234 958 V986" stroke={PAINT.amber} strokeWidth="6" strokeLinecap="round" />
      {/* The fork that holds the drum, and the chimney */}
      <Beam d={`M290 960 H${x} V${y}`} color={PAINT.amber} width={12} />
      <circle cx={x} cy={y} r="9" fill={PAINT.steel} stroke={INK} strokeWidth="3.5" />
      <path d="M262 926 L265 888 H285 L288 926 Z" fill={PAINT.dark} stroke={INK} strokeWidth="4" />
      <rect x="258" y="878" width="34" height="12" rx="4" fill={PAINT.orange} stroke={INK} strokeWidth="3.5" />
      {/* The roof on its posts, the seat and the wheel to steer */}
      <Beam d="M96 944 V876 M172 926 V876" color={PAINT.steel} width={5} />
      <rect x="74" y="862" width="122" height="15" rx="7" fill={PAINT.orange} stroke={INK} strokeWidth="4" />
      <path d="M100 944 V916 Q100 910 106 910 H110 V932 H126 V944 Z" fill={PAINT.dark} stroke={INK} strokeWidth="3" />
      <path d="M158 926 L142 910" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M132 916 L151 903" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <g transform="translate(134 1006)">
        <Tyre r={40} />
      </g>
    </g>
  );
});

/** Warning lamps that light up one after another as a thing rolls past, and a steamroller whose drum it rolls down on. */
function RollerArt({ layer, ages, onTap }: StretchArtProps) {
  if (layer === "front") return null;
  const { x, y, r, ground } = DRUM;
  const rolled = ages[LAMPS.x.length];
  const lampsRest = !anyStirring(ages.slice(0, LAMPS.x.length), LIT.seconds + LIT.fade);
  const rollerRest = !stirring(rolled, ROLLS + 0.4);
  // The thing pushes it back a little, and it rolls forward again.
  const pushed = -9 * (ramp(rolled, 0, 0.18) - ramp(rolled, 0.5, 0.8));
  const shake = wobble(rolled, 2.5, 34, 3);
  const puff = ramp(rolled, 0.05, 1.1);
  return (
    <g>
      {LAMPS.x.map((lampX, i) => {
        const lampY = rowY(LAMP_ROW, lampX) - LAMPS.up;
        return (
          <g key={lampX} data-tap onPointerDown={(e) => onTap(i, e)}>
            <rect x={lampX - 56} y={lampY - 22} width="112" height="112" fill="transparent" />
            <g transform={`translate(${lampX} ${lampY})`}>
              <Barrier />
            </g>
            <Piece
              layer="back"
              rest={lampsRest}
              box={{ x: lampX - 29, y: lampY - 29, w: 58, h: 58 }}
              fade={ramp(ages[i], 0, 0.06) - ramp(ages[i], LIT.seconds, LIT.fade)}
            >
              <g transform={`translate(${lampX} ${lampY})`}>
                <LampLight />
              </g>
            </Piece>
          </g>
        );
      })}
      {/* The bend onto the belt, and the belt below that begins under the drum's edge */}
      <path d={`M60 ${ground + 3} H396`} stroke={INK} strokeWidth="12" strokeLinecap="round" />
      <path d={`M60 ${ground + 3} H396`} stroke="#b8b2a7" strokeWidth="5" strokeLinecap="round" />
      <g data-tap onPointerDown={(e) => onTap(LAMPS.x.length, e)}>
        <Piece
          layer="back"
          rest={rollerRest}
          box={{ x: x - r - 4, y: y - r - 4, w: 2 * r + 8, h: 2 * r + 8 }}
          turn={{ deg: 180 * ramp(rolled, 0, ROLLS), x, y, dx: pushed }}
        >
          <circle cx={x} cy={y} r={r} fill="#8e97a8" stroke={INK} strokeWidth="4.5" />
          <circle cx={x} cy={y} r={r - 9} fill={PAINT.steel} stroke={INK} strokeWidth="3" />
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={x + (i % 2 ? 0 : 34 * (1 - i))} cy={y + (i % 2 ? 34 * (2 - i) : 0)} r="7.5" fill={PAINT.dark} stroke={INK} strokeWidth="3" />
          ))}
        </Piece>
        <Piece layer="back" rest={rollerRest} box={{ x: 50, y: 838, w: 320, h: 218 }} turn={{ deg: 0, x: 200, y: ground, dx: pushed, dy: -Math.abs(shake) }}>
          {puff > 0 && puff < 1 && (
            <g fill="#fff" stroke={INK} strokeWidth="2.5" opacity={1 - puff * puff}>
              <circle cx={275 - 18 * puff} cy={872 - 8 * puff} r={8 + 8 * puff} />
              <circle cx={258 - 40 * puff} cy={868 - 4 * puff} r={5 + 8 * puff} />
            </g>
          )}
          <RollerBodywork />
        </Piece>
      </g>
    </g>
  );
}

function rollerStation(): WorldStation {
  const b = new Builder(PLACES.left.from, 0);
  b.curve({ x: 1170, y: 905 }, LAMP_ROW.from, { speed: 560 });
  belt(b, LAMP_ROW.to, 680, LAMPS.x);
  // Down along the drum's front to the belt below.
  const down = arc(DRUM.x, DRUM.y, Math.hypot(LAMP_ROW.to.x - DRUM.x, LAMP_ROW.to.y - DRUM.y), -30.8, 25);
  b.go(down, { event: b.cue(), speed: 260 });
  belt(b, PLACES.left.to, 780);
  return {
    ...b.done(),
    Art: RollerArt,
    sound: (cue) => (cue < LAMPS.x.length ? playCountNote(cue) : playRumble()),
  };
}

/* ---------- The concrete mixer ---------- */

/** The way up the loading belt, into the mixer's hopper, round in its drum, and where the chute lets a thing go. */
const MIXER = {
  lift: { x: 744, y: 1306 },
  top: { x: 672, y: 1118 },
  hopper: { x: 604, y: 1172 },
  deep: { x: 396, y: 1216 },
  mouth: { x: 586, y: 1226 },
  chute: { x: 618, y: 1296 },
};
/** The belt in front of the mixer's wheels. */
const POUR_ROW = { from: { x: 560, y: 1335 }, to: PLACES.round.to };
/** The drum's stripes: how far apart, by how many of them they wander on as it turns, and for how long. */
const STRIPES = { gap: 64, turns: 5, seconds: 2.6 };
/** The loading belt's ledges: how far apart, and for how long and how far it runs. */
const LEDGES = { gap: 38, steps: 6, seconds: 1.1 };

/** The drum's outline, before it is tilted: narrow in front, fat in its middle and narrower again at its mouth. */
const DRUM_SHAPE =
  "M214 1200 Q214 1186 226 1180 L322 1140 Q336 1134 352 1134 H430 Q446 1134 458 1141 L566 1192 V1248 L458 1297 Q446 1303 430 1303 H352 Q336 1303 322 1297 L226 1256 Q214 1250 214 1236 Z";
/** How the drum is tilted up to its mouth. */
const DRUM_TILT = "rotate(-7 390 1218)";

/** The mixer lorry, all but its drum: cab, frame, wheels and the hopper's stand. */
const MixerLorry = memo(function MixerLorry() {
  return (
    <g strokeLinejoin="round">
      <Beam d="M548 1300 L604 1190 M578 1300 V1190" color={PAINT.steel} width={7} />
      <rect x="150" y="1296" width="446" height="18" rx="6" fill={PAINT.dark} stroke={INK} strokeWidth="4" />
      <path d="M196 1296 L216 1244 H244 L262 1296 Z" fill={PAINT.steel} stroke={INK} strokeWidth="4" />
      <path d="M58 1330 V1262 Q58 1250 64 1242 L84 1190 Q88 1180 98 1180 H176 Q186 1180 186 1190 V1330 Z" fill={PAINT.orange} stroke={INK} strokeWidth="4" />
      <path d="M78 1242 L96 1196 H134 V1242 Z" fill={PAINT.glass} stroke={INK} strokeWidth="3.5" />
      <rect x="144" y="1196" width="32" height="46" rx="4" fill={PAINT.glass} stroke={INK} strokeWidth="3.5" />
      <path d="M96 1232 l12 -24" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      <path d="M140 1250 V1312 M150 1264 h14" stroke="#c9551a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="69" cy="1280" r="8" fill="#fff3b0" stroke={INK} strokeWidth="3" />
      {[124, 420, 500].map((x) => (
        <g key={x} transform={`translate(${x} 1340)`}>
          <Tyre r={34} />
        </g>
      ))}
    </g>
  );
});

/** A concrete mixer: the belt lifts a thing into its hopper, the drum turns with it inside and the chute pours it out again. */
function MixerArt({ layer, ages: [lifted, swallowed, poured], onTap }: StretchArtProps) {
  const id = useId();
  const { lift, top, hopper, mouth, chute } = MIXER;
  // The lorry shakes on a little after its drum stands still.
  const rest = !anyStirring([lifted, swallowed, poured], Math.max(STRIPES.seconds, wobbleSeconds(1.6)));
  const shake = { deg: 0, x: 390, y: 1300, dy: -Math.abs(wobble(swallowed, 4, 22, 1.6)) };
  if (layer === "back") {
    const loader = railPath([PLACES.round.from, lift, top], UNDER, -1);
    const run = LEDGES.gap * LEDGES.steps * ramp(lifted, 0, LEDGES.seconds);
    return (
      <g>
        <g data-tap onPointerDown={(e) => onTap(0, e)}>
          <Piece layer="back" rest={rest} box={{ x: 620, y: 1096, w: 184, h: 256 }}>
            <path d={loader} fill="none" stroke={INK} strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
            <path d={loader} fill="none" stroke="#3d3d45" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
            {/* Ledges that hold the thing on the steep belt, running up with it */}
            <path
              d={railPath([lift, top], UNDER - 10, -1)}
              fill="none"
              stroke={PAINT.yellow}
              strokeWidth="13"
              strokeDasharray={`6 ${LEDGES.gap - 6}`}
              strokeDashoffset={-(run % LEDGES.gap)}
            />
          </Piece>
        </g>
        <g data-tap onPointerDown={(e) => onTap(2, e)}>
          <MixerLorry />
          {/* The chute, open so the thing is seen sliding down it */}
          <Beam d={`M${mouth.x - 24} ${mouth.y + 12} L${chute.x - 24} ${chute.y + 14} L${chute.x - 44} ${chute.y + 26}`} color={PAINT.steel} width={10} />
        </g>
      </g>
    );
  }
  const phase = (STRIPES.gap * STRIPES.turns * ramp(swallowed, 0, STRIPES.seconds)) % STRIPES.gap;
  return (
    <g data-tap onPointerDown={(e) => onTap(1, e)}>
      <Piece layer="front" rest={rest} box={{ x: 204, y: 1104, w: 380, h: 220 }} turn={shake}>
        <defs>
          <clipPath id={`${id}drum`}>
            <path d={DRUM_SHAPE} />
          </clipPath>
        </defs>
        <g transform={DRUM_TILT}>
          <path d={DRUM_SHAPE} fill="#f3f5f8" />
          <g clipPath={`url(#${id}drum)`}>
            {Array.from({ length: 8 }, (_, i) => {
              const x = 130 + i * STRIPES.gap + phase;
              return <path key={i} d={`M${x} 1310 Q${x + 4} 1210 ${x + 52} 1126 h26 Q${x + 30} 1210 ${x + 26} 1310 Z`} fill={PAINT.red} />;
            })}
            <path d="M214 1262 L330 1282 H450 L566 1236 V1320 H214 Z" fill={INK} opacity="0.14" />
            <path d="M340 1150 H440" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity="0.8" />
          </g>
          <path d={DRUM_SHAPE} fill="none" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <rect x="552" y="1184" width="18" height="72" rx="6" fill={PAINT.yellow} stroke={INK} strokeWidth="4" />
        </g>
      </Piece>
      <path
        d={`M${hopper.x - 46} ${hopper.y - 30} H${hopper.x + 42} L${hopper.x + 20} ${hopper.y + 28} H${hopper.x - 36} Z`}
        fill={PAINT.yellow}
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d={`M${hopper.x - 34} ${hopper.y - 19} H${hopper.x + 26}`} stroke="#ffe08a" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

function mixerStation(): WorldStation {
  const { lift, top, hopper, deep, mouth, chute } = MIXER;
  const b = new Builder(PLACES.round.from, 0);
  b.line(lift, { speed: 420 });
  b.line(top, { event: b.cue(), speed: 360 });
  b.curve({ x: hopper.x + 8, y: top.y - 26 }, hopper, { speed: 400 });
  b.go([...quad(hopper, { x: 520, y: 1196 }, deep, 16), ...quad(deep, { x: 480, y: 1236 }, mouth, 16).slice(1)], { event: b.cue(), speed: 640, inside: true });
  b.line(chute, { event: b.cue(), speed: 360 });
  b.curve({ x: chute.x + 8, y: POUR_ROW.from.y - 6 }, POUR_ROW.from, { speed: 420 });
  belt(b, POUR_ROW.to, 680);
  return {
    ...b.done(),
    Art: MixerArt,
    sound: (cue) => (cue === 0 ? playWhirr() : cue === 1 ? playRumble() : playPlop()),
  };
}

/* ---------- The jackhammers ---------- */

/** The jackhammers: their middles, where a thing lands on each, the concrete they stand in, and how far one drives down. */
const HAMMERS = { at: [130, 272, 414, 556].map((x, i): Pt => ({ x, y: 1482 + i * 29 })), ground: 1726, drive: 18, size: 1.45 };
/** A hammer comes up again after this long, this slowly. */
const HAMMER_BACK = { wait: 0.8, seconds: 0.6 };

/** A jackhammer, the middle of its handle's top at 0, 0; its chisel goes down into the concrete. */
const Jackhammer = memo(function Jackhammer() {
  return (
    <g strokeLinejoin="round">
      <path d="M-7 78 H7 V176 L0 190 L-7 176 Z" fill={PAINT.steel} stroke={INK} strokeWidth="3.5" />
      <path d="M-22 14 H22 L18 62 Q17 70 10 72 H-10 Q-17 70 -18 62 Z" fill={PAINT.yellow} stroke={INK} strokeWidth="4" />
      <path d="M-11 26 L-9 56" stroke="#ffe08a" strokeWidth="5" strokeLinecap="round" />
      <path d="M2 30 H12 M2 42 H11" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <rect x="-13" y="69" width="26" height="13" rx="4" fill={PAINT.dark} stroke={INK} strokeWidth="3.5" />
      <rect x="-42" y="1" width="84" height="15" rx="7" fill={PAINT.dark} stroke={INK} strokeWidth="3.5" />
      <path
        d="M-42 8 a7 7 0 0 1 7 -7 h13 v15 h-13 a7 7 0 0 1 -7 -8 Z M42 8 a7 7 0 0 0 -7 -7 h-13 v15 h13 a7 7 0 0 0 7 -8 Z"
        fill={PAINT.red}
        stroke={INK}
        strokeWidth="3.5"
      />
    </g>
  );
});

/** Four jackhammers, each deeper in the concrete than the one before: a thing hops from one to the next and each rattles down under it. */
function HammersArt({ layer, ages, onTap }: StretchArtProps) {
  if (layer === "front") return null;
  const { at, ground, drive, size } = HAMMERS;
  const rest = !anyStirring(ages, HAMMER_BACK.wait + HAMMER_BACK.seconds + 0.1);
  return (
    <g>
      {at.map((p, i) => {
        const age = ages[i];
        const top = p.y + 23;
        const down = drive * (ramp(age, 0, 0.1) - ramp(age, HAMMER_BACK.wait, HAMMER_BACK.seconds));
        const dust = ramp(age, 0, 0.9);
        return (
          <g key={p.x} data-tap onPointerDown={(e) => onTap(i, e)}>
            <rect x={p.x - 66} y={top - 20} width="132" height={ground - top + 34} fill="transparent" />
            <Piece
              layer="back"
              rest={rest}
              box={{ x: p.x - 65, y: top - 8, w: 130, h: 300 }}
              clip={{ x: p.x - 65, y: top - 8, w: 130, h: ground - top + 8 }}
              turn={{ deg: 0, x: p.x, y: top, dy: down + wobble(age, 5, 55, 4.5) }}
            >
              <g transform={`translate(${p.x} ${top}) scale(${size})`}>
                <Jackhammer />
              </g>
            </Piece>
            {/* The concrete it stands in, cracked round the chisel, and the dust it throws up */}
            <path
              d={`M${p.x - 66} ${ground} H${p.x + 66} L${p.x + 60} ${ground + 16} H${p.x - 60} Z`}
              fill="#b8b2a7"
              stroke={INK}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path
              d={`M${p.x - 3} ${ground + 1} l-9 6 l3 7 M${p.x + 4} ${ground + 1} l11 7`}
              fill="none"
              stroke={INK}
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {[-1, 1].map((side) => (
              <Piece
                key={side}
                layer="back"
                rest={rest}
                box={{ x: p.x + side * 22 - 18, y: ground - 24, w: 36, h: 28 }}
                turn={{ deg: 0, x: p.x + side * 22, y: ground - 4, dx: side * 22 * dust, dy: -8 * dust, scale: 0.7 + 0.9 * dust }}
                fade={dust > 0 && dust < 1 ? 0.95 * (1 - dust * dust) : 0}
              >
                <path
                  d={`M${p.x + side * 22 - 15} ${ground - 4} a8 8 0 0 1 5 -12 a10 10 0 0 1 19 0 a8 8 0 0 1 5 12 Z`}
                  fill="#fffaf0"
                  stroke={INK}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </Piece>
            ))}
          </g>
        );
      })}
      <TrackRail a={{ x: 648, y: 1589 }} b={PLACES.hops.to} />
    </g>
  );
}

function hammerStation(): WorldStation {
  const { at } = HAMMERS;
  const b = new Builder(PLACES.hops.from, 0);
  b.curve({ x: at[0].x - 14, y: 1408 }, at[0], { speed: 400 });
  at.forEach((p, i) => {
    const next = at[i + 1] ?? { x: 664, y: 1590 };
    b.curve({ x: (p.x + next.x) / 2, y: p.y - (i < at.length - 1 ? 86 : 40) }, next, { event: b.cue(), speed: 560 });
  });
  b.line(PLACES.hops.to, { speed: 640 });
  return { ...b.done(), Art: HammersArt, sound: (cue) => (cue % 2 ? playKnock(520 + 60 * cue) : playDrumNote(cue)) };
}

/* ---------- Hard hats with birds in them ---------- */

/** The hard hats hung up by their straps: their middles in the order they are passed, the bar they hang from and their brims. */
const HATS = { x: [950, 862, 774, 686], bar: 1702, brim: 1772 };
/** The hats' colours and their birds'. */
const HAT_COLORS = [
  { hat: PAINT.yellow, light: "#ffe08a", bird: "#3f88c5" },
  { hat: PAINT.red, light: "#f28b93", bird: "#ffb703" },
  { hat: "#3f88c5", light: "#8ec1ea", bird: "#f4722b" },
  { hat: "#f3f5f8", light: "#fff", bird: "#52b788" },
];
/** A brushed hat swings like this, and its bird looks out for a moment, this far up. */
const HAT_SWING = [10, 8, 1.7] as const;
const PEEP = { up: 31, rise: 0.16, stay: 1.5, sink: 0.5 };

/** A little round bird, the top of its head at 0, 0; `open` while it chirps. */
function Bird({ color, open }: { color: string; open: boolean }) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M-3 2 l-4 -9 M1 1 l3 -10" stroke={INK} strokeWidth="3" />
      <path d="M-19 44 V19 A19 19 0 0 1 19 19 V44 Z" fill={color} stroke={INK} strokeWidth="3.5" />
      <path d="M-11 44 V34 Q0 24 11 34 V44 Z" fill="#fff" opacity="0.75" />
      <circle cx="-8" cy="14" r="5" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="8" cy="14" r="5" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="-8" cy="14.5" r="2.4" fill={INK} />
      <circle cx="8" cy="14.5" r="2.4" fill={INK} />
      <path d={open ? "M-6 22 L0 18 L6 22 L0 33 Z" : "M-6 21 L0 18 L6 21 L0 27 Z"} fill="#ff9f1c" stroke={INK} strokeWidth="2.5" />
      {open && <path d="M-5 23 H5" stroke={INK} strokeWidth="2.5" />}
    </g>
  );
}

/** A row of hard hats hung up by their straps, each with a bird nesting in it that looks out as a thing brushes past below. */
function HatsArt({ layer, ages, onTap }: StretchArtProps) {
  if (layer === "front") return null;
  const { bar, brim } = HATS;
  const rest = !anyStirring(ages, PEEP.stay + PEEP.sink + 1);
  return (
    <g>
      <Beam d={`M642 ${bar} H996`} color={PAINT.steel} width={9} />
      {[660, 818, 978].map((x) => (
        <rect key={x} x={x - 7} y={bar - 16} width="14" height="26" rx="4" fill={PAINT.orange} stroke={INK} strokeWidth="3.5" />
      ))}
      {HATS.x.map((x, i) => {
        const { hat, light, bird } = HAT_COLORS[i];
        const out = ramp(ages[i], 0.03, PEEP.rise) - ramp(ages[i], PEEP.stay, PEEP.sink);
        return (
          <Piece key={x} layer="back" rest={rest} box={{ x: x - 46, y: bar - 4, w: 92, h: 128 }} turn={{ deg: wobble(ages[i], ...HAT_SWING), x, y: bar }}>
            <g data-tap onPointerDown={(e) => onTap(i, e)}>
              <rect x={x - 43} y={bar} width="86" height="122" fill="transparent" />
              <path d={`M${x} ${bar} L${x - 32} ${brim} M${x} ${bar} L${x + 32} ${brim}`} stroke={INK} strokeWidth="4" strokeLinecap="round" />
              <g transform={`translate(${x} ${brim - 8 - PEEP.up * out})`}>
                <Bird color={bird} open={out > 0.6} />
              </g>
              <path
                d={`M${x - 32} ${brim} V${brim + 8} A32 37 0 0 0 ${x + 32} ${brim + 8} V${brim} Z`}
                fill={hat}
                stroke={INK}
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <path
                d={`M${x - 8} ${brim + 6} Q${x - 8} ${brim + 34} ${x - 5} ${brim + 43} M${x + 8} ${brim + 6} Q${x + 8} ${brim + 34} ${x + 5} ${brim + 43}`}
                fill="none"
                stroke={INK}
                strokeWidth="2.5"
                opacity="0.55"
              />
              <path
                d={`M${x - 22} ${brim + 14} Q${x - 20} ${brim + 26} ${x - 14} ${brim + 32}`}
                fill="none"
                stroke={light}
                strokeWidth="5"
                strokeLinecap="round"
              />
              <rect x={x - 41} y={brim - 5} width="82" height="12" rx="6" fill={hat} stroke={INK} strokeWidth="3.5" />
              <circle cx={x} cy={bar} r="6" fill={PAINT.dark} stroke={INK} strokeWidth="3" />
            </g>
          </Piece>
        );
      })}
      <TrackRail a={PLACES.hang.from} b={PLACES.hang.to} />
    </g>
  );
}

function hatStation(): WorldStation {
  const { from, to } = PLACES.hang;
  const b = new Builder(from, 0);
  const at = (x: number): Pt => ({ x, y: rowY({ from, to }, x) });
  b.line(at(HATS.x[0] + 24), { speed: 560 });
  // Slowly past the hats, so their birds come out one by one.
  HATS.x.forEach((x, i) => b.go(line(b.at, at((HATS.x[i + 1] ?? x - 60) + 24)), { event: b.cue(), speed: 270 }));
  b.line(to, { speed: 560 });
  return { ...b.done(), Art: HatsArt, sound: playTweet };
}

/** What stands at the building site's five places. */
export const SITE_STATIONS: Record<Place, WorldStation> = {
  swing: wreckerStation(),
  left: rollerStation(),
  round: mixerStation(),
  hops: hammerStation(),
  hang: hatStation(),
};
