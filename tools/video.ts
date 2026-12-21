import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { evaluate, launchChrome, open, siteUrl } from "./chrome";

// `bun run video intro` / `bun run video outro` – makes the YouTube videos' intro or outro (src/video) as an MP4 file,
// frame by frame: headless Chrome opens its page with `?render`, shows each frame at its exact second and takes a picture
// of it, the page renders its sound without playing it (an OfflineAudioContext; Chrome is muted besides), and ffmpeg
// joins both. Every run gives the same video, sharp at 1920 × 1080, never dropping a frame as a screen recording can.
//
//   bun run video intro                      builds the site and serves it
//   bun run video intro --url http://localhost:3000   uses a running dev server instead
//   bun run video outro --sprache en        the outro in that language (default: the browser's); its code always
//                     leads to the home page, so one outro per language serves every video
//   bun run video intro --video aufraeumlied-5 --sprache de   the intro for that video (its name on the book's cover,
//                                            `INTRO_VIDEOS` in src/video/intro/videos.ts) in that language
//   bun run video outro --variante bilder    the outro's other ways: the pictures one after another (bilder) or the
//                                            shelf (regal) instead of the pin board
//   bun run video aufraeumlied --sprache ru  the whole five-minute Tidy-Up Song video in that language (default German), with its subtitles (.srt)
//                     and its text for YouTube Studio (.youtube.txt) beside it – what a page's `files` gives
//   bun run video aufraeumlied --vorschaubild   only its thumbnail, as a 1280 × 720 JPEG for YouTube
//   bun run video aufraeumlied-10 --sprache es  the ten-minute Tidy-Up Song video: Tidy Up's toy crane lifting the toys
//                     into the box along the ten-minute song, with its subtitles, text and (--vorschaubild) thumbnail
//   bun run video zaehne --sprache es        Zähne putzen's whole routine along the Brush Your Teeth Song in that language,
//                     with its subtitles, text for YouTube Studio and (--vorschaubild) thumbnail like the Tidy-Up Song's
//   bun run video mutmachlied --sprache en   the Mutmach-Lied „Komm in den Arm“ with the poster's pictures, in each language
//                     whose song file is there, with its subtitles, text for YouTube Studio and (--vorschaubild) thumbnail
//   bun run video mutmachlied-short --sprache en   its chorus alone as an upright YouTube Short (1080 × 1920), made to loop,
//                     with its subtitles and text for YouTube Studio (a Short takes a frame of itself as its cover)
//   bun run video toepfchen --sprache en     Aufs Töpfchen's whole story (eating to the party, pee and poop in the potty,
//                     one pass of the waiting song) with intro and pin board, its subtitles, YouTube text and (--vorschaubild) thumbnail
//   bun run video schatzinsel --sprache en   Bewegungsabenteuer's treasure island in its long version, to move along with, its
//                     3D picture drawn at each frame's second, with its subtitles, YouTube text and (--vorschaubild) thumbnail
//   --tageszeit abends   the routine in the evening (default morning; zaehne only)
//   --kind maedchen      the girl brushing (default the boy, junge; zaehne only)
//   --fps 30          frames per second (default 60)
//   --schnell         a quick look while working, never for YouTube: half the size (960 × 540), 15 frames a second
//                     (unless --fps), JPEG frames and a fast encoder, into <name>-schnell.mp4 beside the real one
//   --von 30 --bis 60 only that stretch of the video, in seconds (its sound too), into <name>-30-60s.mp4
//   --shots 0.9,2.8   only pictures of these seconds, as PNG, to look at (no video)
//   --out <folder>    where the files go (default video-out/, not in git)
//   --no-build        serves out/ as the last build left it (build once, then render several videos side by side;
//                     put it after the video's name)

/** How many base64 letters of the sound one call to the page hands over (a multiple of 4). */
const SOUND_PIECE = 32 * 1024 * 1024;
/** How long a page may take to render its video's sound: the treasure island's hundreds of sounds take a minute alone, far more with seven renders side by side. */
const SOUND_LIMIT_MS = 20 * 60_000;

/** A video this tool can make: the page that draws it, what its address adds, and whether it is an upright Short. */
interface VideoPage {
  path: string;
  /** Added to the page's address (`short` for a Short drawn by the long video's page). */
  query?: Record<string, string>;
  /** Upright 1080 × 1920 (a YouTube Short), else 1920 × 1080. */
  upright?: boolean;
}

/** The videos this tool can make, by name. */
const VIDEOS: Record<string, VideoPage> = {
  intro: { path: "/management/video-intro/" },
  outro: { path: "/management/video-outro/" },
  aufraeumlied: { path: "/management/video-aufraeumlied/" },
  "aufraeumlied-10": { path: "/management/video-aufraeumlied-10/" },
  zaehne: { path: "/management/video-zaehne/" },
  mutmachlied: { path: "/management/video-mutmachlied/" },
  "mutmachlied-short": { path: "/management/video-mutmachlied/", query: { short: "" }, upright: true },
  toepfchen: { path: "/management/video-toepfchen/" },
  schnullerfee: { path: "/management/video-schnullerfee/" },
  kita: { path: "/management/video-kita/" },
  schatzinsel: { path: "/management/video-schatzinsel/" },
};

const args = process.argv.slice(2);
const option = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const name = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--")) ?? "intro";
const page = VIDEOS[name];
if (!page) throw new Error(`Unknown video „${name}“: ${Object.keys(VIDEOS).join(", ")}`);
/** A quick look while working: smaller, fewer frames, cheaper pictures and encoding – never the file for YouTube. */
const fast = args.includes("--schnell");
const fps = Number(option("fps") ?? (fast ? 15 : 60));
/** The window, and so the video's size: the page fits its canvas (1920 × 1080, a Short's 1080 × 1920) into it. */
const wide = fast ? { width: 960, height: 540 } : { width: 1920, height: 1080 };
const size = page.upright ? { width: wide.height, height: wide.width } : wide;
/** Only a stretch of the video (`--von`, `--bis`, seconds). */
const from = Number(option("von") ?? 0);
const until = option("bis") === undefined ? undefined : Number(option("bis"));
const shots = option("shots")
  ?.split(",")
  .map(Number)
  .filter((n) => Number.isFinite(n));
/** The video's choices (the language, the outro's way, the intro's video), passed on to its page; they also name the file. */
const language = option("sprache");
const variant = option("variante");
const video = option("video");
const daytime = option("tageszeit");
const child = option("kind");
const query = new URLSearchParams({ render: "", ...page.query });
if (language) query.set("sprache", language);
if (variant) query.set("variante", variant);
if (video) query.set("video", video);
if (daytime) query.set("tageszeit", daytime);
if (child) query.set("kind", child);
const thumbnail = args.includes("--vorschaubild");
if (thumbnail && page.upright) throw new Error(`„${name}“ is a Short: YouTube takes a frame of it as its cover, it has no thumbnail of its own.`);
if (thumbnail) query.set("vorschaubild", "");
const stretch = from > 0 || until !== undefined ? `${from}-${until ?? "ende"}s` : undefined;
const fileName = [name, variant, video, language, daytime, child, stretch, fast && "schnell"].filter(Boolean).join("-");
const outDir = option("out") ?? join(import.meta.dir, "..", "video-out");
mkdirSync(outDir, { recursive: true });

// `--no-build` serves out/ as it is: two renders at once must not build it anew while the other one serves it.
const site = await siteUrl({ url: option("url"), build: !args.includes("--no-build") });
let { cdp, stop } = await launchChrome({ ...size, scale: 1 });

/** A picture of the page as it is now: a PNG, or for `--schnell` a JPEG, which Chrome encodes several times quicker. */
const capture = async (format: "png" | "jpeg" = "png") =>
  Buffer.from((await cdp.send<{ data: string }>("Page.captureScreenshot", format === "jpeg" ? { format, quality: 85 } : { format })).data, "base64");

/** Shows the frame at second `t`: the page draws it and waits for it to be painted. */
const seek = (t: number) => evaluate(cdp, `window.__video.seek(${t})`);

/** Opens the video's page in Chrome and waits until it can show frames. */
async function openVideo() {
  await cdp.send("Page.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", { ...size, deviceScaleFactor: 1, mobile: false });
  await open(cdp, `${site.url}${page.path}?${query}`);
  // The page's code may still be loading after the load event (a lazy page), and a page whose sound is a game's
  // (the teeth video: its voice, two songs and the game's recordings) decodes it all first: wait up to a minute for its handle.
  for (let tries = 0; tries < 600 && !(await evaluate<boolean>(cdp, "!!window.__video")); tries++) await Bun.sleep(100);
}

/** How often in a row Chrome is started anew for one frame before the render gives up. */
const RESTARTS = 40;

/**
 * Frame `t` as a picture, starting Chrome anew where it no longer answers: every frame is a function of its second, so
 * the render goes on at the very frame it stood at. A Mac asleep with its lid closed wakes for a few seconds now and
 * then without drawing anything, which ended seven renders at once after 130 seconds of video (15 December 2026).
 */
async function frameAt(t: number, format: "png" | "jpeg") {
  for (let restarts = 0; ; restarts++) {
    try {
      if (restarts > 0) {
        stop("SIGKILL");
        ({ cdp, stop } = await launchChrome({ ...size, scale: 1 }));
        await openVideo();
      }
      await seek(t);
      return await capture(format);
    } catch (error) {
      if (restarts >= RESTARTS) throw error;
      console.log(`\n${name}: Chrome started anew at ${t.toFixed(2)} s (${error instanceof Error ? error.message : error})`);
      await Bun.sleep(2000);
    }
  }
}

try {
  await openVideo();
  const seconds = await evaluate<number>(cdp, "window.__video.seconds");

  // Subtitles and the text for YouTube Studio, where the page has them.
  const files = await evaluate<Record<string, string> | null>(cdp, "window.__video.files ? window.__video.files() : null");
  for (const [ending, text] of Object.entries(files ?? {})) {
    const file = join(outDir, `${fileName}.${ending}`);
    // The YouTube sheet names the files beside it, whose name only this tool knows: it stands there as `FILE_NAME` of
    // src/video/youtubeTexts.ts (not imported: that module needs the app's bundler plugin; youtubeTexts.test.ts keeps both alike).
    writeFileSync(file, text.replaceAll("{datei}", fileName));
    console.log(file);
  }

  if (thumbnail) {
    // YouTube takes a thumbnail of 1280 × 720 up to 2 MB: the frame scaled down, as a JPEG.
    await seek(0);
    const png = join(outDir, `${fileName}-vorschaubild.png`);
    writeFileSync(png, await capture());
    const jpg = png.replace(/\.png$/, ".jpg");
    const scale = Bun.spawnSync(["ffmpeg", "-y", "-loglevel", "error", "-i", png, "-vf", "scale=1280:720:flags=lanczos", "-q:v", "2", jpg]);
    if (scale.exitCode !== 0) throw new Error(`ffmpeg failed: ${scale.stderr}`);
    console.log(jpg);
  } else if (shots) {
    for (const t of shots) {
      await seek(t);
      const file = join(outDir, `${fileName}-${t.toFixed(2)}s.png`);
      writeFileSync(file, await capture());
      console.log(file);
    }
  } else {
    const wav = join(outDir, `${fileName}.wav`);
    // The sound comes over in pieces: ten minutes at 48 kHz are about 156 MB of base64, and an answer that big never
    // arrived (the ten-minute Tidy-Up Song waited in vain), while 32 MB pieces take a moment each. A piece's length is a
    // multiple of 4, so each decodes on its own.
    const length = await evaluate<number>(cdp, "window.__video.sound().then((s) => (window.__sound = s).length)", SOUND_LIMIT_MS);
    const pieces: Buffer[] = [];
    for (let at = 0; at < length; at += SOUND_PIECE)
      pieces.push(Buffer.from(await evaluate<string>(cdp, `window.__sound.slice(${at}, ${at + SOUND_PIECE})`, 120000), "base64"));
    await evaluate(cdp, "delete window.__sound");
    writeFileSync(wav, Buffer.concat(pieces));
    const mp4 = join(outDir, `${fileName}.mp4`);
    const ffmpeg = Bun.spawn(
      [
        "ffmpeg",
        "-y",
        "-loglevel",
        "error",
        "-f",
        "image2pipe",
        "-c:v",
        fast ? "mjpeg" : "png",
        "-framerate",
        String(fps),
        "-i",
        "-",
        ...(stretch ? ["-ss", String(from), ...(until === undefined ? [] : ["-t", String(until - from)])] : []),
        "-i",
        wav,
        "-c:v",
        "libx264",
        "-preset",
        fast ? "veryfast" : "slow",
        "-crf",
        fast ? "23" : "14",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "256k",
        // As loud as YouTube plays everything, so the intro is neither drowned nor too loud beside the video.
        "-af",
        "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-movflags",
        "+faststart",
        "-shortest",
        mp4,
      ],
      { stdin: "pipe", stdout: "inherit", stderr: "inherit" },
    );
    const first = Math.round(from * fps);
    const end = Math.round(Math.min(until ?? seconds, seconds) * fps);
    const frames = end - first;
    const started = performance.now();
    for (let frame = first; frame < end; frame++) {
      ffmpeg.stdin.write(await frameAt(frame / fps, fast ? "jpeg" : "png"));
      if (frame % fps === 0) process.stdout.write(`\r${name}: ${(frame / fps).toFixed(0)} / ${seconds} s`);
    }
    await ffmpeg.stdin.end();
    if ((await ffmpeg.exited) !== 0) throw new Error("ffmpeg failed.");
    rmSync(wav);
    console.log(`\r${mp4} (${frames} frames at ${fps} fps, ${((performance.now() - started) / 1000).toFixed(0)} s)`);
  }
} finally {
  stop();
  site.stop();
}
