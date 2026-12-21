import { ar as pack } from "@/content/ar";
import { ARABIC as animals } from "@/games/animals/content.ar";
import { ARABIC as shadows } from "@/games/shadows/content.ar";
import { ARABIC_TEXTS as socks } from "@/games/socks/content.ar";
import { STEP_TEXTS_AR as teethSteps } from "@/games/teeth/steps.ar";
import { DAYTIME_AR as teethDaytime } from "@/games/teeth/daytime.ar";
import { TRANSLATION as cloudTrip } from "@/games/adventure/stories/cloudTrip/lines.ar";
import { TRANSLATION as fireRescue } from "@/games/adventure/stories/fireRescue/lines.ar";
import { TRANSLATION as winterForest } from "@/games/adventure/stories/winterForest/lines.ar";
import { TRANSLATION as treasureIsland } from "@/games/adventure/stories/treasureIsland/lines.ar";
import { CAUSE_SCENES_AR as cause } from "@/games/cause/scenes.ar";
import { SCENE_TITLES_AR as sceneTitles } from "@/games/scenes/titles.ar";
import type { LanguageTexts } from ".";

// Everything in Arabic that lives in files of its own, one chunk loaded only when the app plays in Arabic
// (see index.ts). A new Arabic file is listed here; texts.test.ts checks that none is missing.

/** The Arabic texts. */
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
