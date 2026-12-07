import voiceFiles from "./stimme/**/*.mp3?glob-by-language";
import { recordedVoice } from "@/lib/voice";

// Tapsi's voice reading the poster's sentences, from ElevenLabs recordings made only when the user asks
// (`bun run voice make --only mutmach`, src/content/recordedLines.ts): one file per sentence in stimme/<language>/.
// Until then a sentence shown big stays silent.

/** The game's voice: `say(text, language)` plays a sentence's recording, the English one where its language has none. */
export const encourageVoice = recordedVoice(voiceFiles);
