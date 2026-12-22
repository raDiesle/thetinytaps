import { MILK_CHAIN_AR as milkChain } from "@/games/milkchain/ar";
import { PACIFIER_STORY_AR as pacifierStory } from "@/games/pacifierstory/ar";
import { KITA_STORY_AR as kitaStory } from "@/games/kitastory/ar";
import { HAIR_STORY_AR as hairStory } from "@/games/hairstory/ar";
import { HAIR_SHOWER_AR as hairShower } from "@/games/hairshower/ar";
import { OWN_BED_AR as ownBed } from "@/games/ownbed/ar";
import { LAST_LIGHT_AR as lastLight } from "@/games/lastlight/ar";
import { SLEEPY_HOUSE_AR as sleepyHouse } from "@/games/sleepyhouse/ar";
import { NIGHT_WATCH_AR as nightWatch } from "@/games/nightwatch/ar";
import { SNOW_BLANKET_AR as snowBlanket } from "@/games/snowblanket/ar";
import { CHILDMINDER_AR as childminder } from "@/games/childminder/ar";
import { NIGHT_MILK_AR as nightMilk } from "@/games/nightmilk/ar";
import { GOODBYE_MILK_AR as goodbyeMilk } from "@/games/milkgoodbye/ar";
import { PACIFIER_TREE_AR as pacifierTree } from "@/games/pacifiertree/ar";
import { BOTTLE_STORY_AR as bottleStory } from "@/games/bottlestory/ar";
import { BED_STORY_AR as bedStory } from "@/games/bedstory/ar";
import type { LanguageTexts } from ".";

// The stories told in chapters (`ChapterBook`) in Arabic: a chunk of its own loaded with their books' pages (`withTexts`
// in App.tsx), never with the language's texts before the first screen (see index.ts).

/** The Arabic chapter stories. */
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
