/** The poster's paper: A4 for any printer, A3 for a bigger one or a copy shop. */
export type Paper = "A4" | "A3";

/** What grown-ups set behind ⚙️: the child's name over the poster and the paper it is printed on. */
export interface EncourageSettings {
  /** The child's name („For Mila“), typed in the browser and kept only there; empty prints the poster's title instead. */
  name: string;
  paper: Paper;
}

export const DEFAULT_ENCOURAGE_SETTINGS: EncourageSettings = { name: "", paper: "A4" };

export const ENCOURAGE_SETTINGS_KEY = "tinytaps.encourage.v1";
