// The Weltraumbahn's own parts for the six spots (K-18, 16 December 2026: each run has elements of its own): a UFO that
// floats the ball down in its beam, a rocket taxi, three gravity rings, two one-eyed aliens that bounce it on, a space
// station with a ring of glass and a sleepy moon that gulps it and pops it out again. Beside them the colours and the glowing curved
// rail that the space world's drawings share.

import { memo, type ReactNode } from "react";
import { playAlien, playBeam, playBlub, playBoing, playDing, playGulp, playPing, playPlink, playPop, playRobot, playWhoosh } from "@/lib/sfx";
import { wobble, wobbleSeconds } from "./level";
import { arc, BALL_R, line, type Pt, quad } from "./path";
import { InSpot, SpotLayer } from "./spotParts";
import { localWay, slotSize, spotHit } from "./track";
import { TrackRail } from "./trackLook";
import { anyStirring, stirring } from "./trackPieces";
import { sample, UNDER } from "./trackStretches";
import { INK, type SpotArtProps, type SpotPart } from "./trackTheme";

/** The space world's colours: the stars' gold, the moon and its craters, and the glow of its rails. */
export const GOLD = "#ffd23f";
export const MOON = "#c9ccd6";
export const CRATER = "#a9adba";
export const GLOW = "#8e7dff";
export const PALE = "#e3dcff";
export const PINK = "#ff7bd0";
export const CYAN = "#4cc9f0";
const ALIEN = "#8be04e";

/** A star with five points, `outer` and `inner` wide, as SVG points around 0, 0. */
export const starPoints = (outer: number, inner: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 ? inner : outer;
    return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

/** A short hump, 0 at `age` 0 and after `seconds`, 1 in the middle: a thing that gives way once and comes back. */
export const bump = (age: number, seconds: number) => (age <= 0 || age >= seconds ? 0 : Math.sin((Math.PI * age) / seconds));

/** From 0 to 1 and slower towards both ends. */
export const ease = (k: number) => {
  const c = Math.min(1, Math.max(0, k));
  return c * c * (3 - 2 * c);
};

/** True between two steps of a part: the ball set off the one `age` ago and not yet the next (`next` ago, longer, for the ball before it). */
const between = (age: number, next: number) => age < next;

/** A puff of moon dust round `at`, flying apart `age` seconds after a hit; mounted only for `DUST_S`. */
export const DUST_S = 0.7;
export function Dust({ at, age, spread = 34 }: { at: Pt; age: number; spread?: number }) {
  const k = age / DUST_S;
  return (
    <g fill="#f3f0ff" opacity={0.9 * (1 - k)}>
      {[-1, -0.45, 0.45, 1].map((side) => (
        <circle key={side} cx={at.x + side * spread * (0.35 + 0.65 * Math.sqrt(k))} cy={at.y - 16 * (1.4 - Math.abs(side)) * Math.sqrt(k)} r={7 + 7 * k} />
      ))}
    </g>
  );
}

/** How fast the parts send a thing on: rows are nearly level, so what leaves slowly would creep along them. */
const OFF = 620;

/* ---------- UFO ---------- */

/** The UFO hovers over the spot's middle, `y` its hull's middle; its beam lets the ball down onto the pad. */
const UFO = { y: -29, rx: 72, ry: 15, off: 8, beamTop: 24, beamFoot: 60, sway: 9, speed: 140, light: "#7fe7ff" };
const ufoX = (w: number) => w / 2 - UFO.off;
/** How the UFO dips as the ball's weight hangs on its beam (`wobble`'s arguments). */
const UFO_BOB = [7, 9, 1.8] as const;

const ufoWay = localWay((w, h) => {
  const cx = ufoX(w);
  const caught = { x: cx, y: 22 };
  const down = sample(20, (k) => ({ x: cx + UFO.sway * Math.sin(2 * Math.PI * k), y: caught.y + (h - caught.y) * k }));
  return [
    { pts: line({ x: 0, y: 0 }, { x: 34, y: 1 }) },
    { pts: quad({ x: 34, y: 1 }, { x: 70, y: 8 }, caught), event: spotHit(0), speed: 320 },
    { pts: down, speed: UFO.speed },
    { pts: line({ x: cx, y: h }, { x: w, y: h }), event: spotHit(1), speed: OFF },
  ];
});

/** The UFO round its hull's middle, the pilot awake and cheerful (`awake`) or dozing, `lamp` of its five lamps lit brightest (-1: all alike). */
const Ufo = memo(function Ufo({ awake, lamp }: { awake: boolean; lamp: number }) {
  return (
    <g>
      <path d="M-38 -4 C-38 -50 38 -50 38 -4 Z" fill="#9bdcff" fillOpacity="0.55" stroke={PALE} strokeWidth="4" />
      {/* The pilot: a little green alien */}
      <g>
        <path d="M-17 -2 C-19 -20 -15 -34 0 -34 C15 -34 19 -20 17 -2 Z" fill={ALIEN} stroke={INK} strokeWidth="3" />
        {awake ? (
          <g>
            <ellipse cx="-7" cy="-20" rx="5" ry="7" fill={INK} />
            <ellipse cx="7" cy="-20" rx="5" ry="7" fill={INK} />
            <circle cx="-5.5" cy="-23" r="2" fill="#fff" />
            <circle cx="8.5" cy="-23" r="2" fill="#fff" />
          </g>
        ) : (
          <path d="M-12 -20 Q-7 -15 -2 -20 M2 -20 Q7 -15 12 -20" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        )}
      </g>
      <path d="M-26 -18 C-24 -30 -18 -36 -10 -38" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
      <ellipse cy="14" rx="26" ry="8" fill={GOLD} stroke={INK} strokeWidth="3" />
      <ellipse rx={UFO.rx} ry={UFO.ry} cy="3" fill="#b23a98" stroke={INK} strokeWidth="3" />
      <ellipse rx={UFO.rx} ry={UFO.ry - 3} cy="-1" fill={PINK} />
      <path d="M-58 -5 Q0 -20 58 -5" fill="none" stroke="#ffd6f0" strokeWidth="4" strokeLinecap="round" />
      {[-54, -28, 0, 28, 54].map((x, i) => (
        <circle key={x} cx={x} cy={7 - (x * x) / 420} r={i === lamp ? 7 : 5} fill={i === lamp ? "#fff" : GOLD} stroke={INK} strokeWidth="2" />
      ))}
    </g>
  );
});

/** The UFO with its beam: bright while it holds the ball, rings of light running down it, and the pad below. */
function UfoArt({ slot, layer, ages: [caught, landed] }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const cx = ufoX(w);
  const top = UFO.y + 16;
  const foot = h + UNDER;
  const holds = between(caught, landed);
  const bright = holds ? Math.min(1, caught / 0.15) : Math.max(0, 1 - landed / 0.5);
  // The rings run down its beam as long as it holds the ball, also after its own bob is over.
  const rest = !holds && !anyStirring([caught, landed], wobbleSeconds(UFO_BOB[2]));
  const box = { x: cx - UFO.beamFoot - 8, y: top - 4, w: 2 * UFO.beamFoot + 16, h: foot - top + 14 };
  const cone = `M${cx - UFO.beamTop} ${top} L${cx + UFO.beamTop} ${top} L${cx + UFO.beamFoot} ${foot} A${UFO.beamFoot} 9 0 0 1 ${cx - UFO.beamFoot} ${foot} Z`;
  if (layer === "back") {
    return (
      <>
        <InSpot>
          <TrackRail a={{ x: 0, y: 0 }} b={{ x: 34, y: 0 }} />
          <TrackRail a={{ x: cx - 40, y: h }} b={{ x: w, y: h }} />
          <ellipse cx={cx} cy={foot} rx={UFO.beamFoot} ry="9" fill={PINK} stroke={INK} strokeWidth="3" />
          <path d={cone} fill={UFO.light} opacity="0.22" />
        </InSpot>
        <SpotLayer layer="back" box={box} fade={bright} rest={rest}>
          <path d={cone} fill={UFO.light} opacity="0.6" />
          {[0, 1, 2].map((i) => {
            const k = (i / 3 + (holds ? caught : 0) * 0.7) % 1;
            const r = UFO.beamTop + (UFO.beamFoot - UFO.beamTop) * k;
            return <ellipse key={i} cx={cx} cy={top + (foot - top) * k} rx={r} ry={r * 0.16} fill="none" stroke="#fff" strokeWidth="4" opacity="0.85" />;
          })}
        </SpotLayer>
      </>
    );
  }
  return (
    <SpotLayer
      layer="front"
      box={{ x: cx - UFO.rx - 8, y: UFO.y - 50, w: 2 * UFO.rx + 16, h: 84 }}
      turn={{ deg: wobble(caught, 4, 7, 1.8), x: cx, y: UFO.y, dy: wobble(caught, ...UFO_BOB) - wobble(landed, 5, 9, 1.8) }}
      rest={rest}
    >
      <g transform={`translate(${cx} ${UFO.y})`}>
        <Ufo awake={holds || stirring(landed, 1.2)} lamp={holds ? Math.floor(caught * 9) % 5 : -1} />
      </g>
    </SpotLayer>
  );
}

/* ---------- Rocket taxi ---------- */

/** Where the rocket waits for the ball and where it sets it down (the ball's middle, from the spot's way in and way out), and how it flies. */
const TAXI = { in: 58, out: 68, hop: -34, speed: 265, stay: 0.35, back: 1 };
/** The seconds after the landing until the empty rocket stands at its start again. */
const TAXI_HOME_S = TAXI.stay + TAXI.back;

const taxiAt = (w: number, h: number) => ({ from: { x: TAXI.in, y: 0 }, to: { x: w - TAXI.out, y: h } });

const rocketWay = localWay((w, h) => {
  const { from, to } = taxiAt(w, h);
  return [
    { pts: line({ x: 0, y: 0 }, from) },
    { pts: quad(from, { x: w * 0.56, y: 2 * TAXI.hop }, to, 24), event: spotHit(0), speed: TAXI.speed, carry: "rocket" },
    { pts: line(to, { x: w, y: h }), event: spotHit(1), speed: OFF },
  ];
});

/** The rocket round its window, behind the ball that sits in it; `fire` while it flies. */
const RocketBack = memo(function RocketBack({ fire }: { fire: boolean }) {
  return (
    <g>
      {fire && (
        <g>
          <path d="M-17 34 C-26 58 -8 64 0 86 C8 64 26 58 17 34 Z" fill="#ff8c42" />
          <path d="M-9 34 C-14 50 -4 54 0 68 C4 54 14 50 9 34 Z" fill="#fff3b0" />
        </g>
      )}
      <path d="M-28 10 C-50 18 -50 34 -46 46 L-20 34 Z" fill="#ff5d73" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M28 10 C50 18 50 34 46 46 L20 34 Z" fill="#ff5d73" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M-16 34 L16 34 L20 44 L-20 44 Z" fill="#6c5ce7" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M0 -70 C30 -48 42 -8 24 36 L-24 36 C-42 -8 -30 -48 0 -70 Z" fill="#fff" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M0 -70 C14 -60 24 -46 29 -31 L-29 -31 C-24 -46 -14 -60 0 -70 Z" fill="#ff5d73" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M-17 -38 C-13 -48 -8 -54 -3 -58" fill="none" stroke="#ffc2cb" strokeWidth="4" strokeLinecap="round" />
      <circle r="26" fill="#3a2a8c" />
    </g>
  );
});

/** The rim and the glass of the rocket's window, in front of the ball that sits in it. */
const RocketFront = memo(function RocketFront() {
  return (
    <g>
      <circle r="27" fill="none" stroke={INK} strokeWidth="9" />
      <circle r="27" fill="none" stroke={GOLD} strokeWidth="5" />
      <path d="M-17 -8 A19 19 0 0 1 -6 -18" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.9" />
    </g>
  );
});

/** What carries a ball in the space run: the rocket taxi, the ball looking out of its window. */
export function SpaceCarrier({ layer, by }: { layer: "back" | "front"; by?: string }) {
  if (by !== "rocket") return null;
  return layer === "back" ? <RocketBack fire /> : <RocketFront />;
}

/** The two landing pads; the rocket waits on the first, flies off with the ball (as its `Carrier`) and comes back empty. */
function RocketArt({ slot, layer, ages: [off, landed] }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const { from, to } = taxiAt(w, h);
  // On its way home, from the far pad (1) to the near one (0), with a little hop.
  const away = landed < TAXI_HOME_S ? 1 - ease((landed - TAXI.stay) / TAXI.back) : 0;
  const flies = stirring(landed, TAXI_HOME_S) && landed > TAXI.stay;
  const here = !between(off, landed);
  const rocket = here && (
    <SpotLayer
      layer={layer}
      box={{ x: from.x - 54, y: from.y - 76, w: 108, h: 168 }}
      turn={{ deg: 0, x: from.x, y: from.y, dx: (to.x - from.x) * away, dy: (to.y - from.y) * away - 60 * Math.sin(Math.PI * away) }}
      rest={!stirring(landed, TAXI_HOME_S)}
    >
      <g transform={`translate(${from.x} ${from.y})`}>{layer === "back" ? <RocketBack fire={flies} /> : <RocketFront />}</g>
    </SpotLayer>
  );
  if (layer === "front") return rocket || null;
  return (
    <>
      <InSpot>
        {[from, to].map((p, i) => (
          <g key={i}>
            <path
              d={`M${p.x - 26} ${p.y + 50} L${p.x - 34} ${p.y + 57} M${p.x + 26} ${p.y + 50} L${p.x + 34} ${p.y + 57}`}
              stroke={GLOW}
              strokeWidth="7"
              strokeLinecap="round"
            />
            <rect x={p.x - 44} y={p.y + 43} width="88" height="13" rx="6.5" fill={PALE} stroke={INK} strokeWidth="3" />
            {[-30, 0, 30].map((dx) => (
              <circle key={dx} cx={p.x + dx} cy={p.y + 49.5} r="3" fill={PINK} />
            ))}
          </g>
        ))}
        <TrackRail a={{ x: 0, y: 0 }} b={{ x: 12, y: 0 }} />
        <TrackRail a={{ x: w - 14, y: h }} b={{ x: w, y: h }} />
      </InSpot>
      {rocket}
    </>
  );
}

/* ---------- Gravity rings ---------- */

/** The three rings the ball flies through: where along its flight (0–1) and in which colour. */
const RINGS = [
  { k: 0.18, color: PINK },
  { k: 0.5, color: CYAN },
  { k: 0.82, color: GOLD },
];
const RING = { rx: 17, ry: 43, start: 30, speeds: [270, 340, 430, 540], flash: 1 };

/** The ball's floating way through the rings, `k` from 0 to 1. */
const ringsAt = (w: number, h: number, k: number): Pt => ({
  x: RING.start + (w - RING.start) * k,
  y: h * k ** 1.5 - 52 * Math.sin(Math.PI * k) * (1 - k),
});

const ringsWay = localWay((w, h) => {
  const stops = [0, ...RINGS.map((r) => r.k), 1];
  return [
    { pts: line({ x: 0, y: 0 }, ringsAt(w, h, 0)) },
    ...stops.slice(1).map((k, i) => ({
      pts: sample(10, (t) => ringsAt(w, h, stops[i] + (k - stops[i]) * t)),
      event: i ? spotHit(i - 1) : undefined,
      speed: RING.speeds[i],
    })),
  ];
});

/** Half of a ring hanging across the way, its far half (`back`) or its near one. */
const HalfRing = memo(function HalfRing({ layer, color }: { layer: "back" | "front"; color: string }) {
  const d = `M0 ${-RING.ry} A${RING.rx} ${RING.ry} 0 0 ${layer === "back" ? 1 : 0} 0 ${RING.ry}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth="15" />
      <path d={d} stroke={color} strokeWidth="9" />
      <path d={d} stroke="#fff" strokeWidth="2.5" opacity="0.8" />
      {layer === "front" && [-1, 1].map((side) => <circle key={side} cy={side * RING.ry} r="9" fill={PALE} stroke={INK} strokeWidth="3" />)}
    </g>
  );
});

/** Three rings floating in the air; each flares up and sends out a wave as the ball flies through it. */
function RingsArt({ slot, layer, ages }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const rest = !anyStirring(ages, RING.flash);
  return (
    <>
      {layer === "back" && (
        <InSpot>
          <TrackRail a={{ x: 0, y: 0 }} b={{ x: RING.start - 12, y: 0 }} />
        </InSpot>
      )}
      {RINGS.map(({ k, color }, i) => {
        const p = ringsAt(w, h, k);
        const q = ringsAt(w, h, k + 0.01);
        const deg = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
        const age = ages[i];
        const wave = stirring(age, RING.flash) ? age / RING.flash : 0;
        return (
          <g key={color}>
            {layer === "back" && wave > 0 && (
              <SpotLayer
                layer="back"
                box={{ x: p.x - 70, y: p.y - 70, w: 140, h: 140 }}
                turn={{ deg: 0, x: p.x, y: p.y, scale: 0.5 + 0.5 * wave }}
                fade={1 - wave}
                rest={rest}
              >
                <circle cx={p.x} cy={p.y} r="64" fill={color} opacity="0.4" />
                <circle cx={p.x} cy={p.y} r="64" fill="none" stroke={color} strokeWidth="5" />
              </SpotLayer>
            )}
            <SpotLayer
              layer={layer}
              box={{ x: p.x - 60, y: p.y - 60, w: 120, h: 120 }}
              turn={{ deg, x: p.x, y: p.y, scale: 1 + 0.22 * bump(age, 0.45) }}
              rest={rest}
            >
              <g transform={`translate(${p.x} ${p.y})`}>
                <HalfRing layer={layer} color={color} />
              </g>
            </SpotLayer>
          </g>
        );
      })}
    </>
  );
}

/* ---------- Two aliens ---------- */

/** The two aliens sitting in the spot, the big one first: the middle, how far the head's top lies over the spot's floor, half the width and the colour. */
const ALIENS = [
  { u: 82, tall: 136, half: 56, color: ALIEN, belly: "#c8f59a" },
  { u: 198, tall: 94, half: 46, color: "#b388ff", belly: "#dcc8ff" },
];
/** How far under the way out the aliens sit, and how hard a head gives way (`wobble`'s arguments). */
const ALIEN_FLOOR = 50;
/** The ball flies from head to head slowly: there is little gravity up here. */
const ALIEN_BOUNCE = 330;
const SQUASH = [0.34, 15, 3.2] as const;
/** Where the ball's middle is when it lands on alien `i`'s head. */
const headAt = (h: number, i: number): Pt => ({ x: ALIENS[i].u, y: h + ALIEN_FLOOR - ALIENS[i].tall - BALL_R + 6 });

const aliensWay = localWay((w, h) => {
  const [a, b] = [headAt(h, 0), headAt(h, 1)];
  return [
    { pts: quad({ x: 0, y: 0 }, { x: 50, y: -6 }, a, 12) },
    { pts: quad(a, { x: (a.x + b.x) / 2 + 4, y: a.y - 130 }, b, 24), event: spotHit(0), speed: ALIEN_BOUNCE },
    { pts: quad(b, { x: (b.x + w) / 2 + 6, y: b.y - 60 }, { x: w, y: h }, 16), event: spotHit(1), speed: OFF },
  ];
});

/** One of the aliens, sitting on 0, 0: a soft body, one big eye and two springs with a ball on top; `glad` squeezes the eye shut. */
const Alien = memo(function Alien({ i, glad }: { i: number; glad: boolean }) {
  const { tall, half, color, belly } = ALIENS[i];
  const eye = half * 0.46;
  const eyeY = -tall * 0.66;
  return (
    <g>
      {[-1, 1].map((side) => {
        const x = side * half * 0.62;
        const y = -tall * 0.86;
        return (
          <g key={side}>
            <path
              d={`M${x} ${y} l${side * 7} -5 l${-side * 4} -6 l${side * 11} -3 l${-side * 4} -6 l${side * 9} -4`}
              fill="none"
              stroke={color}
              strokeWidth="4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle cx={x + side * 20} cy={y - 26} r="8" fill={PINK} stroke={INK} strokeWidth="3" />
          </g>
        );
      })}
      {/* Feet, then the body over them */}
      {[-1, 1].map((side) => (
        <ellipse key={side} cx={side * half * 0.5} cy="-3" rx={half * 0.36} ry="9" fill={color} stroke={INK} strokeWidth="3.5" />
      ))}
      <path
        d={`M${-half} ${-tall * 0.3} C${-half} ${-tall * 0.8} ${-half * 0.72} ${-tall} 0 ${-tall} C${half * 0.72} ${-tall} ${half} ${-tall * 0.8} ${half} ${-tall * 0.3} C${half} -4 ${half * 0.6} -4 0 -4 C${-half * 0.6} -4 ${-half} -4 ${-half} ${-tall * 0.3} Z`}
        fill={color}
        stroke={INK}
        strokeWidth="4"
      />
      <ellipse cy={-tall * 0.2} rx={half * 0.56} ry={tall * 0.15} fill={belly} />
      {glad ? (
        <path d={`M${-eye} ${eyeY + 4} Q0 ${eyeY - eye} ${eye} ${eyeY + 4}`} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      ) : (
        <g>
          <circle cy={eyeY} r={eye} fill="#fff" stroke={INK} strokeWidth="3.5" />
          <circle cx="-3" cy={eyeY - 3} r={eye * 0.52} fill={INK} />
          <circle cx="1" cy={eyeY - 8} r={eye * 0.18} fill="#fff" />
        </g>
      )}
      <path
        d={`M${-half * 0.26} ${-tall * 0.41} Q0 ${-tall * (glad ? 0.27 : 0.33)} ${half * 0.26} ${-tall * 0.41} ${glad ? "Z" : ""}`}
        fill={glad ? "#b23a98" : "none"}
        stroke={INK}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
});

/** Two one-eyed aliens, whose soft heads the ball bounces over. */
function AliensArt({ slot, layer, ages }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  if (layer === "front") return null;
  const floor = h + ALIEN_FLOOR;
  const rest = !anyStirring(ages, wobbleSeconds(SQUASH[2]));
  return (
    <>
      <InSpot>
        <TrackRail a={{ x: 0, y: 0 }} b={{ x: 8, y: 0 }} />
        <rect x="20" y={floor - 3} width={w - 40} height="10" rx="5" fill={GLOW} stroke={INK} strokeWidth="3" />
      </InSpot>
      {ALIENS.map(({ u, tall, half }, i) => (
        <SpotLayer
          key={u}
          layer="back"
          box={{ x: u - half - 24, y: floor - tall - 36, w: 2 * half + 48, h: tall + 44 }}
          turn={{ deg: 0, x: u, y: floor, sy: 1 - wobble(ages[i], ...SQUASH) }}
          rest={rest}
        >
          <g transform={`translate(${u} ${floor})`}>
            <Alien i={i} glad={stirring(ages[i], 0.9)} />
          </g>
        </SpotLayer>
      ))}
    </>
  );
}

/* ---------- Space station ---------- */

/** The space station: the ball's way `r` round its middle through a tube of glass `tube` wide, docking on the left (`a0`) and off again on the right (`a1`, SVG degrees), through the two `docks` in its wall. */
const STATION = { r: 62, tube: 56, a0: 218, a1: 378, docks: [218, 46], speed: 225 };
const stationAt = (w: number, h: number): Pt => ({ x: w / 2, y: h / 2 + 10 });

const stationWay = localWay((w, h) => {
  const c = stationAt(w, h);
  const ride = arc(c.x, c.y, STATION.r, STATION.a0, STATION.a1);
  const off = ride[ride.length - 1];
  return [
    { pts: quad({ x: 0, y: 0 }, { x: 52, y: 2 }, { x: 72, y: 24 }) },
    { pts: quad({ x: 72, y: 24 }, { x: ride[0].x - 6, y: ride[0].y + 8 }, ride[0], 5) },
    { pts: ride, event: spotHit(0), speed: STATION.speed, spins: STATION.r },
    { pts: quad(off, { x: off.x + 2, y: h - 2 }, { x: w, y: h }), speed: OFF },
  ];
});

/** The station's round middle inside the glass ring, round 0, 0: portholes all round and a star, so one sees it turn. */
const StationRotor = memo(function StationRotor() {
  const r = STATION.r - STATION.tube / 2;
  return (
    <g>
      <circle r={r} fill="#f3f0ff" stroke={INK} strokeWidth="3.5" />
      {[0, 72, 144, 216, 288].map((deg, i) => (
        <circle key={deg} cx={r - 10} r="6" fill={i % 2 ? CYAN : "#3a86ff"} stroke={INK} strokeWidth="2.5" transform={`rotate(${deg})`} />
      ))}
      <circle r="16" fill={PINK} stroke={INK} strokeWidth="3" />
      <polygon points={starPoints(11, 5)} fill="#fff" />
    </g>
  );
});

/** The lamps along the ring's outer rim, round 0, 0: they turn with the station's middle. */
const StationLamps = memo(function StationLamps() {
  return (
    <g>
      {Array.from({ length: 10 }, (_, i) => (
        <circle
          key={i}
          cx={STATION.r + STATION.tube / 2 + 2}
          r="6.5"
          fill={i % 2 ? PINK : GOLD}
          stroke={INK}
          strokeWidth="2.5"
          transform={`rotate(${i * 36})`}
        />
      ))}
    </g>
  );
});

/** A solar wing of the station, its root at 0, 0 and reaching to the right. */
const SolarWing = memo(function SolarWing() {
  return (
    <g>
      <line x2="14" stroke={INK} strokeWidth="12" />
      <line x2="14" stroke={MOON} strokeWidth="7" />
      <rect x="10" y="-30" width="32" height="60" rx="4" fill="#3a86ff" stroke={PALE} strokeWidth="3" />
      <path d="M26 -30 V30 M10 -10 H42 M10 10 H42" stroke={PALE} strokeWidth="2" />
    </g>
  );
});

/** The station between its solar wings: the ball floats round in its glass ring while its middle and its lamps turn along. */
function StationArtSpot({ slot, layer, angle, turning }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const c = stationAt(w, h);
  const { r, tube } = STATION;
  const reach = r + tube / 2 + 10;
  const rotor = (drawing: ReactNode) => (
    <SpotLayer
      layer={layer}
      box={{ x: c.x - reach, y: c.y - reach, w: 2 * reach, h: 2 * reach }}
      // The layer mirrors a turn for a spot going left, and the angle already goes the way the ball does.
      turn={{ deg: ((angle * 180) / Math.PI) * slot.dir, x: c.x, y: c.y }}
      rest={!turning}
    >
      <g transform={`translate(${c.x} ${c.y})`}>{drawing}</g>
    </SpotLayer>
  );
  if (layer === "back") {
    return (
      <>
        <InSpot>
          <TrackRail a={{ x: 0, y: 0 }} b={{ x: 22, y: 0 }} />
          <TrackRail a={{ x: w - 34, y: h }} b={{ x: w, y: h }} />
          <g transform={`translate(${c.x} ${c.y})`}>
            <g transform={`translate(${-r - tube / 2} 22) scale(-1 1)`}>
              <SolarWing />
            </g>
            <g transform={`translate(${r + tube / 2} -22)`}>
              <SolarWing />
            </g>
            <circle r={r} fill="none" stroke={INK} strokeWidth={tube + 20} />
            <circle r={r} fill="none" stroke="#f3f0ff" strokeWidth={tube + 14} />
            <circle r={r} fill="none" stroke="#3f6fd8" strokeWidth={tube} />
          </g>
        </InSpot>
        {rotor(<StationRotor />)}
      </>
    );
  }
  return (
    <>
      <InSpot>
        <g transform={`translate(${c.x} ${c.y})`} fill="none" strokeLinecap="round">
          <circle r={r} stroke="#9bdcff" strokeWidth={tube} opacity="0.12" />
          <path
            d={`M${-(r + 17) * 0.94} ${-(r + 17) * 0.34} A${r + 17} ${r + 17} 0 0 1 ${-(r + 17) * 0.34} ${-(r + 17) * 0.94}`}
            stroke="#fff"
            strokeWidth="6"
            opacity="0.75"
          />
          <path
            d={`M${(r + 17) * 0.5} ${(r + 17) * 0.866} A${r + 17} ${r + 17} 0 0 0 ${(r + 17) * 0.866} ${(r + 17) * 0.5}`}
            stroke="#fff"
            strokeWidth="5"
            opacity="0.4"
          />
        </g>
      </InSpot>
      {rotor(<StationLamps />)}
      {/* The two docks the ball goes in and out by */}
      <InSpot>
        {STATION.docks.map((deg) => (
          <g key={deg} transform={`translate(${c.x} ${c.y}) rotate(${deg})`}>
            <rect x={r + tube / 2 - 5} y="-31" width="18" height="62" rx="8" fill={PINK} stroke={INK} strokeWidth="3.5" />
            <path d={`M${r + tube / 2 + 1} -20 V20`} stroke="#ffd6f0" strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}
      </InSpot>
    </>
  );
}

/* ---------- The moon with two craters ---------- */

/** The moon fills the spot's middle; its craters lie on its edge, the one it gulps with up on the left, the other down on the right (SVG degrees). */
const GULPER = { r: 88, in: 226, out: 30, hole: 30, rim: 13, speed: 230 };
/** How the moon swells at a gulp, a hiccup and as it lets the ball out (`wobble`'s arguments). */
const SWELL = [0.07, 13, 3] as const;
const gulperAt = (w: number, h: number): Pt => ({ x: w / 2, y: h / 2 + 18 });
/** A spot `r` from the moon's middle at `deg`. */
const onMoon = (w: number, h: number, deg: number, r = GULPER.r): Pt => {
  const c = gulperAt(w, h);
  const a = (deg * Math.PI) / 180;
  return { x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) };
};

const moonWay = localWay((w, h) => {
  const c = gulperAt(w, h);
  const into = onMoon(w, h, GULPER.in, GULPER.r + 18);
  const deep = onMoon(w, h, GULPER.in, GULPER.r - 36);
  const up = onMoon(w, h, GULPER.out, GULPER.r - 36);
  const out = onMoon(w, h, GULPER.out, GULPER.r + 26);
  return [
    { pts: quad({ x: 0, y: 0 }, { x: 40, y: -10 }, into) },
    { pts: line(into, deep), event: spotHit(0), speed: GULPER.speed, inside: true },
    { pts: quad(deep, { x: c.x - 18, y: c.y + 14 }, c), speed: GULPER.speed, inside: true },
    { pts: quad(c, { x: c.x + 16, y: c.y - 14 }, up), event: spotHit(1), speed: GULPER.speed, inside: true },
    { pts: line(up, out), event: spotHit(2), speed: OFF, inside: true },
    { pts: quad(out, { x: out.x + 12, y: h - 8 }, { x: w, y: h }), speed: OFF },
  ];
});

/** Half of a crater standing on the moon's edge at 0, 0, the moon below it: the dark hole behind the ball, or the mound and its lip before it. */
const CraterHalf = memo(function CraterHalf({ layer }: { layer: "back" | "front" }) {
  const { hole, rim } = GULPER;
  if (layer === "back") return <ellipse cy={-rim} rx={hole} ry="12" fill="#4a4c5e" stroke={INK} strokeWidth="11" />;
  const lip = `M${-hole} ${-rim} A${hole} 12 0 0 0 ${hole} ${-rim}`;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path
        d={`M${-hole - 6} 16 C${-hole - 5} 6 ${-hole - 2} 0 ${-hole} ${-rim} A${hole} 12 0 0 0 ${hole} ${-rim} C${hole + 2} 0 ${hole + 5} 6 ${hole + 6} 16 Z`}
        fill={MOON}
      />
      <path
        d={`M${-hole - 7} 8 C${-hole - 4} 4 ${-hole - 2} 0 ${-hole} ${-rim} M${hole} ${-rim} C${hole + 2} 0 ${hole + 4} 4 ${hole + 7} 8`}
        stroke={INK}
        strokeWidth="4"
      />
      <path d={lip} stroke={INK} strokeWidth="13" />
      <path d={lip} stroke="#f3f4fa" strokeWidth="7" />
    </g>
  );
});

/** What the moon's face does: asleep, its cheeks full with the ball inside, or pleased once it is out. */
type Mood = "asleep" | "full" | "glad";

/** The moon's body round 0, 0 with its face and some small craters. */
const MoonBody = memo(function MoonBody({ mood }: { mood: Mood }) {
  return (
    <g>
      <circle r={GULPER.r} fill={MOON} stroke={INK} strokeWidth="4" />
      <path d="M-71 20 A74 74 0 0 0 30 68" fill="none" stroke={CRATER} strokeWidth="12" strokeLinecap="round" opacity="0.6" />
      <ellipse cx="38" cy="-52" rx="16" ry="11" fill={CRATER} />
      <ellipse cx="62" cy="-22" rx="8" ry="7" fill={CRATER} />
      <ellipse cx="-58" cy="36" rx="11" ry="8" fill={CRATER} />
      <ellipse cx="4" cy="64" rx="14" ry="8" fill={CRATER} />
      {mood === "full" ? (
        <g>
          <circle cx="-24" cy="-12" r="13" fill="#fff" stroke={INK} strokeWidth="3" />
          <circle cx="22" cy="-12" r="13" fill="#fff" stroke={INK} strokeWidth="3" />
          <circle cx="-21" cy="-7" r="6.5" fill={INK} />
          <circle cx="25" cy="-7" r="6.5" fill={INK} />
        </g>
      ) : (
        <path
          d={mood === "glad" ? "M-36 -8 Q-24 -24 -12 -8 M10 -8 Q22 -24 34 -8" : "M-36 -12 Q-24 2 -12 -12 M10 -12 Q22 2 34 -12"}
          fill="none"
          stroke={INK}
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
      <circle cx="-42" cy="14" r={mood === "full" ? 15 : 10} fill={PINK} opacity="0.7" />
      <circle cx="40" cy="14" r={mood === "full" ? 15 : 10} fill={PINK} opacity="0.7" />
      {mood === "asleep" && <ellipse cx="-1" cy="22" rx="6" ry="5" fill={INK} />}
      {mood === "full" && <path d="M-9 22 Q-1 16 7 22" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />}
      {mood === "glad" && <path d="M-20 16 Q-1 42 18 16 Z" fill="#b23a98" stroke={INK} strokeWidth="4" strokeLinejoin="round" />}
    </g>
  );
});

/** A sleepy moon that gulps the ball down one crater, hiccups and pops it out of the other in a puff of dust. */
function MoonArt({ slot, layer, ages }: SpotArtProps) {
  const { w, h } = slotSize(slot);
  const c = gulperAt(w, h);
  const [gulped, , popped] = ages;
  const mood: Mood = between(gulped, popped) ? "full" : stirring(popped, 1.6) ? "glad" : "asleep";
  const rest = !anyStirring(ages, wobbleSeconds(SWELL[2])) && mood === "asleep";
  const swell = ages.reduce((sum, age) => sum + wobble(age, ...SWELL), 0);
  const reach = GULPER.r + 40;
  const exit = onMoon(w, h, GULPER.out, GULPER.r + 34);
  return (
    <>
      {layer === "back" && (
        <InSpot>
          <TrackRail a={{ x: 0, y: 0 }} b={{ x: 14, y: 0 }} />
          <TrackRail a={{ x: w - 14, y: h }} b={{ x: w, y: h }} />
        </InSpot>
      )}
      <SpotLayer
        layer={layer}
        box={{ x: c.x - reach, y: c.y - reach, w: 2 * reach, h: 2 * reach }}
        turn={{ deg: 0, x: c.x, y: c.y, scale: 1 + swell }}
        rest={rest}
      >
        <g transform={`translate(${c.x} ${c.y})`}>
          {layer === "front" && <MoonBody mood={mood} />}
          {[GULPER.in, GULPER.out].map((deg) => (
            <g key={deg} transform={`rotate(${deg + 90}) translate(0 ${-GULPER.r})`}>
              <CraterHalf layer={layer} />
            </g>
          ))}
        </g>
      </SpotLayer>
      {layer === "front" && stirring(popped, DUST_S) && (
        <SpotLayer layer="front" box={{ x: exit.x - 60, y: exit.y - 50, w: 120, h: 80 }} rest={false}>
          <Dust at={exit} age={popped} spread={40} />
        </SpotLayer>
      )}
    </>
  );
}

/** The space run's parts for the spots. */
export const SPACE_SPOTS: SpotPart[] = [
  { id: "ufo", steps: 2, way: ufoWay, Art: UfoArt, sound: (step) => (step ? playPing() : playBeam()), cheer: true },
  { id: "aliens", steps: 2, way: aliensWay, Art: AliensArt, sound: (step) => (step ? playAlien() : playBoing()), cheer: true },
  { id: "moon", steps: 3, way: moonWay, Art: MoonArt, sound: (step) => [playGulp, playBlub, playPop][step]() },
  { id: "rocket", steps: 2, way: rocketWay, Art: RocketArt, sound: (step) => (step ? playDing() : playWhoosh()), cheer: true },
  { id: "rings", steps: RINGS.length, way: ringsWay, Art: RingsArt, sound: (step) => playPlink(2 * step + 1), cheer: true },
  { id: "station", way: stationWay, Art: StationArtSpot, sound: playRobot, cheer: true },
];
