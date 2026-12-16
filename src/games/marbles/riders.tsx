// „Mitfahrer“ (K-05): now and then a little animal rides down the wooden run in a clear ball – a ladybug, a mouse or a
// chick. It sits upright inside while the ball rolls, cheers „Juhuu!“ in the curves, the loop and the funnel, hides its
// eyes on the seesaw, is turned upside down once in a paddle wheel, and in the basket climbs out onto its ball and waves.
import { playWhee } from "@/lib/sfx";
import { INK } from "./trackTheme";

/** Who rides in a clear ball. */
export type Rider = "ladybug" | "mouse" | "chick";

/** The riders in the order they come. */
export const RIDERS: Rider[] = ["ladybug", "mouse", "chick"];

/**
 * The clear ball's radius: bigger than a marble (22), so the animal inside can be made out on a phone; like the other
 * big things it is drawn higher on the rail, its route stays the marble's.
 */
export const RIDER_R = 30;

/** What the animal does just now: sits, cheers with its arms up, hides its eyes behind its paws, or waves. */
export type RiderPose = "sit" | "cheer" | "hide" | "wave";

/** A rider as a rolling thing draws it: who, how it sits, how far it is turned and climbed out. */
export interface RiderLook {
  rider: Rider;
  pose?: RiderPose;
  /** Degrees the animal is turned round the ball's middle (the paddle wheel turns it upside down once). */
  turn?: number;
  /** Where the waving arm is in its swing, in radians. */
  wave?: number;
  /** How far it has climbed out of its ball, 0 (inside) to 1 (standing on top). */
  out?: number;
}

/** How much higher each rider's „Juhuu!“ is. */
const CALL_PITCH: Record<Rider, number> = { ladybug: 1, mouse: 1.15, chick: 1.3 };

/** The rider's „Juhuu!“. */
export const cheerSound = (rider: Rider) => () => playWhee(CALL_PITCH[rider]);

/** Colours of each animal: body, belly or shell spots, arms, and what its face is drawn on. */
const LOOKS: Record<Rider, { body: string; head: string; arm: string; eye: string; light: boolean }> = {
  ladybug: { body: "#e63946", head: "#2b2340", arm: "#5b4a80", eye: "#2b2340", light: true },
  mouse: { body: "#b9b2c4", head: "#c9c2d4", arm: "#b9b2c4", eye: INK, light: false },
  chick: { body: "#ffd23f", head: "#ffd23f", arm: "#ffbf1f", eye: INK, light: false },
};

/** Where the animal's shoulders and eyes are, its feet at 0, 0. */
const SHOULDER = { x: 8, y: -16 };
const EYE = { x: 3.8, y: -29 };
const ARM = 11;

/** An arm's hand for a pose, on the right side (`side` 1) or the left (-1). */
function hand(pose: RiderPose, side: 1 | -1, wave: number) {
  if (pose === "hide") return { x: side * EYE.x, y: EYE.y };
  // Degrees from hanging straight down, outwards.
  const deg = pose === "cheer" ? 148 : pose === "wave" && side === 1 ? 150 + 28 * Math.sin(wave) : 32;
  const a = (deg * Math.PI) / 180;
  return { x: side * (SHOULDER.x + ARM * Math.sin(a)), y: SHOULDER.y + ARM * Math.cos(a) };
}

/** The animal, standing or sitting with its feet at 0, 0, about 42 units tall. */
export function Critter({ rider, pose = "sit", wave = 0 }: { rider: Rider; pose?: RiderPose; wave?: number }) {
  const look = LOOKS[rider];
  const open = pose === "cheer" || pose === "wave";
  const arms = ([1, -1] as const).map((side) => {
    const h = hand(pose, side, wave);
    return (
      <g key={side}>
        <line x1={side * SHOULDER.x} y1={SHOULDER.y} x2={h.x} y2={h.y} stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <line x1={side * SHOULDER.x} y1={SHOULDER.y} x2={h.x} y2={h.y} stroke={look.arm} strokeWidth="4" strokeLinecap="round" />
        <circle cx={h.x} cy={h.y} r="3.4" fill={rider === "mouse" ? "#ffc2d4" : look.arm} stroke={INK} strokeWidth="1.5" />
      </g>
    );
  });
  return (
    <g>
      {/* Behind: the mouse's tail, the ladybug's antennae */}
      {rider === "mouse" && <path d="M8 -4 Q22 -2 20 -14 Q19 -22 26 -24" fill="none" stroke="#ff9ab8" strokeWidth="2.5" strokeLinecap="round" />}
      {rider === "ladybug" && (
        <g stroke={INK} strokeWidth="2" strokeLinecap="round" fill={INK}>
          <path d="M-4 -36 Q-8 -44 -12 -45" fill="none" />
          <path d="M4 -36 Q8 -44 12 -45" fill="none" />
          <circle cx="-12" cy="-45" r="2" />
          <circle cx="12" cy="-45" r="2" />
        </g>
      )}
      {/* Feet */}
      <ellipse cx="-5" cy="-1.5" rx="4.5" ry="2.5" fill={rider === "chick" ? "#ff8c42" : rider === "mouse" ? "#ffc2d4" : INK} stroke={INK} strokeWidth="1.5" />
      <ellipse cx="5" cy="-1.5" rx="4.5" ry="2.5" fill={rider === "chick" ? "#ff8c42" : rider === "mouse" ? "#ffc2d4" : INK} stroke={INK} strokeWidth="1.5" />
      {/* Body: the ladybug's red shell with its line and dots, the mouse's light belly, the chick's fluff */}
      <ellipse cx="0" cy="-11" rx="11.5" ry="11" fill={look.body} stroke={INK} strokeWidth="2" />
      {rider === "ladybug" && (
        <g fill={INK}>
          <line x1="0" y1="-21" x2="0" y2="-1" stroke={INK} strokeWidth="1.8" />
          <circle cx="-5.5" cy="-14" r="2.6" />
          <circle cx="5.5" cy="-14" r="2.6" />
          <circle cx="-5" cy="-6" r="2.2" />
          <circle cx="5" cy="-6" r="2.2" />
        </g>
      )}
      {rider === "mouse" && <ellipse cx="0" cy="-9" rx="6.5" ry="7" fill="#ece6f2" />}
      {rider === "chick" && <path d="M-6 -4 Q0 0 6 -4" fill="none" stroke="#e0a800" strokeWidth="1.5" strokeLinecap="round" />}
      {/* Ears behind the head */}
      {rider === "mouse" &&
        [-1, 1].map((s) => (
          <g key={s}>
            <circle cx={s * 8.5} cy="-36" r="6.5" fill={look.head} stroke={INK} strokeWidth="2" />
            <circle cx={s * 8.5} cy="-36" r="3.6" fill="#ffb3c7" />
          </g>
        ))}
      {/* Head */}
      <circle cx="0" cy="-28" r="10" fill={look.head} stroke={INK} strokeWidth="2" />
      {rider === "chick" && <path d="M-2 -38 Q0 -45 2 -38 Q4 -43 5 -37" fill={look.head} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />}
      {/* Eyes, each with a light (white with a dark middle on the ladybug's black head) */}
      {[-1, 1].map((s) =>
        look.light ? (
          <g key={s}>
            <circle cx={s * EYE.x} cy={EYE.y} r="3.2" fill="#fff" />
            <circle cx={s * EYE.x} cy={EYE.y + 0.4} r="1.8" fill={INK} />
          </g>
        ) : (
          <g key={s}>
            <circle cx={s * EYE.x} cy={EYE.y} r="2.3" fill={look.eye} />
            <circle cx={s * EYE.x - 0.7} cy={EYE.y - 0.8} r="0.8" fill="#fff" />
          </g>
        ),
      )}
      {/* Nose, beak and mouth: open while it cheers or waves */}
      {rider === "mouse" && <circle cx="0" cy="-25.5" r="1.8" fill="#ff7ba3" />}
      {rider === "chick" ? (
        <path d={open ? "M-3 -25 L0 -22 L3 -25 L0 -19 Z" : "M-3 -25 L3 -25 L0 -21 Z"} fill="#ff8c42" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      ) : open ? (
        <ellipse cx="0" cy="-22" rx="2.6" ry="2.2" fill="#a8243a" stroke={look.light ? "#fff" : INK} strokeWidth="1" />
      ) : (
        <path d="M-2.6 -22.5 Q0 -20.5 2.6 -22.5" fill="none" stroke={look.light ? "#fff" : INK} strokeWidth="1.4" strokeLinecap="round" />
      )}
      {arms}
    </g>
  );
}

/** The ball's glass: light at the back, a rim in its colour and a shine; `spin` turns a small mark on the rim as it rolls. */
function Glass({ color, spin, layer }: { color: string; spin: number; layer: "back" | "front" }) {
  const r = RIDER_R;
  if (layer === "back") return <circle r={r} fill="#e8f7ff" fillOpacity="0.55" />;
  const a = spin;
  return (
    <g>
      <circle r={r} fill={color} fillOpacity="0.12" stroke={color} strokeWidth="3" />
      <circle r={r + 1.5} fill="none" stroke={INK} strokeOpacity="0.45" strokeWidth="1.2" />
      <path
        d={`M${-r * 0.72} ${-r * 0.28} A${r * 0.78} ${r * 0.78} 0 0 1 ${-r * 0.22} ${-r * 0.74}`}
        fill="none"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.9"
      />
      <circle cx={r * 0.5} cy={-r * 0.55} r="2.6" fill="#fff" opacity="0.85" />
      <circle cx={(r - 4) * Math.cos(a)} cy={(r - 4) * Math.sin(a)} r="2.4" fill={color} opacity="0.9" />
    </g>
  );
}

/** Where the animal's feet are inside its ball, and on top of it once climbed out. */
const SEAT = RIDER_R - 6;
const ON_TOP = -RIDER_R + 3;

/** A clear ball with its rider, around 0, 0. The animal stays upright while the ball rolls, unless `turn` turns it. */
export function RiderBall({ rider, pose = "sit", turn = 0, wave = 0, out = 0, color, spin }: RiderLook & { color: string; spin: number }) {
  const e = out * out * (3 - 2 * out);
  const y = SEAT + (ON_TOP - SEAT) * e - 16 * Math.sin(Math.PI * out);
  const animal = (
    <g transform={`rotate(${turn}) translate(0 ${y})`}>
      <Critter rider={rider} pose={pose} wave={wave} />
    </g>
  );
  // Inside, the glass lies over the animal; once it has climbed out half way, the animal is in front of its ball.
  const outside = out > 0.4;
  return (
    <g>
      <Glass color={color} spin={spin} layer="back" />
      {!outside && animal}
      <Glass color={color} spin={spin} layer="front" />
      {outside && animal}
    </g>
  );
}
