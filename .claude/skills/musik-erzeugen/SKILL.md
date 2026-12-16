---
name: musik-erzeugen
description: Background music for a Little Steps to Grow game made with Suno – write the copy-paste texts for suno.com, then measure the song the user downloads (tempo, parts), convert it and build it into the game so it loops, follows pause and jumps and gets quiet while the voice speaks. Use when the user wants music, a song or Musik for a game, mentions Suno, or hands over a WAV/MP3 from Suno.
---

# Music with Suno

Suno has no API key we use: **the user makes the song on suno.com**, Claude writes
what to type there and builds the downloaded file into the game. Never ask for the
user's Suno login. (Suno has an MCP since October 2026 that lets a Claude session make takes with the user's own
sign-in, idea H-159 – only once the user sets it up and asks; it spends credits. See „Through Suno's MCP“ below.)

Reference: Zähne putzen (`src/games/teeth/music.ts`, `musik/`) – a song whose
parts change exactly with the brushing steps, a finale on the end screen.

## What we learned (keep to it)

- **A song belongs to a task, never a general timer or countdown song** (user decision, 26 November 2026: general timer
  songs for children are nonsense). A sung song carries one thing the child does – tidying up, brushing, washing hands,
  getting dressed, going to bed – and its verses sing that; never a song that only counts the minutes under any
  picture (H-134 was rejected for this, and its draft taken off `/management/lieder/`; `songDrafts.test.ts`). Its words
  may still stay general about the task's things (see below). Parents search YouTube the same way, by task and length („clean up timer 5
  minutes“, „timer mit musik zum aufräumen“; study `youtube-timer-themen`).
- **Instrumental under spoken hints.** Singing under the voice (even quiet) makes both
  hard to follow for a toddler. A **sung song that is itself the hint** works instead:
  one verse per step singing exactly what is shown, the voice then stays silent during
  the steps (Zähne putzen; a new language of it: `/zahnputzlied`). Such a song is part of
  the game: it always plays, sung in the app language (🌐), with no "plain music"
  choice and regardless of "🎵 Musik".
- **Sung songs don't keep to bars.** Asked for "8 bars per part", Suno sang verses of
  5 to 11 bars, put whistled fills between them and sped up from 112 to 115 BPM. Never
  take the beat grid as where the words are: hear where each verse begins
  (`bun run song:verses`, Whisper) and let the game follow the verses. Stretching the
  parts to 8 bars (`bun run song:stretch`) evens out tempo drift of an instrumental song
  only.
- **Give the user exact copy-paste blocks, one per Suno field**, numbered steps in
  the user's language. A general description ("make it loopable, ~90 s") left the
  user not knowing what to do. Every field of every language is a whole block of its own, ready to paste as it is –
  never "the same as above plus …" or a shared block with additions per language to put together by hand (the user
  had to ask again for the Exclude Styles in full). Several languages at once: one complete section per language.
- **Instrumental OFF, structure in the Lyrics field.** With "Instrumental" on, the
  Lyrics field disappears and there is no control over the parts. Lyrics that hold
  only `[bracket tags]` are read as directions and not sung. If Suno sings or hums
  anyway: generate again, or take the instrumental via "Get Stems" (paid plans).
- **Pick the tempo so a part fits the game's timing.** An 8-bar part lasts
  `32 × 60 / BPM` s: 112 BPM → 17.14 s = one step of a 2-minute timer with 7 steps;
  120 BPM → 16 s; 96 BPM → 20 s. Suno kept 112 BPM exactly and made clean 8-bar parts.
  It can't be told "change at 0:17" – the game follows the measured song instead.
- **A loop is cut on the measured grid, never the asked tempo.** The Russian waiting song (Aufs Töpfchen) came at
  97.4 BPM where 100 was asked, with a 13 s intro and an extra chorus at the end. Fit the beat over the whole loop
  and check short windows against it (an off-beat bass shows as half a beat off, not as drift), place the start and
  end on the same bar position (a quiet break or a change in the bass marks a bar line), and keep both clear of
  what is never meant to play (the intro's pickup, the next part's first note).
- **Check a loop's seam against the song itself.** Beat fits over the few seconds round the jump disagreed by half a
  beat in the Spanish waiting song (voice and bass lead them astray). Instead find where the same two parts follow
  each other inside the song (last chorus → first verse is like chorus 1 → verse 2) and cross-correlate onsets: the
  bars before the jump with the bars before that verse, the bars after it with that verse's start – both must land
  within a few hundredths of the seam. Repeated choruses give the most exact times; verses (other words) and
  Whisper's first words after an intro (smeared over it, even a one-bar one) do not. Short windows (1–2 s) over a held
  last note or the quiet gap before a verse have too few onsets and point a beat or a bar off (the English waiting
  song seemed to hold its last chorus a bar longer); windows of 5–8 s reaching across the chorus-to-verse change decide.
  The loop's length is then those two measured distances added up (last chorus − first chorus + verse 2 − verse 1),
  never bars × the tempo: Suno sang the Arabic waiting song's last verse two beats short, so its choruses stood 8, 12,
  12 and then 11.45 bars apart. Check every chorus distance against whole bars before trusting a bar count.
- **Find the parts from the music, not from Whisper's line times.** Whisper (base) heard the Hindi waiting song as
  English, Urdu and an endless „tititi“ and put lines seconds off; it only shows the order of the lines. Where the
  choruses are comes from matching one chorus's spectrum (log bands plus onsets, 10 ms frames) against the whole song:
  the repeats scored 0.85–0.93, everything else below 0.75, and their distances give the tempo to the hundredth.
  Whether anything is sung before the first bar: Whisper on that piece alone, padded with silence.
- **Words for an everyday task stay general** (user feedback, 26 November 2026, on the tidying songs): nobody knows
  what lies in a child's room, so a tidying song sings of things, everything and its place, following the task itself
  (look round, carry, peek in corners, the floor shows, nearly done), never of blocks, cars or teddies
  (`src/content/songDrafts.test.ts`). The same for any helper whose things differ from home to home.
- **Each verse is one step of the task, in an even meter** (user request, 4 December 2026, rethinking the ten-minute
  Tidy-Up Song before it was made): every line about 7–8 syllables in the same stress pattern, so Suno sings it in two
  bars and a block keeps its minute; plain rhymes a child hears (an – kann, mit – Schritt), never a line stretched to
  reach one („sanft getragen wie ein Schmetterling“) nor a stock phrase that says little („ganz ungestört“); and the
  verses tell different steps (look round, big things, small things, where things live, hidden things, a halfway
  breath, the floor showing, neat, nearly done, the last thing), never the same step twice in other words. Write the
  lyrics anew this way before a long version is made, not only translate the draft.
- **A timer song is built of one-minute blocks**: a chorus singing the minutes left, a verse, an instrumental break.
  **Suno sings every word but keeps no break longer than about 8 bars**: the German five minutes asked for 8 and then
  16 bars of break (one tag or two of 8) and played about 8 each time, so the blocks lasted 43–51 s and „Geschafft!“
  came at 3:36 and 4:15 (30 November 2026). So a minute is filled with sung parts, never a longer break: where chorus,
  verse and 8 bars don't fill the minute's bars (`bpm / 4`), the chorus is sung again after the verse (`blockPlan` in
  `src/content/songDrafts.ts`; the five minutes at 128 BPM: chorus, verse, chorus, 8 bars – 5:13 at once). In a long
  slow song Suno shortened even 8 bars to about 4 after the first block (the German ten minutes at 96 BPM, 4 December
  2026: blocks of 49.5 s, „Geschafft!“ at 8:48), so there the chorus's last two lines are sung again after the verse
  (`[Post-Chorus]`) before a break of 4 bars. German, English and Spanish then kept their breaks (blocks of 52–59 s),
  but Chinese, Arabic and Russian dropped even the 4 bars after the first block and went straight into the next chorus
  (blocks of 47–49 s, the outro at 8:53, 9:00 and 8:33 instead of about 10:00) – so in those languages the whole chorus is sung again after
  the verse (`chorusAgain` on the language's words in `songDrafts.ts`) rather than asking for a break. An extension stops at 240 s whatever `duration` asks: a song's second
  half goes in pieces of at most about three blocks, the count and outro last.
  Check a take's blocks with `audio-lyrics-alignment` (the chorus's first word each minute) before anyone listens.
  „About“ is enough (user decision, 30 November 2026): a song of about five or ten minutes whose choruses come about
  each minute is fine – the user first chose by ear a take that left one break out („Geschafft!“ at 4:54) over one
  with even blocks, and then a woman's take of 5:32 („Geschafft!“ at 5:21) for its voice. Drop a take only for lines missing or out of order or a length more than a tenth off, never remake a take only
  to hit the second. **Claude picks the take itself** (user decision, 4 December 2026: „You decide which song version
  to take without me“): from the alignment – every line in order, blocks even and about a minute long, a short clean
  ending –, it says which take it chose and why, and gives the user the suno.com link to listen to.
  Takes made only to compare something (a voice, a style) are made in a language whose song is still missing –
  English first, which players need before the song is published – never again in one already made (user feedback,
  30 November 2026: a German woman's and man's take were made after the German song was chosen).
  The tidying song runs 5 or 10 minutes and no other length, each version a Suno song of its own played from start to
  end: 5 minutes fast, 10 minutes calmer, sharing their start, the chorus's first lines and the end so the child knows
  them as one song (user decision, 29 November 2026: „nur ein Aufräumlied, das 5 oder 10 Minuten geht“). Never more
  lengths or a song per length. Ten minutes take „Extend“ on Suno (at most 8 in one go). Drafts wait on
  `/management/lieder/` (`src/content/songDrafts.ts`); the user picks one there before it is made.
- Suno usually adds a part and an ending (pause + final chord): useful as a finale
  for the end screen.
- **Download WAV** (best for cutting and converting), otherwise MP3.
- **What Suno is today** (read on 29 November 2026, study `suno-funktionen` on `/management/recherchen/` – read it
  again there, or Suno's release notes, before relying on a feature): only v6, v6-wild and v6-mini, up to 8 minutes a
  take; v5.5 and its length slider are gone. A take is two songs for 10 credits; Pro has 2,500 credits but only 20
  downloads a month, so downloads, not credits, are what runs out – plan a song's versions and languages against them.
  A length can still be asked for, though: `audio-create` of Suno's MCP takes `duration`, 15–360 s, a target that
  by default hard-caps the song (read in the tool's own definition, 30 November 2026; whether suno.com shows it under
  More Options is not checked). Longer than 6 minutes takes Extend.
- **Every take is made with Variety „Off“** (Advanced Mode → More Options): on any other step, the default „Normal“
  on v6 and v6-mini included, Suno rewrites the Style of Music before the model sees it, so the asked tempo, key and
  instruments may never arrive. Tell the user in the steps, and send it through the MCP as `controls.variety: 0`.
  **Max Mode on** on suno.com for a song over about 2 minutes and for every Cover (it costs twice the credits, which
  we have plenty of; downloads are what runs out). Through the MCP only when the user asks for Max Mode by name for
  that song – the tool's own rule –, so ask once for a long song.
- **One warm natural adult voice in a relaxed middle range sings a children's song** (user feedback, 30 November
  2026: the first German takes of the Tidy-Up Song sang high and sounded artificial; study `singstimme-kinderlieder`).
  Warmth matters most to small children, vowels sung high lose their sense, and toddlers sing along best from about d'
  to a' – a grown-up's voice in that range, like a parent singing with the child. So the style names it („one warm
  natural adult lead voice in a relaxed middle range, unprocessed, clear diction, like a parent singing with a child“),
  Exclude Styles keeps `child vocals` and `auto-tune` out, and the voice's gender is chosen, never left to Suno: the draft's `voice` (the Tidy-Up Song: `female`, user decision,
  30 November 2026), set as Vocal Gender under More Options on suno.com, `vocal_gender` through the MCP – a woman's voice sings in the children's own
  range and is matched best, a man's sings an octave lower (`songDrafts.test.ts`). Once a voice is good, keep it for
  every song and language (a Style Persona, H-157).
  **On v6 a „children's song“ or „for toddlers“ in the style brings a child's voice** (Mutmach-Lied, 7 December 2026:
  most takes of „gentle warm children's song … adult lead voice“ sounded like a young girl, in every language). Call it a
  „family song“ and name the singer: „one warm natural mature female alto voice, a mother singing softly to her child,
  relaxed low-middle range“ gave grown-up voices in German, English, Spanish and Arabic; Russian and Hindi stayed
  girlish even then, and also as Covers of the good German take, until the style said „one deep warm female contralto
  voice, a woman in her forties singing softly and intimately to her little one, low register“ (Exclude Styles
  `child vocals, young girl voice, choir, auto-tune`). Ask `audio-listen` of every take whether the voice is a grown
  woman's or a child's before checking its alignment, and in a language that comes out girlish twice, change the
  voice's words rather than making a third take the same way. A Cover of a chosen take with another language's lyrics
  kept its grown-up voice only in Chinese (Cover is one of Suno's beta-ish features: say so).
  A very slow, hushed song pulls further towards a girl's voice (the lullaby P-09, 8 December 2026: with the „mature
  alto“ words German, Spanish and Arabic sang like a girl in both takes, while Russian and Hindi with the contralto
  words gave the clearest grown-up voices of all): for a lullaby or any whispered, slow song use the contralto words in
  every language from the first take. `audio-listen` answers the voice's age differently from one question to the
  next (the same take „adult“, then 8 of 10 childlike): ask each take three ways – grown woman or child, its age, a
  forced choice between woman, teenager and child under 12 – and go by what most answers say.
- **Exclude Styles holds 2–4 bare elements** (`choir`, `electric guitar` – never `no choir`): it only shifts the odds,
  and a long list dilutes it. Pick what Suno really adds unasked or what would break the game (singing in an
  instrumental, choirs, tempo changes in a timed song). **Never write „no …“ in the Style of Music**: v6 ignores it,
  and a „no drums“ there may even ask for drums; what must stay out goes into Exclude Styles, everything else by not
  naming it. (Both from the measured guide above; `songDrafts.test.ts` checks the drafts.)
- **Only a song downloaded on a paid plan may be used** in the app or a video: Suno's terms (from 3 September 2026)
  allow commercial use only of output „downloaded by you“ within the plan's monthly downloads, never of a free-plan
  song. Remind the user once. Beta features (Cover, Sounds, Add Vocals, Speech) are not excluded by the terms but not
  named either: say so when suggesting one, as with ElevenLabs' Beta services.
- **Fix a line, don't remake the song**: one wrong word or minute is sung again with „Replace Section“ (or a plain
  „change the lyric from … to …“ in v6), an end too long is cut with „Crop“ – each cheaper than a new take and no new
  download of a rejected one.
- **Suno's Voices is the user's own voice only** (a read-aloud check, 18+): never offer it for Tapsi's ElevenLabs
  voice. One singer for all songs comes from a private „Style Persona“ of the first good song (H-157).

## 1. Texts for Suno

Ask what the music is for (steps with fixed times, or just a loop) and adapt
tempo, number of parts and instruments. Template for a timed game (Zähne putzen):

**Create → Custom** (Advanced), Instrumental **off**; under More Options Variety **Off**, Max Mode **on** for over
2 minutes.

Lyrics:

```text
[Instrumental]
[Tempo: 112 BPM, steady]

[Part 1 – 8 bars – bouncy ukulele, scrubbing back and forth rhythm]

[Glockenspiel sparkle]

[Part 2 – 8 bars – glockenspiel melody, same beat, a little higher]

[Glockenspiel sparkle]

[Part 3 – 8 bars – rolling marimba, round circling melody]

… one part per step …

[Part 7 – 8 bars – all instruments together, joyful build]

[Final happy chord]
[End]
```

Style of Music:

```text
cheerful children's instrumental, 112 BPM, C major, steady bouncy beat, seven clearly different 8-bar sections, ukulele, glockenspiel, marimba, whistling flute, toy piano, light hand claps, bright and happy, starts right on the beat, ends on a clear final chord, about 2 minutes
```

Exclude Styles (if the field is there):

```text
vocals, humming, choir, tempo changes
```

Title: a short name for the game's song.

For a plain loop (no timing): Instrumental **on**, no lyrics, style ending in
`same energy all the way through, seamless loop, starts right on the beat`, Exclude Styles `intro, fade out`. Keep
songs of one game in the same key and instruments, so they fit together.

Tell the user what to listen for: no singing or humming, the changes clearly
audible, about the asked length. Then: download as WAV and tell you the path.

### Through Suno's MCP (H-159, only when the user asks: it spends credits)

Suno's own server stands in the repo's `.mcp.json` (project scope, so only this repository has it – never add it with
`--scope user`, the user's work projects must not get it; user decision, 30 November 2026) and is approved in
`.claude/settings.json` (`enabledMcpjsonServers`). The user signed in on 30 November 2026 (`claude mcp list` shows
„suno … ✔ Connected“; never ask for the login – when a call says it isn't signed in, the user runs `/mcp` in `claude`
in a terminal). This Mac reaches it (Zscaler lets api.suno.com through), so no cloud session is needed. A session
started before the sign-in doesn't see its tools: a new one does, and a read-only question meanwhile goes through
`claude -p "…" --allowedTools mcp__suno__account-usage`. Find the tools by searching for `suno audio-create` (the
server may have another name). Their own descriptions are the authority – Suno changes them, so send only what the
live tool lists. First `account-usage` once (30 November 2026: Pro, yearly, models v6, v6-wild and v6-mini,
`controls.advanced` granted, 2,500 credits and 20 downloads a month). Then:

- `audio-create` makes two takes for 10 credits: `lyrics`, `style`, `negative_style` (the Exclude Styles),
  `title`, `model` (say which), `instrumental` for a plain loop, and `controls.variety: 0` always – left out, the
  model's default (Normal) rewrites the style. `max_mode` only when the user asked for it (see above). Leave
  `duration` out for a sung song, whose words set its length: by default (`duration_strict`) it cuts a song that
  runs over, which then ends abruptly without its final chord; where a length matters, send `duration_strict: false`
  so it is only a target. `audio-wait` waits for the takes.
  A song that must last a set time does need `duration` in Max Mode, and a target above it (3 December 2026, the
  Tidy-Up Song in six more languages): without one the takes ran 175–265 s at 136 BPM instead of 128, and with
  `duration: 315` they ran 284–315 s but Suno shortened or skipped most 8-bar breaks, so „Geschafft!“ came at
  254–271 s instead of about 300 – only 2 of 12 passed. Ask for the length you need plus the outro and some 10 %
  (the song's end, not its file, is what must land), and measure every take before downloading one. At 345 s, 6 of
  10 takes passed. A longer `duration` lengthens the file, not the singing: Russian at 345 still raced through its
  blocks or sang block 4 twice in all of its takes, so a language that fails twice needs another way (its words, or
  the song made block by block with Extend), not a third round of the same request. The free stream
  (`cdn1.suno.ai/<id>.mp3`) is closed to the MCP's songs; only a download lets you hear a take.
- `audio-extensions-create` (`id`, `continue_at` in seconds, the next `lyrics`) for the 10-minute song, then
  `audio-full-song` (free) joins it to what came before. It also makes a song a language won't sing in one go
  (Russian Tidy-Up Song, 3 December 2026; Hindi ten minutes, 4 December 2026, whose four takes of three blocks at once
  all mixed up minutes and verses – so in Hindi and Russian extend block by block from the start): keep the first take's good blocks and extend one block at a time – one
  block's lyrics and its „[Instrumental Break – 8 bars]“, `duration` about 72–78 s (at 60 only the first chorus was
  sung), the same style and Max Mode; the count and the outro in an extension of their own, without the ending in the
  style of the block before (asked for together, both takes skipped the verse and went straight to the count).
  `continue_at` lies in the clip you extend (an extension's clip holds only what it added) and decides what the next
  one may sing: continued 13 s after the last sung word, Suno filled the break with a third chorus the alignment
  could not see, since it only places the clip's own words – so continue about a second after the last word and ask
  for the break in the lyrics. Check each extension's alignment before the next one, and the joined file with Whisper
  before building it in. An extension tends to sing on what its source sang after `continue_at`, with nearly the same
  word times (Russian ten minutes, 4 December 2026: cut before a doubled block, four takes sang it again, also at
  `audio_influence` 0.25): to drop what follows, first extend with `instrumental: true` from inside the break and
  continue from that clip, where nothing sung follows. The same insert helps where an extension skips the chorus its
  lyrics open with and starts on the verse, as if the chorus had just been sung (the Chinese, Arabic and Russian ten
  minutes, 4 December 2026: every take of the block after a long first take, in all three, also with the break tag left
  out): extend about 20 s with `instrumental: true`, continue from it at a bar line 4–6 s in, and the chorus comes.
  Ask for one or two blocks per extension, never three: at three, Suno kept merging or dropping one of two choruses in
  a row, and Whisper's base model can't follow sung Arabic or Hindi (Suno's alignment and `audio-listen` judge
  those). With no break before its chorus, a block's extension of 75 s
  was sung at half speed; about 70 s worked.
- A line sung wrong: `audio-create` with the take in `reference_audio_ids` and a `description` like „In Tidy-Up Time,
  change „…“ to „…“.“ – no `duration`, `instrumental` or `vocal_gender` beside it, or Suno makes the whole song again.
- **Check a take for free before anyone listens**: `audio-analysis` (beats, BPM, key, sections) and
  `audio-lyrics-alignment` (the time of every sung word) tell whether the tempo held and every line was sung; drop a
  take that fails. The alignment only times the words it is given, so it never sees a word sung wrong: the Russian ten
  minutes sang «семь» for «шесть» in one chorus and the alignment placed «шесть» there all the same (4 December 2026).
  So ask `audio-listen` for the words that change from block to block (the minute, the verse's first line) on every
  extension and on the joined song. One wrong line in a finished song is sung again by Replace Section (`audio-create`
  with the song in `reference_audio_ids` and the change in `description`, v6, no Max Mode, which the API refuses
  there): it kept the rest and its times within half a second, but an edited take has no alignment, so its times come
  from the clips it was joined from. Whether they can replace our own measuring (`bun run song`, Whisper) is H-161 – until compared,
  measure the downloaded file as below.
- **The user listens in the browser** (suno.com, the library – free); `audio-download` spends one of the month's
  download credits for a song's first download. It answers `requires_credit` first; Claude then downloads the take it
  chose itself with `confirm: true`, without asking (user decision, 7 December 2026, for the songs about feelings:
  „wähle wieder selbst aus, welche Versionen wir verwenden und runterladen“) – one download per song and language, only
  the take chosen, never a second to compare. Only that downloaded file may be used (terms, see above). The songs about
  feelings (`src/content/feelingSongDrafts.ts`, area P; every song after the Mutmach-Lied in a file of its own in
  `src/content/feelingSongs/`, a song's own intro and ending tags in `intro` and `ending`) are made German first, then English, then the others
  (`FEELING_SONG_ORDER`).
- Measure, convert and build it in as below, as with a song the user downloaded.

## 2. Measure

```bash
bun run song "/Users/…/Downloads/Song.wav" --bpm 112 --bars 8
```

It prints the tempo, the first beat, the part starts, stretches where the bass is
quiet (breaks, a gentle part, the pause before the final chord) and the path of a
spectrogram picture. **Look at the picture with Read**: part changes show as
vertical edges and gaps; check that they sit on the printed part starts (the grid's
phase is only known within one beat – a song with an intro starts its first part
some beats later). Decide which time is the loop start, where the repeating parts
end, and where a finale starts.

If the tempo is off the asked one, or the parts drift off the printed grid, even it out:

```bash
bun run song:stretch "/Users/…/Downloads/Song.wav" song-112.wav --bpm 112 --bars 8 --start 0.3
```

`--start` is where the first part's first beat is (from the measuring and the picture;
the script can't tell it reliably). It finds each part's real start, stretches every
part to exactly 8 bars (pitch stays) and prints where the parts now begin. `--lead 0.2`
also puts the first beat at exactly 0.2 s, and an `.mp3` out is converted for the game
right away (as in 3.). Measure the result with `bun run song` again.

## 3. Convert and put it in

```bash
ffmpeg -i Song.wav -af "loudnorm=I=-16:TP=-1.5:LRA=11" -ar 44100 -c:a libmp3lame -b:a 128k -map_metadata -1 src/games/<game>/musik/musik-<name>.mp3
```

- Name it `musik-<name>.mp3`: the service worker leaves songs out of its offline copy
  and keeps one only once a page has fetched it, so nothing is downloaded while
  music is off on the home page. 128 kbit/s stereo ≈ 1 MB per minute; keep songs at
  about 2–2.5 minutes.
- **An instrumental loop in the background goes mono at 64 kbit/s** (`-ac 1 -b:a 64k` instead of `-b:a 128k`): it
  plays quietly under the taps, where stereo isn't heard, and it halves both the download and the decoded song in the
  phone's memory (the background song went from 2.5 to 1.3 MB, user feedback, November 2026). Stay with MP3 – every
  browser decodes it, Opus would save only a little more and not every Safari decodes it. Cutting a Suno song into
  repeated pieces doesn't work: its bars are rendered anew each time, no two are the same waveform. Songs that are sung
  or that a game runs along (Zähneputzen-Lied) keep 128 kbit/s stereo.
- `musik/README.md` in the game folder: file, source (Suno, date), terms. Before the
  commit `bun run media push` takes the MP3 to Cloudflare R2 and lists it in `musik/media.txt` (root `CLAUDE.md`,
  Architecture); neither MP3 nor WAV goes into git. Without the R2 settings here, tell the user which are missing.
- **The Timer's Tidy-Up Song „Aufräumzeit“** (H-119): one file per version and language,
  `src/games/timer/musik/musik-aufraeumzeit-<5|10>-<language>.mp3` (128 kbit/s stereo, it is sung), and beside each a
  `.json` of the same name measured from it, which the picture follows (`MeasuredSong` in `src/games/timer/tidySongFiles.ts`):
  `{ "blocks": [{ "chorus": s, "verse": s, "break": s }, …], "countdown": s, "done": s, "lufs": n }` – one block a
  minute (5 or 10), each with where its chorus, its verse and its instrumental break begin, then where the count from
  five begins and where „Geschafft!“ is sung, all in seconds of the file, and the file's integrated loudness.
  `tidyRoom.test.ts` checks the format. Once the English pair is there and the room is painted, the cards are published.

## 4. Play it in the game

Shared helpers in `@/lib/sfx`: `loadSound(url)` decodes a file, `playLoop(buffer,
{ offset, volume, loopStart, loopEnd, once, fadeIn })` plays it on repeat (or once)
and returns `{ fade, stop }`. Build a small hook like `useBrushingMusic` in
`src/games/teeth/music.ts`:

- find the file with `import songFiles from "./musik/*.mp3?glob"`, so the game still
  builds without it and falls back to its synthesized tune;
- the measured times in one constant (`SONG`) with a comment on the tempo;
- play at the game's own time (offset = first beat + game time), restart when the
  game's clock changes (pause, jumps), stop when paused;
- duck while the voice speaks: poll `speechSynthesis.speaking` every ~150 ms and
  `fade` to a low volume; `VOLUME = songGain(<measured LUFS>)` and ducked `VOLUME * DUCK` (`src/lib/loudness.ts`):
  measure the converted MP3 with `ffmpeg -i <file> -af ebur128 -f null -` (the „I:“ line), so the song plays as loud
  as the voice – never a volume picked by ear (a background song at 0.25 played 12 dB under the voice and was too
  quiet on a phone at full volume, user feedback, November 2026; `loudness.test.ts` checks); only the shared
  background song is lowered further, by `BACKGROUND_GAIN` (about −6 dB, user request, 25 November 2026), never a
  game's own song;
- `useNoBackgroundMusic()` in the game's Play component, so the shared background
  song (`src/lib/backgroundMusic.ts`) stops while the game's own one plays;
- background music plays only while `music` in the common settings is on (switch
  "🎵 Musik" on the home page – off means no song is even downloaded); no extra toggle in
  the game. A sung song that carries the game (Zähne putzen) plays regardless. Nothing
  plays before the child or parent starts the game.

## 5. Check

Sound is muted in Claude's preview, so check what plays instead of listening: before
starting the game, run in the page

```js
window.__log = [];
const S = AudioBufferSourceNode.prototype, start = S.start;
S.start = function (when, offset) {
  if (this.buffer?.duration > 30) window.__log.push({ offset, loop: this.loop, loopStart: this.loopStart, loopEnd: this.loopEnd });
  return start.apply(this, arguments);
};
```

then jump through the game (keys, progress bar) and read `window.__log`: each part
should start at its measured time, pause should stop it, the finale play once.
Ask the user to listen on a real device for the loudness next to the voice.
