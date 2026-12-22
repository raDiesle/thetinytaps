import { StoryBookGame } from "@/components/StoryChoice";
import { BOOK } from "./book";

/** „Bye-Bye, Bottle!“, read in chapters like the other chapter books (`ChapterBook`), opening at once on its choice. */
export function BottleStoryGame() {
  return <StoryBookGame book={BOOK} />;
}
