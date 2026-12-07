import { type CSSProperties, type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Choice, SettingsGroup } from "@/components/SettingControls";
import { type EnglishFirst, useAppLanguage, useT } from "@/lib/language";
import { type Theme, themeVars } from "./catalog";
import { DoorScale, useBesideDoor } from "./DoorScale";
import {
  blurriest,
  CUSTOM_POSTER,
  largestSharp,
  layoutSize,
  type PosterFormat,
  type PosterOptions,
  type PosterPicture,
  type PosterUnit,
  type PosterUse,
  posterFormat,
  posterPx,
  posterSize,
  posterUnit,
} from "./poster";

/** Another chart that may share the poster (T-39): the routine goes on top, the chart of stars below. */
export interface PosterCompanion {
  id: string;
  /** Its name, as on its tab. */
  label: string;
  /** A routine of cards („plan“) or a chart of stars („board“: a board, or a plan with a Zähler). */
  kind: "board" | "plan";
  /** Its sheet on paper, laid out for `aspect` (width / height). */
  sheet: (aspect: number) => ReactNode;
}

/** Under the size choice: what each size is good for. */
const FORMAT_USE: Record<PosterUse, EnglishFirst> = {
  small: {
    en: "Small – a day plan on the door.",
    de: "Klein – ein Tagesplan an der Tür.",
    zh: "小号——贴在门上的一日计划。",
    hi: "छोटा – दरवाज़े पर दिन की योजना।",
    es: "Pequeño: un plan del día en la puerta.",
    ar: "صغير – خطة يوم على الباب.",
    ru: "Маленький – план дня на двери.",
  },
  standard: {
    en: "Standard – a week.",
    de: "Standard – eine Woche.",
    zh: "标准——一周。",
    hi: "सामान्य – एक हफ़्ता।",
    es: "Estándar: una semana.",
    ar: "قياسي – أسبوع.",
    ru: "Стандарт – неделя.",
  },
  large: {
    en: "Large – a month, or a plan and a chart together.",
    de: "Groß – ein Monat, oder Plan und Tafel zusammen.",
    zh: "大号——一个月，或者把计划和奖励表放在一起。",
    hi: "बड़ा – एक महीना, या योजना और चार्ट एक साथ।",
    es: "Grande: un mes, o un plan y una tabla juntos.",
    ar: "كبير – شهر، أو خطة ولوحة معًا.",
    ru: "Большой – месяц или план и таблица вместе.",
  },
  row: {
    en: "Panorama – the day as one long row, above the bed, in the hall or by the coat hooks at the child’s height.",
    de: "Panorama – der Tag in einer langen Reihe, über dem Bett, im Flur oder an der Garderobe auf Kinderhöhe.",
    zh: "全景——一整天排成长长的一行，挂在床头上方、走廊里或衣帽架旁孩子的高度。",
    hi: "पैनोरमा – पूरा दिन एक लंबी पंक्ति में, बिस्तर के ऊपर, गलियारे में या खूँटियों के पास बच्चे की ऊँचाई पर।",
    es: "Panorámico: el día en una larga fila, sobre la cama, en el pasillo o junto al perchero, a la altura de su peque.",
    ar: "بانوراما – اليوم في صف طويل، فوق السرير أو في الممر أو عند المشجب بارتفاع الطفل.",
    ru: "Панорама – день одной длинной полосой, над кроватью, в коридоре или у вешалки на уровне ребёнка.",
  },
  rows: {
    en: "Panorama – morning and evening as two long rows, one above the other.",
    de: "Panorama – Früh und Abend als zwei lange Reihen übereinander.",
    zh: "全景——早上和晚上排成上下两长行。",
    hi: "पैनोरमा – सुबह और शाम दो लंबी पंक्तियों में, एक के ऊपर एक।",
    es: "Panorámico: mañana y noche en dos largas filas, una sobre otra.",
    ar: "بانوراما – الصباح والمساء في صفين طويلين واحدًا فوق الآخر.",
    ru: "Панорама – утро и вечер двумя длинными рядами друг над другом.",
  },
  square: {
    en: "Square – the way winds across the whole picture, with no empty strip.",
    de: "Quadratisch – der Weg schlängelt sich über das ganze Bild, ohne leeren Streifen.",
    zh: "正方形——小路蜿蜒铺满整张图，没有空白条。",
    hi: "चौकोर – रास्ता पूरी तस्वीर में घूमता है, कोई खाली पट्टी नहीं।",
    es: "Cuadrado: el camino serpentea por toda la imagen, sin franjas vacías.",
    ar: "مربع – يتعرّج الطريق على الصورة كلها بلا شريط فارغ.",
    ru: "Квадрат – дорожка вьётся по всей картинке, без пустой полосы.",
  },
  custom: {
    en: "Exactly the size your photo service offers.",
    de: "Genau die Größe, die Ihr Fotoservice anbietet.",
    zh: "正好是您的冲印服务提供的尺寸。",
    hi: "ठीक वही साइज़ जो आपकी फ़ोटो सेवा देती है।",
    es: "Justo el tamaño que ofrece su servicio de fotos.",
    ar: "المقاس نفسه الذي تقدّمه خدمة الصور لديكم.",
    ru: "Ровно тот размер, который предлагает ваш фотосервис.",
  },
};

/** „💾 Speichern“. */
const SAVE: EnglishFirst = { en: "Save", de: "Speichern", zh: "保存", hi: "सेव करें", es: "Guardar", ar: "حفظ", ru: "Сохранить" };
/** „📤 Teilen“. */
const SHARE: EnglishFirst = { en: "Share", de: "Teilen", zh: "分享", hi: "शेयर करें", es: "Compartir", ar: "مشاركة", ru: "Поделиться" };
/** What a tap on the door or the preview does. */
const SHOW_BIG: EnglishFirst = {
  en: "Show the poster big",
  de: "Poster groß anzeigen",
  zh: "放大查看海报",
  hi: "पोस्टर बड़ा दिखाएँ",
  es: "Ver el póster en grande",
  ar: "عرض الملصق كبيرًا",
  ru: "Показать постер крупно",
};
const CLOSE: EnglishFirst = { en: "Close", de: "Schließen", zh: "关闭", hi: "बंद करें", es: "Cerrar", ar: "إغلاق", ru: "Закрыть" };

/** How the visitor's photo services measure posters: inches in the United States and Canada, else centimetres. */
export function usePosterUnit(): PosterUnit {
  const { id } = useAppLanguage();
  // A browser (or a test's stand-in) may name no language at all.
  const languages = typeof navigator === "undefined" ? [] : (navigator.languages ?? [navigator.language]);
  return posterUnit(languages.filter(Boolean), id);
}

/** A poster size as shops write it: „30 × 40 cm“, „11 × 14″“. */
function useSizeName() {
  const t = useT();
  const cm = t({ en: "cm", de: "cm", zh: "厘米", hi: "सेमी", es: "cm", ar: "سم", ru: "см" });
  return (f: PosterFormat) => (f.unit === "in" ? `${f.name}″` : `${f.name} ${cm}`);
}

/** The poster drawn and ready to save: its JPG, an address for it, and the pictures measured on it. */
interface Drawn {
  blob: Blob;
  url: string;
  /** What was drawn, to tell a stale picture from the one asked for. */
  key: string;
  pictures: PosterPicture[];
}

/**
 * The whole chart as one photo poster (T-32): the grown-up picks a size their photo service prints – or types its own
 * (user request, 7 December 2026) –, lying or standing, sees the poster big as it will come with „Speichern“ and
 * „Teilen“ on its foot, and beside the choices a door with the poster at true size (T-38), whose tap shows the poster
 * big. The sheet fills the poster to its edges: no margin and no trim line (same request: „kein klassisches
 * Druckprojekt“). The very sheet of the screen and the A4 print is drawn – laid out on a box of the poster's shape, then
 * painted onto a canvas at the format's pixels – so the poster never has a layout of its own.
 */
export function PosterPrint({
  formats,
  theme,
  name,
  sheet,
  companions = [],
  plan = false,
  options,
  onChange,
}: {
  /** The sizes this chart may have (`posterFormatsFor`). */
  formats: PosterFormat[];
  theme: Theme;
  /** The start of the file name („tagesplan-poster“). */
  name: string;
  /** The chart's sheet on paper, laid out for `aspect` (width / height). */
  sheet: (aspect: number) => ReactNode;
  /** Charts of the other kind that may share the big poster (T-39). */
  companions?: PosterCompanion[];
  /** This chart is a routine without stars (it goes on top of a chart of stars). */
  plan?: boolean;
  options: PosterOptions;
  onChange: (patch: PosterOptions) => void;
}) {
  const t = useT();
  const sizeName = useSizeName();
  const format = posterFormat(formats, options);
  const companion = format.companion ? companions.find((c) => c.id === options.companion) : undefined;
  const big = formats.find((f) => f.companion);
  // Two charts stand one over the other: the poster stands. Otherwise as the grown-up turned it, lying by default.
  const turnable = format.shape === "standard" && !companion;
  const turn = companion ? "portrait" : (options.turn ?? "landscape");
  const real = posterSize(format, turn);
  const layout = layoutSize(format, turn);
  // Room for the heading and the goal, as on A4: what a collecting way's path and the plan's cards fit into.
  const aspectOf = (height: number) => layout.width / Math.max(20, height - 40);
  const besideDoor = useBesideDoor();
  const [shownBig, setShownBig] = useState(false);

  const own = sheet(aspectOf(companion ? (layout.height - COMPANION_GAP) / 2 : layout.height));
  const other = companion?.sheet(aspectOf((layout.height - COMPANION_GAP) / 2));
  // The routine goes on top, the chart of stars below (T-39); two of a kind keep this one on top.
  const sheets = companion ? (!plan && companion.kind === "plan" ? [other, own] : [own, other]) : [own];

  const key = JSON.stringify([format.id, format.short, format.long, turn, companion?.id ?? "", theme.id]);
  const page = useRef<HTMLDivElement>(null);
  const drawn = useDrawn(page, key, format, real);
  const ready = drawn?.key === key;
  const soft = drawn ? blurriest(drawn.pictures, format, turn) : undefined;
  const better = drawn && soft ? largestSharp(drawn.pictures, formats, format, turn) : undefined;
  const file = `${name}-${format.id === CUSTOM_POSTER ? format.name.replace(/ × /, "x") : format.id}.jpg`;
  const posterAlt = t({ en: "The poster", de: "Das Poster", zh: "海报", hi: "पोस्टर", es: "El póster", ar: "الملصق", ru: "Постер" });

  return (
    <SettingsGroup
      title={`🖼️ ${t({
        en: "As a photo poster",
        de: "Als Fotoposter",
        zh: "做成照片海报",
        hi: "फ़ोटो पोस्टर के रूप में",
        es: "Como póster fotográfico",
        ar: "كملصق صور",
        ru: "Фотопостером",
      })}`}
    >
      <div className="rw-poster-size">
        <div className="rw-poster-choices">
          <Choice
            label={t({
              en: "Poster size",
              de: "Postergröße",
              zh: "海报尺寸",
              hi: "पोस्टर का साइज़",
              es: "Tamaño del póster",
              ar: "مقاس الملصق",
              ru: "Размер постера",
            })}
            value={format.id}
            onChange={(poster) => onChange({ poster })}
            options={[
              ...formats.map((f) => ({ value: f.id, label: sizeName(f) })),
              {
                value: CUSTOM_POSTER,
                label: t({ en: "Own size", de: "Eigene Größe", zh: "自定义尺寸", hi: "अपना साइज़", es: "Tamaño propio", ar: "مقاس خاص", ru: "Свой размер" }),
              },
            ]}
          />
          {format.id === CUSTOM_POSTER && <OwnSize key={turn} format={format} turn={turn} onChange={onChange} />}
          <p className="setting-note">{t(FORMAT_USE[format.use])}</p>
          {turnable && (
            <Choice
              label={t({ en: "Orientation", de: "Format", zh: "方向", hi: "दिशा", es: "Orientación", ar: "الاتجاه", ru: "Ориентация" })}
              value={turn}
              onChange={(value) => onChange({ turn: value })}
              options={[
                { value: "landscape", label: t({ en: "Landscape", de: "Quer", zh: "横版", hi: "लेटा", es: "Horizontal", ar: "عرضي", ru: "Горизонтально" }) },
                { value: "portrait", label: t({ en: "Portrait", de: "Hoch", zh: "竖版", hi: "खड़ा", es: "Vertical", ar: "طولي", ru: "Вертикально" }) },
              ]}
            />
          )}
          {companions.length > 0 && format.companion && (
            <Choice
              label={t({
                en: "On the same poster",
                de: "Auf dasselbe Poster",
                zh: "放在同一张海报上",
                hi: "उसी पोस्टर पर",
                es: "En el mismo póster",
                ar: "على الملصق نفسه",
                ru: "На тот же постер",
              })}
              value={companion?.id ?? ""}
              onChange={(id) => onChange({ companion: id || undefined })}
              options={[
                {
                  value: "",
                  label: t({ en: "Only this one", de: "Nur diese", zh: "只有这一张", hi: "सिर्फ़ यही", es: "Solo esta", ar: "هذه فقط", ru: "Только эта" }),
                },
                ...companions.map((c) => ({ value: c.id, label: `＋ ${c.label}` })),
              ]}
            />
          )}
          {companions.length > 0 && !format.companion && big && (
            <p className="setting-note">
              {t({
                en: `On ${sizeName(big)} a plan and a chart fit on one poster together.`,
                de: `Auf ${sizeName(big)} passen Plan und Tafel zusammen auf ein Poster.`,
                zh: `${sizeName(big)} 的海报上可以同时放下计划和奖励表。`,
                hi: `${sizeName(big)} पर योजना और चार्ट एक साथ एक पोस्टर पर आ जाते हैं।`,
                es: `En ${sizeName(big)} caben juntos un plan y una tabla en un póster.`,
                ar: `على مقاس ${sizeName(big)} تتسع الخطة واللوحة معًا لملصق واحد.`,
                ru: `На ${sizeName(big)} план и таблица помещаются на один постер.`,
              })}
            </p>
          )}
        </div>
        <DoorScale
          width={real.width / 10}
          height={real.height / 10}
          picture={drawn?.url}
          paper={theme.paper}
          ink={theme.ink}
          label={besideDoor(sizeName(format))}
          onOpen={drawn ? () => setShownBig(true) : undefined}
          openLabel={t(SHOW_BIG)}
        />
      </div>
      {soft && (
        <p className="rw-poster-warning" role="status">
          ⚠️{" "}
          {better
            ? t({
                en: `${soft.photo ? "The photo" : "A picture"} will be blurry at ${sizeName(format)} – ${sizeName(better)} stays sharp.`,
                de: `${soft.photo ? "Das Foto" : "Ein Bild"} wird bei ${sizeName(format)} unscharf – ${sizeName(better)} passt.`,
                zh: `${soft.photo ? "照片" : "有一张图片"}在 ${sizeName(format)} 上会模糊——${sizeName(better)} 仍然清晰。`,
                hi: `${sizeName(format)} पर ${soft.photo ? "फ़ोटो" : "एक तस्वीर"} धुंधली होगी – ${sizeName(better)} पर साफ़ रहेगी।`,
                es: `${soft.photo ? "La foto" : "Una imagen"} saldrá borrosa en ${sizeName(format)}; en ${sizeName(better)} queda nítida.`,
                ar: `${soft.photo ? "ستكون الصورة الشخصية" : "ستكون إحدى الصور"} غير واضحة على ${sizeName(format)} – أما ${sizeName(better)} فيبقى واضحًا.`,
                ru: `${soft.photo ? "Фото" : "Одна из картинок"} будет нечётким на ${sizeName(format)} – на ${sizeName(better)} всё резко.`,
              })
            : t({
                en: `${soft.photo ? "The photo" : "A picture"} is too small to be sharp on a poster – choose a bigger one, or leave it out.`,
                de: `${soft.photo ? "Das Foto" : "Ein Bild"} ist für ein Poster zu klein, um scharf zu sein – nehmen Sie ein größeres oder lassen Sie es weg.`,
                zh: `${soft.photo ? "照片" : "有一张图片"}太小，印成海报会模糊——请换一张更大的，或者去掉它。`,
                hi: `${soft.photo ? "फ़ोटो" : "एक तस्वीर"} पोस्टर पर साफ़ दिखने के लिए बहुत छोटी है – बड़ी चुनें या हटा दें।`,
                es: `${soft.photo ? "La foto" : "Una imagen"} es demasiado pequeña para salir nítida en un póster: elija una más grande o quítela.`,
                ar: `${soft.photo ? "الصورة الشخصية" : "إحدى الصور"} أصغر من أن تبدو واضحة على ملصق – اختاروا صورة أكبر أو احذفوها.`,
                ru: `${soft.photo ? "Фото" : "Одна из картинок"} слишком маленькое для чёткого постера – выберите побольше или уберите его.`,
              })}
        </p>
      )}
      {/* The preview big, with what is done with it hanging right on its foot (user request, 7 December 2026). */}
      <figure className="rw-poster-figure" style={{ "--rw-poster-ratio": real.width / real.height } as CSSProperties}>
        <div className="rw-poster-frame" style={{ aspectRatio: `${real.width} / ${real.height}` }}>
          {drawn && (
            <button type="button" className="rw-poster-open" onClick={() => setShownBig(true)} title={t(SHOW_BIG)} aria-label={t(SHOW_BIG)}>
              <img src={drawn.url} alt={posterAlt} />
            </button>
          )}
          {!ready && (
            <span className="rw-poster-busy">
              {t({
                en: "Drawing the poster …",
                de: "Das Poster wird gezeichnet …",
                zh: "正在绘制海报……",
                hi: "पोस्टर बन रहा है …",
                es: "Dibujando el póster…",
                ar: "يُرسم الملصق …",
                ru: "Рисуем постер …",
              })}
            </span>
          )}
        </div>
        {ready && drawn && (
          <figcaption className="rw-poster-buttons">
            <a className="rw-photo-button" href={drawn.url} download={file}>
              💾 {t(SAVE)}
            </a>
            {canShare(drawn.blob) && (
              <button type="button" className="rw-photo-button" onClick={() => share(drawn.blob, file)}>
                📤 {t(SHARE)}
              </button>
            )}
          </figcaption>
        )}
      </figure>
      {shownBig && drawn && <BigPoster url={drawn.url} alt={posterAlt} onClose={() => setShownBig(false)} />}
      {createPortal(
        <div className="rw-poster-stage" aria-hidden>
          <div
            ref={page}
            className="rw-page rw-poster"
            style={{ width: `${layout.width}mm`, height: `${layout.height}mm`, padding: 0, ...themeVars(theme) } as CSSProperties}
          >
            <div className="rw-poster-sheets">
              {sheets.map((s, i) => (
                <div key={i} className="rw-poster-sheet">
                  {s}
                </div>
              ))}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </SettingsGroup>
  );
}

/** The room between two charts on one poster, in the layout's millimetres (`.rw-poster-sheets`' gap). */
const COMPANION_GAP = 6;

/**
 * The grown-up's own size: width and height typed in the country's unit, kept as millimetres – the longer side lying
 * along the width turns the poster to „Quer“, so what was typed is what comes.
 */
function OwnSize({ format, turn, onChange }: { format: PosterFormat; turn: "landscape" | "portrait"; onChange: (patch: PosterOptions) => void }) {
  const t = useT();
  const per = format.unit === "in" ? 25.4 : 10;
  const shown = (mm: number) => String(Math.round((mm / per) * 10) / 10);
  const [sides, setSides] = useState(() => (turn === "landscape" ? [shown(format.long), shown(format.short)] : [shown(format.short), shown(format.long)]));
  const unit = format.unit === "in" ? "″" : t({ en: "cm", de: "cm", zh: "厘米", hi: "सेमी", es: "cm", ar: "سم", ru: "см" });
  const change = (i: number, value: string) => {
    const next = i === 0 ? [value, sides[1]] : [sides[0], value];
    setSides(next);
    const [width, height] = next.map((v) => Number.parseFloat(v.replace(",", ".")) * per);
    if (width > 0 && height > 0)
      onChange({ custom: { short: Math.min(width, height), long: Math.max(width, height) }, turn: width >= height ? "landscape" : "portrait" });
  };
  const names = [
    t({ en: "Width", de: "Breite", zh: "宽", hi: "चौड़ाई", es: "Ancho", ar: "العرض", ru: "Ширина" }),
    t({ en: "Height", de: "Höhe", zh: "高", hi: "ऊँचाई", es: "Alto", ar: "الارتفاع", ru: "Высота" }),
  ];
  return (
    <div className="rw-poster-own">
      {sides.map((value, i) => (
        <label key={names[i]}>
          <span>{names[i]}</span>
          <input type="number" inputMode="decimal" min={1} step="any" value={value} onChange={(event) => change(i, event.target.value)} />
          <span>{unit}</span>
        </label>
      ))}
    </div>
  );
}

/** The poster as big as the screen, closed by ✕, Esc or a tap anywhere. */
function BigPoster({ url, alt, onClose }: { url: string; alt: string; onClose: () => void }) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: a tap anywhere closes it; Esc does the same
    <dialog ref={ref} className="rw-poster-big" onClose={onClose} onClick={() => ref.current?.close()}>
      <img src={url} alt={alt} />
      <button type="button" className="rw-poster-big-close" aria-label={t(CLOSE)} title={t(CLOSE)}>
        ✕
      </button>
    </dialog>
  );
}

/** How long the sheet must stay unchanged before it is drawn: the child's photo comes from IndexedDB a moment after it. */
const SETTLE_MS = 500;

/**
 * The poster drawn from the hidden sheet whenever what it shows changes: once the sheet has stood still for
 * `SETTLE_MS` (any change in it – a card, the photo arriving – waits again) and its pictures and fonts are there, it is
 * painted onto a canvas of the format's pixels (html-to-image, loaded only here) and saved as JPG.
 */
function useDrawn(page: RefObject<HTMLDivElement | null>, key: string, format: PosterFormat, real: { width: number; height: number }): Drawn | undefined {
  const [drawn, setDrawn] = useState<Drawn>();
  const last = useRef<string>("");
  useEffect(() => {
    const node = page.current;
    if (!node) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let run = 0;
    const draw = async () => {
      const mine = ++run;
      await document.fonts.ready;
      const images = [...node.querySelectorAll("img")];
      await Promise.all(images.map((img) => img.decode().catch(() => undefined)));
      if (cancelled || mine !== run) return;
      const box = node.getBoundingClientRect();
      const pictures = images.flatMap((img): PosterPicture[] => {
        const r = img.getBoundingClientRect();
        if (!img.naturalWidth || !r.width) return [];
        // An object-fit: contain picture fills its box only one way round.
        const shown = Math.min(r.width, (r.height * img.naturalWidth) / img.naturalHeight);
        return [{ px: img.naturalWidth, share: shown / box.width, photo: !!img.closest(".rw-portrait") }];
      });
      const { toCanvas } = await import("html-to-image");
      const options = {
        width: box.width,
        height: box.height,
        canvasWidth: posterPx(real.width, format.dpi),
        canvasHeight: posterPx(real.height, format.dpi),
        pixelRatio: 1,
        skipAutoScale: true,
        backgroundColor: "#ffffff",
      };
      try {
        // Safari leaves out pictures on the first drawing of a page: draw it once more there.
        const restore = inlineSvgStyles(node);
        let canvas: HTMLCanvasElement;
        try {
          if (/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) await toCanvas(node, options);
          canvas = await toCanvas(node, options);
        } finally {
          restore();
        }
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
        if (!blob || cancelled || mine !== run) return;
        const url = URL.createObjectURL(blob);
        if (last.current) URL.revokeObjectURL(last.current);
        last.current = url;
        setDrawn({ blob, url, key, pictures });
      } catch {
        // A canvas too big for this device: the size choice stays, and the A4 print still works.
      }
    };
    const settle = () => {
      clearTimeout(timer);
      timer = setTimeout(draw, SETTLE_MS);
    };
    // The sheet changes with the chart and its photo: draw again once it has stood still.
    // Its own copying of styles onto the svgs (inlineSvgStyles) is no change of the sheet.
    const observer = new MutationObserver((records) => {
      if (records.some((r) => !(r.attributeName === "style" && r.target instanceof SVGElement && r.target.ownerSVGElement))) settle();
    });
    observer.observe(node, { subtree: true, childList: true, attributes: true, characterData: true });
    settle();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [key, page, format.dpi, real.width, real.height]);
  // The last picture goes with the panel.
  useEffect(
    () => () => {
      if (last.current) URL.revokeObjectURL(last.current);
    },
    [],
  );
  return drawn;
}

/** What an svg's shapes take from the stylesheet and must keep on the poster. */
const SVG_STYLES = [
  "fill",
  "fill-opacity",
  "fill-rule",
  "stroke",
  "stroke-width",
  "stroke-dasharray",
  "stroke-dashoffset",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-opacity",
  "opacity",
  "color",
  "vector-effect",
  "visibility",
  "display",
  "transform",
  "transform-origin",
  "transform-box",
  "font-family",
  "font-size",
  "font-weight",
  "text-anchor",
  "dominant-baseline",
  "stop-color",
  "stop-opacity",
  "paint-order",
  "filter",
];

/**
 * html-to-image copies the computed style of every element but an svg's children, which it copies as they are: a
 * shape styled by a class (the dotted way of a collecting board, `fill: none`) came out black and without its line.
 * So the stylesheet's values are written onto them for the drawing, and taken off again afterwards.
 */
function inlineSvgStyles(root: HTMLElement): () => void {
  const shapes = [...root.querySelectorAll("svg *")].filter((el): el is SVGElement => el instanceof SVGElement);
  const before = shapes.map((el) => el.getAttribute("style"));
  const computed = shapes.map((el) => getComputedStyle(el));
  const values = computed.map((style) => SVG_STYLES.map((name) => [name, style.getPropertyValue(name)] as const));
  shapes.forEach((el, i) => {
    for (const [name, value] of values[i]) if (value && !(name === "transform" && value === "none")) el.style.setProperty(name, value);
  });
  return () =>
    shapes.forEach((el, i) => {
      const style = before[i];
      if (style === null) el.removeAttribute("style");
      else el.setAttribute("style", style);
    });
}

/**
 * From the photo service's offer to the poster on the wall (T-32, T-34), four short steps. It stands at the top of the
 * print step, before the sizes (user request, 7 December 2026: one first checks what one's photo service prints, then
 * knows what to pick), and says only what is needed (same day: „so kurz wie möglich“). How the poster is finished and
 * used stands once, in the ideas beside it (`PrintTips`), never here.
 */
export function PosterGuide() {
  const t = useT();
  const steps: { emoji: string; title: string; text: string }[] = [
    {
      emoji: "🔎",
      title: t({
        en: "Check your photo service",
        de: "Fotoservice prüfen",
        zh: "查看冲印服务",
        hi: "फ़ोटो सेवा देखें",
        es: "Consulte su servicio de fotos",
        ar: "تحقّقوا من خدمة الصور",
        ru: "Проверьте фотосервис",
      }),
      text: t({
        en: "Which sizes and materials does it offer?",
        de: "Welche Größen und Materialien gibt es?",
        zh: "它提供哪些尺寸和材质？",
        hi: "कौन-से साइज़ और मटीरियल मिलते हैं?",
        es: "¿Qué tamaños y materiales ofrece?",
        ar: "ما المقاسات والمواد المتاحة؟",
        ru: "Какие размеры и материалы есть?",
      }),
    },
    {
      emoji: "📐",
      title: t({
        en: "Pick the same size",
        de: "Dieselbe Größe wählen",
        zh: "选择相同尺寸",
        hi: "वही साइज़ चुनें",
        es: "Elija el mismo tamaño",
        ar: "اختاروا المقاس نفسه",
        ru: "Выберите тот же размер",
      }),
      text: t({
        en: "Below – or enter your own.",
        de: "Unten – oder eine eigene eingeben.",
        zh: "在下方选择，或输入自定义尺寸。",
        hi: "नीचे – या अपना साइज़ लिखें।",
        es: "Abajo, o escriba uno propio.",
        ar: "في الأسفل – أو أدخلوا مقاسًا خاصًا.",
        ru: "Ниже – или введите свой.",
      }),
    },
    {
      emoji: "💾",
      title: t({
        en: "Save or share",
        de: "Speichern oder teilen",
        zh: "保存或分享",
        hi: "सेव या शेयर करें",
        es: "Guarde o comparta",
        ar: "احفظوا أو شاركوا",
        ru: "Сохраните или отправьте",
      }),
      text: t({
        en: "A JPG in exactly the poster’s shape.",
        de: "Ein JPG genau im Format des Posters.",
        zh: "完全符合海报比例的 JPG。",
        hi: "पोस्टर के ठीक आकार में एक JPG।",
        es: "Un JPG con la forma exacta del póster.",
        ar: "ملف JPG بشكل الملصق تمامًا.",
        ru: "JPG точно в форме постера.",
      }),
    },
    {
      emoji: "🛒",
      title: t({ en: "Order", de: "Bestellen", zh: "下单", hi: "ऑर्डर करें", es: "Pídalo", ar: "اطلبوه", ru: "Закажите" }),
      text: t({
        en: "Matte, “whole picture”, no border.",
        de: "Matt, „ganzes Bild“, ohne Rand.",
        zh: "哑光、“完整图片”、无边框。",
        hi: "मैट, „पूरी तस्वीर“, बिना किनारे।",
        es: "Mate, «imagen completa», sin borde.",
        ar: "مطفأ، «الصورة كاملة»، بلا حافة.",
        ru: "Матовый, «изображение целиком», без полей.",
      }),
    },
  ];
  return (
    <details className="rw-photo-guide" open>
      <summary>
        🖼️{" "}
        {t({
          en: "Guide: from picture to poster on the wall",
          de: "Anleitung: vom Bild zum Poster an der Wand",
          zh: "说明：从图片到墙上的海报",
          hi: "गाइड: तस्वीर से दीवार पर पोस्टर तक",
          es: "Guía: de la imagen al póster en la pared",
          ar: "دليل: من الصورة إلى الملصق على الجدار",
          ru: "Инструкция: от картинки до постера на стене",
        })}
      </summary>
      <ol>
        {steps.map((step, i) => (
          <li key={step.emoji}>
            <span className="rw-photo-step" aria-hidden>
              <span className="rw-photo-step-emoji">{step.emoji}</span>
              <span className="rw-photo-step-number">{i + 1}</span>
            </span>
            <span>
              <strong>{step.title}</strong>
              <span>{step.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </details>
  );
}

/** Phones can hand a picture straight to the photo app or a photo service's app. */
function canShare(blob: Blob) {
  try {
    return typeof navigator.canShare === "function" && navigator.canShare({ files: [new File([blob], "poster.jpg", { type: "image/jpeg" })] });
  } catch {
    return false;
  }
}

async function share(blob: Blob, name: string) {
  try {
    await navigator.share({ files: [new File([blob], name, { type: "image/jpeg" })] });
  } catch {
    // The grown-up closed the share sheet: nothing to do.
  }
}
