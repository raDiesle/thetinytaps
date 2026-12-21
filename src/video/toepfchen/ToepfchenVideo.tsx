import { useEffect, useMemo, useState } from "react";
import { loadEveryText } from "@/content/texts";
import { setAppLanguage, useAppLanguage } from "@/lib/language";
import { chapterList, chapterText, srt } from "../captions";
import { RenderPlay } from "../frames";
import "../intro/intro.css";
import "../outro/outro.css";
import { youtubeSheet } from "../youtubeTexts";
import { sungLines } from "./lyrics";
import { lineMs, loadPottyVideoSound, placedLines, type PottyVideoSound, schedulePottyVideoSound } from "./sound";
import { toepfchenPictures, ToepfchenScene, ToepfchenThumbnail } from "./ToepfchenScene";
import { chapters, chaptersHeading, type PottyVideo, pottyVideo, storyToVideo, VIDEO_LANGUAGES, type VideoLanguage } from "./timeline";
import "./toepfchen.css";

/**
 * The files `bun run video toepfchen --sprache <language>` writes beside the video, by their ending: subtitles in its
 * language of everything said and sung – Tapsi's line at each step and the waiting song's lines while Tapsi sits – and
 * the text for YouTube Studio with its chapters.
 */
export function toepfchenFiles(video: PottyVideo, sound: PottyVideoSound): Record<string, string> {
  const said = placedLines(video, sound).map((line) => ({ at: storyToVideo(line.from), seconds: (line.to - line.from) / 1000, text: line.text }));
  return {
    srt: srt([...said, ...sungLines(video)], video.videoSeconds),
    "youtube.txt": youtubeSheet("toepfchen", video.language, {
      heading: chaptersHeading(video.language),
      marks: chapterText(chapterList(chapters(video), video.videoSeconds)),
    }),
  };
}

/** What the tool asks for in the address (`--sprache`, `--vorschaubild`), read once. */
const asked = new URLSearchParams(typeof location === "undefined" ? "" : location.search);

/**
 * The video's language set where the game reads it (🌐), and its texts loaded: true once both are so (the step's lines
 * come from the game's data, the words for YouTube from that language's chunk).
 */
function useSetUp(language: VideoLanguage) {
  const app = useAppLanguage().id;
  const [texts, setTexts] = useState(false);
  useEffect(() => {
    if (app !== language) setAppLanguage(language);
  });
  useEffect(() => {
    setTexts(false);
    loadEveryText(language).then(
      () => setTexts(true),
      () => setTexts(true),
    );
  }, [language]);
  return texts && app === language;
}

/** Everything the sound needs, fetched and decoded (null if it can't be): the story is placed by its lines' lengths. */
function useSound(language: VideoLanguage, ready: boolean) {
  const [sound, setSound] = useState<PottyVideoSound | null | undefined>(undefined);
  useEffect(() => {
    setSound(undefined);
    if (!ready) return;
    let current = true;
    loadPottyVideoSound(language).then(
      (loaded) => current && setSound(loaded),
      (error: unknown) => {
        // The tool waits for the handle in vain then: its console says why.
        console.error("The potty video's sound could not be loaded:", error);
        if (current) setSound(null);
      },
    );
    return () => {
      current = false;
    };
  }, [language, ready]);
  return sound;
}

/**
 * The potty video (Y-39; user request, 9 December 2026, in every app language), rendered frame by frame by
 * `bun run video toepfchen --sprache <language>` at `/management/video-toepfchen/?render`: the intro, Aufs Töpfchen's
 * whole story as the game plays it with both needs and both in the potty, sitting through a pass of the waiting song,
 * and the pin board, with subtitles, chapters and the text for YouTube Studio; `--vorschaubild` the thumbnail. The page
 * without `?render` stays the live recorder with its choices (`PottyVideo`).
 */
export function ToepfchenVideo() {
  const wanted = asked.get("sprache");
  const language: VideoLanguage = VIDEO_LANGUAGES.find((id) => id === wanted) ?? "de";
  const ready = useSetUp(language);
  const sound = useSound(language, ready);
  const video = useMemo(() => (sound ? pottyVideo(language, lineMs(sound)) : null), [language, sound]);
  // `RenderPlay` decodes them before every frame it seeks to.
  const pictures = useMemo(() => (video ? toepfchenPictures(video) : []), [video]);
  const schedule = useMemo(() => (video && sound ? schedulePottyVideoSound(video, sound) : null), [video, sound]);
  // The tool waits for the handle, so it comes only with the sound decoded and the story placed.
  if (!ready || !video || !sound || !schedule) return null;
  if (asked.has("vorschaubild"))
    return <RenderPlay seconds={0} scene={() => <ToepfchenThumbnail video={video} />} schedule={() => undefined} pictures={pictures} />;
  return (
    <RenderPlay
      seconds={video.videoSeconds}
      scene={(t) => <ToepfchenScene t={t} video={video} />}
      schedule={schedule}
      pictures={pictures}
      files={() => toepfchenFiles(video, sound)}
    />
  );
}
