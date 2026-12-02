import { useState } from "react";
import { VideoChoice, VideoRecorder } from "@/components/VideoRecorder";
import { SEO_LANGUAGES, type SeoLanguage } from "@/content/seo";
import { OWN_NAMES, pick, useAppLanguage } from "@/lib/language";
import { isRender, LivePlay, RenderPlay, usePicturesDecoded } from "../frames";
import { BOOK_INTRO_PICTURES, BookIntroScene } from "./BookIntroScene";
import { BOOK_INTRO_SECONDS } from "./bookIntro";
import { COVER_NAMES, COVER_STYLES, type CoverStyle, coverStyle, DEFAULT_COVER } from "./CoverFront";
import { scheduleIntroSound } from "./introSound";
import { INTRO_VIDEOS, introVideo } from "./videos";
import "./intro.css";

/** What `bun run video intro` asks for in the address: `sprache` (`en`), `video` (`aufraeumlied-5`) and the cover's `variante`. */
function renderChoice(fallback: SeoLanguage) {
  const query = new URLSearchParams(location.search);
  return {
    language: SEO_LANGUAGES.find((id) => id === query.get("sprache")) ?? fallback,
    video: introVideo(query.get("video")),
    cover: coverStyle(query.get("variante")),
  };
}

/**
 * The intro of the YouTube videos (Y-01; user request, 1 December 2026), reached from /management/ only: one big book,
 * its cover with the site's words as on the outro's sheet and the video's name under them, shown a good while; then it
 * opens and the camera goes into its first page, where the video begins. It plays and records in the shared
 * `VideoRecorder` like the games' videos; `bun run video intro` makes the sharp file frame by frame through `?render`.
 * Its words follow the shelf's language (🌐).
 */
export function IntroVideo() {
  const appLanguage = useAppLanguage().id;
  const language = SEO_LANGUAGES.find((id) => id === appLanguage) ?? "en";
  const [videoId, setVideoId] = useState(INTRO_VIDEOS[0]!.id);
  const [cover, setCover] = useState<CoverStyle>(DEFAULT_COVER);
  const ready = usePicturesDecoded(BOOK_INTRO_PICTURES);
  if (isRender()) {
    const chosen = renderChoice(language);
    const scene = (t: number) => <BookIntroScene t={t} language={chosen.language} video={chosen.video} cover={chosen.cover} />;
    return <RenderPlay seconds={BOOK_INTRO_SECONDS} scene={scene} schedule={scheduleIntroSound} pictures={BOOK_INTRO_PICTURES} />;
  }
  const video = introVideo(videoId);
  const scene = (t: number) => <BookIntroScene t={t} language={language} video={video} cover={cover} />;
  return (
    <VideoRecorder
      title="Intro für die Videos"
      about={
        <>
          Ein großes Buch allein: Auf seinem Umschlag stehen „Alltagshelfer & Lernspiele“, die Adresse mit Papa Fuchs und seinem Kind auf dem o und den Tapsen
          und der Stempel „Kostenlos“ wie im Abspann, darunter, was das Video zeigt. Nach gut vier Sekunden schlägt es auf, und die Kamera geht in die erste
          Seite, wo das Video beginnt – ohne einen Bildschirm über die Seite dazwischen. Gestochen scharf in 1920 × 1080 bei 60 Bildern pro Sekunde macht es{" "}
          <code>
            bun run video intro --video {video.id} --sprache {language}
          </code>{" "}
          im Projekt, Bild für Bild.
        </>
      }
      facts={[
        ["Länge", `${BOOK_INTRO_SECONDS.toLocaleString("de")} Sekunden`],
        ["Sprache", `${OWN_NAMES[language]} (wie im Regal)`],
        ["Auf dem Buch", pick(video.title, language)],
        ["Ton", "die drei Glockentöne, Tapsen, Akkord und Stempel des Abspanns, dann das Umblättern; noch ohne Stimme"],
      ]}
      options={
        <>
          <VideoChoice label="Video" value={videoId} options={INTRO_VIDEOS.map((v) => [v.id, pick(v.title, "de")] as const)} onChange={setVideoId} />
          <VideoChoice label="Umschlag" value={cover} options={COVER_STYLES.map((id) => [id, COVER_NAMES[id]] as const)} onChange={setCover} />
        </>
      }
      ready={ready}
      loading="Bilder …"
      fileName={(extension) => `intro-${video.id}-${language}.${extension}`}
      // The paper the intro fades in from, so the lead-in before it is not black.
      stageStyle={{ background: "#fffaf0" }}
      play={(onFinished) => (
        <LivePlay key={`${videoId}-${cover}`} seconds={BOOK_INTRO_SECONDS} scene={scene} schedule={scheduleIntroSound} onFinished={onFinished} />
      )}
    />
  );
}
