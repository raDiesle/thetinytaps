# Musik: „Aufräumzeit“ (Timer, Tidy-Up Song, H-119)

| File                          | Source                                                                                                                                                                                                 | Made                                                | Terms                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `musik-aufraeumzeit-5-de.mp3` | Suno v6, Max Mode, Variety Off, through Suno's MCP; clip `eb9f61dd-5a04-47da-832c-f447a6d88ff2` („Aufräumzeit (5 Minuten, Frau)“), Vocal Gender Female, words and style in `src/content/songDrafts.ts` | 30 November 2026, downloaded as WAV on the Pro plan | Suno's terms from 3 September 2026: output downloaded on a paid plan within its downloads may be used commercially |

Converted with `loudnorm=I=-16:TP=-1.5:LRA=11`, 44.1 kHz, 128 kbit/s stereo (`/musik-erzeugen`). Beside each song a
`.json` of the same name says where its blocks lie (`MeasuredSong` in `../tidySongFiles.ts`), measured from Suno's
`audio-lyrics-alignment` and checked against Whisper (`bun run song:verses`, within about half a second):
- `musik-aufraeumzeit-5-de`: each block is chorus, verse, the chorus again, an instrumental break (`blockPlan` in
  `songDrafts.ts`); `break` is where the second chorus's last word ends. Every block keeps its break (49–62 s a block),
  „Geschafft!“ at 5:21, the file runs 5:32. Chosen by the user on 30 November 2026 out of four comparison takes (two
  sung by a woman, two by a man) for the YouTube video, in place of the first take (`f31df889`), whose high voice
  sounded like a child's – that one is no longer used.
