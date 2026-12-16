import { zh as pack } from "@/content/zh";
import { SEO_ZH as seo } from "@/content/seo.zh";
import { ZH as badezimmer } from "@/games/scenes/badezimmer/zh";
import { ZH as bauernhof } from "@/games/scenes/bauernhof/zh";
import { ZH as baustelle } from "@/games/scenes/baustelle/zh";
import { ZH as dinotal } from "@/games/scenes/dinotal/zh";
import { ZH as feuerwache } from "@/games/scenes/feuerwache/zh";
import { ZH as flughafen } from "@/games/scenes/flughafen/zh";
import { ZH as gutenacht } from "@/games/scenes/gutenacht/zh";
import { ZH as herbst } from "@/games/scenes/herbst/zh";
import { ZH as hof } from "@/games/scenes/hof/zh";
import { ZH as kinderarzt } from "@/games/scenes/kinderarzt/zh";
import { ZH as kita } from "@/games/scenes/kita/zh";
import { ZH as kueche } from "@/games/scenes/kueche/zh";
import { ZH as ostern } from "@/games/scenes/ostern/zh";
import { ZH as spielplatz } from "@/games/scenes/spielplatz/zh";
import { ZH as stadt } from "@/games/scenes/stadt/zh";
import { ZH as strand } from "@/games/scenes/strand/zh";
import { ZH as supermarkt } from "@/games/scenes/supermarkt/zh";
import { ZH as unterwasser } from "@/games/scenes/unterwasser/zh";
import { ZH as wald } from "@/games/scenes/wald/zh";
import { ZH as weltall } from "@/games/scenes/weltall/zh";
import { ZH as winter } from "@/games/scenes/winter/zh";
import { ZH as winterbaustelle } from "@/games/scenes/winterbaustelle/zh";
import { ZH as zoo } from "@/games/scenes/zoo/zh";
import { CHINESE as animals } from "@/games/animals/content.zh";
import { CHINESE as shadows } from "@/games/shadows/content.zh";
import { CHINESE_TEXTS as socks } from "@/games/socks/content.zh";
import { STEP_TEXTS_ZH as teethSteps } from "@/games/teeth/steps.zh";
import { DAYTIME_ZH as teethDaytime } from "@/games/teeth/daytime.zh";
import { MILK_CHAIN_ZH as milkChain } from "@/games/milkchain/zh";
import { PACIFIER_STORY_ZH as pacifierStory } from "@/games/pacifierstory/zh";
import { KITA_STORY_ZH as kitaStory } from "@/games/kitastory/zh";
import { HAIR_STORY_ZH as hairStory } from "@/games/hairstory/zh";
import { HAIR_SHOWER_ZH as hairShower } from "@/games/hairshower/zh";
import { OWN_BED_ZH as ownBed } from "@/games/ownbed/zh";
import { LAST_LIGHT_ZH as lastLight } from "@/games/lastlight/zh";
import { CHILDMINDER_ZH as childminder } from "@/games/childminder/zh";
import { NIGHT_MILK_ZH as nightMilk } from "@/games/nightmilk/zh";
import { GOODBYE_MILK_ZH as goodbyeMilk } from "@/games/milkgoodbye/zh";
import { PACIFIER_TREE_ZH as pacifierTree } from "@/games/pacifiertree/zh";
import { BOTTLE_STORY_ZH as bottleStory } from "@/games/bottlestory/zh";
import { BED_STORY_ZH as bedStory } from "@/games/bedstory/zh";
import { TRANSLATION as cloudTrip } from "@/games/adventure/stories/cloudTrip/lines.zh";
import { TRANSLATION as fireRescue } from "@/games/adventure/stories/fireRescue/lines.zh";
import { TRANSLATION as winterForest } from "@/games/adventure/stories/winterForest/lines.zh";
import { TRANSLATION as treasureIsland } from "@/games/adventure/stories/treasureIsland/lines.zh";
import { CAUSE_SCENES_ZH as cause } from "@/games/cause/scenes.zh";
import type { LanguageTexts } from ".";

// Everything in Chinese that lives in files of its own, one chunk loaded only when the app plays in Chinese
// (see index.ts). A new Chinese file is listed here; texts.test.ts checks that none is missing.

/** The Chinese texts. */
export const TEXTS: LanguageTexts = {
  pack,
  scenes: {
    badezimmer,
    bauernhof,
    baustelle,
    dinotal,
    feuerwache,
    flughafen,
    gutenacht,
    herbst,
    hof,
    kinderarzt,
    kita,
    kueche,
    ostern,
    spielplatz,
    stadt,
    strand,
    supermarkt,
    unterwasser,
    wald,
    weltall,
    winter,
    winterbaustelle,
    zoo,
  },
  animals,
  shadows,
  socks,
  teethSteps,
  teethDaytime,
  milkChain,
  pacifierStory,
  kitaStory,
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
  cause,
  seo,
  stories: { cloudTrip, fireRescue, treasureIsland, winterForest },
};
