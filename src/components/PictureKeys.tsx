import { useEffect, useRef, useState } from "react";
import type { GalleryPicture } from "@/content/pictureGallery";
import { lazyPart } from "@/lib/lazyPart";
import { pictureKey, pictureKeysShown } from "@/lib/pictureKey";
import { useStore } from "@/lib/store";
import { useTimers } from "@/lib/timers";
import "./pictureKeys.css";

/*
 * The picture keys on screen (`src/lib/pictureKey.ts`): while switched on, every painted picture showing gets its key
 * in its bottom right corner, so feedback can name it alone. A grown-ups' tool like /management/, so its few words are
 * German. Nothing of it runs while switched off: the list of every picture (`allPictures`) loads only once the keys are
 * switched on, and only then does it look over the screen, twice a second.
 */

/** Every picture file by its address on this server, read only while the keys show. */
const pictureList = lazyPart(() => import("@/content/pictureGallery").then(({ allPictures }) => allPictures()));

/** How often the labels follow the pictures. */
const LOOK_MS = 400;

/** A picture smaller than this on screen (a sticker on a button, a tiny icon) gets no label. */
const MIN_SIDE = 40;

/** How long „Bildschlüssel an“ / „aus“ stays after the switch. */
const TOLD_MS = 1600;

/** One label: the keys of the pictures lying on one place of the screen, its bottom right corner there. */
interface Label {
  keys: string[];
  right: number;
  bottom: number;
}

/** The path behind an address, for the pictures this build names (the dev server's `/_src/` too). */
function pathByAddress(pictures: GalleryPicture[]): Map<string, string> {
  return new Map(pictures.filter((p) => p.kind !== "vorschau").map((p) => [new URL(p.url, location.href).pathname, p.path] as const));
}

/** The labels for the painted pictures on screen now. */
function labelsOnScreen(paths: Map<string, string>): Label[] {
  const width = innerWidth;
  const height = innerHeight;
  const byPlace = new Map<string, Label>();
  for (const element of document.querySelectorAll<HTMLImageElement | SVGImageElement>("img, image")) {
    const src = element instanceof HTMLImageElement ? element.currentSrc || element.src : element.href.baseVal;
    if (!src) continue;
    const path = paths.get(new URL(src, location.href).pathname);
    if (!path) continue;
    const box = element.getBoundingClientRect();
    const right = Math.min(box.right, width);
    const bottom = Math.min(box.bottom, height);
    if (right - Math.max(box.left, 0) < MIN_SIDE || bottom - Math.max(box.top, 0) < MIN_SIDE) continue;
    if ((element as Element & { checkVisibility?: (o: object) => boolean }).checkVisibility?.({ visibilityProperty: true }) === false) continue;
    // Frames fading over each other lie on one place: one label names them all.
    const place = `${Math.round(right / 8)}:${Math.round(bottom / 8)}`;
    const label = byPlace.get(place) ?? { keys: [], right, bottom };
    const key = pictureKey(path);
    if (!label.keys.includes(key)) label.keys.push(key);
    byPlace.set(place, label);
  }
  return [...byPlace.values()];
}

/** The labels, following the pictures while the keys show. */
function KeyLabels() {
  const [labels, setLabels] = useState<Label[]>([]);
  useEffect(() => {
    let paths: Map<string, string> | undefined;
    let gone = false;
    pictureList.load().then(
      (pictures) => {
        if (!gone) paths = pathByAddress(pictures);
      },
      () => {},
    );
    const look = () => paths && setLabels(labelsOnScreen(paths));
    const timer = setInterval(look, LOOK_MS);
    return () => {
      gone = true;
      clearInterval(timer);
    };
  }, []);
  return (
    <>
      {labels.map(({ keys, right, bottom }) => (
        <span
          key={`${right}:${bottom}`}
          className="picture-key"
          style={{ right: Math.max(innerWidth - right, 0) + 4, bottom: Math.max(innerHeight - bottom, 0) + 4 }}
        >
          {keys.join(" · ")}
        </span>
      ))}
    </>
  );
}

/**
 * Mounted once beside the app (`index.tsx`): the keys while switched on, and for a moment after each switch a slip
 * saying what it did.
 */
export function PictureKeys() {
  const shown = useStore(pictureKeysShown);
  const [told, setTold] = useState(false);
  const before = useRef(shown);
  const { later, clearAll } = useTimers();
  useEffect(() => {
    if (before.current === shown) return;
    before.current = shown;
    clearAll();
    setTold(true);
    later(() => setTold(false), TOLD_MS);
  }, [shown, later, clearAll]);
  return (
    <>
      {shown && <KeyLabels />}
      {told && (
        <span className="picture-key picture-key-told" role="status">
          {shown ? "🔑 Bildschlüssel an" : "🔑 Bildschlüssel aus"}
        </span>
      )}
    </>
  );
}
