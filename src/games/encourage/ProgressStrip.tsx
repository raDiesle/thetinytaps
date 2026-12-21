import { type CSSProperties, useEffect, useState } from "react";
import { useT } from "@/lib/language";
import { screenTap } from "@/lib/tapGuard";
import { useTimers } from "@/lib/timers";
import { PICTURE_OF, PROGRESS, SENTENCES, TIME_LEFT } from "./content";
import { PICTURES } from "./poster";
import { PART_SENTENCES, partDone } from "./song";

/** How often the bar follows the song while it sings: its grooves glide between the ticks. */
const TICK_MS = 250;

/** „1:05“: minutes and seconds, the seconds always two digits. */
export const formatTime = (seconds: number) => {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};

/** What the bar shows: the song's parts while it sings, else the ten pictures read aloud one after the other. */
export type StripShows =
  | { kind: "song"; parts: readonly number[]; position: () => number | null | undefined; length: () => number | null }
  | { kind: "read"; shown: number };

/** One step of the bar: its picture small beside a groove that fills as it goes by, the one on now taller with a golden ring. */
function Step({ id, now, done, title, onPick }: { id: string; now: boolean; done: number; title: string; onPick: () => void }) {
  const url = PICTURES.get(id);
  return (
    <button
      type="button"
      className={`mut-strip-step${now ? " now" : ""}`}
      data-tap
      title={title}
      aria-label={title}
      aria-current={now ? "step" : undefined}
      onPointerDown={() => {
        if (screenTap()) onPick();
      }}
    >
      {url ? <img className="mut-strip-pic" src={url} alt="" draggable={false} decoding="async" /> : <span className="mut-strip-pic" />}
      <span className="mut-strip-groove">
        <span style={{ "--done": done } as CSSProperties} />
      </span>
    </button>
  );
}

/**
 * How far it is and how much is still to come, as Zähne putzen's bar shows it (user request, 10 December 2026: „gleiche
 * Phasenanzeige wie bei Zähne putzen“): a slim strip of paper along the left edge (along the bottom when held upright),
 * one groove per step with its picture beside it, filling as it goes by, the step on now taller with a golden ring.
 * While the song sings its steps are its eight parts and the time left stands at the strip's foot; while reading aloud
 * they are the ten pictures and the foot says which one of all is shown. A tap on a step goes there – the song sings on
 * from that part, reading turns to that picture. Only this strip draws again as the song goes on, never the page.
 */
export function ProgressStrip({ shows, onPick }: { shows: StripShows; onPick: (index: number) => void }) {
  const t = useT();
  const [, tick] = useState(0);
  const { later, clearAll } = useTimers();
  const singing = shows.kind === "song";

  // While the song sings the strip follows it, a few times a second.
  useEffect(() => {
    if (!singing) return;
    const follow = () => {
      tick((n) => n + 1);
      later(follow, TICK_MS);
    };
    follow();
    return clearAll;
  }, [singing, later, clearAll]);

  let steps: { id: string; now: boolean; done: number; title: string }[];
  let foot: string;
  let footLabel: string;
  if (shows.kind === "song") {
    const at = shows.position() ?? null;
    const length = shows.length();
    steps = PART_SENTENCES.map((id, index) => {
      const done = at === null || !length ? 0 : partDone(shows.parts, length, index, at);
      return { id, now: at !== null && done > 0 && done < 1, done, title: t(SENTENCES.find((s) => s.id === id)?.gist ?? { en: id }) };
    });
    foot = length ? formatTime(length - (at ?? 0)) : "";
    footLabel = t(TIME_LEFT);
  } else {
    steps = SENTENCES.map((s, index) => ({ id: s.id, now: index === shows.shown, done: index <= shows.shown ? 1 : 0, title: t(s.gist) }));
    foot = `${shows.shown + 1}/${SENTENCES.length}`;
    footLabel = t(PICTURE_OF)
      .replace("{1}", String(shows.shown + 1))
      .replace("{2}", String(SENTENCES.length));
  }

  return (
    <nav className={`mut-strip ${shows.kind}`} aria-label={t(PROGRESS)}>
      <div className="mut-strip-frame">
        {steps.map((step, index) => (
          <Step key={index} {...step} onPick={() => onPick(index)} />
        ))}
      </div>
      <span className="mut-strip-foot" aria-label={footLabel}>
        {foot}
      </span>
    </nav>
  );
}
