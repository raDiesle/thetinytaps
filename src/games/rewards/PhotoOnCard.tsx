import { type CSSProperties, createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { type EnglishFirst, useT } from "@/lib/language";
import { recipeFor, stickersFor } from "./photoDraw";
import { FRAME_SHARE, PHOTO_STICKERS, type PhotoSticker, photoText, TEXT_MAX } from "./photoEdit";
import { STICKER_NAMES, StickerSwatch, useCardImage } from "./photoSwatches";
import { PlusSign } from "./SheetAction";

// An own photo's words and sticker, changed right on its card while the chart is made (user request, 1 December 2026:
// „wysiwyg … direkt im editor auf der aktionskarte“, never in the window that swaps the picture). Two places lie over the
// photo where the drawn photo has them – the sticker's round in its top right corner, the words' band at its foot – pale
// and dashed while empty, a tap on either opens its choice there. The change is drawn into a new photo (`bakePhoto`)
// that takes the old one's place on the chart, so every sheet, print and poster shows it as any photo; ↶ brings back
// the one before.

/** What the editor lends the sheet's photos while the chart is made; missing everywhere else, so nothing shows. */
export interface PhotoCardTools {
  /** Draws the photo anew with these words or this sticker, and puts it on the chart in place of `key`. */
  restyle: (key: string, card: string | undefined, patch: { text?: string; sticker?: PhotoSticker }) => void;
  /** The photos being drawn anew just now, shown pale meanwhile. */
  busy: ReadonlySet<string>;
}

/** The editor's photo tools, given by `ChartEditor` round its sheet. */
export const PhotoTools = createContext<PhotoCardTools | null>(null);

/** The overlay's words, English first, in every app language. */
const WORDS = {
  addSticker: {
    en: "Add a sticker",
    de: "Sticker hinzufügen",
    zh: "添加贴纸",
    hi: "स्टिकर जोड़ें",
    es: "Añadir pegatina",
    ar: "إضافة ملصق",
    ru: "Добавить наклейку",
  },
  changeSticker: {
    en: "Change the sticker",
    de: "Sticker ändern",
    zh: "更换贴纸",
    hi: "स्टिकर बदलें",
    es: "Cambiar la pegatina",
    ar: "تغيير الملصق",
    ru: "Поменять наклейку",
  },
  addWords: {
    en: "Add words to the photo",
    de: "Text aufs Foto schreiben",
    zh: "在照片上加文字",
    hi: "फ़ोटो पर शब्द लिखें",
    es: "Escribir en la foto",
    ar: "كتابة كلمات على الصورة",
    ru: "Добавить надпись на фото",
  },
  changeWords: {
    en: "Change the words",
    de: "Text ändern",
    zh: "修改文字",
    hi: "शब्द बदलें",
    es: "Cambiar el texto",
    ar: "تغيير الكلمات",
    ru: "Изменить надпись",
  },
  words: { en: "Words", de: "Text", zh: "文字", hi: "शब्द", es: "Texto", ar: "كلمات", ru: "Надпись" },
} satisfies Record<string, EnglishFirst>;

/**
 * The places for a card's own photo's sticker and words, laid over the photo while the chart is made (`CardPicture`,
 * the board's task strip). Only where the editor gives `PhotoTools` and the photo's recipe is known.
 */
export function PhotoOnCard({ photo, card }: { photo: string; card?: string }) {
  const tools = useContext(PhotoTools);
  const t = useT();
  const [open, setOpen] = useState<"sticker" | "words" | null>(null);
  const [typed, setTyped] = useState("");
  const spot = useRef<HTMLButtonElement>(null);
  const recipe = tools ? recipeFor(photo) : undefined;
  if (!tools || !recipe) return null;
  const sticker = recipe.sticker ?? "none";
  const words = photoText(recipe.text);
  const stop = (event: React.SyntheticEvent) => event.stopPropagation();
  const change = (patch: { text?: string; sticker?: PhotoSticker }) => tools.restyle(photo, card, patch);
  const commit = () => {
    setOpen(null);
    if (photoText(typed) !== words) change({ text: photoText(typed) });
  };
  const stickerName = t(sticker === "none" ? WORDS.addSticker : WORDS.changeSticker);
  const wordsName = t(words ? WORDS.changeWords : WORDS.addWords);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only keeps its buttons' taps and keys from the card under them
    <span
      className={`pl-photo-tools${tools.busy.has(photo) ? " busy" : ""}`}
      style={{ "--pl-photo-f": FRAME_SHARE[recipe.frame] } as CSSProperties}
      onClick={stop}
      onKeyDown={stop}
    >
      <button
        ref={spot}
        type="button"
        className={`pl-photo-sticker${sticker === "none" ? "" : " set"}`}
        title={stickerName}
        aria-label={stickerName}
        aria-expanded={open === "sticker"}
        onClick={() => setOpen(open === "sticker" ? null : "sticker")}
      >
        {sticker === "none" && <PlusSign />}
      </button>
      {open === "sticker" && (
        <StickerChoice
          anchor={spot}
          card={card}
          value={sticker}
          onPick={(next) => {
            setOpen(null);
            if (next !== sticker) change({ sticker: next });
          }}
          onClose={() => setOpen(null)}
        />
      )}
      {open === "words" ? (
        <input
          type="text"
          className="pl-photo-words pl-photo-typing"
          // biome-ignore lint/a11y/noAutofocus: the grown-up tapped the place to type there
          autoFocus
          maxLength={TEXT_MAX}
          value={typed}
          aria-label={wordsName}
          onChange={(event) => setTyped(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === "Enter") commit();
            else if (event.key === "Escape") setOpen(null);
          }}
        />
      ) : (
        <button
          type="button"
          className={`pl-photo-words${words ? " set" : ""}`}
          title={wordsName}
          aria-label={wordsName}
          onClick={() => {
            setTyped(words);
            setOpen("words");
          }}
        >
          {!words && (
            <>
              <PlusSign />
              <span className="pl-photo-words-name">{t(WORDS.words)}</span>
            </>
          )}
        </button>
      )}
    </span>
  );
}

/**
 * The stickers to pick, in a small sheet beside the photo's round: none, the card's own picture where it has one, star,
 * heart, sun and moon. It lies over the page (a card is too small to hold it), closes on a pick, Esc or a tap beside it.
 */
function StickerChoice({
  anchor,
  card,
  value,
  onPick,
  onClose,
}: {
  anchor: React.RefObject<HTMLButtonElement | null>;
  card: string | undefined;
  value: PhotoSticker;
  onPick: (sticker: PhotoSticker) => void;
  onClose: () => void;
}) {
  const t = useT();
  const image = useCardImage(card);
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ left: number; top: number }>();

  // Under the round, kept inside the window.
  useLayoutEffect(() => {
    const spot = anchor.current?.getBoundingClientRect();
    const own = box.current?.getBoundingClientRect();
    if (!spot || !own) return;
    const left = Math.min(window.innerWidth - own.width - 8, Math.max(8, spot.left + spot.width / 2 - own.width / 2));
    const below = spot.bottom + 6;
    const top = below + own.height > window.innerHeight - 8 ? Math.max(8, spot.top - own.height - 6) : below;
    setAt({ left, top });
  }, [anchor]);

  useEffect(() => {
    const away = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!box.current?.contains(target) && !anchor.current?.contains(target)) onClose();
    };
    const key = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("pointerdown", away, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away, true);
      document.removeEventListener("keydown", key);
    };
  }, [anchor, onClose]);

  const name = t(WORDS.changeSticker);
  return createPortal(
    // biome-ignore lint/a11y/useKeyWithClickEvents: only keeps a pick's tap from the sheet under it; its buttons take the keys
    <div
      ref={box}
      className="pl-photo-pop"
      role="group"
      aria-label={name}
      style={at ? { left: at.left, top: at.top } : { visibility: "hidden" }}
      onClick={(event) => event.stopPropagation()}
    >
      {stickersFor(PHOTO_STICKERS, card).map((id) => (
        <button key={id} type="button" className="pl-photo-pick" aria-pressed={id === value} title={t(STICKER_NAMES[id])} onClick={() => onPick(id)}>
          <StickerSwatch sticker={id} card={image} />
          <span className="pl-photo-pick-name">{t(STICKER_NAMES[id])}</span>
        </button>
      ))}
    </div>,
    document.body,
  );
}
