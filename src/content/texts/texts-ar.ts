import { ar as pack } from "@/content/ar";
import { SEO_AR as seo } from "@/content/seo.ar";
import { AR as badezimmer } from "@/games/scenes/badezimmer/ar";
import { AR as bauernhof } from "@/games/scenes/bauernhof/ar";
import { AR as baustelle } from "@/games/scenes/baustelle/ar";
import { AR as dinotal } from "@/games/scenes/dinotal/ar";
import { AR as feuerwache } from "@/games/scenes/feuerwache/ar";
import { AR as flughafen } from "@/games/scenes/flughafen/ar";
import { AR as gutenacht } from "@/games/scenes/gutenacht/ar";
import { AR as herbst } from "@/games/scenes/herbst/ar";
import { AR as hof } from "@/games/scenes/hof/ar";
import { AR as kinderarzt } from "@/games/scenes/kinderarzt/ar";
import { AR as kita } from "@/games/scenes/kita/ar";
import { AR as kueche } from "@/games/scenes/kueche/ar";
import { AR as ostern } from "@/games/scenes/ostern/ar";
import { AR as spielplatz } from "@/games/scenes/spielplatz/ar";
import { AR as stadt } from "@/games/scenes/stadt/ar";
import { AR as strand } from "@/games/scenes/strand/ar";
import { AR as supermarkt } from "@/games/scenes/supermarkt/ar";
import { AR as unterwasser } from "@/games/scenes/unterwasser/ar";
import { AR as wald } from "@/games/scenes/wald/ar";
import { AR as weltall } from "@/games/scenes/weltall/ar";
import { AR as winter } from "@/games/scenes/winter/ar";
import { AR as winterbaustelle } from "@/games/scenes/winterbaustelle/ar";
import { AR as zoo } from "@/games/scenes/zoo/ar";
import { ARABIC as animals } from "@/games/animals/content.ar";
import { ARABIC as shadows } from "@/games/shadows/content.ar";
import { ARABIC_TEXTS as socks } from "@/games/socks/content.ar";
import { STEP_TEXTS_AR as teethSteps } from "@/games/teeth/steps.ar";
import { DAYTIME_AR as teethDaytime } from "@/games/teeth/daytime.ar";
import { MILK_CHAIN_AR as milkChain } from "@/games/milkchain/ar";
import { PACIFIER_STORY_AR as pacifierStory } from "@/games/pacifierstory/ar";
import { KITA_STORY_AR as kitaStory } from "@/games/kitastory/ar";
import { HAIR_STORY_AR as hairStory } from "@/games/hairstory/ar";
import { HAIR_SHOWER_AR as hairShower } from "@/games/hairshower/ar";
import { OWN_BED_AR as ownBed } from "@/games/ownbed/ar";
import { LAST_LIGHT_AR as lastLight } from "@/games/lastlight/ar";
import { CHILDMINDER_AR as childminder } from "@/games/childminder/ar";
import { NIGHT_MILK_AR as nightMilk } from "@/games/nightmilk/ar";
import { GOODBYE_MILK_AR as goodbyeMilk } from "@/games/milkgoodbye/ar";
import { PACIFIER_TREE_AR as pacifierTree } from "@/games/pacifiertree/ar";
import { BOTTLE_STORY_AR as bottleStory } from "@/games/bottlestory/ar";
import { BED_STORY_AR as bedStory } from "@/games/bedstory/ar";
import { TRANSLATION as cloudTrip } from "@/games/adventure/stories/cloudTrip/lines.ar";
import { TRANSLATION as fireRescue } from "@/games/adventure/stories/fireRescue/lines.ar";
import { TRANSLATION as winterForest } from "@/games/adventure/stories/winterForest/lines.ar";
import { TRANSLATION as treasureIsland } from "@/games/adventure/stories/treasureIsland/lines.ar";
import { CAUSE_SCENES_AR as cause } from "@/games/cause/scenes.ar";
import type { LanguageTexts } from ".";

// Everything in Arabic that lives in files of its own, one chunk loaded only when the app plays in Arabic
// (see index.ts). A new Arabic file is listed here; texts.test.ts checks that none is missing.

/** The Arabic texts. */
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
