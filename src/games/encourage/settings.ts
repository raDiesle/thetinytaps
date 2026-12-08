/** The poster's paper: A4 for any printer, A3 for a bigger one or a copy shop. */
export type Paper = "A4" | "A3";

/**
 * What grown-ups choose over the print view: the paper. The child's name on top was taken out again (user feedback,
 * 8 December 2026: it did not work and wasn't needed); a name kept from before stays unread in the stored settings.
 */
export interface EncourageSettings {
  paper: Paper;
}

export const DEFAULT_ENCOURAGE_SETTINGS: EncourageSettings = { paper: "A4" };

export const ENCOURAGE_SETTINGS_KEY = "tinytaps.encourage.v1";
