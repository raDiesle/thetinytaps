import { type ReactNode, useEffect, useRef, useState } from "react";
import { type EnglishFirst, type Texts, useT } from "@/lib/language";
import type { Slot } from "./catalog";
import { newPhotoKey } from "./chartPhoto";
import { PHOTO_NAME, PHOTO_STAYS } from "./ChildPhoto";
import { EditDialog, Pick } from "./pageParts";
import { bakePhoto, drawEdited, inStyle, loadImage, pageFont, recipeFor } from "./photoDraw";
import {
  clampCrop,
  EDITED_PREFIX,
  FRAME_COLORS,
  FRAME_SHARE,
  type FrameColor,
  freshRecipe,
  LIBRARY_MAX_SIDE,
  type LibraryPhoto,
  MAX_ZOOM,
  movedCrop,
  PHOTO_FRAMES,
  PHOTO_STICKERS,
  type PhotoRecipe,
  type PhotoShape,
  type PhotoStyle,
  photoStyleOf,
  readLibrary,
  SHAPE_RATIO,
  TEXT_MAX,
  withLibraryPhoto,
  withoutLibraryPhoto,
  writeLibrary,
  zoomedCrop,
} from "./photoEdit";
import { PHOTO_TIPS, photoHintFor } from "./photoHints";
import { photoUrl, putPhoto, shrinkPhoto } from "./photoStore";
import { FRAME_COLOR_NAMES, FRAME_NAMES, FrameSwatch, STICKER_NAMES, StickerSwatch, useCardImage } from "./photoSwatches";

// The one window every own photo of a chart goes through (user request, 1 December 2026): first what to photograph
// (`photoHints.ts`) and the photos already in „Meine Fotos“, or a new one from the device; then the photo cut to its
// shape by dragging and zooming, set in a frame, and but for the child's photo with a few words and a small sticker if wanted – all seen as it will
// be, drawn by the very function that draws the finished picture. Nothing here leaves the browser.

/** What the photo is for: a card or task (its catalogue id), a part of the day's sign, the reward, or the child's photo. */
export interface PhotoTarget {
  /** The catalogue card the photo stands for, for its hint and the „card“ sticker. */
  card?: string;
  part?: Slot;
  /** The child's photo: its shape may stand, lie or be square; every other photo is square. */
  child?: boolean;
  /** The reward's own photo (user request, 4 December 2026): square in the chart's frame, words and sticker here. */
  reward?: boolean;
  /** The photo on it now, whose edit opens again where its recipe is known. */
  current?: string;
  /** A plan's card: its words and sticker are changed on the card itself (`PhotoOnCard`), not here. */
  onCard?: boolean;
  /** The chart's frame for its photos (`Plan.photoStyle`), which every photo but the child's takes. */
  style?: PhotoStyle;
}

/** The window's words, English first, in every app language. */
const WORDS = {
  ownPhoto: { en: "Your own photo", de: "Eigenes Foto", zh: "自己的照片", hi: "अपनी फ़ोटो", es: "Foto propia", ar: "صورة خاصة", ru: "Своё фото" },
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
    en: "Remove from “My photos”",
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
  color: { en: "Color", de: "Farbe", zh: "颜色", hi: "रंग", es: "Color", ar: "اللون", ru: "Цвет" },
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
  onCard: {
    en: "You choose the frame for all of the chart’s photos at once, above the chart. Words and a sticker are added right on the card.",
    de: "Den Rahmen für alle Fotos wählen Sie oberhalb der Tafel. Text und Sticker kommen direkt auf der Karte dazu.",
    zh: "相框在表上方为所有照片统一选择。文字和贴纸直接在卡片上添加。",
    hi: "फ़्रेम चार्ट के ऊपर सभी फ़ोटो के लिए एक साथ चुना जाता है। शब्द और स्टिकर सीधे कार्ड पर जोड़ें।",
    es: "El marco se elige para todas las fotos encima de la tabla. El texto y la pegatina se añaden directamente en la tarjeta.",
    ar: "يُختار الإطار لكل صور اللوحة فوقها. وتُضاف الكلمات والملصق مباشرة على البطاقة.",
    ru: "Рамку выбирают для всех фото над таблицей. Надпись и наклейку добавляют прямо на карточке.",
  },
  frameAbove: {
    en: "You choose the frame for all of the chart’s photos at once, above the chart.",
    de: "Den Rahmen für alle Fotos wählen Sie oberhalb der Tafel.",
    zh: "相框在表上方为所有照片统一选择。",
    hi: "फ़्रेम चार्ट के ऊपर सभी फ़ोटो के लिए एक साथ चुना जाता है।",
    es: "El marco se elige para todas las fotos encima de la tabla.",
    ar: "يُختار الإطار لكل صور اللوحة فوقها.",
    ru: "Рамку выбирают для всех фото над таблицей.",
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
  landscape: { en: "Landscape", de: "Quer", zh: "横版", hi: "आड़ा", es: "Horizontal", ar: "عرضي", ru: "Горизонтально" },
};

/** An original opened for editing: its key, the picture read and the recipe being changed. */
interface Editing {
  image: HTMLImageElement;
  recipe: PhotoRecipe;
}

/**
 * The photo window: what to photograph and „Meine Fotos“, then the photo cut – and for the child's photo framed
 * too, never written on. A card's, task's or sign's photo takes the chart's frame (`target.style`) and keeps the words and
 * sticker it had, which are changed on the card itself (`PhotoOnCard`). `onDone` gets the finished picture's key and
 * its width / height; nothing on the chart changes before it.
 */
export function PhotoEditor({ target, onDone, onClose }: { target: PhotoTarget; onDone: (key: string, ratio: number) => void; onClose: () => void }) {
  const t = useT();
  const [library, setLibrary] = useState<LibraryPhoto[]>(() => readLibrary() ?? []);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [busy, setBusy] = useState(false);
  const files = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const card = useCardImage(target.child ? undefined : target.card);
  const firstShape: PhotoShape = target.child ? "landscape" : "square";
  // A card's photo is framed as the chart frames them all; the child's photo keeps its own, but no words or sticker:
  // it has no choice of them any more (user request, 17 December 2026), so one made before could not be taken off.
  const styled = (recipe: PhotoRecipe) => (target.child ? { ...recipe, text: undefined, sticker: undefined } : inStyle(recipe, photoStyleOf(target.style)));

  const open = async (recipe: PhotoRecipe) => {
    setBusy(true);
    const url = await photoUrl(recipe.source);
    const image = url ? await loadImage(url).catch(() => undefined) : undefined;
    setBusy(false);
    if (!image) return false;
    setEditing({
      image,
      recipe: styled({ ...recipe, crop: clampCrop(image.naturalWidth, image.naturalHeight, SHAPE_RATIO[recipe.shape], recipe.crop) }),
    });
    return true;
  };

  // The photo on it now opens again where it was edited here and its original is still kept; one chosen before there
  // was an editor opens as it is, to be cut and framed now.
  useEffect(() => {
    const recipe = target.current ? recipeFor(target.current, firstShape) : undefined;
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
    const made = await bakePhoto(editing.recipe, target.card, editing.image);
    setBusy(false);
    if (!made) {
      window.alert(t(WORDS.failed));
      return;
    }
    onDone(made.key, made.ratio);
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
            ["landscape", "square", "portrait"] as const,
            recipe.shape,
            (id) => t(SHAPE_NAMES[id]),
            (id) => <span className="rw-pe-shape" style={{ aspectRatio: `${SHAPE_RATIO[id]}` }} />,
            (shape) => set({ shape, crop: clampCrop(w, h, SHAPE_RATIO[shape], recipe.crop) }),
          )}
        {target.child && (
          <>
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
                      aria-label={t(FRAME_COLOR_NAMES[c.id])}
                      title={t(FRAME_COLOR_NAMES[c.id])}
                      style={{ background: c.fill }}
                      onClick={() => set({ color: c.id as FrameColor })}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        {!target.onCard && !target.child && (
          <>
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
          </>
        )}
        {!target.child && <p className="setting-note rw-pe-on-card">{t(target.onCard ? WORDS.onCard : WORDS.frameAbove)}</p>}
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

/** The window's title words, for other places that name it. */
export const OWN_PHOTO: Texts = WORDS.ownPhoto;
