import { EN as badezimmer } from "@/games/scenes/badezimmer/en";
import { EN as bauernhof } from "@/games/scenes/bauernhof/en";
import { EN as baustelle } from "@/games/scenes/baustelle/en";
import { EN as dinotal } from "@/games/scenes/dinotal/en";
import { EN as feuerwache } from "@/games/scenes/feuerwache/en";
import { EN as flughafen } from "@/games/scenes/flughafen/en";
import { EN as gutenacht } from "@/games/scenes/gutenacht/en";
import { EN as herbst } from "@/games/scenes/herbst/en";
import { EN as hof } from "@/games/scenes/hof/en";
import { EN as kinderarzt } from "@/games/scenes/kinderarzt/en";
import { EN as kita } from "@/games/scenes/kita/en";
import { EN as kueche } from "@/games/scenes/kueche/en";
import { EN as ostern } from "@/games/scenes/ostern/en";
import { EN as spielplatz } from "@/games/scenes/spielplatz/en";
import { EN as stadt } from "@/games/scenes/stadt/en";
import { EN as strand } from "@/games/scenes/strand/en";
import { EN as supermarkt } from "@/games/scenes/supermarkt/en";
import { EN as unterwasser } from "@/games/scenes/unterwasser/en";
import { EN as wald } from "@/games/scenes/wald/en";
import { EN as weltall } from "@/games/scenes/weltall/en";
import { EN as winter } from "@/games/scenes/winter/en";
import { EN as winterbaustelle } from "@/games/scenes/winterbaustelle/en";
import { EN as zoo } from "@/games/scenes/zoo/en";
import type { LanguageTexts } from ".";

// Lebendige Bilder in English: each picture's words (its folder's `en.ts`), a chunk of its own loaded with /bilder/ and its
// pictures (`withTexts` in App.tsx and src/games/scenes/catalog.ts), never with the language's texts before the first
// screen (see index.ts). The pictures' titles stay there (`titles.en.ts`), for the cards, trophies and search.

/** The English words of every picture of Lebendige Bilder. */
export const TEXTS: LanguageTexts = {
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
};
