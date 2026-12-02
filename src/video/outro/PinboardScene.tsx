import type { CSSProperties } from "react";
import { FOX_O } from "@/components/Logo";
import type { SeoLanguage } from "@/content/seo";
import { pick } from "@/lib/language";
import { CANVAS } from "../canvas";
import { FreeStamp, fitted, SiteAddress, SiteLine } from "../SiteWords";
import { PINBOARD, type PinnedPhoto, photoWord } from "./content";
import { FLAT, FRAME, NOTE, PHOTO, PIN_COLORS, PIN_SLOTS, type PressPose, type Slot, TAPE_COLORS, TAPED } from "./pinboard";

/** A thing pressed onto the board at `slot`, `width` × `height`, as `pose` says: higher, it is bigger and its shadow longer. */
function pressedStyle(slot: Slot, width: number, height: number, pose: PressPose): CSSProperties {
  return {
    left: slot.x - width / 2,
    top: slot.y - height / 2,
    width,
    height,
    opacity: pose.opacity,
    transform: `translateY(${(-24 * pose.lift).toFixed(1)}px) rotate(${slot.turn}deg) scale(${pose.scale.toFixed(4)})`,
    "--lift": pose.lift.toFixed(3),
  } as CSSProperties;
}

/** A pushpin seen from above: a round coloured head with light on it, its shadow falling to the lower right; `left` is where it goes through its paper. */
function Pin({ color, pose, left = "50%" }: { color: string; pose: PressPose; left?: string }) {
  if (pose.pin <= 0) return null;
  return (
    <svg
      className="vp-pin"
      viewBox="-30 -30 60 60"
      aria-hidden
      style={{ left, opacity: Math.min(1, pose.pin * 4), transform: `translate(-50%, -50%) scale(${(1.7 - 0.7 * pose.pin).toFixed(3)})` }}
    >
      <ellipse cx={7 + 6 * (1 - pose.pin)} cy={9 + 6 * (1 - pose.pin)} rx="15" ry="13" fill="#2a17083d" />
      <circle r="15" fill={color} />
      <circle r="15" fill="url(#vp-pin-shade)" />
      <ellipse cx="-5" cy="-6" rx="5.5" ry="4" fill="#ffffffb3" />
    </svg>
  );
}

/**
 * A strip of washi tape holding a photo or the sheet: see-through coloured paper with fine stripes and torn ends, at
 * the top's middle or across a top corner (`at`).
 */
function Tape({ color, turn, at = "top" }: { color: string; turn: number; at?: "top" | "left" | "right" }) {
  return (
    <span className={`vp-tape vp-tape-${at}`} aria-hidden style={{ "--tape": color, transform: `translate(-50%, -50%) rotate(${turn}deg)` } as CSSProperties} />
  );
}

/** A photo's picture: whole, or only the part `crop` names (a page's sofa, not the whole room). */
function PhotoPicture({ photo }: { photo: PinnedPhoto }) {
  const { width, height } = PHOTO.picture;
  if (!photo.crop) return <img src={photo.picture} alt="" style={{ width, height }} />;
  const { x, y, width: w } = photo.crop;
  const scale = width / w;
  return (
    <span className="vp-crop" style={{ width, height }}>
      <img src={photo.picture} alt="" style={{ width: photo.crop.of * scale, left: -x * scale, top: -y * scale }} />
    </span>
  );
}

/**
 * One frame of the outro „Pinnwand“ at second `t` (user requests, 27 and 28 November 2026): a cork board filling the
 * picture with every game's photo pinned on it, each in a white frame with a word for what it is, and in the middle a
 * sheet torn from a spiral pad, taped on, with what the site holds over the address and Papa Fox and his child sitting
 * on the o of „.com“ and the address marked with a highlighter – all of it there from the first frame. Only a short
 * stretch of paw tracks walks in under the address's start and a small red „Free“ stamp comes down into the sheet's corner
 * (user requests, 29 November 2026) – one picture to take in, its words in `language`.
 */
export function PinboardScene({ t, language }: { t: number; language: SeoLanguage }) {
  return (
    <div className="vi-scene vp-scene" style={{ width: CANVAS.width, height: CANVAS.height }}>
      <svg width="0" height="0" aria-hidden className="vp-defs">
        <radialGradient id="vp-pin-shade" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </radialGradient>
      </svg>
      <div className="vp-cork" />
      {PINBOARD.map((photo, k) => (
        <div key={photo.href} className="vp-photo" style={pressedStyle(PIN_SLOTS[k]!, FRAME.width, FRAME.height, FLAT)}>
          <PhotoPicture photo={pictureIn(photo, language)} />
          <p className="vp-word" style={{ fontSize: fitted(pick(photoWord(photo), language), 34, 15) }}>
            {pick(photoWord(photo), language)}
          </p>
          {TAPED.has(k) ? (
            <Tape color={TAPE_COLORS[k % TAPE_COLORS.length]!} turn={k % 2 ? 5 : -6} />
          ) : (
            <Pin color={PIN_COLORS[k % PIN_COLORS.length]!} pose={FLAT} />
          )}
        </div>
      ))}
      <div className="vp-note" style={pressedStyle(NOTE, NOTE.width, NOTE.height, FLAT)}>
        <div className="vp-note-holes" />
        <SiteLine language={language} size={28} />
        <SiteAddress t={t} short />
        <FreeStamp t={t} language={language} />
        <Tape color={TAPE_COLORS[0]} turn={-38} at="left" />
        <Tape color={TAPE_COLORS[1]} turn={36} at="right" />
      </div>
    </div>
  );
}

/** A photo with its picture in `language`, where its picture has words in it (Gefühle's page with its choices). */
const pictureIn = (photo: PinnedPhoto, language: SeoLanguage): PinnedPhoto =>
  photo.byLanguage ? { ...photo, picture: photo.byLanguage[language] ?? photo.picture } : photo;

/** Every picture this outro shows, so it can wait until all are decoded before its first frame. */
export const PINBOARD_PICTURES = [...PINBOARD.flatMap((photo) => [photo.picture, ...Object.values(photo.byLanguage ?? {})]), FOX_O].filter(
  (url): url is string => !!url,
);
