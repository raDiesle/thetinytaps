// The boots that kick the things on over row 2 (`kicker.ts`, K-27), one for each world of the marble runs: hanging straight
// down from 0, 0, the toe to the left at `BOOT.toe`, the sole at `BOOT.sole`. They never change; the run turns them whole.

import { memo, type ReactNode } from "react";
import { INK } from "./trackTheme";

const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** The leg from its pivot down into the boot, with what is printed on it (which must stay inside it). */
function Leg({ fill, children }: { fill: string; children?: ReactNode }) {
  return (
    <g>
      <rect x="-13" y="-13" width="26" height="80" rx="12" fill={fill} />
      {children}
      <rect x="-13" y="-13" width="26" height="80" rx="12" fill="none" {...line} />
    </g>
  );
}

/** The wooden run's red rubber boot over a striped stocking. */
export const RubberBoot = memo(function RubberBoot() {
  return (
    <g>
      <Leg fill="#fff">
        {[6, 24, 42].map((y) => (
          <rect key={y} x="-13" y={y} width="26" height="9" fill="#4cc9f0" />
        ))}
      </Leg>
      <path d="M-18 54 H18 L19 110 H-40 Q-49 108 -46 97 Q-42 85 -26 83 Q-17 81 -18 70 Z" fill="#ff5d73" {...line} />
      <rect x="-20" y="50" width="40" height="11" rx="5" fill="#ffb3c0" {...line} />
      <rect x="-46" y="108" width="66" height="10" rx="4" fill="#ffd166" {...line} />
      <path d="M-36 94 Q-31 89 -24 89" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
    </g>
  );
});

/** The colour run's white sneaker with blots of paint, under blue jeans. */
export const PaintShoe = memo(function PaintShoe() {
  return (
    <g>
      <Leg fill="#4f86e8">
        <path d="M7 -6 V58" stroke="#ffd166" strokeWidth="2.5" strokeDasharray="5 5" />
      </Leg>
      <rect x="-17" y="60" width="34" height="13" rx="4" fill="#86aef5" {...line} />
      <path d="M-14 73 H17 Q20 92 19 108 H-40 Q-49 106 -45 96 Q-38 88 -27 86 Q-16 83 -14 73 Z" fill="#fff" {...line} />
      <circle cx="8" cy="90" r="7" fill="#ffd166" />
      <circle cx="-8" cy="98" r="6" fill="#3a86ff" />
      <circle cx="-30" cy="96" r="6" fill="#ff5d73" />
      <circle cx="-21" cy="103" r="3" fill="#ff5d73" />
      <path d="M-24 85 L-18 92 M-17 80 L-10 87" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <rect x="-46" y="107" width="66" height="11" rx="5" fill="#ff5d73" {...line} />
    </g>
  );
});

/** The snow run's thick winter boot with a fur rim, under a knitted stocking. */
export const SnowBoot = memo(function SnowBoot() {
  return (
    <g>
      <Leg fill="#e84a6f">
        <path d="M-11 8 L-5 14 L0 8 L5 14 L11 8 M-11 28 L-5 34 L0 28 L5 34 L11 28" fill="none" stroke="#fff" strokeWidth="4" />
      </Leg>
      <path d="M-20 56 H20 L21 108 H-38 Q-49 107 -46 94 Q-42 80 -27 79 Q-19 78 -20 68 Z" fill="#7b5cd6" {...line} />
      <path d="M-22 60 Q-26 50 -16 49 Q-11 42 -3 48 Q4 41 11 47 Q22 45 23 55 Q26 65 15 65 Q8 70 1 65 Q-7 70 -12 65 Q-20 67 -22 60 Z" fill="#fff" {...line} />
      <path d="M3 79 V97 M-5 83.5 L11 92.5 M11 83.5 L-5 92.5" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M-46 107 H21 V118 H12 V114 H2 V118 H-8 V114 H-18 V118 H-28 V114 H-36 V118 H-42 Q-47 116 -46 107 Z" fill="#4b3a8f" {...line} />
    </g>
  );
});

/** The space run's moon boot: white and puffy, with rings, under the leg of a space suit. */
export const MoonBoot = memo(function MoonBoot() {
  return (
    <g>
      <Leg fill="#eef1fb">
        <rect x="-13" y="14" width="26" height="8" fill="#ff8c42" />
        <rect x="-13" y="30" width="26" height="5" fill="#b8c0dc" />
      </Leg>
      <path d="M-20 50 H20 L22 108 H-38 Q-50 106 -46 92 Q-41 79 -27 79 Q-20 78 -20 70 Z" fill="#fff" {...line} />
      <path d="M-19 66 H19 M-20 78 Q2 82 20 78" fill="none" stroke="#b8c0dc" strokeWidth="5" />
      <rect x="-22" y="46" width="44" height="11" rx="5" fill="#ff8c42" {...line} />
      <circle cx="-26" cy="93" r="7" fill="#ffd166" {...line} />
      <rect x="-47" y="105" width="70" height="13" rx="5" fill="#8d99c4" {...line} />
    </g>
  );
});

/** The water slide's swimming fin, strapped to the leg of a yellow swimsuit. */
export const SwimFin = memo(function SwimFin() {
  return (
    <g>
      <Leg fill="#ffd166">
        <rect x="-13" y="34" width="26" height="8" fill="#ff8c42" />
      </Leg>
      <path d="M-13 66 H13 Q18 80 17 104 H-14 Z" fill="#ffc9a3" {...line} />
      <path d="M18 92 V113 Q18 118 12 118 H-40 Q-50 116 -47 106 L-44 92 Q-43 86 -37 88 Q-18 94 -8 86 Q8 80 18 92 Z" fill="#2ec4b6" {...line} />
      <path d="M-38 96 L-12 103 M-40 106 L-12 110" fill="none" stroke="#12877c" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M-13 78 Q2 72 16 79" fill="none" stroke="#12877c" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
});

/** The building site's brown work boot with its steel toe, under orange trousers with bright bands. */
export const WorkBoot = memo(function WorkBoot() {
  return (
    <g>
      <Leg fill="#ff8c42">
        <rect x="-13" y="12" width="26" height="7" fill="#fff9b0" />
        <rect x="-13" y="26" width="26" height="7" fill="#fff9b0" />
      </Leg>
      <path d="M-17 52 H17 L19 109 H-40 Q-49 107 -46 96 Q-42 85 -27 83 Q-16 81 -17 70 Z" fill="#a8682f" {...line} />
      <path d="M-26 83 Q-21 96 -27 109 H-40 Q-49 107 -46 96 Q-42 85 -26 83 Z" fill="#c9d1dd" {...line} />
      <path d="M-15 62 L-4 66 M-16 72 L-4 75 M-19 82 L-7 85" fill="none" stroke="#ffd166" strokeWidth="4" strokeLinecap="round" />
      <rect x="-19" y="48" width="38" height="10" rx="4" fill="#7c4a1e" {...line} />
      <path d="M-46 108 H20 V118 H6 V114 H-8 V118 H-42 Q-47 116 -46 108 Z" fill={INK} {...line} />
    </g>
  );
});
