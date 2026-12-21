import { ES as badezimmer } from "@/games/scenes/badezimmer/es";
import { ES as bauernhof } from "@/games/scenes/bauernhof/es";
import { ES as baustelle } from "@/games/scenes/baustelle/es";
import { ES as dinotal } from "@/games/scenes/dinotal/es";
import { ES as feuerwache } from "@/games/scenes/feuerwache/es";
import { ES as flughafen } from "@/games/scenes/flughafen/es";
import { ES as gutenacht } from "@/games/scenes/gutenacht/es";
import { ES as herbst } from "@/games/scenes/herbst/es";
import { ES as hof } from "@/games/scenes/hof/es";
import { ES as kinderarzt } from "@/games/scenes/kinderarzt/es";
import { ES as kita } from "@/games/scenes/kita/es";
import { ES as kueche } from "@/games/scenes/kueche/es";
import { ES as ostern } from "@/games/scenes/ostern/es";
import { ES as spielplatz } from "@/games/scenes/spielplatz/es";
import { ES as stadt } from "@/games/scenes/stadt/es";
import { ES as strand } from "@/games/scenes/strand/es";
import { ES as supermarkt } from "@/games/scenes/supermarkt/es";
import { ES as unterwasser } from "@/games/scenes/unterwasser/es";
import { ES as wald } from "@/games/scenes/wald/es";
import { ES as weltall } from "@/games/scenes/weltall/es";
import { ES as winter } from "@/games/scenes/winter/es";
import { ES as winterbaustelle } from "@/games/scenes/winterbaustelle/es";
import { ES as zoo } from "@/games/scenes/zoo/es";
import type { LanguageTexts } from ".";

// Lebendige Bilder in Spanish: each picture's words (its folder's `es.ts`), a chunk of its own loaded with /bilder/ and its
// pictures (`withTexts` in App.tsx and src/games/scenes/catalog.ts), never with the language's texts before the first
// screen (see index.ts). The pictures' titles stay there (`titles.es.ts`), for the cards, trophies and search.

/** The Spanish words of every picture of Lebendige Bilder. */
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
