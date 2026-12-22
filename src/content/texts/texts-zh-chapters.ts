import { MILK_CHAIN_ZH as milkChain } from "@/games/milkchain/zh";
import { PACIFIER_STORY_ZH as pacifierStory } from "@/games/pacifierstory/zh";
import { KITA_STORY_ZH as kitaStory } from "@/games/kitastory/zh";
import { HAIR_STORY_ZH as hairStory } from "@/games/hairstory/zh";
import { HAIR_SHOWER_ZH as hairShower } from "@/games/hairshower/zh";
import { OWN_BED_ZH as ownBed } from "@/games/ownbed/zh";
import { LAST_LIGHT_ZH as lastLight } from "@/games/lastlight/zh";
import { SLEEPY_HOUSE_ZH as sleepyHouse } from "@/games/sleepyhouse/zh";
import { NIGHT_WATCH_ZH as nightWatch } from "@/games/nightwatch/zh";
import { SNOW_BLANKET_ZH as snowBlanket } from "@/games/snowblanket/zh";
import { CHILDMINDER_ZH as childminder } from "@/games/childminder/zh";
import { NIGHT_MILK_ZH as nightMilk } from "@/games/nightmilk/zh";
import { GOODBYE_MILK_ZH as goodbyeMilk } from "@/games/milkgoodbye/zh";
import { PACIFIER_TREE_ZH as pacifierTree } from "@/games/pacifiertree/zh";
import { BOTTLE_STORY_ZH as bottleStory } from "@/games/bottlestory/zh";
import { BED_STORY_ZH as bedStory } from "@/games/bedstory/zh";
import type { LanguageTexts } from ".";

// The stories told in chapters (`ChapterBook`) in Chinese: a chunk of its own loaded with their books' pages (`withTexts`
// in App.tsx), never with the language's texts before the first screen (see index.ts).

/** The Chinese chapter stories. */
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
