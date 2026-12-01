import { type CSSProperties, memo, type ReactNode } from "react";
import { FOX_O } from "@/components/Logo";
import type { SeoLanguage } from "@/content/seo";
import { pick } from "@/lib/language";
import { CANVAS } from "../canvas";
import { FreeStamp, fitted, SiteAddress, SiteLine } from "../SiteWords";
import { BOOK, bookFadeIn, bookIntroPose } from "./bookIntro";
import { INTRO_VIDEOS, type IntroVideoInfo } from "./videos";

/** How much smaller than the canvas the page is: a frame drawn at 1920 × 1080 fits it at this scale. */
const ON_PAGE = BOOK.width / CANVAS.width;

/**
 * The first page under the cover: the video's own first frame where the video gives it (`page`, drawn at the canvas's
 * size and set onto the page), else the picture it begins on, filling it, or plain paper.
 */
const FirstPage = memo(function FirstPage({ picture, page }: { picture?: string; page?: ReactNode }) {
  return (
    <div className="vi-big-page">
      {page ? (
        <div className="vi-big-frame" style={{ width: CANVAS.width, height: CANVAS.height, transform: `scale(${ON_PAGE})` }}>
          {page}
        </div>
      ) : (
        picture && <img src={picture} alt="" />
      )}
    </div>
  );
});

/**
 * One frame of the intro at second `t` (user request, 1 December 2026): one big book alone on a warm wall, its cover
 * with the site's words as on the outro's sheet – what the site holds, the address with Papa Fox and his child on the
 * o and the paw tracks walking in, the „Free“ stamp – and under them what this video shows, in `language`. After a
 * good while its cover swings open and the camera goes into the first page, where the video begins. A whole video passes
 * its first frame as `page` (keep it the same element from frame to frame), so the page the camera goes into is the
 * very picture the video goes on with – nothing pops in at the cut.
 */
export function BookIntroScene({ t, language, video, page }: { t: number; language: SeoLanguage; video: IntroVideoInfo; page?: ReactNode }) {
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
        <FirstPage picture={video.picture} page={page} />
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
