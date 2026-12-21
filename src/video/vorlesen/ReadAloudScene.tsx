import { type ReactElement, useLayoutEffect, useRef } from "react";
import { Logo } from "@/components/Logo";
import { pick } from "@/lib/language";
import { CANVAS } from "../canvas";
import { BOOK_INTRO_PICTURES, BookIntroScene } from "../intro/BookIntroScene";
import { introVideo } from "../intro/videos";
import { PINBOARD_PICTURES, PinboardScene } from "../outro/PinboardScene";
import type { ReadAloudBook } from "./books";
import { type PageLook, PAPER, pagesAt, paperAt, partAt, type StoryVideo, type VideoLanguage } from "./timeline";

/** The painted picture's width at the canvas's full height (the books' pictures are 4 : 3). */
const PICTURE_WIDTH = (CANVAS.height * 4) / 3;

/** The room left of it and right of it, which its mirrored, softened copy fills (its own world, never a band of colour). */
const SIDE = (CANVAS.width - PICTURE_WIDTH) / 2;

/** How far the eye is from the turning page, as in the app's book (`perspective(320vw)`): it lifts without swelling past the screen. */
const PERSPECTIVE = 3.2 * CANVAS.width;

/**
 * One page filling the canvas: its painted picture at the canvas's full height in the middle, and its world going on at
 * both sides – mirrored, a little blurred and paler, so the eye stays on the middle – grown slowly towards its drift
 * point.
 */
function Page({ book, shown: look }: { book: ReadAloudBook; shown: PageLook }) {
  const url = book.pictures.get(look.id);
  if (!url) return null;
  return (
    <div className="vf-page" style={{ transform: `scale(${look.scale.toFixed(5)})`, transformOrigin: look.origin }}>
      <img className="vf-side" src={url} alt="" style={{ left: SIDE - PICTURE_WIDTH, width: PICTURE_WIDTH }} />
      <img className="vf-side" src={url} alt="" style={{ left: SIDE + PICTURE_WIDTH, width: PICTURE_WIDTH }} />
      <div className="vf-side-veil" style={{ width: SIDE }} />
      <div className="vf-side-veil vf-side-veil-right" style={{ width: SIDE }} />
      <img className="vf-picture" src={url} alt="" style={{ left: SIDE, width: PICTURE_WIDTH }} />
    </div>
  );
}

/** Slow at both ends, as a hand lifts a page and lays it down. */
const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

/**
 * The next page turning over the one lying there, as the app's book turns forward: it comes over from the right, hinged
 * at the spine on the right edge, standing edge on at first and coming down onto the page before until it lies flat –
 * lit more the flatter it lies, its shadow running ahead of its edge over the page beneath.
 */
function Turn({ book, under, over, turn }: { book: ReadAloudBook; under: PageLook; over: PageLook; turn: number }) {
  const angle = 90 * (1 - ease(Math.min(Math.max(turn, 0), 1)));
  const rad = (angle * Math.PI) / 180;
  // Where the turning page's free edge falls on the screen: its point at the canvas's width from the hinge, rotated and
  // seen through the same perspective, so the shadow beneath runs with it.
  const depth = CANVAS.width * Math.sin(rad);
  const edge = CANVAS.width - (CANVAS.width * Math.cos(rad) * PERSPECTIVE) / (PERSPECTIVE - depth);
  const lift = Math.sin(rad);
  const shadow = 80 + 320 * lift;
  return (
    <>
      <Page book={book} shown={under} />
      <div className="vf-shadow" style={{ left: edge - shadow, width: shadow, opacity: 0.45 * (1 - lift * 0.4) }} />
      {angle < 89.5 && (
        <div className="vf-leaf" style={{ transform: `perspective(${PERSPECTIVE}px) rotateY(${angle.toFixed(3)}deg)` }}>
          <Page book={book} shown={over} />
          <div className="vf-leaf-shade" style={{ opacity: 0.55 * lift }} />
        </div>
      )}
    </>
  );
}

/** The story at second `t`: the page lying there, or the next one turning over it. */
function Story({ video, t }: { video: StoryVideo; t: number }) {
  const frame = pagesAt(video, t);
  return frame.turning ? (
    <Turn book={video.book} under={frame.page} over={frame.turning.page} turn={frame.turning.turn} />
  ) : (
    <Page book={video.book} shown={frame.page} />
  );
}

/** The story's first frame, the intro's first page: one element per video, so React leaves it as it is from frame to frame. */
const firstFrames = new WeakMap<StoryVideo, ReactElement>();
function firstFrame(video: StoryVideo) {
  let frame = firstFrames.get(video);
  if (!frame) {
    frame = (
      <div className="vf-scene" style={{ width: CANVAS.width, height: CANVAS.height }}>
        <Story video={video} t={0} />
      </div>
    );
    firstFrames.set(video, frame);
  }
  return frame;
}

/**
 * One frame of the video at second `t`: the intro – the book whose first page is the story's first picture, so the
 * reading starts as it opens –, the story's pages turning one after the other, or the pin board, all in the video's
 * language, with the book's paper fading over into the pin board.
 */
export function ReadAloudScene({ t, video }: { t: number; video: StoryVideo }) {
  const at = partAt(video, t);
  const paper = paperAt(video, t);
  return (
    <div className="vf-scene" style={{ width: CANVAS.width, height: CANVAS.height }}>
      {at.part === "intro" && <BookIntroScene t={at.t} language={video.language} video={introVideo(video.book.name)} page={firstFrame(video)} />}
      {at.part === "story" && <Story video={video} t={at.t} />}
      {at.part === "outro" && <PinboardScene t={at.t} language={video.language} />}
      {paper > 0 && <div className="vf-paper" style={{ background: PAPER, opacity: paper }} />}
    </div>
  );
}

/**
 * The thumbnail (Y-16): the book's `thumbnailPage` as the video shows it (the fairy coming in at night, Tapsi waving at
 * the Kita's window), with the story's name and „read-aloud story“
 * in a band over the picture's foot in the video's language, set by code over the picture (never painted into it), and
 * the site's name small in a corner – the story's own picture, so no further picture is paid for.
 */
export function ReadAloudThumbnail({ video }: { video: StoryVideo }) {
  const [name, kind] = thumbnailWords(video.book, video.language);
  const band = useThumbnailFit();
  return (
    <div className="vf-scene vf-thumb" style={{ width: CANVAS.width, height: CANVAS.height }} dir="ltr">
      <Page book={video.book} shown={{ id: video.book.thumbnailPage, scale: 1, origin: "50% 50%" }} />
      <div ref={band} className="vf-thumb-words" dir={video.language === "ar" ? "rtl" : "ltr"}>
        <p className="vf-thumb-big" lang={video.language}>
          {name}
        </p>
        <p className="vf-thumb-kind" lang={video.language}>
          {kind}
        </p>
      </div>
      <div className="vf-thumb-logo">
        <Logo />
      </div>
    </div>
  );
}

/** The thumbnail's two words, the story's name and what the video is: the intro's cover's title, split at its „ – “. */
export function thumbnailWords(book: ReadAloudBook, language: VideoLanguage): [string, string] {
  const [name = "", kind = ""] = pick(introVideo(book.name).title, language).split(" – ");
  return [name, kind];
}

/** The thumbnail's band is at most this wide, so it keeps room on both sides of the picture in every language. */
const THUMB_BAND = 1720;

/** The band's letters as big as fits (120 px), smaller where a language's words are longer: measured in the page. */
function useThumbnailFit() {
  const band = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = band.current;
    if (!el) return;
    el.style.fontSize = "";
    const wide = el.offsetWidth;
    if (wide > THUMB_BAND) el.style.fontSize = `${Math.floor(120 * (THUMB_BAND / wide))}px`;
  });
  return band;
}

/** Every picture `book`'s video shows, so no frame shows one missing. */
export const storyPictures = (book: ReadAloudBook) => [...BOOK_INTRO_PICTURES, ...book.pictures.values(), ...PINBOARD_PICTURES];
