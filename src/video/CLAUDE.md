# Videos for YouTube (`src/video/`)

What the YouTube videos are made of (ideas area Y on `/management/`, user request, November 2026). Nothing here is part
of the site children see: each video has a page only for grown-ups under `/management/` (in `NO_INDEX_PATHS`, linked from
the management page's contents by `TOOL_GROUPS`), never a link from the shelf or a book, until the user decides otherwise.
- Recording a page's own tab in Chrome is `VideoRecorder` (`src/components/VideoRecorder.tsx`), shared by every video
  page (the games' videos, the intro and the outro): a new video page gives it its play, never a recorder of its own.
- Chapters and subtitles (Y-26, `captions.ts`): while the play runs the recorder notes each recorded line as it starts
  (`onLineSaid` in `src/lib/voice.ts`, so every video gets its subtitles by itself) and each `chapter(title)` its play
  calls, counted from the recording's first frame. At the end the card shows the chapter marks to copy into the
  description (`chapterList`: the first at 0:00, one shorter than 10 s joined to the one before, since YouTube shows
  chapters only when there are three of at least 10 s) and saves the lines as an .srt. A new video calls `chapter` where
  its parts begin, with names a parent would look for, never one per few seconds.
  **The subtitles hold everything said and sung in the video, in its language** (user feedback, 4 December 2026: the
  Zähne putzen videos had subtitles only for the song, none for Tapsi's lines of the story, the sink and the lion
  before it): a video rendered frame by frame writes its voice's lines into the .srt too, from where its sound lays
  them (`teethSongFiles(video, sound.lines)`), never the song's lines alone. And a video page lays out what is said
  only once its language's texts are loaded (`useSound(video, ready)`): texts from a language's chunk (Zähne putzen's
  „Good morning!“) fall back to German before it, find no recording and are left out – six of seven videos lost their
  greeting that way and were rendered again (4 December 2026). Check a new video's first line with `--shots 0` and its
  .srt in a language other than German before the long render.
- `intro/`: the videos' intro (Y-01), at `/management/video-intro/` (user request, 1 December 2026): **one big book
  alone** on a warm wall (`bookIntro.ts`, `BookIntroScene`), 16 : 9 like the video, its cover cream linen with the
  **same words and pictures as the outro's sheet, without the sheet** – „Alltagshelfer & Lernspiele“, the address with
  Papa Fox and his child on the o, the paw tracks walking in, the „Kostenlos“ stamp (`SiteWords.tsx`, the same beats as
  `PINBOARD_BEATS`) – and under them on a paper label **what this video shows** („Aufräumlied – 5 Minuten“,
  `INTRO_VIDEOS` in `videos.ts`, in every app language; a new video adds its line). The cover stands over four seconds,
  then swings open and the camera goes into the first page until it is exactly the picture, and the intro ends there:
  **the video starts at once, never a screen about the site after the book opens** (`timeline.test.ts`). The first
  page holds the whole video's first frame where the video passes it (`page`), else the picture it begins on, else paper. About 5.9 s,
  its sound the outro sheet's (bells, paws, chord, stamp) and the page-turn (`introSound.ts`). One intro per video and
  language: `bun run video intro --video aufraeumlied-5 --sprache de`. The shelf with the book coming out
  (`IntroScene.tsx`, `timeline.ts`) was the intro until then; only the outro „Regal“ still plays it backwards.
  The cover comes in looks to choose from (`CoverFront.tsx`, `covers.css`, `COVER_STYLES`; „Umschlag“ on the page,
  `--variante <id>` for the tool; user request, 2 December 2026: the cream cover with everything in one pale colour
  looked plain): „schlicht“ (the first cover, kept to compare), „familien“ (petrol linen, the
  picnic picture `buch-cover.webp` pasted on as a photo), „spielzeug“ (coral, the Timer room's toys lying round a
  label), „zimmer“ (the song's own room with toys on its rug, so the book opens into that room tidied) and „himmel“
  (sky, the fox and bear families `buch-fuechse`/`buch-baeren` on a hill, the address on a white band, „himmel-wolke“
  on a cloud or „himmel-schrift“ in the title's white letters). **„himmel-wolke“ is every intro's cover**
  (`DEFAULT_COVER`, user decision, 2 December 2026), the Aufräumlied video's too; the others stay to compare.
  **Until the cover opens everything stands in its place from the very first frame** (user feedback, 2 December 2026):
  no fade in from paper – the video's first frame, the one YouTube shows before it plays, is the book, never white –,
  no camera coming closer (the book seemed to grow oddly) and no drifting clouds (`SKY_CLOUDS` stand still); only the
  paw tracks and the „Kostenlos“ stamp move (`timeline.test.ts`). The
  coloured covers show the address without „www.“ (`SiteAddress short`), „.com“ then in the name's own ink (two inks
  in the short address looked odd), on paper always wider than the address and its tracks – a band narrower than the
  address left its letters standing out over its ends (user feedback, 2 December 2026) – and the stamp under „.com“,
  never over Papa Fox on its o; the video's name big with its length on a yellow badge (split at „ – “, so every
  language keeps that dash).
- `outro/`: the videos' outro (Y-04, Y-05), at `/management/video-outro/`: the intro backwards (it starts on the page
  the intro ends on, the name fades, the book closes and goes back into its gap – `introSecond` maps its time onto the
  intro's, so both stay one motion), the four picture books lighting up one after another with a menu picture of one of
  their games, then a card with the `Logo`, „littlestepstogrow.com“, five signs (free, no ads, offline, languages, play-time
  limit) and a QR code to the home page in the video's language (`codeAddress`; `uqr` draws it). 12 s.
  YouTube shows no end screen links on videos made for children, so all of it is in the picture.
  `bun run video outro --sprache en` makes it for one language.
  **The outro is the same in every video** (user decision, November 2026): its code leads to the home page, never to
  the video's game, so one outro per language is rendered once and put after each video; the link to the game stands
  in the video's description (`VIDEO_PAGES`, `youtubeTexts.ts`). Nothing in it may depend on the video it follows.
  It comes in three variants (choice „Variante“ on the page, `--variante bilder` or `--variante regal` for the tool):
  „Pinnwand“, the default, „Bilder aus den Spielen“ and the shelf one above.
  „Pinnwand“ (`pinboard.ts`, `PinboardScene`, `schedulePinboardSound`, 10 s; user request, 27 November 2026: the
  pictures one after another went by too fast and gave no overview) is one single picture: a cork board filling the
  screen with the games' photos (`PINBOARD` in `content.ts`, places in `PIN_SLOTS`) in white frames, each with a word
  for what it shows on its frame (the game's name, or a short `word` where that wouldn't say it), each held by a
  pushpin or a strip of washi tape (`TAPED`: a board pinned by hand mixes both), on cork lit a little brighter in its
  middle, and in the middle a sheet torn from a spiral pad (its holes along the top, faintly squared, taped across its
  top corners) with one line of what the site holds, „Alltagshelfer & Lernspiele“ (`boardLine`, the shelf's two groups,
  between two short orange strokes), and under it the address „LittleStepsToGrow.com“ in the app's rounded letters
  – **in one calm ink, never a red letter in it** (user feedback, 1 December 2026: the red capitals looked like a
  spelling mistake): the capitals alone tell the words apart, **set as on the intro's cover** – without „www.“, „.com“
  in the name's own dark ink, never paler (`SiteAddress short`; user feedback, 2 December 2026) –, on a pale round
  band of highlighter like a crayon stroke (`SiteAddress`, `siteWords.css`; `pinboard.test.ts`) –, Papa Fox and his child sitting on the o of „.com“ as on the title's o (`FOX_O` from `Logo`) – **all
  of it there from the first frame** (user requests, 27 and 28 November 2026: pinned one after another it took too long,
  and the sheet came too late; the site's name over the address was taken out, the sheet made no taller than its
  words need, and the line put over the address). The address is marked from the first frame too
  (user request, 29 November 2026: never drawn on). **The address is what one reads**: big, dark and in the sheet's
  middle, the line over it small and quiet, and a small red rubber stamp „Kostenlos“ (`FREE`) in the sheet's bottom
  right corner (same request). **Only two things move** (same day: fewer animations, then the paws asked back): right
  at the start a short stretch of paw tracks walks in under the address quickly, one print after another – few and big,
  the grown-up's long steps above the child's short ones, each foot set apart and turned a little, **only under
  „Little“ and fading out there, never the whole width** (`PAW_PRINTS`, `TRACK_REACH`, `pawStrength`, `pawShown`;
  84 tiny prints in one thin band were hardly seen, and tracks along the whole address made the sheet too full, also
  walking in) – with a soft patter and a warm chord as the last is there,
  then the stamp comes down with a thud (`stampPose`), and the board stands still for over six seconds
  (`pinboard.test.ts` keeps `PINBOARD_BEATS` to those two). No card, no signs, no code.
  Its words are in the board's own style, never a bold serif on a plain card (user feedback, 27 November 2026), and
  every word stays inside its sheet or frame in every language – look at a frame (`--shots 6`) in a long language (es)
  after changing them, and at the foxes on the o magnified: they sit on the letter, never float above it – and that
  nothing on the sheet touches another (the stamp once lay on the tracks, the line under the spiral holes), nor its
  corner tapes a photo beside it.
  Which photos hang there is the user's choice (picked on `/management/bilder/` and in the games, changed on 28
  November 2026), so a photo swapped keeps its place and the board stays one picture to take in at a glance, never a
  run of pictures again. A photo is a game's painted picture (whole, or the part `crop` names: Abstillen's first page
  cut to the child and Mama on the sofa), a menu's picture (Bewegungsabenteuer's treasure island card, the whole screen
  13.55 s in (7:11 to go in the long version), with the dark dancer of that moment cut out and set back a little smaller into its bottom
  right corner, `INSETS`), or one of the board's own in `outro/pinnwand/`, made by `bun run previews --pinnwand` (`PIN_PHOTOS`):
  Zähne putzen's mouth from the side, the Timer's red disc a quarter round, the campfire round the menu shows
  (the same seed, `SEEDS`, without their words), the Tagesplan's day in two parts with a tick and its arrow, named
  „Zeitplan & Belohnungstafel“ as the shelf's calendar (a plan stored before the page opens, `storage` and `PIN_PLAN`,
  only its rows pictured, `area`: its heading is a word), and Gefühle's first day at its second page with its two
  choices – their names stay, so it has a photo per language (`byLanguage`). Run it against the dev server (`--url`): only there
  can the treasure island jump to its moment.
  „Bilder aus den Spielen“ (`gallery.ts`, `GalleryScene`, `scheduleGallerySound`, about 17 s; user request, November
  2026: show the games' pictures big, not the books) opens on the two
  categories side by side, „Alltagshelfer“ and „Lernspiele“, each with a picture of its games and its name under it;
  then six helpers and six games (`GALLERY` in `content.ts`) come one after another out of the depth into the middle,
  big, the game's name on a slip under it and its category over it, each with a rising note, the one before flying on
  past the camera; then the same card (`EndCard`). Motion, pictures and sound are the same in every video; only the
  words and the code's address follow the video's language.
- Pictures shown big in a video are at least 1100 px wide (`gallery.test.ts`): a menu's 480 × 320 preview shown
  1140 wide was blurred. The games' painted pictures (1200 wide) serve as they are; a game drawn in code gets a cut of
  1200 × 800 by `bun run previews --video` (`VIDEO_GAMES` in `tools/previews.ts`, into `outro/bilder/`), with what it
  lays over its picture (minutes, names, a question, buttons) hidden there – a new one adds its line.
- In a run of pictures flying past, the one passing fades within a few frames (slowly, it lay over the next as a pale
  double picture), a heading changes by crossfading in place (moving, it crossed the growing picture), and the card
  comes only once the last picture is gone (over it, it looked muddy) – `gallery.test.ts` checks the last two.
- `aufraeumlied/`: the first whole video (Y-09, Y-36, user request, 30 November 2026), at
  `/management/video-aufraeumlied/`, **one per app language** (user request, 3 December 2026: every language has its
  own five-minute song): the intro's book with „Aufräumlied – 5 Minuten“ (its `INTRO_VIDEOS` title in the video's
  language) on its cover, whose first page is the room's very first frame (`BookIntroScene page`), so the song starts as
  the book lies open and nothing pops in at the cut, no paper between them (user request, 1 December 2026) – then the
  Timer's Tidy-Up Song room tidied along that language's five-minute song (`musik-aufraeumzeit-5-<language>.mp3`, never
  another language's: `tidyVideo` throws where it is missing; the room from `TidySongScene` filling the picture – **never
  the Timer's bar or its digits in a video**: YouTube's player shows the time already, user request, 2 December 2026;
  `timeline.test.ts`), the pin board in the same language – the book's paper fading over into it (`paperAt`). A new
  whole video passes its own first frame as the intro's `page` the same way. Everything that depends on the song is a
  function of the language's `TidyVideo` (`timeline.ts`: its song, timeline, file length in `SONG_SECONDS`, chapters'
  words in `CHAPTER_WORDS`). `bun run video aufraeumlied --sprache <language>` (German without it; the page plays the
  shelf's language) writes the MP4, the subtitles in the song's language (`.srt`, from `sung/sung-<language>.json`: each
  sung line's start and end from Suno's lyrics alignment of the clip named in the song's README – Russian's from the
  joined clip – a syllable the aligner gave no length taken from the last one sung, and no line running into the next)
  and `.youtube.txt` (title in the video's language, description and chapters: one per place the song tidies, named
  with the minutes it sings, the count and the pin board – all of it in the video's language: the rendered page waits for that language's texts with its song, since a page loads only the app language's by itself and the Chinese, Hindi and Arabic descriptions came out in English, 3 December 2026; a rendered page that writes texts of another language loads them first, `timeline.test.ts`, and the tests, which load every language, can't see it otherwise); `--vorschaubild` writes the thumbnail (1280 × 720 jpg): the
  room as the song tidies it, the intro's title split at „ – “ set over its wall by code (in Arabic right to left), its
  letters shrunk where a language's words would leave the picture (measured in the page, `useThumbnailFit`), the `Logo`
  small in a corner (Y-16's fixed layout without a paid picture). Its sound (`sound.ts`) is the intro's, the song at the
  Timer's own loudness (`songGain`), a soft plop as a toy lands spaced as the Timer spaces them, and the pin board's –
  nothing over the song, which sings everything. `timeline.test.ts` checks every language's chapters, lines, seams and
  plops. A new take of a song brings new times: align its clip again, write its lines into its `sung-<language>.json`
  and its length (ffprobe) into `SONG_SECONDS` – the test fails while „Geschafft!“ and the measured end disagree.
- **The ten-minute Tidy-Up Song** (user request, 4 December 2026), at `/management/video-aufraeumlied-10/`, one per app
  language, is the same video along that language's ten-minute song (`tidyVideo(language, 10)`, `TidyVideo.minutes`;
  file lengths in `SONG_SECONDS_10`): the intro's book with „Aufräumlied – 10 Minuten“ (`INTRO_VIDEOS`'
  `aufraeumlied-10`), whose first page is the crane's very first frame, then **Tidy Up's toy crane** (`TidyScene` of
  `src/games/timer/tidy.tsx`, `RoomPart minutes={10}`) lifting all twenty painted toys off the rug into the box, its
  run as long as the song to „Geschafft!“ (`tidyTimes(done, MAX_TOYS)`: a toy about every 30 s, the last landing as
  it is sung) – the run's keyframes are written for that length, so `RoomPart` holds them like the room's –, then the
  pin board. `bun run video aufraeumlied-10 --sprache <language>` writes `aufraeumlied-10-<language>.mp4`, its `.srt`
  (from `sung/sung-10-<language>.json`) and `.youtube.txt` (`YOUTUBE_VIDEOS["aufraeumlied-10"]`; chapters: the start,
  one per block named by the minutes left alone – „noch 10 Minuten“ … „noch 1 Minute“, `more` and `left` in
  `CHAPTER_WORDS`, since the crane fills one box and the five's places say nothing there –, the count, the pin board).
  Its sound is the Timer's crane's: the song at its loudness and the Timer's own `playClonk` laid on the time line
  (`soundsAt`) as each toy lands, by the same numbers as the picture, spaced like the Timer's pieces. Its thumbnail
  (`thumbnailMs`) is the crane lifting its sixth toy (`THUMBNAIL_TOY`) off the rug, the title's band hung below its beam
  (`.vt-thumb-10`): carried to the box, the claw hangs up by the beam, and the band over it hid all but its fingers.
  Its sound is 156 MB of base64: `tools/video.ts` fetches a video's sound from the page in pieces (`SOUND_PIECE`), since
  an answer that big never arrived over the DevTools socket and the render waited in vain. A change to `tidy.tsx`
  shows in it: render a few frames (`--shots`) after one. `timeline.test.ts` checks both lengths in every language.
- `zaehne/`: the Brush Your Teeth Song videos (Y-06, Y-32, Y-37; user request, 4 December 2026), at
  `/management/video-zaehne/`, **one per app language**, each along that language's sung song (`teethVideo` throws where
  it is missing): the intro's book with „Zahnputzlied“'s `INTRO_VIDEOS` title, whose first page is the routine's very
  first frame, then Zähne putzen's whole routine as the game plays it – the sugar monsters' story, the sink, roaring
  like a lion, the seven sung steps, the cheer, spitting and tidying – with nothing to tap, no controls, week chart or
  trophy (`TeethPlay video`), then the pin board. `bun run video zaehne --sprache <language>` writes the MP4, the
  subtitles (`.srt`: Tapsi's lines before the brushing where the sound lays them, then the song's from
  `sung/sung-<language>.json`, each line's start and end from Whisper, `scripts/song-lines.mjs`; `--shots 0` writes
  them and the YouTube text anew in a minute, without rendering the video again), `.youtube.txt` with chapters (`chapters` in `timeline.ts`: the story, the sink, the lion,
  each step by the teeth it brushes, the end, the pin board, all in `CHAPTER_WORDS`) and with `--vorschaubild` the
  thumbnail (`TeethSongThumbnail`); `--tageszeit abends` and `--kind maedchen` make the other ways (morning and the boy
  by default). The game itself runs on the video's clock: `TeethPlay video={{ daytime, at }}` reads the routine's ms
  from `at`, quantized to the game's own ticks (`videoElapsed`: 80 ms before and after the brushing, 200 ms while
  brushing), and `videoRoutine` gives every part's start for the language, so frame and sound come from the same
  numbers. `RoutinePart` holds every CSS animation still and sets it to where it stands (`holdAnimations`): a part's
  pictures count from their part's start (`data-part-start`), anything else from the frame it first showed.
  Its sound (`sound.ts`) is the game's own: the voice's lines placed as `say` places them (`placeLines.ts`: a queued line
  after the one before, any other cutting it off and dropping what waits), the background song on the way to the sink,
  low under the voice and the lion (`lowSpans`), the game's sounds from the very functions the game calls, laid on the
  time line (`soundsAt` in `src/lib/sfx/core.ts`, `videoHearing`), and the brushing song at its in-game loudness
  (`SONG_VOLUME`) from the first verse. A new take of a song brings its file length (`SONG_SECONDS`), its first verse
  (`SONG_START`) and its lines again; `timeline.test.ts` checks every language's order, chapters, lines and seams.
  Rules learned making it (4 December 2026):
  - A video fetches its songs by their own address (`?glob`), never through `downloadMusic()`: that is one buffer for
    the whole visit, and the first decode detaches it – decoded a second time, the sound never loaded and the tool
    waited in vain for the page (`timeline.test.ts`).
  - A game shown on a scaled page (the intro's book page holds the routine's first frame scaled down) measures in its
    own size: Zähne putzen's `useRoom` divides by the scale round it, or the story drew its eyes beside the face there.
  - The game slides the old picture out for two beats after a change of scene (`SCENE_MS`), so a `--shots` jump right
    into a new scene still shows the old one – only the jump does that, a continuous render is right. To look at a
    part, take a pair of shots (`--shots 40,41.5`) and judge the second.
- `toepfchen/`: Aufs Töpfchen's whole story (Y-39, user request, 9 December 2026), **one per app language**, rendered
  at `/management/video-toepfchen/?render` (the page without it stays the live recorder, `PottyVideo`): the intro's
  book with „Töpfchenlied“'s `INTRO_VIDEOS` title, whose first page is the story's first frame, then the story from
  eating to the party as the game plays it with **both needs said and both in the potty** (`BOTH`; the user: „wir
  können einfach davon ausgehen, dass Pipi und Kaka im Töpfchen ist“) – no strip, no buttons, no week's stars, no
  trophy –, sitting through `PASSES` passes of the waiting song in the video's language (`waitLoop`, `passesEndMs`:
  ending where the song would begin its verse again) with the thoughts for both in the game's order (seeded, `scenesFor`),
  the clock and the mouse, then the pin board. `bun run video toepfchen --sprache <language>` writes the MP4, the `.srt`
  (Tapsi's line at each step where the sound lays it, and the waiting song's lines from `sung/sung-<language>.json`,
  each pass of its loop singing the lines in it again, `sungLines`), `.youtube.txt` (`YOUTUBE_VIDEOS.toepfchen`;
  chapters from the game's `STEP_CHAPTERS` and the pin board) and with `--vorschaubild` the thumbnail (the party, the
  title's band over it, `ToepfchenThumbnail`). Each step lasts as `PottyPlay video` keeps it – its movement once, its
  picture's time, its line (measured from the recording, so the story is placed only once the voice is decoded,
  `pottyVideo(language, lineMs(sound))`) and `VIDEO_LOOK_MS`, the party `VIDEO_TAIL_MS`. The frame is drawn from the
  video's ms alone (`PottyFrame`): `StoryPicture elapsed` picks the frame from the clock (`frameAt`), and every CSS
  animation is held at its place (`holdAnimations`), counted from the closest `data-from` round it (`From`: the step's,
  the sitting's, the thought's start). Its sound (`sound.ts`) is the game's own: each step's line, the very sounds the
  game plays at that step (`stepSounds` of `PottyPlay`, laid by `soundsAt`), the waiting song at the game's loudness
  (`WAIT_SONG_VOLUME`) looping from Tapsi sitting down and fading at the waiting's end, nothing over it, and the pin
  board's; no background song. `timeline.test.ts` checks every language's order, lines, thoughts, seams, chapters and
  sung lines.
  The sung lines come from Whisper by `scripts/song-lines.mjs … --part-tag "Verse|Chorus|Bridge" --chunk <4 bars in s>
  --from <loopStart> --until <loopEnd>` (the song has no verse-start file: Whisper hears it in 4-bar pieces, four times
  with shifted borders, and a chorus sung again places the lines it missed from its other repeats). Chinese and Hindi
  were the least sure (December 2026): look at a few subtitles against the song there before uploading.
- `mutmachlied/`: the Mutmach-Lied „Komm in den Arm“ (P-10, user request, 8 December 2026), at
  `/management/video-mutmachlied/`, **one per language whose song file is there** (`SONG_LANGUAGES` of
  `src/games/encourage/song.ts` and its length in `SONG_SECONDS`; Chinese, Hindi and Arabic have their sung lines
  already and join by that data alone): the intro's book with its `INTRO_VIDEOS` title, whose first page is the
  video's first picture, then the poster's painted pictures (`PICTURES` of `poster.tsx`) changing slowly with what is
  sung – one picture per sung line's meaning (`LINE_SENTENCES`, the chorus's „glad“ line its own), turned
  `TURN_LEAD_S` before the line as the poster turns it, crossfaded over `FADE_SECONDS`, never held under `MIN_HOLD`
  (a shorter one is dropped, a repeat merged), zooming in by a few per cent while it stands (`MAX_ZOOM`) – the 4 : 3
  picture in the middle of the 16 : 9 frame with its own edges mirrored and blurred beside it, no words in it; then
  the pin board, the paper fading over. `bun run video mutmachlied --sprache <language>` writes the MP4, the `.srt`
  (from `sung/sung-<language>.json`, Suno's lyrics alignment of the clip, 32 lines each checked against the song's
  words in `FEELING_SONGS`), `.youtube.txt` (chapters: the chorus, the three verses by what they tell, the outro, the
  pin board) and with `--vorschaubild` the thumbnail (the hug, the title's band at the foot, the `Logo` top right).
  Its sound is the intro's, the song at the poster's own loudness (`SONG_VOLUME`) and the pin board's – nothing over
  the song. The poster is still `unfinished`, so its search texts wait in `SEO_TEXTS` (`seo.de.ts`): the YouTube text reads them with
  `seoWords(…, { unpublished: true })`, and its address leads to the page only once the poster is published. The
  pictures are 600 × 450, below the 1100 px a picture shown big should have (see below): bigger ones go into the
  picture queue before the upload.
  **Its Short, the channel's first** (P-10, 8 December 2026; `short.ts`, `EncourageShortScene`): the chorus alone,
  upright 1080 × 1920 (`SHORT_CANVAS`), at `/management/video-mutmachlied/?short`, made by `bun run video
  mutmachlied-short --sprache <language>` with its `.srt` (the chorus's four lines) and `.youtube.txt`
  (`YOUTUBE_VIDEOS["mutmachlied-short"]`, `short: true`: no chapters, no thumbnail – YouTube takes a frame of a Short as
  its cover, so the tool refuses `--vorschaubild` there). It starts `LEAD_IN` before the chorus's first word and ends
  `RING_OUT` after its last, never reaching the verse's first word (`BEFORE_VERSE`); the long video's chorus pictures
  (the hug, „so glad you're here“) turn in as there, and the hug fades back in over the last `FADE_OUT` while the song
  fades out, so the Short runs into its own start when YouTube loops it. The picture lies across the whole width a
  little above the middle (`PICTURE_TOP`), its world mirrored above and below it, the site's name on a paper slip in the
  band above and the address (`SiteAddress short`) under it, both still the whole time – clear of YouTube's buttons at
  the top and of the title it lays over the lowest fifth (`short.test.ts`). Rules for every Short:
  - The canvas is a video's own (`canvas` of `Fitted`, `LivePlay`, `RenderPlay`), fitted whole into its box and
    centred, and the tool sizes its window by the video's `upright` (`VIDEOS` in `tools/video.ts`) – never a wide
    canvas cut to upright.
  - Something placed at a box's middle by `left: 50%` gets only half the width to lay out in: a line that must stay one
    line there takes `width: max-content` (the site's name broke into two lines on the Short's slip at first).
  - A Short is made to loop: no intro's book and no pin board, its first and last frame the same picture, its sound
    fading in over a breath and out at the end.
- `vorlesen/`: the chapter books read aloud, each whole (Y-08, user request, 14 December 2026, first „Tapsi und die
  Schnullerfee“ at `/management/video-schnullerfee/`; Y-42, 21 December 2026, „Tapsi geht in die Kita“ at
  `/management/video-kita/`), **one per book and app language** (the books are recorded in all seven). One timeline,
  scene, sound and page for all of them (`ReadAloudVideo book`); a book is only its line in `books.ts` – its story, its
  translations, its pictures and voice folder by `?glob`, the page its thumbnail shows – plus its route, its line in
  `VIDEOS` of `tools/video.ts`, its `INTRO_VIDEOS` title and its `YOUTUBE_VIDEOS` entry; `timeline.test.ts` checks every
  book in every language (each page's recording and picture). What follows says it for the Schnullerfee: the intro's book with
  its `INTRO_VIDEOS` title, whose first page is the story's first picture, then all 40 pages of `PACIFIER_STORY` – each
  painted picture at the canvas's height with its sides mirrored and blurred, growing slowly towards a drift point that
  changes from page to page (`DRIFTS`, `ZOOM_PER_SECOND`, at most `MAX_ZOOM`), Tapsi reading its sentence from the
  book's own recordings (`recordingUrl` over `pacifierstory/stimme/`) after `LEAD`, the page staying `AFTER` it (at
  least `MIN_PAGE`, a breath more before a new chapter), then the next page turning over it from the right as the app's
  book turns forward (hinged at the right edge, `TURN` seconds, its shadow running ahead of its free edge, the book's
  `playPageTurn` under it) – then the pin board, the paper fading over. A page lasts as long as its recording, so the
  story is placed only once the voice is decoded (`storyVideo(book, language, pages, lineSeconds(voice))`). No song: the
  book reads without one. `bun run video schnullerfee --sprache <language>` (`kita` alike) writes the MP4, the `.srt` (every sentence read),
  `.youtube.txt` (`YOUTUBE_VIDEOS.schnullerfee`; the story's eleven chapters by their titles in the language, the pin
  board) and with `--vorschaubild` the thumbnail (the fairy flying in, the book's `thumbnailPage`, the title's band at the
  foot). The timeline only knows pages, chapters and recordings: another chapter book's video (Y-44) is a line in
  `books.ts`, never a second copy of the scene. `timeline.test.ts` checks every language's pages, recordings, turns,
  seams, chapters and subtitles.
- `schatzinsel/`: Bewegungsabenteuer's „Die Schatzinsel“ in its **long version** (Y-43, user request, 16 December 2026),
  at `/management/video-schatzinsel/`, **one per app language** (the story is recorded in all seven): the intro's book
  with its `INTRO_VIDEOS` title, whose first page is the story's very first picture, then the whole story as the game
  plays it – the 3D picture filling the canvas, the dark child figure's box bottom right, nothing to tap, no strip, no
  trophy – then the pin board, the paper fading over. `bun run video schatzinsel --sprache <language>` writes the MP4
  (about 7:40), the `.srt` (everything Tapsi says), `.youtube.txt` (`YOUTUBE_VIDEOS.schatzinsel`; fifteen chapters by
  movement, `STORY_CHAPTERS`, and the pin board) and with `--vorschaubild` the thumbnail (Tapsi waving, `THUMBNAIL_AT`,
  the second its card and the pin board show too).
  The picture is the game's own player (`IslandFilm` in `film.ts`), one per page, since a browser keeps only a few 3D
  canvases, and drawn with `keepPicture`, or the photographed canvas is empty. `StoryPlayer.show(t, speaking)` steps the
  world on from the frame before, and for a jump plays the five seconds before it unseen (splashes, glow, swinging ears),
  so `--shots` and a render started anew show nearly the frame of playing through (36–38 dB PSNR, the difference only in
  fine edges, 16 December 2026).
  The sound comes from the story itself: `hearStory` (`hearing.ts`) plays it once without a picture and notes every line
  and every sound the world asks for with its second; lines are placed as `say` places them (`placeLines.ts`), sounds laid
  by the game's own functions (`CUE_SOUNDS`, `soundsAt`), Kiki's chirps spaced by the story's clock. So a step changed in
  the game changes the video by itself; only a step added or taken out needs its chapter looked at (`timeline.test.ts`).
  The music the game makes on the fly is rendered ahead in pieces of half a minute (`renderMusic` in `music.ts`): all its notes on one
  long clock had every one of them asked for sound at every moment, and the sound was not done after two minutes. A
  video with thousands of short notes does the same. Another movement story's video (Die Wolkenreise, Fire Rescue) is
  that story and its voice folder in the same scene, never a second copy of it.
  A chapter's or video's word is checked for every country of its language: „coger“ (to pick) is vulgar in Latin America,
  „recoger“ is fine everywhere.
- A game's picture moved by CSS keyframes (the Timer's rooms) is held still per frame rather than redrawn: `RoomPart`
  pauses every animation in it and sets its `currentTime` to where it would stand in a real run, each animation's start
  told by its name (`startOf`: what starts at the last seconds' light, at the end, else at the run's start), and the
  last seconds' light gets a clock of its own pinned at its start – so a `--shots` jump to any second
  shows the same frame as playing through. A new video of such a game does the same, never a live run filmed.
- `RenderPlay files` hands the tool text files the page makes (subtitles, the YouTube text), written beside the MP4
  as `<name>.<ending>` – a new video that has them passes them there, never a download button of its own.
- `youtubeTexts.ts` (Y-18): title and description of each video for YouTube Studio, shown to copy under „📝 Text für
  YouTube“ on its page (`VideoRecorder youtube`): the title from the YouTube searches looked up (research „youtube-suchen“,
  at most `TITLE_LIMIT` letters, English, German for a German video), the description **what this one video shows**
  (`about`, a few sentences for parents in every app language), then the game's address and the site's promise – never
  the game's whole text for search engines (user feedback, 3 December 2026: the Tidy-Up Song's description told of
  every Timer picture, kart race and marble run; `youtubeTexts.test.ts`). A new video adds its line to `YOUTUBE_VIDEOS`,
  with `forKids`, `song` (a Suno song is to be marked as AI-made on YouTube; research „youtube-rechte“), its `about`,
  and `tags` before its text is handed over.
- **Everything YouTube Studio asks for stands in each language's `.youtube.txt`** (user request, 7 December 2026: the
  tags and fields were given only in the chat and in a summary file of their own, to be searched for; `youtubeSheet`):
  the title, the description with its chapters, the tags (`tags` in `YOUTUBE_VIDEOS`, every app language, at most
  `TAGS_LIMIT` letters), then every other field with what to choose – the video, thumbnail and subtitle files by name
  (`FILE_NAME`, filled in by `tools/video.ts` with its variants), playlist (`CHANNEL_PLAYLIST`), audience („made for kids“), age
  restriction, paid promotion, altered or synthetic content, automatic chapters, video language, subtitles' language,
  end screen and cards, category, licence (always the standard one, never Creative Commons, which lets anyone upload
  the whole video again with its song and voice), Shorts remixing (a song may be borrowed for a Short – never the
  potty's, `noAudioRemix`, since a sound under a parent's Short invites filming a child on the potty –, nothing else,
  and nothing of a video without a song; user question, 14 December 2026), embedding, comments and visibility
  (`youtubeTexts.test.ts`). A new field or
  answer goes there, never into a separate file beside the videos. A finished video is handed over in the chat by
  naming those files and what was checked, its title, description and tags also as code blocks to copy (the tags too: user
  request, 17 December 2026). Claude can't fill
  Studio in itself: it is blocked for its Chrome by the company's policy, and its upload takes no file over 10 MB.
  youtube.com as a whole is blocked in the built-in browser too (14 December 2026), so Claude can't look at an uploaded
  video either: check the files before the upload (subtitles against `sung/`, the description's link against
  `SEO_PATHS`) and hand the user a short list of what to look at on YouTube – never try another way round the block.
- **One playlist per language, every video of that language in it** (`CHANNEL_PLAYLIST` in `youtubeTexts.ts`; user
  decision, 14 December 2026): the German one is „Alltagshelfer - Geschichten und Lieder für Kleinkinder“, and every
  German video goes into it – the Tidy-Up Song, the Brush Your Teeth Song, the potty, the stories, the Shorts alike –, so
  later videos join the same list; the other languages have theirs, named alike, created on the channel with their
  first video. Never a playlist of one song or game again (the sheets said „Aufräumlied“, „Zahnputzlied“, „Aufs
  Töpfchen“ and „Gefühle & Mutmach-Lieder“, while the channel had the one German list). When checking the channel,
  look for each language's list holding all of that language's videos (`youtubeTexts.test.ts`).
- **Checking the uploaded videos from outside** (`yt-dlp --dump-json --skip-download`, 14 December 2026; only in a
  Claude cloud session, never from this Mac, where YouTube is blocked): its
  `language` is the language of YouTube's automatic captions, never the video language set in Studio – empty where
  YouTube made none (the Chinese video), so it proves nothing there; say „only in Studio“ instead of „not set“. A track
  under `subtitles` (not `automatic_captions`) can still be the speech recognition's text (the Hindi and Arabic tracks
  held „[संगीत]“, „[موسيقى]“ and whole verses in one line until our `.srt` was uploaded again, „Mit Zeitangaben“):
  compare its lines with `sung/sung-<language>.json` word for word and their starts with the intro's 5.9 s added.
  Without a JavaScript runtime (`deno`) yt-dlp leaves out subtitles and language; YouTube answers it with a bot check
  after a few dozen requests from a cloud session, and the rest is looked at in the player.
- `kanal/`: the channel's „Kanalanpassung“ (user request, 2 December 2026): profile picture, banner and watermark drawn in
  HTML from the app's own pictures and rendered by headless Chrome, and name, handle, description in every app language,
  links and keywords in `channelTexts.ts`, checked against YouTube's limits – its README says where each goes.
- `frames.tsx`, `sound.ts`, `canvas.ts`: what both share – the 1920 × 1080 canvas fitted to its stage, the live play
  (`LivePlay`), the render handle (`RenderPlay`, `window.__video`), and the notes and noises of their sounds.
  Space or a click on the picture pauses the live play and goes on (user request, 27 November 2026, to look at a moment
  while testing): its clock stands and the audio context is suspended with it, and a slip at the stage's foot says the
  second it stands at. Every video page has it through `LivePlay`; never a pause of a page's own.

Rules:
- **Every frame is a function of its second** (`timeline.ts`): positions, scales and what has appeared are computed
  from `t`, never left to CSS animations or timers. So the page plays it live from the clock, and `bun run video intro`
  steps through it frame by frame (`?render`, `window.__video.seek(t)`) and gets the same sharp video every time –
  1920 × 1080 at 60 fps, no dropped frame. A new video made by the tool follows the same pattern and is added to
  `VIDEOS` in `tools/video.ts`.
- The canvas is drawn at 1920 × 1080 in pixels and scaled to the stage (`.vi-fit`); the title lies over the book only
  once its page fills the whole picture (`timeline.test.ts`), so the name is never drawn scaled up and blurred.
- Sound is laid on a time line of its own (`scheduleIntroSound`): live it goes through the app's one audio context and
  `speaker()` (so `silent` keeps Claude's preview quiet); for the file it is rendered by an `OfflineAudioContext`, which
  plays nothing, and ffmpeg sets it to −16 LUFS. Noise has a fixed seed. Check it by its waveform or by measuring the
  file (`ffmpeg -af ebur128`), never by playing it on this Mac – and say so.
- `bun run video` builds the site first, and a local build keeps every MP3 in `out/` (they go to R2 only in the deploy),
  which passed the build's 800 MB limit on 14 December 2026 and stopped the tool before its first frame: render against
  a dev server started with `preview_start` instead (`--url http://localhost:<its port>`), which serves the same page.
- The Browser pane, when hidden, throttles frames and `seek` never resolves there: look at frames with
  `bun run video intro --shots 0.9,2.8,4.4` (PNGs in `video-out/`, which git ignores) instead.
- To watch a video in motion while working, render it with `--schnell` (960 × 540, 15 fps, JPEG frames, a fast
  encoder: the five-minute Tidy-Up Song in about six minutes instead of an hour and a half) and, where only a part
  changed, `--von 30 --bis 60`; both go to files of their own (`…-30-60s-schnell.mp4`), so they never take the real
  file's name (user request, 3 December 2026). The file for YouTube is always rendered without them.
- **All seven languages render side by side** (15 December 2026): one render leaves most of the Mac idle, seven at once
  take about as long as one (about 0.3 s a frame, over two hours for a story of six and a half minutes at 60 fps).
  Build once, then `--no-build` for each, and no other build in that worktree until the last is done. The lid closed
  puts the Mac to sleep whatever `caffeinate` says; a render then waits and goes on when it wakes. That took two fixes,
  since all seven died on it twice: a call's limit counts only the time awake (`afterAwake` in `tools/chrome.ts`,
  `awakeTimeout.test.ts`), and where Chrome still doesn't answer – the Mac half awakes with its lid closed, again and
  again, and Chrome draws nothing then – it is started anew at the very frame it stood at (`frameAt` in
  `tools/video.ts`). Test such a fix on what really happens, Chrome frozen while the tool runs on and Chrome killed,
  never only with both frozen together, which passed while the render still died. A render that ended early leaves an
  MP4 whole up to its last frame: render the rest with `--von <frames / 60>` and join both with ffmpeg's `concat`
  (`-c:v copy`), its sound laid on anew from the whole WAV. Seven renders empty a full battery in about two hours:
  ask for the power supply before they start, and where it runs low pause them (`kill -STOP`, `kill -CONT`), which costs
  nothing but the time.
- A picture shown in a video has no words in it (the outro shows counting, not the letters game's „Affe“): one picture
  serves the video in every language, and its words are the video's own, in its language.
- A QR code is checked by decoding the rendered frame, also scaled down to 480 × 270 as on a television across the room
  (CoreImage's `CIDetector` in a small Swift script does it on this Mac), never only by looking at it.
- Only the app's own pictures and drawings; a new Gemini picture for a video goes into the picture queue and fills a
  sheet like every other (`/bild-erzeugen`).
