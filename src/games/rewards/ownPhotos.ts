import type { Board } from "./board";
import type { PartSign, WithSigns } from "./daySigns";
import type { Plan } from "./plan";

// The own photos a chart's cards, tasks and signs carry (T-13), and the same chart with some of them swapped for the
// photo drawn anew from them – with other words, another sticker or the chart's new frame (user request, 1 December
// 2026: words and sticker are changed on the card, the frame once for the whole chart). Pure data, nothing drawn here.

/** An own photo on a chart: its key, and the catalogue card it stands for (for the „card“ sticker). */
export interface OwnPhoto {
  key: string;
  card?: string;
}

/** The parts' own signs' photos. */
const signPhotos = (chart: WithSigns): OwnPhoto[] =>
  Object.values(chart.partSigns ?? {}).flatMap((sign) => (sign?.photo ? [{ key: sign.photo, card: sign.catalog }] : []));

/** Each key once, the first card naming it giving its catalogue card. */
const once = (photos: OwnPhoto[]): OwnPhoto[] => photos.filter((p, i) => photos.findIndex((q) => q.key === p.key) === i);

/** The own photos of a board's tasks and signs: everything the chart's frame applies to (never the child's photo). */
export const boardPhotos = (board: Board): OwnPhoto[] =>
  once([...board.tasks.flatMap((task) => (task.photo ? [{ key: task.photo, card: task.catalog }] : [])), ...signPhotos(board)]);

/** The own photos of a plan's cards, every day's, and its signs. */
export const planPhotos = (plan: Plan): OwnPhoto[] =>
  once([...plan.days.flatMap((steps) => steps.flatMap((step) => (step.photo ? [{ key: step.photo, card: step.catalog }] : []))), ...signPhotos(plan)]);

/** A key swapped where the map names it, else kept. */
const renamed = (rename: ReadonlyMap<string, string>, key: string) => rename.get(key) ?? key;

/** The signs with their photos swapped. */
function signsRenamed<T extends WithSigns>(chart: T, rename: ReadonlyMap<string, string>): T {
  if (!chart.partSigns) return chart;
  const partSigns = Object.fromEntries(
    Object.entries(chart.partSigns).map(([part, sign]): [string, PartSign | undefined] => [
      part,
      sign?.photo ? { ...sign, photo: renamed(rename, sign.photo) } : sign,
    ]),
  );
  return { ...chart, partSigns };
}

/** The board with its tasks' and signs' photos swapped by `rename` (old key → new key); every other photo kept. */
export const boardWithPhotos = (board: Board, rename: ReadonlyMap<string, string>): Board =>
  signsRenamed({ ...board, tasks: board.tasks.map((task) => (task.photo ? { ...task, photo: renamed(rename, task.photo) } : task)) }, rename);

/** The plan with its cards' and signs' photos swapped by `rename`, on every day alike. */
export const planWithPhotos = (plan: Plan, rename: ReadonlyMap<string, string>): Plan =>
  signsRenamed({ ...plan, days: plan.days.map((steps) => steps.map((step) => (step.photo ? { ...step, photo: renamed(rename, step.photo) } : step))) }, rename);
