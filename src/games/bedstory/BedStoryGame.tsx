import { StoryBookGame } from "@/components/StoryChoice";
import { BOOK } from "./book";

export { titleAt } from "./book";

/** The book „Sleep Tight“ with its stories, read in chapters like the other chapter books (`ChapterBook`), opening at once on its choice. */
export function BedStoryGame() {
  return <StoryBookGame book={BOOK} />;
}
