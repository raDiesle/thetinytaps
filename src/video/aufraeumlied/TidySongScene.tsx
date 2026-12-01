import { Logo } from "@/components/Logo";
import { PAINTED_PARTS, painted } from "@/games/timer/tidyPainted";
import { CANVAS } from "../canvas";
import { BOOK_INTRO_PICTURES, BookIntroScene } from "../intro/BookIntroScene";
import { introVideo } from "../intro/videos";
import { PINBOARD_PICTURES, PinboardScene } from "../outro/PinboardScene";
import { RoomPart } from "./RoomPart";
import { PAPER, paperAt, partAt } from "./timeline";

/** The book on the intro: this video's name on its cover. */
const INTRO = introVideo("aufraeumlied-5");

/** The room's first frame, the intro's first page: one element, so React leaves it as it is from frame to frame. */
const FIRST_FRAME = <RoomPart ms={0} />;

/**
 * One frame of the video at second `t`: the intro – the book whose first page is the room as the song begins, so the
 * song starts as it opens –, the room tidied along the song, or the pin board in German, with the book's paper fading
 * over into the pin board.
 */
export function TidySongScene({ t }: { t: number }) {
  const at = partAt(t);
  const paper = paperAt(t);
  return (
    <div className="vt-scene" style={{ width: CANVAS.width, height: CANVAS.height }}>
      {at.part === "intro" && <BookIntroScene t={at.t} language="de" video={INTRO} page={FIRST_FRAME} />}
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
export const TIDY_SONG_VIDEO_PICTURES = [...BOOK_INTRO_PICTURES, ...PAINTED_PARTS.map(painted).filter(Boolean), ...PINBOARD_PICTURES];
