import { expect, test } from "bun:test";
import { BED_STORIES } from "./BedStoryGame";

// A cover naming a chapter rather than a page found no picture on the dev server and, in the built site, broke the whole
// book: a flap story's `pictureOf` looks the id up among its pages (22 December 2026, „stadt“ and „garten“).
test("every story's cover is a page of its own story", () => {
  for (const story of BED_STORIES) {
    const pages = story.chapters.flatMap((chapter) => chapter.pages.map((page) => page.id));
    expect(pages, `${story.href}: cover „${story.cover}“`).toContain(story.cover);
  }
});
