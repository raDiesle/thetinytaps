import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

// Which queued pictures still wait to be made. A new picture is made once its file exists. A picture drawn again
// (`redo`) has its old file all along, so the file alone can't tell – and a session that made it but forgot to take it
// off `redo` (or the story's `MADE`) left it in the queue, where every later cloud session would draw and pay for it
// again without anyone noticing (user request, 21 December 2026). So `bun run image` notes the new file's content in
// `REDRAWN` the moment it saves a redone picture, and a picture whose file still has that content is made.

const ROOT = join(import.meta.dir, "..");

/** The list of redone pictures made, queue id → the saved file's content hash; committed with the pictures. */
export const REDRAWN = join(ROOT, "src/content/picturesRedrawn.json");

/** What the queue needs to know of a picture. */
interface Queued {
  id: string;
  file: string;
  redo?: true;
}

/** A file's content, short. */
const hashOf = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex").slice(0, 16);

/** The redone pictures made so far. */
export const redrawn = (): Record<string, string> => (existsSync(REDRAWN) ? JSON.parse(readFileSync(REDRAWN, "utf8")) : {});

/** Whether this redone picture's file is the one `bun run image` saved for it. */
export function isRedrawn(picture: Queued, root = ROOT) {
  const file = join(root, picture.file);
  return Boolean(picture.redo && existsSync(file) && redrawn()[picture.id] === hashOf(file));
}

/** Whether a queued picture is still to be made. */
export const stillWaiting = (picture: Queued, root = ROOT) => (picture.redo ? !isRedrawn(picture, root) : !existsSync(join(root, picture.file)));

/** Notes a redone picture just saved at `path`, so no later run makes it again. */
export function noteRedrawn(picture: Queued, path: string) {
  const list = redrawn();
  list[picture.id] = hashOf(path);
  const sorted = Object.fromEntries(Object.entries(list).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(REDRAWN, `${JSON.stringify(sorted, null, 2)}\n`);
  console.log(`  noted in ${relative(process.cwd(), REDRAWN)}: "${picture.id}" is drawn again – take it off \`redo\` (or put it on the story's MADE)`);
}
