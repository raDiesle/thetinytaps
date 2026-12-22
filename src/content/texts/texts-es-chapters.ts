import { MILK_CHAIN_ES as milkChain } from "@/games/milkchain/es";
import { PACIFIER_STORY_ES as pacifierStory } from "@/games/pacifierstory/es";
import { KITA_STORY_ES as kitaStory } from "@/games/kitastory/es";
import { HAIR_STORY_ES as hairStory } from "@/games/hairstory/es";
import { HAIR_SHOWER_ES as hairShower } from "@/games/hairshower/es";
import { OWN_BED_ES as ownBed } from "@/games/ownbed/es";
import { LAST_LIGHT_ES as lastLight } from "@/games/lastlight/es";
import { SLEEPY_HOUSE_ES as sleepyHouse } from "@/games/sleepyhouse/es";
import { NIGHT_WATCH_ES as nightWatch } from "@/games/nightwatch/es";
import { SNOW_BLANKET_ES as snowBlanket } from "@/games/snowblanket/es";
import { CHILDMINDER_ES as childminder } from "@/games/childminder/es";
import { NIGHT_MILK_ES as nightMilk } from "@/games/nightmilk/es";
import { GOODBYE_MILK_ES as goodbyeMilk } from "@/games/milkgoodbye/es";
import { PACIFIER_TREE_ES as pacifierTree } from "@/games/pacifiertree/es";
import { BOTTLE_STORY_ES as bottleStory } from "@/games/bottlestory/es";
import { BED_STORY_ES as bedStory } from "@/games/bedstory/es";
import type { LanguageTexts } from ".";

// The stories told in chapters (`ChapterBook`) in Spanish: a chunk of its own loaded with their books' pages (`withTexts`
// in App.tsx), never with the language's texts before the first screen (see index.ts).

/** The Spanish chapter stories. */
export const TEXTS: LanguageTexts = {
  milkChain,
  pacifierStory,
  kitaStory,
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
