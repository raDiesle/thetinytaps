import { existsSync } from "node:fs";
import { dirname, isAbsolute, join, relative } from "node:path";
import type { BunPlugin } from "bun";
import { MEDIA_ORIGIN, mediaName } from "./media";
import { listed, listedBelow, mediaKey } from "./mediaList";

// The one Bun plugin of the app, used by the build (tools/build.ts), the dev server (tools/devServer.ts) and
// the tests (src/testPreload.ts). It does what a bundler must do for us:
//
// - `import files from "./musik/*.mp3?glob"`: all files matching a pattern, relative to the importing
//   file, as { "musik-hintergrund.mp3": url } – keyed by their path below the pattern's folder. A file
//   becomes its bundled URL (a JSON file its content), so a new sound or picture needs no code; on the dev
//   server its address under DEV_FILES, read from the disk (see mapModule).
// - `import byLanguage from "./stimme/**/*.mp3?glob-by-language"`: the same files split by language, as
//   { de: () => import(…), en: () => import(…), … }, each `import()` giving that language's part of the map above
//   (same keys) as its `default`. A file's language is its folder when that is named by two small letters
//   (stimme/en/en-1234abcd.mp3, also below other folders: stories/x/stimme/ru/…), else German, the first language,
//   whose recordings lie outside a language folder (src/lib/voiceName.ts). Each language becomes a chunk of its own,
//   `files-<language>.<hash>.js`, so a game's chunk no longer carries every language's file names (R-P1: letters'
//   map was 352 of its 372 KB) and the offline copy can tell them by their names (src/lib/offlineParts.ts).
// - With a media host (tools/media.ts, A-66), every imported .mp3 becomes its address there instead of a file in the
//   build: `https://media.littlestepstogrow.com/static/en-1234abcd.<hash>.mp3`, named by its content (`mediaName`), and
//   noted in `files` for the build to upload. The address is in the code before Bun hashes the chunk, so a chunk's
//   name changes with it, and a visitor never keeps a chunk pointing at files that are no longer on Pages.
// - An MP3 that is only there (A-68: recordings made since are no files of the repository, a `media.txt` names them,
//   tools/mediaList.ts) is found like one on the disk, by `?glob` and by a plain import, and always has that address.
// - src/lib/buildInfo.ts gets the facts of this build (dev server or not, base path) – never a value that changes with each
//   build, which would rename every chunk importing it.
// - In the build, a stylesheet a module imports (`import "./socks.css"` in a game) travels inside that
//   module's chunk and is added as a <style> when the chunk runs, so a game's CSS arrives only when the
//   game is opened. Bun itself would put every imported stylesheet into the start page's CSS – which the
//   dev server keeps, since it reloads only stylesheets it bundles itself. src/globals.css (and what it
//   @imports) stays the one stylesheet every page loads.

/** What src/lib/buildInfo.ts says about the running build; see the fields there. */
export interface BuildInfo {
  DEV: boolean;
  PROD: boolean;
  BASE_URL: string;
}

/**
 * What the build for players adds to Bun.build: React's production code and JSX without its development checks.
 * Without it Bun compiles every element with `jsxDEV` and keeps React's development code, which made every game
 * several times slower on phones (October 2026; `src/buildTools.test.ts` checks it).
 */
export const PRODUCTION = {
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  jsx: { development: false },
} as const;

/** The folder part of a pattern ("../sounds" of "../sounds/*.mp3") and the glob below it. */
function splitPattern(pattern: string) {
  const parts = pattern.split("/");
  const firstGlob = parts.findIndex((part) => /[*?[{]/.test(part));
  return { folder: parts.slice(0, firstGlob).join("/") || ".", glob: parts.slice(firstGlob).join("/") };
}

const SRC = join(import.meta.dir, "../src");

/**
 * The files below `root` matching `glob`, sorted, with the MP3s that are only on the media host (tools/mediaList.ts);
 * none where the folder isn't there yet (a game's stimme/ before its first recording).
 */
const filesOf = (root: string, glob: string) =>
  existsSync(root) ? [...new Set([...new Bun.Glob(glob).scanSync({ cwd: root }), ...listedBelow(root, glob)])].sort() : [];

/** Where the dev server serves a file of src/ straight from the disk (tools/devServer.ts). */
export const DEV_FILES = "/_src/";

/**
 * A map module of `files` (relative to `root`): each file's bundled URL by its relative path. On the dev server
 * (`direct`) a file other than JSON is its address under DEV_FILES instead, served from the disk: imported, Bun read
 * and hashed each of the ~25,000 recordings before the first page, which took 11 of the start's 11 seconds
 * (November 2026; `src/buildTools.test.ts`).
 */
export function mapModule(root: string, files: string[], direct: boolean) {
  // A file outside src/ stays imported: the dev server serves nothing else from the disk.
  const imported = (file: string) => !direct || file.endsWith(".json") || relative(SRC, join(root, file)).startsWith("..");
  const imports = files.map((file, i) => (imported(file) ? `import f${i} from ${JSON.stringify(join(root, file))};` : ""));
  const entries = files.map(
    (file, i) => `  ${JSON.stringify(file)}: ${imported(file) ? `f${i}` : JSON.stringify(DEV_FILES + relative(SRC, join(root, file)))},`,
  );
  return `${imports.filter(Boolean).join("\n")}\nexport default {\n${entries.join("\n")}\n};\n`;
}

/**
 * The language of a file of a `?glob-by-language` pattern (its path below the pattern's folder): its folder's name when
 * that is a language's two small letters, else German, whose recordings lie outside a language folder.
 */
export function fileLanguage(file: string) {
  const parts = file.split("/");
  const folder = parts.length > 1 ? parts[parts.length - 2] : "";
  return /^[a-z]{2}$/.test(folder) ? folder : "de";
}

/** How a `?glob-by-language` module names one language's part: its folder, the pattern (encoded) and `files-<language>`, so Bun names its chunk `files-<language>.<hash>.js`. */
const languagePart = (root: string, glob: string, language: string) => `${root}/${encodeURIComponent(glob)}/files-${language}?glob-language`;

/** The MP3s of a build on the media host (tools/media.ts). */
export interface MediaFiles {
  origin: string;
  /** Whether the repository's own MP3s go there too; without it (a local build) they are files of the build. */
  all: boolean;
  /** The repository's MP3s named there: key under static/ → the file on disk. */
  files: Map<string, string>;
  /** Those that are only there (tools/mediaList.ts): key under static/ → its bytes and the path it is listed for. */
  listed: Map<string, { bytes: number; path: string }>;
}

/**
 * The plugin; `info` fills in src/lib/buildInfo.ts (without it, in the tests, the file stays as written). `styles`,
 * every imported stylesheet minified by the build (path → CSS), moves them into their chunks. `media` notes the MP3s on
 * the media host and, with `all`, puts the repository's own there.
 */
export function appPlugin(info?: BuildInfo, styles?: ReadonlyMap<string, string>, media?: MediaFiles): BunPlugin {
  return {
    name: "tinytaps",
    setup(build) {
      const direct = info?.DEV === true;
      build.onResolve({ filter: /\?glob$/ }, ({ path, importer }) => ({
        path: `${dirname(importer)}|${path.slice(0, -"?glob".length)}`,
        namespace: "glob",
      }));
      build.onLoad({ filter: /.*/, namespace: "glob" }, ({ path }) => {
        const [importerDir, pattern] = path.split("|");
        const { folder, glob } = splitPattern(pattern);
        const root = join(importerDir, folder);
        return { contents: mapModule(root, filesOf(root, glob), direct), loader: "js" };
      });
      build.onResolve({ filter: /\?glob-by-language$/ }, ({ path, importer }) => ({
        path: `${dirname(importer)}|${path.slice(0, -"?glob-by-language".length)}`,
        namespace: "glob-by-language",
      }));
      build.onLoad({ filter: /.*/, namespace: "glob-by-language" }, ({ path }) => {
        const [importerDir, pattern] = path.split("|");
        const { folder, glob } = splitPattern(pattern);
        const root = join(importerDir, folder);
        const languages = [...new Set(filesOf(root, glob).map(fileLanguage))].sort();
        const entries = languages.map((language) => `  ${language}: () => import(${JSON.stringify(languagePart(root, glob, language))}),`);
        return { contents: `export default {\n${entries.join("\n")}\n};\n`, loader: "js" };
      });
      build.onResolve({ filter: /\?glob-language$/ }, ({ path }) => ({ path: path.slice(0, -"?glob-language".length), namespace: "glob-language" }));
      build.onLoad({ filter: /.*/, namespace: "glob-language" }, ({ path }) => {
        const language = path.slice(path.lastIndexOf("/files-") + "/files-".length);
        const rest = path.slice(0, path.lastIndexOf("/files-"));
        const root = rest.slice(0, rest.lastIndexOf("/"));
        const glob = decodeURIComponent(rest.slice(rest.lastIndexOf("/") + 1));
        return {
          contents: mapModule(
            root,
            filesOf(root, glob).filter((file) => fileLanguage(file) === language),
            direct,
          ),
          loader: "js",
        };
      });
      // An MP3 that is only on the media host is its address there, in every build; the dev server plays its copy on this computer (tools/devServer.ts).
      build.onResolve({ filter: /\.mp3$/ }, ({ path, importer }) => {
        const file = path.startsWith("@/") ? join(SRC, path.slice(2)) : isAbsolute(path) ? path : join(dirname(importer), path);
        return existsSync(file) || !listed(file) ? undefined : { path: file, namespace: "listed" };
      });
      build.onLoad({ filter: /.*/, namespace: "listed" }, ({ path }) => {
        if (direct) return { contents: `export default ${JSON.stringify(DEV_FILES + relative(SRC, path))};`, loader: "js" };
        const line = listed(path);
        if (!line) throw new Error(`${path} is in no media.txt any more`);
        const key = mediaKey(path, line.hash);
        media?.listed.set(key, { bytes: line.bytes, path });
        return { contents: `export default ${JSON.stringify(`${media?.origin ?? MEDIA_ORIGIN}/${key}`)};`, loader: "js" };
      });
      if (media?.all)
        build.onLoad({ filter: /\.mp3$/ }, async ({ path }) => {
          const key = `static/${mediaName(path, await Bun.file(path).bytes())}`;
          media.files.set(key, path);
          return { contents: `export default ${JSON.stringify(`${media.origin}/${key}`)};`, loader: "js" };
        });
      if (info)
        build.onLoad({ filter: /\/src\/lib\/buildInfo\.ts$/ }, () => ({
          contents: Object.entries(info)
            .map(([key, value]) => `export const ${key} = ${JSON.stringify(value)};`)
            .join("\n"),
          loader: "ts",
        }));
      if (!styles) return;
      build.onResolve({ filter: /\.css$/ }, ({ path, importer }) => {
        if (!/\.[jt]sx?$/.test(importer) || path.endsWith("/globals.css")) return undefined;
        return { path: path.startsWith("@/") ? join(SRC, path.slice(2)) : join(dirname(importer), path), namespace: "style" };
      });
      build.onLoad({ filter: /.*/, namespace: "style" }, ({ path }) => {
        const css = styles.get(path);
        if (css === undefined) throw new Error(`${path} is not among the stylesheets tools/build.ts minified`);
        return {
          contents: `const style = document.createElement("style");
style.dataset.css = ${JSON.stringify(path.slice(SRC.length + 1))};
style.textContent = ${JSON.stringify(css)};
document.head.append(style);
`,
          loader: "js",
        };
      });
    },
  };
}

/** The dev server's plugin (bunfig.toml, [serve.static]): developer helpers on, no service worker, served from the root, CSS left to Bun. */
export default appPlugin({ DEV: true, PROD: false, BASE_URL: "/" });
