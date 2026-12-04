import { type ReactElement, useLayoutEffect, useRef } from "react";
import { Logo } from "@/components/Logo";
import { pick } from "@/lib/language";
import { MAX_TOYS, tidyTimes } from "@/games/timer/tidy";
import type { SongVersion } from "@/games/timer/tidySong";
import { PAINTED_PARTS, painted } from "@/games/timer/tidyPainted";
import { CANVAS } from "../canvas";
import { BOOK_INTRO_PICTURES, BookIntroScene } from "../intro/BookIntroScene";
import { introVideo } from "../intro/videos";
import { PINBOARD_PICTURES, PinboardScene } from "../outro/PinboardScene";
import { RoomPart } from "./RoomPart";
import { PAPER, paperAt, partAt, type TidyVideo, type VideoLanguage, videoName } from "./timeline";

/** The book on the intro: the video's name on its cover („Aufräumlied – 5 Minuten“ or „– 10 Minuten“). */
const introOf = (minutes: SongVersion) => introVideo(`aufraeumlied-${minutes}`);

/** The room's first frame, the intro's first page: one element per video, so React leaves it as it is from frame to frame. */
const firstFrames = new WeakMap<TidyVideo, ReactElement>();
function firstFrame(video: TidyVideo) {
  let frame = firstFrames.get(video);
  if (!frame) {
    frame = <RoomPart ms={0} timeline={video.timeline} minutes={video.minutes} />;
    firstFrames.set(video, frame);
  }
  return frame;
}

/**
 * One frame of the video at second `t`: the intro – the book whose first page is the room as the song begins, so the
 * song starts as it opens –, the room tidied along the song, or the pin board, all in the video's language, with the
 * book's paper fading over into the pin board.
 */
export function TidySongScene({ t, video }: { t: number; video: TidyVideo }) {
  const at = partAt(video, t);
  const paper = paperAt(video, t);
  return (
    <div className="vt-scene" style={{ width: CANVAS.width, height: CANVAS.height }}>
      {at.part === "intro" && <BookIntroScene t={at.t} language={video.language} video={introVideo(videoName(video))} page={firstFrame(video)} />}
      {at.part === "room" && <RoomPart ms={at.t * 1000} timeline={video.timeline} minutes={video.minutes} />}
      {at.part === "outro" && <PinboardScene t={at.t} language={video.language} />}
      {paper > 0 && <div className="vt-paper" style={{ background: PAPER, opacity: paper }} />}
    </div>
  );
}

/** The moment of the five minutes' song the thumbnail shows: the second verse begins: the box tidied, the rest of the toys still on the rug. */
export const THUMBNAIL_SONG_MS = 112_000;

/** The ten minutes' toy the thumbnail shows carried by the crane: a few already in the box, most still on the rug. */
export const THUMBNAIL_TOY = 5;

/**
 * The moment the thumbnail shows, in ms of the song: in the five minutes `THUMBNAIL_SONG_MS`, in the ten the crane
 * lifting `THUMBNAIL_TOY` off the rug, its claw low under the title's band – the same moment in every language's run.
 * Carried over to the box, the claw hangs up by the beam, and the band hid all of the crane but its fingers.
 */
export function thumbnailMs(video: TidyVideo): number {
  if (video.minutes === 5) return THUMBNAIL_SONG_MS;
  const toy = tidyTimes(video.timeline.done, MAX_TOYS)[THUMBNAIL_TOY];
  return Math.round(toy.gripped + (toy.up - toy.gripped) * 0.3);
}

/**
 * The thumbnail (Y-16, Y-36): the room as the song tidies it – the helper's own painted picture, so no further Gemini
 * picture is paid for – with the series' words in a band over its wall in the video's language, set by code over the picture
 * (never painted into it), and the name small in a corner.
 */
export function TidySongThumbnail({ video }: { video: TidyVideo }) {
  const [name, time] = thumbnailWords(video.language, video.minutes);
  const band = useThumbnailFit();
  return (
    <div className={`vt-scene vt-thumb vt-thumb-${video.minutes}`} style={{ width: CANVAS.width, height: CANVAS.height }} dir="ltr">
      <RoomPart ms={thumbnailMs(video)} timeline={video.timeline} minutes={video.minutes} />
      <div ref={band} className="vt-thumb-words" dir={video.language === "ar" ? "rtl" : "ltr"}>
        <p className="vt-thumb-big" lang={video.language}>
          {name}
        </p>
        <p className="vt-thumb-time" lang={video.language}>
          {time}
        </p>
      </div>
      <div className="vt-thumb-logo">
        <Logo />
      </div>
    </div>
  );
}

/** The thumbnail's two words, the song's name and its length: the intro's cover's title, split at its „ – “. */
export function thumbnailWords(language: VideoLanguage, minutes: SongVersion = 5): [string, string] {
  const [name = "", time = ""] = pick(introOf(minutes).title, language).split(" – ");
  return [name, time];
}

/** The thumbnail's band is at most this wide, so it keeps room on both sides of the picture in every language. */
const THUMB_BAND = 1720;

/**
 * Sets the band's letters as big as the German words were (176 px), smaller where a language's words are longer:
 * measured in the page, since letters of every script are as wide as they are.
 */
function useThumbnailFit() {
  const band = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = band.current;
    if (!el) return;
    el.style.fontSize = "";
    // Its layout width, in the canvas's own pixels whatever the stage scales it to.
    const wide = el.offsetWidth;
    if (wide > THUMB_BAND) el.style.fontSize = `${Math.floor(176 * (THUMB_BAND / wide))}px`;
  });
  return band;
}

/** Every picture the video shows, so no frame shows one missing. */
export const TIDY_SONG_VIDEO_PICTURES = [...BOOK_INTRO_PICTURES, ...PAINTED_PARTS.map(painted).filter(Boolean), ...PINBOARD_PICTURES];
