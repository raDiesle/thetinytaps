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
import type { LanguageTexts } from ".";

// Lebendige Bilder in Arabic: each picture's words (its folder's `ar.ts`), a chunk of its own loaded with /bilder/ and its
// pictures (`withTexts` in App.tsx and src/games/scenes/catalog.ts), never with the language's texts before the first
// screen (see index.ts). The pictures' titles stay there (`titles.ar.ts`), for the cards, trophies and search.

/** The Arabic words of every picture of Lebendige Bilder. */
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
