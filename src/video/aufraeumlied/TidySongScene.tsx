import { Logo } from "@/components/Logo";
import { PAINTED_PARTS, painted } from "@/games/timer/tidyPainted";
import { CANVAS } from "../canvas";
import { INTRO_PICTURES, IntroScene } from "../intro/IntroScene";
import { PINBOARD_PICTURES, PinboardScene } from "../outro/PinboardScene";
import { RoomPart } from "./RoomPart";
import { PAPER, paperAt, partAt } from "./timeline";

/**
 * One frame of the video at second `t`: the intro, the room tidied along the song, or the pin board in German, with
 * the book's paper fading over each seam.
 */
export function TidySongScene({ t }: { t: number }) {
  const at = partAt(t);
  const paper = paperAt(t);
  return (
    <div className="vt-scene" style={{ width: CANVAS.width, height: CANVAS.height }}>
      {at.part === "intro" && <IntroScene t={at.t} />}
      {at.part === "room" && <RoomPart ms={at.t * 1000} />}
      {at.part === "outro" && <PinboardScene t={at.t} language="de" />}
      {paper > 0 && <div className="vt-paper" style={{ background: PAPER, opacity: paper }} />}
    </div>
  );
}

/** The moment of the song the thumbnail shows: the second verse begins: the box tidied, the rest of the toys still on the rug. */
export const THUMBNAIL_SONG_MS = 112_000;

/**
 * The thumbnail (Y-16, Y-36): the room as the song tidies it – the helper's own painted picture, so no further Gemini
 * picture is paid for – with the series' words in a band over its wall in the video's language, set by code over the picture
 * (never painted into it), and the name small in a corner.
 */
export function TidySongThumbnail() {
  return (
    <div className="vt-scene vt-thumb" style={{ width: CANVAS.width, height: CANVAS.height }}>
      <RoomPart ms={THUMBNAIL_SONG_MS} bare />
      <div className="vt-thumb-words">
        <p className="vt-thumb-big">Aufräumlied</p>
        <p className="vt-thumb-time">5 Minuten</p>
      </div>
      <div className="vt-thumb-logo">
        <Logo />
      </div>
    </div>
  );
}

/** Every picture the video shows, so no frame shows one missing. */
export const TIDY_SONG_VIDEO_PICTURES = [...INTRO_PICTURES, ...PAINTED_PARTS.map(painted).filter(Boolean), ...PINBOARD_PICTURES];
