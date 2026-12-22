// `bun run picture-key <key> …`: which picture a picture key names (src/lib/pictureKey.ts), for feedback like „7KQM2:
// the bunny has no scarf“. Prints the file, its key, and the files that name it (where its prompt and its use are),
// so the session redrawing it (/bild-erzeugen) starts there. `bun run picture-key <path or part of it>` prints keys.

import { pictureKey, typedKey } from "../src/lib/pictureKey";

/** Every picture in git, as the gallery finds them (`allPictures`): its own folders hold no other. */
const pictures = Bun.spawnSync(["git", "ls-files", "*.webp", "*.png"]).stdout.toString().trim().split("\n").filter(Boolean);

/** Files of src/ and scripts/ that name the picture's file, its prompt's and its use's places. */
function namedIn(path: string): string[] {
  const name = path.split("/").at(-1) as string;
  const stem = name.replace(/\.(webp|png)$/, "");
  const found = Bun.spawnSync(["git", "grep", "-l", "-w", "-F", "-e", name, "-e", stem, "--", "src/*.ts", "src/*.tsx", "src/*.md", "scripts/*.mjs"]);
  return found.stdout.toString().trim().split("\n").filter(Boolean);
}

const asked = process.argv.slice(2);
if (asked.length === 0) {
  console.log("bun run picture-key <key> …   (or a path or part of one, to print its keys)");
  process.exit(1);
}
let missing = 0;
for (const word of asked) {
  const key = typedKey(word);
  const byKey = pictures.filter((path) => pictureKey(path) === key);
  const byPath = byKey.length > 0 ? [] : pictures.filter((path) => path.includes(word));
  const hits = byKey.length > 0 ? byKey : byPath;
  if (hits.length === 0) {
    console.log(`${word}: no picture has this key`);
    missing++;
    continue;
  }
  for (const path of hits.slice(0, 50)) {
    console.log(`${pictureKey(path)}  ${path}`);
    if (byKey.length > 0) for (const file of namedIn(path)) console.log(`         named in ${file}`);
  }
  if (hits.length > 50) console.log(`… and ${hits.length - 50} more`);
}
process.exit(missing > 0 ? 1 : 0);
