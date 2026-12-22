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
 * switched on, and only then does it look over the screen, twice a second and in every frame while something scrolls.
 * A label sits at its picture's own corner and scrolls with it (`labelEdge`).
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

/** A box on the screen, in px from its top left corner. */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * Where a picture's label goes on one axis: at the picture's own far edge, so it scrolls with the picture. Where that
 * edge lies beyond what shows (`clipEnd`), a picture reaching over both ends (a game's picture bigger than its screen)
 * keeps its label at the edge of what shows, while one merely scrolled partly out has none until its edge comes in –
 * never a label held at the edge of a scrolling menu while its picture moves on (user feedback, 22 December 2026).
 */
export function labelEdge(start: number, end: number, clipStart: number, clipEnd: number): number | undefined {
  if (end <= clipEnd) return end;
  return start <= clipStart ? clipEnd : undefined;
}

/**
 * The part of the screen an element can show in: the window, cut by every box above it that clips or scrolls. The
 * body's overflow is the window's (its own box may be 0 px high while everything in it is fixed), so the walk ends there.
 */
function clipOf(element: Element | null, clips: Map<Element, Box>): Box {
  if (!element || element === document.body || element === document.documentElement) return { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
  const known = clips.get(element);
  if (known) return known;
  let clip = clipOf(element.parentElement, clips);
  const style = getComputedStyle(element);
  if (style.overflowX !== "visible" || style.overflowY !== "visible") {
    const box = element.getBoundingClientRect();
    clip = {
      left: Math.max(clip.left, box.left),
      top: Math.max(clip.top, box.top),
      right: Math.min(clip.right, box.right),
      bottom: Math.min(clip.bottom, box.bottom),
    };
  }
  clips.set(element, clip);
  return clip;
}

/**
 * Whether something else lies over the picture where it shows (a sheet opened over the shelf): then it gets no label,
 * which would stand over that sheet without moving with it. What lies over a picture inside its own card or drawing (a
 * name band, the drawing's other parts) a few levels up counts as the picture's own.
 */
function covered(element: Element, box: Box, clip: Box): boolean {
  const near = element.parentElement?.parentElement?.parentElement ?? element.parentElement;
  const points = [
    [(Math.max(box.left, clip.left) + Math.min(box.right, clip.right)) / 2, (Math.max(box.top, clip.top) + Math.min(box.bottom, clip.bottom)) / 2],
    [Math.min(box.right, clip.right) - 8, Math.min(box.bottom, clip.bottom) - 8],
  ];
  return points.every(([x, y]) => {
    const hit = document.elementFromPoint(x, y);
    return !!hit && !hit.contains(element) && !near?.contains(hit);
  });
}

/** The path behind an address, for the pictures this build names (the dev server's `/_src/` too). */
function pathByAddress(pictures: GalleryPicture[]): Map<string, string> {
  return new Map(pictures.filter((p) => p.kind !== "vorschau").map((p) => [new URL(p.url, location.href).pathname, p.path] as const));
}

/** The labels for the painted pictures on screen now. */
function labelsOnScreen(paths: Map<string, string>): Label[] {
  const byPlace = new Map<string, Label>();
  const clips = new Map<Element, Box>();
  for (const element of document.querySelectorAll<HTMLImageElement | SVGImageElement>("img, image")) {
    const src = element instanceof HTMLImageElement ? element.currentSrc || element.src : element.href.baseVal;
    if (!src) continue;
    const path = paths.get(new URL(src, location.href).pathname);
    if (!path) continue;
    const box = element.getBoundingClientRect();
    const clip = clipOf(element.parentElement, clips);
    if (Math.min(box.right, clip.right) - Math.max(box.left, clip.left) < MIN_SIDE) continue;
    if (Math.min(box.bottom, clip.bottom) - Math.max(box.top, clip.top) < MIN_SIDE) continue;
    const right = labelEdge(box.left, box.right, clip.left, clip.right);
    const bottom = labelEdge(box.top, box.bottom, clip.top, clip.bottom);
    if (right === undefined || bottom === undefined) continue;
    if (covered(element, box, clip)) continue;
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
    // While anything scrolls, the labels move with their pictures in every frame, not only twice a second.
    let frame = 0;
    const scrolled = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          look();
        });
    };
    addEventListener("scroll", scrolled, { capture: true, passive: true });
    addEventListener("resize", scrolled);
    return () => {
      gone = true;
      clearInterval(timer);
      cancelAnimationFrame(frame);
      removeEventListener("scroll", scrolled, { capture: true });
      removeEventListener("resize", scrolled);
    };
  }, []);
  return (
    <>
      {labels.map(({ keys, right, bottom }, index) => (
        <span
          key={`${keys.join()}:${index}`}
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
