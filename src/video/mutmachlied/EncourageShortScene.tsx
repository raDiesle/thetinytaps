import { Logo } from "@/components/Logo";
import type { SentenceId } from "@/games/encourage/content";
import { PICTURES } from "@/games/encourage/poster";
import { SHORT_CANVAS } from "../canvas";
import { SiteAddress } from "../SiteWords";
import type { EncourageShort } from "./short";
import { type PictureNow, picturesAt } from "./timeline";

/** The painted picture across the Short's whole width (the poster's pictures are 4 : 3). */
const PICTURE_HEIGHT = (SHORT_CANVAS.width * 3) / 4;

/**
 * Where the picture's top edge lies: a little above the middle, so the band over it holds the site's name below
 * YouTube's own buttons at the top, and the band under it the address above the Short's title and channel, which
 * YouTube lays over its lowest fifth.
 */
export const PICTURE_TOP = 470;

/** The picture's foot. */
export const PICTURE_BOTTOM = PICTURE_TOP + PICTURE_HEIGHT;

/**
 * One poster picture across the upright canvas: the painted picture in its middle, and its world going on above and
 * below it – the picture mirrored there, blurred and paler, so the eye stays on it (never a band of plain colour).
 */
function Painting({ id, opacity, scale }: { id: SentenceId; opacity: number; scale: number }) {
  const url = PICTURES.get(id);
  if (!url) return null;
  return (
    <div className="vm-short-layer" style={{ opacity, transform: `scale(${scale.toFixed(5)})`, transformOrigin: `50% ${PICTURE_TOP + PICTURE_HEIGHT / 2}px` }}>
      <img className="vm-short-mirror" src={url} alt="" style={{ top: PICTURE_TOP - PICTURE_HEIGHT, height: PICTURE_HEIGHT }} />
      <img className="vm-short-mirror" src={url} alt="" style={{ top: PICTURE_BOTTOM, height: PICTURE_HEIGHT }} />
      <div className="vm-short-veil vm-short-veil-top" style={{ height: PICTURE_TOP }} />
      <div className="vm-short-veil vm-short-veil-bottom" style={{ top: PICTURE_BOTTOM }} />
      <img className="vm-short-picture" src={url} alt="" style={{ top: PICTURE_TOP, height: PICTURE_HEIGHT }} />
    </div>
  );
}

/**
 * One frame of the Short at second `t`: the chorus's pictures one over the other as they fade, the site's name on its
 * paper slip above them and its address under them, both still from the first frame to the last (only the address's
 * paw tracks walk in at the start, as on the intro's cover).
 */
export function EncourageShortScene({ t, short }: { t: number; short: EncourageShort }) {
  const now: readonly PictureNow[] = picturesAt(short, t);
  return (
    <div className="vm-scene vm-short" style={{ width: SHORT_CANVAS.width, height: SHORT_CANVAS.height }} dir="ltr">
      {now.map((picture) => (
        <Painting key={picture.id} id={picture.id} opacity={picture.opacity} scale={picture.scale} />
      ))}
      <div className="vm-short-logo">
        <Logo />
      </div>
      <div className="vm-short-address" style={{ top: PICTURE_BOTTOM + 44 }}>
        <SiteAddress t={t} short />
      </div>
    </div>
  );
}
