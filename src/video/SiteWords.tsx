import type { CSSProperties } from "react";
import { FOX_O } from "@/components/Logo";
import type { SeoLanguage } from "@/content/seo";
import { pick } from "@/lib/language";
import { BOARD_ADDRESS, boardLine, FREE } from "./outro/content";
import { PAW_PRINTS, pawShown, pawStrength, stampPose, TRACK_DEPTH, TRACK_EMS, TRACK_UNITS } from "./outro/pinboard";
import "./siteWords.css";

// The site's words as the videos show them, the same on the intro's cover and the outro's sheet (user request, 1
// December 2026): what the site holds in one small line, the address big under it with Papa Fox and his child on the o
// of „.com“ and a short stretch of paw tracks walking in under its start, and a small red „Free“ stamp. Their motion
// (the tracks, the stamp) comes from `outro/pinboard.ts`, so both videos move alike.

/**
 * A font size that keeps `text` on one line within its paper: `size` px for a short text, smaller as it grows longer
 * than `room` letters (a Spanish line is half again as long as the German one).
 */
export const fitted = (text: string, size: number, room: number) => `${Math.min(size, Math.floor((size * room) / [...text].length))}px`;

/** A paw print of the app's tracks (`.logo-tracks`), its toes pointing along them. */
const PAW = "M-9 4C-9-4-3-6 0-6S9-4 9 4 4 10 0 9-9 9-9 4Z";
const TOES: readonly (readonly [number, number, number, number])[] = [
  [-10.5, -8, 3.3, 4.3],
  [-3.8, -13.5, 3.3, 4.6],
  [3.8, -13.5, 3.3, 4.6],
  [10.5, -8, 3.3, 4.3],
];

/**
 * The paw tracks under the address's start at `t`: a big and a small track walking in from its first letter, one print
 * after another, each coming a little bigger and settling, and fading out after a few steps (user requests, 29 November
 * 2026: the tracks walk in while the rest stands still, and only that short stretch).
 */
function Tracks({ t }: { t: number }) {
  return (
    <svg
      className="vw-tracks"
      viewBox={`0 0 ${TRACK_EMS * TRACK_UNITS} ${TRACK_DEPTH * TRACK_UNITS}`}
      aria-hidden
      style={{ "--track-ems": TRACK_EMS, "--track-depth": TRACK_DEPTH } as CSSProperties}
    >
      {PAW_PRINTS.map((paw, k) => {
        const shown = pawShown(k, t);
        if (shown <= 0) return null;
        const size = (paw.big ? 1.35 : 0.95) * (1 + 0.5 * (1 - shown));
        return (
          <g
            key={k}
            opacity={(Math.min(1, shown * 1.6) * pawStrength(k)).toFixed(3)}
            fill={paw.big ? "#d9692a" : "#e8914f"}
            transform={`translate(${paw.x} ${paw.y}) rotate(${90 + paw.turn}) scale(${size.toFixed(4)})`}
          >
            <path d={PAW} />
            {TOES.map(([cx, cy, rx, ry]) => (
              <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/** Where the name begins in the address („www.“ before it) and where „.com“ begins after it. */
const NAME_FROM = BOARD_ADDRESS.indexOf(".") + 1;
const NAME_TO = BOARD_ADDRESS.lastIndexOf(".");
/** Where the o of „.com“ stands in the address: Papa Fox and his child sit on it. */
const O_AT = BOARD_ADDRESS.lastIndexOf("o");

/** The line of what the site holds, „Alltagshelfer & Lernspiele“, small and quiet between two short strokes, at most `size` px. */
export function SiteLine({ language, size }: { language: SeoLanguage; size: number }) {
  const line = boardLine(language);
  return (
    <p className="vw-line" style={{ fontSize: fitted(line, size, 40) }}>
      {line}
    </p>
  );
}

/**
 * The address, calm and in one ink (user request, 1 December 2026: the red capitals looked like a spelling mistake):
 * the name „LittleStepsToGrow“ dark, its capitals alone telling the words apart, „www.“ and „.com“ softer round it, all
 * of it on a soft round band of highlighter as a child's crayon would draw it; the tracks walk in under its start at `t`.
 * `short` leaves „www.“ out (the intro's covers, user request, 2 December 2026: the name reads sooner without it).
 */
export function SiteAddress({ t, short }: { t: number; short?: boolean }) {
  return (
    <p className={short ? "vw-address vw-short" : "vw-address"}>
      <span className="vw-mark">
        {!short && <span className="vw-quiet">{BOARD_ADDRESS.slice(0, NAME_FROM)}</span>}
        <span className="vw-name">{BOARD_ADDRESS.slice(NAME_FROM, NAME_TO)}</span>
        <span className="vw-quiet">
          {BOARD_ADDRESS.slice(NAME_TO, O_AT)}
          <span className="vw-o">
            o
            <span className="vw-o-anchor">
              <Tracks t={t} />
              <img src={FOX_O} alt="" />
            </span>
          </span>
          {BOARD_ADDRESS.slice(O_AT + 1)}
        </span>
      </span>
    </p>
  );
}

/** The small red „Free“ stamp at `t` (`stampPose`): falling onto its paper, turned as a stamp is pressed on by hand. */
export function FreeStamp({ t, language }: { t: number; language: SeoLanguage }) {
  const { opacity, scale } = stampPose(t);
  return (
    <span className="vw-stamp" style={{ opacity, transform: `rotate(-8deg) scale(${scale.toFixed(4)})` }}>
      {pick(FREE, language)}
    </span>
  );
}
