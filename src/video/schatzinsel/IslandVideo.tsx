import { useEffect, useMemo, useState } from "react";
import { VideoRecorder } from "@/components/VideoRecorder";
import { loadEveryText } from "@/content/texts";
import { storyIn } from "@/games/adventure/stories/story";
import { TREASURE_ISLAND } from "@/games/adventure/stories/treasureIsland";
import { storyTimes } from "@/games/adventure/three/player";
import { OWN_NAMES, useAppLanguage } from "@/lib/language";
import { chapterList, chapterText, srt } from "../captions";
import { isRender, LivePlay, RenderPlay, usePicturesDecoded } from "../frames";
import "../intro/intro.css";
import "../outro/outro.css";
import { youtubeSheet } from "../youtubeTexts";
import { IslandFilm } from "./film";
import { hearStory } from "./hearing";
import { ISLAND_VIDEO_PICTURES, IslandScene, IslandThumbnail } from "./IslandScene";
import { islandMusic, loadIslandVoice, scheduleIslandSound } from "./sound";
import { chapters, chaptersHeading, type IslandVideo as Video, islandVideo, speakingAt, VIDEO_LANGUAGES, VIDEO_NAME, type VideoLanguage } from "./timeline";
import "./schatzinsel.css";

/** The video's chapters, as YouTube takes them. */
const chapterMarks = (video: Video) => chapterList(chapters(video), video.videoSeconds);

/**
 * The files `bun run video schatzinsel --sprache <language>` writes beside the video, by their ending: subtitles of
 * everything Tapsi says, and the text for YouTube Studio with its chapters, both in the video's language.
 */
export function islandFiles(video: Video): Record<string, string> {
  return {
    srt: srt(video.said, video.videoSeconds),
    "youtube.txt": youtubeSheet(VIDEO_NAME, video.language, { heading: chaptersHeading(video.language), marks: chapterText(chapterMarks(video)) }),
  };
}

/** The video's language: the address's `sprache` when the tool renders it, else the shelf's (🌐), else English. */
function useVideoLanguage(): VideoLanguage {
  const app = useAppLanguage().id;
  const asked = isRender() ? new URLSearchParams(location.search).get("sprache") : null;
  return VIDEO_LANGUAGES.find((id) => id === asked) ?? VIDEO_LANGUAGES.find((id) => id === app) ?? "en";
}

/** The video ready to be shown: its times, its picture and its sound. */
interface Made {
  video: Video;
  film: IslandFilm;
  schedule: ReturnType<typeof scheduleIslandSound>;
}

/** Makes the video in `language`: its texts first (the page loads only the app language's by itself), then its voice, then the picture. */
async function make(language: VideoLanguage): Promise<Made> {
  await loadEveryText(language);
  // The whole story as it stands in the catalog is its long version.
  const story = storyIn(TREASURE_ISLAND, language);
  const hearing = hearStory(story);
  const voice = await loadIslandVoice(language, hearing);
  const said = voice.map((line) => ({ at: line.from / 1000, seconds: (line.to - line.from) / 1000, text: line.text }));
  const video = islandVideo(language, storyTimes(story), said);
  const music = await islandMusic(video, story);
  return { video, film: new IslandFilm(story, (t) => speakingAt(video, t)), schedule: scheduleIslandSound(video, music, hearing, voice) };
}

/** The video in `language` once it is made; null where that failed (texts or recordings missing, no 3D). */
function useMade(language: VideoLanguage) {
  const [made, setMade] = useState<Made | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    let mine: Made | undefined;
    setMade(undefined);
    make(language).then(
      (ready) => {
        mine = ready;
        if (live) setMade(ready);
        else ready.film.dispose();
      },
      (error) => {
        console.error(error);
        if (live) setMade(null);
      },
    );
    return () => {
      live = false;
      mine?.film.dispose();
    };
  }, [language]);
  return made;
}

/**
 * The video of „Die Schatzinsel“ in its long version (Y-43; user request, 16 December 2026): the intro, the whole
 * movement story as the game plays it – Tapsi shows each movement, the child figure does it along –, and the pin board,
 * with subtitles, chapters and the text for YouTube Studio, all in one language: the shelf's while it plays here,
 * `--sprache` for the tool. Reached from /management/ only; `bun run video schatzinsel --sprache <language>` makes the
 * file frame by frame, and `--vorschaubild` the thumbnail.
 */
export function IslandVideo() {
  const language = useVideoLanguage();
  const made = useMade(language);
  const decoded = usePicturesDecoded(ISLAND_VIDEO_PICTURES);
  const marks = useMemo(() => (made ? chapterMarks(made.video).length : 0), [made]);
  if (isRender()) {
    // The tool waits for the handle, so it comes only once everything is there.
    if (!made) return null;
    const { video, film, schedule } = made;
    if (new URLSearchParams(location.search).has("vorschaubild"))
      return <RenderPlay seconds={0} scene={() => <IslandThumbnail video={video} film={film} />} schedule={() => undefined} pictures={ISLAND_VIDEO_PICTURES} />;
    return (
      <RenderPlay
        seconds={video.videoSeconds}
        scene={(t) => <IslandScene t={t} video={video} film={film} />}
        schedule={schedule}
        pictures={ISLAND_VIDEO_PICTURES}
        files={() => islandFiles(video)}
      />
    );
  }
  const video = made?.video;
  const length = video ? `${Math.floor(video.videoSeconds / 60)}:${String(Math.floor(video.videoSeconds % 60)).padStart(2, "0")} Minuten` : "…";
  return (
    <VideoRecorder
      title={`Die Schatzinsel – Bewegungsgeschichte (${OWN_NAMES[language]})`}
      about={
        <>
          Die lange Version der Schatzinsel aus den Bewegungsabenteuern als Video zum Mitmachen (Y-43): das Intro – das große Buch, dessen erste Seite schon das
          erste Bild der Geschichte ist –, dann alle 24 Stationen, wie das Spiel sie spielt, mit der Kinderfigur daneben und ohne Leiste und Knöpfe, zum Schluss
          die Pinnwand – alles in der Sprache des Regals (🌐). Gestochen scharf macht es <code>bun run video schatzinsel --sprache {language}</code> im Projekt,
          Bild für Bild, mit Untertiteln (.srt), dem Text für YouTube samt Kapiteln und mit <code>--vorschaubild</code> dem Vorschaubild daneben in{" "}
          <code>video-out/</code>.
        </>
      }
      facts={[
        ["Länge", length],
        ["Ton", "Intro-Klang, Tapsis Stimme, die Geräusche und die Musik des Spiels, der Klang der Pinnwand"],
        ["Stationen", video ? `${video.starts.length}` : "…"],
        ["Kapitel", video ? `${marks}` : "…"],
      ]}
      ready={decoded && Boolean(made)}
      loading={made === null ? "Texte, Aufnahmen oder 3D fehlen" : "Geschichte und Stimme …"}
      fileName={(extension) => `${VIDEO_NAME}-${language}.${extension}`}
      stageStyle={{ background: "#fffaf0" }}
      youtube={VIDEO_NAME}
      play={(onFinished) =>
        made && (
          <LivePlay
            seconds={made.video.videoSeconds}
            scene={(t) => <IslandScene t={t} video={made.video} film={made.film} />}
            schedule={made.schedule}
            onFinished={onFinished}
          />
        )
      }
    />
  );
}
