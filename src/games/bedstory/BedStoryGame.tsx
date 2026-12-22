import { type BookStory, StoryBookGame, storyBook } from "@/components/StoryChoice";
import { byLanguage } from "@/content/texts";
import { LAST_LIGHT_STORY } from "@/games/lastlight/lastLight";
import { LAST_LIGHT_TITLE } from "@/games/lastlight/names";
import { LAST_LIGHT_FLAP_BOOK, LAST_LIGHT_TRANSLATIONS, LAST_LIGHT_VOICE, lastLightParents, lastLightPictureOf } from "@/games/lastlight/story";
import { OWN_BED_STORY } from "@/games/ownbed/ownBed";
import { OWN_BED_KIND, OWN_BED_TITLE } from "@/games/ownbed/names";
import { OWN_BED_TRANSLATIONS, OWN_BED_VOICE, ownBedPictureOf } from "@/games/ownbed/story";
import { recordedVoice } from "@/lib/voice";
import pictureFiles from "./bilder/*.webp?glob";
import voiceFiles from "./stimme/**/*.mp3?glob-by-language";
import { BED_STORY } from "./bedStory";
import { BED_STORY_BOOK, BED_STORY_KIND, BED_STORY_TITLE, GOOD_NIGHT_SORT, OWN_BED_SORT } from "./names";

/** Each page's picture by its file name without extension (`bett-<page id>`). */
const PICTURES = new Map(Object.entries(pictureFiles).map(([file, url]) => [file.replace(/\.webp$/, ""), url]));

/** „Tapsi's Big Bed“, the whole story: from the cot into a bed of one's own. */
const STORY: BookStory = {
  href: "/grosses-bett/",
  kind: BED_STORY_KIND,
  title: BED_STORY_TITLE,
  chapters: BED_STORY,
  pictureOf: (id) => PICTURES.get(`bett-${id}`),
  cover: "mittag",
  // Tapsi's voice reading the pages, from `stimme/en/` (English first) and `stimme/<language>/`; a page not recorded yet stays silent.
  voice: recordedVoice(voiceFiles),
  // The story in the other languages, filled as each language's texts load (`texts-<id>.ts`).
  translations: byLanguage((texts) => texts.bedStory),
  first: "en",
  code: "B",
};

/** „Tapsi's Own Bed“ (src/games/ownbed): from Mama and Papa's bed into Tapsi's own bed and room. */
const OWN_BED: BookStory = {
  href: "/grosses-bett/eigenes-bett/",
  level: "eigenes-bett",
  kind: OWN_BED_KIND,
  title: OWN_BED_TITLE,
  chapters: OWN_BED_STORY,
  pictureOf: ownBedPictureOf,
  cover: "kuscheln",
  tone: "night",
  voice: OWN_BED_VOICE,
  translations: OWN_BED_TRANSLATIONS,
  first: "en",
  code: "E",
};

/** „The Last Light in the Forest“ (src/games/lastlight, idea Q-03): a flap story for falling asleep, at an address of its own. */
const LAST_LIGHT: BookStory = {
  href: "/letztes-licht/",
  level: "letztes-licht",
  // Its sort says what it is („Good-night stories“), so its line names the story alone.
  kind: LAST_LIGHT_TITLE,
  title: LAST_LIGHT_TITLE,
  chapters: LAST_LIGHT_STORY,
  pictureOf: lastLightPictureOf,
  cover: "still",
  tone: "rose",
  voice: LAST_LIGHT_VOICE,
  translations: LAST_LIGHT_TRANSLATIONS,
  first: "en",
  code: "L",
  sections: true,
  flaps: LAST_LIGHT_FLAP_BOOK,
  parents: lastLightParents,
};

/**
 * The book „Sleep Tight“, opening like „Abstillen“ on the choice of its stories (`StoryChoice.tsx`, user request, 23 November
 * 2026): „Tapsi's Big Bed“ from the cot, and „Tapsi's Own Bed“ out of the parents' bed (user request, 24 November 2026),
 * each slip telling its pictures and minutes, never its chapters. Since 22 December 2026 (user request) in two sorts: the
 * two stories that prepare a child for a bed of its own, and the good-night stories, flap books to wind down with. A
 * story whose pictures still wait stays out of the built site (`storyBook`).
 */
const BOOK = storyBook(BED_STORY_BOOK, "B", [
  { name: OWN_BED_SORT, lines: [[STORY], [OWN_BED]] },
  { name: GOOD_NIGHT_SORT, lines: [[LAST_LIGHT]] },
]);

/** The browser tab's title on an address of the book: the story's there. */
export const titleAt = (pathname: string) => BOOK.storyAt(pathname).title;

/** The book „Sleep Tight“ with its stories, read in chapters like the other chapter books (`ChapterBook`), opening at once on its choice. */
export function BedStoryGame() {
  return <StoryBookGame book={BOOK} />;
}
