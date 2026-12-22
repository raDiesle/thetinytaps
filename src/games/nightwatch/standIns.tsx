import type { ReactNode } from "react";
import { type Cast, NIGHT_WATCH_PAGES } from "./nightWatch";

// Plain drawings standing in for the story's pictures until they are made, only on the dev server (`story.ts`): enough
// to see where a flap hangs, how it opens and what it hides. Never shown to players; this file goes once the pictures
// are there (src/games/lastlight/CLAUDE.md: the first flap story's went the same way).

/** Who a page shows, as an emoji. */
const WHO: Record<Cast, string> = {
  bruno: "🐻",
  mamaBaer: "🐻",
  papaBaer: "🐻",
  baker: "🦊",
  driver: "🐻",
  passenger: "🦊",
  nurse: "🦊",
  little: "🧸",
};

/** A part's drawing by its name. */
const SHAPES: Record<string, ReactNode> = {
  fensterladen: (
    <>
      <rect x="4" y="4" width="92" height="92" fill="#a0522d" stroke="#3d3045" strokeWidth="3" />
      <path d="M26 6 V94 M50 6 V94 M74 6 V94 M6 90 L94 10" stroke="#7a3d22" strokeWidth="3" />
    </>
  ),
  bustuer: (
    <>
      <rect x="4" y="2" width="92" height="96" fill="#3d6fb6" stroke="#3d3045" strokeWidth="3" />
      <rect x="14" y="8" width="72" height="40" fill="#b9c9de" />
      <rect x="14" y="52" width="72" height="40" fill="#b9c9de" />
    </>
  ),
  gardine: (
    <>
      <rect x="2" y="4" width="96" height="94" fill="#a9c4e6" stroke="#3d3045" strokeWidth="2.5" />
      <path d="M20 6 V96 M40 6 V96 M60 6 V96 M80 6 V96" stroke="#8aa8d0" strokeWidth="2" />
      <rect x="0" y="0" width="100" height="6" fill="#8f5a33" />
    </>
  ),
  boot: (
    <>
      <path d="M6 62 H94 L80 84 H20 Z" fill="#c0392b" stroke="#3d3045" strokeWidth="3" />
      <rect x="40" y="38" width="28" height="24" fill="#f4efe4" stroke="#3d3045" strokeWidth="2.5" />
      <circle cx="54" cy="50" r="5" fill="#ffd66e" />
      <path d="M0 86 Q50 80 100 86 V100 H0 Z" fill="#2c4a73" />
    </>
  ),
  garagentor: (
    <>
      <rect x="4" y="4" width="92" height="92" fill="#7f9a86" stroke="#3d3045" strokeWidth="3" />
      <path d="M6 26 H94 M6 48 H94 M6 70 H94" stroke="#5f7a66" strokeWidth="3" />
    </>
  ),
  zimmertuer: (
    <>
      <rect x="6" y="2" width="88" height="96" fill="#d9b07a" stroke="#3d3045" strokeWidth="3" />
      <rect x="18" y="10" width="64" height="36" fill="none" stroke="#b58a55" strokeWidth="2.5" />
      <rect x="18" y="54" width="64" height="36" fill="none" stroke="#b58a55" strokeWidth="2.5" />
      <circle cx="84" cy="52" r="4" fill="#c9a227" />
    </>
  ),
};

/** Where a page's opening lies, behind its flap: a warm window or doorway the flap covers. */
const OPENING: Record<string, [number, number, number, number]> = {
  baeckerei: [140, 81, 120, 120],
  bus: [172, 90, 56, 138],
  krankenhaus: [140, 66, 120, 120],
  muell: [132, 90, 136, 136],
  tuer: [232, 42, 80, 186],
};

/** A page's stand-in: a sky by its darkness, its opening, and who is in it. */
function ground(id: string): ReactNode {
  const page = NIGHT_WATCH_PAGES.find((p) => p.id === id);
  if (!page) return null;
  const night = Math.min(1, page.dusk * 2);
  const sky = `color-mix(in srgb, #8fa3c4, #1d2647 ${Math.round(night * 100)}%)`;
  const opening = OPENING[id];
  return (
    <svg viewBox="0 0 400 300" width="100%" height="100%" aria-hidden>
      <rect width="400" height="300" style={{ fill: sky }} />
      {night > 0.4 &&
        Array.from({ length: Math.round(night * 20) }, (_, i) => <circle key={i} cx={(i * 97) % 400} cy={(i * 53) % 120} r="1.6" fill="#fff6d8" />)}
      <path d="M0 230 Q200 205 400 230 V300 H0 Z" fill="#3a3550" />
      {opening && <rect x={opening[0]} y={opening[1]} width={opening[2]} height={opening[3]} fill="#ffd66e" />}
      {page.cast.map((who, i) => (
        <text
          key={who}
          x={opening ? opening[0] + opening[2] / 2 + (i - (page.cast.length - 1) / 2) * 34 : 70 + i * 80}
          y={opening ? opening[1] + opening[3] - 20 : 250}
          fontSize="48"
          textAnchor="middle"
        >
          {WHO[who]}
        </text>
      ))}
      <text x="12" y="290" fontSize="11" fill="#ffffff99">{`Bild folgt: ${id}`}</text>
    </svg>
  );
}

/** The stand-in of a page's painted picture (by its id) or of a cut-out (by its name). */
export function standInOf(picture: string): ReactNode {
  const shape = SHAPES[picture];
  if (!shape) return ground(picture);
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="none" aria-hidden>
      {shape}
    </svg>
  );
}
