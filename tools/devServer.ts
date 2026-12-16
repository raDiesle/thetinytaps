import { readdirSync } from "node:fs";
import { join } from "node:path";
import index from "../index.html";
import { DEV_FILES } from "./appPlugin";
import { localMp3, pullMedia } from "./mediaStore";
import { safePath } from "./safePath";
import { askedPort, serveOnFreePort } from "./serve";

// The dev server: the app from the sources with hot reload. Bun bundles index.html on the fly with the
// app's plugin (bunfig.toml, [serve.static]); every address the app doesn't know as a file of public/
// gets the app, which shows the page itself. `bun run dev` starts it through tools/dev.ts, which restarts
// it when Bun gets stuck on a file that has arrived since.

const PUBLIC = join(import.meta.dir, "../public");
const SRC = join(import.meta.dir, "../src");

/** A file of `root` at the address's path below `prefix`, or 404. */
const fileOf = (root: string, prefix: string) => async (request: Request) => {
  const found = safePath(root, new URL(request.url).pathname.slice(prefix.length));
  if ("status" in found) return new Response("Not found", { status: found.status });
  const file = Bun.file(found.path);
  if (await file.exists()) return new Response(file);
  // An MP3 that is only on the media host plays from its second copy on this computer (tools/mediaStore.ts).
  if (!found.path.endsWith(".mp3")) return new Response("Not found", { status: 404 });
  try {
    const copy = await localMp3(found.path);
    return copy ? new Response(Bun.file(copy)) : new Response("Not found", { status: 404 });
  } catch (error) {
    console.warn(`media host: ${error instanceof Error ? error.message : error}`);
    return new Response("The media host did not answer", { status: 502 });
  }
};

/** public/ as it is: /manifest.webmanifest, /icons/…, /images/…. */
const publicRoutes = Object.fromEntries(
  readdirSync(PUBLIC, { withFileTypes: true }).map((entry) => [entry.isDirectory() ? `/${entry.name}/*` : `/${entry.name}`, fileOf(PUBLIC, "")]),
);

const server = serveOnFreePort(askedPort(3000), {
  // The pictures and recordings of `?glob` imports, read from src/ as they are asked for (tools/appPlugin.ts, DEV_FILES).
  routes: { ...publicRoutes, [`${DEV_FILES}*`]: fileOf(SRC, DEV_FILES), "/*": index },
  development: { hmr: true, console: true },
});
console.log(`Little Steps to Grow: http://localhost:${server.port}/`);

// The second copy of the recordings that are only on R2 fills itself here, so this computer always has one. Not in a
// cloud session, whose disk is thrown away.
if (!process.env.CLAUDE_CODE_REMOTE)
  pullMedia().then(({ fetched, failed }) => {
    if (fetched) console.log(`media-store: ${fetched} recordings fetched from the media host`);
    if (failed.length) console.warn(`media-store: ${failed.length} recordings could not be fetched (${failed[0]})`);
  });

// Started by tools/dev.ts: when that ends without stopping this one (killed hard), end too instead of
// keeping the port.
const parent = process.ppid;
setInterval(() => process.ppid !== parent && process.exit(), 2000);
