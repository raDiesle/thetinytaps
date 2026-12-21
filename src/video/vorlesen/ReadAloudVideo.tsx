import { useEffect, useMemo, useState } from "react";
import { VideoRecorder } from "@/components/VideoRecorder";
import { loadEveryText } from "@/content/texts";
import { OWN_NAMES, useAppLanguage } from "@/lib/language";
import { chapterList, chapterText, srt } from "../captions";
import { isRender, LivePlay, RenderPlay, usePicturesDecoded } from "../frames";
import "../intro/intro.css";
import "../outro/outro.css";
import { youtubeSheet } from "../youtubeTexts";
import type { ReadAloudBook } from "./books";
import { ReadAloudScene, ReadAloudThumbnail, storyPictures } from "./ReadAloudScene";
import { lineSeconds, loadStoryVoice, type StoryVoice, scheduleStorySound } from "./sound";
import { chapters, chaptersHeading, readLines, readPages, type StoryVideo, storyVideo, VIDEO_LANGUAGES, type VideoLanguage } from "./timeline";
import "./vorlesen.css";

/** The video's chapters, as YouTube takes them. */
const chapterMarks = (video: StoryVideo) => chapterList(chapters(video), video.videoSeconds);

/**
 * The files `bun run video <book's name> --sprache <language>` writes beside the video, by their ending: subtitles of
 * every sentence Tapsi reads, in the video's language, and the text for YouTube Studio with its chapters.
 */
export function storyFiles(video: StoryVideo): Record<string, string> {
  return {
    srt: srt(readLines(video), video.videoSeconds),
    "youtube.txt": youtubeSheet(video.book.name, video.language, { heading: chaptersHeading(video.language), marks: chapterText(chapterMarks(video)) }),
  };
}

/** The video's language: the address's `sprache` when the tool renders it, else the shelf's (🌐), else English. */
function useVideoLanguage(): VideoLanguage {
  const app = useAppLanguage().id;
  const asked = isRender() ? new URLSearchParams(location.search).get("sprache") : null;
  return VIDEO_LANGUAGES.find((id) => id === asked) ?? VIDEO_LANGUAGES.find((id) => id === app) ?? "en";
}

/**
 * `book`'s video in `language` once its texts and recordings are there (null if they can't be loaded): the pages are placed
 * only then, since each lasts as long as its recording. The texts are that language's chunk, which the page doesn't
 * load by itself when the app plays another language – without them every page would be German and find no recording.
 */
function useStoryVideo(book: ReadAloudBook, language: VideoLanguage) {
  const [made, setMade] = useState<{ video: StoryVideo; voice: StoryVoice } | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    setMade(undefined);
    loadEveryText(language)
      .then(async () => {
        const pages = readPages(book, language);
        const voice = await loadStoryVoice(book, language, pages);
        if (live) setMade({ video: storyVideo(book, language, pages, lineSeconds(voice)), voice });
      })
      .catch(() => live && setMade(null));
    return () => {
      live = false;
    };
  }, [book, language]);
  return made;
}

/**
 * A chapter book's read-aloud video (Y-08, user request, 14 December 2026, first „Tapsi und die Schnullerfee“; Y-42 the
 * others, `books.ts`): the intro, the whole story page by page – each painted picture with a slow camera move, Tapsi's voice reading its sentence, the page
 * turning over to the next as in the app's book – and the pin board, with subtitles of every sentence, the story's
 * chapters and the text for YouTube Studio, all in one language: the shelf's while it plays here, `--sprache` for the
 * tool. Reached from /management/ only; `bun run video <book's name> --sprache <language>` makes the file frame by
 * frame, and `--vorschaubild` the thumbnail.
 */
export function ReadAloudVideo({ book }: { book: ReadAloudBook }) {
  const language = useVideoLanguage();
  const made = useStoryVideo(book, language);
  const pictures = useMemo(() => storyPictures(book), [book]);
  const decoded = usePicturesDecoded(pictures);
  const video = made?.video;
  const schedule = useMemo(() => (made ? scheduleStorySound(made.video, made.voice) : null), [made]);
  if (isRender()) {
    // The tool waits for the handle, so it comes only once the pages are placed from their recordings.
    if (!video || !schedule) return null;
    // `bun run video <book's name> --vorschaubild`: the thumbnail as the only frame.
    if (new URLSearchParams(location.search).has("vorschaubild"))
      return <RenderPlay seconds={0} scene={() => <ReadAloudThumbnail video={video} />} schedule={() => undefined} pictures={pictures} />;
    return (
      <RenderPlay
        seconds={video.videoSeconds}
        scene={(t) => <ReadAloudScene t={t} video={video} />}
        schedule={schedule}
        pictures={pictures}
        files={() => storyFiles(video)}
      />
    );
  }
  const length = video ? `${Math.floor(video.videoSeconds / 60)}:${String(Math.round(video.videoSeconds % 60)).padStart(2, "0")} Minuten` : "…";
  const read = video ? video.pages.filter((page) => page.seconds > 0).length : 0;
  return (
    <VideoRecorder
      title={`${book.label} – Vorlese-Video (${OWN_NAMES[language]})`}
      about={
        <>
          Die ganze Geschichte „{book.label}“ als Vorlese-Video (Y-08, Y-42): das Intro – das große Buch mit dem Namen der Geschichte auf dem Umschlag, dessen
          erste Seite schon ihr erstes Bild ist –, dann Seite für Seite ihre gemalten Bilder mit einer langsamen Kamerafahrt, Tapsis Stimme liest jeden Satz,
          und die nächste Seite blättert um wie im Buch der App, zum Schluss die Pinnwand – alles in der Sprache des Regals (🌐). Gestochen scharf macht es{" "}
          <code>
            bun run video {book.name} --sprache {language}
          </code>{" "}
          im Projekt, Bild für Bild, mit Untertiteln (.srt), dem Text für YouTube samt den Kapiteln der Geschichte und mit <code>--vorschaubild</code> dem
          Vorschaubild daneben in <code>video-out/</code>.
        </>
      }
      facts={[
        ["Länge", length],
        ["Ton", "Intro-Klang, Tapsis Stimme (die Aufnahmen des Buchs), das Umblättern des Buchs, der Klang der Pinnwand – keine Musik"],
        ["Seiten", video ? `${video.pages.length}, davon ${read} vorgelesen` : "…"],
        ["Kapitel", video ? `${chapterMarks(video).length}` : "…"],
      ]}
      ready={decoded && schedule !== null}
      loading={made === null ? "Texte oder Aufnahmen fehlen" : "Bilder und Stimme …"}
      fileName={(extension) => `${book.name}-${language}.${extension}`}
      stageStyle={{ background: "#fffaf0" }}
      youtube={book.name}
      play={(onFinished) =>
        video &&
        schedule && <LivePlay seconds={video.videoSeconds} scene={(t) => <ReadAloudScene t={t} video={video} />} schedule={schedule} onFinished={onFinished} />
      }
    />
  );
}
