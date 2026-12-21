import { expect, test } from "bun:test";
import { SOUND_QUEUE } from "./soundQueue";
import { mp3Exists } from "../../tools/mediaList";

// Sound effects wait here for a Claude cloud session, since this Mac's Zscaler blocks ElevenLabs (root CLAUDE.md).
test("queued sounds are unique, dated and go into a folder of sounds", () => {
  expect(new Set(SOUND_QUEUE.map((sound) => sound.id)).size).toBe(SOUND_QUEUE.length);
  for (const sound of SOUND_QUEUE) {
    expect(sound.date, sound.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(sound.file, sound.id).toMatch(/^src\/(lib\/sounds|games\/scenes\/geraeusche)\/[a-z0-9-]+\.mp3$/);
    expect(sound.seconds, sound.id).toBeGreaterThan(0);
    expect(sound.seconds, sound.id).toBeLessThanOrEqual(5);
    expect(sound.search.trim(), sound.id).not.toBe("");
  }
});

// A made sound leaves the queue in the commit that brings its file, or the next cloud session would pay for it again.
test("a made sound is no longer queued", () => {
  for (const sound of SOUND_QUEUE) expect(mp3Exists(sound.file), `${sound.id}: made – take it out of soundQueue.ts`).toBe(false);
});

// Sound effects come from ElevenLabs' free sound library, never generated (user decision, 21 December 2026): no script,
// tool or code may call ElevenLabs' sound generation.
test("nothing generates sound effects with ElevenLabs", async () => {
  const files = (await Bun.$`git ls-files scripts tools src .claude`.text()).split("\n").filter((f) => /\.(m?[jt]sx?|sh)$/.test(f));
  const callers: string[] = [];
  for (const file of files) {
    if (file.endsWith("soundQueue.test.ts")) continue;
    const text = await Bun.file(file).text();
    if (/sound-generation|text_to_sound/.test(text)) callers.push(file);
  }
  expect(callers).toEqual([]);
});
