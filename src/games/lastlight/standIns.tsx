import type { ReactNode } from "react";
import { LAST_LIGHT_PAGES } from "./lastLight";

// Plain drawings standing in for the story's pictures until they are made, only on the dev server (`story.ts`): enough
// to see where a flap hangs, how it opens and what it hides. Never shown to players; this file goes once the pictures are there.

/** Who a cut-out shows, as an emoji. */
const WHO: Record<string, string> = {
  eichhoernchen: "🐿️",
  schmetterling: "🦋",
  hummel: "🐝",
  reh: "🦌",
  schnecke: "🐌",
  enten: "🦆",
  igel: "🦔",
  meisen: "🐦",
  specht: "🪶",
};

/** A leafy or grassy flap in one colour, its tip away from its hinge. */
const leaf = (fill: string, up: boolean) => (
  <path
    d={up ? "M8 98 Q0 40 22 6 Q34 30 36 8 Q50 -6 62 8 Q66 30 78 4 Q100 40 92 98 Z" : "M10 2 Q-4 60 50 98 Q104 60 90 2 Z"}
    fill={fill}
    stroke="#3d3045"
    strokeWidth="2.5"
  />
);

/** A flap's or cover's drawing by its name. */
const SHAPES: Record<string, ReactNode> = {
  tuer: (
    <>
      <circle cx="50" cy="50" r="46" fill="#b97a48" stroke="#3d3045" strokeWidth="3" />
      <path d="M28 12 V88 M50 5 V95 M72 12 V88" stroke="#8f5a33" strokeWidth="2" />
      <circle cx="82" cy="54" r="5" fill="#f2c14e" />
    </>
  ),
  rinde: <ellipse cx="50" cy="50" rx="38" ry="47" fill="#9a938a" stroke="#3d3045" strokeWidth="3" />,
  blatt: leaf("#6f9b57", false),
  zweig: leaf("#4d7a52", false),
  blueten: leaf("#e79ab0", true),
  gras: leaf("#7f9f58", true),
  schilf: leaf("#93a060", true),
  laub: leaf("#b3703d", true),
  wolke: <path d="M14 70 Q0 44 26 42 Q34 16 58 30 Q84 22 84 48 Q104 62 82 72 Z" fill="#cfd3e6" stroke="#3d3045" strokeWidth="2.5" />,
  schneckenhaus: <circle cx="46" cy="54" r="38" fill="#c98f5a" stroke="#3d3045" strokeWidth="3" />,
  schneckentuer: <ellipse cx="50" cy="50" rx="30" ry="42" fill="#f1e6cf" stroke="#3d3045" strokeWidth="4" />,
  bettdecke: <path d="M4 12 Q50 0 96 12 V98 H4 Z" fill="#7fa8d8" stroke="#3d3045" strokeWidth="2.5" />,
};

/** What lies behind the cut-outs of a page: a tree hole, a house, a sky – by its darkness. */
function ground(id: string): ReactNode {
  const page = LAST_LIGHT_PAGES.find((p) => p.id === id);
  if (!page) return null;
  const night = Math.min(1, page.dusk * 2);
  const sky = `color-mix(in srgb, #8fa3c4, #1d2647 ${Math.round(night * 100)}%)`;
  const hole = ["eichhoernchen", "specht"].includes(id);
  const foxes = { tapsi: "🦊", papa: "🦊", mama: "🦊" };
  return (
    <svg viewBox="0 0 400 300" width="100%" height="100%" aria-hidden>
      <rect width="400" height="300" style={{ fill: sky }} />
      {night > 0.6 &&
        Array.from({ length: Math.round(night * 24) }, (_, i) => <circle key={i} cx={(i * 97) % 400} cy={(i * 53) % 150} r="1.6" fill="#fff6d8" />)}
      <path d="M0 226 Q200 190 400 226 V300 H0 Z" fill="#2f4a3c" />
      {hole && (
        <>
          <rect x="118" width="164" height="300" fill="#6b4a35" />
          <ellipse cx="200" cy="148" rx="60" ry="62" fill="#a77b52" />
        </>
      )}
      {id === "stern" && <circle cx="200" cy="130" r="10" fill="#fff0b0" />}
      {id === "licht" && (
        <>
          <path d="M70 240 V110 L200 40 L330 110 V240 Z" fill="#4a3542" />
          <rect x="164" y="105" width="72" height="90" fill="#ffd66e" />
          <path d="M200 105 V195 M164 150 H236" stroke="#4a3542" strokeWidth="5" />
        </>
      )}
      {id === "decke" && (
        <text x="200" y="150" fontSize="70" textAnchor="middle">
          🦊
        </text>
      )}
      {id !== "decke" &&
        page.cast.map((who, i) => (
          <text key={who} x={60 + i * 70} y="250" fontSize={who === "tapsi" ? 36 : 58} textAnchor="middle">
            {foxes[who]}
          </text>
        ))}
      <text x="12" y="290" fontSize="11" fill="#ffffff99">{`Bild folgt: ${id}`}</text>
    </svg>
  );
}

/** The stand-in of a page's painted picture (by its id) or of a cut-out (by its name). */
export function standInOf(picture: string): ReactNode {
  const [who] = picture.split("-");
  const emoji = picture.includes("-") ? WHO[who] : undefined;
  if (!emoji && !SHAPES[picture]) return ground(picture);
  const row = who === "enten" || who === "meisen";
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      {emoji ? (
        <>
          <text x="50" y={row ? 66 : 80} fontSize={row ? 32 : 76} textAnchor="middle">
            {row ? emoji.repeat(3) : emoji}
          </text>
          {picture.endsWith("schlaeft") && (
            <text x="80" y="24" fontSize="24" textAnchor="middle">
              💤
            </text>
          )}
        </>
      ) : (
        SHAPES[picture]
      )}
    </svg>
  );
}
