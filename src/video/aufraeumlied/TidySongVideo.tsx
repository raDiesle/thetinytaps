import { useEffect, useMemo, useState } from "react";
import { VideoRecorder } from "@/components/VideoRecorder";
import { loadTexts } from "@/content/texts";
import type { SongVersion } from "@/games/timer/tidySong";
import { OWN_NAMES, useAppLanguage } from "@/lib/language";
import { chapterList, chapterText, srt } from "../captions";
import { isRender, LivePlay, RenderPlay, usePicturesDecoded } from "../frames";
import "../intro/intro.css";
import "../outro/outro.css";
import { youtubeText, type YouTubeVideoId } from "../youtubeTexts";
import { sungLines } from "./lyrics";
import { loadSong, plops, scheduleTidySongSound } from "./sound";
import { TIDY_SONG_VIDEO_PICTURES, TidySongScene, TidySongThumbnail } from "./TidySongScene";
import { chapters, chaptersHeading, ROOM_START, type TidyVideo, tidyVideo, VIDEO_LANGUAGES, type VideoLanguage, videoName } from "./timeline";
import "./aufraeumlied.css";

/** The video's chapters, as YouTube takes them. */
const chapterMarks = (video: TidyVideo) => chapterList(chapters(video), video.videoSeconds);

/** The video's line in `YOUTUBE_VIDEOS`: the five minutes' was the first, the ten minutes' is named by its length. */
export const youtubeId = (video: TidyVideo): YouTubeVideoId => (video.minutes === 10 ? "aufraeumlied-10" : "aufraeumlied");

/**
 * The files `bun run video aufraeumlied --sprache <language>` (or `aufraeumlied-10`) writes beside the video, by their
 * ending: subtitles in the song's language and the text for YouTube Studio with its chapters.
 */
export function tidySongFiles(video: TidyVideo): Record<string, string> {
  const text = youtubeText(youtubeId(video), video.language);
  return {
    srt: srt(sungLines(video.language, ROOM_START, video.minutes), video.videoSeconds),
    "youtube.txt": `${text.title}\n\n${text.description}\n\n${chaptersHeading(video.language)}:\n${chapterText(chapterMarks(video))}\n`,
  };
}

/** The video's language: the address's `sprache` when the tool renders it, else the shelf's (🌐), else German. */
function useVideoLanguage(): VideoLanguage {
  const app = useAppLanguage().id;
  const asked = isRender() ? new URLSearchParams(location.search).get("sprache") : null;
  return VIDEO_LANGUAGES.find((id) => id === asked) ?? VIDEO_LANGUAGES.find((id) => id === app) ?? "de";
}

/**
 * The decoded song of `video`, once it is fetched (null if it can't be) – and the texts of its language with it: the
 * page's words for YouTube come from that language's chunk, which the page doesn't load by itself when the app plays
 * another language (3 December 2026: the Chinese, Hindi and Arabic videos' descriptions came out in English).
 */
function useSong(video: TidyVideo) {
  const [song, setSong] = useState<AudioBuffer | null | undefined>(undefined);
  useEffect(() => {
    setSong(undefined);
    Promise.all([loadSong(video), loadTexts(video.language)]).then(
      ([decoded]) => setSong(decoded),
      () => setSong(null),
    );
  }, [video]);
  return song;
}

/** What the page says of each length's picture. */
const ABOUT: Record<SongVersion, { picture: string; tidied: string; sound: string }> = {
  5: {
    picture: "das Zimmer des Aufräumlieds aus dem Timer",
    tidied: "aufgeräumt Platz für Platz zum Lied in fünf Minuten",
    sound: "ein leises Plopp, wenn Spielzeug landet",
  },
  10: {
    picture: "das Zimmer mit dem Spielzeugkran aus dem Timer („Tidy Up“)",
    tidied: "der Kran hebt zum Lied in zehn Minuten alle zwanzig Spielsachen nacheinander in die Kiste",
    sound: "das Klong des Timers, wenn ein Spielzeug in der Kiste landet",
  },
};

/**
 * The Tidy-Up Song videos (Y-36; user requests, 30 November 2026 in German, 3 December 2026 in every app language, 4
 * December 2026 the ten minutes): the intro, the Timer's picture along the song – the five minutes' room tidied place
 * by place, or the ten minutes' toy crane, the very picture of a run without the Timer's bar and digits (YouTube shows
 * the time) –, and the pin board, with subtitles of the song, chapters and the text for YouTube Studio, all in one
 * language: the shelf's while it plays here, `--sprache` for the tool. Reached from /management/ only;
 * `bun run video aufraeumlied --sprache <language>` (`aufraeumlied-10` for the ten minutes) makes the file frame by
 * frame, and `--vorschaubild` the thumbnail.
 */
export function TidySongVideo({ minutes = 5 }: { minutes?: SongVersion }) {
  const video = tidyVideo(useVideoLanguage(), minutes);
  const song = useSong(video);
  const decoded = usePicturesDecoded(TIDY_SONG_VIDEO_PICTURES);
  const schedule = useMemo(() => (song ? scheduleTidySongSound(video, song) : null), [video, song]);
  const scene = (t: number) => <TidySongScene t={t} video={video} />;
  const marks = chapterMarks(video);
  if (isRender()) {
    // `bun run video aufraeumlied --vorschaubild`: the thumbnail as the only frame.
    if (new URLSearchParams(location.search).has("vorschaubild"))
      return <RenderPlay seconds={0} scene={() => <TidySongThumbnail video={video} />} schedule={() => undefined} pictures={TIDY_SONG_VIDEO_PICTURES} />;
    // The tool waits for the handle, so it comes only with the song decoded.
    if (!schedule) return null;
    return <RenderPlay seconds={video.videoSeconds} scene={scene} schedule={schedule} pictures={TIDY_SONG_VIDEO_PICTURES} files={() => tidySongFiles(video)} />;
  }
  const length = Math.floor(video.videoSeconds / 60);
  const seconds = Math.round(video.videoSeconds % 60);
  const about = ABOUT[minutes];
  const tool = minutes === 10 ? "aufraeumlied-10" : "aufraeumlied";
  return (
    <VideoRecorder
      title={`Aufräumlied – ${minutes} Minuten (${OWN_NAMES[video.language]})`}
      about={
        <>
          {minutes === 5 ? "Das erste ganze Video" : "Das lange Aufräumlied-Video"}: das Intro – das große Buch mit „Aufräumlied – {minutes} Minuten“ auf dem
          Umschlag, dessen erste Seite schon das Zimmer ist –, dann {about.picture} – genau das Bild eines Laufs, ohne Leiste und Ziffern –, {about.tidied}, und
          zum Schluss die Pinnwand – alles in der Sprache des Regals (🌐). Gestochen scharf macht es{" "}
          <code>
            bun run video {tool} --sprache {video.language}
          </code>{" "}
          im Projekt, Bild für Bild, mit Untertiteln (.srt), dem Text für YouTube samt Kapiteln und dem Vorschaubild daneben in <code>video-out/</code>.
        </>
      }
      facts={[
        ["Länge", `${length}:${String(seconds).padStart(2, "0")} Minuten`],
        ["Ton", `Intro-Klang, das Lied „Aufräumzeit“ (Suno, so laut wie im Timer), ${plops(video).length}× ${about.sound}, der Klang der Pinnwand`],
        ["Kapitel", `${marks.length}`],
      ]}
      ready={decoded && schedule !== null}
      loading={song === null ? "Lied fehlt" : "Bilder und Lied …"}
      fileName={(extension) => `${videoName(video)}-${video.language}.${extension}`}
      stageStyle={{ background: "#fffaf0" }}
      youtube={youtubeId(video)}
      play={(onFinished) => schedule && <LivePlay seconds={video.videoSeconds} scene={scene} schedule={schedule} onFinished={onFinished} />}
    />
  );
}
