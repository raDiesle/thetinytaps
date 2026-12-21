import { ru as pack } from "@/content/ru";
import { RUSSIAN as animals } from "@/games/animals/content.ru";
import { RUSSIAN as shadows } from "@/games/shadows/content.ru";
import { RUSSIAN_TEXTS as socks } from "@/games/socks/content.ru";
import { STEP_TEXTS_RU as teethSteps } from "@/games/teeth/steps.ru";
import { DAYTIME_RU as teethDaytime } from "@/games/teeth/daytime.ru";
import { TRANSLATION as cloudTrip } from "@/games/adventure/stories/cloudTrip/lines.ru";
import { TRANSLATION as fireRescue } from "@/games/adventure/stories/fireRescue/lines.ru";
import { TRANSLATION as winterForest } from "@/games/adventure/stories/winterForest/lines.ru";
import { TRANSLATION as treasureIsland } from "@/games/adventure/stories/treasureIsland/lines.ru";
import { CAUSE_SCENES_RU as cause } from "@/games/cause/scenes.ru";
import { SCENE_TITLES_RU as sceneTitles } from "@/games/scenes/titles.ru";
import type { LanguageTexts } from ".";

// Everything in Russian that lives in files of its own, one chunk loaded only when the app plays in Russian
// (see index.ts). A new Russian file is listed here; texts.test.ts checks that none is missing.

/** The Russian texts. */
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
