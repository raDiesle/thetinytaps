import "./printedArrow.css";

/**
 * A page's arrow printed into the book's margin (user choice of four drafts, 14 December 2026, „In den Rand
 * gedruckt“): a square drawn by hand in ink round a triangle, the way on with a light yellow wash, the way back plain
 * and paler – part of the page, never a round button lying on it. The stories read page by page draw their ▶ and ◀
 * with it (`ChapterBook`, `StepBack printed`); it fills the button it stands in, which sizes and places it.
 */
export function PrintedArrow({ to }: { to: "next" | "back" }) {
  return (
    <svg className={`printed-arrow printed-arrow-${to}`} viewBox="0 0 100 100" aria-hidden>
      {/* A hand's square: its sides bow a little, each its own way, and its corners meet a little off. */}
      <path className="printed-arrow-frame" d="M9 8 Q49 4 91 7 Q95 48 92 91 Q52 95 8 92 Q5 52 9 8 Z" />
      <path className="printed-arrow-sign" d={to === "next" ? "M39 29 L70 50 L39 71 Z" : "M61 29 L30 50 L61 71 Z"} />
    </svg>
  );
}
