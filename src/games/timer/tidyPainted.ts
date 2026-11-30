import paintedFiles from "./bilder/aufraeumlied/*.webp?glob";

// The painted parts of the Tidy-Up Song's room (H-135), cut-outs from Gemini in `bilder/aufraeumlied/` (their prompts
// in `tidySongPictures.ts`), each trimmed to its thing with no empty margin. `tidyRoom.test.ts` checks every part is
// there.

/** The places along the wall, in the order the song tidies them. */
export const PLACE_IDS = ["box", "basket", "bed", "garage", "shelf"] as const;
export type PlaceId = (typeof PLACE_IDS)[number];

/** A painted part's URL (`bilder/aufraeumlied/<name>.webp`). */
export const painted = (name: string): string => paintedFiles[`${name}.webp`] ?? "";

/** Whether a painted part is there. */
export const hasPainted = (name: string): boolean => `${name}.webp` in paintedFiles;

/** The painted parts the picture needs, by file name (`bilder/aufraeumlied/<name>.webp`): the room, the places, the lid, the blanket and the toys. */
export const PAINTED_PARTS: string[] = [
  "zimmer",
  ...PLACE_IDS.map((id) => `platz-${id}`),
  "deckel",
  "bettdecke",
  ...PLACE_IDS.flatMap((id) => [0, 1, 2, 3].map((n) => `spielzeug-${id}-${n}`)),
];
