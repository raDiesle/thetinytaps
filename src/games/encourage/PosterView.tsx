import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { PrintRoot } from "@/components/PrintRoot";
import { useT } from "@/lib/language";
import { NAME_ON_TOP, PAPER, PRINT, PRINT_NOTE } from "./content";
import { PosterSheet, PrinterIcon } from "./poster";
import type { EncourageSettings, Paper } from "./settings";

/** The papers offered, A4 for any printer, A3 for a bigger one or a copy shop. */
const PAPERS: Paper[] = ["A4", "A3"];

/**
 * The mode „Poster“ of „Mutmach-Sätze“ (user request, 8 December 2026: „sieht man die Druckansicht direkt mit den
 * Optionen oben drüber wie Format und direkt das Drucksymbol – kein Einstellungen-Popup“): the sheet exactly as it is
 * printed (`PosterSheet`, scaled down to the room left), and over it one row with the child's name, the paper and the
 * print button. The same sheet lies in `PrintRoot` for the browser to print.
 */
export function PosterView({ settings, update }: { settings: EncourageSettings; update: (patch: Partial<EncourageSettings>) => void }) {
  const t = useT();
  const paperLabel = useId();
  const room = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const sheet = useMemo(() => <PosterSheet settings={settings} />, [settings]);

  // The sheet keeps its size in mm (as printed); it is scaled to fit the room under the row, whole.
  useLayoutEffect(() => {
    const box = room.current;
    if (!box) return;
    const fit = () => {
      const page = box.querySelector<HTMLElement>(".mut-sheet");
      if (!page) return;
      const { width, height } = box.getBoundingClientRect();
      setScale(Math.min(width / page.offsetWidth, height / page.offsetHeight));
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(box);
    return () => watch.disconnect();
  }, [settings.paper]);

  return (
    <div className="mut-play mut-poster-view">
      <div className="mut-bar">
        <label className="mut-bar-name">
          <span className="mut-bar-label">{t(NAME_ON_TOP)}</span>
          <input type="text" value={settings.name} maxLength={30} autoComplete="off" onChange={(e) => update({ name: e.target.value })} />
        </label>
        <div className="mut-bar-papers" role="group" aria-labelledby={paperLabel}>
          <span className="mut-bar-label" id={paperLabel}>
            {t(PAPER)}
          </span>
          {PAPERS.map((paper) => (
            <button
              key={paper}
              type="button"
              className={`mut-bar-paper${paper === settings.paper ? " mut-bar-on" : ""}`}
              aria-pressed={paper === settings.paper}
              onClick={() => update({ paper })}
            >
              {paper}
            </button>
          ))}
        </div>
        <button type="button" className="mut-bar-print" title={`${t(PRINT)} – ${t(PRINT_NOTE)}`} aria-label={t(PRINT)} onClick={() => window.print()}>
          <PrinterIcon />
        </button>
        <p className="mut-bar-note">{t(PRINT_NOTE)}</p>
      </div>
      <div className="mut-proof" ref={room}>
        <div className="mut-proof-sheet" style={{ transform: `scale(${scale})`, visibility: scale ? undefined : "hidden" }}>
          {sheet}
        </div>
      </div>
      <PrintRoot className="mut-print-root">{sheet}</PrintRoot>
      {/* @page can only be set by a stylesheet; this one comes and goes with the mode. */}
      <style>{`@page { size: ${settings.paper} portrait; margin: 0; }`}</style>
    </div>
  );
}
