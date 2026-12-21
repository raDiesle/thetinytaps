import { RU as badezimmer } from "@/games/scenes/badezimmer/ru";
import { RU as bauernhof } from "@/games/scenes/bauernhof/ru";
import { RU as baustelle } from "@/games/scenes/baustelle/ru";
import { RU as dinotal } from "@/games/scenes/dinotal/ru";
import { RU as feuerwache } from "@/games/scenes/feuerwache/ru";
import { RU as flughafen } from "@/games/scenes/flughafen/ru";
import { RU as gutenacht } from "@/games/scenes/gutenacht/ru";
import { RU as herbst } from "@/games/scenes/herbst/ru";
import { RU as hof } from "@/games/scenes/hof/ru";
import { RU as kinderarzt } from "@/games/scenes/kinderarzt/ru";
import { RU as kita } from "@/games/scenes/kita/ru";
import { RU as kueche } from "@/games/scenes/kueche/ru";
import { RU as ostern } from "@/games/scenes/ostern/ru";
import { RU as spielplatz } from "@/games/scenes/spielplatz/ru";
import { RU as stadt } from "@/games/scenes/stadt/ru";
import { RU as strand } from "@/games/scenes/strand/ru";
import { RU as supermarkt } from "@/games/scenes/supermarkt/ru";
import { RU as unterwasser } from "@/games/scenes/unterwasser/ru";
import { RU as wald } from "@/games/scenes/wald/ru";
import { RU as weltall } from "@/games/scenes/weltall/ru";
import { RU as winter } from "@/games/scenes/winter/ru";
import { RU as winterbaustelle } from "@/games/scenes/winterbaustelle/ru";
import { RU as zoo } from "@/games/scenes/zoo/ru";
import type { LanguageTexts } from ".";

// Lebendige Bilder in Russian: each picture's words (its folder's `ru.ts`), a chunk of its own loaded with /bilder/ and its
// pictures (`withTexts` in App.tsx and src/games/scenes/catalog.ts), never with the language's texts before the first
// screen (see index.ts). The pictures' titles stay there (`titles.ru.ts`), for the cards, trophies and search.

/** The Russian words of every picture of Lebendige Bilder. */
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
