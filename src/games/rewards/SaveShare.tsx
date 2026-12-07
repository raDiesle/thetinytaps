// „Speichern“ and „Teilen“ as two small drawn signs on a tab joined to the top edge of the picture they save (user
// request, 7 December 2026: „mach die Buttons von ‚Speichern‘ und ‚Teilen‘ kleiner und hänge sie als nur Symbol direkt
// oben an das Bild an“): the photo prints' and the poster's alike. Their words are the tooltip and are read out.

import { type EnglishFirst, useT } from "@/lib/language";

/** „Speichern“: the sign's tooltip and name. */
const SAVE: EnglishFirst = { en: "Save", de: "Speichern", zh: "保存", hi: "सेव करें", es: "Guardar", ar: "حفظ", ru: "Сохранить" };
/** „Teilen“: the sign's tooltip and name. */
const SHARE: EnglishFirst = { en: "Share", de: "Teilen", zh: "分享", hi: "शेयर करें", es: "Compartir", ar: "مشاركة", ru: "Поделиться" };

/** An arrow down into a tray: the picture comes onto the device. */
function SaveSign() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5 v11 M7 10 l5 5 5 -5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M4 15.5 v3.5 a1.5 1.5 0 0 0 1.5 1.5 h13 a1.5 1.5 0 0 0 1.5 -1.5 v-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Three dots joined: the usual sign for handing something on. */
function ShareSign() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 11 L16 6.5 M8 13 L16 17.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="6" cy="12" r="3" fill="currentColor" />
      <circle cx="18" cy="5.5" r="3" fill="currentColor" />
      <circle cx="18" cy="18.5" r="3" fill="currentColor" />
    </svg>
  );
}

/** The tab on the picture's top edge: save always, share where the browser can share files. */
export function SaveShare({ url, blob, file, className }: { url: string; blob: Blob; file: string; className?: string }) {
  const t = useT();
  return (
    <figcaption className={`rw-save-share${className ? ` ${className}` : ""}`}>
      <a className="rw-photo-button" href={url} download={file} title={t(SAVE)} aria-label={t(SAVE)}>
        <SaveSign />
      </a>
      {canShare(blob) && (
        <button type="button" className="rw-photo-button" onClick={() => share(blob, file)} title={t(SHARE)} aria-label={t(SHARE)}>
          <ShareSign />
        </button>
      )}
    </figcaption>
  );
}

/** Phones can hand a picture straight to the photo app or a photo service's app. */
function canShare(blob: Blob) {
  try {
    return typeof navigator.canShare === "function" && navigator.canShare({ files: [new File([blob], "bild.jpg", { type: "image/jpeg" })] });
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
