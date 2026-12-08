# Das Mutmach-Lied „Komm in den Arm“ (P-07)

`musik-mutmach-<lang>.mp3` is the song about feelings made from the poster's sentences, one per language, sung from
start to end (no loop). Its words, Suno fields and the take chosen per language stand in
`src/content/feelingSongDrafts.ts` (shown on `/management/lieder/#mutmach-lied`). The ♪ on the page „Mutmach-Sätze“
plays it (`song.ts`), the pictures following its parts. Converted with `loudnorm=I=-16`, 128 kbit/s stereo (it is sung).

| File                   | Source                                                                                                                            | Loudness   | Terms                                                      |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------- |
| `musik-mutmach-de.mp3` | Generated with [Suno](https://suno.com/song/d6d8ee5c-19b1-4556-8331-29dd57145814), 7 Dec 2026, v6, the whole 2:52 WAV             | −16.2 LUFS | Downloaded on the paid plan (Pro), which allows publishing |
| `musik-mutmach-en.mp3` | Generated with [Suno](https://suno.com/song/06e9ce60-1d59-4784-a2f6-f1786362b833), 7 Dec 2026, v6, the whole 2:43 WAV             | −16.5 LUFS | Downloaded on the paid plan (Pro), which allows publishing |
| `musik-mutmach-es.mp3` | Generated with [Suno](https://suno.com/song/8d545f49-89c6-4e0c-9cd1-1d53ac42cad6), 7 Dec 2026, v6, the whole 3:05 WAV             | −16.7 LUFS | Downloaded on the paid plan (Pro), which allows publishing |
| `musik-mutmach-ru.mp3` | Generated with [Suno](https://suno.com/song/1765e223-05dc-436a-94f7-dda06106f76c), 7 Dec 2026, v6 (contralto style), the 2:23 WAV | −16.0 LUFS | Downloaded on the paid plan (Pro), which allows publishing |

Chinese, Hindi and Arabic are chosen but not downloaded yet (the month's downloads were used up): download them as WAV
once Suno's downloads renew, convert them the same way, set `downloaded: true` in `feelingSongDrafts.ts`, add the file's loudness to `SONG_VOLUME`
in `song.ts` (its parts in `SONG_PARTS` are measured already) and mark the language `done` in `languageStatus.ts`.

# Das Mutmach-Schlaflied „Wiegen, wiegen, sacht“ (P-09)

`musik-schlaflied-<lang>.mp3` is the encouraging lullaby, sung once from start to end by ♪ on the Tagesplan's
good-night card (`lullaby.ts`, `GoodNightSentence`). Its words, Suno fields and the take chosen per language stand in
`src/content/feelingSongs/lullaby.ts` (shown on `/management/lieder/`). Takes were made on 8 December 2026 (v6,
Variety Off, female voice) and chosen for English, Chinese, Russian and Hindi; German, Spanish and Arabic sang like a
girl in both takes and need new ones. None is downloaded yet: the month's downloads were spent. Once
Suno's downloads renew, download each chosen take as WAV, convert it like the Mutmach-Lied (`loudnorm=I=-16`,
128 kbit/s stereo) to `musik-schlaflied-<lang>.mp3`, add a row here, add its loudness to `LULLABY_VOLUME` in
`lullaby.ts`, set `downloaded: true` in `lullaby.ts`'s takes and mark the song's language in `languageStatus.ts`. ♪
shows on the card as soon as one file is there (`encourage.test.ts` fails on a file without its loudness or take).
