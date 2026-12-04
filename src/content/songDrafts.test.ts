import { expect, test } from "bun:test";
import { IDEA_AREAS, ideaStatus } from "@/content/ideas";
import { DRAFT_LANGUAGES, languagesOf, lyricsOf, SONG_DRAFTS } from "./songDrafts";

const IDEAS = new Set(IDEA_AREAS.flatMap((area) => area.ideas.map((idea) => idea.id)));

const VERSIONS = SONG_DRAFTS.flatMap((song) => song.versions.map((version) => ({ song, version, name: `${song.id} ${version.id}` })));

test("every song draft has unique ids, real ideas and a tempo in its style", () => {
  expect(new Set(SONG_DRAFTS.map((song) => song.id)).size).toBe(SONG_DRAFTS.length);
  for (const song of SONG_DRAFTS) {
    for (const id of song.ideas) expect(IDEAS.has(id), `${song.id}: ${id}`).toBe(true);
    expect(new Set(song.versions.map((version) => version.id)).size, song.id).toBe(song.versions.length);
  }
  for (const { version, name } of VERSIONS) expect(version.style, name).toContain(`${version.bpm} BPM`);
});

// Exclude Styles only shifts the odds and a long list dilutes it, and v6 ignores a „no …“ in the Style of Music
// (or even asks for the thing named): a few bare elements there, nothing negated in the style (`/musik-erzeugen`).
test("Exclude Styles holds 2–4 bare elements and the style negates nothing", () => {
  for (const { version, name } of VERSIONS) {
    const excluded = version.exclude.split(",").map((item) => item.trim());
    expect(excluded.length, name).toBeGreaterThanOrEqual(2);
    expect(excluded.length, name).toBeLessThanOrEqual(4);
    for (const item of excluded) expect(item, name).not.toMatch(/^(no|without|non)\b/i);
    expect(version.style, name).not.toMatch(/\b(no|without)\s/i);
  }
});

// Every minute is a block whose chorus sings the minutes left, counting down to one, in every language.
test("each version sings one block per minute, the minutes left counting down to one", () => {
  for (const { version, name } of VERSIONS) {
    expect(version.style, name).toContain(`about ${version.minutes} minutes`);
    for (const { id } of languagesOf(version)) {
      const words = version.words[id];
      if (!words) continue;
      expect(words.left.length, `${name} ${id}`).toBe(version.minutes);
      expect(words.verses.length, `${name} ${id}`).toBe(version.minutes);
      const lyrics = lyricsOf(words, version.bpm);
      let from = 0;
      for (const left of words.left) {
        const at = lyrics.indexOf(`[Chorus – ${left}]`, from);
        expect(at, `${name} ${id}: ${left}`).toBeGreaterThan(from - 1);
        expect(words.chorus(left).join(" ").toLowerCase(), `${name} ${id}`).toContain(left.toLowerCase());
        from = at + 1;
      }
      expect(lyrics.indexOf("[Countdown]"), `${name} ${id}`).toBeGreaterThan(from);
      expect(lyrics.endsWith("[End]"), `${name} ${id}`).toBe(true);
    }
  }
});

// Nobody knows what lies in a child's room (user feedback, 26 November 2026): the songs sing of things and their place,
// never of kinds of toys a child may not have.
test("the songs name no kinds of toys", () => {
  const toys =
    /\b(blocks?|bricks?|lego|cars?|trucks?|balls?|books?|teddy|teddies|dolls?|puzzles?|crayons?|bausteine?|klötze|autos?|bälle|ball|bücher|buch|kuscheltier\w*|teddys?|puppen?|puzzles?|stifte?)\b/i;
  for (const { version, name } of VERSIONS)
    for (const { id } of languagesOf(version)) {
      const words = version.words[id];
      if (words) expect(lyricsOf(words, version.bpm), `${name} ${id}`).not.toMatch(toys);
    }
});

// One tidying song that runs 5 or 10 minutes: the five fast, the ten calmer (user decision, 29 November 2026). Both
// versions share their start and end, so the child knows them as one song.
test("one tidying song: 5 minutes fast, 10 minutes calmer", () => {
  const tidying = SONG_DRAFTS.filter((song) => song.ideas.includes("H-119"));
  expect(tidying.length).toBe(1);
  const [song] = tidying;
  expect(song.versions.map((version) => version.minutes)).toEqual([5, 10]);
  const [five, ten] = song.versions;
  expect(five.bpm).toBeGreaterThanOrEqual(120);
  expect(ten.bpm).toBeLessThan(five.bpm - 20);
  const plain = (lines: string[]) =>
    lines.map((line) =>
      line
        .toLowerCase()
        .replace(/[^\p{L} ]/gu, "")
        .trim(),
    );
  for (const { id } of languagesOf(ten)) {
    const fast = five.words[id];
    const calm = ten.words[id];
    if (!fast || !calm) continue;
    expect(plain(calm.start).slice(1, 3), id).toEqual(plain(fast.start).slice(1, 3));
    expect(calm.chorus("x")[0], id).toBe(fast.chorus("x")[0]);
    expect(plain(calm.end), id).toEqual(plain(fast.end));
    expect(calm.left.slice(-5), id).toEqual(fast.left);
  }
});

// A timer's song belongs to a task, tidying up first – never a general countdown song for any picture (user decision,
// 26 November 2026; H-134 rejected): no draft stands for a rejected idea.
test("no song draft belongs to a rejected idea", () => {
  const rejected = new Set(IDEA_AREAS.flatMap((area) => area.ideas.filter((idea) => ideaStatus(idea) === "rejected").map((idea) => idea.id)));
  expect(rejected.has("H-134")).toBe(true);
  for (const song of SONG_DRAFTS) for (const id of song.ideas) expect(rejected.has(id), `${song.id}: ${id}`).toBe(false);
});

// A block lasts a minute: choruses and verses take 8 bars each, a post-chorus (the chorus's last two lines) 4, the break
// the rest. Suno plays no break longer than about 8 bars, so a fast version sings its chorus again instead (the German
// five minutes' first takes, 30 November 2026), and in a long song it shortened the slow version's 8 bars to 4, so that
// one sings the chorus's last two lines again (the German ten minutes, 4 December 2026).
test("each block's bars fill one minute at the version's tempo, with no break Suno would shorten", () => {
  for (const { version, name } of VERSIONS) {
    const lyrics = lyricsOf(version.words.de, version.bpm);
    const first = lyrics.indexOf("[Chorus");
    const block = lyrics.slice(first, lyrics.indexOf("[Verse 2]"));
    const sung = (block.match(/\[(Chorus|Verse)/g) ?? []).length - 1 + (block.match(/\[Post-Chorus\]/g) ?? []).length / 2;
    const breaks = [...block.matchAll(/\[Instrumental Break – (\d+) bars\]/g)].map((m) => Number(m[1]));
    expect(breaks.length, name).toBe(1);
    expect(breaks[0], name).toBeLessThanOrEqual(8);
    const seconds = ((sung * 8 + breaks[0]) * 4 * 60) / version.bpm;
    expect(Math.abs(seconds - 60), `${name}: ${seconds} s a block`).toBeLessThan(5);
  }
});

// The first German takes sang high and sounded artificial (user feedback, 30 November 2026): a song for small children
// asks for one warm natural adult voice in a middle range and keeps child voices and auto-tune out (study
// `singstimme-kinderlieder`), never leaving the voice to Suno.
test("every song asks for one natural adult voice in a middle range, never a child's voice", () => {
  for (const { version, name } of VERSIONS) {
    expect(version.style, name).toMatch(/one [a-z ]*natural adult lead voice in a relaxed middle range/);
    expect(version.exclude, name).toContain("child vocals");
    expect(version.exclude, name).toContain("auto-tune");
  }
});

// The user chose a woman's voice for the Tidy-Up Song (30 November 2026): every song names its voice, never leaving it
// to Suno, and the tidying song is sung by a woman in every version and language.
test("every song names who sings it, the tidying song a woman", () => {
  for (const song of SONG_DRAFTS) expect(["female", "male"], song.id).toContain(song.voice);
  expect(SONG_DRAFTS.find((song) => song.ideas.includes("H-119"))?.voice).toBe("female");
});

// Once a version is made in a language, its words stand here in that language (the five minutes in all seven, 3 December
// 2026), so every song in the app has its words beside it; a version's title is there in every app language.
test("the tidying song's five minutes are written in every app language, each version named in all of them", () => {
  const five = SONG_DRAFTS.find((song) => song.ideas.includes("H-119"))?.versions.find((version) => version.minutes === 5);
  expect(five && languagesOf(five).map((language) => language.id)).toEqual(DRAFT_LANGUAGES.map((language) => language.id));
  for (const { version, name } of VERSIONS) for (const { id } of DRAFT_LANGUAGES) expect(version.names[id], `${name} ${id}`).toBeTruthy();
});

// Where Suno drops a language's breaks, its words sing the whole chorus again after each verse, which fills the minute
// (Chinese, Arabic and Russian ten minutes, 4 December 2026: blocks of 47–49 s without it).
test("words marked chorusAgain sing the whole chorus twice in every block", () => {
  for (const { version, name } of VERSIONS)
    for (const { id } of languagesOf(version)) {
      const words = version.words[id];
      if (!words?.chorusAgain) continue;
      const lyrics = lyricsOf(words, version.bpm);
      for (const left of words.left) expect(lyrics.split(`[Chorus – ${left}]`).length - 1, `${name} ${id} ${left}`).toBe(2);
      expect(lyrics, `${name} ${id}`).not.toContain("[Post-Chorus]");
    }
});
