import voiceFiles from "./stimme/**/*.mp3?glob-by-language";
import type { TargetLanguage } from "@/content/targetLanguages";
import { waitingFor } from "@/lib/soundWait";
import { recordedVoice, type VoiceLine } from "@/lib/voice";
import type { Film } from "./film/types";
import { type FirstLanguage, spokenIn } from "./phrases";
import type { Station, TrailLevel } from "./trail/types";

// What the stories, levels and films say, from their ElevenLabs recordings (`bun run voice make`,
// src/content/recordedLines.ts): one file per sentence in stimme/ (German) or stimme/<language>/. The voice tells
// the story, so a sentence not recorded yet is said by the browser's voice meanwhile.
// A story, level or film loads only its own lines (`storyLines` in content.ts, `trailLines`, `filmLines`) as it starts (the game has hundreds per language), and its first
// line holds the start until it is there (`linesReady`), so it comes with the picture.

const voice = recordedVoice(voiceFiles, { browser: true });

/** Says a German sentence of the game in `language`, or in German where its phrasebook has no translation. */
export function sayIn(german: string, language: TargetLanguage, first: FirstLanguage = "de") {
  const { text, speechLang, english } = spokenIn(german, language, first);
  voice.say(text, language.id, { speechLang, english });
}

/** The recordings `sayIn` plays for these German sentences in `language`. */
const linesIn = (germans: (string | undefined)[], language: TargetLanguage, first: FirstLanguage = "de"): VoiceLine[] =>
  germans.flatMap((german) => {
    if (!german) return [];
    const { text, english } = spokenIn(german, language, first);
    return [{ text, english }];
  });

/** Starts fetching the recordings of these German sentences in `language` (not decoded), so each comes on time. */
export function loadLines(germans: (string | undefined)[], language: TargetLanguage, first: FirstLanguage = "de") {
  voice.load(linesIn(germans, language, first), language.id);
}

/**
 * Starts loading these German sentences in `language` and gives a function that resolves once they are there (or
 * after SOUND_WAIT_MS): call it when the first of them is due. Only then, if they are still loading, the paw track of
 * `SoundLoading` shows – the moments the script waits anyway (a pose, the iris) load without it.
 */
export function linesReady(germans: (string | undefined)[], language: TargetLanguage, first: FirstLanguage = "de"): () => Promise<void> {
  const lines = linesIn(germans, language, first);
  const loaded = voice.ready(lines, language.id);
  return () => (voice.isReady(lines, language.id) ? loaded : waitingFor(loaded));
}

/** Everything a trail level says, along every way. */
export function trailLines(level: TrailLevel): (string | undefined)[] {
  const lines: (string | undefined)[] = [level.away.say, level.finale.say];
  const station = (s: Station) => {
    lines.push(s.ask, s.done);
    if (s.kind === "obstacle" && s.befriends) lines.push(s.befriends.say);
    if (s.kind === "obstacle" && s.weather) lines.push(s.weather.end);
  };
  for (const s of level.stations) {
    if (s.kind !== "fork") station(s);
    else {
      lines.push(s.ask);
      for (const way of s.ways) {
        lines.push(way.say);
        way.stations.forEach(station);
      }
    }
  }
  return lines;
}

/**
 * What a film says up to its next choice not yet made, for the picks so far: the scenes' lines, the choice's question and
 * options, and the end. Loaded again after each pick, so only the way taken is fetched.
 */
export function filmLines(film: Film, picks: string[]): (string | undefined)[] {
  const scenes = film.scenes(picks);
  const choice = scenes.filter((s) => s.choice).length > picks.length ? scenes.at(-1)?.choice : undefined;
  return [
    ...scenes.flatMap((scene) => scene.beats.flatMap((beat) => [beat.ask, beat.say])),
    ...(choice ? [choice.ask, ...choice.options.map((o) => o.say)] : []),
    film.end,
  ];
}
