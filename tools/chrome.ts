import { existsSync, lstatSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { serveOnFreePort } from "./serve";

// Headless Chrome for the tools that play the app (`bun run perf`, `bun run previews`): nothing to install, it drives
// the Chrome that is on the computer through its DevTools protocol, over Bun's own WebSocket.

/** Chrome's own program, wherever this computer keeps it. */
function chromePath() {
  const candidates = [
    process.env.CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ];
  const found = candidates.find((c) => c && Bun.file(c).size > 0);
  if (!found) throw new Error("No Chrome found: set CHROME to its program.");
  return found;
}

/** A minimal DevTools protocol client: commands with answers, and events. */
export class Cdp {
  private next = 1;
  private waiting = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();
  private listeners = new Map<string, ((params: Record<string, unknown>) => void)[]>();
  private constructor(private socket: WebSocket) {
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(String(event.data));
      if (message.id) {
        const w = this.waiting.get(message.id);
        this.waiting.delete(message.id);
        if (message.error) w?.reject(new Error(`${message.error.message} ${message.error.data ?? ""}`));
        else w?.resolve(message.result);
      } else for (const listener of this.listeners.get(message.method) ?? []) listener(message.params);
    });
  }

  static async connect(url: string) {
    const socket = new WebSocket(url);
    await new Promise((resolve, reject) => {
      socket.addEventListener("open", resolve, { once: true });
      socket.addEventListener("error", reject, { once: true });
    });
    return new Cdp(socket);
  }

  /** Sends a call and waits for its answer, at most `limitMs` (30 s unless a call is known to take longer). */
  send<T = Record<string, unknown>>(method: string, params: Record<string, unknown> = {}, limitMs = 30000): Promise<T> {
    const id = this.next++;
    this.socket.send(JSON.stringify({ id, method, params }));
    // A call that never answers (a tap gesture on a page that hangs) fails after a while instead of stopping the run.
    return new Promise((resolve, reject) => {
      const stopWaiting = afterAwake(limitMs, () => {
        this.waiting.delete(id);
        reject(new Error(`${method} did not answer within ${limitMs / 1000} s`));
      });
      this.waiting.set(id, {
        resolve: (v: unknown) => {
          stopWaiting();
          (resolve as (v: unknown) => void)(v);
        },
        reject: (e: Error) => {
          stopWaiting();
          reject(e);
        },
      });
    });
  }

  /** Listens to an event until the returned function is called. */
  on(method: string, listener: (params: Record<string, unknown>) => void) {
    this.listeners.set(method, [...(this.listeners.get(method) ?? []), listener]);
    return () =>
      this.listeners.set(
        method,
        (this.listeners.get(method) ?? []).filter((l) => l !== listener),
      );
  }

  once(method: string) {
    return new Promise<Record<string, unknown>>((resolve) => {
      const off = this.on(method, (params) => {
        off();
        resolve(params);
      });
    });
  }

  close() {
    this.socket.close();
  }
}

/**
 * Calls `then` once the Mac was awake for `ms`, unless the returned function is called before. A plain timeout counts the
 * time asleep too: the lid closed for a while ended seven renders at once, each on a call it had only just sent (15
 * December 2026). Counted in ticks, of which a sleep costs at most one, so a render goes on where it stood.
 */
export function afterAwake(ms: number, then: () => void, tick = 1000) {
  const step = Math.min(tick, ms);
  let awake = 0;
  const timer = setInterval(() => {
    awake += step;
    if (awake < ms) return;
    clearInterval(timer);
    then();
  }, step);
  return () => clearInterval(timer);
}

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Opens an address and waits until it has loaded – or 15 s, since going to the address already open may not load anew. */
export async function open(cdp: Cdp, url: string) {
  const loaded = cdp.once("Page.loadEventFired");
  await cdp.send("Page.navigate", { url });
  await Promise.race([loaded, sleep(15000)]);
}

/** The window Chrome draws into: its size in CSS pixels and how many device pixels each has. */
export interface Screen {
  width: number;
  height: number;
  scale: number;
}

/** Starts headless Chrome with a window of `screen` and connects to its first tab. */
export async function launchChrome(screen: Screen) {
  const profile = mkdtempSync(join(tmpdir(), "tinytaps-chrome-"));
  const chrome = Bun.spawn(
    [
      chromePath(),
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--mute-audio",
      "--autoplay-policy=no-user-gesture-required",
      // A microphone that hears a tone, allowed without asking (Laut & Leise).
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      `--window-size=${screen.width * screen.scale},${screen.height * screen.scale}`,
      // The phone's pixels for real: DevTools' device emulation alone tells the page it has 3× pixels but rasters the
      // picture at the window's own 1×, so what painting many pixels costs went unmeasured (November 2026).
      `--force-device-scale-factor=${screen.scale}`,
      // A screen as big as the phone's, or fullscreen (which a phone's first tap asks for) shrinks the window to Chrome's own.
      `--screen-info={${screen.width * screen.scale}x${screen.height * screen.scale}}`,
      "about:blank",
    ],
    { stdout: "ignore", stderr: "ignore" },
  );
  let port = 0;
  for (let tries = 0; tries < 100 && !port; tries++) {
    await sleep(100);
    try {
      port = Number(readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0]);
    } catch {}
  }
  if (!port) throw new Error("Chrome did not start.");
  const tabs = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()) as { type: string; webSocketDebuggerUrl: string }[];
  const cdp = await Cdp.connect(tabs.find((t) => t.type === "page")!.webSocketDebuggerUrl);
  /** Ends Chrome; one that hangs takes `SIGKILL`, since it no longer listens to a polite end. */
  const stop = (signal?: "SIGKILL") => {
    cdp.close();
    chrome.kill(signal);
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  };
  return { cdp, stop };
}

/** The first port the tools try to serve out/ on, and where a dry build's MP3s are served from it (`MEDIA_FOLDER`). */
const SITE_PORT = 3400;
const MEDIA_FOLDER = "media";

/** The first port from `from` on that is free now: the build names it in every MP3's address, the server then takes it. */
function freePort(from: number) {
  const probe = serveOnFreePort(from, { fetch: () => new Response() });
  const { port } = probe;
  probe.stop(true);
  return port;
}

/** The port the MP3s of the dry build in out/ are named on (its preconnect to `http://localhost:<port>/media`), if any. */
export function builtMediaPort(indexHtml: string) {
  const port = new RegExp(`<link rel="preconnect" href="http://localhost:(\\d+)/${MEDIA_FOLDER}"`).exec(indexHtml)?.[1];
  return port ? Number(port) : undefined;
}

/**
 * Builds the site and serves out/ (unless `build` is false: the out/ that is there), or uses the server at `url`.
 * `readable` keeps the build's function names, for profiles.
 *
 * It builds as the deploy does, with the MP3s on a media host (`--dry`): a plain local build keeps every MP3 in out/
 * and stops at `MAX_SITE_MB` (December 2026: 844 MB, and `bun run perf` failed before measuring anything). The files
 * the dry build links into media-out/ are served on the same port, under `/media/`, through a link in out/ – the
 * browser refuses a service worker's requests to another local port. The build's own cleanup removes only that link.
 * That port is picked free before building and the server must get it: on another (two sessions previewing at once)
 * every recording pointed at the other session's server, or at none (code review, December 2026).
 */
export async function siteUrl({
  url,
  build = true,
  readable = false,
}: {
  url?: string;
  build?: boolean;
  readable?: boolean;
}): Promise<{ url: string; stop: () => void }> {
  if (url) return { url: url.replace(/\/$/, ""), stop: () => {} };
  const root = join(import.meta.dir, "..");
  const port = build ? freePort(SITE_PORT) : (builtMediaPort(readFileSync(join(root, "out", "index.html"), "utf8")) ?? SITE_PORT);
  if (build) {
    console.log("Building …");
    const built = Bun.spawnSync(["bun", "run", "build", "--dry"], {
      stdout: "ignore",
      stderr: "inherit",
      env: {
        ...process.env,
        PUBLIC_BASE_PATH: "/",
        READABLE: readable ? "1" : "",
        MEDIA_ORIGIN: `http://localhost:${port}/${MEDIA_FOLDER}`,
      },
    });
    if (built.exitCode !== 0) throw new Error("The build failed.");
  }
  const mediaLink = join(root, "out", MEDIA_FOLDER);
  if (existsSync(join(root, "media-out")) && !lstatSync(mediaLink, { throwIfNoEntry: false })) symlinkSync("../media-out", mediaLink);
  const server = Bun.spawn(["bun", join(import.meta.dir, "preview.ts"), "--port", `${port}`], { stdout: "pipe", stderr: "inherit" });
  const reader = server.stdout.getReader();
  let text = "";
  while (!/http:\/\/\S+/.test(text)) {
    const { value, done } = await reader.read();
    if (done) throw new Error("The preview server did not start.");
    text += new TextDecoder().decode(value);
  }
  const served = text.match(/http:\/\/\S+/)![0].replace(/\/$/, "");
  if (new URL(served).port !== String(port)) {
    server.kill();
    throw new Error(`Port ${port} was taken meanwhile, and the build's recordings are named on it: run it again.`);
  }
  return { url: served, stop: () => server.kill() };
}

/** Runs `expression` in the page and returns its value (awaited, as JSON), waiting at most `limitMs`. */
export async function evaluate<T>(cdp: Cdp, expression: string, limitMs?: number): Promise<T> {
  const result = await cdp.send<{ result: { value: T }; exceptionDetails?: { text: string } }>(
    "Runtime.evaluate",
    { expression, awaitPromise: true, returnByValue: true },
    limitMs,
  );
  if (result.exceptionDetails) throw new Error(`${result.exceptionDetails.text}: ${expression}`);
  return result.result.value;
}
