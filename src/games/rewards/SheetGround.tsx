import type { CSSProperties } from "react";
import { PROD } from "@/lib/buildInfo";
import { type DrawnGround, SHEET_GROUNDS, type SheetGround as Ground, type Theme } from "./catalog";
import { DrawnGroundLayer } from "./drawnGround";
import { picture } from "./pictures";

// The sheet's painted ground („Stil“ → „Hintergrund“, user request, 2 December 2026): a picture-book border of motifs
// round the sheet's edges, painted twice – lying (`grund-<id>`) and standing (`grund-<id>-hoch`) – and picked by the
// sheet's own shape, so screen, A4 and poster draw it alike. Players never see a ground whose pictures aren't made: in
// the built site it is neither offered nor drawn, while the dev server shows its emoji in the corners. The drawn grounds
// (the poster's former „Schmuck“, `drawnGround.tsx`) need no pictures and are always there. The sunny sky is the one
// ground that is no border: the strip of sky with the sun along the sheet's top, the cards moved down below it.

/** Whether a ground is drawn in code rather than painted. */
export const isDrawn = (id: Ground): id is DrawnGround => !!SHEET_GROUNDS.find((ground) => ground.id === id)?.drawn;

/** A ground's two pictures, once both are made. */
export function groundPictures(id: Ground): { wide: string; tall: string } | undefined {
  const wide = picture(`grund-${id}`);
  const tall = picture(`grund-${id}-hoch`);
  return wide && tall ? { wide, tall } : undefined;
}

/** The ground drawn as the strip of sky with the sun along the sheet's top. */
const SKY: Ground = "sunny";

/** The sunny sky's strip, once painted. */
const skyStrip = () => picture("streifen-sonne");

/**
 * A ground's small picture for its „Stil“ button, once it is cut: a close cut of one thing that stands for it (the
 * meadow's daisy with the ladybug, the sea's starfish), big enough to tell the grounds apart (user feedback, 5 December 2026).
 */
export const groundThumb = (id: Ground): string | undefined => picture(`grund-${id}-klein`);

/** True where a ground can be drawn: always on the dev server (with its stand-in), in the built site only once painted. */
const shown = (id: Ground) => id === "none" || isDrawn(id) || !PROD || !!(id === SKY ? skyStrip() : groundPictures(id));

/** The grounds „Stil“ offers. */
export const groundsOffered = () => SHEET_GROUNDS.filter((ground) => shown(ground.id));

/** The class that lets a sheet hold its ground behind everything on it (and, for the sky, leave room for it); nothing without one. */
export const groundClass = (ground: Ground | undefined): string =>
  ground && ground !== "none" && shown(ground) ? ` rw-grounded${ground === SKY ? " rw-sky-top" : ""}` : "";

/** The ground behind a sheet's cards, its first child; nothing for none or a ground not made in the built site. */
export function SheetGround({ ground, theme }: { ground: Ground | undefined; theme: Theme }) {
  if (!ground || ground === "none" || !shown(ground)) return null;
  if (isDrawn(ground)) return <DrawnGroundLayer ground={ground} theme={theme} />;
  const strip = ground === SKY ? skyStrip() : undefined;
  if (strip)
    return (
      <div className="rw-ground rw-ground-sky" aria-hidden>
        <img className="rw-strip" src={strip} alt="" />
      </div>
    );
  const pictures = groundPictures(ground);
  if (pictures)
    return (
      <div
        className="rw-ground"
        aria-hidden
        style={{ "--rw-ground-wide": `url("${pictures.wide}")`, "--rw-ground-tall": `url("${pictures.tall}")` } as CSSProperties}
      />
    );
  const emoji = SHEET_GROUNDS.find((entry) => entry.id === ground)?.emoji;
  return (
    <div className="rw-ground rw-ground-stand-in" aria-hidden>
      {["tl", "tr", "bl", "br"].map((corner) => (
        <span key={corner} className={`rw-ground-corner rw-ground-${corner}`}>
          {emoji}
        </span>
      ))}
    </div>
  );
}
