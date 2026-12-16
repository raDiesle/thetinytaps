import { useEffect, useRef, useState } from "react";
import type { EnglishFirst } from "@/lib/language";
import { FRAME_SHARE, type FrameColor, frameFill, type PhotoFrame, type PhotoSticker } from "./photoEdit";
import { cardPictureUrl, drawShape, loadImage } from "./photoDraw";

// The small drawn choices of an own photo – its frame and its sticker – with their names, for the photo window, the
// sticker's choice on a card (`PhotoOnCard`) and the chart's „Fotorahmen“ in the band of options.

/** The frames' names. */
export const FRAME_NAMES: Record<PhotoFrame, EnglishFirst> = {
  print: { en: "Photo border", de: "Fotorand", zh: "白边相片", hi: "फ़ोटो प्रिंट", es: "Borde blanco", ar: "حافة بيضاء", ru: "Белая кайма" },
  color: { en: "Colour", de: "Farbrahmen", zh: "彩色边框", hi: "रंगीन फ़्रेम", es: "Marco de color", ar: "إطار ملوّن", ru: "Цветная рамка" },
  dots: { en: "Dots", de: "Punkte", zh: "圆点", hi: "बिंदियाँ", es: "Lunares", ar: "نقاط", ru: "Горошек" },
  none: { en: "None", de: "Ohne", zh: "无", hi: "बिना", es: "Sin marco", ar: "بلا إطار", ru: "Без рамки" },
};

/** The stickers' names. */
export const STICKER_NAMES: Record<PhotoSticker, EnglishFirst> = {
  none: { en: "None", de: "Ohne", zh: "无", hi: "बिना", es: "Ninguna", ar: "بلا ملصق", ru: "Без наклейки" },
  card: {
    en: "The card’s picture",
    de: "Bild der Karte",
    zh: "卡片的图",
    hi: "कार्ड का चित्र",
    es: "Dibujo de la tarjeta",
    ar: "رسم البطاقة",
    ru: "Картинка карточки",
  },
  star: { en: "Star", de: "Stern", zh: "星星", hi: "तारा", es: "Estrella", ar: "نجمة", ru: "Звезда" },
  heart: { en: "Heart", de: "Herz", zh: "爱心", hi: "दिल", es: "Corazón", ar: "قلب", ru: "Сердце" },
  sun: { en: "Sun", de: "Sonne", zh: "太阳", hi: "सूरज", es: "Sol", ar: "شمس", ru: "Солнце" },
  moon: { en: "Moon", de: "Mond", zh: "月亮", hi: "चाँद", es: "Luna", ar: "قمر", ru: "Луна" },
};

/** The frame colours' names, for their round buttons' tooltip and what is read out. */
export const FRAME_COLOR_NAMES: Record<FrameColor, EnglishFirst> = {
  sun: { en: "Yellow", de: "Gelb", zh: "黄色", hi: "पीला", es: "Amarillo", ar: "أصفر", ru: "Жёлтый" },
  sky: { en: "Blue", de: "Blau", zh: "蓝色", hi: "नीला", es: "Azul", ar: "أزرق", ru: "Голубой" },
  rose: { en: "Pink", de: "Rosa", zh: "粉色", hi: "गुलाबी", es: "Rosa", ar: "وردي", ru: "Розовый" },
  mint: { en: "Green", de: "Grün", zh: "绿色", hi: "हरा", es: "Verde", ar: "أخضر", ru: "Зелёный" },
  lilac: { en: "Lilac", de: "Flieder", zh: "淡紫色", hi: "बैंगनी", es: "Lila", ar: "ليلكي", ru: "Сиреневый" },
};

/** A small square drawn with a frame, for the frame's choice. */
export function FrameSwatch({ frame, color }: { frame: PhotoFrame; color: FrameColor }) {
  const fill = frameFill(color);
  const inset = FRAME_SHARE[frame] * 40 * 1.6;
  return (
    <svg className="rw-pe-swatch" viewBox="0 0 40 40" aria-hidden>
      <rect x="0" y="0" width="40" height="40" rx="5" fill={frame === "print" || frame === "none" ? "#fff" : fill} stroke="#0002" />
      {frame === "dots" &&
        [5, 15, 25, 35].flatMap((d) => [
          <circle key={`t${d}`} cx={d} cy="3" r="1.3" fill="#fff" />,
          <circle key={`b${d}`} cx={d} cy="37" r="1.3" fill="#fff" />,
          <circle key={`l${d}`} cx="3" cy={d} r="1.3" fill="#fff" />,
          <circle key={`r${d}`} cx="37" cy={d} r="1.3" fill="#fff" />,
        ])}
      <rect x={inset} y={inset} width={40 - 2 * inset} height={40 - 2 * inset} rx={frame === "color" || frame === "dots" ? 2.5 : 0} fill="#8fb9d9" />
      <path d={`M${inset} ${40 - inset} l9 -11 l7 7 l5 -5 l${40 - 2 * inset - 21} 9 z`} fill="#6f9a5d" />
    </svg>
  );
}

/** A small drawn sticker for its choice: the same shapes the photo gets. */
export function StickerSwatch({ sticker, card }: { sticker: PhotoSticker; card: HTMLImageElement | undefined }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;
    c.clearRect(0, 0, 80, 80);
    if (sticker === "none") return;
    c.beginPath();
    c.arc(40, 40, 36, 0, Math.PI * 2);
    c.fillStyle = "#fff";
    c.fill();
    c.strokeStyle = "#0002";
    c.stroke();
    if (sticker === "card" && card) {
      c.save();
      c.beginPath();
      c.arc(40, 40, 32, 0, Math.PI * 2);
      c.clip();
      c.drawImage(card, 8, 8, 64, 64);
      c.restore();
    } else drawShape(c, sticker, 40, 40, 36);
  }, [sticker, card]);
  return sticker === "none" ? <span className="rw-pe-none">∅</span> : <canvas ref={ref} className="rw-pe-swatch" width={80} height={80} />;
}

/** The catalogue card's drawn picture read into an image, for the „card“ sticker; undefined while it loads or where there is none. */
export function useCardImage(card: string | undefined): HTMLImageElement | undefined {
  const url = cardPictureUrl(card);
  const [image, setImage] = useState<{ url: string; image: HTMLImageElement }>();
  useEffect(() => {
    let on = true;
    if (url)
      loadImage(url).then(
        (loaded) => on && setImage({ url, image: loaded }),
        () => undefined,
      );
    return () => {
      on = false;
    };
  }, [url]);
  return image && image.url === url ? image.image : undefined;
}
