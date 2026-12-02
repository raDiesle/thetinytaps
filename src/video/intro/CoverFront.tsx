import type { CSSProperties } from "react";
import type { SeoLanguage } from "@/content/seo";
import { FreeStamp, fitted, SiteAddress, SiteLine } from "../SiteWords";
import pictures from "../../components/bilder/*.webp?glob";
import tidyRoom from "../../games/timer/bilder/aufraeumlied/*.webp?glob";
import "./covers.css";

// The intro book's cover in several looks to choose from (user request, 2 December 2026: the cream cover with all of
// it in one pale colour looked plain and dull – colour, the app's painted pictures, the address without „www.“). Each
// look is one still layout: only the tracks and the stamp move, as before (`BOOK_BEATS`).

/** The looks the intro's cover comes in; „schlicht“ is the first cover, kept to compare. */
export const COVER_STYLES = ["schlicht", "familien", "spielzeug", "zimmer", "himmel", "himmel-wolke", "himmel-schrift"] as const;
/** One look of the intro's cover. */
export type CoverStyle = (typeof COVER_STYLES)[number];

/** What each look is called on the intro's page. */
export const COVER_NAMES: Record<CoverStyle, string> = {
  schlicht: "Bisher (schlicht)",
  familien: "Familien-Bild auf Petrol",
  spielzeug: "Spielzeug-Chaos auf Koralle",
  zimmer: "Unaufgeräumtes Zimmer",
  himmel: "Himmel mit Fuchs & Bär",
  "himmel-wolke": "Himmel, Adresse auf einer Wolke (Standard)",
  "himmel-schrift": "Himmel, Adresse in weißer Schrift",
};

/** The look every intro shows unless another is chosen: the sky with the address on a cloud (user decision, 2 December 2026). */
export const DEFAULT_COVER: CoverStyle = "himmel-wolke";

/** A cloud in the sky cover's sky: where it starts (px of the cover), how big, how fast it drifts and when it bobs. */
export interface SkyCloud {
  x: number;
  y: number;
  scale: number;
  /** Px a second to the right: a smaller cloud lies further back and drifts slower. */
  speed: number;
  /** Where in its slow rise and fall it starts, in radians, so the clouds never bob together. */
  phase: number;
}

/**
 * The sky cover's clouds (user request, 2 December 2026: the intro a little livelier, the clouds moving very slightly).
 * Far apart from each other and in the sky the words leave free, so none drifts into another or behind a word within
 * the intro's seconds.
 */
export const SKY_CLOUDS: readonly SkyCloud[] = [
  { x: 300, y: 90, scale: 1, speed: 9, phase: 0 },
  { x: 1180, y: 70, scale: 0.8, speed: 6.5, phase: 4.2 },
  { x: 70, y: 300, scale: 0.5, speed: 4, phase: 2.1 },
  { x: 1230, y: 330, scale: 0.45, speed: 3.5, phase: 5.3 },
];

/** How far a cloud has drifted at second `t`: steadily sideways and a few px up and down, as a function of its second. */
export function cloudDrift(cloud: SkyCloud, t: number) {
  return { dx: cloud.speed * t, dy: 3 * cloud.scale * Math.sin((2 * Math.PI * t) / 5 + cloud.phase) };
}

/** The look a `?variante=` names, else the default one. */
export const coverStyle = (id: string | null | undefined): CoverStyle => COVER_STYLES.find((style) => style === id) ?? DEFAULT_COVER;

const FAMILIES = pictures["buch-cover.webp"]!;
const FOXES = pictures["buch-fuechse.webp"]!;
const BEARS = pictures["buch-baeren.webp"]!;
const ROOM = tidyRoom["zimmer.webp"]!;
const toy = (name: string) => tidyRoom[`spielzeug-${name}.webp`]!;

/** A toy lying about: which picture, where (its middle, in px of the cover), how big and how turned. */
interface Toy {
  name: string;
  x: number;
  y: number;
  size: number;
  turn: number;
}

/** The toys round the coral cover's label, as if left lying all round it. */
const TOYS_ROUND: readonly Toy[] = [
  { name: "basket-0", x: 190, y: 140, size: 190, turn: -8 },
  { name: "bed-0", x: 400, y: 110, size: 170, turn: 10 },
  { name: "box-2", x: 1060, y: 105, size: 160, turn: -12 },
  { name: "shelf-0", x: 1290, y: 135, size: 175, turn: 9 },
  { name: "garage-1", x: 175, y: 420, size: 200, turn: 6 },
  { name: "bed-1", x: 1310, y: 420, size: 180, turn: -7 },
  { name: "garage-0", x: 210, y: 700, size: 210, turn: -5 },
  { name: "basket-1", x: 430, y: 745, size: 150, turn: 12 },
  { name: "shelf-3", x: 1020, y: 745, size: 160, turn: -14 },
  { name: "box-0", x: 1290, y: 700, size: 170, turn: 8 },
];

/** The toys lying about on the room's rug, waiting to be tidied. */
const TOYS_ON_RUG: readonly Toy[] = [
  { name: "basket-0", x: 230, y: 735, size: 150, turn: -10 },
  { name: "garage-0", x: 470, y: 760, size: 170, turn: 6 },
  { name: "bed-0", x: 690, y: 720, size: 130, turn: -6 },
  { name: "box-1", x: 880, y: 760, size: 120, turn: 14 },
  { name: "shelf-1", x: 1060, y: 735, size: 130, turn: -12 },
  { name: "basket-2", x: 1250, y: 760, size: 130, turn: 0 },
  { name: "garage-2", x: 1370, y: 640, size: 140, turn: -8 },
  { name: "bed-3", x: 170, y: 640, size: 110, turn: 10 },
];

/** Every picture the covers show, so the intro waits until they are decoded. */
export const COVER_PICTURES = [FAMILIES, FOXES, BEARS, ROOM, ...new Set([...TOYS_ROUND, ...TOYS_ON_RUG].map((t) => toy(t.name)))];

function Toys({ toys }: { toys: readonly Toy[] }) {
  return toys.map((t) => (
    <img
      key={`${t.name}-${t.x}`}
      className="vi-cv-toy"
      src={toy(t.name)}
      alt=""
      style={{ left: t.x - t.size / 2, top: t.y - t.size / 2, width: t.size, height: t.size, transform: `rotate(${t.turn}deg)` }}
    />
  ));
}

/** The video's name split into what it is and how long („Aufräumlied“, „5 Minuten“). */
function titleParts(title: string) {
  const [main, ...rest] = title.split(" – ");
  return { main: main ?? title, sub: rest.join(" – ") };
}

/** The video's name big and its length on a round badge under it. */
function Title({ title, size, room }: { title: string; size: number; room: number }) {
  const { main, sub } = titleParts(title);
  return (
    <div className="vi-cv-title">
      <p className="vi-cv-main" dir="auto" style={{ fontSize: fitted(main, size, room) }}>
        {main}
      </p>
      {sub && (
        <p className="vi-cv-sub" dir="auto">
          {sub}
        </p>
      )}
    </div>
  );
}

/**
 * The front of the intro book's cover at second `t` in the look `style`, with the site's words in `language` and
 * `title`, what the video shows.
 */
export function CoverFront({ style, t, language, title }: { style: CoverStyle; t: number; language: SeoLanguage; title: string }) {
  if (style === "schlicht")
    return (
      <div className="vi-big-front">
        <div className="vi-big-words">
          <SiteLine language={language} size={36} />
          <SiteAddress t={t} />
          <p className="vi-big-video" dir="auto" style={{ fontSize: fitted(title, 58, 30) }}>
            {title}
          </p>
        </div>
        <FreeStamp t={t} language={language} />
      </div>
    );
  if (style === "familien")
    return (
      <div className="vi-big-front vi-cv vi-cv-familien">
        <div className="vi-cv-photo">
          <img src={FAMILIES} alt="" />
          <FreeStamp t={t} language={language} />
        </div>
        <div className="vi-cv-side">
          <SiteLine language={language} size={30} />
          <Title title={title} size={130} room={9} />
        </div>
        <div className="vi-cv-ribbon">
          <SiteAddress t={t} short />
        </div>
      </div>
    );
  if (style === "spielzeug")
    return (
      <div className="vi-big-front vi-cv vi-cv-spielzeug">
        <Toys toys={TOYS_ROUND} />
        <div className="vi-cv-label">
          <SiteLine language={language} size={30} />
          <Title title={title} size={124} room={11} />
          <SiteAddress t={t} short />
          <FreeStamp t={t} language={language} />
        </div>
      </div>
    );
  if (style === "zimmer")
    return (
      <div className="vi-big-front vi-cv vi-cv-zimmer">
        <img className="vi-cv-room" src={ROOM} alt="" />
        <Toys toys={TOYS_ON_RUG} />
        <div className="vi-cv-poster">
          <SiteLine language={language} size={28} />
          <Title title={title} size={116} room={11} />
          <FreeStamp t={t} language={language} />
        </div>
        <div className="vi-cv-ribbon">
          <SiteAddress t={t} short />
        </div>
      </div>
    );
  // The sky in three ways to set the address (user request, 2 December 2026: the white band was narrower than the
  // address, so its letters stood out over its ends): on a white band round it, on a cloud, or in white letters alone.
  const look = style === "himmel-wolke" ? "vi-cv-on-cloud" : style === "himmel-schrift" ? "vi-cv-on-sky" : "vi-cv-on-band";
  return (
    <div className={`vi-big-front vi-cv vi-cv-himmel ${look}`}>
      <div className="vi-cv-sun" />
      {SKY_CLOUDS.map((cloud, index) => {
        const { dx, dy } = cloudDrift(cloud, t);
        const style = { "--x": `${cloud.x}px`, "--y": `${cloud.y}px`, "--s": cloud.scale, "--dx": `${dx.toFixed(2)}px`, "--dy": `${dy.toFixed(2)}px` };
        return <div key={index} className="vi-cv-cloud" style={style as CSSProperties} />;
      })}
      <div className="vi-cv-hill" />
      <img className="vi-cv-foxes" src={FOXES} alt="" />
      <img className="vi-cv-bears" src={BEARS} alt="" />
      <div className="vi-cv-sky-words">
        <SiteLine language={language} size={30} />
        <Title title={title} size={136} room={11} />
      </div>
      <div className="vi-cv-address-row">
        <div className="vi-cv-address-paper">
          {style === "himmel-wolke" && <span className="vi-cv-puffs" aria-hidden />}
          <SiteAddress t={t} short />
          <FreeStamp t={t} language={language} />
        </div>
      </div>
    </div>
  );
}
