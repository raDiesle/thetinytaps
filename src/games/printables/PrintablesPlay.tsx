import { type PointerEvent, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { PrintRoot } from "@/components/PrintRoot";
import { FeedbackLayer, useTapFeedback } from "@/components/TapFeedback";
import { PROD } from "@/lib/buildInfo";
import { useT } from "@/lib/language";
import { stepInAddress, useStepAddress } from "@/lib/stepAddress";
import { useTimers } from "@/lib/timers";
import { EncourageChoices } from "@/games/encourage/modeCards";
import { ENCOURAGE_TITLE } from "@/games/encourage/names";
import { LazyPictures, pageCount, SheetPages, sheetComplete } from "./pages";
import { SHEETS } from "./sheets";
import { useWords } from "./words";

/** The sheets shown: in the built site only those whose pictures are all made, in the dev server every one. */
const SHOWN = PROD ? SHEETS.filter(sheetComplete) : SHEETS;

/** The step in the address while the Mutmach-Sätze's cards are in view. */
const ENCOURAGE_SHEET = "mutmach-saetze";

/** What is being printed: one sheet's id, or all of them. */
type Printing = string | "all";

/** The longest the print dialog waits for the printed pages' pictures before it opens anyway. */
const PICTURES_WAIT_MS = 4000;

/**
 * „Sprüche & Karten“ on the screen: first the Mutmach-Sätze's two cards („Als Lied“, „Als Poster“), then every sheet one under the other on one long page, each with its title and its print
 * button, its A4 pages shown just as they are printed (user request, 8 December 2026: no menu of cards to pick a sheet
 * from, no tiles to tap, printing never behind ⚙️). A print button puts that sheet's pages – or all of them – into
 * `PrintRoot` and opens the print dialog once their pictures are there; the browser's own print prints everything. The
 * sheet in view stands in the address (`?seite=<id>`), and a link naming one starts there.
 */
export function PrintablesPlay() {
  const t = useT();
  const w = useWords();
  const { later } = useTimers();
  const scroller = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState<string | undefined>(() => [ENCOURAGE_SHEET, ...SHOWN.map((sheet) => sheet.id)].find((id) => id === stepInAddress()));
  const [printing, setPrinting] = useState<Printing>();
  const { effects, ripple } = useTapFeedback();

  useStepAddress(inView);

  // A link naming a sheet starts at it.
  useEffect(() => {
    const id = stepInAddress();
    if (id) scroller.current?.querySelector(`[data-sheet="${CSS.escape(id)}"]`)?.scrollIntoView({ block: "start" });
  }, []);

  // The sheet in view: the last whose head has passed the upper third of the screen.
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = root.getBoundingClientRect().top + root.clientHeight / 3;
      let id: string | undefined;
      for (const section of root.querySelectorAll<HTMLElement>("[data-sheet]")) if (section.getBoundingClientRect().top <= line) id = section.dataset.sheet;
      setInView(id ?? ENCOURAGE_SHEET);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      root.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // The browser's own print (Ctrl+P) prints every sheet; after any print the printed pages go again, with their pictures.
  useEffect(() => {
    const before = () => flushSync(() => setPrinting((now) => now ?? "all"));
    const after = () => setPrinting(undefined);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);

  /** Prints one sheet, or all: its pages go into `PrintRoot`, and the dialog opens once their pictures are decoded. */
  const print = (what: Printing) => {
    flushSync(() => setPrinting(what));
    const pictures = [...document.querySelectorAll<HTMLImageElement>(".prn-print-root img")];
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      window.print();
    };
    Promise.allSettled(pictures.map((picture) => picture.decode())).then(open);
    later(open, PICTURES_WAIT_MS);
  };

  const printed = printing === "all" ? SHOWN : SHOWN.filter((sheet) => sheet.id === printing);
  const printLabel = t({ en: "Print", de: "Drucken", zh: "打印", hi: "छापें", es: "Imprimir", ar: "اطبعوا", ru: "Распечатать" });

  return (
    <div className="prn-play">
      <div
        ref={scroller}
        className="prn-scroll"
        data-tap-keep
        onPointerDown={(e: PointerEvent) => {
          if (!(e.target as Element).closest("button")) ripple(e.clientX, e.clientY);
        }}
      >
        <div className="prn-head">
          <p className="prn-print-note">
            {t({
              en: "A4, upright, in colour. If the printer asks: actual size (100 %), margins “None”.",
              de: "A4, hochkant, in Farbe. Fragt der Drucker: tatsächliche Größe (100 %), Ränder „Keine“.",
              zh: "A4纸，竖向，彩色。如果打印机询问：选“实际大小（100%）”，边距选“无”。",
              hi: "A4, खड़ा, रंगीन। प्रिंटर पूछे तो: असली आकार (100 %), मार्जिन “कोई नहीं”।",
              es: "A4, en vertical, en color. Si la impresora pregunta: tamaño real (100 %), márgenes “Ninguno”.",
              ar: "A4، عمودية، بالألوان. إذا سألت الطابعة: الحجم الفعلي (100 %)، والهوامش «بلا».",
              ru: "A4, вертикально, в цвете. Если принтер спросит: реальный размер (100 %), поля «Нет».",
            })}
          </p>
          <button type="button" className="prn-print-button" onClick={() => print("all")}>
            <span aria-hidden="true">🖨️</span>{" "}
            {t({ en: "Print all", de: "Alles drucken", zh: "全部打印", hi: "सब छापें", es: "Imprimir todo", ar: "اطبعوا الكل", ru: "Распечатать всё" })}
            <span className="prn-print-count">{SHOWN.reduce((sum, sheet) => sum + pageCount(sheet), 0)} × A4</span>
          </button>
        </div>
        {/* The Mutmach-Sätze first (user request, 8 December 2026): moved here from their own line in the book, as three
            cards opening the song, reading aloud or the poster. */}
        <section className="prn-sheet" data-sheet={ENCOURAGE_SHEET}>
          <div className="prn-sheet-head">
            <h2 className="prn-sheet-title">{t(ENCOURAGE_TITLE)}</h2>
          </div>
          <EncourageChoices />
        </section>
        <LazyPictures value>
          {SHOWN.map((sheet) => (
            <section key={sheet.id} className="prn-sheet" data-sheet={sheet.id}>
              <div className="prn-sheet-head">
                <h2 className="prn-sheet-title">{w(sheet.title)}</h2>
                <button type="button" className="prn-print-button" onClick={() => print(sheet.id)}>
                  <span aria-hidden="true">🖨️</span> {printLabel}
                  <span className="prn-print-count">{pageCount(sheet)} × A4</span>
                </button>
              </div>
              <div className="prn-sheet-pages">
                <SheetPages sheet={sheet} />
              </div>
            </section>
          ))}
        </LazyPictures>
      </div>
      <FeedbackLayer effects={effects} />
      <PrintRoot className="prn-print-root">
        {printed.map((sheet) => (
          <SheetPages key={sheet.id} sheet={sheet} />
        ))}
      </PrintRoot>
      {/* @page can only be set by a stylesheet; this one comes and goes with the game. */}
      <style>{"@page { size: A4 portrait; margin: 0; }"}</style>
    </div>
  );
}
