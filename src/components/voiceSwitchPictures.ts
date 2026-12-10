import type { QueuedPicture } from "@/content/pictureQueue";
import { CUTOUT_STYLE } from "@/content/pictureQueuePlan";

// The two painted pictures of the voice switch (`VoiceSwitch`, user request, 10 December 2026: „ein schönes Gemini
// Bild“ instead of the drawn wooden loudspeaker, one look wherever a story's voice can be switched off). Cut out, two of
// a 1K sheet's four; they play as soon as their files are in `bilder/` (until then the drawn loudspeaker stands in).
// Plain data, so the queue on the management page loads no pictures.

const DATE = "2026-12-10";

/** Where they lie, as `VoiceSwitch` imports them (`./bilder/stimme-*.webp?glob`). */
export const VOICE_SWITCH_FILES = { on: "stimme-an.webp", off: "stimme-aus.webp" } as const;

/** What both prompts end with: one small, plain icon that still reads at the size of a fingertip on a paper note. */
const ICON =
  "Drawn as a small icon to sit on a paper note about 50 pixels wide: Tapsi, the reader of the chapter books, a small fox toddler with orange fur and a white muzzle in a light-blue T-shirt, shown from the chest up, big and centred with a little empty room on every side, seen from the front, nothing else in the picture, no shadow on the ground, no white outline, sticker edge or halo round it – its dark plum ink line is its outer edge.";

/** The voice switch's pictures still to make; each leaves the queue in the commit that brings its file. */
export const VOICE_SWITCH_PICTURE_QUEUE: QueuedPicture[] = [
  {
    id: "stimme-an",
    file: `src/components/bilder/${VOICE_SWITCH_FILES.on}`,
    use: "Stimme an: der Zettel oben rechts in den vorgelesenen Geschichten und Gefühle (VoiceSwitch) – Tapsi liest vor",
    prompt: `${ICON} He holds an open picture book in both paws and reads aloud from it, mouth open in a warm, happy way, eyes on the reader; three small curved sound lines come from his mouth to the right.`,
    style: CUTOUT_STYLE,
    aspect: "1:1",
    size: "256",
    transparent: true,
    date: DATE,
  },
  {
    id: "stimme-aus",
    file: `src/components/bilder/${VOICE_SWITCH_FILES.off}`,
    use: "Stimme aus: derselbe Zettel, wenn die Stimme ausgeschaltet ist (VoiceSwitch) – Tapsi ist still",
    prompt: `${ICON} The same fox, the same jumper: he holds the picture book closed against his chest with one paw and puts one finger of the other paw to his closed, smiling mouth – quiet, shh. No sound lines.`,
    style: CUTOUT_STYLE,
    aspect: "1:1",
    size: "256",
    transparent: true,
    date: DATE,
  },
];
