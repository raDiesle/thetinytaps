import { type ReactNode, useEffect, useRef, useState } from "react";
import { type EnglishFirst, type Texts, useT } from "@/lib/language";
import { STEP_BY_ID, type Slot } from "./catalog";
import { newPhotoKey } from "./chartPhoto";
import { PHOTO_NAME, PHOTO_STAYS } from "./ChildPhoto";
import { EditDialog, Pick } from "./pageParts";
import {
  clampCrop,
  cropRect,
  EDITED_PREFIX,
  editedSize,
  FRAME_COLORS,
  FRAME_SHARE,
  type FrameColor,
  frameFill,
  freshRecipe,
  LIBRARY_MAX_SIDE,
  type LibraryPhoto,
  MAX_ZOOM,
  movedCrop,
  newEditedKey,
  PHOTO_FRAMES,
  PHOTO_STICKERS,
  type PhotoFrame,
  type PhotoRecipe,
  type PhotoShape,
  type PhotoSticker,
  photoText,
  readEdits,
  readLibrary,
  SHAPE_RATIO,
  TEXT_MAX,
  withLibraryPhoto,
  withoutLibraryPhoto,
  writeEdit,
  writeLibrary,
  zoomedCrop,
} from "./photoEdit";
import { PHOTO_TIPS, photoHintFor } from "./photoHints";
import { photoUrl, putPhoto, shrinkPhoto } from "./photoStore";
import { itemPicture } from "./pictures";

// The one window every own photo of a chart goes through (user request, 1 December 2026): first what to photograph
// (`photoHints.ts`) and the photos already in „Meine Fotos“, or a new one from the device; then the photo cut to its
// shape by dragging and zooming, set in a frame, with a few words and a small sticker if wanted – all seen as it will
// be, drawn by the very function that draws the finished picture. Nothing here leaves the browser.

/** What the photo is for: a card or task (its catalogue id), a part of the day's sign, or the child's photo. */
export interface PhotoTarget {
  /** The catalogue card the photo stands for, for its hint and the „card“ sticker. */
  card?: string;
  part?: Slot;
  /** The child's photo: its shape may stand, lie or be square; every other photo is square. */
  child?: boolean;
  /** The photo on it now, whose edit opens again where its recipe is known. */
  current?: string;
}

/** The window's words, English first, in every app language. */
const WORDS = {
  ownPhoto: { en: "Own photo", de: "Eigenes Foto", zh: "自己的照片", hi: "अपनी फ़ोटो", es: "Foto propia", ar: "صورة خاصة", ru: "Своё фото" },
  idea: {
    en: "Idea for the photo:",
    de: "Idee fürs Foto:",
    zh: "拍照建议：",
    hi: "फ़ोटो का सुझाव:",
    es: "Idea para la foto:",
    ar: "فكرة للصورة:",
    ru: "Идея для фото:",
  },
  newPhoto: {
    en: "Choose a photo",
    de: "Foto auswählen",
    zh: "选择照片",
    hi: "फ़ोटो चुनें",
    es: "Elegir una foto",
    ar: "اختيار صورة",
    ru: "Выбрать фото",
  },
  camera: {
    en: "Take a photo now",
    de: "Jetzt fotografieren",
    zh: "现在拍照",
    hi: "अभी फ़ोटो लें",
    es: "Hacer una foto ahora",
    ar: "التقاط صورة الآن",
    ru: "Сфотографировать сейчас",
  },
  library: { en: "My photos", de: "Meine Fotos", zh: "我的照片", hi: "मेरी फ़ोटो", es: "Mis fotos", ar: "صوري", ru: "Мои фото" },
  libraryNote: {
    en: "Every photo chosen here stays ready for the next chart, on this device only.",
    de: "Jedes hier gewählte Foto bleibt für die nächste Tafel bereit, nur auf diesem Gerät.",
    zh: "在这里选过的照片都会留着，下次做表时还能用，只保存在本设备上。",
    hi: "यहाँ चुनी हर फ़ोटो अगले चार्ट के लिए तैयार रहती है, सिर्फ़ इसी डिवाइस पर।",
    es: "Cada foto elegida aquí queda lista para la próxima tabla, solo en este dispositivo.",
    ar: "تبقى كل صورة تختارونها هنا جاهزة للوحة التالية، على هذا الجهاز فقط.",
    ru: "Каждое выбранное здесь фото остаётся для следующей таблицы, только на этом устройстве.",
  },
  remove: {
    en: "Take out of “My photos”",
    de: "Aus „Meine Fotos“ nehmen",
    zh: "从“我的照片”中移除",
    hi: "“मेरी फ़ोटो” से हटाएँ",
    es: "Quitar de «Mis fotos»",
    ar: "إزالة من «صوري»",
    ru: "Убрать из «Моих фото»",
  },
  move: {
    en: "Drag the photo to move it, zoom with the slider or two fingers.",
    de: "Foto ziehen zum Verschieben, mit dem Regler oder zwei Fingern vergrößern.",
    zh: "拖动照片来移动，用滑块或两根手指放大。",
    hi: "फ़ोटो खिसकाने के लिए खींचें, स्लाइडर या दो उँगलियों से बड़ा करें।",
    es: "Arrastre la foto para moverla y amplíela con el control o con dos dedos.",
    ar: "اسحبوا الصورة لتحريكها، وكبّروها بالمنزلق أو بإصبعين.",
    ru: "Перетащите фото, чтобы сдвинуть, увеличьте ползунком или двумя пальцами.",
  },
  zoom: { en: "Zoom", de: "Vergrößern", zh: "放大", hi: "बड़ा करें", es: "Ampliar", ar: "تكبير", ru: "Увеличить" },
  shape: { en: "Shape", de: "Format", zh: "形状", hi: "आकार", es: "Formato", ar: "الشكل", ru: "Формат" },
  frame: { en: "Frame", de: "Rahmen", zh: "相框", hi: "फ़्रेम", es: "Marco", ar: "الإطار", ru: "Рамка" },
  color: { en: "Colour", de: "Farbe", zh: "颜色", hi: "रंग", es: "Color", ar: "اللون", ru: "Цвет" },
  text: {
    en: "Words on the photo",
    de: "Text auf dem Foto",
    zh: "照片上的文字",
    hi: "फ़ोटो पर शब्द",
    es: "Texto en la foto",
    ar: "كلمات على الصورة",
    ru: "Надпись на фото",
  },
  textExample: {
    en: "e.g. Our table",
    de: "z. B. Unser Tisch",
    zh: "例如：我们的餐桌",
    hi: "जैसे, हमारी मेज़",
    es: "p. ej., Nuestra mesa",
    ar: "مثلًا: مائدتنا",
    ru: "например, Наш стол",
  },
  sticker: { en: "Sticker", de: "Sticker", zh: "贴纸", hi: "स्टिकर", es: "Pegatina", ar: "ملصق", ru: "Наклейка" },
  done: {
    en: "Use this photo",
    de: "Foto übernehmen",
    zh: "使用这张照片",
    hi: "यह फ़ोटो लगाएँ",
    es: "Usar esta foto",
    ar: "استخدام هذه الصورة",
    ru: "Взять это фото",
  },
  other: { en: "Another photo", de: "Anderes Foto", zh: "换一张照片", hi: "दूसरी फ़ोटो", es: "Otra foto", ar: "صورة أخرى", ru: "Другое фото" },
  loading: {
    en: "Loading the photo …",
    de: "Das Foto wird geladen …",
    zh: "正在载入照片……",
    hi: "फ़ोटो लोड हो रही है …",
    es: "Cargando la foto…",
    ar: "جارٍ تحميل الصورة …",
    ru: "Загружаем фото …",
  },
  failed: {
    en: "This photo could not be used. Please choose another one.",
    de: "Dieses Foto ließ sich nicht verwenden. Bitte wählen Sie ein anderes.",
    zh: "这张照片无法使用。请选择另一张。",
    hi: "यह फ़ोटो इस्तेमाल नहीं हो सकी। कृपया कोई दूसरी चुनें।",
    es: "Esta foto no se ha podido usar. Elija otra, por favor.",
    ar: "تعذّر استخدام هذه الصورة. يُرجى اختيار صورة أخرى.",
    ru: "Не удалось использовать это фото. Пожалуйста, выберите другое.",
  },
} satisfies Record<string, EnglishFirst>;

/** The shapes' names (only the child's photo offers them). */
const SHAPE_NAMES: Record<PhotoShape, EnglishFirst> = {
  portrait: { en: "Portrait", de: "Hoch", zh: "竖版", hi: "खड़ा", es: "Vertical", ar: "طولي", ru: "Вертикально" },
  square: { en: "Square", de: "Quadrat", zh: "方形", hi: "चौकोर", es: "Cuadrado", ar: "مربع", ru: "Квадрат" },
  landscape: { en: "Landscape", de: "Quer", zh: "横版", hi: "लेटा", es: "Horizontal", ar: "عرضي", ru: "Горизонтально" },
};

/** The frames' names. */
const FRAME_NAMES: Record<PhotoFrame, EnglishFirst> = {
  print: { en: "Photo print", de: "Fotorand", zh: "白边相片", hi: "फ़ोटो प्रिंट", es: "Borde blanco", ar: "حافة بيضاء", ru: "Белая кайма" },
  color: { en: "Colour", de: "Farbrahmen", zh: "彩色边框", hi: "रंगीन फ़्रेम", es: "Marco de color", ar: "إطار ملوّن", ru: "Цветная рамка" },
  dots: { en: "Dots", de: "Punkte", zh: "圆点", hi: "बिंदियाँ", es: "Lunares", ar: "نقاط", ru: "Горошек" },
  none: { en: "None", de: "Ohne", zh: "无", hi: "बिना", es: "Sin marco", ar: "بلا إطار", ru: "Без рамки" },
};

/** The stickers' names. */
const STICKER_NAMES: Record<PhotoSticker, EnglishFirst> = {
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

/** A picture read into an image, ready for a canvas. */
async function loadImage(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

/** A rectangle with rounded corners as the canvas's path. */
function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/** A drawn sticker (star, heart, sun, moon) in a circle of radius `r` round `x`, `y`. */
function drawShape(c: CanvasRenderingContext2D, sticker: PhotoSticker, x: number, y: number, r: number) {
  c.save();
  c.lineJoin = "round";
  c.lineWidth = r * 0.08;
  if (sticker === "star") {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const d = i % 2 ? r * 0.36 : r * 0.78;
      c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    c.closePath();
    c.fillStyle = "#f5c542";
    c.strokeStyle = "#c98a12";
    c.fill();
    c.stroke();
  } else if (sticker === "heart") {
    const s = r * 0.72;
    c.beginPath();
    c.moveTo(x, y + s * 0.8);
    c.bezierCurveTo(x - s * 1.25, y, x - s * 0.7, y - s * 1.05, x, y - s * 0.4);
    c.bezierCurveTo(x + s * 0.7, y - s * 1.05, x + s * 1.25, y, x, y + s * 0.8);
    c.fillStyle = "#ef6b8a";
    c.strokeStyle = "#b8405c";
    c.fill();
    c.stroke();
  } else if (sticker === "sun") {
    c.strokeStyle = "#e79b1d";
    c.lineCap = "round";
    c.lineWidth = r * 0.1;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55);
      c.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8);
      c.stroke();
    }
    c.beginPath();
    c.arc(x, y, r * 0.4, 0, Math.PI * 2);
    c.fillStyle = "#f7c33a";
    c.fill();
  } else if (sticker === "moon") {
    c.beginPath();
    c.arc(x, y, r * 0.62, 0, Math.PI * 2);
    c.fillStyle = "#9fb0ee";
    c.fill();
    c.beginPath();
    c.arc(x + r * 0.32, y - r * 0.2, r * 0.52, 0, Math.PI * 2);
    c.fillStyle = "#fff";
    c.fill();
  }
  c.restore();
}

/**
 * The finished photo drawn onto `canvas` at its size: the frame, the cut of the original inside it, the words on a
 * band at its foot and the sticker in its top right corner. The window's preview and the stored picture are drawn by
 * this same function, so what is seen is what every sheet and poster shows.
 */
export function drawEdited(canvas: HTMLCanvasElement, image: HTMLImageElement, recipe: PhotoRecipe, cardPicture?: HTMLImageElement, font = "sans-serif") {
  const c = canvas.getContext("2d");
  if (!c) return;
  const { width: W, height: H } = canvas;
  const side = Math.min(W, H);
  const inset = FRAME_SHARE[recipe.frame] * side;
  const fill = frameFill(recipe.color);
  c.clearRect(0, 0, W, H);
  c.fillStyle = recipe.frame === "print" ? "#fff" : recipe.frame === "none" ? "#fff" : fill;
  c.fillRect(0, 0, W, H);
  if (recipe.frame === "dots") {
    // White dots all round the band, as on a party plate.
    c.fillStyle = "#fff";
    const step = side * 0.1;
    const r = side * 0.018;
    const mid = inset / 2;
    for (let x = mid; x <= W - mid + 1; x += (W - 2 * mid) / Math.max(1, Math.round((W - 2 * mid) / step))) {
      for (const y of [mid, H - mid]) {
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
    }
    for (let y = mid; y <= H - mid + 1; y += (H - 2 * mid) / Math.max(1, Math.round((H - 2 * mid) / step))) {
      for (const x of [mid, W - mid]) {
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
    }
  }
  const px = inset;
  const py = inset;
  const pw = W - 2 * inset;
  const ph = H - 2 * inset;
  const cut = cropRect(image.naturalWidth, image.naturalHeight, pw / ph, recipe.crop);
  const corner = recipe.frame === "color" || recipe.frame === "dots" ? side * 0.04 : 0;
  c.save();
  if (corner) {
    roundRect(c, px, py, pw, ph, corner);
    c.clip();
  }
  c.imageSmoothingQuality = "high";
  c.drawImage(image, cut.sx, cut.sy, cut.sw, cut.sh, px, py, pw, ph);
  c.restore();
  if (recipe.frame === "print") {
    // A hair line round the picture, as a photo print's edge.
    c.strokeStyle = "#0000001f";
    c.lineWidth = Math.max(1, side * 0.004);
    c.strokeRect(px, py, pw, ph);
  } else if (corner) {
    c.strokeStyle = "#fff";
    c.lineWidth = side * 0.014;
    roundRect(c, px, py, pw, ph, corner);
    c.stroke();
  }

  const words = photoText(recipe.text);
  if (words) {
    let size = side * 0.085;
    c.font = `800 ${size}px ${font}`;
    const room = pw * 0.86;
    const measured = c.measureText(words).width;
    if (measured > room) {
      size *= room / measured;
      c.font = `800 ${size}px ${font}`;
    }
    const bandW = Math.min(pw * 0.94, c.measureText(words).width + size * 1.2);
    const bandH = size * 1.55;
    const bx = px + (pw - bandW) / 2;
    const by = py + ph - bandH - side * 0.035;
    c.fillStyle = "#ffffffe6";
    roundRect(c, bx, by, bandW, bandH, bandH / 2);
    c.fill();
    c.fillStyle = "#3b2b2b";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(words, px + pw / 2, by + bandH / 2 + size * 0.04);
  }

  const sticker = recipe.sticker ?? "none";
  if (sticker !== "none" && (sticker !== "card" || cardPicture)) {
    const r = side * 0.15;
    const x = px + pw - r - side * 0.03;
    const y = py + r + side * 0.03;
    c.save();
    c.shadowColor = "#0000002e";
    c.shadowBlur = r * 0.25;
    c.shadowOffsetY = r * 0.06;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = "#fff";
    c.fill();
    c.restore();
    if (sticker === "card" && cardPicture) {
      c.save();
      c.beginPath();
      c.arc(x, y, r * 0.9, 0, Math.PI * 2);
      c.clip();
      c.drawImage(cardPicture, x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
      c.restore();
    } else drawShape(c, sticker, x, y, r);
  }
}

/** The page's own letters, so the words on a photo look like the rest of the chart. */
const pageFont = () => getComputedStyle(document.body).fontFamily || "sans-serif";

/** The catalogue card's drawn picture, for the „card“ sticker. */
function cardPictureUrl(card: string | undefined): string | undefined {
  const entry = card ? STEP_BY_ID.get(card) : undefined;
  return entry ? itemPicture({ emoji: entry.emoji, catalog: card }, "task") : undefined;
}

/** An original opened for editing: its key, the picture read and the recipe being changed. */
interface Editing {
  image: HTMLImageElement;
  recipe: PhotoRecipe;
}

/**
 * The photo window: what to photograph and „Meine Fotos“, then the photo cut, framed and written on. `onDone` gets the
 * finished picture's key and its width / height; nothing on the chart changes before it.
 */
export function PhotoEditor({ target, onDone, onClose }: { target: PhotoTarget; onDone: (key: string, ratio: number) => void; onClose: () => void }) {
  const t = useT();
  const [library, setLibrary] = useState<LibraryPhoto[]>(() => readLibrary() ?? []);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [busy, setBusy] = useState(false);
  const files = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const [card, setCard] = useState<HTMLImageElement>();
  const cardUrl = cardPictureUrl(target.card);
  const firstShape: PhotoShape = target.child ? "portrait" : "square";

  // The card's drawn picture, for its sticker.
  useEffect(() => {
    let on = true;
    if (cardUrl)
      loadImage(cardUrl).then(
        (image) => on && setCard(image),
        () => undefined,
      );
    return () => {
      on = false;
    };
  }, [cardUrl]);

  const open = async (recipe: PhotoRecipe) => {
    setBusy(true);
    const url = await photoUrl(recipe.source);
    const image = url ? await loadImage(url).catch(() => undefined) : undefined;
    setBusy(false);
    if (!image) return false;
    setEditing({ image, recipe: { ...recipe, crop: clampCrop(image.naturalWidth, image.naturalHeight, SHAPE_RATIO[recipe.shape], recipe.crop) } });
    return true;
  };

  // The photo on it now opens again where it was edited here and its original is still kept; one chosen before there
  // was an editor opens as it is, to be cut and framed now.
  useEffect(() => {
    const { current } = target;
    const recipe = current ? (readEdits()[current] ?? (current.startsWith(EDITED_PREFIX) ? undefined : freshRecipe(current, firstShape))) : undefined;
    if (recipe) open(recipe);
  }, []);

  const add = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    const made = await shrinkPhoto(file, LIBRARY_MAX_SIDE);
    const key = newPhotoKey();
    if (!made || !(await putPhoto(key, made.blob))) {
      setBusy(false);
      window.alert(t(WORDS.failed));
      return;
    }
    const list = withLibraryPhoto(readLibrary() ?? [], key, Date.now());
    writeLibrary(list);
    setLibrary(list);
    await open(freshRecipe(key, firstShape));
  };

  const finish = async () => {
    if (!editing) return;
    setBusy(true);
    const { image, recipe } = editing;
    const cut = cropRect(image.naturalWidth, image.naturalHeight, SHAPE_RATIO[recipe.shape], recipe.crop);
    const size = editedSize(recipe.shape, cut);
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    drawEdited(canvas, image, recipe, card, pageFont());
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
    const key = newEditedKey();
    const kept = blob ? await putPhoto(key, blob) : false;
    setBusy(false);
    if (!kept) {
      window.alert(t(WORDS.failed));
      return;
    }
    writeEdit(key, { ...recipe, text: photoText(recipe.text) || undefined });
    onDone(key, Math.round((size.width / size.height) * 1000) / 1000);
  };

  const title = target.child ? t(PHOTO_NAME) : t(WORDS.ownPhoto);
  const filePicker = (ref: typeof files, capture: boolean) => (
    <input
      ref={ref}
      type="file"
      accept="image/*"
      capture={capture ? "environment" : undefined}
      hidden
      tabIndex={-1}
      aria-hidden
      onChange={(event) => {
        const input = event.currentTarget;
        add(input.files?.[0]).finally(() => {
          input.value = "";
        });
      }}
    />
  );

  return (
    <EditDialog title={title} wide onClose={onClose}>
      {editing ? (
        <EditStep
          editing={editing}
          target={target}
          card={card}
          onChange={(recipe) => setEditing({ ...editing, recipe })}
          onOther={() => setEditing(null)}
          onDone={finish}
          busy={busy}
        />
      ) : (
        <>
          <p className="rw-pe-hint">
            <span aria-hidden>📷</span> <strong>{t(WORDS.idea)}</strong> {t(photoHintFor(target))}
            <span className="rw-pe-tips">{t(PHOTO_TIPS)}</span>
          </p>
          <div className="rw-edit-row">
            <button type="button" className="rw-pe-main" disabled={busy} onClick={() => files.current?.click()}>
              <span aria-hidden>🖼️</span> {t(WORDS.newPhoto)}
            </button>
            <button type="button" className="rw-pe-main rw-pe-camera" disabled={busy} onClick={() => camera.current?.click()}>
              <span aria-hidden>📸</span> {t(WORDS.camera)}
            </button>
            {busy && <span className="rw-pe-busy">{t(WORDS.loading)}</span>}
          </div>
          {filePicker(files, false)}
          {filePicker(camera, true)}
          {library.length > 0 && (
            <section className="rw-pe-library" aria-label={t(WORDS.library)}>
              <h4>{t(WORDS.library)}</h4>
              <div className="rw-pe-library-grid">
                {library
                  .filter((p) => !p.key.startsWith(EDITED_PREFIX))
                  .map((p) => (
                    <LibraryTile
                      key={p.key}
                      photoKey={p.key}
                      onPick={() => open(freshRecipe(p.key, firstShape))}
                      onRemove={() => {
                        const list = withoutLibraryPhoto(readLibrary() ?? [], p.key);
                        writeLibrary(list);
                        setLibrary(list);
                      }}
                      removeLabel={t(WORDS.remove)}
                    />
                  ))}
              </div>
            </section>
          )}
          <p className="setting-note">
            {t(WORDS.libraryNote)} {t(PHOTO_STAYS)}
          </p>
        </>
      )}
    </EditDialog>
  );
}

/** One original of „Meine Fotos“: a tap takes it, its 🗑️ takes it out of the list (a chart holding it keeps it). */
function LibraryTile({ photoKey, onPick, onRemove, removeLabel }: { photoKey: string; onPick: () => void; onRemove: () => void; removeLabel: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let on = true;
    photoUrl(photoKey).then((found) => on && setUrl(found));
    return () => {
      on = false;
    };
  }, [photoKey]);
  return (
    <span className="rw-pe-tile">
      <button type="button" className="rw-pe-tile-pick" onClick={onPick}>
        {url && <img src={url} alt="" draggable={false} loading="lazy" />}
      </button>
      <button type="button" className="rw-pe-tile-remove" aria-label={removeLabel} title={removeLabel} onClick={onRemove}>
        🗑️
      </button>
    </span>
  );
}

/** The longest side the preview is drawn with: sharp on a phone's screen, quick to draw again at every move. */
const PREVIEW_LONG = 720;

/** The photo cut, framed and written on, as it will be: drag and zoom on the preview, the choices beside it. */
function EditStep({
  editing,
  target,
  card,
  onChange,
  onOther,
  onDone,
  busy,
}: {
  editing: Editing;
  target: PhotoTarget;
  card: HTMLImageElement | undefined;
  onChange: (recipe: PhotoRecipe) => void;
  onOther: () => void;
  onDone: () => void;
  busy: boolean;
}) {
  const t = useT();
  const { image, recipe } = editing;
  const preview = useRef<HTMLCanvasElement>(null);
  const font = useRef(pageFont());
  const ratio = SHAPE_RATIO[recipe.shape];
  const w = image.naturalWidth;
  const h = image.naturalHeight;
  // The picture's own share of the preview: what lies inside the frame, where a drag moves it.
  const photoShare = 1 - 2 * FRAME_SHARE[recipe.frame];
  const aspect = (ratio - 2 * FRAME_SHARE[recipe.frame] * Math.min(1, ratio)) / (1 - 2 * FRAME_SHARE[recipe.frame] * Math.min(1, 1 / ratio));

  useEffect(() => {
    const canvas = preview.current;
    if (!canvas) return;
    canvas.width = ratio >= 1 ? PREVIEW_LONG : Math.round(PREVIEW_LONG * ratio);
    canvas.height = ratio >= 1 ? Math.round(PREVIEW_LONG / ratio) : PREVIEW_LONG;
    drawEdited(canvas, image, recipe, card, font.current);
  }, [image, recipe, card, ratio]);

  // Fingers and the mouse on the preview: one moves the cut, two zoom it.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const spread = useRef(0);
  const set = (patch: Partial<PhotoRecipe>) => onChange({ ...recipe, ...patch });
  const zoomTo = (zoom: number) => set({ crop: zoomedCrop(w, h, aspect, recipe.crop, Math.min(MAX_ZOOM, Math.max(1, zoom))) });
  const distance = () => {
    const [a, b] = [...pointers.current.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };

  const choices = <I extends string>(
    label: string,
    ids: readonly I[],
    value: I,
    name: (id: I) => string,
    pic: (id: I) => ReactNode,
    onPick: (id: I) => void,
  ) => (
    <div className="rw-pe-choices">
      <span className="rw-pe-label">{label}</span>
      <div className="rw-picks rw-pe-picks" role="group" aria-label={label}>
        {ids.map((id) => (
          <Pick key={id} selected={id === value} onClick={() => onPick(id)} emoji={pic(id)} label={name(id)} />
        ))}
      </div>
    </div>
  );
  const stickers = PHOTO_STICKERS.filter((s) => s !== "card" || card);

  return (
    <div className="rw-pe-edit">
      <div className="rw-pe-stage">
        <canvas
          ref={preview}
          className="rw-pe-preview"
          style={{ aspectRatio: `${ratio}` }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
            spread.current = distance();
          }}
          onPointerMove={(event) => {
            const last = pointers.current.get(event.pointerId);
            if (!last) return;
            const now = { x: event.clientX, y: event.clientY };
            pointers.current.set(event.pointerId, now);
            if (pointers.current.size >= 2) {
              const d = distance();
              if (spread.current > 0 && d > 0) zoomTo(recipe.crop.zoom * (d / spread.current));
              spread.current = d;
              return;
            }
            const view = event.currentTarget.getBoundingClientRect().width * photoShare;
            set({ crop: movedCrop(w, h, aspect, recipe.crop, now.x - last.x, now.y - last.y, view) });
          }}
          onPointerUp={(event) => {
            pointers.current.delete(event.pointerId);
            spread.current = distance();
          }}
          onPointerCancel={(event) => pointers.current.delete(event.pointerId)}
          onWheel={(event) => zoomTo(recipe.crop.zoom * Math.exp(-event.deltaY / 400))}
        />
        <label className="rw-pe-zoom">
          <span>🔍 {t(WORDS.zoom)}</span>
          <input type="range" min={1} max={MAX_ZOOM} step={0.01} value={recipe.crop.zoom} onChange={(event) => zoomTo(Number(event.target.value))} />
        </label>
        <p className="setting-note">{t(WORDS.move)}</p>
      </div>
      <div className="rw-pe-options">
        {target.child &&
          choices(
            t(WORDS.shape),
            ["portrait", "square", "landscape"] as const,
            recipe.shape,
            (id) => t(SHAPE_NAMES[id]),
            (id) => <span className="rw-pe-shape" style={{ aspectRatio: `${SHAPE_RATIO[id]}` }} />,
            (shape) => set({ shape, crop: clampCrop(w, h, SHAPE_RATIO[shape], recipe.crop) }),
          )}
        {choices(
          t(WORDS.frame),
          PHOTO_FRAMES,
          recipe.frame,
          (id) => t(FRAME_NAMES[id]),
          (id) => (
            <FrameSwatch frame={id} color={recipe.color} />
          ),
          (frame) => set({ frame }),
        )}
        {(recipe.frame === "color" || recipe.frame === "dots") && (
          <div className="rw-pe-choices">
            <span className="rw-pe-label">{t(WORDS.color)}</span>
            <div className="rw-pe-colors" role="group" aria-label={t(WORDS.color)}>
              {FRAME_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`rw-pe-color${c.id === recipe.color ? " selected" : ""}`}
                  aria-pressed={c.id === recipe.color}
                  aria-label={c.id}
                  style={{ background: c.fill }}
                  onClick={() => set({ color: c.id as FrameColor })}
                />
              ))}
            </div>
          </div>
        )}
        <label className="rw-pe-choices">
          <span className="rw-pe-label">{t(WORDS.text)}</span>
          <input
            type="text"
            className="rw-pe-text"
            maxLength={TEXT_MAX}
            placeholder={t(WORDS.textExample)}
            value={recipe.text ?? ""}
            onChange={(event) => set({ text: event.target.value })}
          />
        </label>
        {choices(
          t(WORDS.sticker),
          stickers,
          recipe.sticker ?? "none",
          (id) => t(STICKER_NAMES[id]),
          (id) => (
            <StickerSwatch sticker={id} card={card} />
          ),
          (sticker) => set({ sticker }),
        )}
        <div className="rw-edit-row rw-pe-buttons">
          <button type="button" className="rw-pe-main rw-pe-done" disabled={busy} onClick={onDone}>
            ✓ {t(WORDS.done)}
          </button>
          <button type="button" className="rw-edit-button" disabled={busy} onClick={onOther}>
            🖼️ {t(WORDS.other)}
          </button>
        </div>
      </div>
    </div>
  );
}

/** A small square drawn with a frame, for the frame's choice. */
function FrameSwatch({ frame, color }: { frame: PhotoFrame; color: FrameColor }) {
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
function StickerSwatch({ sticker, card }: { sticker: PhotoSticker; card: HTMLImageElement | undefined }) {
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

/** The window's title words, for other places that name it. */
export const OWN_PHOTO: Texts = WORDS.ownPhoto;
