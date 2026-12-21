import { STEP_BY_ID } from "./catalog";
import {
  cropRect,
  EDITED_PREFIX,
  editedSize,
  FRAME_SHARE,
  frameFill,
  freshRecipe,
  newEditedKey,
  type PhotoRecipe,
  type PhotoShape,
  type PhotoSticker,
  type PhotoStyle,
  photoText,
  type Rect,
  readEdits,
  sharpened,
  writeEdit,
} from "./photoEdit";
import { photoUrl, putPhoto } from "./photoStore";
import { itemPicture } from "./pictures";

// An own photo drawn as it will be (user request, 1 December 2026): the frame, the cut of the original, the words on a
// band and the sticker, all onto one canvas, and kept as a picture of its own. The photo window draws its preview and
// its result with it, and the sheet draws a card's photo anew when its words, its sticker or the chart's frame change
// (`PhotoOnCard`). Nothing here leaves the browser.

/** A picture read into an image, ready for a canvas. */
export async function loadImage(url: string): Promise<HTMLImageElement> {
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
export function drawShape(c: CanvasRenderingContext2D, sticker: PhotoSticker, x: number, y: number, r: number) {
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

/** The cut of a photo made bigger to `width` × `height` and sharpened, on a canvas of its own. */
function enlarged(image: HTMLImageElement, cut: Rect, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const c = canvas.getContext("2d");
  if (!c) return canvas;
  c.imageSmoothingQuality = "high";
  c.drawImage(image, cut.sx, cut.sy, cut.sw, cut.sh, 0, 0, canvas.width, canvas.height);
  const pixels = c.getImageData(0, 0, canvas.width, canvas.height);
  sharpened(pixels.data, canvas.width, canvas.height, width / cut.sw);
  c.putImageData(pixels, 0, 0);
  return canvas;
}

/**
 * The finished photo drawn onto `canvas` at its size: the frame, the cut of the original inside it, the words on a
 * band at its foot and the sticker in its top right corner. The window's preview and the stored picture are drawn by
 * this same function, so what is seen is what every sheet and poster shows. `crisp` (the stored picture) sharpens a cut
 * that had to be made bigger; the preview leaves it out, as it is drawn anew at every move of a finger.
 */
export function drawEdited(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  recipe: PhotoRecipe,
  cardPicture?: HTMLImageElement,
  font = "sans-serif",
  crisp = false,
) {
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
  if (crisp && pw > cut.sw * 1.1) c.drawImage(enlarged(image, cut, pw, ph), px, py, pw, ph);
  else c.drawImage(image, cut.sx, cut.sy, cut.sw, cut.sh, px, py, pw, ph);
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
export const pageFont = () => getComputedStyle(document.body).fontFamily || "sans-serif";

/** The catalogue card's drawn picture, for the „card“ sticker. */
export function cardPictureUrl(card: string | undefined): string | undefined {
  const entry = card ? STEP_BY_ID.get(card) : undefined;
  return entry ? itemPicture({ emoji: entry.emoji, catalog: card }, "task") : undefined;
}

/** A recipe as it can be opened again: the one it was made with, or a fresh one for a photo chosen before there were edits. */
export function recipeFor(key: string, shape: PhotoShape = "square"): PhotoRecipe | undefined {
  return readEdits()[key] ?? (key.startsWith(EDITED_PREFIX) ? undefined : freshRecipe(key, shape));
}

/** A recipe in the chart's frame (`Plan.photoStyle`): every card's and task's photo of a chart is framed alike. */
export const inStyle = (recipe: PhotoRecipe, style: PhotoStyle): PhotoRecipe => ({ ...recipe, frame: style.frame, color: style.color });

/** The finished photo's width / height, rounded as a chart keeps it. */
const ratioOf = (width: number, height: number) => Math.round((width / height) * 1000) / 1000;

/**
 * A recipe drawn into its finished picture and kept under a new key with the recipe beside it; the original is read
 * from the store unless the window already has it. `card` is the catalogue card, for the „card“ sticker. Undefined when
 * the original is gone or the picture could not be kept.
 */
export async function bakePhoto(recipe: PhotoRecipe, card?: string, original?: HTMLImageElement): Promise<{ key: string; ratio: number } | undefined> {
  let image = original;
  if (!image) {
    const url = await photoUrl(recipe.source);
    image = url ? await loadImage(url).catch(() => undefined) : undefined;
  }
  if (!image) return undefined;
  const cardUrl = recipe.sticker === "card" ? cardPictureUrl(card) : undefined;
  const cardImage = cardUrl ? await loadImage(cardUrl).catch(() => undefined) : undefined;
  const size = editedSize(recipe.shape);
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  drawEdited(canvas, image, recipe, cardImage, pageFont(), true);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  const key = newEditedKey();
  if (!blob || !(await putPhoto(key, blob))) return undefined;
  writeEdit(key, { ...recipe, text: photoText(recipe.text) || undefined });
  return { key, ratio: ratioOf(size.width, size.height) };
}

/** The stickers a photo can carry, without „card“ where it stands for no catalogue card. */
export const stickersFor = (stickers: readonly PhotoSticker[], card: string | undefined): PhotoSticker[] =>
  stickers.filter((s) => s !== "card" || !!cardPictureUrl(card));
