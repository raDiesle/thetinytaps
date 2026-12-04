import { useEffect, useMemo, useState } from "react";
import { VideoChoice, VideoRecorder } from "@/components/VideoRecorder";
import { loadTexts } from "@/content/texts";
import { useCommonSettings, useFigure } from "@/lib/common";
import type { Daytime } from "@/lib/days";
import { OWN_NAMES, setAppLanguage, useAppLanguage } from "@/lib/language";
import { chapterList, chapterText, srt } from "../captions";
import { isRender, LivePlay, RenderPlay, usePicturesDecoded } from "../frames";
import "../intro/intro.css";
import "../outro/outro.css";
import { youtubeText } from "../youtubeTexts";
import { sungLines } from "./lyrics";
import { loadTeethVideoSound, type PlacedLine, scheduleTeethVideoSound, type TeethVideoSound } from "./sound";
import { TEETH_SONG_VIDEO_PICTURES, TeethSongScene, TeethSongThumbnail } from "./TeethSongScene";
import { chapters, chaptersHeading, routineToVideo, type TeethVideo, teethVideo, VIDEO_LANGUAGES, type VideoChild, type VideoLanguage } from "./timeline";
import "./zaehne.css";

/** The video's chapters, as YouTube takes them. */
const chapterMarks = (video: TeethVideo) => chapterList(chapters(video), video.videoSeconds);

/**
 * The files `bun run video zaehne --sprache <language>` writes beside the video, by their ending: subtitles in its
 * language of everything said and sung – Tapsi's lines before the brushing (`voice`, as the sound lays them) and the
 * song's lines – and the text for YouTube Studio with its chapters.
 */
export function teethSongFiles(video: TeethVideo, voice: readonly PlacedLine[]): Record<string, string> {
  const text = youtubeText("zaehne", video.language);
  // The voice's lines too, not only the song's (user feedback, 4 December 2026: the story, the sink and the lion had none).
  const said = voice.map((line) => ({ at: routineToVideo(line.from), seconds: (line.to - line.from) / 1000, text: line.text }));
  return {
    srt: srt([...said, ...sungLines(video.language, routineToVideo(video.routine.introMs) - video.songStart)], video.videoSeconds),
    "youtube.txt": `${text.title}\n\n${text.description}\n\n${chaptersHeading(video.language)}:\n${chapterText(chapterMarks(video))}\n`,
  };
}

/** What the tool asks for in the address (`--sprache`, `--tageszeit`, `--kind`), read once: the game writes its step into it. */
const asked = isRender() ? new URLSearchParams(location.search) : new URLSearchParams();

/** The video's language: the address's `sprache` when the tool renders it, else the shelf's (🌐), else German. */
function useVideoLanguage(): VideoLanguage {
  const app = useAppLanguage().id;
  const wanted = asked.get("sprache");
  return VIDEO_LANGUAGES.find((id) => id === wanted) ?? VIDEO_LANGUAGES.find((id) => id === app) ?? "de";
}

/**
 * The video's language, time of day and child set where the game reads them: the app language (🌐) and the figure
 * („Junge / Mädchen“), as the tool asks – true once both are so, and the language's texts are loaded (the page's words
 * for YouTube come from that language's chunk).
 */
function useSetUp(video: TeethVideo) {
  const app = useAppLanguage().id;
  const [common, update] = useCommonSettings();
  const [texts, setTexts] = useState(false);
  useEffect(() => {
    if (app !== video.language) setAppLanguage(video.language);
    if (common.figure !== video.child) update({ figure: video.child });
  });
  useEffect(() => {
    setTexts(false);
    loadTexts(video.language).then(
      () => setTexts(true),
      () => setTexts(true),
    );
  }, [video.language]);
  return texts && app === video.language && common.figure === video.child;
}

/**
 * Everything the sound needs, once it is fetched and decoded (null if it can't be) – only once the video's language is
 * set up (`ready`): the morning's and evening's lines come from the language's chunk, and laid out before it had come,
 * the greeting fell back to German, found no recording and left „Good morning!“ out of every video but the German one
 * (4 December 2026).
 */
function useSound(video: TeethVideo, ready: boolean) {
  const [sound, setSound] = useState<TeethVideoSound | null | undefined>(undefined);
  useEffect(() => {
    setSound(undefined);
    if (!ready) return;
    let current = true;
    loadTeethVideoSound(video).then(
      (loaded) => current && setSound(loaded),
      (error: unknown) => {
        // The tool waits for the handle in vain then: its console says why.
        console.error("The teeth video's sound could not be loaded:", error);
        if (current) setSound(null);
      },
    );
    return () => {
      current = false;
    };
  }, [video, ready]);
  return sound;
}

/**
 * The Brush Your Teeth Song videos (Y-06; user request, 4 December 2026, in every app language): the intro, Zähne
 * putzen's whole routine as the game plays it – the sugar monsters' story, the sink, roaring like a lion, the seven
 * sung steps, spitting and tidying up, nothing to tap, no week chart, no trophy – along the song, and the pin board, with
 * subtitles of the song, chapters by the teeth each step brushes and the text for YouTube Studio, all in one language.
 * Reached from /management/ only; `bun run video zaehne --sprache <language>` makes the file frame by frame
 * (`--tageszeit abends`, `--kind maedchen` for the other ways), and `--vorschaubild` the thumbnail.
 */
export function TeethSongVideo() {
  const language = useVideoLanguage();
  const figure = useFigure();
  const [chosen, setDaytime] = useState<Daytime>("morning");
  const daytime: Daytime = isRender() ? (asked.get("tageszeit") === "abends" ? "evening" : "morning") : chosen;
  const child: VideoChild = isRender() ? (asked.get("kind") === "maedchen" ? "girl" : "boy") : figure;
  const video = teethVideo(language, daytime, child);
  const ready = useSetUp(video);
  const sound = useSound(video, ready);
  const decoded = usePicturesDecoded(TEETH_SONG_VIDEO_PICTURES);
  const schedule = useMemo(() => (sound ? scheduleTeethVideoSound(video, sound) : null), [video, sound]);
  const scene = (t: number) => <TeethSongScene t={t} video={video} />;
  const marks = chapterMarks(video);
  if (isRender()) {
    if (!ready) return null;
    // `bun run video zaehne --vorschaubild`: the thumbnail as the only frame.
    if (asked.has("vorschaubild"))
      return <RenderPlay seconds={0} scene={() => <TeethSongThumbnail video={video} />} schedule={() => undefined} pictures={TEETH_SONG_VIDEO_PICTURES} />;
    // The tool waits for the handle, so it comes only with the sound decoded.
    if (!schedule || !sound) return null;
    return (
      <RenderPlay
        seconds={video.videoSeconds}
        scene={scene}
        schedule={schedule}
        pictures={TEETH_SONG_VIDEO_PICTURES}
        files={() => teethSongFiles(video, sound.lines)}
      />
    );
  }
  const minutes = Math.floor(video.videoSeconds / 60);
  const seconds = Math.round(video.videoSeconds % 60);
  return (
    <VideoRecorder
      title={`Zahnputzlied – Zähne putzen (${OWN_NAMES[video.language]})`}
      about={
        <>
          Das Intro – das große Buch mit dem Namen des Lieds, dessen erste Seite schon die Geschichte ist –, dann das ganze Zähneputzen, wie das Spiel es
          spielt: die Zuckermonster, das Waschbecken, brüllen wie ein Löwe, die sieben gesungenen Strophen, Ausspucken und Aufräumen – nichts zu tippen, kein
          Wochenbild, kein Pokal –, und zum Schluss die Pinnwand, alles in der Sprache des Regals (🌐), mit dem Kind der Sticker. Gestochen scharf macht es{" "}
          <code>bun run video zaehne --sprache {video.language}</code> im Projekt, Bild für Bild, mit Untertiteln (.srt), dem Text für YouTube samt Kapiteln und
          dem Vorschaubild daneben in <code>video-out/</code> (<code>--tageszeit abends</code>, <code>--kind maedchen</code>).
        </>
      }
      facts={[
        ["Länge", `${minutes}:${String(seconds).padStart(2, "0")} Minuten`],
        ["Kind", child === "girl" ? "Mädchen" : "Junge"],
        ["Ton", "Intro-Klang, Hintergrundlied bis zum Waschbecken, Tapsis Stimme, die Klänge des Spiels, das Zahnputzlied (Suno), der Klang der Pinnwand"],
        ["Kapitel", `${marks.length}`],
      ]}
      options={
        <VideoChoice
          label="Tageszeit"
          value={chosen}
          options={[
            ["morning", "☀️ Morgens"],
            ["evening", "🌙 Abends"],
          ]}
          onChange={setDaytime}
        />
      }
      ready={ready && decoded && schedule !== null}
      loading={sound === null ? "Lied fehlt" : "Bilder, Stimme und Lied …"}
      fileName={(extension) =>
        `zaehne-${video.language}-${daytime === "morning" ? "morgens" : "abends"}-${child === "girl" ? "maedchen" : "junge"}.${extension}`
      }
      stageStyle={{ background: "#fffaf0" }}
      youtube="zaehne"
      play={(onFinished) => schedule && <LivePlay seconds={video.videoSeconds} scene={scene} schedule={schedule} onFinished={onFinished} />}
    />
  );
}
