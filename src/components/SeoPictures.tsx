import type { TargetLanguageId } from "@/content/targetLanguages";
import { type AltTexts, picturesOf, SHARE_SIZE, shareFile } from "@/content/sharePictures";
import { BASE_URL, PROD } from "@/lib/buildInfo";
import "./seoPictures.css";

/** What every picture shows, one file per language, so only the visitor's is loaded. */
const ALTS: Partial<Record<TargetLanguageId, () => Promise<{ default: AltTexts }>>> = {
  de: () => import("@/content/share/de"),
  en: () => import("@/content/share/en"),
  zh: () => import("@/content/share/zh"),
  hi: () => import("@/content/share/hi"),
  es: () => import("@/content/share/es"),
  ar: () => import("@/content/share/ar"),
  ru: () => import("@/content/share/ru"),
};

/** Loads what the pictures show, in `language` or else in English. */
export const loadAlts = async (language: TargetLanguageId) => (await (ALTS[language] ?? ALTS.en)!()).default;

/** The built site has them in a folder of its own (tools/build.ts), the dev server reads them where they lie. */
const urlOf = (name: string) => (PROD ? `${BASE_URL}${shareFile(name)}` : `/_src/content/share/${name}.jpg`);

/**
 * Two or three pictures of the page `path` beside its words for grown-ups and search engines (`WordsPanel`), each with
 * what it shows (`alts`) for who can't see it. A module of its own, loaded by `WordsPanel` only once its place comes
 * near the screen, so a visit that never scrolls down to the words loads neither pictures nor their texts (V-10).
 */
export function SeoPictures({ path, alts }: { path: string; alts: AltTexts }) {
  return (
    <div className="seo-pictures">
      {picturesOf(path).map((name) => (
        <img
          key={name}
          src={urlOf(name)}
          alt={alts[name]}
          width={SHARE_SIZE.width}
          height={SHARE_SIZE.height}
          loading="lazy"
          decoding="async"
          // Not kept for offline: there the words stand without it, never a broken picture's sign.
          onError={(e) => {
            e.currentTarget.hidden = true;
          }}
        />
      ))}
    </div>
  );
}
