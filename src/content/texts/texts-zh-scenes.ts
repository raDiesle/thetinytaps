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
import type { LanguageTexts } from ".";

// Lebendige Bilder in Chinese: each picture's words (its folder's `zh.ts`), a chunk of its own loaded with /bilder/ and its
// pictures (`withTexts` in App.tsx and src/games/scenes/catalog.ts), never with the language's texts before the first
// screen (see index.ts). The pictures' titles stay there (`titles.zh.ts`), for the cards, trophies and search.

/** The Chinese words of every picture of Lebendige Bilder. */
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
