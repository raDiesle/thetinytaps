import { HI as badezimmer } from "@/games/scenes/badezimmer/hi";
import { HI as bauernhof } from "@/games/scenes/bauernhof/hi";
import { HI as baustelle } from "@/games/scenes/baustelle/hi";
import { HI as dinotal } from "@/games/scenes/dinotal/hi";
import { HI as feuerwache } from "@/games/scenes/feuerwache/hi";
import { HI as flughafen } from "@/games/scenes/flughafen/hi";
import { HI as gutenacht } from "@/games/scenes/gutenacht/hi";
import { HI as herbst } from "@/games/scenes/herbst/hi";
import { HI as hof } from "@/games/scenes/hof/hi";
import { HI as kinderarzt } from "@/games/scenes/kinderarzt/hi";
import { HI as kita } from "@/games/scenes/kita/hi";
import { HI as kueche } from "@/games/scenes/kueche/hi";
import { HI as ostern } from "@/games/scenes/ostern/hi";
import { HI as spielplatz } from "@/games/scenes/spielplatz/hi";
import { HI as stadt } from "@/games/scenes/stadt/hi";
import { HI as strand } from "@/games/scenes/strand/hi";
import { HI as supermarkt } from "@/games/scenes/supermarkt/hi";
import { HI as unterwasser } from "@/games/scenes/unterwasser/hi";
import { HI as wald } from "@/games/scenes/wald/hi";
import { HI as weltall } from "@/games/scenes/weltall/hi";
import { HI as winter } from "@/games/scenes/winter/hi";
import { HI as winterbaustelle } from "@/games/scenes/winterbaustelle/hi";
import { HI as zoo } from "@/games/scenes/zoo/hi";
import type { LanguageTexts } from ".";

// Lebendige Bilder in Hindi: each picture's words (its folder's `hi.ts`), a chunk of its own loaded with /bilder/ and its
// pictures (`withTexts` in App.tsx and src/games/scenes/catalog.ts), never with the language's texts before the first
// screen (see index.ts). The pictures' titles stay there (`titles.hi.ts`), for the cards, trophies and search.

/** The Hindi words of every picture of Lebendige Bilder. */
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
