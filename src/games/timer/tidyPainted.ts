import paintedFiles from "./bilder/aufraeumlied/*.webp?glob";

// The painted parts of the Tidy-Up Song's room (H-135), cut-outs from Gemini in `bilder/aufraeumlied/` (queued in
// `tidySongPictures.ts` until they are made). Apart from the picture's code, so the start screen's list of pictures
// (`content.ts`, which the trophy room's names load too) learns whether they are there without it.

/** The places along the wall, in the order the song tidies them. */
export const PLACE_IDS = ["box", "basket", "bed", "garage", "shelf"] as const;
export type PlaceId = (typeof PLACE_IDS)[number];

/** A painted part's URL, or none while Gemini has not painted it (the dev server then draws its stand-in). */
export const painted = (name: string): string | undefined => paintedFiles[`${name}.webp`];

/** The painted parts the picture needs, by file name (`bilder/aufraeumlied/<name>.webp`): the room, the places, the lid, the blanket and the toys. */
export const PAINTED_PARTS: string[] = [
  "zimmer",
  ...PLACE_IDS.map((id) => `platz-${id}`),
  "deckel",
  "bettdecke",
  ...PLACE_IDS.flatMap((id) => [0, 1, 2, 3].map((n) => `spielzeug-${id}-${n}`)),
];

/** Whether Gemini has painted every part: until then players never see the picture (`content.ts`). */
export const ROOM_PAINTED = PAINTED_PARTS.every((name) => painted(name) !== undefined);
