import { StoryBookGame } from "@/components/StoryChoice";
import { BOOK } from "./book";

export { titleAt } from "./book";

/** The book „Abstillen“, opening at once on the choice of its stories. */
export function MilkChainGame() {
  return <StoryBookGame book={BOOK} />;
}
