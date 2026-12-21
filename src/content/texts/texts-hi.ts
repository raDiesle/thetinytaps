import { hi as pack } from "@/content/hi";
import { HINDI as animals } from "@/games/animals/content.hi";
import { HINDI as shadows } from "@/games/shadows/content.hi";
import { HINDI_TEXTS as socks } from "@/games/socks/content.hi";
import { STEP_TEXTS_HI as teethSteps } from "@/games/teeth/steps.hi";
import { DAYTIME_HI as teethDaytime } from "@/games/teeth/daytime.hi";
import { TRANSLATION as cloudTrip } from "@/games/adventure/stories/cloudTrip/lines.hi";
import { TRANSLATION as fireRescue } from "@/games/adventure/stories/fireRescue/lines.hi";
import { TRANSLATION as winterForest } from "@/games/adventure/stories/winterForest/lines.hi";
import { TRANSLATION as treasureIsland } from "@/games/adventure/stories/treasureIsland/lines.hi";
import { CAUSE_SCENES_HI as cause } from "@/games/cause/scenes.hi";
import { SCENE_TITLES_HI as sceneTitles } from "@/games/scenes/titles.hi";
import type { LanguageTexts } from ".";

// Everything in Hindi that lives in files of its own, one chunk loaded only when the app plays in Hindi
// (see index.ts). A new Hindi file is listed here; texts.test.ts checks that none is missing.

/** The Hindi texts. */
export const TEXTS: LanguageTexts = {
  pack,
  sceneTitles,
  animals,
  shadows,
  socks,
  teethSteps,
  teethDaytime,
  cause,
  stories: { cloudTrip, fireRescue, treasureIsland, winterForest },
};
