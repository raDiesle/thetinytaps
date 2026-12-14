import type { StoryLength } from "./stories/story";

/** The 3D stories to choose from on the start screen. */
export type AdventureStoryId = "schatzinsel" | "wolkenreise" | "feuerwehr" | "winterwald";

/**
 * Only the story played last and how long it is played are kept: music and Tapsi's language
 * come from the home page, the glow and the child figure are always on.
 */
export interface AdventureSettings {
  /** The story played last, marked on the start screen. */
  story: AdventureStoryId;
  /** How long a story that comes in several lengths is played (Die Schatzinsel), chosen in the row above the cards. */
  length: StoryLength;
}

export const DEFAULT_ADVENTURE_SETTINGS: AdventureSettings = { story: "schatzinsel", length: "normal" };

export const ADVENTURE_SETTINGS_KEY = "tinytaps.adventure.v3";
