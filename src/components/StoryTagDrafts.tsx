import type { CSSProperties } from "react";
import "./storyTagDrafts.css";

/*
 * Drafts of the tag „All Stories“ on the pile of everyday stories (user request, 22 December 2026: its light should be
 * an animal walking round its edge, the tag in the stories' plum, standing out more, with a sign that it opens an
 * overview of every story, and an animation of its own when tapped). Shown on the home page by `?stapel=1` … `4`, the
 * animal by `&tier=wurm` (a bookworm instead of the ladybug), until the user picks one – then the chosen one becomes the
 * tag and this file goes.
 */

/** Which draft the address asks for: 1 to 4, or 0 for the tag as it is. */
export function storyTagDraft(): { variant: number; worm: boolean } {
  const query = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
  const variant = Number(query.get("stapel"));
  return { variant: variant >= 1 && variant <= 4 ? variant : 0, worm: query.get("tier") === "wurm" };
}

/** How long a draft's own tap animation plays before the book flies. */
export const DRAFT_PICK_MS = 650;

/** The tag's name in two lines, as `TagLines` breaks it. */
function lines(text: string): string[] {
  const letters = [...text];
  const at = text.indexOf(" ");
  const half = Math.ceil(letters.length / 2);
  return at > 0 ? [text.slice(0, at), text.slice(at + 1)] : [letters.slice(0, half).join(""), letters.slice(half).join("")];
}

/** One draft of the tag: its sign, its symbol for „every story“ and the animal walking round its edge. */
export function StoryTagDraft({ variant, worm, text, pictures }: { variant: number; worm: boolean; text: string; pictures: string[] }) {
  const words = lines(text);
  const len = Math.max(...words.map((line) => [...line].length));
  const name = (
    <span className="shelf-draft-words">
      {words.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </span>
  );
  return (
    <span className="shelf-draft" data-variant={variant} style={{ "--len": len } as CSSProperties}>
      {variant === 1 && (
        // A plum-painted wooden sign hanging on two cords from a nail, a fan of books painted on its left.
        <span className="shelf-draft-board">
          <span className="shelf-draft-cords" aria-hidden />
          <span className="shelf-draft-sign">
            <BooksFan />
            {name}
            <Walker worm={worm} />
          </span>
        </span>
      )}
      {variant === 2 && (
        // A small book of its own in the stories' cloth, its title in gold; its cover opens on a page of contents.
        <span className="shelf-draft-book">
          <span className="shelf-draft-pages" aria-hidden>
            <span />
            <span />
            <span />
            <span />
          </span>
          <span className="shelf-draft-cover">
            <span className="shelf-draft-ornament" aria-hidden>
              <span />
              <span />
              <span />
              <span />
            </span>
            {name}
          </span>
          <Walker worm={worm} />
        </span>
      )}
      {variant === 3 && (
        // A plum paper tag taped on, three of the stories' pictures fanned out behind it like cards in a hand.
        <span className="shelf-draft-fan">
          <span className="shelf-draft-cards" aria-hidden>
            {pictures.slice(0, 3).map((src) => (
              // Backgrounds rather than <img>: the picture keys of the dev server would cover such small pictures.
              <span key={src} style={{ backgroundImage: `url(${src})` }} />
            ))}
          </span>
          <span className="shelf-draft-paper">
            {name}
            <Walker worm={worm} />
          </span>
        </span>
      )}
      {variant === 4 && (
        // A cream card in a plum frame, four of the stories' pictures in a little grid beside the name: an overview.
        <span className="shelf-draft-card">
          <span className="shelf-draft-grid" aria-hidden>
            {pictures.slice(0, 4).map((src) => (
              // Backgrounds rather than <img>: the picture keys of the dev server would cover such small pictures.
              <span key={src} style={{ backgroundImage: `url(${src})` }} />
            ))}
          </span>
          {name}
          <Walker worm={worm} />
        </span>
      )}
    </span>
  );
}

/** A fan of three books painted on the sign: more than one story behind it. */
function BooksFan() {
  return (
    <svg className="shelf-draft-icon" viewBox="0 0 40 40" aria-hidden>
      <g stroke="#3a1d4f" strokeWidth="1.6" strokeLinejoin="round">
        <rect x="6" y="9" width="12" height="24" rx="1.5" fill="#f2b632" transform="rotate(-16 12 33)" />
        <rect x="22" y="9" width="12" height="24" rx="1.5" fill="#86c077" transform="rotate(16 28 33)" />
        <rect x="14" y="6" width="12" height="27" rx="1.5" fill="#fff3fb" />
      </g>
      <g stroke="#7a4a9e" strokeWidth="1.4" strokeLinecap="round">
        <path d="M17 12h6M17 15.5h6" />
      </g>
      <path d="M2 35h36" stroke="#3a1d4f" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The animal walking round the tag's edge: two tracks as big as the tag move it across and up and down, its heading
 * turns it at each corner, and it waddles a little while it walks – all of them small layers moved by transform only.
 */
function Walker({ worm }: { worm: boolean }) {
  return (
    <span className="shelf-draft-walk-x" aria-hidden>
      <span className="shelf-draft-walk-y">
        <span className="shelf-draft-heading">
          <span className="shelf-draft-animal">{worm ? <Bookworm /> : <Ladybug />}</span>
        </span>
      </span>
    </span>
  );
}

/** A ladybug seen from above, its head to the right. */
function Ladybug() {
  return (
    <svg viewBox="0 0 28 22">
      <g stroke="#1c1414" strokeWidth="1.3" strokeLinecap="round">
        <path d="M9 5 6 1.5M14 4.5V1M19 5l3-3.5M9 17l-3 3.5M14 17.5V21M19 17l3 3.5" />
        <path d="M24 8.5l3-3M24 13.5l3 3" strokeWidth="1" />
      </g>
      <circle cx="23" cy="11" r="4" fill="#1c1414" />
      <circle cx="24.6" cy="9.4" r="1" fill="#fff" />
      <circle cx="24.6" cy="12.6" r="1" fill="#fff" />
      <ellipse cx="13" cy="11" rx="10" ry="8" fill="#e0362b" stroke="#1c1414" strokeWidth="1.3" />
      <path d="M21.5 11H4" stroke="#1c1414" strokeWidth="1.2" />
      <g fill="#1c1414">
        <circle cx="16" cy="7" r="1.8" />
        <circle cx="16" cy="15" r="1.8" />
        <circle cx="10" cy="6.5" r="1.6" />
        <circle cx="10" cy="15.5" r="1.6" />
      </g>
      <ellipse cx="11" cy="7.8" rx="3" ry="1.3" fill="#ffffff55" />
    </svg>
  );
}

/** A little green bookworm with round glasses, its head to the right. */
function Bookworm() {
  return (
    <svg viewBox="0 0 34 18">
      <g fill="#93c95a" stroke="#3f6b22" strokeWidth="1.2">
        <circle cx="5" cy="11" r="3.6" />
        <circle cx="10.5" cy="10" r="4.2" />
        <circle cx="16.5" cy="10" r="4.4" />
        <circle cx="26" cy="9" r="6" />
      </g>
      <circle cx="22" cy="10" r="4.6" fill="#a7d86d" stroke="#3f6b22" strokeWidth="1.2" />
      <g fill="#fff" stroke="#3a1d4f" strokeWidth="1.1">
        <circle cx="27.5" cy="6.5" r="2.4" />
        <circle cx="27.5" cy="11.5" r="2.4" />
      </g>
      <circle cx="28.3" cy="6.5" r="0.9" fill="#3a1d4f" />
      <circle cx="28.3" cy="11.5" r="0.9" fill="#3a1d4f" />
      <path d="M31 7.5 31.6 10.5" stroke="#3a1d4f" strokeWidth="1" />
    </svg>
  );
}
