import type { ReactNode } from "react";
import { type Localized, useT } from "@/lib/language";
import { NO_TITLE_MARK } from "./board";
import { MARK_BY_ID, MARKS } from "./catalog";
import { MarkPic } from "./pictures";
import { GhostNote, NOT_PRINTED_TIP, SwapBadge } from "./SheetAction";

/** The sign before a heading: `titleMark` if set, else the chart's own (a board's mark; a plan has none). */
export const titleMarkOf = (titleMark: string | undefined, own: string | undefined) => {
  const id = titleMark ?? own;
  return id && id !== NO_TITLE_MARK ? MARK_BY_ID.get(id) : undefined;
};

/** The tooltip and read-out name of the heading's sign while the chart is made. */
const CHANGE_SIGN: Localized = {
  de: "Zeichen vor der Überschrift ändern",
  en: "Change the symbol before the heading",
  zh: "更换标题前的标志",
  hi: "शीर्षक से पहले का चिह्न बदलें",
  es: "Cambiar el símbolo antes del título",
  ar: "تغيير العلامة قبل العنوان",
  ru: "Сменить знак перед заголовком",
};

/**
 * A chart's heading, the same on a board and a plan (user feedback, November 2026): while it is made it is typed right
 * where it stands, its automatic title as the placeholder – so no field for the child's name is needed – and its sign
 * before it is a tap of its own (`data-edit="title-mark"`), to change it or take it away, with a small ⇄ on its corner
 * saying so (`SwapBadge`). Without a sign an example (the star) stands there while the chart is made, pale and marked
 * not printed – never on paper. `photo` is the child's photo where it stands beside the heading
 * (`ChildPhoto`), or its pale example while the chart is made – before the sign, as a photo in the top left corner
 * stands before it on paper.
 */
export function SheetTitle({
  title,
  own,
  auto,
  mark,
  editing,
  onTitle,
  photo,
}: {
  /** The heading shown. */
  title: string;
  /** Whether the grown-up typed one (else the placeholder shows the automatic one). */
  own: boolean;
  /** The automatic heading, the placeholder while it is typed. */
  auto: string;
  /** The sign before it, if any. */
  mark?: ReturnType<typeof titleMarkOf>;
  editing: boolean;
  onTitle?: (title: string) => void;
  /** The photo of the child beside the heading, before its sign. */
  photo?: ReactNode;
}) {
  const t = useT();
  const heading = t({ de: "Überschrift", en: "Heading", zh: "标题", hi: "शीर्षक", es: "Título", ar: "العنوان", ru: "Заголовок" });
  return (
    <span className="rw-title-line">
      {/* The photo first, then the sign: on paper a photo stands left of the heading's sign, so it does here too (user request, 6 December 2026). */}
      {photo}
      {(mark || editing) && (
        <span
          className={`rw-title-mark${mark ? "" : " rw-ghost"}`}
          aria-hidden={!editing}
          data-edit={editing ? "title-mark" : undefined}
          role={editing ? "button" : undefined}
          tabIndex={editing ? 0 : undefined}
          title={editing ? `${t(CHANGE_SIGN)}${mark ? "" : ` – ${t(NOT_PRINTED_TIP)}`}` : undefined}
          aria-label={editing ? t(CHANGE_SIGN) : undefined}
        >
          {/* Without a sign, while it is made: an example in its place, pale and not printed (user request, 1 December 2026). */}
          <MarkPic mark={mark ?? MARKS[0]} />
          {editing && <SwapBadge />}
          {editing && !mark && <GhostNote />}
        </span>
      )}
      {editing && onTitle ? (
        <input
          className="rw-title rw-title-input"
          type="text"
          value={own ? title : ""}
          maxLength={40}
          placeholder={auto}
          aria-label={heading}
          title={heading}
          onChange={(e) => onTitle(e.target.value)}
        />
      ) : (
        <span className="rw-title">{title}</span>
      )}
    </span>
  );
}
