import { MILK_CHAIN_RU as milkChain } from "@/games/milkchain/ru";
import { PACIFIER_STORY_RU as pacifierStory } from "@/games/pacifierstory/ru";
import { KITA_STORY_RU as kitaStory } from "@/games/kitastory/ru";
import { HAIR_STORY_RU as hairStory } from "@/games/hairstory/ru";
import { HAIR_SHOWER_RU as hairShower } from "@/games/hairshower/ru";
import { OWN_BED_RU as ownBed } from "@/games/ownbed/ru";
import { LAST_LIGHT_RU as lastLight } from "@/games/lastlight/ru";
import { SLEEPY_HOUSE_RU as sleepyHouse } from "@/games/sleepyhouse/ru";
import { NIGHT_WATCH_RU as nightWatch } from "@/games/nightwatch/ru";
import { SNOW_BLANKET_RU as snowBlanket } from "@/games/snowblanket/ru";
import { CHILDMINDER_RU as childminder } from "@/games/childminder/ru";
import { NIGHT_MILK_RU as nightMilk } from "@/games/nightmilk/ru";
import { GOODBYE_MILK_RU as goodbyeMilk } from "@/games/milkgoodbye/ru";
import { PACIFIER_TREE_RU as pacifierTree } from "@/games/pacifiertree/ru";
import { BOTTLE_STORY_RU as bottleStory } from "@/games/bottlestory/ru";
import { BED_STORY_RU as bedStory } from "@/games/bedstory/ru";
import type { LanguageTexts } from ".";

// The stories told in chapters (`ChapterBook`) in Russian: a chunk of its own loaded with their books' pages (`withTexts`
// in App.tsx), never with the language's texts before the first screen (see index.ts).

/** The Russian chapter stories. */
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
