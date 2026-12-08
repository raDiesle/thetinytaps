import { DEV } from "@/lib/buildInfo";
import { useT } from "@/lib/language";
import pictureFiles from "./bilder/*.webp?glob";
import { FOR_NAME, POSTER_TITLE, SENTENCES, type Sentence } from "./content";
import type { EncourageSettings } from "./settings";

/** The painted pictures that are made, by sentence id (`bilder/<id>.webp`). */
export const PICTURES = new Map(Object.entries(pictureFiles).map(([file, url]) => [file.slice(file.lastIndexOf("/") + 1, -5), url]));

/** The line over the poster: „For Mila“, or the poster's title where no name is set. */
export function useHeading(name: string) {
  const t = useT();
  const trimmed = name.trim();
  return trimmed ? t(FOR_NAME).replace("{name}", trimmed) : t(POSTER_TITLE);
}

/** A sentence's picture, or (only on the dev server, the game is not published before they are made) its placeholder. */
export function Picture({ sentence, className }: { sentence: Sentence; className: string }) {
  const url = PICTURES.get(sentence.id);
  if (url) return <img className={className} src={url} alt="" draggable={false} decoding="async" />;
  return <div className={`${className} mut-missing`}>{DEV ? `bilder/${sentence.id}.webp` : null}</div>;
}

/** One sentence under its picture, set as a story's sentence is (the book's serif, its first letter big and red). */
export function Words({ sentence, className }: { sentence: Sentence; className: string }) {
  const t = useT();
  return <p className={className}>{t(sentence.text)}</p>;
}

/**
 * The poster as it is printed: one sheet of A4 or A3 upright, the line with the child's name on top, the ten sentences
 * in two columns, each picture beside its sentence. Sized in container units of the sheet, so A3 is A4 made bigger –
 * and the same sheet, scaled down, is the print view of the mode „Poster“ (`PosterView`).
 */
export function PosterSheet({ settings }: { settings: EncourageSettings }) {
  const heading = useHeading(settings.name);
  return (
    <div className={`mut-sheet mut-sheet-${settings.paper.toLowerCase()}`}>
      <h1 className="mut-sheet-title">{heading}</h1>
      <div className="mut-sheet-grid">
        {SENTENCES.map((sentence) => (
          <div key={sentence.id} className="mut-sheet-tile" style={{ background: sentence.wash }}>
            <Picture sentence={sentence} className="mut-sheet-pic" />
            <Words sentence={sentence} className="mut-sheet-words" />
          </div>
        ))}
      </div>
      <p className="mut-sheet-foot">littlestepstogrow.com</p>
    </div>
  );
}

/** The ink of the drawings, the books' dark purple line (as `ControlIcon`). */
export const INK = "#2a1e5c";

/** A printer drawn in ink, a sheet coming out of it: the print button's sign and part of the „Poster“ card. */
export function PrinterIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden>
      <g fill="none" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
        <path d="M12 15 V6 H28 V15" fill="#fffdf6" />
        <rect x={5} y={15} width={30} height={14} rx={3} fill="#f6c945" />
        <path d="M12 24 H28 V35 H12 Z" fill="#fffdf6" />
        <path d="M15.5 28.5 H24.5 M15.5 31.5 H22" strokeWidth={1.8} />
        <circle cx={29.5} cy={19.5} r={1.2} fill={INK} strokeWidth={0} />
      </g>
    </svg>
  );
}
