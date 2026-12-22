import { MILK_CHAIN_HI as milkChain } from "@/games/milkchain/hi";
import { PACIFIER_STORY_HI as pacifierStory } from "@/games/pacifierstory/hi";
import { KITA_STORY_HI as kitaStory } from "@/games/kitastory/hi";
import { HAIR_STORY_HI as hairStory } from "@/games/hairstory/hi";
import { HAIR_SHOWER_HI as hairShower } from "@/games/hairshower/hi";
import { OWN_BED_HI as ownBed } from "@/games/ownbed/hi";
import { LAST_LIGHT_HI as lastLight } from "@/games/lastlight/hi";
import { SLEEPY_HOUSE_HI as sleepyHouse } from "@/games/sleepyhouse/hi";
import { NIGHT_WATCH_HI as nightWatch } from "@/games/nightwatch/hi";
import { SNOW_BLANKET_HI as snowBlanket } from "@/games/snowblanket/hi";
import { CHILDMINDER_HI as childminder } from "@/games/childminder/hi";
import { NIGHT_MILK_HI as nightMilk } from "@/games/nightmilk/hi";
import { GOODBYE_MILK_HI as goodbyeMilk } from "@/games/milkgoodbye/hi";
import { PACIFIER_TREE_HI as pacifierTree } from "@/games/pacifiertree/hi";
import { BOTTLE_STORY_HI as bottleStory } from "@/games/bottlestory/hi";
import { BED_STORY_HI as bedStory } from "@/games/bedstory/hi";
import type { LanguageTexts } from ".";

// The stories told in chapters (`ChapterBook`) in Hindi: a chunk of its own loaded with their books' pages (`withTexts`
// in App.tsx), never with the language's texts before the first screen (see index.ts).

/** The Hindi chapter stories. */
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
