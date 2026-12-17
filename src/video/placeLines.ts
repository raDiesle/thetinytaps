// Where a video's recorded lines lie on its time line, shared by the videos of games whose voice says line after line.

/** A line laid onto the time line: its recording from `from` to `to`, in ms of the routine. */
export interface PlacedLine {
  from: number;
  to: number;
  buffer: AudioBuffer;
  text: string;
}

/**
 * The voice's lines as the game says them: a line `queue`d starts once the line before has ended, any other cuts off
 * what is said and drops what waits (`hush`). A line without a recording (none in the language nor in English) stays
 * silent, as in the game.
 */
export function placeLines(said: { at: number; buffer: AudioBuffer | null; text: string; queue: boolean }[]): PlacedLine[] {
  const placed: PlacedLine[] = [];
  for (const line of said) {
    if (!line.queue) {
      while (placed.length && placed[placed.length - 1].from >= line.at) placed.pop();
      const last = placed.at(-1);
      if (last && last.to > line.at) last.to = line.at;
    }
    if (!line.buffer) continue;
    const from = line.queue ? Math.max(line.at, placed.at(-1)?.to ?? 0) : line.at;
    placed.push({ from, to: from + line.buffer.duration * 1000, buffer: line.buffer, text: line.text });
  }
  return placed;
}
