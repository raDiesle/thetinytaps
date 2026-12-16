import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { languagePrefix, SEO_LANGUAGES } from "@/content/seo";
import { SEO_TEXTS } from "@/content/seo.de";
import { APP_LANGUAGES } from "@/lib/language";
import { seoWords } from "@/lib/seoText";
import {
  CHANNEL_PLAYLIST,
  FILE_NAME,
  PLAYLIST_LIMIT,
  TAGS_LIMIT,
  TITLE_LIMIT,
  tagLine,
  tagsLength,
  YOUTUBE_VIDEOS,
  type YouTubeVideoId,
  youtubeSheet,
  youtubeTags,
  youtubeText,
} from "./youtubeTexts";

const IDS = Object.keys(YOUTUBE_VIDEOS) as YouTubeVideoId[];

describe("the texts for YouTube (Y-18)", () => {
  test.each(IDS)("%s: titles fit a search result", (id) => {
    for (const title of Object.values(YOUTUBE_VIDEOS[id].title as Record<string, string>)) expect(title.length, title).toBeLessThanOrEqual(TITLE_LIMIT);
  });

  test.each(IDS)("%s: the description leads to the game in every language, its own words first", (id) => {
    // A game still being built (the Mutmach-Lied's poster) has its texts waiting in SEO_TEXTS: its video may be made first.
    expect(
      SEO_TEXTS.find((page) => page.path === YOUTUBE_VIDEOS[id].path),
      id,
    ).toBeDefined();
    for (const language of SEO_LANGUAGES) {
      const text = youtubeText(id, language);
      expect(text.language, `${id} ${language}`).toBe(language);
      expect(text.description).toContain(`▶ https://www.littlestepstogrow.com${languagePrefix(language)}${YOUTUBE_VIDEOS[id].path}`);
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
    expect(YOUTUBE_VIDEOS.toepfchen.about).toBeDefined();
  });

  test("a video gets its title in its language where it has one, else the English one", () => {
    expect(youtubeText("toepfchen-warten", "ru").title).toBe(YOUTUBE_VIDEOS["toepfchen-warten"].title.en);
    // The Tidy-Up Song, the Brush Your Teeth Song and the potty story are made in every app language (3, 4 and 9
    // December 2026), so each of their videos has its title in its language.
    for (const id of ["aufraeumlied", "aufraeumlied-10", "zaehne", "toepfchen"] as const)
      for (const language of APP_LANGUAGES) expect(youtubeText(id, language).title).toBe((YOUTUBE_VIDEOS[id].title as Record<string, string>)[language]);
  });

  // Everything for the upload stands in the language's one file, to copy from (user request, 7 December 2026): tags and
  // Studio's fields were handed over in the chat and a summary file of their own, which the user had to look for.
  test.each(IDS)("%s: a video with its own words has its tags in every app language, within YouTube's limit", (id) => {
    if (!(YOUTUBE_VIDEOS[id] as { about?: unknown }).about) return;
    for (const language of APP_LANGUAGES) {
      const tags = (YOUTUBE_VIDEOS[id] as { tags?: Record<string, readonly string[]> }).tags?.[language];
      expect(tags?.length, `${id} ${language}`).toBeGreaterThan(4);
      expect(tagsLength(tags ?? []), `${id} ${language}`).toBeLessThanOrEqual(TAGS_LIMIT);
    }
  });

  test("every language has its one playlist for all its videos, the German one as named on the channel", () => {
    expect(CHANNEL_PLAYLIST.de).toBe("Alltagshelfer - Geschichten und Lieder für Kleinkinder");
    for (const language of APP_LANGUAGES) {
      const name = CHANNEL_PLAYLIST[language];
      expect(name.length, language).toBeGreaterThan(0);
      expect(name.length, language).toBeLessThanOrEqual(PLAYLIST_LIMIT);
      if (["ru", "zh", "hi", "ar"].includes(language)) expect(name, language).not.toMatch(/[A-Za-z]/);
    }
    expect(new Set(APP_LANGUAGES.map((language) => CHANNEL_PLAYLIST[language])).size).toBe(APP_LANGUAGES.length);
    // No video names a playlist of its own any more: every sheet points at its language's one.
    for (const [id, video] of Object.entries(YOUTUBE_VIDEOS)) expect("playlist" in video, id).toBe(false);
    for (const id of Object.keys(YOUTUBE_VIDEOS) as YouTubeVideoId[])
      for (const language of APP_LANGUAGES) expect(youtubeSheet(id, language)).toContain(`\nPlaylist: ${CHANNEL_PLAYLIST[language]} `);
  });

  test.each(["aufraeumlied", "aufraeumlied-10", "zaehne"] as const)("%s: its .youtube.txt holds every field of YouTube Studio", (id) => {
    for (const language of APP_LANGUAGES) {
      const sheet = youtubeSheet(id, language, { heading: "Kapitel", marks: "0:00 Los" });
      const { title, description } = youtubeText(id, language);
      expect(sheet).toContain(`${title}\n`);
      expect(sheet).toContain(`${description}\n\nKapitel:\n0:00 Los`);
      expect(sheet).toContain(tagLine(youtubeTags(id, language)));
      for (const field of [
        "Video",
        "Vorschaubild",
        "Playlist",
        "Zielgruppe",
        "Altersbeschränkung",
        "Veränderte oder synthetische Inhalte",
        "Videosprache",
        "Untertitel",
        "Abspannbildschirm und Infokarten",
        "Kategorie",
        "Lizenz",
        "Shorts-Remixe",
        "Kommentare",
        "Sichtbarkeit",
      ])
        expect(sheet, `${id} ${language} ${field}`).toContain(`\n${field}: `);
      expect(sheet).toContain(`${FILE_NAME}.srt`);
    }
  });

  test("Shorts may borrow a song, never the potty's, and nothing of a video without one", () => {
    const remix = (id: YouTubeVideoId) => youtubeSheet(id, "en").match(/\nShorts-Remixe: (.*)\n/)?.[1] ?? "";
    for (const id of IDS) {
      const video = YOUTUBE_VIDEOS[id] as { song: boolean; noAudioRemix?: boolean };
      const audio = remix(id).startsWith("Nur Audio-Remixe");
      expect(audio, id).toBe(video.song && !video.noAudioRemix);
      if (!audio) expect(remix(id), id).toBe("Keine Remixe zulassen");
    }
    for (const id of IDS.filter((id) => id.startsWith("toepfchen"))) expect(remix(id), id).toBe("Keine Remixe zulassen");
  });

  test("the tool puts the files' name where the sheet holds its place", () => {
    const tool = readFileSync(join(import.meta.dir, "..", "..", "tools", "video.ts"), "utf8");
    expect(tool).toContain(`replaceAll("${FILE_NAME}", fileName)`);
  });
});
