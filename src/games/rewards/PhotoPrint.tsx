import { type RefObject, useEffect, useRef, useState } from "react";
import { Choice, SettingsGroup } from "@/components/SettingControls";
import { type Localized, useAppLanguage, useT } from "@/lib/language";
import type { Theme } from "./catalog";
import {
  type CardMm,
  cardCm,
  fitsOn,
  PHOTO_FORMATS,
  PHOTO_SAFE_MM,
  type PhotoFormat,
  type PhotoLayout,
  photoFormatFor,
  photoLayout,
  photoPx,
  photoSheets,
  placeLayout,
} from "./photo";

/** One card on a photo: a picture and, for a plan's step, its name. */
export interface PhotoCard {
  emoji: string;
  /** Drawn instead of the emoji where there is one (`pictures.tsx`). */
  picture?: string;
  /** The picture is the grown-up's own photo (T-13): cut square from its middle with soft corners, never squeezed. */
  photo?: boolean;
  label?: string;
}

/** „💾 Speichern“ under each photo. */
const SAVE: Localized = { de: "Speichern", en: "Save", zh: "保存", hi: "सेव करें", es: "Guardar", ar: "حفظ", ru: "Сохранить" };

/** „Foto 2 von 3“: a photo's alt text. */
const PHOTO_OF: Localized<(n: number, of: number) => string> = {
  de: (n, of) => `Foto ${n} von ${of}`,
  en: (n, of) => `Photo ${n} of ${of}`,
  zh: (n, of) => `第 ${n} 张，共 ${of} 张`,
  hi: (n, of) => `फ़ोटो ${n} / ${of}`,
  es: (n, of) => `Foto ${n} de ${of}`,
  ar: (n, of) => `الصورة ${n} من ${of}`,
  ru: (n, of) => `Фото ${n} из ${of}`,
};

/** The look of the dark lines and words, as on the sheet. */
const INK = "#2a1e5c";
/** The cut lines between the cards: plain on the cards' light paper, yet soft enough not to look like part of a card. */
const CUT = "#9d97b5";

/** Centimetres, as shops write them in each language. */
const CM: Localized = { de: "cm", en: "cm", zh: "厘米", hi: "सेमी", es: "cm", ar: "سم", ru: "см" };

/** A Russian noun after the number `n`: one, few or many. */
const ruPlural = (n: number, one: string, few: string, many: string) => {
  const form = new Intl.PluralRules("ru").select(n);
  return form === "one" ? one : form === "few" ? few : many;
};

/** What fits on one photo and how many photos it takes; sizes come in already written for the language. */
const FIT: Localized<(f: { per: number; cm: string; size: string; inches: string; count: number }) => string> = {
  de: ({ per, cm, size, inches, count }) =>
    `${per} Karten à ${cm} cm passen auf einen Abzug ${size} (im Ausland ${inches}): Sie brauchen ${count === 1 ? "1 Foto" : `${count} Fotos`}.`,
  en: ({ per, cm, size, inches, count }) =>
    `${per} cards of ${cm} cm fit on one ${inches} print (${size}): you need ${count === 1 ? "1 photo" : `${count} photos`}.`,
  zh: ({ per, cm, size, inches, count }) => `一张 ${size}（${inches}）的照片可放 ${per} 张 ${cm} 厘米的卡片：您需要冲印 ${count} 张。`,
  hi: ({ per, cm, size, inches, count }) => `${size} (${inches}) के एक प्रिंट पर ${cm} सेमी के ${per} कार्ड आते हैं: आपको ${count} फ़ोटो चाहिए।`,
  es: ({ per, cm, size, inches, count }) =>
    `En una copia de ${size} (${inches}) caben ${per} tarjetas de ${cm} cm: necesita ${count === 1 ? "1 foto" : `${count} fotos`}.`,
  ar: ({ per, cm, size, inches, count }) => `تتسع صورة مطبوعة بمقاس ${size} (${inches}) لـ ${per} من البطاقات بحجم ${cm} سم. عدد الصور المطلوبة: ${count}.`,
  ru: ({ per, cm, size, inches, count }) =>
    `На один снимок ${size} (${inches}) помещается ${per} ${ruPlural(per, "карточка", "карточки", "карточек")} по ${cm} см: нужно ${count} фото.`,
};

/** That the cards are exactly as big as their places: on the photo poster, or on the sheet printed on A4. */
const SAME_SIZE: Record<"poster" | "sheet", Localized> = {
  poster: {
    en: "Cut out, each card is exactly as big as its place on the photo poster.",
    de: "Ausgeschnitten ist jede Karte genau so groß wie ihr Platz auf dem Fotoposter.",
    zh: "剪下后，每张卡片和照片海报上的位置一样大。",
    hi: "काटने के बाद हर कार्ड फ़ोटो पोस्टर पर अपनी जगह जितना ही बड़ा होता है।",
    es: "Recortada, cada tarjeta mide exactamente lo mismo que su sitio en el póster fotográfico.",
    ar: "بعد القص تكون كل بطاقة بحجم مكانها على الملصق المطبوع تمامًا.",
    ru: "Вырезанная карточка точно такого же размера, как её место на фотопостере.",
  },
  sheet: {
    en: "Cut out, each card is exactly as big as its place on the printed sheet.",
    de: "Ausgeschnitten ist jede Karte genau so groß wie ihr Platz auf dem ausgedruckten Blatt.",
    zh: "剪下后，每张卡片和打印出来的纸上的位置一样大。",
    hi: "काटने के बाद हर कार्ड छपे हुए पन्ने पर अपनी जगह जितना ही बड़ा होता है।",
    es: "Recortada, cada tarjeta mide exactamente lo mismo que su sitio en la hoja impresa.",
    ar: "بعد القص تكون كل بطاقة بحجم مكانها على الورقة المطبوعة تمامًا.",
    ru: "Вырезанная карточка точно такого же размера, как её место на распечатанном листе.",
  },
};

/** While the sheet's card places are still measured. */
const MEASURING: Localized = {
  en: "Measuring the cards’ places on the sheet …",
  de: "Die Plätze der Karten auf dem Blatt werden ausgemessen …",
  zh: "正在测量卡片在纸上的位置……",
  hi: "पन्ने पर कार्ड की जगहें नापी जा रही हैं …",
  es: "Midiendo los sitios de las tarjetas en la hoja …",
  ar: "جارٍ قياس أماكن البطاقات على الورقة …",
  ru: "Измеряем места карточек на листе …",
};

/** The cards' places on the sheet they go onto, measured there (`useCardPlace`): the photo cards take exactly that size. */
export interface CardPlace {
  /** The smallest place in mm; missing while it is still measured. */
  card?: CardMm;
  /** Where the places are: the photo poster or the sheet printed on A4. */
  on: "poster" | "sheet";
}

/**
 * Cards as photo prints: the grown-up picks a photo size every shop has, sees the photos, saves them as JPG (or shares
 * them straight to the photo app or a shop's app on a phone) from a strip on each photo's top edge, and orders them like
 * holiday photos. How, up to the Velcro dots, is the wizard's last step (`PrintGuide`). Used by the Tagesplan (its
 * pictures) and the board (its stars and its task cards). A plan's picture cards have no size to pick: they take exactly
 * the size of their places on the poster or sheet (`place`; user request, 7 December 2026: „die Größe der Bildkarten …
 * genau auf die Größe der Platzhalter“), and only the photo sizes they fit on are offered.
 */
export function PhotoPrint({
  cards,
  min,
  least,
  theme,
  name,
  format: formatId,
  onFormat,
  title,
  note,
  place,
}: {
  cards: PhotoCard[];
  /** The smallest card in mm (`MIN_CARD_MM`, `MIN_STAR_MM`). */
  min: number;
  /** Smaller still, down to this, where that saves a whole photo (`LEAST_CARD_MM`); without it the cards stay at `min`. */
  least?: number;
  theme: Theme;
  /** The start of the file names („tagesplan-karten“). */
  name: string;
  format: string | undefined;
  onFormat: (format: PhotoFormat["id"]) => void;
  title: string;
  /** A line under the size choice: what is on the photos and what for. */
  note: string;
  /** The cards take exactly the size of their places on the sheet; `min` and `least` count only without it. */
  place?: CardPlace;
}) {
  const t = useT();
  const { speechLang } = useAppLanguage();
  const card = place?.card;
  const format = photoFormatFor(formatId, card);
  const layout = card ? placeLayout(format, card) : photoLayout(format, min, cards.length, least);
  const perPhoto = layout.cols * layout.rows;
  const measuring = !!place && !card;
  const photos = useJpegs(measuring ? [] : cards, format, layout, theme);
  const count = photoSheets(cards, perPhoto).length;
  const cm = cardCm(layout, speechLang);
  const sized = useSized();
  // Only the photo sizes the cards fit on (all where none holds them).
  const offered = card && PHOTO_FORMATS.some((f) => fitsOn(f, card)) ? PHOTO_FORMATS.filter((f) => fitsOn(f, card)) : PHOTO_FORMATS;

  return (
    <SettingsGroup title={title}>
      <Choice
        label={t({ de: "Fotoformat", en: "Photo size", zh: "照片尺寸", hi: "फ़ोटो साइज़", es: "Tamaño de foto", ar: "مقاس الصورة", ru: "Формат фото" })}
        value={format.id}
        onChange={onFormat}
        options={offered.map((f) => ({ value: f.id, label: sized(f) }))}
      />
      <p className="setting-note">
        {note} {measuring ? t(MEASURING) : t(FIT)({ per: perPhoto, cm, size: sized(format), inches: format.inches, count })}
        {card && place && ` ${t(SAME_SIZE[place.on])}`}
      </p>
      <div className="rw-photos">
        {photos.map((photo, i) => (
          // „Speichern“ and „Teilen“ on a strip fixed to the photo's top edge (user request, 7 December 2026: „direkt oben
          // am Bild … mehr integriert beim Bild als darunter mit Abstand“).
          <figure key={photo.url} className="rw-photo">
            <figcaption>
              <a className="rw-photo-button" href={photo.url} download={`${name}-${format.id}-${i + 1}.jpg`}>
                💾 {t(SAVE)}
              </a>
              {canShare(photo.blob) && (
                <button type="button" className="rw-photo-button" onClick={() => share(photo.blob, `${name}-${format.id}-${i + 1}.jpg`)}>
                  📤 {t({ de: "Teilen", en: "Share", zh: "分享", hi: "शेयर करें", es: "Compartir", ar: "مشاركة", ru: "Поделиться" })}
                </button>
              )}
            </figcaption>
            <img src={photo.url} alt={t(PHOTO_OF)(i + 1, photos.length)} style={{ aspectRatio: `${format.width} / ${format.height}` }} />
          </figure>
        ))}
      </div>
    </SettingsGroup>
  );
}

/** „10 × 15 cm“ with the language's own centimetres. */
function useSized() {
  const t = useT();
  return (f: PhotoFormat) => f.label.replace("cm", t(CM));
}

/**
 * What the guide says of the photo prints (`PrintGuide`): their size as shops write it and, for picture cards whose
 * places were measured, each card's in cm – the same layout `PhotoPrint` draws.
 */
export function usePhotoFacts(formatId: string | undefined, card?: CardMm) {
  const { speechLang } = useAppLanguage();
  const sized = useSized();
  const format = photoFormatFor(formatId, card);
  return {
    size: sized(format),
    inches: format.inches,
    cm: card ? cardCm(placeLayout(format, card), speechLang) : undefined,
  };
}

/** CSS pixels in a millimetre. */
const PX_PER_MM = 96 / 25.4;

/**
 * The places of a plan's picture cards on its sheet: the cards themselves (never a Countdown's nights or its big day)
 * and the empty frames a „Jetzt“ field's cards go into.
 */
const CARD_PLACES = ".pl-card:not(.pl-night):not(.pl-big-day), .pl-slot > .pl-frame";

/**
 * The smallest card place on the sheets under `root`, in millimetres of the print: each measured against its page
 * (`.rw-page`, whose CSS width is in millimetres), so a preview's zoom changes nothing; `scale` turns the page's
 * millimetres into the print's (a photo poster is laid out smaller than it prints).
 */
export function measureCardPlace(root: ParentNode, scale = 1): CardMm | undefined {
  let least: CardMm | undefined;
  for (const el of root.querySelectorAll<HTMLElement>(CARD_PLACES)) {
    const page = el.closest<HTMLElement>(".rw-page");
    const box = el.getBoundingClientRect();
    const sheet = page?.getBoundingClientRect();
    if (!page || !sheet?.width || !box.width || !box.height) continue;
    const mm = (Number.parseFloat(getComputedStyle(page).width) / PX_PER_MM / sheet.width) * scale;
    const round = (px: number) => Math.round(px * mm * 10) / 10;
    const card = { w: round(box.width), h: round(box.height) };
    if (!least || card.w * card.h < least.w * least.h) least = card;
  }
  return least;
}

/**
 * Tells `onPlace` the card places measured under `root` whenever they change (the sheet laid out anew, a card added, the
 * poster's size or turn), and only then. `again` names what puts another element under `root` (a companion sheet coming).
 */
export function useCardPlace(root: RefObject<HTMLElement | null>, scale: number, onPlace: ((card?: CardMm) => void) | undefined, again = "") {
  const told = useRef(onPlace);
  told.current = onPlace;
  const on = !!onPlace;
  useEffect(() => {
    const node = root.current;
    if (!node || !on) return;
    let last: string | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const measure = () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        await document.fonts.ready;
        const card = measureCardPlace(node, scale);
        const key = JSON.stringify(card ?? null);
        if (key === last) return;
        last = key;
        told.current?.(card);
      }, 150);
    };
    const observer = new MutationObserver(measure);
    observer.observe(node, { subtree: true, childList: true, attributes: true, characterData: true });
    measure();
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [root, scale, on, again]);
}

/** A photo drawn and ready to save: its JPG and an address for it. */
interface Jpeg {
  blob: Blob;
  url: string;
}

/** The photos as JPGs, drawn again when the cards, the size or the colours change. */
function useJpegs(cards: PhotoCard[], format: PhotoFormat, layout: PhotoLayout, theme: Theme): Jpeg[] {
  const [jpegs, setJpegs] = useState<Jpeg[]>([]);
  const key = JSON.stringify([cards, format.id, layout, theme.id]);
  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    (async () => {
      await fontsReady();
      const images = await loadImages(cards);
      const made: Jpeg[] = [];
      for (const sheet of photoSheets(cards, layout.cols * layout.rows)) {
        const blob = await drawPhoto(sheet, images, format, layout, theme);
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        urls.push(url);
        made.push({ blob, url });
      }
      if (!cancelled) setJpegs(made);
    })();
    return () => {
      cancelled = true;
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, [key]);
  return jpegs;
}

/** The app's rounded font, loaded before drawing: a canvas only uses a font that is already there. */
async function fontsReady() {
  try {
    await document.fonts.load(`700 40px "Fredoka Variable"`);
  } catch {
    // Without it the canvas draws the next rounded font of the system.
  }
}

/** The cards' pictures, loaded: a canvas draws only a picture that is there. One that fails is drawn as its emoji. */
async function loadImages(cards: PhotoCard[]): Promise<Map<string, HTMLImageElement>> {
  const urls = [...new Set(cards.flatMap((card) => card.picture ?? []))];
  const loaded = await Promise.all(
    urls.map(async (url) => {
      const image = new Image();
      image.src = url;
      try {
        await image.decode();
        return [[url, image] as const];
      } catch {
        return [];
      }
    }),
  );
  return new Map(loaded.flat());
}

/**
 * One photo at 300 dpi: the cards fill it from its top left corner and touch each other (user request, 7 December 2026:
 * as few cuts as can be – nothing to cut along the photo's edges, and one cut parts two cards without leaving a white
 * edge), each card its paper colour from edge to edge with its frame and picture `PHOTO_SAFE_MM` inside. The cut lines
 * run between the cards and along the grid's far edges where white is left (cards of their places' size seldom fill a
 * photo). A place left over on the last photo stays white; cards of a turned layout are drawn turned by a quarter.
 */
function drawPhoto(cards: PhotoCard[], images: Map<string, HTMLImageElement>, format: PhotoFormat, layout: PhotoLayout, theme: Theme): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = photoPx(format.width);
  canvas.height = photoPx(format.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.reject(new Error("no canvas"));
  const mm = canvas.width / format.width;
  const cellW = layout.w * mm;
  const cellH = layout.h * mm;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  cards.forEach((card, i) => {
    ctx.save();
    ctx.translate((i % layout.cols) * cellW, Math.floor(i / layout.cols) * cellH);
    if (layout.turned) {
      // A quarter turn: the card stands upright in its own frame, its width along the cell's height.
      ctx.translate(cellW, 0);
      ctx.rotate(Math.PI / 2);
    }
    drawCard(ctx, card, images, layout.turned ? cellH : cellW, layout.turned ? cellW : cellH, mm, theme);
    ctx.restore();
  });

  // The cuts across the whole photo so a paper cutter can follow them: between the cards, and at the grid's far edges
  // where white is left; none along the photo's own edges.
  ctx.strokeStyle = CUT;
  ctx.lineWidth = 0.3 * mm;
  ctx.setLineDash([2 * mm, 1.5 * mm]);
  const rest = (cells: number, cell: number, whole: number) => (whole - cells * cell > 0.5 * mm ? cells : cells - 1);
  for (let c = 1; c <= rest(layout.cols, cellW, canvas.width); c++) {
    ctx.beginPath();
    ctx.moveTo(c * cellW, 0);
    ctx.lineTo(c * cellW, canvas.height);
    ctx.stroke();
  }
  for (let r = 1; r <= rest(layout.rows, cellH, canvas.height); r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * cellH);
    ctx.lineTo(canvas.width, r * cellH);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no jpeg"))), "image/jpeg", 0.92));
}

/**
 * One card from (0, 0) to (`cellW`, `cellH`): its paper to the edges, the frame inside, the picture as big as the frame
 * lets it be – above its word where it has one, else filling the card as on the sheet (user request, 7 December 2026:
 * no empty height round a small picture).
 */
function drawCard(
  ctx: CanvasRenderingContext2D,
  card: PhotoCard,
  images: Map<string, HTMLImageElement>,
  cellW: number,
  cellH: number,
  mm: number,
  theme: Theme,
) {
  const inset = PHOTO_SAFE_MM * mm;
  const font = getComputedStyle(document.body).getPropertyValue("--font-rounded") || "sans-serif";
  const emojiFont = getComputedStyle(document.body).getPropertyValue("--font-emoji") || "sans-serif";
  // The card's paper reaches its cell's edges, so a cut beside the line leaves colour, never white.
  ctx.fillStyle = theme.paper;
  ctx.fillRect(0, 0, cellW, cellH);
  const x = inset;
  const y = inset;
  const w = cellW - 2 * inset;
  const h = cellH - 2 * inset;
  const side = Math.min(w, h);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, side * 0.12);
  ctx.lineWidth = side * 0.035;
  ctx.strokeStyle = theme.main;
  ctx.stroke();

  const box = card.label ? Math.min(w * 0.82, h * 0.64) : side * 0.9;
  const left = x + (w - box) / 2;
  const top = card.label ? y + h * 0.07 + (h * 0.64 - box) / 2 : y + (h - box) / 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const image = card.picture ? images.get(card.picture) : undefined;
  if (image && card.photo) {
    // An own photo fills its square, its middle kept, as on the sheet.
    const crop = Math.min(image.naturalWidth, image.naturalHeight);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(left, top, box, box, box * 0.12);
    ctx.clip();
    ctx.drawImage(image, (image.naturalWidth - crop) / 2, (image.naturalHeight - crop) / 2, crop, crop, left, top, box, box);
    ctx.restore();
  } else if (image) {
    const scale = Math.min(box / image.naturalWidth, box / image.naturalHeight);
    const iw = image.naturalWidth * scale;
    const ih = image.naturalHeight * scale;
    ctx.drawImage(image, left + (box - iw) / 2, top + (box - ih) / 2, iw, ih);
  } else {
    ctx.font = `${Math.round(box * 0.78)}px ${emojiFont}`;
    ctx.fillText(card.emoji, x + w / 2, top + box * 0.53);
  }
  if (card.label) {
    // As big as the card's width allows, never bigger than a tenth of it.
    let size = Math.min(side * 0.11, h * 0.13);
    ctx.font = `600 ${size}px ${font}`;
    const width = ctx.measureText(card.label).width;
    if (width > w * 0.86) size *= (w * 0.86) / width;
    ctx.font = `600 ${size}px ${font}`;
    ctx.fillStyle = INK;
    ctx.fillText(card.label, x + w / 2, y + h * 0.85);
  }
}

/** Phones can hand a picture straight to the photo app or a photo shop's app. */
function canShare(blob: Blob) {
  try {
    return typeof navigator.canShare === "function" && navigator.canShare({ files: [new File([blob], "karten.jpg", { type: "image/jpeg" })] });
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
