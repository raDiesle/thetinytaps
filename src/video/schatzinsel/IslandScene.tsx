import { type ReactElement, useCallback, useLayoutEffect, useRef } from "react";
import { Logo } from "@/components/Logo";
import { pick } from "@/lib/language";
import { CANVAS } from "../canvas";
import { BOOK_INTRO_PICTURES, BookIntroScene } from "../intro/BookIntroScene";
import { introVideo } from "../intro/videos";
import { PINBOARD_PICTURES, PinboardScene } from "../outro/PinboardScene";
import type { IslandFilm } from "./film";
import { type IslandVideo, PAPER, paperAt, partAt, THUMBNAIL_AT, VIDEO_NAME, type VideoLanguage } from "./timeline";

/** An element made outside React (the film, its still), put into the page as it is. */
function Placed({ element }: { element: HTMLElement }) {
  const place = useCallback((box: HTMLDivElement | null) => box?.replaceChildren(element), [element]);
  return <div className="vs-placed" ref={place} />;
}

/** The story at second `t`: the film draws it before the frame is photographed. */
function Story({ film, t }: { film: IslandFilm; t: number }) {
  useLayoutEffect(() => film.show(t), [film, t]);
  return <Placed element={film.element} />;
}

/** The story's first frame, the intro's first page: one element per film, so React leaves it as it is from frame to frame. */
const firstFrames = new WeakMap<IslandFilm, ReactElement>();
function firstFrame(film: IslandFilm) {
  let frame = firstFrames.get(film);
  if (!frame) {
    frame = (
      <div className="vs-scene" style={{ width: CANVAS.width, height: CANVAS.height }}>
        <Placed element={film.first} />
      </div>
    );
    firstFrames.set(film, frame);
  }
  return frame;
}

/**
 * One frame of the video at second `t`: the intro – the book whose first page is the story's first picture –, the story
 * as the game plays it, or the pin board, all in the video's language, with the book's paper fading over into the board.
 */
export function IslandScene({ t, video, film }: { t: number; video: IslandVideo; film: IslandFilm }) {
  const at = partAt(video, t);
  const paper = paperAt(video, t);
  return (
    <div className="vs-scene" style={{ width: CANVAS.width, height: CANVAS.height }}>
      {at.part === "intro" && <BookIntroScene t={at.t} language={video.language} video={introVideo(VIDEO_NAME)} page={firstFrame(film)} />}
      {at.part === "story" && <Story film={film} t={at.t} />}
      {at.part === "outro" && <PinboardScene t={at.t} language={video.language} />}
      {paper > 0 && <div className="vs-paper" style={{ background: PAPER, opacity: paper }} />}
    </div>
  );
}

/** The thumbnail's two words, the story's name and what the video is: the intro's cover's title, split at its „ – “. */
export function thumbnailWords(language: VideoLanguage): [string, string] {
  const [name = "", kind = ""] = pick(introVideo(VIDEO_NAME).title, language).split(" – ");
  return [name, kind];
}

/** The thumbnail's band is at most this wide, left of the child figure's box. */
const THUMB_BAND = 1380;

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

/**
 * The thumbnail (Y-16): Tapsi waving to Kiki with the child figure doing it along, as the story's card shows it, with
 * the story's name and what it is in a band over the picture's foot in the video's language, and the site's name small
 * in a corner.
 */
export function IslandThumbnail({ video, film }: { video: IslandVideo; film: IslandFilm }) {
  const [name, kind] = thumbnailWords(video.language);
  const band = useThumbnailFit();
  return (
    <div className="vs-scene" style={{ width: CANVAS.width, height: CANVAS.height }} dir="ltr">
      <Story film={film} t={THUMBNAIL_AT} />
      <div ref={band} className="vs-thumb-words" dir={video.language === "ar" ? "rtl" : "ltr"}>
        <p className="vs-thumb-big" lang={video.language}>
          {name}
        </p>
        <p className="vs-thumb-kind" lang={video.language}>
          {kind}
        </p>
      </div>
      <div className="vs-thumb-logo">
        <Logo />
      </div>
    </div>
  );
}

/** Every picture the video shows besides the story's own, so no frame shows one missing. */
export const ISLAND_VIDEO_PICTURES = [...BOOK_INTRO_PICTURES, ...PINBOARD_PICTURES];
