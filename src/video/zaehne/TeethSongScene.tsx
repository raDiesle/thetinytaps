import { type ReactElement, useLayoutEffect, useRef } from "react";
import { Logo } from "@/components/Logo";
import { pick } from "@/lib/language";
import { CANVAS } from "../canvas";
import { BOOK_INTRO_PICTURES, BookIntroScene } from "../intro/BookIntroScene";
import { introVideo } from "../intro/videos";
import { PINBOARD_PICTURES, PinboardScene } from "../outro/PinboardScene";
import { RoutinePart } from "./RoutinePart";
import { PAPER, paperAt, partAt, type TeethVideo, type VideoLanguage } from "./timeline";

/** The book on the intro: this video's name on its cover. */
const INTRO = introVideo("zaehne");

/** The routine's first frame, the intro's first page: one element per video, so React leaves it as it is from frame to frame. */
const firstFrames = new WeakMap<TeethVideo, ReactElement>();
function firstFrame(video: TeethVideo) {
  let frame = firstFrames.get(video);
  if (!frame) {
    frame = <RoutinePart ms={0} video={video} />;
    firstFrames.set(video, frame);
  }
  return frame;
}

/**
 * One frame of the video at second `t`: the intro – the book whose first page is the story's first frame –, the
 * routine as the game plays it, or the pin board, all in the video's language, with the book's paper fading over into
 * the pin board.
 */
export function TeethSongScene({ t, video }: { t: number; video: TeethVideo }) {
  const at = partAt(video, t);
  const paper = paperAt(video, t);
  return (
    <div className="vz-scene" style={{ width: CANVAS.width, height: CANVAS.height }}>
      {at.part === "intro" && <BookIntroScene t={at.t} language={video.language} video={INTRO} page={firstFrame(video)} />}
      {at.part === "routine" && <RoutinePart ms={Math.round(at.t * 1000)} video={video} />}
      {at.part === "outro" && <PinboardScene t={at.t} language={video.language} />}
      {paper > 0 && <div className="vz-paper" style={{ background: PAPER, opacity: paper }} />}
    </div>
  );
}

/** The moment the thumbnail shows, in ms after the brushing began: in the fourth step, the front teeth brushed in the mirror. */
export const THUMBNAIL_BRUSHED_MS = 3_000;

/**
 * The thumbnail (Y-16): a moment of the brushing in the mirror – the game's own picture, so no Gemini picture is paid
 * for – with the song's name in a band over it in the video's language, set by code (never painted into it), and the
 * site's name small in a corner.
 */
export function TeethSongThumbnail({ video }: { video: TeethVideo }) {
  const name = pick(INTRO.title, video.language);
  const band = useThumbnailFit();
  const ms = video.routine.steps[3] + THUMBNAIL_BRUSHED_MS;
  return (
    <div className="vz-scene vz-thumb" style={{ width: CANVAS.width, height: CANVAS.height }} dir="ltr">
      <RoutinePart ms={ms} video={video} />
      <div ref={band} className="vz-thumb-words" dir={video.language === "ar" ? "rtl" : "ltr"}>
        <p lang={video.language}>{name}</p>
      </div>
      <div className="vz-thumb-logo">
        <Logo />
      </div>
    </div>
  );
}

/** The thumbnail's band is at most this wide, so it keeps room on both sides of the picture in every language. */
const THUMB_BAND = 1720;

/** Sets the band's letters at 150 px, smaller where a language's words are longer: measured in the page. */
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

/** The thumbnail's words in `language`: the cover's title. */
export const thumbnailName = (language: VideoLanguage) => pick(INTRO.title, language);

/** Every picture the video shows, so no frame shows one missing. */
export const TEETH_SONG_VIDEO_PICTURES = [...BOOK_INTRO_PICTURES, ...PINBOARD_PICTURES];
