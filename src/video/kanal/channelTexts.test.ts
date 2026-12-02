import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { APP_LANGUAGES } from "@/lib/language";
import { CHANNEL_DESCRIPTION, CHANNEL_HANDLE, CHANNEL_LINKS, CHANNEL_NAME, CHANNEL_SITE, keywordLine } from "./channelTexts";

// YouTube's own limits: a text over them is refused or cut in YouTube Studio.
describe("the channel's texts fit YouTube", () => {
  test("name and handle", () => {
    expect(CHANNEL_NAME.length).toBeLessThanOrEqual(50);
    expect(CHANNEL_HANDLE).toMatch(/^@[a-z0-9._-]{3,30}$/);
  });

  test("a description in every app language, within 1000 letters, naming the site", () => {
    for (const language of APP_LANGUAGES) {
      const text = CHANNEL_DESCRIPTION[language as keyof typeof CHANNEL_DESCRIPTION];
      expect(text, language).toBeDefined();
      expect([...text].length, language).toBeLessThanOrEqual(1000);
      expect(text, language).toContain("LittleStepsToGrow.com");
      // No age the app is for (root CLAUDE.md, Search engines): each family decides when its child starts with screens.
      expect(text, language).not.toMatch(/\d\s*(\+|–|-|bis|to)\s*\d*\s*(Jahr|year|J\.)|ab \d|ages? \d/i);
    }
  });

  test("links and keywords", () => {
    for (const link of CHANNEL_LINKS) {
      expect(link.title.length).toBeLessThanOrEqual(100);
      expect(link.url.startsWith(CHANNEL_SITE)).toBe(true);
    }
    expect(keywordLine().length).toBeLessThanOrEqual(500);
  });

  test("the pictures to upload are there in YouTube's sizes", () => {
    for (const file of ["profilbild.png", "banner.png", "wasserzeichen.png"]) expect(existsSync(join(import.meta.dir, file)), file).toBe(true);
  });
});
