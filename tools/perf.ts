import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type Cdp, evaluate, launchChrome, open, siteUrl, sleep } from "./chrome";
import { seedRandom } from "./gameMoments";
import { type Budget, BUDGET, DEVICES, type Device, type Part, SCENARIOS, type Scenario, type Step } from "./perfScenarios";
import { type ChromeFrames, chromeFrames, rasteredPixels, type TraceEvent } from "./perfTrace";

// `bun run perf`: plays every game in headless Chrome as an old Android phone would (a slow CPU, a small screen
// with many pixels) and measures how smoothly its animations run, in the Chrome on the computer (tools/chrome.ts).
//
//   bun run perf                       build, then measure every scenario (tools/perfScenarios.ts)
//   bun run perf zaehne                only the scenarios whose name contains "zaehne"
//   bun run perf --no-build            measure the out/ that is there
//   bun run perf --url http://…        measure a server that already runs (the dev server is much slower: React's checks)
//   bun run perf --device phone2016    another device from DEVICES
//   bun run perf --json report.json    also write the numbers as JSON (the weekly run keeps them)
//   bun run perf --shots               a screenshot at the end of each measurement, next to the JSON or in the system's temp folder
//   bun run perf --trace               also write Chrome's trace of each stretch to a file, to open in DevTools'
//                                      Performance panel (what painted, laid out or ran in each long frame)
//   bun run perf --profile             also list the functions that took the most time in each stretch (on a build that
//                                      keeps its names)
//   bun run perf --repeat 3            play each scenario 3 times and judge each stretch by the median of its runs, with
//                                      the spread beside it (a stretch's raster swung from 21 to 39 screens/s on the
//                                      same code, so one run alone can't tell whether a change helped)
//   bun run perf --seed 1              deal every game's random choices alike each time (run 2 of --repeat takes the next
//                                      seed), so two builds are compared on the same parts of a marble run, the same
//                                      animals and the same rounds, not on other ones each time
//
// For each measured stretch it prints the frames per second the page drew, how many frames took too long
// (over 50 ms is a stutter a child sees), the longest one, and how busy the main thread was (script, style,
// layout, and the rest – mostly painting). Rows over the budget (perfScenarios.ts) are marked; the exit code
// is 1 when any is, so a weekly run can tell.

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const option = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const optionValues = new Set(["url", "device", "json", "repeat", "seed"].map((n) => option(n)).filter(Boolean));
const filters = args.filter((a) => !a.startsWith("--") && !optionValues.has(a));
const device: Device = DEVICES[option("device") ?? "oldAndroid"] ?? DEVICES.oldAndroid;
/** How often each scenario is played (`--repeat`); above 1 a stretch is judged by the median of its runs. */
const repeat = Math.max(1, Math.round(Number(option("repeat") ?? 1)) || 1);

/** The first run's seed for `Math.random` in the page (`--seed`); without it every run deals its own. */
const seed = option("seed") === undefined ? undefined : Math.round(Number(option("seed")));

/** In the page: counts frames and long animation frames until `__perfStop()`. */
const FRAME_COUNTER = `(() => {
  const deltas = [];
  let last = performance.now();
  let running = true;
  const frame = (t) => { deltas.push(t - last); last = t; if (running) requestAnimationFrame(frame); };
  requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });
  const long = [];
  let observer;
  try {
    observer = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        const scripts = (e.scripts || []).map((s) => ({ source: (s.sourceFunctionName || s.invoker || "?") + " " + (s.sourceURL || "").split("/").pop(), ms: s.duration }));
        long.push({ ms: e.duration, render: e.renderStart ? e.startTime + e.duration - e.renderStart : 0, scripts });
      }
    });
    observer.observe({ type: "long-animation-frame", buffered: false });
  } catch {}
  window.__perfStop = () => { running = false; observer && observer.disconnect(); return { deltas, long }; };
})()`;

/** One measured stretch of a scenario. */
interface Measurement {
  scenario: string;
  label: string;
  seconds: number;
  fps: number;
  /** Frames that took longer than 50 ms: a stutter a child sees. */
  stutters: number;
  /** The longest frame, in ms. */
  longest: number;
  /** The slowest 5 % of frames take at least this long, in ms. */
  p95: number;
  /** Share of the time the main thread was busy, and with what (0 to 1). */
  busy: number;
  script: number;
  style: number;
  layout: number;
  /** Mostly painting the picture; what is left of `busy`. */
  other: number;
  /** Painting (recording what to draw, main thread) and rastering (turning it into pixels, helper threads), ms per second. */
  paintMsPerS: number;
  rasterMsPerS: number;
  /**
   * Pixels rastered anew per second, in whole screens at the device's pixels: a phone's GPU paints these, so a picture
   * drawn anew every frame costs 60 (120 on a phone showing 120 frames a second) however fast this computer is.
   */
  rasterScreensPerS: number;
  /** Chrome's own count of the stretch's frames, from its trace: a second opinion beside `fps` and `stutters` (A-57). */
  chrome: ChromeFrames;
  /** Style recalculations and layouts per second: a lot of them usually means something moves through layout. */
  stylesPerS: number;
  layoutsPerS: number;
  /** The scripts that ran longest inside long frames. */
  culprits: string[];
  /** When in the stretch (seconds from its start) each stutter came: a glide stutters throughout, a change of picture once. */
  stutterAt: number[];
  /** With --profile: the functions that took the most time themselves. */
  hot: string[];
  /** Where the stretch waited for its motion (`Part.startWhen`): the ms from the finger landing to the first frame of it. */
  lead?: { name: string; ms: number };
  /** With --repeat: how many runs the median above is made of, and the lowest and highest value of the main numbers. */
  runs?: number;
  spread?: Partial<Record<SpreadKey, [number, number]>>;
  over: string[];
}

/** The numbers whose spread over the runs is shown with --repeat. */
type SpreadKey = "fps" | "stutters" | "p95" | "busy" | "rasterScreensPerS";
const SPREAD_KEYS: SpreadKey[] = ["fps", "stutters", "p95", "busy", "rasterScreensPerS"];
/** The numbers a median of several runs is taken of: each on its own, so the median stretch may mix runs. */
const MEDIAN_KEYS = [
  "seconds",
  "fps",
  "stutters",
  "longest",
  "p95",
  "busy",
  "script",
  "style",
  "layout",
  "other",
  "paintMsPerS",
  "rasterMsPerS",
  "rasterScreensPerS",
  "stylesPerS",
  "layoutsPerS",
] as const satisfies readonly (keyof Measurement)[];

/**
 * The middle of the first element matching `selector`, scrolled into the window first, or null. A card below a phone's
 * fold was once „tapped“ outside the window: nothing opened, and the menu was measured in place of the game.
 */
async function centerOf(cdp: Cdp, selector: string) {
  return evaluate<{ x: number; y: number } | null>(
    cdp,
    `(() => { const e = [...document.querySelectorAll(${JSON.stringify(selector)})].find((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); if (!e) return null; e.scrollIntoView({ block: "nearest", inline: "nearest" }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`,
  );
}

/**
 * A finger's tap, as on a phone: the finger down and up again, from which Chrome makes the pointer events and the click.
 * (`Input.synthesizeTapGesture` checks the spot against the window at 1× pixels and refuses most of a 3× screen.)
 */
async function tapAt(cdp: Cdp, x: number, y: number) {
  const touchPoints = [{ x, y, radiusX: 8, radiusY: 8, force: 1, id: 1 }];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints });
  await sleep(60);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}

const KEY_CODES: Record<string, number> = { ArrowRight: 39, ArrowLeft: 37, ArrowUp: 38, ArrowDown: 40, " ": 32, Enter: 13, Escape: 27 };

async function pressKey(cdp: Cdp, key: string) {
  const code = KEY_CODES[key] ?? key.toUpperCase().charCodeAt(0);
  const base = {
    key,
    code: key === " " ? "Space" : key.length === 1 ? `Key${key.toUpperCase()}` : key,
    windowsVirtualKeyCode: code,
    nativeVirtualKeyCode: code,
  };
  await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", ...base, text: key.length === 1 ? key : undefined });
  await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", ...base });
}

/** How long a stretch waits for its motion to start before it gives up, in ms. */
const LEAD_LIMIT_MS = 10_000;

/**
 * Watches for a motion to start, installed before the tap that sets it off: `window.__perfLead` resolves with the ms
 * from the finger landing (the event's own time, so a busy page answering late counts) to the frame in which `holds`
 * is true. (The script ends in `0`: evaluating to the promise would wait for it.)
 */
const leadWatcher = (holds: string) =>
  `window.__perfLead = new Promise((done) => { let down = null; addEventListener("pointerdown", (e) => { down = e.timeStamp; }, { capture: true, once: true }); const look = () => (down !== null && (${holds}) ? done(performance.now() - down) : requestAnimationFrame(look)); requestAnimationFrame(look); }); 0`;

/** Waits until the motion `leadWatcher` looks for runs, and says how long it took from the tap, in ms. */
async function leadTime(cdp: Cdp, part: Part): Promise<number> {
  const ms = await evaluate<number | null>(cdp, `Promise.race([window.__perfLead, new Promise((late) => setTimeout(late, ${LEAD_LIMIT_MS}, null))])`);
  if (ms === null) throw new Error(`${part.label}: its motion never started (startWhen: ${part.startWhen?.holds})`);
  return Math.round(ms);
}

async function runStep(cdp: Cdp, step: Step) {
  if ("wait" in step) await sleep(step.wait);
  else if ("waitFor" in step) {
    for (let tries = 0; tries < 100; tries++) {
      if (await centerOf(cdp, step.waitFor)) return;
      await sleep(100);
    }
    throw new Error(`Never appeared: ${step.waitFor}`);
  } else if ("tap" in step) {
    const at = await centerOf(cdp, step.tap);
    if (!at) {
      if (step.optional) return;
      throw new Error(`Nothing to tap: ${step.tap}`);
    }
    const inside = await evaluate<boolean>(cdp, `${at.x} >= 0 && ${at.y} >= 0 && ${at.x} <= innerWidth && ${at.y} <= innerHeight`);
    if (!inside) throw new Error(`Outside the window, nothing would be tapped: ${step.tap}`);
    await tapAt(cdp, at.x, at.y);
  } else if ("key" in step) await pressKey(cdp, step.key);
  else if ("eval" in step) await evaluate(cdp, step.eval);
}

/** Presses `keys` one after the other every `every` ms while a measurement runs, like a child on a keyboard. */
function startTyping(cdp: Cdp, keys: string[], every: number) {
  let stopped = false;
  const run = async () => {
    for (let i = 0; !stopped; i++) {
      await pressKey(cdp, keys[i % keys.length]);
      await sleep(every);
    }
  };
  const done = run();
  return async () => {
    stopped = true;
    await done;
  };
}

/** Taps `selector` things one after the other every `every` ms while a measurement runs, like a child would. */
function startTapping(cdp: Cdp, selector: string, every: number) {
  let stopped = false;
  let i = 0;
  const run = async () => {
    while (!stopped) {
      const spots = await evaluate<{ x: number; y: number }[]>(
        cdp,
        `[...document.querySelectorAll(${JSON.stringify(selector)})].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth).map((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }))`,
      );
      if (spots.length) {
        const spot = spots[i++ % spots.length];
        await tapAt(cdp, spot.x, spot.y);
      }
      await sleep(every);
    }
  };
  const done = run();
  return async () => {
    stopped = true;
    await done;
  };
}

type Metrics = Record<string, number>;
async function metrics(cdp: Cdp): Promise<Metrics> {
  const { metrics } = await cdp.send<{ metrics: { name: string; value: number }[] }>("Performance.getMetrics");
  return Object.fromEntries(metrics.map((m) => [m.name, m.value]));
}

const percentile = (values: number[], p: number) => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
};

/**
 * Records Chrome's trace while `during` runs: where painting (main thread) and rastering (its helper threads) take time,
 * and how many pixels were rastered anew (`rasteredPixels`).
 */
async function traced(cdp: Cdp, during: () => Promise<void>, keep?: string) {
  const events: TraceEvent[] = [];
  const off = cdp.on("Tracing.dataCollected", (params) => events.push(...(params.value as TraceEvent[])));
  await cdp.send("Tracing.start", {
    traceConfig: {
      includedCategories: [
        "devtools.timeline",
        "disabled-by-default-devtools.timeline",
        "disabled-by-default-devtools.timeline.frame",
        "disabled-by-default-cc.debug",
        ...(flag("trace") ? ["disabled-by-default-devtools.timeline.invalidationTracking"] : []),
      ],
    },
    transferMode: "ReportEvents",
  });
  await during();
  const complete = cdp.once("Tracing.tracingComplete");
  await cdp.send("Tracing.end");
  await complete;
  off();
  if (keep) writeFileSync(keep, JSON.stringify({ traceEvents: events }));
  const total = (names: string[]) => events.filter((e) => e.ph === "X" && names.includes(e.name)).reduce((sum, e) => sum + (e.dur ?? 0), 0) / 1000;
  return { paintMs: total(["Paint"]), rasterMs: total(["RasterTask"]), rasteredPixels: rasteredPixels(events), chrome: chromeFrames(events) };
}

/** What the page's frame counter saw: every frame's time since the one before, and the long frames with their scripts. */
type Frames = { deltas: number[]; long: { ms: number; scripts: { source: string; ms: number }[] }[] };

/** Measures `ms` of whatever runs now; `leadMs` is how long the stretch waited for its motion (`Part.startWhen`). */
async function measure(cdp: Cdp, scenario: Scenario, part: Part, budget: Budget, leadMs?: number, traceFile?: string): Promise<Measurement> {
  const { label, ms, tap, type } = part;
  await evaluate(cdp, FRAME_COUNTER);
  const before = await metrics(cdp);
  const start = performance.now();
  let hot: string[] = [];
  let wall = 0;
  let after = before;
  let frames: Frames | null = null;
  const { paintMs, rasterMs, rasteredPixels, chrome } = await traced(
    cdp,
    async () => {
      const play = async () => {
        const stopTapping = tap ? startTapping(cdp, tap.selector, tap.every) : null;
        const stopTyping = type ? startTyping(cdp, type.keys, type.every) : null;
        await sleep(ms);
        await stopTapping?.();
        await stopTyping?.();
      };
      if (flag("profile")) hot = await profiled(cdp, play);
      else await play();
      // Frames and time are read as the stretch ends: collecting the trace takes seconds, and its idle frames would
      // water down every number (four stutters in a book taken out once passed as fine).
      wall = (performance.now() - start) / 1000;
      after = await metrics(cdp);
      frames = await evaluate(cdp, "window.__perfStop ? window.__perfStop() : null");
    },
    traceFile,
  );
  // (Set inside the callback, which TypeScript can't see.)
  const counted = frames as Frames | null;
  if (!counted) throw new Error(`${label}: the page was left while measuring (a tap opened another page?)`);
  const { deltas, long } = counted;
  const spent = (name: string) => (after[name] - before[name]) / wall;
  const busy = spent("TaskDuration");
  const [script, style, layout] = [spent("ScriptDuration"), spent("RecalcStyleDuration"), spent("LayoutDuration")];
  const bySource = new Map<string, number>();
  for (const frame of long) for (const s of frame.scripts) bySource.set(s.source, (bySource.get(s.source) ?? 0) + s.ms);
  const culprits = [...bySource]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([source, total]) => `${source.trim()} ${Math.round(total)} ms`);
  const m: Measurement = {
    scenario: scenario.name,
    label,
    seconds: Math.round(wall * 10) / 10,
    fps: Math.round((deltas.length / wall) * 10) / 10,
    stutters: deltas.filter((d) => d > 50).length,
    longest: Math.round(Math.max(0, ...deltas)),
    p95: Math.round(percentile(deltas, 0.95)),
    busy,
    script,
    style,
    layout,
    other: Math.max(0, busy - script - style - layout),
    paintMsPerS: Math.round(paintMs / wall),
    rasterMsPerS: Math.round(rasterMs / wall),
    rasterScreensPerS: Math.round((rasteredPixels / (device.width * device.height * device.scale ** 2) / wall) * 10) / 10,
    chrome,
    stylesPerS: Math.round(spent("RecalcStyleCount")),
    layoutsPerS: Math.round(spent("LayoutCount")),
    culprits,
    stutterAt: deltas.flatMap((d, i) => (d > 50 ? [Math.round(deltas.slice(0, i + 1).reduce((a, b) => a + b, 0) / 100) / 10] : [])),
    hot,
    over: [],
  };
  if (part.startWhen && leadMs !== undefined) m.lead = { name: part.startWhen.lead, ms: leadMs };
  judge(m, scenario, part, budget);
  return m;
}

/** Fills `m.over` with each limit of the budget (and the scenario's and stretch's own) the numbers of `m` break. */
function judge(m: Measurement, scenario: Scenario, part: Part, budget: Budget) {
  const limits = { ...budget, ...scenario.budget, ...part.budget };
  m.over = [];
  if (m.p95 > limits.p95) m.over.push(`p95 ${m.p95} > ${limits.p95} ms`);
  if (m.stutters / Math.max(m.seconds, 0.1) > limits.stuttersPerS) m.over.push(`${m.stutters} stutters`);
  if (m.busy > limits.busy) m.over.push(`busy ${Math.round(m.busy * 100)} % > ${Math.round(limits.busy * 100)} %`);
  if (m.rasterScreensPerS > limits.rasterScreensPerS) m.over.push(`raster ${m.rasterScreensPerS} > ${limits.rasterScreensPerS} screens/s`);
  if (part.startWhen && m.lead && m.lead.ms > part.startWhen.within) m.over.push(`${part.startWhen.lead} ${m.lead.ms} > ${part.startWhen.within} ms`);
}

/** The middle value; of an even number the mean of the two middle ones. */
function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * One stretch's runs as one: each number the median of its runs (Chrome's frame counts too), the lists (slowest scripts, stutters' times, hot
 * functions) from the run in the middle by how busy it was, and the spread of the main numbers beside them.
 */
function medianOf(runs: Measurement[], scenario: Scenario, part: Part): Measurement {
  const middle = [...runs].sort((a, b) => a.busy - b.busy)[(runs.length - 1) >> 1];
  const m: Measurement = { ...middle, runs: runs.length, spread: {}, over: [] };
  for (const key of MEDIAN_KEYS) m[key] = median(runs.map((r) => r[key]));
  for (const key of SPREAD_KEYS) {
    const values = runs.map((r) => r[key]);
    m.spread![key] = [Math.min(...values), Math.max(...values)];
  }
  m.chrome = {
    presented: median(runs.map((r) => r.chrome.presented)),
    partial: median(runs.map((r) => r.chrome.partial)),
    dropped: median(runs.map((r) => r.chrome.dropped)),
  };
  const leads = runs.flatMap((r) => (r.lead ? [r.lead.ms] : []));
  if (middle.lead && leads.length) m.lead = { name: middle.lead.name, ms: Math.round(median(leads)) };
  judge(m, scenario, part, BUDGET);
  return m;
}

interface ProfileNode {
  id: number;
  callFrame: { functionName: string; url: string; lineNumber: number; columnNumber: number };
}

/** The JavaScript profiler's sampling interval with --profile, in µs. */
const SAMPLING_US = 200;
/** The name of the profile kept running through a whole scenario with --profile, see `warmProfiler`. */
const WARM_PROFILE = "perf-warm";

/**
 * Starts the JavaScript profiler once a scenario's page is open, before its first stretch, and keeps it running: starting
 * it makes V8 log all code there is, which held the page up for a frame or more, and with the profiler started at each
 * stretch every stretch showed a stutter in its first 0.2–0.4 s that came from the profiler, not the game (Kettenreaktion,
 * 26 November 2026, A-47). A stretch's own profile then joins the running profiler, which costs nothing of the kind.
 */
async function warmProfiler(cdp: Cdp) {
  await cdp.send("Profiler.enable");
  await cdp.send("Profiler.setSamplingInterval", { interval: SAMPLING_US });
  await evaluate(cdp, `console.profile(${JSON.stringify(WARM_PROFILE)})`);
}

/** Ends the profile `warmProfiler` started, so the profiler stops between scenarios. */
async function coolProfiler(cdp: Cdp) {
  await evaluate(cdp, `console.profileEnd(${JSON.stringify(WARM_PROFILE)})`).catch(() => {});
  await cdp.send("Profiler.disable").catch(() => {});
}

/**
 * Runs `during` under the JavaScript profiler and returns the functions that took the most time themselves. The profiler
 * already runs (`warmProfiler`), so starting this profile doesn't hold up the stretch's first frames.
 */
async function profiled(cdp: Cdp, during: () => Promise<void>): Promise<string[]> {
  await cdp.send("Profiler.start");
  await during();
  const { profile } = await cdp.send<{ profile: { nodes: ProfileNode[]; samples: number[]; timeDeltas: number[] } }>("Profiler.stop");
  const nodes = new Map(profile.nodes.map((n) => [n.id, n]));
  const self = new Map<string, number>();
  profile.samples.forEach((id, i) => {
    const { functionName, url, lineNumber, columnNumber } = nodes.get(id)!.callFrame;
    if (["(idle)", "(program)", "(garbage collector)"].includes(functionName) || !url) return;
    // With its column: a built chunk is one line, so „(anonymous) LightLevel.js:1“ alone named no function (A-42); the
    // column finds it in `out/static/` (`cut -c<column>-<column + 200>` of the chunk).
    const name = `${functionName || "(anonymous)"} ${url.split("/").pop()?.split("?")[0]}:${lineNumber + 1}:${columnNumber + 1}`;
    self.set(name, (self.get(name) ?? 0) + profile.timeDeltas[i] / 1000);
  });
  return [...self]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, ms]) => `${name} ${Math.round(ms)} ms`);
}

const pct = (k: number) => `${Math.round(k * 100)}`.padStart(3);

function printRow(m: Measurement) {
  const mark = m.over.length ? "✗" : "✓";
  console.log(
    `  ${mark} ${m.label.padEnd(34)} ${String(m.fps).padStart(5)} fps  ${String(m.stutters).padStart(3)} stutters  longest ${String(m.longest).padStart(4)} ms  p95 ${String(m.p95).padStart(3)} ms  busy ${pct(m.busy)} % (script ${pct(m.script)}, style ${pct(m.style)}, layout ${pct(m.layout)}, other ${pct(m.other)})  paint ${String(m.paintMsPerS).padStart(3)}  raster ${String(m.rasterMsPerS).padStart(4)} ms/s ${String(m.rasterScreensPerS).padStart(5)} screens/s${m.over.length ? `  ← ${m.over.join(", ")}` : ""}`,
  );
  if (m.spread) {
    const range = (key: SpreadKey, show: (v: number) => string = String) => {
      const [low, high] = m.spread![key] ?? [0, 0];
      return show(low) === show(high) ? show(low) : `${show(low)}–${show(high)}`;
    };
    console.log(
      `      over ${m.runs} runs: ${range("fps")} fps, ${range("stutters")} stutters, p95 ${range("p95")} ms, busy ${range("busy", (v) => `${Math.round(v * 100)}`)} %, raster ${range("rasterScreensPerS")} screens/s`,
    );
  }
  const { presented, partial, dropped } = m.chrome;
  // Chrome's own count beside the page's: a stretch whose frames Chrome dropped while the page counted none is one to doubt.
  if (dropped || partial) console.log(`      Chrome's count: ${presented} shown, ${partial} in part, ${dropped} dropped`);
  if (m.lead) console.log(`      ${m.lead.name}: ${m.lead.ms} ms, the stretch starts after it`);
  if (m.over.length && m.culprits.length) console.log(`      slowest scripts in long frames: ${m.culprits.join(" · ")}`);
  if (m.over.length && m.stutterAt.length) console.log(`      stutters at: ${m.stutterAt.map((t) => `${t}s`).join(" ")}`);
  if (m.hot.length) console.log(`      most time in: ${m.hot.join(" · ")}`);
}

/**
 * Plays `scenario` once and pushes each stretch's measurement into `results` as it comes, so the stretches measured
 * before a step that fails are kept. `run` names the run with --repeat (its files and its rows).
 */
async function runScenario(cdp: Cdp, base: string, scenario: Scenario, shotsDir: string | null, results: Measurement[], run?: number) {
  // Every scenario starts as a first visit would after the cover: fresh storage, the book already opened, in German.
  await open(cdp, `${base}/`);
  await evaluate(
    cdp,
    `localStorage.clear(); localStorage.setItem("tinytaps.book.opened", "1"); localStorage.setItem("tinytaps.applanguage.v1", "de"); ${scenario.storage ?? ""}`,
  );
  await open(cdp, `${base}${scenario.path}`);
  if (flag("profile")) await warmProfiler(cdp);
  await sleep(1500);
  // On a phone the first tap of a visit goes to the fullscreen hint (ScreenHint), as a parent's would.
  await runStep(cdp, { tap: ".screen-hint-button", optional: true });
  await sleep(500);
  for (const part of scenario.parts) {
    if (part.startWhen) await evaluate(cdp, leadWatcher(part.startWhen.holds));
    for (const step of part.before ?? []) await runStep(cdp, step);
    const leadMs = part.startWhen ? await leadTime(cdp, part) : undefined;
    const file = (ext: string) => join(shotsDir ?? "", `${scenario.name}-${part.label}${run ? `-run${run}` : ""}.${ext}`.replace(/[^\w.-]+/g, "_"));
    const m = await measure(cdp, scenario, part, BUDGET, leadMs, shotsDir && flag("trace") ? file("json") : undefined);
    results.push(m);
    printRow(m);
    if (shotsDir) {
      const { data } = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png" });
      writeFileSync(file("png"), Buffer.from(data, "base64"));
    }
  }
  if (flag("profile")) await coolProfiler(cdp);
}

async function main() {
  const scenarios = SCENARIOS.filter((s) => !filters.length || filters.some((f) => s.name.includes(f)));
  if (!scenarios.length) throw new Error(`No scenario matches ${filters.join(", ")}.`);
  const site = await siteUrl({ url: option("url"), build: !flag("no-build"), readable: flag("profile") });
  const { cdp, stop } = await launchChrome(device);
  const shotsDir = flag("shots") || flag("trace") ? mkdtempSync(join(tmpdir(), "tinytaps-perf-shots-")) : null;
  const all: Measurement[] = [];
  try {
    await cdp.send("Page.enable");
    // A game asks before the page is left (GameShell, so a child can't leave it); the next scenario leaves anyway.
    cdp.on("Page.javascriptDialogOpening", () => void cdp.send("Page.handleJavaScriptDialog", { accept: true }));
    await cdp.send("Performance.enable", { timeDomain: "threadTicks" });
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: device.width, height: device.height, deviceScaleFactor: device.scale, mobile: true });
    await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: device.cpuSlowdown });
    console.log(
      `${device.name}: ${device.width}×${device.height} at ${device.scale}× pixels, CPU ${device.cpuSlowdown}× slower than this computer · ${site.url}`,
    );
    for (const scenario of scenarios) {
      console.log(`\n${scenario.name}`);
      const runs: Measurement[][] = [];
      for (let run = 1; run <= repeat; run++) {
        if (repeat > 1) console.log(`  run ${run} of ${repeat}`);
        const results: Measurement[] = [];
        runs.push(results);
        const unseed = await seedRandom(cdp, seed === undefined ? undefined : seed + run - 1);
        try {
          await runScenario(cdp, site.url, scenario, shotsDir, results, repeat > 1 ? run : undefined);
        } catch (error) {
          console.log(`  ! ${(error as Error).message}`);
        }
        await unseed();
      }
      if (repeat === 1) {
        all.push(...runs[0]);
        continue;
      }
      console.log(`  median of ${repeat} runs`);
      for (const part of scenario.parts) {
        const measured = runs.flatMap((results) => results.filter((m) => m.label === part.label));
        if (!measured.length) continue;
        const m = medianOf(measured, scenario, part);
        all.push(m);
        printRow(m);
      }
    }
  } finally {
    stop();
    site.stop();
  }
  const over = all.filter((m) => m.over.length);
  console.log(`\n${all.length - over.length} of ${all.length} stretches within budget${repeat > 1 ? ` (each the median of ${repeat} runs)` : ""}.`);
  if (shotsDir) console.log(`${flag("trace") ? "Traces" : "Screenshots"}: ${shotsDir}`);
  const json = option("json");
  if (json) writeFileSync(json, `${JSON.stringify({ date: new Date().toISOString(), device, measurements: all }, null, 2)}\n`);
  process.exit(over.length ? 1 : 0);
}

await main();
