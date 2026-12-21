import { contentHash, mediaKey } from "./mediaList";
import { inParallel } from "./parallel";

// The recordings, songs and sounds (every .mp3 the code imports) live on Cloudflare R2 and come from MEDIA_ORIGIN,
// not from GitHub Pages (A-66, December 2026): they were 600 of the build's 738 MB, Pages publishes at most 1 GB and
// is meant for about 100 GB a month, while R2 charges nothing for traffic. Code, pages and pictures stay on Pages.
//
// The build (tools/build.ts) turns on the media host when the four R2 settings are there (the deploy passes them from
// the repository's secrets and variables) or with `--dry`, which builds the same site without uploading anything:
// then the plugin (tools/appPlugin.ts) gives every imported .mp3 its address on the media host instead of a file in
// out/, named by its content like the rest of static/, and the build uploads what the bucket lacks. Without them (a
// local build, a fork) the MP3s stay in out/ as before. Recordings made since A-68 are only in the bucket, named by the
// lists of tools/mediaList.ts: every build gives those their address there.

/** Where the media host serves the bucket (the bucket's custom domain in Cloudflare). */
export const MEDIA_ORIGIN = "https://media.littlestepstogrow.com";

/**
 * The site's own address (as the build's `siteUrl` in tools/build.ts), sent as `Origin` when the tools ask the media
 * host: asked without one, R2 answers without CORS headers, and Cloudflare could keep that answer for the players.
 */
export const SITE_ORIGIN = "https://www.littlestepstogrow.com";

/** The four settings of the R2 bucket, all needed to upload; the deploy passes them (.github/workflows/deploy.yml). */
export const R2_SETTINGS = ["R2_ACCOUNT_ID", "R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"] as const;

/** The bucket to upload to. */
export interface R2Bucket {
  accountId: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}

/** How a build treats the MP3s: on the media host (`origin`), uploaded to `bucket` unless it is a dry run. */
export interface MediaHost {
  origin: string;
  /** The bucket to upload to; none on a dry run (`--dry`), which only builds as if. */
  bucket?: R2Bucket;
}

/**
 * The media host of a build from its environment and arguments, or undefined where the MP3s stay in out/. Some but
 * not all of the R2 settings is a mistake in the repository's settings, never a reason to quietly serve them from Pages.
 */
export function mediaHost(env: Record<string, string | undefined>, args: readonly string[]): MediaHost | undefined {
  const given = R2_SETTINGS.filter((name) => env[name]?.trim());
  if (given.length && given.length < R2_SETTINGS.length)
    throw new Error(`build: only ${given.join(", ")} of the R2 settings are set; the media host needs all of ${R2_SETTINGS.join(", ")}`);
  const dry = args.includes("--dry");
  if (!given.length && !dry) return undefined;
  const origin = (env.MEDIA_ORIGIN?.trim() || MEDIA_ORIGIN).replace(/\/$/, "");
  if (dry || !given.length) return { origin };
  const value = (name: (typeof R2_SETTINGS)[number]) => (env[name] ?? "").trim();
  return {
    origin,
    bucket: {
      accountId: value("R2_ACCOUNT_ID"),
      bucket: value("R2_BUCKET"),
      accessKeyId: value("R2_ACCESS_KEY_ID"),
      secretAccessKey: value("R2_SECRET_ACCESS_KEY"),
    },
  };
}

/** The R2 settings not set in `env`. */
export const missingSettings = (env: Record<string, string | undefined>) => R2_SETTINGS.filter((name) => !env[name]?.trim());

/**
 * A file's name on the media host: its own name with a hash of its bytes, as Bun names the files of static/
 * (`en-1234abcd.mp3` → `en-1234abcd.<hash>.mp3`), so src/lib/offlineParts.ts and the service worker read it alike and
 * the same name is the same file for good.
 */
export const mediaName = (path: string, bytes: Uint8Array) => mediaKey(path, contentHash(bytes)).slice("static/".length);

/** How long a browser and Cloudflare may keep a file: for good, its name changes with its content. */
export const MEDIA_CACHE_CONTROL = "public, max-age=31536000, immutable";

/** How many uploads run at once. */
const PARALLEL = 32;

/** How often one request to the bucket is tried before the deploy stops. */
const TRIES = 5;

/**
 * How long one request to the bucket may take: a hung connection once held a deploy until the runner's own limit
 * (code review, December 2026); the biggest song is a few MB, well inside it on GitHub's runner.
 */
const REQUEST_MS = 120_000;

/**
 * Whether a failed request to the bucket is worth trying again: a network error or timeout, a server's error, or its
 * „too many“ and „timed out“ (429, 408) – never another 4xx, which says the request itself is wrong (a key without
 * rights, an expired signature) and would only fail the same way after every wait.
 */
export function retryable(failure: number | Error) {
  return failure instanceof Error || failure === 408 || failure === 429 || failure >= 500;
}

/**
 * How long to wait before try `attempt + 1`: doubling from a second, at most 16 s, each wait between half and all of
 * that by chance, so 32 uploads failing together (R2 asking to slow down) don't all come back in the same moment.
 */
export function backoffMs(attempt: number, random = Math.random) {
  const full = Math.min(16_000, 1000 * 2 ** (attempt - 1));
  return Math.round(full / 2 + (random() * full) / 2);
}

/**
 * Runs `request` up to `TRIES` times, waiting `backoffMs` between tries, and only while its failure is `retryable`:
 * `failureOf` names what is wrong with an answer (its status first), or null where it is fine.
 */
async function withRetries<T>(
  what: string,
  request: (signal: AbortSignal) => Promise<T>,
  failureOf: (result: T) => Promise<{ status: number; why: string } | null>,
) {
  for (let attempt = 1; ; attempt++) {
    let why: string;
    let again: boolean;
    try {
      const result = await request(AbortSignal.timeout(REQUEST_MS));
      const failure = await failureOf(result);
      if (!failure) return result;
      why = failure.why;
      again = retryable(failure.status);
    } catch (error) {
      why = error instanceof Error ? error.message : String(error);
      again = true;
    }
    if (!again || attempt === TRIES) throw new Error(`build: ${what} failed after ${attempt} ${attempt === 1 ? "try" : "tries"}: ${why}`);
    await Bun.sleep(backoffMs(attempt));
  }
}

/** Rejects once `signal` aborts, for a promise that takes no signal itself (Bun's S3 client's `list`). */
function untilAborted<T>(promise: Promise<T>, signal: AbortSignal) {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => signal.addEventListener("abort", () => reject(new Error(`no answer within ${REQUEST_MS / 1000} s`)), { once: true })),
  ]);
}

/** Bun's S3 client for the bucket. */
const clientOf = (bucket: R2Bucket) =>
  new Bun.S3Client({
    accessKeyId: bucket.accessKeyId,
    secretAccessKey: bucket.secretAccessKey,
    bucket: bucket.bucket,
    endpoint: `https://${bucket.accountId}.r2.cloudflarestorage.com`,
    region: "auto",
  });

/** Uploads one file with the headers players need. A few tries, apart in time: one failed request among thousands must not stop a deploy. */
const put = (client: Bun.S3Client, key: string, body: Blob) =>
  withRetries(
    `uploading ${key} to R2`,
    (signal) =>
      fetch(client.presign(key, { method: "PUT", expiresIn: 3600 }), {
        method: "PUT",
        body,
        signal,
        headers: { "Content-Type": "audio/mpeg", "Cache-Control": MEDIA_CACHE_CONTROL },
      }),
    async (response) => (response.ok ? null : { status: response.status, why: `${response.status} ${await response.text()}` }),
  );

/**
 * Uploads one MP3 that will exist nowhere else in the project (tools/pushMedia.ts) and reads it back: resolves only once
 * the bucket answers with the very same bytes.
 */
export async function uploadForGood(bucket: R2Bucket, key: string, bytes: Uint8Array<ArrayBuffer>) {
  const client = clientOf(bucket);
  await put(client, key, new Blob([bytes]));
  const back = await withRetries(
    `reading ${key} back from R2`,
    (signal) => fetch(client.presign(key, { method: "GET", expiresIn: 3600 }), { signal }),
    async (response) => (response.ok ? null : { status: response.status, why: `${response.status} ${await response.text()}` }),
  );
  if (contentHash(new Uint8Array(await back.arrayBuffer())) !== contentHash(bytes)) throw new Error(`${key} came back from R2 with other content`);
}

/**
 * Writes a small file to the bucket and reads it back, before a paid run spends anything on recordings: a run whose
 * MP3s could not reach R2 afterwards would lose them with the cloud session's container, and the queue would pay for
 * them again (tools/paidGuard.ts). The one key is overwritten each time, nothing is ever deleted.
 */
export async function probeBucket(bucket: R2Bucket) {
  await uploadForGood(bucket, "health/paid-run-probe", new TextEncoder().encode(new Date().toISOString()));
}

/**
 * Uploads to the bucket every file of `files` (its key under static/ → the file on disk) it doesn't hold yet, and
 * never deletes anything: a page of an earlier build, or an app kept offline, may still ask for an older file.
 * Bun's S3 client sets no Cache-Control, so each file goes up through a presigned PUT carrying the headers.
 * `listed` are the keys of the MP3s that are only in the bucket (tools/mediaList.ts): one missing there stops the deploy,
 * since its line would stay silent for every player.
 */
export async function uploadMedia(bucket: R2Bucket, files: ReadonlyMap<string, string>, listed: Iterable<string> = [], log = console.log) {
  const client = clientOf(bucket);
  const there = new Set<string>();
  let token: string | undefined;
  do {
    const page = await withRetries(
      "listing the R2 bucket",
      (signal) => untilAborted(client.list({ prefix: "static/", continuationToken: token }), signal),
      async () => null,
    );
    for (const item of page.contents ?? []) there.add(item.key);
    token = page.isTruncated ? page.nextContinuationToken : undefined;
  } while (token);
  const lost = [...listed].filter((key) => !there.has(key));
  if (lost.length)
    throw new Error(
      `build: ${lost.length} MP3s named in a media.txt are not in the bucket: ${lost.slice(0, 5).join(", ")} – \`bun run media push\` where their files are`,
    );
  const missing = [...files].filter(([key]) => !there.has(key));
  let bytes = 0;
  await inParallel(missing, PARALLEL, async ([key, path]) => {
    const file = Bun.file(path);
    await put(client, key, file);
    bytes += file.size;
  });
  log(`media host: ${files.size} files, ${there.size} in the bucket already, ${missing.length} uploaded (${Math.round(bytes / 1e6)} MB)`);
  return missing.map(([key]) => key);
}

/**
 * Asks the media host for one file as a page of the site would, and names what is wrong with its answer: missing,
 * not an MP3, not cacheable for good, or not allowed for the site (CORS, set on the bucket in Cloudflare). Warnings
 * only: the files are there either way, and a header to fix is no reason to stop a deploy.
 */
export async function checkMediaHost(origin: string, key: string, site: string) {
  const response = await fetch(`${origin}/${key}`, { method: "HEAD", headers: { Origin: site }, signal: AbortSignal.timeout(30_000) }).catch(
    (error: Error) => error,
  );
  if (response instanceof Error) return [`media host: ${origin}/${key} did not answer: ${response.message}`];
  const problems: string[] = [];
  const header = (name: string) => response.headers.get(name) ?? "";
  if (!response.ok) problems.push(`media host: ${origin}/${key} answered ${response.status}`);
  if (response.ok && header("content-type") !== "audio/mpeg") problems.push(`media host: Content-Type is "${header("content-type")}", not audio/mpeg`);
  if (response.ok && !header("cache-control").includes("immutable"))
    problems.push(`media host: Cache-Control is "${header("cache-control")}", not ${MEDIA_CACHE_CONTROL}`);
  const allowed = header("access-control-allow-origin");
  if (response.ok && allowed !== "*" && allowed !== site) problems.push(`media host: CORS does not allow ${site} (the bucket's CORS policy in Cloudflare)`);
  return problems;
}
