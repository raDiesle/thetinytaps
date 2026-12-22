import { type CSSProperties, useEffect, useRef } from "react";
import { type Point, restingPlace, type WalkArea, walkFrames, walkRound } from "@/lib/ladybugWalk";
import { afterPageMotion } from "@/lib/pageMotion";
import { useTimers } from "@/lib/timers";

/** How long the sign swings when tapped before the pile's top book flies (`ShelfStack`). */
export const SIGN_SWING_MS = 650;

/** How long the ladybug rests between two walks, at least and at most. */
const REST_MS: [number, number] = [3500, 8000];

/**
 * The sign „All Stories“ on the pile of everyday stories (user choice of four drafts, 22 December 2026): a wooden sign
 * painted in the stories' plum, hanging on two cords from two nails, a fan of three books painted over its name in two
 * lines – more than one story behind it, the overview of them all. A ladybug lives on it and walks about now and then
 * (`useLadybugWalk`), and a tap sets the sign swinging on its cords (`picked`) while the ladybug flies off.
 */
export function StoryTag({ text, picked }: { text: string; picked: boolean }) {
  const words = twoLines(text);
  const sign = useRef<HTMLSpanElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const symbol = useRef<SVGSVGElement>(null);
  const bug = useRef<HTMLSpanElement>(null);
  useLadybugWalk(sign, [name, symbol], bug, picked);
  return (
    <span className="shelf-story-board" style={{ "--len": Math.max(...words.map((line) => [...line].length)) } as CSSProperties}>
      <span className="shelf-story-cords" aria-hidden />
      <span className="shelf-story-sign" ref={sign}>
        <BooksFan ref={symbol} />
        <span className="shelf-story-words" ref={name}>
          {words.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </span>
        <span className="shelf-story-bug" ref={bug} aria-hidden>
          <span className="shelf-story-bug-body">
            <Ladybug />
          </span>
        </span>
      </span>
    </span>
  );
}

/**
 * The name in two lines (user request, 8 December 2026): broken at its first space, or, in a language written without
 * spaces (Chinese), after half its letters.
 */
export function twoLines(text: string): string[] {
  const letters = [...text];
  const at = text.indexOf(" ");
  const half = Math.ceil(letters.length / 2);
  return at > 0 ? [text.slice(0, at), text.slice(at + 1)] : [letters.slice(0, half).join(""), letters.slice(half).join("")];
}

/**
 * The ladybug's walks: it sits on the sign off its name from the start, and once the shelf lies still it walks every
 * few seconds to a few random places on the sign and rests at the last (`walkRound`) – its body always wholly on the
 * sign, never resting on the name (user request, 22 December 2026). One small layer moved by the Web Animations API's
 * transform alone, so the phone never paints the sign again for it; it waddles only while it walks (`data-walking`).
 * Tapped, it stops where it is and flies off (CSS, `data-picked`). For those who ask for less motion it only sits.
 */
function useLadybugWalk(
  sign: React.RefObject<HTMLSpanElement | null>,
  keepOff: React.RefObject<HTMLElement | SVGSVGElement | null>[],
  bug: React.RefObject<HTMLSpanElement | null>,
  picked: boolean,
) {
  const { later, clearAll } = useTimers();
  const walk = useRef<Animation | undefined>(undefined);

  useEffect(() => {
    const board = sign.current;
    const ladybug = bug.current;
    if (!board || !ladybug) return;
    // Measured from the boxes' places on the page, so the sign's swing or a scale on the shelf changes nothing.
    const area = (): WalkArea => {
      const box = board.getBoundingClientRect();
      const scale = box.width / board.offsetWidth || 1;
      const inSign = (r: DOMRect) => ({ x: (r.left - box.left) / scale, y: (r.top - box.top) / scale, w: r.width / scale, h: r.height / scale });
      return {
        w: board.offsetWidth,
        h: board.offsetHeight,
        keepOff: keepOff.flatMap((ref) => (ref.current ? [inSign(ref.current.getBoundingClientRect())] : [])),
        bug: ladybug.offsetWidth,
      };
    };
    let at: Point = restingPlace(area());
    let angle = Math.random() * 360;
    const place = () => {
      ladybug.style.transform = `translate(${at.x}px, ${at.y}px) rotate(${angle}deg)`;
    };
    place();
    if (typeof ladybug.animate !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const stroll = () => {
      const size = area();
      // The sign may have grown or shrunk with the window since: start from where the ladybug may be now.
      if (at.x > size.w - size.bug / 2 || at.y > size.h - size.bug / 2) at = restingPlace(size);
      const frames = walkFrames(size, at, angle, walkRound(size, at));
      const end = frames[frames.length - 1];
      ladybug.dataset.walking = "";
      const animation = ladybug.animate(
        frames.map((f) => ({ transform: `translate(${f.x}px, ${f.y}px) rotate(${f.angle}deg)`, offset: f.at / end.at })),
        { duration: end.at, easing: "linear", fill: "forwards" },
      );
      walk.current = animation;
      animation.onfinish = () => {
        at = end;
        angle = end.angle % 360;
        place();
        animation.cancel();
        delete ladybug.dataset.walking;
        later(stroll, REST_MS[0] + Math.random() * (REST_MS[1] - REST_MS[0]));
      };
    };
    // It sets off only once the shelf lies still, never while a book flies back into its gap.
    const stopWaiting = afterPageMotion(() => later(stroll, 900 + Math.random() * 1500));
    return () => {
      stopWaiting();
      clearAll();
      walk.current?.cancel();
    };
  }, []);

  // Tapped: it stops where it is, and its CSS lets it fly off.
  useEffect(() => {
    if (!picked) return;
    walk.current?.pause();
    clearAll();
  }, [picked, clearAll]);
}

/** A fan of three books painted on the sign: more than one story behind it. */
function BooksFan({ ref }: { ref: React.Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} className="shelf-story-icon" viewBox="0 0 40 40" aria-hidden>
      <g stroke="#3a1d4f" strokeWidth="1.6" strokeLinejoin="round">
        <rect x="6" y="9" width="12" height="24" rx="1.5" fill="#f2b632" transform="rotate(-16 12 33)" />
        <rect x="22" y="9" width="12" height="24" rx="1.5" fill="#86c077" transform="rotate(16 28 33)" />
        <rect x="14" y="6" width="12" height="27" rx="1.5" fill="#fff3fb" />
      </g>
      <path d="M17 12h6M17 15.5h6" stroke="#7a4a9e" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M2 35h36" stroke="#3a1d4f" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** A ladybug seen from above, its head to the right, drawn within the circle of half its box round its middle. */
function Ladybug() {
  return (
    <svg viewBox="0 0 28 28">
      <g stroke="#1c1414" strokeWidth="1.3" strokeLinecap="round">
        <path d="M9 8 6.5 4.5M14 7.5V4M19 8l2.5-3.5M9 20l-2.5 3.5M14 20.5V24M19 20l2.5 3.5" />
        <path d="M24 11.5l2.5-2.5M24 16.5l2.5 2.5" strokeWidth="1" />
      </g>
      <circle cx="23" cy="14" r="4" fill="#1c1414" />
      <circle cx="24.6" cy="12.4" r="1" fill="#fff" />
      <circle cx="24.6" cy="15.6" r="1" fill="#fff" />
      <ellipse cx="13" cy="14" rx="10" ry="8" fill="#e0362b" stroke="#1c1414" strokeWidth="1.3" />
      <path d="M21.5 14H4" stroke="#1c1414" strokeWidth="1.2" />
      <g fill="#1c1414">
        <circle cx="16" cy="10" r="1.8" />
        <circle cx="16" cy="18" r="1.8" />
        <circle cx="10" cy="9.5" r="1.6" />
        <circle cx="10" cy="18.5" r="1.6" />
      </g>
      <ellipse cx="11" cy="10.8" rx="3" ry="1.3" fill="#ffffff55" />
    </svg>
  );
}
