import "./videoMark.css";

/**
 * The small mark of something that plays like a short film with music: a little screen with a play triangle and a note
 * beside it, stuck onto a picture's bottom right corner like a sticker – drawn, never an emoji, and still (user request,
 * 8 December 2026). It stands on the spine of a game's book on the shelf (`Game.video`, `shelf-video-mark`) and on the
 * cards of a start screen that play as such a film (`GameMode.video`, `mode-video-mark`: the Timer's Tidy-Up Song, user
 * request, 9 December 2026); `className` places it.
 */
export function VideoMark({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 48 36" aria-hidden="true">
      <rect x="2" y="8" width="34" height="25" rx="6" fill="#3d3045" stroke="#f6ead0" strokeWidth="2.5" />
      <path d="M15 14.5 L26.5 20.5 L15 26.5 Z" fill="#f6ead0" strokeLinejoin="round" stroke="#f6ead0" strokeWidth="1.5" />
      <circle cx="37" cy="11" r="10" fill="#e8b23a" stroke="#f6ead0" strokeWidth="2" />
      <path d="M38.5 15.5 V5 Q41 7.5 43 8.5" fill="none" stroke="#3d3045" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="35.6" cy="15.8" rx="3.3" ry="2.6" transform="rotate(-20 35.6 15.8)" fill="#3d3045" />
    </svg>
  );
}
