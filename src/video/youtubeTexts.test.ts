import { describe, expect, test } from "bun:test";
import { SEO_LANGUAGES, seoFor } from "@/content/seo";
import { APP_LANGUAGES } from "@/lib/language";
import { seoWords } from "@/lib/seoText";
import { TITLE_LIMIT, YOUTUBE_VIDEOS, type YouTubeVideoId, youtubeText } from "./youtubeTexts";

const IDS = Object.keys(YOUTUBE_VIDEOS) as YouTubeVideoId[];

describe("the texts for YouTube (Y-18)", () => {
  test.each(IDS)("%s: titles fit a search result", (id) => {
    for (const title of Object.values(YOUTUBE_VIDEOS[id].title as Record<string, string>)) expect(title.length, title).toBeLessThanOrEqual(TITLE_LIMIT);
  });

  test.each(IDS)("%s: the description leads to the game in every language, its own words first", (id) => {
    expect(seoFor(YOUTUBE_VIDEOS[id].path), id).toBeDefined();
    for (const language of SEO_LANGUAGES) {
      const text = youtubeText(id, language);
      expect(text.language, `${id} ${language}`).toBe(language);
      const prefix = language === "de" ? "" : `/${language}`;
      expect(text.description).toContain(`▶ https://www.littlestepstogrow.com${prefix}${YOUTUBE_VIDEOS[id].path}`);
      expect(text.description.split("\n\n").length, `${id} ${language}`).toBe(3);
    }
  });

  // The description tells what this one video shows: the game's long text for search engines told of every picture,
  // kart race and marble run of the Timer under a video that is only the Tidy-Up Song (user feedback, 3 December 2026).
  test.each(IDS)("%s: the description never holds the game's long text", (id) => {
    for (const language of SEO_LANGUAGES) {
      const long = seoWords(YOUTUBE_VIDEOS[id].path, language)?.text;
      if (long) expect(youtubeText(id, language).description, `${id} ${language}`).not.toContain(long);
    }
  });

  test.each(IDS)("%s: its own words, where it has them, come first and in every app language", (id) => {
    const about = (YOUTUBE_VIDEOS[id] as { about?: Record<string, string> }).about;
    if (!about) return;
    for (const language of APP_LANGUAGES) {
      expect(about[language], `${id} ${language}`).toBeTruthy();
      expect(youtubeText(id, language).description.startsWith(about[language] ?? ""), `${id} ${language}`).toBe(true);
    }
  });

  test("a video the tool renders has its own words (the Tidy-Up Song, the Brush Your Teeth Song)", () => {
    expect(YOUTUBE_VIDEOS.aufraeumlied.about).toBeDefined();
    expect(YOUTUBE_VIDEOS["aufraeumlied-10"].about).toBeDefined();
    expect(YOUTUBE_VIDEOS.zaehne.about).toBeDefined();
  });

  test("a video gets its title in its language where it has one, else the English one", () => {
    expect(youtubeText("toepfchen", "ru").title).toBe(YOUTUBE_VIDEOS.toepfchen.title.en);
    // The Tidy-Up Song and the Brush Your Teeth Song are made in every app language (3 and 4 December 2026), so each
    // of their videos has its title in its language.
    for (const id of ["aufraeumlied", "aufraeumlied-10", "zaehne"] as const)
      for (const language of APP_LANGUAGES) expect(youtubeText(id, language).title).toBe((YOUTUBE_VIDEOS[id].title as Record<string, string>)[language]);
  });
});
