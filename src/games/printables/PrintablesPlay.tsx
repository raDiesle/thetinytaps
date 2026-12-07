import { type PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { useInnerBack } from "@/components/GameShell";
import { PlayOptions } from "@/components/PlayOptions";
import { PrintRoot } from "@/components/PrintRoot";
import { Choice, SettingsGroup } from "@/components/SettingControls";
import { FeedbackLayer, useTapFeedback } from "@/components/TapFeedback";
import { useT } from "@/lib/language";
import { turnPageWith } from "@/lib/look";
import { stepInAddress, useStepAddress } from "@/lib/stepAddress";
import { screenTap } from "@/lib/tapGuard";
import { Picture, SheetPages } from "./pages";
import type { PrintablesSettings, View } from "./settings";
import type { Sheet } from "./sheets";
import { useWords } from "./words";

/**
 * One sheet of „Zum Ausdrucken“ on the screen. As pictures (for the child): its tiles, each a picture with its words; a
 * tap turns the page to it shown big with the small line for grown-ups under it, a tap on the big picture on to the
 * next, the corner back to all of them. As pages (for grown-ups, behind ⚙️): the A4 pages as they are printed, to
 * scroll through. The parents' page (P-05) is only words, so it always shows as its page. What is printed is
 * `SheetPages` in `PrintRoot`.
 */
export function PrintablesPlay({ sheet, settings, update }: { sheet: Sheet; settings: PrintablesSettings; update: (s: Partial<PrintablesSettings>) => void }) {
  const t = useT();
  const w = useWords();
  const items = sheet.items;
  const asPages = settings.view === "pages" || items.length === 0;
  // A link naming an item (`?seite=cry`) opens it big.
  const [shown, setShown] = useState<number | undefined>(() => {
    const index = items.findIndex((item) => item.id === stepInAddress());
    return index < 0 ? undefined : index;
  });
  const { effects, glow } = useTapFeedback();
  const current = asPages || shown === undefined ? undefined : items[shown];

  useStepAddress(current?.id);
  useInnerBack(current ? () => setShown(undefined) : undefined);

  /** Turns the page to item `index` (wrapping round), forward or back. */
  const show = (index: number, direction: "forward" | "back" = "forward") => {
    const next = (index + items.length) % items.length;
    turnPageWith(direction, () => setShown(next));
  };
  const showRef = useRef(show);
  showRef.current = show;
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const pagesRef = useRef(asPages);
  pagesRef.current = asPages;

  // Keys, as on the poster „Mutmach-Sätze“: ← and ↑ go back, every other key on to the next item.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (pagesRef.current || e.key === "Escape" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!screenTap()) return;
      const at = shownRef.current;
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") showRef.current(at === undefined ? -1 : at - 1, "back");
      else showRef.current(at === undefined ? 0 : at + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const tapped = (e: PointerEvent, index: number) => {
    if (!screenTap()) return;
    glow(e.clientX, e.clientY);
    show(index);
  };

  const printed = useMemo(() => <SheetPages sheet={sheet} />, [sheet]);

  return (
    <div className="prn-play">
      {asPages ? (
        <div className="prn-screen-pages" data-tap-keep>
          <SheetPages sheet={sheet} />
        </div>
      ) : current ? (
        <div className="prn-big">
          <button type="button" className="prn-big-picture" data-tap aria-label={w(current.text)} onPointerDown={(e) => tapped(e, (shown ?? 0) + 1)}>
            <Picture pic={current.pic} className="prn-big-pic" />
          </button>
          <p className="prn-words prn-big-words">{w(current.text)}</p>
          {current.note && <p className="prn-big-note">{w(current.note)}</p>}
        </div>
      ) : (
        <div className="prn-tiles" data-tap-keep>
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className="prn-tile"
              data-tap
              style={{ background: item.wash }}
              aria-label={w(item.text)}
              onPointerDown={(e) => tapped(e, index)}
            >
              <Picture pic={item.pic} className="prn-tile-pic" />
              <p className="prn-words prn-tile-words">{w(item.text)}</p>
            </button>
          ))}
        </div>
      )}
      <FeedbackLayer effects={effects} />
      <PlayOptions
        intro={t({
          en: "Print these pages here",
          de: "Hier drucken Sie diese Seiten",
          zh: "在这里打印这些页面",
          hi: "ये पन्ने यहाँ छापें",
          es: "Aquí puede imprimir estas páginas",
          ar: "اطبعوا هذه الصفحات من هنا",
          ru: "Здесь можно распечатать эти страницы",
        })}
      >
        <SettingsGroup title={t({ en: "Print", de: "Drucken", zh: "打印", hi: "छापें", es: "Imprimir", ar: "الطباعة", ru: "Печать" })}>
          {items.length > 0 && (
            <Choice<View>
              label={t({
                en: "On the screen",
                de: "Auf dem Bildschirm",
                zh: "屏幕上显示",
                hi: "स्क्रीन पर",
                es: "En la pantalla",
                ar: "على الشاشة",
                ru: "На экране",
              })}
              value={settings.view}
              options={[
                { value: "pictures", label: t({ en: "Pictures", de: "Bilder", zh: "图片", hi: "तस्वीरें", es: "Imágenes", ar: "الصور", ru: "Картинки" }) },
                { value: "pages", label: t({ en: "Pages", de: "Seiten", zh: "页面", hi: "पन्ने", es: "Páginas", ar: "الصفحات", ru: "Страницы" }) },
              ]}
              onChange={(view) => update({ view })}
            />
          )}
          <button type="button" className="prn-print-button" onClick={() => window.print()}>
            {t({ en: "Print", de: "Drucken", zh: "打印", hi: "छापें", es: "Imprimir", ar: "اطبع", ru: "Печать" })}
          </button>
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
        </SettingsGroup>
      </PlayOptions>
      <PrintRoot className="prn-print-root">{printed}</PrintRoot>
      {/* @page can only be set by a stylesheet; this one comes and goes with the game. */}
      <style>{"@page { size: A4 portrait; margin: 0; }"}</style>
    </div>
  );
}
