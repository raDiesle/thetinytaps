import { StoryBookGame } from "@/components/StoryChoice";
import { BOOK } from "./book";

export { titleAt } from "./book";

/** The book „Schnullerfee“ with its two stories, read like the other chapter books (`ChapterBook`), opening at once on its choice. */
export function PacifierStoryGame() {
  return <StoryBookGame book={BOOK} />;
}
