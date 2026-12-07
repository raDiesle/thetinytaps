import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import "./printRoot.css";

/**
 * What the browser prints, and only that: `children` at the end of <body>, hidden on screen, while printing everything
 * else of the app is hidden. One shared root for every game that prints (the Belohnungstafel's sheets, the poster of
 * „Mutmach-Sätze“): each game's CSS once hid all of <body> but its own root, and the shelf loads every game's CSS, so
 * one game's rule blanked out another's print. `className` is the game's own class for styling its pages.
 */
export function PrintRoot({ children, className }: { children: ReactNode; className?: string }) {
  return createPortal(<div className={className ? `print-root ${className}` : "print-root"}>{children}</div>, document.body);
}
