import type { ReactNode } from "react";
import { SLEEPY_HOUSE_PAGES } from "./sleepyHouse";

// Plain drawings standing in for the story's pictures until they are made, only on the dev server (`story.ts`): enough
// to see where a part lies, how it moves and what it covers. Never shown to players; this file goes once the pictures are there.

const LINE = { stroke: "#3d3045", strokeWidth: 3 };

/** A paper part's drawing by its name, in its 100 × 100 square. */
const SHAPES: Record<string, ReactNode> = {
  fensterladen: (
    <>
      <rect x="4" y="4" width="92" height="92" fill="#c99a5b" {...LINE} />
      <path d="M27 6 V94 M50 6 V94 M73 6 V94 M6 50 H94" stroke="#8f6a3a" strokeWidth="2" />
      <circle cx="14" cy="50" r="5" fill="#8f6a3a" />
    </>
  ),
  tropfen: <path d="M50 8 Q78 52 76 68 A26 26 0 0 1 24 68 Q22 52 50 8 Z" fill="#9fd0ee" {...LINE} />,
  kuehlschranktuer: (
    <>
      <rect x="4" y="4" width="92" height="92" rx="10" fill="#f3ead6" {...LINE} />
      <rect x="12" y="20" width="6" height="60" rx="3" fill="#b9bcc4" />
    </>
  ),
  schranktuer: (
    <>
      <rect x="4" y="4" width="92" height="92" fill="#9fb592" {...LINE} />
      <rect x="18" y="16" width="64" height="68" fill="none" stroke="#6f8a62" strokeWidth="3" />
      <circle cx="86" cy="50" r="5" fill="#d8b04a" />
    </>
  ),
  socke: <path d="M30 6 H60 V54 Q60 66 72 70 L86 76 Q98 84 88 94 H34 Q22 94 22 80 Z" fill="#9cc3e6" {...LINE} />,
  badfenster: (
    <>
      <rect x="4" y="4" width="92" height="92" fill="#ffffff" {...LINE} />
      <rect x="14" y="14" width="72" height="72" fill="#2c3d66" />
      <path d="M26 70 L66 24" stroke="#ffffff66" strokeWidth="4" />
    </>
  ),
  gardine: <path d="M4 4 H96 V96 Q84 90 72 96 Q60 90 50 96 Q38 90 28 96 Q16 90 4 96 Z" fill="#33467a" {...LINE} />,
};

/** What a page shows behind its parts, by its darkness: a room in lamp light or the night. */
function ground(id: string): ReactNode {
  const page = SLEEPY_HOUSE_PAGES.find((p) => p.id === id);
  if (!page) return null;
  const night = Math.min(1, page.dusk * 1.6);
  const wall = `color-mix(in srgb, #f1dcae, #1d2647 ${Math.round(night * 100)}%)`;
  const fox = { tapsi: "🦊", mama: "🦊", papa: "🦊" };
  return (
    <svg viewBox="0 0 400 300" width="100%" height="100%" aria-hidden>
      <rect width="400" height="300" style={{ fill: wall }} />
      <rect y="236" width="400" height="64" fill="#7a5a44" />
      {page.cast.map((who, i) => (
        <text key={who} x={50 + i * 60} y="270" fontSize={who === "tapsi" ? 34 : 54} textAnchor="middle">
          {fox[who]}
        </text>
      ))}
      <text x="12" y="290" fontSize="11" fill="#ffffffaa">{`Bild folgt: ${id}`}</text>
    </svg>
  );
}

/** The stand-in of a page's painted picture (by its id) or of a cut-out (by its name). */
export function standInOf(picture: string): ReactNode {
  const shape = SHAPES[picture];
  if (!shape) return ground(picture);
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      {shape}
    </svg>
  );
}
