import { useEffect, useMemo, useState } from "react";
import { VideoRecorder } from "@/components/VideoRecorder";
import { chapterList, chapterText, srt } from "../captions";
import { isRender, LivePlay, RenderPlay, usePicturesDecoded } from "../frames";
import "../intro/intro.css";
import "../outro/outro.css";
import { youtubeText } from "../youtubeTexts";
import { sungLines } from "./lyrics";
import { loadSong, PLOPS, scheduleTidySongSound } from "./sound";
import { TIDY_SONG_VIDEO_PICTURES, TidySongScene, TidySongThumbnail } from "./TidySongScene";
import { chapters, ROOM_START, VIDEO_SECONDS } from "./timeline";
import "./aufraeumlied.css";

const scene = (t: number) => <TidySongScene t={t} />;

/** The video's chapters, as YouTube takes them. */
const CHAPTERS = chapterList(chapters(), VIDEO_SECONDS);

/** The files `bun run video aufraeumlied` writes beside the video, by their ending: subtitles and the text for YouTube Studio. */
export function tidySongFiles(): Record<string, string> {
  const text = youtubeText("aufraeumlied", "de");
  return {
    srt: srt(sungLines(ROOM_START), VIDEO_SECONDS),
    "youtube.txt": `${text.title}\n\n${text.description}\n\nKapitel:\n${chapterText(CHAPTERS)}\n`,
  };
}

/** The decoded song, once it is fetched (null if it can't be). */
function useSong() {
  const [song, setSong] = useState<AudioBuffer | null | undefined>(undefined);
  useEffect(() => {
    loadSong().then(setSong, () => setSong(null));
  }, []);
  return song;
}

/**
 * The first whole YouTube video (Y-36, user request, 30 November 2026): the intro, the Timer's Tidy-Up Song room tidied
 * along the German five-minute song – the very picture of a run, without the Timer's bar and digits (YouTube shows the time) –, and the pin board, with
 * German subtitles of the song, chapters and the text for YouTube Studio. Reached from /management/ only;
 * `bun run video aufraeumlied` makes the file frame by frame, and `--vorschaubild` the thumbnail.
 */
export function TidySongVideo() {
  const song = useSong();
  const decoded = usePicturesDecoded(TIDY_SONG_VIDEO_PICTURES);
  const schedule = useMemo(() => (song ? scheduleTidySongSound(song) : null), [song]);
  if (isRender()) {
    // `bun run video aufraeumlied --vorschaubild`: the thumbnail as the only frame.
    if (new URLSearchParams(location.search).has("vorschaubild"))
      return <RenderPlay seconds={0} scene={() => <TidySongThumbnail />} schedule={() => undefined} pictures={TIDY_SONG_VIDEO_PICTURES} />;
    // The tool waits for the handle, so it comes only with the song decoded.
    if (!schedule) return null;
    return <RenderPlay seconds={VIDEO_SECONDS} scene={scene} schedule={schedule} pictures={TIDY_SONG_VIDEO_PICTURES} files={tidySongFiles} />;
  }
  const minutes = Math.floor(VIDEO_SECONDS / 60);
  const seconds = Math.round(VIDEO_SECONDS % 60);
  return (
    <VideoRecorder
      title="Aufräumlied – 5 Minuten (Deutsch)"
      about={
        <>
          Das erste ganze Video: das Intro – das große Buch mit „Aufräumlied – 5 Minuten“ auf dem Umschlag, dessen erste Seite schon das Zimmer ist –, dann das
          Zimmer des Aufräumlieds aus dem Timer – genau das Bild eines Laufs mit der Leiste unten und den Ziffern in der Ecke –, aufgeräumt Platz für Platz zum
          deutschen Lied „Aufräumzeit“ in fünf Minuten, und zum Schluss die Pinnwand. Gestochen scharf macht es <code>bun run video aufraeumlied</code> im
          Projekt, Bild für Bild, mit Untertiteln (.srt), dem Text für YouTube samt Kapiteln und dem Vorschaubild daneben in <code>video-out/</code>.
        </>
      }
      facts={[
        ["Länge", `${minutes}:${String(seconds).padStart(2, "0")} Minuten`],
        [
          "Ton",
          `Intro-Klang, das Lied „Aufräumzeit“ (Suno, so laut wie im Timer), ${PLOPS.length}× ein leises Plopp, wenn Spielzeug landet, der Klang der Pinnwand`,
        ],
        ["Kapitel", `${CHAPTERS.length}`],
      ]}
      ready={decoded && schedule !== null}
      loading={song === null ? "Lied fehlt" : "Bilder und Lied …"}
      fileName={(extension) => `aufraeumlied-5-de.${extension}`}
      stageStyle={{ background: "#fffaf0" }}
      youtube="aufraeumlied"
      play={(onFinished) => schedule && <LivePlay seconds={VIDEO_SECONDS} scene={scene} schedule={schedule} onFinished={onFinished} />}
    />
  );
}
