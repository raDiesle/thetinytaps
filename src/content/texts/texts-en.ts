import { en as pack } from "@/content/en";
import { ENGLISH as animals } from "@/games/animals/content.en";
import { ENGLISH as shadows } from "@/games/shadows/content.en";
import { ENGLISH_TEXTS as socks } from "@/games/socks/content.en";
import { STEP_TEXTS_EN as teethSteps } from "@/games/teeth/steps.en";
import { DAYTIME_EN as teethDaytime } from "@/games/teeth/daytime.en";
import { TRANSLATION as cloudTrip } from "@/games/adventure/stories/cloudTrip/lines.en";
import { TRANSLATION as treasureIsland } from "@/games/adventure/stories/treasureIsland/lines.en";
import { CAUSE_SCENES_EN as cause } from "@/games/cause/scenes.en";
import { SCENE_TITLES_EN as sceneTitles } from "@/games/scenes/titles.en";
import type { LanguageTexts } from ".";

// Everything in English that lives in files of its own, one chunk loaded only when the app plays in English
// (see index.ts). A new English file is listed here; texts.test.ts checks that none is missing.

/** The English texts. */
export const TEXTS: LanguageTexts = {
  pack,
  sceneTitles,
  animals,
  shadows,
  socks,
  teethSteps,
  teethDaytime,
  cause,
  stories: { cloudTrip, treasureIsland },
};
