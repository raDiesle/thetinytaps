import { zh as pack } from "@/content/zh";
import { CHINESE as animals } from "@/games/animals/content.zh";
import { CHINESE as shadows } from "@/games/shadows/content.zh";
import { CHINESE_TEXTS as socks } from "@/games/socks/content.zh";
import { STEP_TEXTS_ZH as teethSteps } from "@/games/teeth/steps.zh";
import { DAYTIME_ZH as teethDaytime } from "@/games/teeth/daytime.zh";
import { TRANSLATION as cloudTrip } from "@/games/adventure/stories/cloudTrip/lines.zh";
import { TRANSLATION as fireRescue } from "@/games/adventure/stories/fireRescue/lines.zh";
import { TRANSLATION as winterForest } from "@/games/adventure/stories/winterForest/lines.zh";
import { TRANSLATION as treasureIsland } from "@/games/adventure/stories/treasureIsland/lines.zh";
import { CAUSE_SCENES_ZH as cause } from "@/games/cause/scenes.zh";
import { SCENE_TITLES_ZH as sceneTitles } from "@/games/scenes/titles.zh";
import type { LanguageTexts } from ".";

// Everything in Chinese that lives in files of its own, one chunk loaded only when the app plays in Chinese
// (see index.ts). A new Chinese file is listed here; texts.test.ts checks that none is missing.

/** The Chinese texts. */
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
