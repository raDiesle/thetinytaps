/** What „Everyday Stories“ keeps: only the story read last, marked on its card. */
export interface EverydaySettings {
  /** The story read last (an id from `EVERYDAY_STORIES`). */
  story: string;
}

export const DEFAULT_EVERYDAY_SETTINGS: EverydaySettings = { story: "anschnallen" };

export const EVERYDAY_SETTINGS_KEY = "tinytaps.everydayStories.v1";
