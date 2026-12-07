import { useEffect, useState } from "react";
import { Choice, SettingsGroup } from "@/components/SettingControls";
import { type Localized, useAppLanguage, useT } from "@/lib/language";
import type { Theme } from "./catalog";
import type { CardSize } from "./settings";
import { CARD_SIZES, cardCm, PHOTO_FORMATS, PHOTO_SAFE_MM, type PhotoFormat, type PhotoLayout, photoFormat, photoLayout, photoPx, photoSheets } from "./photo";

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

/**
 * Cards as photo prints: the grown-up picks a photo size every shop has – and for picture cards their size, small,
 * medium or large (user request, 7 December 2026: „biete mehrere Größen an“) –, sees the photos, saves them as JPG (or
 * shares them straight to the photo app or a shop's app on a phone) from a strip on each photo's top edge, and orders
 * them like holiday photos. How, up to the Velcro dots, is the wizard's last step (`PrintGuide`). Used by the Tagesplan
 * (its pictures) and the board (its stars and its task cards).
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
  size,
  onSize,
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
  /** The picture cards' size, where it is chosen here (`CARD_SIZES`: its `min` and `least` stand for those given). */
  size?: CardSize;
  onSize?: (size: CardSize) => void;
}) {
  const t = useT();
  const { speechLang } = useAppLanguage();
  const format = photoFormat(formatId);
  const sizes = onSize ? CARD_SIZES[size ?? "medium"] : { min, least };
  const layout = photoLayout(format, sizes.min, cards.length, sizes.least);
  const perPhoto = layout.cols * layout.rows;
  const photos = useJpegs(cards, format, layout, theme);
  const count = photoSheets(cards, perPhoto).length;
  const cm = cardCm(layout, speechLang);
  const sized = useSized();

  return (
    <SettingsGroup title={title}>
      <Choice
        label={t({ de: "Fotoformat", en: "Photo size", zh: "照片尺寸", hi: "फ़ोटो साइज़", es: "Tamaño de foto", ar: "مقاس الصورة", ru: "Формат фото" })}
        value={format.id}
        onChange={onFormat}
        options={PHOTO_FORMATS.map((f) => ({ value: f.id, label: sized(f) }))}
      />
      {onSize && (
        <Choice
          label={t({
            en: "Card size",
            de: "Kartengröße",
            zh: "卡片大小",
            hi: "कार्ड का साइज़",
            es: "Tamaño de tarjeta",
            ar: "حجم البطاقة",
            ru: "Размер карточек",
          })}
          value={size ?? "medium"}
          onChange={onSize}
          options={[
            { value: "small", label: t({ en: "Small", de: "Klein", zh: "小", hi: "छोटा", es: "Pequeño", ar: "صغير", ru: "Маленькие" }) },
            { value: "medium", label: t({ en: "Medium", de: "Mittel", zh: "中", hi: "मध्यम", es: "Mediano", ar: "متوسط", ru: "Средние" }) },
            { value: "large", label: t({ en: "Large", de: "Groß", zh: "大", hi: "बड़ा", es: "Grande", ar: "كبير", ru: "Большие" }) },
          ]}
        />
      )}
      <p className="setting-note">
        {note} {t(FIT)({ per: perPhoto, cm, size: sized(format), inches: format.inches, count })}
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
 * What the guide says of the photo prints (`PrintGuide`): their size as shops write it and, for picture cards, each
 * card's in cm – the same layout `PhotoPrint` draws.
 */
export function usePhotoFacts(formatId: string | undefined, cards?: { count: number; size?: CardSize }) {
  const { speechLang } = useAppLanguage();
  const sized = useSized();
  const format = photoFormat(formatId);
  const sizes = cards && CARD_SIZES[cards.size ?? "medium"];
  return {
    size: sized(format),
    inches: format.inches,
    cm: cards && sizes ? cardCm(photoLayout(format, sizes.min, cards.count, sizes.least), speechLang) : undefined,
  };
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
 * One photo at 300 dpi: the cards fill it to its edges and touch each other (user request, 7 December 2026: as few
 * cuts as can be – nothing to cut round the outside, and one cut parts two cards without leaving a white edge), each
 * card its paper colour from edge to edge with its frame and picture `PHOTO_SAFE_MM` inside, the cut lines only
 * between them. A place left over on the last photo stays white.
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

  const inset = PHOTO_SAFE_MM * mm;
  const font = getComputedStyle(document.body).getPropertyValue("--font-rounded") || "sans-serif";
  const emojiFont = getComputedStyle(document.body).getPropertyValue("--font-emoji") || "sans-serif";
  cards.forEach((card, i) => {
    const cellX = (i % layout.cols) * cellW;
    const cellY = Math.floor(i / layout.cols) * cellH;
    // The card's paper reaches its cell's edges, so a cut beside the line leaves colour, never white.
    ctx.fillStyle = theme.paper;
    ctx.fillRect(cellX, cellY, cellW, cellH);
    const x = cellX + inset;
    const y = cellY + inset;
    const w = cellW - 2 * inset;
    const h = cellH - 2 * inset;
    const side = Math.min(w, h);
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, side * 0.12);
    ctx.lineWidth = side * 0.035;
    ctx.strokeStyle = theme.main;
    ctx.stroke();

    // The picture in a square above the word (or in the middle without one), as big as the card lets it be.
    const box = card.label ? Math.min(w * 0.82, h * 0.64) : side * 0.8;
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
  });

  // The cuts only between the cards, across the whole photo so a paper cutter can follow them; none at its edges.
  ctx.strokeStyle = CUT;
  ctx.lineWidth = 0.3 * mm;
  ctx.setLineDash([2 * mm, 1.5 * mm]);
  for (let c = 1; c < layout.cols; c++) {
    ctx.beginPath();
    ctx.moveTo(c * cellW, 0);
    ctx.lineTo(c * cellW, canvas.height);
    ctx.stroke();
  }
  for (let r = 1; r < layout.rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * cellH);
    ctx.lineTo(canvas.width, r * cellH);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no jpeg"))), "image/jpeg", 0.92));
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
