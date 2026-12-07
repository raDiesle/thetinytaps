import { expect, test } from "bun:test";
import { IDEA_AREAS } from "@/content/ideas";
import { FEELING_SONG_ORDER, FEELING_SONGS, feelingLyricsOf } from "./feelingSongDrafts";
import { DRAFT_LANGUAGES } from "./songDrafts";

const IDEAS = new Set(IDEA_AREAS.flatMap((area) => area.ideas.map((idea) => idea.id)));

test("every song about feelings belongs to real ideas, names its tempo and is written in every app language", () => {
  expect(new Set(FEELING_SONGS.map((song) => song.id)).size).toBe(FEELING_SONGS.length);
  expect([...FEELING_SONG_ORDER].sort()).toEqual(DRAFT_LANGUAGES.map((language) => language.id).sort());
  expect(FEELING_SONG_ORDER.slice(0, 2)).toEqual(["de", "en"]);
  for (const song of FEELING_SONGS) {
    for (const id of song.ideas) expect(IDEAS.has(id), `${song.id}: ${id}`).toBe(true);
    expect(song.style, song.id).toContain(`${song.bpm} BPM`);
    for (const { id } of DRAFT_LANGUAGES) {
      expect(song.names[id], `${song.id} ${id}`).toBeTruthy();
      const sections = song.words[id];
      expect(
        sections.map((section) => section.tag),
        `${song.id} ${id}`,
      ).toEqual(song.words.en.map((section) => section.tag));
      for (const section of sections) expect(section.lines.length, `${song.id} ${id} ${section.tag}`).toBeGreaterThan(1);
      expect(feelingLyricsOf(sections).endsWith("[End]"), `${song.id} ${id}`).toBe(true);
    }
  }
});

// The same voice and the same few exclusions as the timer's songs (`/musik-erzeugen`): one warm natural adult voice,
// never a child's, and Exclude Styles of 2–4 bare elements with nothing negated in the style.
test("every song about feelings asks for a natural adult voice and excludes only a few bare elements", () => {
  for (const song of FEELING_SONGS) {
    expect(song.style, song.id).toMatch(/one [a-z ]*natural adult lead voice in a relaxed middle range/);
    expect(song.style, song.id).not.toMatch(/\b(no|without)\s/i);
    const excluded = song.exclude.split(",").map((item) => item.trim());
    expect(excluded.length, song.id).toBeGreaterThanOrEqual(2);
    expect(excluded.length, song.id).toBeLessThanOrEqual(4);
    expect(excluded, song.id).toContain("child vocals");
    expect(excluded, song.id).toContain("auto-tune");
  }
});

// Names and choruses are our own (P-06): never a known song's title or a sentence the area keeps from titles.
test("no song about feelings takes a known title, and the scripts hold no Latin letters", () => {
  const known = /wie schön, dass du geboren bist|you are enough|ich bin genug|du bist gut, so wie du bist|mein körper gehört mir|just the way you are/i;
  for (const song of FEELING_SONGS) {
    for (const { id } of DRAFT_LANGUAGES) {
      expect(song.names[id], `${song.id} ${id}`).not.toMatch(known);
      expect(feelingLyricsOf(song.words[id]), `${song.id} ${id}`).not.toMatch(known);
    }
    for (const id of ["ru", "zh", "hi", "ar"] as const) {
      const sung = song.words[id].flatMap((section) => section.lines).join(" ");
      expect(sung, `${song.id} ${id}`).not.toMatch(/[A-Za-z]/);
      expect(song.names[id], `${song.id} ${id}`).not.toMatch(/[A-Za-z]/);
    }
  }
});
