import type { ReactNode } from "react";
import { type EnglishFirst, useAppLanguage, useT } from "@/lib/language";

// What a print instruction names to buy is linked as a search at the Amazon store of the visitor's country (user
// request, 5 December 2026: „Link zu Amazon dieses Landes für die Suche“) – never a shop of one country on every screen,
// and no store where the country has none (Russia, China): then nothing is linked.

/** Reward stickers for the printed board's stars, as an example to buy on amazon.de (the user's pick, November 2026). */
export const STICKER_EXAMPLE = "https://www.amazon.de/dp/B0FN3HCT7Y";
/** Self-adhesive Velcro dots for the picture cards, as a search on amazon.de (the user's pick: a search, so it never runs out). */
export const VELCRO_EXAMPLE = "https://www.amazon.de/s?k=klettpunkte+selbstklebend";

/** Amazon's store for each country that has one, by the region of a browser language („de-AT“ → AT). */
const AMAZON_BY_REGION: Record<string, string> = {
  DE: "amazon.de",
  AT: "amazon.de",
  CH: "amazon.de",
  LU: "amazon.de",
  LI: "amazon.de",
  GB: "amazon.co.uk",
  IE: "amazon.co.uk",
  US: "amazon.com",
  CA: "amazon.ca",
  AU: "amazon.com.au",
  NZ: "amazon.com.au",
  IN: "amazon.in",
  ES: "amazon.es",
  MX: "amazon.com.mx",
  BR: "amazon.com.br",
  FR: "amazon.fr",
  BE: "amazon.com.be",
  IT: "amazon.it",
  NL: "amazon.nl",
  SE: "amazon.se",
  PL: "amazon.pl",
  TR: "amazon.com.tr",
  AE: "amazon.ae",
  SA: "amazon.sa",
  EG: "amazon.eg",
  JP: "amazon.co.jp",
  SG: "amazon.sg",
};

/** Where the browser names no country: the store most speakers of the app language reach. Chinese and Russian have none. */
const AMAZON_BY_LANGUAGE = new Map([
  ["de", "amazon.de"],
  ["en", "amazon.com"],
  ["es", "amazon.es"],
  ["hi", "amazon.in"],
  ["ar", "amazon.ae"],
]);

/**
 * The Amazon store of the visitor's country: the first browser language naming a country with a store, else the store
 * of the app language, else none.
 */
export function amazonStore(browserLanguages: readonly string[], appLanguage: string): string | undefined {
  for (const tag of browserLanguages) {
    const region = tag.split(/[-_]/)[1]?.toUpperCase();
    if (region && AMAZON_BY_REGION[region]) return AMAZON_BY_REGION[region];
  }
  return AMAZON_BY_LANGUAGE.get(appLanguage);
}

/**
 * What is searched for, in the store's own language: English (which every other store understands), German and
 * Spanish – search words, not texts shown, so they stay out of the app's translations.
 */
type Query = readonly [english: string, german: string, spanish: string];

/** Which of a query's words a store is searched with. */
const queryLanguage = (store: string) => (store === "amazon.de" ? 1 : store === "amazon.es" || store === "amazon.com.mx" ? 2 : 0);

/** A search link at the store, with nothing but the words searched for (no tracking parameters). */
export const amazonSearch = (store: string, query: Query) => `https://www.${store}/s?k=${encodeURIComponent(query[queryLanguage(store)]).replace(/%20/g, "+")}`;

/** The searches the print instructions link. */
export const QUERIES = {
  stickers: ["reward stickers for kids", "belohnungssticker kinder", "pegatinas premio niños"],
  velcro: ["self adhesive velcro dots", "klettpunkte selbstklebend", "puntos velcro adhesivos"],
  acrylic: ["acrylic picture frame", "acryl bilderrahmen", "marco metacrilato"],
  marker: ["whiteboard markers", "whiteboard marker", "rotuladores pizarra blanca"],
} satisfies Record<string, Query>;

/** The store of this visitor, as `amazonStore` finds it. */
function useStore() {
  const { id: language } = useAppLanguage();
  // A browser (or a test's stand-in) may name no language at all.
  const languages = typeof navigator === "undefined" ? [] : (navigator.languages ?? [navigator.language]);
  return amazonStore(languages.filter(Boolean), language);
}

/** A link to a search for something to buy, after a print instruction that names it; nothing where the country has no store. */
function ShopLink({ query, href, children }: { query: Query; href?: (store: string) => string | undefined; children: ReactNode }) {
  const store = useStore();
  if (!store) return null;
  return (
    <>
      {" "}
      <a href={href?.(store) ?? amazonSearch(store, query)} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    </>
  );
}

const VELCRO_WORDS: EnglishFirst = {
  en: "Velcro dots can be found here, for example.",
  de: "Klettpunkte gibt es zum Beispiel hier.",
  zh: "魔术贴圆点可以在这里找到。",
  hi: "वेल्क्रो डॉट यहाँ मिल सकते हैं।",
  es: "Puntos de velcro, por ejemplo aquí.",
  ar: "نقاط الفيلكرو موجودة هنا مثلًا.",
  ru: "Липучки можно найти, например, здесь.",
};
const STICKER_WORDS: EnglishFirst = {
  en: "Reward stickers can be found here, for example.",
  de: "Belohnungssticker gibt es zum Beispiel hier.",
  zh: "奖励贴纸可以在这里找到。",
  hi: "इनाम वाले स्टिकर यहाँ मिल सकते हैं।",
  es: "Pegatinas de premio, por ejemplo aquí.",
  ar: "ملصقات المكافأة موجودة هنا مثلًا.",
  ru: "Наклейки-награды можно найти, например, здесь.",
};
const ACRYLIC_WORDS: EnglishFirst = {
  en: "Acrylic frames can be found here, for example.",
  de: "Acrylrahmen gibt es zum Beispiel hier.",
  zh: "亚克力相框可以在这里找到。",
  hi: "ऐक्रिलिक फ़्रेम यहाँ मिल सकते हैं।",
  es: "Marcos de metacrilato, por ejemplo aquí.",
  ar: "إطارات الأكريليك موجودة هنا مثلًا.",
  ru: "Акриловые рамки можно найти, например, здесь.",
};
const MARKER_WORDS: EnglishFirst = {
  en: "Whiteboard markers can be found here, for example.",
  de: "Whiteboard-Stifte gibt es zum Beispiel hier.",
  zh: "白板笔可以在这里找到。",
  hi: "व्हाइटबोर्ड मार्कर यहाँ मिल सकते हैं।",
  es: "Rotuladores de pizarra, por ejemplo aquí.",
  ar: "أقلام السبورة البيضاء موجودة هنا مثلًا.",
  ru: "Маркеры для доски можно найти, например, здесь.",
};

/** „Klettpunkte gibt es zum Beispiel hier.“ – after every print instruction that names Velcro dots. */
export function VelcroLink() {
  const t = useT();
  return (
    <ShopLink query={QUERIES.velcro} href={(store) => (store === "amazon.de" ? VELCRO_EXAMPLE : undefined)}>
      {t(VELCRO_WORDS)}
    </ShopLink>
  );
}

/** „Belohnungssticker gibt es zum Beispiel hier.“ – after the print instructions that name stickers; on amazon.de the user's pick. */
export function StickerLink() {
  const t = useT();
  return (
    <ShopLink query={QUERIES.stickers} href={(store) => (store === "amazon.de" ? STICKER_EXAMPLE : undefined)}>
      {t(STICKER_WORDS)}
    </ShopLink>
  );
}

/** „Acrylrahmen gibt es zum Beispiel hier.“ – where a fixed sheet goes behind acrylic. */
export function AcrylicLink() {
  const t = useT();
  return <ShopLink query={QUERIES.acrylic}>{t(ACRYLIC_WORDS)}</ShopLink>;
}

/** „Whiteboard-Stifte gibt es zum Beispiel hier.“ – where circles are crossed off with a pen. */
export function MarkerLink() {
  const t = useT();
  return <ShopLink query={QUERIES.marker}>{t(MARKER_WORDS)}</ShopLink>;
}
