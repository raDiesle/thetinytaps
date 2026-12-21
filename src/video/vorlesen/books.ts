import type { StoryChapter, StoryTranslation } from "@/components/ChapterBook";
import { byLanguage } from "@/content/texts";
import { KITA_STORY } from "@/games/kitastory/kitaStory";
import { PACIFIER_STORY } from "@/games/pacifierstory/pacifierStory";
import kitaPictures from "../../games/kitastory/bilder/*.webp?glob";
import kitaVoice from "../../games/kitastory/stimme/**/*.mp3?glob";
import fairyPictures from "../../games/pacifierstory/bilder/*.webp?glob";
import fairyVoice from "../../games/pacifierstory/stimme/**/*.mp3?glob";
import type { YouTubeVideoId } from "../youtubeTexts";

// The chapter books read aloud as videos (Y-08, Y-42): one timeline, scene and sound for all of them, and each book only
// its pages, its pictures, its voice's folder and the picture its thumbnail shows – never a second copy of the scene
// for another book (src/video/CLAUDE.md). A new book read aloud is a line here, a route and a line in the tool.

/** The story's other languages as they load, keyed by language (German, the books' first language, is the data itself). */
type Translations = Partial<Record<string, StoryTranslation>>;

/** One chapter book as its read-aloud video needs it. */
export interface ReadAloudBook {
  /** The video's name: on the intro's cover (`INTRO_VIDEOS`), for the tool, in YouTube's texts and the files' names. */
  name: YouTubeVideoId;
  /** What the management page calls it, in German like the rest of that page. */
  label: string;
  /** Its chapters and pages, German first, as the app's book reads them. */
  story: readonly StoryChapter[];
  /** Its translations, filled as each language's texts load (`texts-<id>.ts`), as the app's book reads them. */
  translations: Translations;
  /** Each page's painted picture by its page id. */
  pictures: ReadonlyMap<string, string>;
  /** Its voice's recordings by file name without .mp3, as `recordedVoice` keys them. */
  voice: ReadonlyMap<string, string>;
  /** The page the thumbnail shows: a moment a parent knows the story by. */
  thumbnailPage: string;
}

/** A `?glob` of a book's pictures by page id: the file's name without its book's prefix and ending. */
const picturesOf = (files: Record<string, string>, prefix: string) =>
  new Map(
    Object.entries(files).map(([file, url]) => [
      file
        .slice(file.lastIndexOf("/") + 1)
        .replace(prefix, "")
        .replace(/\.webp$/, ""),
      url,
    ]),
  );

/** A `?glob` of a book's recordings by file name without .mp3. */
const voiceOf = (files: Record<string, string>) => new Map(Object.entries(files).map(([file, url]) => [file.slice(file.lastIndexOf("/") + 1, -4), url]));

/** „Tapsi und die Schnullerfee“ (Y-08, 14 December 2026). */
export const FAIRY_BOOK: ReadAloudBook = {
  name: "schnullerfee",
  label: "Tapsi und die Schnullerfee",
  story: PACIFIER_STORY,
  translations: byLanguage((texts) => texts.pacifierStory),
  pictures: picturesOf(fairyPictures, "fee-"),
  voice: voiceOf(fairyVoice),
  // The pacifier fairy flying in at the window while Tapsi sleeps with the teddy.
  thumbnailPage: "kommt",
};

/** „Tapsi geht in die Kita“ (Y-42, 21 December 2026). */
export const KITA_BOOK: ReadAloudBook = {
  name: "kita",
  label: "Tapsi geht in die Kita",
  story: KITA_STORY,
  translations: byLanguage((texts) => texts.kitaStory),
  pictures: picturesOf(kitaPictures, "kita-"),
  voice: voiceOf(kitaVoice),
  thumbnailPage: "winken",
};

/** Every book read aloud as a video. */
export const READ_ALOUD_BOOKS: readonly ReadAloudBook[] = [FAIRY_BOOK, KITA_BOOK];
