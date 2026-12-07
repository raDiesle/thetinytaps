/** How a sheet shows on the screen: its pictures to tap (for the child), or its pages as they are printed (for grown-ups). */
export type View = "pictures" | "pages";

/** What „Zum Ausdrucken“ keeps: the sheet played last and how it is seen. */
export interface PrintablesSettings {
  /** The sheet's id (`SHEETS`). */
  sheet: string;
  view: View;
}

export const DEFAULT_PRINTABLES_SETTINGS: PrintablesSettings = { sheet: "mutmach-karten", view: "pictures" };

export const PRINTABLES_SETTINGS_KEY = "tinytaps.printables.v1";
