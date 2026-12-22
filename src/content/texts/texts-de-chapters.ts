import { HAIR_STORY_DE as hairStory } from "@/games/hairstory/de";
import { HAIR_SHOWER_DE as hairShower } from "@/games/hairshower/de";
import { OWN_BED_DE as ownBed } from "@/games/ownbed/de";
import { LAST_LIGHT_DE as lastLight } from "@/games/lastlight/de";
import { SLEEPY_HOUSE_DE as sleepyHouse } from "@/games/sleepyhouse/de";
import { NIGHT_WATCH_DE as nightWatch } from "@/games/nightwatch/de";
import { SNOW_BLANKET_DE as snowBlanket } from "@/games/snowblanket/de";
import { CHILDMINDER_DE as childminder } from "@/games/childminder/de";
import { NIGHT_MILK_DE as nightMilk } from "@/games/nightmilk/de";
import { GOODBYE_MILK_DE as goodbyeMilk } from "@/games/milkgoodbye/de";
import { PACIFIER_TREE_DE as pacifierTree } from "@/games/pacifiertree/de";
import { BOTTLE_STORY_DE as bottleStory } from "@/games/bottlestory/de";
import { BED_STORY_DE as bedStory } from "@/games/bedstory/de";
import type { LanguageTexts } from ".";

// The stories told in chapters (`ChapterBook`) in German: a chunk of its own loaded with their books' pages (`withTexts`
// in App.tsx), never with the language's texts before the first screen (see index.ts).

/** The German chapter stories. */
export const TEXTS: LanguageTexts = {
  hairStory,
  hairShower,
  ownBed,
  lastLight,
  sleepyHouse,
  nightWatch,
  snowBlanket,
  childminder,
  nightMilk,
  goodbyeMilk,
  pacifierTree,
  bottleStory,
  bedStory,
};
