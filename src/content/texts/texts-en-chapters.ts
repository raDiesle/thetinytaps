import { MILK_CHAIN_EN as milkChain } from "@/games/milkchain/en";
import { PACIFIER_STORY_EN as pacifierStory } from "@/games/pacifierstory/en";
import { KITA_STORY_EN as kitaStory } from "@/games/kitastory/en";
import type { LanguageTexts } from ".";

// The stories told in chapters (`ChapterBook`) in English: a chunk of its own loaded with their books' pages (`withTexts`
// in App.tsx), never with the language's texts before the first screen (see index.ts).

/** The English chapter stories. */
export const TEXTS: LanguageTexts = { milkChain, pacifierStory, kitaStory };
