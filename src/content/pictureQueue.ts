import { ALLTAG_PICTURE_QUEUE } from "@/games/feelings/alltagDrawings";
import { DAY_PICTURE_QUEUE } from "@/games/feelings/dayPictures";
import { MOOD_PICTURE_QUEUE } from "@/games/feelings/moodPictures";
import {
  CARD_PICTURE_QUEUE,
  DAY_SIGN_QUEUE,
  EXAMPLE_PHOTO_QUEUE,
  FEST_LINE_QUEUE,
  RITUAL_PICTURE_QUEUE,
  SHEET_GROUND_QUEUE,
} from "@/games/rewards/bilder/prompts";
import { TOGETHER_PICTURE_QUEUE } from "@/games/together/picturePrompts";
import { MILK_CHAIN_PICTURE_QUEUE } from "@/games/milkchain/milkChainPictures";
import { PACIFIER_PICTURE_QUEUE } from "@/games/pacifierstory/pacifierStoryPictures";
import { KITA_PICTURE_QUEUE } from "@/games/kitastory/kitaStoryPictures";
import { HAIR_PICTURE_QUEUE } from "@/games/hairstory/hairStoryPictures";
import { NIGHT_PICTURE_QUEUE } from "@/games/nightmilk/nightMilkPictures";
import { GOODBYE_PICTURE_QUEUE } from "@/games/milkgoodbye/goodbyeMilkPictures";
import { TREE_PICTURE_QUEUE } from "@/games/pacifiertree/pacifierTreePictures";
import { SHOWER_PICTURE_QUEUE } from "@/games/hairshower/hairShowerPictures";
import { LAST_LIGHT_PICTURE_QUEUE } from "@/games/lastlight/lastLightPictures";
import { NIGHT_WATCH_PICTURE_QUEUE } from "@/games/nightwatch/nightWatchPictures";
import { SLEEPY_HOUSE_PICTURE_QUEUE } from "@/games/sleepyhouse/sleepyHousePictures";
import { SNOW_BLANKET_PICTURE_QUEUE } from "@/games/snowblanket/snowBlanketPictures";
import { OWN_BED_PICTURE_QUEUE } from "@/games/ownbed/ownBedPictures";
import { EVERYDAY_PICTURE_QUEUE } from "@/games/everyday/pictures";
import { CHILDMINDER_PICTURE_QUEUE } from "@/games/childminder/childminderPictures";
import { BOTTLE_PICTURE_QUEUE } from "@/games/bottlestory/bottleStoryPictures";
import { BED_PICTURE_QUEUE } from "@/games/bedstory/bedStoryPictures";
import { CAUSE_PICTURE_QUEUE } from "@/games/cause/causePictures";
import { READER_PICTURE_QUEUE } from "@/components/readerPictures";
import { SYMBOL_PICTURE_QUEUE } from "@/games/potty/symbolPictures";
import { HANDWASH_PICTURE_QUEUE } from "@/games/handwash/handwashPictures";
import { TIDY_SONG_PICTURE_QUEUE } from "@/games/timer/tidySongPictures";
import { ENCOURAGE_PICTURE_QUEUE } from "@/games/encourage/pictures";
import { PRINTABLES_PICTURE_QUEUE } from "@/games/printables/pictures";

// Pictures asked for that wait until they can be made cheaply (/bild-erzeugen). Every picture asked for comes in
// here first; `bun run image queue` then makes at once what is already as cheap as it gets (a full sheet, or a
// picture that never shares one) and leaves the rest until later sessions bring partners for its sheet – unless the
// grown-up says to make it now (user decision, November 2026: never a picture alone, always the cheapest way, unless
// the user says to make it faster). The management page shows what waits and what for.
// A made picture leaves the queue in the same commit (pictureQueue.test.ts fails while its file exists).

/**
 * The only reasons a picture may take a request of its own where a sheet could hold it (user feedback, November 2026:
 * frames and cut-outs sent one by one cost twice what sheets would have; November 2026 again: never alone where a sheet
 * works). Small things share 1K sheets, big ones and whole pictures 2K sheets (Nano Banana 3 since 21 December 2026), the moments of
 * one scene go in one request as `panels`; a new reason comes here only once a check proved a sheet fails for it.
 */
export const ALONE_REASONS = {
  /** A second frame drawn from a first that is already made, so the two stay one scene (Lebendige Bilder). */
  "second frame": "drawn from its first frame, which is already made",
  /**
   * A later picture of a story drawn from its first one, keeping the place (Gefühle's stories and days). Proved on
   * 11 November 2026: on 2K sheets of Nano Banana 2.1 the pictures lost what they had to keep (the bunny gone in six of
   * eight panels, though every panel said so), while Lite alone kept it (research „gemini-bildpreise“, A-33). On
   * 22 December 2026 Nano Banana 3's 2K sheets kept a room and its figures over four pages better than single pictures
   * did, at 0.008 $ a picture instead of 0.021 $ (A-86); whether such pictures share sheets from now on is the user's
   * call, so they stay alone until then.
   */
  "story picture": "drawn from its scene's first picture, so the place stays the same",
} as const;

/** One of `ALONE_REASONS`. */
export type AloneReason = keyof typeof ALONE_REASONS;

/** One picture someone asked for, waiting to be made with `bun run image`. */
export interface QueuedPicture {
  /** Unique in the queue; usually the file's name without folder and extension. */
  id: string;
  /** Where the picture goes, relative to the repository (.webp, .png or .jpg). */
  file: string;
  /** What it is for, in German, for the grown-up. */
  use: string;
  /** What this picture shows, in English, without the style block: `style` (or the book's default) goes before it. */
  prompt: string;
  /** The shared start of the prompt, when not the book's style block (`BOOK_STYLE`, `CUTOUT_STYLE` for cut-outs). */
  style?: string;
  /** Its aspect, like "1:1" or "4:3" (`--aspect`). */
  aspect?: string;
  /** Its size: "512" for the longest side, "1200x900" exactly (`--size`); without one it needs the whole picture and never shares a sheet. */
  size?: string;
  /** Cut out on a flat backdrop (`--transparent`). */
  transparent?: boolean;
  /** The backdrop colour to cut out, when not ff00ff (`--key`). */
  key?: string;
  /** WebP quality, when not 80 (`--quality`). */
  quality?: number;
  /** Pictures passed as `--ref`, relative to the repository; one still in the queue holds this one back until it is made. */
  ref?: string[];
  /**
   * Pictures of one scene drawn together in one request, one under the other, and cut apart – the frames of a scene,
   * so they match and cost one request: each panel's file and words. `file` is the first panel's, `prompt` what all
   * panels share, and `aspect` and `size` are each panel's. Cut out (`transparent`), they are frames of one animation
   * and keep their whole cells, so they line up (`--frames`).
   */
  panels?: { file: string; prompt: string }[];
  /**
   * What is left to do once it is made, beyond saving it at `file` (and its panels' files) – a crop, a line in a game's
   * code, `bun run previews <folder>`, a placeholder to take out –, so the Claude cloud session that makes it (Zscaler
   * blocks Gemini on the Mac, root CLAUDE.md) finishes the work too. Left out where the picture plays as soon as its file is there.
   */
  after?: string;
  /** Why it must be drawn alone, so it never shares a sheet – only a reason from `ALONE_REASONS`. */
  alone?: AloneReason;
  /** When it was asked for, YYYY-MM-DD. */
  date: string;
  /**
   * Drawn again over a picture that is wrong (Papa „in the water“ on the pool's tiles, 21 December 2026): its file is
   * there and plays until the new one replaces it, so its file existing doesn't make it made. Taken out of the queue
   * by the session that draws it, like any picture.
   */
  redo?: true;
}

/** Every picture waiting, oldest first. */
export const PICTURE_QUEUE: QueuedPicture[] = [
  ...RITUAL_PICTURE_QUEUE,
  ...CARD_PICTURE_QUEUE,
  ...EXAMPLE_PHOTO_QUEUE,
  ...FEST_LINE_QUEUE,
  ...SHEET_GROUND_QUEUE,
  ...DAY_SIGN_QUEUE,
  ...ALLTAG_PICTURE_QUEUE,
  ...DAY_PICTURE_QUEUE,
  ...MOOD_PICTURE_QUEUE,
  ...TOGETHER_PICTURE_QUEUE,
  ...MILK_CHAIN_PICTURE_QUEUE,
  ...PACIFIER_PICTURE_QUEUE,
  ...KITA_PICTURE_QUEUE,
  ...HAIR_PICTURE_QUEUE,
  ...NIGHT_PICTURE_QUEUE,
  ...GOODBYE_PICTURE_QUEUE,
  ...TREE_PICTURE_QUEUE,
  ...SHOWER_PICTURE_QUEUE,
  ...OWN_BED_PICTURE_QUEUE,
  ...LAST_LIGHT_PICTURE_QUEUE,
  ...SLEEPY_HOUSE_PICTURE_QUEUE,
  ...NIGHT_WATCH_PICTURE_QUEUE,
  ...SNOW_BLANKET_PICTURE_QUEUE,
  ...CHILDMINDER_PICTURE_QUEUE,
  ...BOTTLE_PICTURE_QUEUE,
  ...CAUSE_PICTURE_QUEUE,
  ...READER_PICTURE_QUEUE,
  ...SYMBOL_PICTURE_QUEUE,
  ...BED_PICTURE_QUEUE,
  ...HANDWASH_PICTURE_QUEUE,
  ...TIDY_SONG_PICTURE_QUEUE,
  ...ENCOURAGE_PICTURE_QUEUE,
  ...PRINTABLES_PICTURE_QUEUE,
  ...EVERYDAY_PICTURE_QUEUE,
];
