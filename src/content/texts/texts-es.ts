import { es as pack } from "@/content/es";
import { SPANISH as animals } from "@/games/animals/content.es";
import { SPANISH as shadows } from "@/games/shadows/content.es";
import { SPANISH_TEXTS as socks } from "@/games/socks/content.es";
import { STEP_TEXTS_ES as teethSteps } from "@/games/teeth/steps.es";
import { DAYTIME_ES as teethDaytime } from "@/games/teeth/daytime.es";
import { TRANSLATION as cloudTrip } from "@/games/adventure/stories/cloudTrip/lines.es";
import { TRANSLATION as fireRescue } from "@/games/adventure/stories/fireRescue/lines.es";
import { TRANSLATION as winterForest } from "@/games/adventure/stories/winterForest/lines.es";
import { TRANSLATION as treasureIsland } from "@/games/adventure/stories/treasureIsland/lines.es";
import { CAUSE_SCENES_ES as cause } from "@/games/cause/scenes.es";
import { SCENE_TITLES_ES as sceneTitles } from "@/games/scenes/titles.es";
import type { LanguageTexts } from ".";

// Everything in Spanish that lives in files of its own, one chunk loaded only when the app plays in Spanish
// (see index.ts). A new Spanish file is listed here; texts.test.ts checks that none is missing.

/** The Spanish texts. */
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
