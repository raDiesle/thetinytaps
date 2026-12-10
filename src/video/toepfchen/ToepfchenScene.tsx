import { type ReactElement, useLayoutEffect, useRef } from "react";
import { Logo } from "@/components/Logo";
import { scenePicture, TAPSI } from "@/games/potty/content";
import { framesFor } from "@/games/potty/images";
import { pick } from "@/lib/language";
import { CANVAS } from "../canvas";
import { BOOK_INTRO_PICTURES, BookIntroScene } from "../intro/BookIntroScene";
import { introVideo } from "../intro/videos";
import { PINBOARD_PICTURES, PinboardScene } from "../outro/PinboardScene";
import { PottyFrame } from "./PottyFrame";
import { PAPER, paperAt, partAt, type PottyVideo } from "./timeline";

/** The book on the intro: this video's name on its cover. */
const INTRO = introVideo("toepfchen");

/** The story's first frame, the intro's first page: one element per video, so React leaves it as it is from frame to frame. */
const firstFrames = new WeakMap<PottyVideo, ReactElement>();
function firstFrame(video: PottyVideo) {
  let frame = firstFrames.get(video);
  if (!frame) {
    frame = <PottyFrame ms={0} video={video} />;
    firstFrames.set(video, frame);
  }
  return frame;
}

/**
 * One frame of the video at second `t`: the intro – the book whose first page is the story's first frame –, the story
 * as the game plays it, or the pin board, all in the video's language, with the book's paper fading over into the pin
 * board.
 */
export function ToepfchenScene({ t, video }: { t: number; video: PottyVideo }) {
  const at = partAt(video, t);
  const paper = paperAt(video, t);
  return (
    <div className="vp-scene" style={{ width: CANVAS.width, height: CANVAS.height }}>
      {at.part === "intro" && <BookIntroScene t={at.t} language={video.language} video={INTRO} page={firstFrame(video)} />}
      {at.part === "story" && <PottyFrame ms={Math.round(at.t * 1000)} video={video} />}
      {at.part === "outro" && <PinboardScene t={at.t} language={video.language} />}
      {paper > 0 && <div className="vp-paper" style={{ background: PAPER, opacity: paper }} />}
    </div>
  );
}

/** The moment the thumbnail shows, in ms after the party began: Mama, Papa and Tapsi celebrating, the picture settled. */
export const THUMBNAIL_PARTY_MS = 1_500;

/**
 * The thumbnail (Y-16): the party at the story's end – the game's own picture, so no Gemini picture is paid for – with
 * the video's name in a band over it in the video's language, set by code, and the site's name small in a corner.
 */
export function ToepfchenThumbnail({ video }: { video: PottyVideo }) {
  const band = useThumbnailFit();
  const party = video.steps.find((s) => s.id === "party");
  return (
    <div className="vp-scene vp-thumb" style={{ width: CANVAS.width, height: CANVAS.height }} dir="ltr">
      <PottyFrame ms={(party?.at ?? 0) + THUMBNAIL_PARTY_MS} video={video} />
      <div ref={band} className="vp-thumb-words" dir={video.language === "ar" ? "rtl" : "ltr"}>
        <p lang={video.language}>{pick(INTRO.title, video.language)}</p>
      </div>
      <div className="vp-thumb-logo">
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

/** Every picture `video` shows – the intro's, the story's with their frames, the thoughts', the pin board's – so no frame shows one missing. */
export function toepfchenPictures(video: PottyVideo): string[] {
  const story = video.steps.flatMap((s) => [...s.pictures, ...s.moves]);
  const thoughts = video.thoughts.map((t) => `${TAPSI.pictures}-${scenePicture(t.scene)}`);
  return [...BOOK_INTRO_PICTURES, ...PINBOARD_PICTURES, ...new Set([...story, ...thoughts, `${TAPSI.pictures}-toepfchen`].flatMap(framesFor))];
}
