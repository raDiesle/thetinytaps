import { StoryBookGame } from "@/components/StoryChoice";
import { BOOK } from "./book";

export { titleAt } from "./book";

/** The book „Haare waschen“ with its two stories, read like the other chapter books (`ChapterBook`), opening at once on its choice. */
export function HairStoryGame() {
  return <StoryBookGame book={BOOK} />;
}
