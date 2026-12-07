/** S: a few hours, M: a day or two, L: several days or more. */
export type Effort = "S" | "M" | "L";

export interface Idea {
  /** Area prefix and number, e.g. "N-04". */
  id: string;
  emoji: string;
  title: string;
  /** What it is and how it plays. */
  text: string;
  /** What the child gets out of it, or why it is worth doing. */
  why?: string;
  effort: Effort;
  /** Already on the README roadmap or in the "bald" list. */
  planned?: boolean;
  /** Already in the app: no longer shown on /management/, kept only so its number stays taken and links to it work. */
  done?: boolean;
  /**
   * On a done or rejected idea only: what of it was built, and what was left out on purpose. Never on an open idea –
   * an idea is done once it is built, and what is still left becomes a new idea of its own (`content.test.ts`).
   */
  partial?: string;
  /** Decided against it: stays in the list (and keeps its number) so it isn't suggested again. */
  rejected?: boolean;
  /**
   * Parked by the user (🅿️ on /management/): open, but done only when the user names it in so many words – what
   * those words are stands here, in German. Never built, generated or recorded with others, never put into a batch
   * or the picture queue, and never offered as next step (user decision, November 2026, H-88).
   */
  parked?: string;
  /**
   * The user asked for it as high priority („hohe Prio“): an open idea shows 🔥 on /management/, so it is found first
   * when picking what to build next. Only the user sets it; it says nothing once the idea is done or rejected.
   */
  high?: boolean;
}

export type IdeaStatus = "done" | "open" | "rejected";

/** A rejected idea counts as rejected even if a part of it is in the app, so nobody builds the rest. */
export const ideaStatus = (idea: Idea): IdeaStatus => (idea.done ? "done" : idea.rejected ? "rejected" : "open");

export interface IdeaArea {
  /** Tells areas apart that share a prefix (the Gefühle book's two games, both C); defaults to the prefix. */
  key?: string;
  prefix: string;
  emoji: string;
  title: string;
  /** Short note that holds for every idea of the area. */
  intro?: string;
  ideas: Idea[];
}

/** What tells an area apart on /management/ (its filter, its row in the overview). */
export const areaKey = (area: IdeaArea): string => area.key ?? area.prefix;

/** A few areas of the same kind, shown under one heading. */
export interface IdeaGroup {
  emoji: string;
  title: string;
  areas: IdeaArea[];
}

export const EFFORT_LABELS: Record<Effort, string> = {
  S: "klein",
  M: "mittel",
  L: "groß",
};
