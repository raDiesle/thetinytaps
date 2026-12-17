import { TRANSLATION as fireRescue } from "@/games/adventure/stories/fireRescue/lines.de";
import { TRANSLATION as winterForest } from "@/games/adventure/stories/winterForest/lines.de";
import { HAIR_STORY_DE as hairStory } from "@/games/hairstory/de";
import { HAIR_SHOWER_DE as hairShower } from "@/games/hairshower/de";
import { OWN_BED_DE as ownBed } from "@/games/ownbed/de";
import { LAST_LIGHT_DE as lastLight } from "@/games/lastlight/de";
import { CHILDMINDER_DE as childminder } from "@/games/childminder/de";
import { NIGHT_MILK_DE as nightMilk } from "@/games/nightmilk/de";
import { GOODBYE_MILK_DE as goodbyeMilk } from "@/games/milkgoodbye/de";
import { PACIFIER_TREE_DE as pacifierTree } from "@/games/pacifiertree/de";
import { BOTTLE_STORY_DE as bottleStory } from "@/games/bottlestory/de";
import { BED_STORY_DE as bedStory } from "@/games/bedstory/de";
import { SEO_DE as seo } from "@/content/seo.de";
import type { LanguageTexts } from ".";

// The German translations of what is written English first (root CLAUDE.md, since November 2026), one chunk loaded
// only when the app plays in German (see index.ts), and the German texts for search engines (seo.de.ts). The older
// games are written German first into their own code and need nothing here. A new German file is listed here; texts.test.ts checks that none is missing.

/** The German texts. */
export const TEXTS: LanguageTexts = {
  hairStory,
  hairShower,
  ownBed,
  lastLight,
  childminder,
  nightMilk,
  goodbyeMilk,
  pacifierTree,
  bottleStory,
  bedStory,
  stories: { fireRescue, winterForest },
  seo,
};
