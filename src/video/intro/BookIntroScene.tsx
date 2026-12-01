import { type CSSProperties, memo } from "react";
import { FOX_O } from "@/components/Logo";
import type { SeoLanguage } from "@/content/seo";
import { pick } from "@/lib/language";
import { CANVAS } from "../canvas";
import { FreeStamp, fitted, SiteAddress, SiteLine } from "../SiteWords";
import { BOOK, bookFadeIn, bookIntroPose } from "./bookIntro";
import { INTRO_VIDEOS, type IntroVideoInfo } from "./videos";

/** The first page under the cover: the picture the video begins on, filling it, or plain paper. */
const FirstPage = memo(function FirstPage({ picture }: { picture?: string }) {
  return <div className="vi-big-page">{picture && <img src={picture} alt="" />}</div>;
});

/**
 * One frame of the intro at second `t` (user request, 1 December 2026): one big book alone on a warm wall, its cover
 * with the site's words as on the outro's sheet – what the site holds, the address with Papa Fox and his child on the
 * o and the paw tracks walking in, the „Free“ stamp – and under them what this video shows, in `language`. After a
 * good while its cover swings open and the camera goes into the first page, where the video begins.
 */
export function BookIntroScene({ t, language, video }: { t: number; language: SeoLanguage; video: IntroVideoInfo }) {
  const pose = bookIntroPose(t);
  const title = pick(video.title, language);
  const bookStyle = {
    left: (CANVAS.width - BOOK.width) / 2,
    top: (CANVAS.height - BOOK.height) / 2,
    width: BOOK.width,
    height: BOOK.height,
    transform: `scale(${pose.scale.toFixed(5)})`,
    "--cover": `${(-pose.cover).toFixed(3)}deg`,
  } as CSSProperties;
  return (
    <div className="vi-scene vi-big-scene" style={{ width: CANVAS.width, height: CANVAS.height }}>
      <div className="vi-big-wall" />
      <div className="vi-big" style={bookStyle}>
        <div className="vi-big-edges" />
        <FirstPage picture={video.picture} />
        <div className="vi-big-cover">
          <div className="vi-big-front">
            <div className="vi-big-words">
              <SiteLine language={language} size={36} />
              <SiteAddress t={t} />
              <p className="vi-big-video" dir="auto" style={{ fontSize: fitted(title, 58, 30) }}>
                {title}
              </p>
            </div>
            <FreeStamp t={t} language={language} />
          </div>
          <div className="vi-big-inside" />
        </div>
      </div>
      <div className="vi-paper-fade" style={{ opacity: 1 - bookFadeIn(t) }} />
    </div>
  );
}

/** Every picture the intro may show, so it can wait until all are decoded before its first frame. */
export const BOOK_INTRO_PICTURES = [FOX_O, ...new Set(INTRO_VIDEOS.map((video) => video.picture))].filter((url): url is string => !!url);
