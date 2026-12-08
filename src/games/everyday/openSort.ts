import type { StorySort } from "./stories";

// Kept apart from the game's code and importing only a type: the shelf's stack of story books uses it, and must not pull
// the Everyday Stories' code into the home page's chunk.

/** Router state that opens „Everyday Stories“ at one sort's cards: a book taken from the shelf's stack (`ShelfStack`). */
export interface OpenSortState {
  /** The sort whose cards the menu moves to once the book lies open. */
  sort: StorySort;
}

/** The router state for the book of the sort `sort`: `navigate("/alltagsgeschichten/", { state: openSort("angst") })`. */
export const openSort = (sort: StorySort): OpenSortState => ({ sort });

/** The sort a page's router state asks for, if any. */
export const sortToOpen = (state: unknown): StorySort | undefined =>
  typeof state === "object" && state !== null && typeof (state as Partial<OpenSortState>).sort === "string" ? (state as OpenSortState).sort : undefined;
