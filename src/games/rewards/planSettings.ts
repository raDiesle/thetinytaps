import type { StarLog } from "./board";
import { type Plan, planFromTemplate } from "./plan";
import type { PlanPrintOptions } from "./PlanPrint";

export interface PlannerSettings {
  plans: Plan[];
  /** Id of the plan shown. */
  current: string;
  print: PlanPrintOptions;
}

/**
 * The plan older versions showed before anything was saved (their morning routine, fixed id): kept only where it has
 * ticks. Its template is gone (Morgen and Abend are one page now), so it is kept here as it was.
 */
const OLD_FIRST: Plan = {
  ...planFromTemplate({
    id: "morgenroutine",
    emoji: "🌅",
    label: {
      de: "Morgenroutine",
      en: "Morning routine",
      zh: "早晨日程",
      hi: "सुबह का रूटीन",
      es: "Rutina de la mañana",
      ar: "روتين الصباح",
      ru: "Утренний распорядок",
    },
    view: "day",
    days: ["aufstehen", "anziehen", "fruehstueck", "zaehne", "schuhe"],
    slots: { zaehne: "morning" },
    title: { de: "Mein Morgen", en: "My morning", zh: "我的早上", hi: "मेरी सुबह", es: "Mi mañana", ar: "صباحي", ru: "Моё утро" },
    hint: { de: "", en: "", zh: "", hi: "", es: "", ar: "", ru: "" },
  }),
  id: "erster-plan",
  // Older versions drew it with the plain line and no ground, before new charts started with a style of their own.
  frame: undefined,
  ground: undefined,
};

/** No plan yet: the page opens with the wizard until a board or plan is made. */
export const DEFAULT_PLANNER_SETTINGS: PlannerSettings = {
  plans: [],
  current: "",
  print: { orientation: "auto", color: true },
};

/** The defaults on this device: none, or the old first plan while its ticks are kept and nothing was saved over it. */
export const plannerDefaults = (log: StarLog): PlannerSettings =>
  log[OLD_FIRST.id] ? { ...DEFAULT_PLANNER_SETTINGS, plans: [OLD_FIRST], current: OLD_FIRST.id } : DEFAULT_PLANNER_SETTINGS;

/** Plans and print options; the ticks live with the Belohnungstafel's stars (`REWARDS_STARS_KEY`), by plan id. */
export const PLANNER_SETTINGS_KEY = "tinytaps.planner.v1";
