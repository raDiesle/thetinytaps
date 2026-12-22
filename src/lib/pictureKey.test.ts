import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { KEY_LENGTH, KEY_LETTERS, pictureKey, SALTED, typedKey } from "./pictureKey";

/** Every picture in git (the gallery's folders hold them all, `pictureGallery.test.ts`). */
const pictures = Bun.spawnSync(["git", "ls-files", "*.webp", "*.png"]).stdout.toString().trim().split("\n").filter(Boolean);

describe("picture keys", () => {
  test("every picture has a key no other picture has", () => {
    const byKey = new Map<string, string[]>();
    for (const path of pictures) byKey.set(pictureKey(path), [...(byKey.get(pictureKey(path)) ?? []), path]);
    // Two pictures sharing a key: add the newer one's path to SALTED, never change an older one's key.
    expect([...byKey.values()].filter((paths) => paths.length > 1)).toEqual([]);
  });

  test("a key is KEY_LENGTH letters that can't be read as one another", () => {
    for (const path of pictures.slice(0, 200)) {
      expect(pictureKey(path)).toHaveLength(KEY_LENGTH);
      for (const letter of pictureKey(path)) expect(KEY_LETTERS).toContain(letter);
    }
    expect(KEY_LETTERS).not.toMatch(/[01IO]/);
  });

  test("keys stay what they were, so a key told in feedback still finds its picture", () => {
    expect(pictureKey("src/games/feelings/bilder/angry-1.webp")).toBe("9E4XZ");
    expect(pictureKey("src/games/everyday/bilder/zweizuhause-knien.webp")).toBe("CA2QT");
    expect(pictureKey("src/games/together/bilder/teile/planschbecken-gartenschlauch.webp")).toBe("TV7T8");
  });

  test("a salted path is a picture that exists", () => {
    for (const path of Object.keys(SALTED)) expect(pictures).toContain(path);
  });

  test("a typed key is read however it was written", () => {
    expect(typedKey(" 9e4-xz ")).toBe("9E4XZ");
  });

  test("the keys show from the start only on the dev server, on the live site only once switched on", () => {
    expect(readFileSync("src/lib/pictureKey.ts", "utf8")).toContain("readStored(STORAGE_KEY, DEV)");
  });

  test("the tools picturing the games hide the keys like every overlay", () => {
    expect(readFileSync("tools/gameMoments.ts", "utf8")).toContain(".picture-key");
  });

  test("the app's name on the shelf switches the keys, and the keys are mounted once beside the app", () => {
    expect(readFileSync("src/components/Bookshelf.tsx", "utf8")).toMatch(/className="shelf-sign"[^>]*onPointerDown=\{keySwitch\}/);
    expect(readFileSync("src/index.tsx", "utf8")).toContain("<PictureKeys />");
  });
});
