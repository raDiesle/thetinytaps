# Musik: „Aufräumzeit“ (Timer, Tidy-Up Song, H-119)

| File                          | Source                                                                                                                                                                                                                                        | Made                                                | Terms                                                                                                              |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `musik-aufraeumzeit-5-de.mp3` | Suno v6, Max Mode, Variety Off, through Suno's MCP; clip `eb9f61dd-5a04-47da-832c-f447a6d88ff2` („Aufräumzeit (5 Minuten, Frau)“), Vocal Gender Female, words and style in `src/content/songDrafts.ts`                                        | 30 November 2026, downloaded as WAV on the Pro plan | Suno's terms from 3 September 2026: output downloaded on a paid plan within its downloads may be used commercially |
| `musik-aufraeumzeit-5-en.mp3` | the same, sung in its language, `duration: 345` (not strict); clip `d153a7f3-a735-49c7-a08e-612707e67ca5` („Tidy-Up Time (5 minutes)“)                                                                                                        | 3 December 2026, downloaded as WAV on the Pro plan  | Suno's terms from 3 September 2026: output downloaded on a paid plan within its downloads may be used commercially |
| `musik-aufraeumzeit-5-zh.mp3` | the same, sung in its language, `duration: 315` (not strict); clip `eedcbf6b-034c-435a-a6cf-09a3c85ad565` („收拾时间（5分钟）“)                                                                                                               | 3 December 2026, downloaded as WAV on the Pro plan  | Suno's terms from 3 September 2026: output downloaded on a paid plan within its downloads may be used commercially |
| `musik-aufraeumzeit-5-hi.mp3` | the same, sung in its language, `duration: 345` (not strict); clip `a5a981e5-ffd3-4376-83bc-c7bdf040139c` („सफ़ाई का समय (5 मिनट)“)                                                                                                            | 3 December 2026, downloaded as WAV on the Pro plan  | Suno's terms from 3 September 2026: output downloaded on a paid plan within its downloads may be used commercially |
| `musik-aufraeumzeit-5-es.mp3` | the same, sung in its language, `duration: 345` (not strict); clip `010184d9-9d15-4093-a4ca-b6d89f85efa3` („¡A recoger! (5 minutos)“)                                                                                                         | 3 December 2026, downloaded as WAV on the Pro plan  | Suno's terms from 3 September 2026: output downloaded on a paid plan within its downloads may be used commercially |
| `musik-aufraeumzeit-5-ar.mp3` | the same, sung in its language, `duration: 345` (not strict); clip `a7d46fd7-ff51-4240-bf96-f55dca174e6c` („وقت الترتيب (5 دقائق)“)                                                                                                           | 3 December 2026, downloaded as WAV on the Pro plan  | Suno's terms from 3 September 2026: output downloaded on a paid plan within its downloads may be used commercially |
| `musik-aufraeumzeit-5-ru.mp3` | the same, built block by block with Extend: blocks 1–2 of clip `165fdb95-0159-482a-8946-7214fb2e9a93`, extensions `96c6bf53`, `fd1e30ea`, `5e29b094`, `754932f6`, joined as `9ab467ce-c0ba-4c8f-99f5-5e43de110a92` („Время уборки (5 минут)“) | 3 December 2026, downloaded as WAV on the Pro plan  | Suno's terms from 3 September 2026: output downloaded on a paid plan within its downloads may be used commercially |

Converted with `loudnorm=I=-16:TP=-1.5:LRA=11`, 44.1 kHz, 128 kbit/s stereo (`/musik-erzeugen`). Beside each song a
`.json` of the same name says where its blocks lie (`MeasuredSong` in `../tidySongFiles.ts`), measured from Suno's
`audio-lyrics-alignment` and checked against Whisper (`bun run song:verses`, within about half a second):
- `musik-aufraeumzeit-5-de`: each block is chorus, verse, the chorus again, an instrumental break (`blockPlan` in
  `songDrafts.ts`); `break` is where the second chorus's last word ends. Every block keeps its break (49–62 s a block),
  „Geschafft!“ at 5:21, the file runs 5:32. Chosen by the user on 30 November 2026 out of four comparison takes (two
  sung by a woman, two by a man) for the YouTube video, in place of the first take (`f31df889`), whose high voice
  sounded like a child's – that one is no longer used.
- The other languages (3 December 2026): made with the same style and the words of `songDrafts.ts` in each language,
  Max Mode and `duration: 345`, not strict (Chinese at 315; the first rounds without a length and at 315 ended 30–45 s early, see
  `/musik-erzeugen`); each chosen out of two to four takes whose order the alignment checked, and only one of them
  downloaded. Suno shortened some breaks to a second or two (en none; zh after block 4; hi after block 4; es after
  blocks 2 and 3; ar after block 4), so „Done!“ comes at 4:48 (zh), 4:55 (en), 4:53 (hi), 4:38 (es) and 4:48 (ar).
  English was cut at 5:16 with a 4 s fade, since 44 s of music followed its last word; Hindi got a half-second fade
  at its very end. In zh and hi a zero-length syllable the aligner put at the next chorus was replaced by the end of
  the last one sung. Spanish was checked against Whisper (within about a second); the other scripts only by the
  alignment.
- Russian (3 December 2026): eight whole takes (two rounds without and at 315 s, two at 345 s) sang block 4 twice,
  scrambled the order or raced through the blocks, so the song was built block by block with Extend (`/musik-erzeugen`):
  the first two blocks of one take, then one extension for each of blocks 3, 4 and 5 and one for the count and the
  outro, each checked by the alignment, joined with `audio-full-song` and checked against Whisper. Times in its `.json`
  are the extensions' alignments added to where each was continued. „Получилось!“ at 4:33, the file ends on its own
  final chord at 5:09; no cut, no fade.
