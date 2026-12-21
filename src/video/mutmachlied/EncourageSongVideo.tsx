import { useEffect, useMemo, useState } from "react";
import { VideoRecorder } from "@/components/VideoRecorder";
import { loadEveryText } from "@/content/texts";
import { PICTURES } from "@/games/encourage/poster";
import { OWN_NAMES, useAppLanguage } from "@/lib/language";
import { SHORT_CANVAS } from "../canvas";
import { chapterList, chapterText, srt } from "../captions";
import { isRender, LivePlay, RenderPlay, usePicturesDecoded } from "../frames";
import "../intro/intro.css";
import "../outro/outro.css";
import { youtubeSheet } from "../youtubeTexts";
import { ENCOURAGE_SONG_VIDEO_PICTURES, EncourageSongScene, EncourageSongThumbnail } from "./EncourageSongScene";
import { EncourageShortScene } from "./EncourageShortScene";
import { sungLines } from "./lyrics";
import { type EncourageShort, encourageShort, SHORT_NAME, shortLines } from "./short";
import { loadSong, scheduleEncourageShortSound, scheduleEncourageSongSound } from "./sound";
import { chapters, chaptersHeading, type EncourageVideo, encourageVideo, SONG_START, type SongLanguage, VIDEO_LANGUAGES, VIDEO_NAME } from "./timeline";
import "./mutmachlied.css";

/** The video's chapters, as YouTube takes them. */
const chapterMarks = (video: EncourageVideo) => chapterList(chapters(video), video.videoSeconds);

/**
 * The files `bun run video mutmachlied --sprache <language>` writes beside the video, by their ending: subtitles of
 * everything sung, in the song's language, and the text for YouTube Studio with its chapters.
 */
export function encourageSongFiles(video: EncourageVideo): Record<string, string> {
  return {
    srt: srt(sungLines(video.language, SONG_START), video.videoSeconds),
    "youtube.txt": youtubeSheet(VIDEO_NAME, video.language, { heading: chaptersHeading(video.language), marks: chapterText(chapterMarks(video)) }),
  };
}

/**
 * The files `bun run video mutmachlied-short --sprache <language>` writes beside the Short: subtitles of the chorus and
 * the text for YouTube Studio (no chapters: a Short has none).
 */
export function encourageShortFiles(short: EncourageShort): Record<string, string> {
  return {
    srt: srt(shortLines(short), short.seconds),
    "youtube.txt": youtubeSheet(SHORT_NAME, short.language),
  };
}

/** Whether the page shows the Short (`?short`, which the tool's `mutmachlied-short` opens) rather than the long video. */
const wantsShort = () => typeof location !== "undefined" && new URLSearchParams(location.search).has("short");

/** The video's language: the address's `sprache` when the tool renders it, else the shelf's (🌐), else English. */
function useVideoLanguage(): SongLanguage {
  const app = useAppLanguage().id;
  const asked = isRender() ? new URLSearchParams(location.search).get("sprache") : null;
  return VIDEO_LANGUAGES.find((id) => id === asked) ?? VIDEO_LANGUAGES.find((id) => id === app) ?? "en";
}

/**
 * The decoded song of `video`, once it is fetched (null if it can't be) – and the texts of its language with it: the
 * page's words for YouTube come from that language's chunk, which the page doesn't load by itself when the app plays
 * another language.
 */
function useSong(video: Pick<EncourageVideo, "language">) {
  const [song, setSong] = useState<AudioBuffer | null | undefined>(undefined);
  useEffect(() => {
    setSong(undefined);
    Promise.all([loadSong(video), loadEveryText(video.language)]).then(
      ([decoded]) => setSong(decoded),
      () => setSong(null),
    );
  }, [video]);
  return song;
}

/**
 * The Mutmach-Lied video (P-10; user request, 8 December 2026): the intro, the poster „Mutmach-Sätze“'s painted
 * pictures along the song „Komm in den Arm“ – slowly, each line's picture fading in over the one before –, and the pin
 * board, with subtitles of the song, chapters and the text for YouTube Studio, all in one language: the shelf's while it
 * plays here, `--sprache` for the tool. Reached from /management/ only; `bun run video mutmachlied --sprache <language>`
 * makes the file frame by frame, and `--vorschaubild` the thumbnail.
 */
export function EncourageSongVideo() {
  const language = useVideoLanguage();
  return wantsShort() ? <EncourageShortVideo short={encourageShort(language)} /> : <EncourageLongVideo video={encourageVideo(language)} />;
}

/** The long video: intro, the whole song, pin board. */
function EncourageLongVideo({ video }: { video: EncourageVideo }) {
  const song = useSong(video);
  const decoded = usePicturesDecoded(ENCOURAGE_SONG_VIDEO_PICTURES);
  const schedule = useMemo(() => (song ? scheduleEncourageSongSound(video, song) : null), [video, song]);
  const scene = (t: number) => <EncourageSongScene t={t} video={video} />;
  const marks = chapterMarks(video);
  if (isRender()) {
    // `bun run video mutmachlied --vorschaubild`: the thumbnail as the only frame.
    if (new URLSearchParams(location.search).has("vorschaubild"))
      return (
        <RenderPlay seconds={0} scene={() => <EncourageSongThumbnail video={video} />} schedule={() => undefined} pictures={ENCOURAGE_SONG_VIDEO_PICTURES} />
      );
    // The tool waits for the handle, so it comes only with the song decoded.
    if (!schedule) return null;
    return (
      <RenderPlay
        seconds={video.videoSeconds}
        scene={scene}
        schedule={schedule}
        pictures={ENCOURAGE_SONG_VIDEO_PICTURES}
        files={() => encourageSongFiles(video)}
      />
    );
  }
  const length = Math.floor(video.videoSeconds / 60);
  const seconds = Math.round(video.videoSeconds % 60);
  return (
    <VideoRecorder
      title={`Mutmach-Lied – Komm in den Arm (${OWN_NAMES[video.language]})`}
      about={
        <>
          Das Mitsing-Video zum Mutmach-Lied (P-10): das Intro – das große Buch mit dem Namen des Lieds auf dem Umschlag, dessen erste Seite schon das erste
          Bild ist –, dann die gemalten Bilder des Posters „Mutmach-Sätze“ zum Lied, langsam ineinander überblendet, je Strophe ihr Bild (der Turm, der Zeh im
          kalten Wasser, die Tränen), im Refrain die Umarmung und „schön, dass du da bist“, und zum Schluss die Pinnwand – alles in der Sprache des Regals (🌐),
          soweit das Lied in ihr da ist. Gestochen scharf macht es <code>bun run video mutmachlied --sprache {video.language}</code> im Projekt, Bild für Bild,
          mit Untertiteln (.srt), dem Text für YouTube samt Kapiteln und dem Vorschaubild daneben in <code>video-out/</code>. Den Refrain allein hochkant als
          YouTube Short zeigt <a href="?short">diese Seite als Short</a>.
        </>
      }
      facts={[
        ["Länge", `${length}:${String(seconds).padStart(2, "0")} Minuten`],
        ["Ton", "Intro-Klang, das Mutmach-Lied (Suno, so laut wie auf der Seite „Mutmach-Sätze“), der Klang der Pinnwand"],
        ["Bilder", `${video.shows.length} Bildwechsel`],
        ["Kapitel", `${marks.length}`],
      ]}
      ready={decoded && schedule !== null}
      loading={song === null ? "Lied fehlt" : "Bilder und Lied …"}
      fileName={(extension) => `${VIDEO_NAME}-${video.language}.${extension}`}
      stageStyle={{ background: "#fffaf0" }}
      youtube={VIDEO_NAME}
      play={(onFinished) => schedule && <LivePlay seconds={video.videoSeconds} scene={scene} schedule={schedule} onFinished={onFinished} />}
    />
  );
}

/** The Short's pictures: only the poster's (no intro's book, no pin board). */
const SHORT_PICTURES = [...PICTURES.values()];

/**
 * The Short (P-10, the channel's first; 8 December 2026): the chorus alone, upright 1080 × 1920, the poster's hug and
 * glad pictures with the site's name above and its address below, made to loop – at `?short`, and frame by frame by
 * `bun run video mutmachlied-short --sprache <language>`. Played here, the upright canvas stands in the middle of the
 * recorder's wide stage, only to look at: the file for YouTube is always the tool's.
 */
function EncourageShortVideo({ short }: { short: EncourageShort }) {
  const song = useSong(short);
  const decoded = usePicturesDecoded(SHORT_PICTURES);
  const schedule = useMemo(() => (song ? scheduleEncourageShortSound(short, song) : null), [short, song]);
  const scene = (t: number) => <EncourageShortScene t={t} short={short} />;
  if (isRender()) {
    if (!schedule) return null;
    return (
      <RenderPlay
        seconds={short.seconds}
        scene={scene}
        schedule={schedule}
        canvas={SHORT_CANVAS}
        pictures={SHORT_PICTURES}
        files={() => encourageShortFiles(short)}
      />
    );
  }
  return (
    <VideoRecorder
      title={`Mutmach-Lied als Short – der Refrain hochkant (${OWN_NAMES[short.language]})`}
      about={
        <>
          Das erste YouTube Short (P-10): nur der Refrain „Ich hab dich lieb, so wie du bist“, hochkant in 1080 × 1920, mit der Umarmung und „schön, dass du da
          bist“ aus dem Poster – oben klein der Name, unter dem Bild die Adresse, beide die ganze Zeit. Es beginnt einen Atemzug vor dem ersten Wort und endet
          nach dem letzten des Refrains, das Lied blendet aus, während das erste Bild wiederkommt: so läuft es als Schleife ohne Bruch. Hier steht es nur zum
          Anschauen in der Mitte der breiten Bühne; die Datei für YouTube macht <code>bun run video mutmachlied-short --sprache {short.language}</code> mit
          Untertiteln und dem Text für YouTube Studio daneben in <code>video-out/</code>. Zurück zum <a href="?">langen Video</a>.
        </>
      }
      facts={[
        ["Länge", `${short.seconds.toFixed(1)} Sekunden`],
        ["Ton", "nur der Refrain des Mutmach-Lieds (Suno), so laut wie auf der Seite „Mutmach-Sätze“"],
        ["Bilder", `${short.shows.length} Bildwechsel, am Ende wieder das erste`],
      ]}
      ready={decoded && schedule !== null}
      loading={song === null ? "Lied fehlt" : "Bilder und Lied …"}
      fileName={(extension) => `${SHORT_NAME}-${short.language}.${extension}`}
      stageStyle={{ background: "#2e2236" }}
      youtube={SHORT_NAME}
      play={(onFinished) => schedule && <LivePlay seconds={short.seconds} scene={scene} schedule={schedule} canvas={SHORT_CANVAS} onFinished={onFinished} />}
    />
  );
}
