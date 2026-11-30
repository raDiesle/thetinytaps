# Musik: „Aufräumzeit“ (Timer, Tidy-Up Song, H-119)

| File                          | Source                                                                                                                                                                      | Made                                                | Terms                                                                                                              |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `musik-aufraeumzeit-5-de.mp3` | Suno v6, Max Mode, Variety Off, through Suno's MCP; clip `f31df889-2371-4f6e-b0c2-9a134aba9e30` („Aufräumzeit (5 Minuten)“), words and style in `src/content/songDrafts.ts` | 30 November 2026, downloaded as WAV on the Pro plan | Suno's terms from 3 September 2026: output downloaded on a paid plan within its downloads may be used commercially |

Converted with `loudnorm=I=-16:TP=-1.5:LRA=11`, 44.1 kHz, 128 kbit/s stereo (`/musik-erzeugen`). Beside each song a
`.json` of the same name says where its blocks lie (`MeasuredSong` in `../tidySongFiles.ts`), measured from Suno's
`audio-lyrics-alignment` and checked against Whisper (`bun run song:verses`, within about half a second):
- `musik-aufraeumzeit-5-de`: each block is chorus, verse, the chorus again, an instrumental break (`blockPlan` in
  `songDrafts.ts`); `break` is where the second chorus's last word ends. The take left out the third block's break
  (its next chorus follows at once), so „Noch zwei Minuten“ comes at 3:09; „Geschafft!“ at 4:54, the file runs 5:14.
  The user chose this take by ear over one with even blocks: about five minutes is enough.
