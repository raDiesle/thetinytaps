import { describe, expect, test } from "bun:test";
import { hasPainted, PAINTED_PARTS, PLACE_IDS } from "./tidyPainted";
import { PLACES, ROOM_TOY, roomPlan } from "./tidyRoom";
import { FLOOR_BLOCK, plannedTimeline, REST_BLOCK, SONG_BLOCKS, type SongVersion } from "./tidySong";
import { MEASURED_SONGS, songMade, tidySong } from "./tidySongFiles";
import { songLength } from "./groupNames";
import { TIDY_SONG_LINES, TIDY_SONG5_NAME, TIDY_SONG10_NAME } from "./tidySongNames";
import { APP_LANGUAGES } from "@/lib/language";

// The Tidy-Up Song (H-119 with H-135): a children's room tidied place by place along the song „Aufräumzeit“.

const VERSIONS: SongVersion[] = [5, 10];

describe("Tidy-Up Song", () => {
  // User request, 3 December 2026: the YouTube video's timer, the five German minutes, stands in the menu for players
  // too, labelled with its length – where its song plays (the app language or English), never under another language.
  test("a version is shown to players once its song is sung somewhere, labelled with its minutes", () => {
    expect(songMade(5)).toBe(true);
    expect(songMade(10)).toBe(Object.keys(MEASURED_SONGS).some((f) => f.startsWith("musik-aufraeumzeit-10-")));
    expect(tidySong(5, "de")).not.toBeNull();
    // A language with neither its own song nor the English one plays none.
    if (!tidySong(5, "en")) expect(tidySong(5, "ru")).toBeNull();
    for (const minutes of [5, 10]) for (const l of APP_LANGUAGES) expect(songLength(minutes)[l]).toContain(String(minutes));
  });

  test("each place's toys land in its own blocks, one after the other, all before the count from five", () => {
    for (const version of VERSIONS) {
      const total = version * 60_000;
      const timeline = plannedTimeline(version, total);
      const plan = roomPlan(version, timeline);
      expect(plan.toys).toHaveLength(PLACES.length * 4);
      expect(timeline.blocks).toHaveLength(SONG_BLOCKS[version]);
      for (const [p, place] of PLACES.entries()) {
        const toys = plan.toys.filter((t) => t.place === place.id);
        expect(toys.map((t) => t.n)).toEqual([0, 1, 2, 3]);
        const times = plan.places[p];
        for (const [i, toy] of toys.entries()) {
          // A toy hops after it waited, lands after its hop, and never before its place's first verse.
          expect(toy.waitFrom).toBeLessThanOrEqual(toy.hop);
          expect(toy.hop).toBeLessThan(toy.land);
          expect(toy.hop).toBeGreaterThanOrEqual(times.blocks[0]);
          expect(toy.land).toBeLessThanOrEqual(times.done);
          expect(toy.land).toBeLessThan(timeline.countdown);
          if (i > 0) expect(toy.hop).toBeGreaterThanOrEqual(toys[i - 1].land);
        }
        // Places are tidied in turn: this one starts after the last one is done.
        if (p > 0) expect(times.lit).toBeGreaterThanOrEqual(plan.places[p - 1].lit);
        if (p > 0) expect(toys[0].hop).toBeGreaterThanOrEqual(plan.places[p - 1].last);
      }
    }
  });

  test("the ten minutes' rest block has nothing hop, only the light breathing; the floor's verse lights the rug", () => {
    const timeline = plannedTimeline(10, 600_000);
    const plan = roomPlan(10, timeline);
    const rest = timeline.blocks[REST_BLOCK[10] ?? -1];
    expect(plan.rest).toEqual({ from: rest.chorus, to: rest.end, place: 2 });
    for (const toy of plan.toys) expect(toy.hop >= rest.chorus && toy.hop < rest.end).toBe(false);
    expect(roomPlan(5, plannedTimeline(5, 300_000)).rest).toBeUndefined();
    for (const version of VERSIONS) {
      const tl = plannedTimeline(version, version * 60_000);
      const p = roomPlan(version, tl);
      expect(p.floor).toBe(tl.blocks[FLOOR_BLOCK[version]].verse);
    }
  });

  test("every place, slot and toy stays where a 4:3 tablet with the bar shows it (x 250–1340, y 80–820)", () => {
    const plan = roomPlan(5, plannedTimeline(5, 300_000));
    for (const place of PLACES) {
      expect(place.x - place.w / 2, place.id).toBeGreaterThanOrEqual(250);
      expect(place.x + place.w / 2, place.id).toBeLessThanOrEqual(1340);
      expect(place.bottom - place.h, place.id).toBeGreaterThanOrEqual(80);
      for (const slot of place.slots) {
        const half = (ROOM_TOY * slot.scale) / 2;
        expect(slot.x - half, place.id).toBeGreaterThanOrEqual(place.x - place.w / 2);
        expect(slot.x + half, place.id).toBeLessThanOrEqual(place.x + place.w / 2);
      }
    }
    for (const toy of plan.toys) {
      expect(toy.from.x - ROOM_TOY / 2).toBeGreaterThanOrEqual(250);
      expect(toy.from.x + ROOM_TOY / 2).toBeLessThanOrEqual(1340);
      expect(toy.from.y).toBeLessThanOrEqual(820 + ROOM_TOY / 2);
    }
    // No two toys lie on the same spot of the floor.
    expect(new Set(plan.toys.map((t) => `${t.from.x},${t.from.y}`)).size).toBe(plan.toys.length);
    // Every toy lies out on the rug in front of the places, never half behind one of them (the teddy once lay half
    // under the doll's bed's valance and looked as if it were in the bed, user feedback, 2 December 2026).
    for (const toy of plan.toys) expect(toy.from.y - ROOM_TOY, `${toy.place} ${toy.n}`).toBeGreaterThanOrEqual(Math.max(...PLACES.map((p) => p.bottom)));
  });

  test("what lies in a place shows only where its opening is: inside the basket's dark oval, whole on the doll's bed", () => {
    // A round opening: each ball's top stays inside the oval, so its rim covers the rest (user feedback, 2 December
    // 2026: balls showed over the basket's woven front, cut by a straight line).
    for (const place of PLACES.filter((p) => p.hole)) {
      const hole = place.hole ?? { x: 0, y: 0, rx: 0, ry: 0 };
      expect(place.front, place.id).toBe(hole.y);
      for (const slot of place.slots) {
        const top = slot.y - ROOM_TOY * slot.scale;
        const dy = (top - hole.y) / hole.ry;
        expect(Math.abs(dy), `${place.id} slot top ${top}`).toBeLessThan(1);
        expect(Math.abs(slot.x - hole.x), place.id).toBeLessThan(hole.rx * Math.sqrt(1 - dy * dy));
      }
    }
    // The cuddly toys sit on the bed, never cut off by its front or a blanket.
    const bed = PLACES.find((p) => p.id === "bed");
    expect(bed?.front).toBe(0);
    expect(PAINTED_PARTS).not.toContain("bettdecke");
  });

  test("the painted parts are named by place and toy, as the picture queue makes them", () => {
    expect([...PLACE_IDS]).toEqual(PLACES.map((p) => p.id));
    expect(PAINTED_PARTS).toHaveLength(1 + PLACES.length + 1 + PLACES.length * 4);
    expect(new Set(PAINTED_PARTS).size).toBe(PAINTED_PARTS.length);
    // Every part is painted: the room draws no stand-ins, so a missing one would leave a hole in the picture.
    for (const name of PAINTED_PARTS) expect(hasPainted(name), name).toBe(true);
  });

  test("a measured song has one block a minute, in order, with its count and „Geschafft!“ after them", () => {
    for (const [file, song] of Object.entries(MEASURED_SONGS)) {
      const version = Number(file.match(/^musik-aufraeumzeit-(5|10)-[a-z]{2}\.json$/)?.[1]) as SongVersion;
      expect(SONG_BLOCKS[version], file).toBeDefined();
      expect(song.blocks, file).toHaveLength(SONG_BLOCKS[version]);
      let at = 0;
      for (const block of song.blocks) {
        expect(block.chorus, file).toBeGreaterThanOrEqual(at);
        expect(block.verse, file).toBeGreaterThan(block.chorus);
        expect(block.break, file).toBeGreaterThan(block.verse);
        at = block.break;
      }
      expect(song.countdown, file).toBeGreaterThan(at);
      expect(song.done, file).toBeGreaterThan(song.countdown);
      // About five or ten minutes is enough (user decision, 30 November 2026): a tenth off at most, never remade for less.
      expect(Math.abs(song.done - version * 60), file).toBeLessThanOrEqual(version * 6);
    }
  });

  test("its names and lines are there in every app language", () => {
    for (const text of [TIDY_SONG5_NAME, TIDY_SONG10_NAME, TIDY_SONG_LINES.start, TIDY_SONG_LINES.end])
      for (const language of APP_LANGUAGES) expect(text[language], `${text.en} ${language}`).toBeTruthy();
  });
});
