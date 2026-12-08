import { type ReactElement, useLayoutEffect, useRef } from "react";
import { Logo } from "@/components/Logo";
import type { SentenceId } from "@/games/encourage/content";
import { PICTURES } from "@/games/encourage/poster";
import { pick } from "@/lib/language";
import { CANVAS } from "../canvas";
import { BOOK_INTRO_PICTURES, BookIntroScene } from "../intro/BookIntroScene";
import { introVideo } from "../intro/videos";
import { PINBOARD_PICTURES, PinboardScene } from "../outro/PinboardScene";
import { type EncourageVideo, PAPER, type PictureNow, paperAt, partAt, picturesAt, type SongLanguage, VIDEO_NAME } from "./timeline";

/** The painted picture's width at the canvas's full height (the poster's pictures are 4 : 3). */
const PICTURE_WIDTH = (CANVAS.height * 4) / 3;

/** The room left of it and right of it, which its mirrored, softened copy fills (its own world, never a band of colour). */
const SIDE = (CANVAS.width - PICTURE_WIDTH) / 2;

/**
 * One poster picture filling the canvas: the painted picture at the canvas's full height in the middle, and its world
 * going on at both sides – the picture mirrored there, a little blurred and paler, so the eye stays on the middle.
 */
function Painting({ id, opacity = 1, scale = 1 }: { id: SentenceId; opacity?: number; scale?: number }) {
  const url = PICTURES.get(id);
  if (!url) return null;
  return (
    <div className="vm-layer" style={{ opacity, transform: `scale(${scale.toFixed(5)})` }}>
      <img className="vm-side vm-side-left" src={url} alt="" style={{ left: SIDE - PICTURE_WIDTH, width: PICTURE_WIDTH }} />
      <img className="vm-side vm-side-right" src={url} alt="" style={{ left: SIDE + PICTURE_WIDTH, width: PICTURE_WIDTH }} />
      <div className="vm-side-veil" style={{ width: SIDE }} />
      <div className="vm-side-veil vm-side-veil-right" style={{ width: SIDE }} />
      <img className="vm-picture" src={url} alt="" style={{ left: SIDE, width: PICTURE_WIDTH }} />
    </div>
  );
}

/** The pictures at a second of the song, the one fading in over the one before. */
function Pictures({ now }: { now: readonly PictureNow[] }) {
  return (
    <>
      {now.map((picture) => (
        <Painting key={picture.id} id={picture.id} opacity={picture.opacity} scale={picture.scale} />
      ))}
    </>
  );
}

/** The song's first frame, the intro's first page: one element per video, so React leaves it as it is from frame to frame. */
const firstFrames = new WeakMap<EncourageVideo, ReactElement>();
function firstFrame(video: EncourageVideo) {
  let frame = firstFrames.get(video);
  if (!frame) {
    frame = (
      <div className="vm-scene" style={{ width: CANVAS.width, height: CANVAS.height }}>
        <Pictures now={picturesAt(video, 0)} />
      </div>
    );
    firstFrames.set(video, frame);
  }
  return frame;
}

/**
 * One frame of the video at second `t`: the intro – the book whose first page is the song's first picture, so the song
 * starts as it opens –, the poster's pictures along the song, or the pin board, all in the video's language, with the
 * book's paper fading over into the pin board.
 */
export function EncourageSongScene({ t, video }: { t: number; video: EncourageVideo }) {
  const at = partAt(video, t);
  const paper = paperAt(video, t);
  return (
    <div className="vm-scene" style={{ width: CANVAS.width, height: CANVAS.height }}>
      {at.part === "intro" && <BookIntroScene t={at.t} language={video.language} video={introVideo(VIDEO_NAME)} page={firstFrame(video)} />}
      {at.part === "song" && <Pictures now={picturesAt(video, at.t)} />}
      {at.part === "outro" && <PinboardScene t={at.t} language={video.language} />}
      {paper > 0 && <div className="vm-paper" style={{ background: PAPER, opacity: paper }} />}
    </div>
  );
}

/** The picture the thumbnail shows: the chorus's hug, „I love you as you are“. */
export const THUMBNAIL_PICTURE: SentenceId = "love";

/**
 * The thumbnail (Y-16): the chorus's hug as the video shows it, with the song's name and „Mutmach-Lied“ in a band over
 * the picture's foot in the video's language, set by code over the picture (never painted into it), and the name small
 * in a corner – the poster's own picture, so no further picture is paid for.
 */
export function EncourageSongThumbnail({ video }: { video: EncourageVideo }) {
  const [name, kind] = thumbnailWords(video.language);
  const band = useThumbnailFit();
  return (
    <div className="vm-scene vm-thumb" style={{ width: CANVAS.width, height: CANVAS.height }} dir="ltr">
      <Painting id={THUMBNAIL_PICTURE} />
      <div ref={band} className="vm-thumb-words" dir={video.language === "ar" ? "rtl" : "ltr"}>
        <p className="vm-thumb-big" lang={video.language}>
          {name}
        </p>
        <p className="vm-thumb-kind" lang={video.language}>
          {kind}
        </p>
      </div>
      <div className="vm-thumb-logo">
        <Logo />
      </div>
    </div>
  );
}

/** The thumbnail's two words, the song's name and what it is: the intro's cover's title, split at its „ – “. */
export function thumbnailWords(language: SongLanguage): [string, string] {
  const [name = "", kind = ""] = pick(introVideo(VIDEO_NAME).title, language).split(" – ");
  return [name, kind];
}

/** The thumbnail's band is at most this wide, so it keeps room on both sides of the picture in every language. */
const THUMB_BAND = 1720;

/** The band's letters as big as fits (150 px), smaller where a language's words are longer: measured in the page. */
function useThumbnailFit() {
  const band = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = band.current;
    if (!el) return;
    el.style.fontSize = "";
    const wide = el.offsetWidth;
    if (wide > THUMB_BAND) el.style.fontSize = `${Math.floor(150 * (THUMB_BAND / wide))}px`;
  });
  return band;
}

/** Every picture the video shows, so no frame shows one missing. */
export const ENCOURAGE_SONG_VIDEO_PICTURES = [...BOOK_INTRO_PICTURES, ...PICTURES.values(), ...PINBOARD_PICTURES];
