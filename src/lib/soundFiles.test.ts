import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { mp3Bytes, mp3FormatOf } from "../../tools/mediaList";

// The animal calls made with ElevenLabs (src/lib/sounds/README.md, „Made with ElevenLabs“) need no quality: they stay
// mono at 22.05 kHz and 32 kbit/s, a few KB each, so they never weigh on a phone's download (user request, November 2026).

const dir = "src/lib/sounds";

/** The files listed in the README's table of sounds made with ElevenLabs. */
const generated = () => {
  const readme = readFileSync(`${dir}/README.md`, "utf8");
  const section = readme.slice(readme.indexOf("## Made with ElevenLabs"));
  return [...section.matchAll(/^\| `([\w-]+\.mp3)`/gm)].map((m) => m[1]!);
};

test("the ElevenLabs animal calls are listed and stay small: mono, 22.05 kHz, 32 kbit/s", () => {
  const files = generated();
  expect(files.length).toBeGreaterThan(0);
  for (const file of files) {
    expect(mp3FormatOf(`${dir}/${file}`), file).toBe("22050/32/mono");
    expect(mp3Bytes(`${dir}/${file}`), file).toBeLessThan(12_000);
  }
});
