import { describe, expect, test } from "bun:test";
import { soundsAt } from "@/lib/sfx/core";
import { ROLLERS } from "./track";
import { WORLDS } from "./worlds";

// Every sound of every run is started once on an audio context that only checks: the browser throws on a pitch or a
// loudness of 0 where a sound glides exponentially, and the throw stops the run's whole frame (16 December 2026: the
// dominoes handed their step's number on as the knock's pitch).

/** An audio node (or its gain, pitch …) that takes everything, but throws as the browser does on a glide to or from 0. */
function checkedNode(count: () => void): AudioNode {
  const param = { value: 1 } as Record<string, unknown>;
  const finite = (...values: number[]) => {
    for (const v of values) if (!Number.isFinite(v)) throw new Error(`no number: ${v}`);
  };
  Object.assign(param, {
    setValueAtTime: (v: number, at: number) => finite(v, at),
    linearRampToValueAtTime: (v: number, at: number) => finite(v, at),
    setTargetAtTime: (v: number, at: number, k: number) => finite(v, at, k),
    cancelScheduledValues: () => undefined,
    exponentialRampToValueAtTime: (v: number, at: number) => {
      finite(v, at);
      if (v <= 0) throw new RangeError(`an exponential glide to ${v}`);
    },
  });
  return new Proxy({} as Record<string, unknown>, {
    get: (own, key) => {
      if (key in own) return own[key as string];
      if (key === "start") return count;
      if (["connect", "disconnect", "stop", "addEventListener"].includes(String(key))) return () => checkedNode(count);
      return param;
    },
    set: (own, key, value) => {
      own[key as string] = value;
      return true;
    },
  }) as unknown as AudioNode;
}

/** Plays `play` into nothing, and says how many sources it started. */
function started(play: () => void): number {
  let n = 0;
  const node = () => checkedNode(() => n++);
  const ac = new Proxy({} as BaseAudioContext, {
    get: (_, key) => {
      if (key === "sampleRate") return 8000;
      if (key === "createBuffer") return (_channels: number, length: number) => ({ getChannelData: () => new Float32Array(length), duration: length / 8000 });
      return node;
    },
  });
  soundsAt(ac, node(), 1, play, () => 0.5);
  return n;
}

describe("the sounds of every marble run", () => {
  for (const w of WORLDS) {
    test(`${w.level}: each part and each station is heard, and none throws`, () => {
      for (const kind of ROLLERS) {
        for (const part of w.pieces)
          for (let step = 0; step < (part.steps ?? 1); step++)
            expect(
              started(() => part.sound(step, kind)),
              `${part.id} ${step}`,
            ).toBeGreaterThan(0);
        for (const [place, station] of Object.entries(w.stations ?? {}))
          for (let cue = 0; cue < station.cues; cue++)
            expect(
              started(() => station.sound(cue, kind)),
              `${place} ${cue}`,
            ).toBeGreaterThan(0);
        for (let cue = 0; cue < w.stretch.cues; cue++) expect(() => started(() => w.cue(cue, kind)), `stretch ${cue}`).not.toThrow();
      }
    });
  }
});
