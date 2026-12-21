import { createContext, memo, type ReactNode, use } from "react";
import { DEV } from "@/lib/buildInfo";
import encouragePictures from "../encourage/bilder/*.webp?glob";
import needPictures from "../feelings/bilder/brauche-*.webp?glob";
import feelingPictures from "../feelings/bilder/gefuehl-*.webp?glob";
import comfortPictures from "../feelings/bilder/trost-*.webp?glob";
import kitaPictures from "../kitastory/bilder/kita-*.webp?glob";
import { Art, Pointer } from "./art";
import ownPictures from "./bilder/*.webp?glob";
import { type Item, type Part, type Pic, type Sheet, sheetItems } from "./sheets";
import { useWords } from "./words";

// The pages of „Sprüche & Karten“ as they are printed, A4 upright: the same pages are what the screen shows, smaller, so
// everything inside is sized in container units of the page (`cqw`) and a page looks alike at any width.

/** A folder's pictures by their file name without `.webp` (a glob's keys may carry the path). */
const byName = (files: Record<string, string>) => new Map(Object.entries(files).map(([file, url]) => [file.slice(file.lastIndexOf("/") + 1, -5), url]));

const FOLDERS = {
  own: byName(ownPictures),
  poster: byName(encouragePictures),
  feelings: byName({ ...feelingPictures, ...needPictures, ...comfortPictures }),
  kita: byName(kitaPictures),
};

/** Where a painted picture's file is, for the placeholder on the dev server. */
const FOLDER_PATHS = { own: "printables", poster: "encourage", feelings: "feelings", kita: "kitastory" };

/** The url of a painted picture, or undefined while it is not made. */
const pictureUrl = (pic: Pic) => ("draw" in pic ? undefined : FOLDERS[pic.from].get(pic.file));

/** Whether a tile's picture is there: drawn, or painted and made. */
const hasPicture = (pic: Pic) => "draw" in pic || pictureUrl(pic) !== undefined;

/** Whether every picture a sheet shows is there: the built site leaves a sheet out until then. */
export const sheetComplete = (sheet: Sheet) => sheetItems(sheet).every((item) => hasPicture(item.pic));

/**
 * Whether painted pictures load only as they come near the screen: on the screen's long page yes, in what is printed
 * no – there every picture must be there when the print dialog opens.
 */
export const LazyPictures = createContext(false);

/** A picture on a page: the drawing, the painted picture, or (dev server only) its placeholder naming the file. */
export function Picture({ pic, className }: { pic: Pic; className: string }) {
  const lazy = use(LazyPictures);
  if ("draw" in pic)
    return (
      <div className={`${className} prn-drawn`}>
        <Art drawing={pic.draw} />
      </div>
    );
  const url = pictureUrl(pic);
  if (url) return <img className={className} src={url} alt="" draggable={false} decoding="async" loading={lazy ? "lazy" : undefined} />;
  return <div className={`${className} prn-missing`}>{DEV ? `${FOLDER_PATHS[pic.from]}/bilder/${pic.file}.webp` : null}</div>;
}

/** One A4 page: the sheet's title, the line for grown-ups, what it holds, and the site at its foot. */
function Page({ title, how, children, className = "" }: { title?: string; how?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`prn-page ${className}`}>
      {/* The page measures its width (`cqw`) for what lies inside it, its margins too – on the page itself they would
          measure the window. */}
      <div className="prn-page-sheet">
        {title && <h3 className="prn-page-title">{title}</h3>}
        {how && <p className="prn-page-how">{how}</p>}
        <div className="prn-page-body">{children}</div>
        <p className="prn-page-foot">littlestepstogrow.com</p>
      </div>
    </section>
  );
}

/** Splits `items` into runs of `size`. */
const chunks = <T,>(items: T[], size: number) => Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, i * size + size));

/** A card to cut out: picture, sentence, and the small line for grown-ups saying when it fits, framed in its theme's colour. */
function Card({ item }: { item: Item }) {
  const w = useWords();
  return (
    <div className="prn-card" style={{ background: item.wash }}>
      <Picture pic={item.pic} className="prn-card-pic" />
      <p className="prn-words prn-card-words">{w(item.text)}</p>
      {item.note && <p className="prn-card-note">{w(item.note)}</p>}
    </div>
  );
}

/**
 * The pages a run of cards needs, by how many cards stand on each: `perPage` to a page in two columns; a page with fewer
 * spreads them over its whole height (six cards, three rows), unless it has a `tail` – the jar's label – which takes
 * the room under half a page of cards.
 */
export const cardPages = (count: number, perPage = 8, tail = false) => {
  const runs = chunks(
    Array.from({ length: count }, (_, i) => i),
    perPage,
  ).map((run) => run.length);
  const last = runs.at(-1) ?? 0;
  return { runs, tailPage: tail && last * 2 > perPage ? "own" : tail ? "shared" : "none" } as const;
};

/** Cards in two columns with dashed lines to cut along, filling their pages (`cardPages`). */
function CardPages({ part }: { part: Extract<Part, { kind: "cards" }> }) {
  const w = useWords();
  const perPage = part.perPage ?? 8;
  const { tailPage } = cardPages(part.items.length, perPage, !!part.tail);
  const runs = chunks(part.items, perPage);
  const pages = runs.map((run, i) => {
    const last = i === runs.length - 1;
    const shared = last && tailPage === "shared";
    // Rows as many as the run needs; a page sharing its room with the label keeps the rows a full page would have.
    const rows = shared ? perPage / 2 : Math.ceil(run.length / 2);
    return (
      <Page key={i} title={i === 0 ? w(part.title) : undefined} how={i === 0 && part.how ? w(part.how) : undefined}>
        <div
          className={`prn-cards${shared ? " prn-cards-half" : ""}`}
          style={{ gridTemplateRows: `repeat(${Math.ceil(run.length / 2)}, minmax(0, 1fr))`, flexGrow: shared ? Math.ceil(run.length / 2) : 1 }}
        >
          {run.map((item) => (
            <Card key={item.id} item={item} />
          ))}
        </div>
        {shared && (
          <div className="prn-jar-room" style={{ flexGrow: rows - Math.ceil(run.length / 2) }}>
            <JarLabel />
          </div>
        )}
      </Page>
    );
  });
  if (tailPage === "own")
    pages.push(
      <Page key="jar">
        <div className="prn-jars">
          <JarLabel />
          <JarLabel />
        </div>
      </Page>,
    );
  return pages;
}

/** A poster: every item with its picture beside its name and the small line under it. */
function PosterPage({ part }: { part: Extract<Part, { kind: "poster" }> }) {
  const w = useWords();
  return (
    <Page title={w(part.title)} how={part.how ? w(part.how) : undefined}>
      <div className="prn-poster">
        {part.items.map((item) => (
          <div key={item.id} className="prn-poster-tile" style={{ background: item.wash }}>
            <Picture pic={item.pic} className="prn-poster-pic" />
            <div>
              <p className="prn-poster-name">{w(item.text)}</p>
              {item.note && <p className="prn-poster-note">{w(item.note)}</p>}
            </div>
          </div>
        ))}
      </div>
    </Page>
  );
}

/** Steps one under the other, numbered, to hang up: the way to make it good again, the Kita day, taking turns. */
function StepsPage({ part }: { part: Extract<Part, { kind: "steps" }> }) {
  const w = useWords();
  return (
    <Page title={w(part.title)} how={part.how ? w(part.how) : undefined}>
      <ol className="prn-steps" style={{ gridTemplateRows: `repeat(${part.items.length}, minmax(0, 1fr))` }}>
        {part.items.map((item, i) => (
          <li key={item.id} className="prn-step" style={{ background: item.wash }}>
            <span className="prn-step-number">{i + 1}</span>
            <Picture pic={item.pic} className="prn-step-pic" />
            <p className="prn-words prn-step-words">{w(item.text)}</p>
          </li>
        ))}
      </ol>
    </Page>
  );
}

/** The faces to colour in, 2 × 3, each with its name and a box to tick today. */
function FacesPage({ part }: { part: Extract<Part, { kind: "faces" }> }) {
  const w = useWords();
  return (
    <Page title={w("colourTitle")} how={part.how ? w(part.how) : undefined}>
      <div className="prn-faces">
        {part.items.map((item) => (
          <div key={item.id} className="prn-face">
            <Picture pic={item.pic} className="prn-face-pic" />
            <p className="prn-face-name">{w(item.text)}</p>
            <span className="prn-face-box" />
          </div>
        ))}
      </div>
    </Page>
  );
}

/** What the parents' page names as read: authors and bodies, as their own names (the study `mutmach-saetze` has the links). */
const SOURCES = [
  "Gunderson et al. (2013): Parent praise to 1- to 3-year-olds",
  "Brummelman et al. (2014, 2015, 2017): inflated praise, origins of narcissism",
  "Wood, Perunovic & Lee (2009): positive self-statements",
  "Papilio: Elternschätze – Loben",
  "Zero to Three: Promoting self-confidence and self-esteem",
  "John Gottman: accept feelings, limit actions",
  "Daniel J. Siegel & Tina Payne Bryson: The Power of Showing Up",
  "Jesper Juul",
];

/** P-05: why these sentences, for grown-ups, one page to read. */
function WhyPage() {
  const w = useWords();
  return (
    <Page title={w("sheetWhy")} className="prn-page-read">
      <div className="prn-read">
        {(["whyP1", "whyP2", "whyP3", "whyP4", "whyP5"] as const).map((key) => (
          <p key={key}>{w(key)}</p>
        ))}
        <h3>{w("whySources")}</h3>
        <ul>
          {SOURCES.map((source) => (
            <li key={source} dir="ltr">
              {source}
            </li>
          ))}
        </ul>
      </div>
    </Page>
  );
}

/** The label for the jar of encouragement cards. */
function JarLabel() {
  const w = useWords();
  return (
    <div className="prn-jar">
      <p className="prn-jar-title">{w("jarTitle")}</p>
      <p className="prn-jar-how">{w("jarHow")}</p>
    </div>
  );
}

/** The feelings wheel: the eight feelings round a circle, and the pointer to cut out beside it. */
function WheelPage({ part }: { part: Extract<Part, { kind: "wheel" }> }) {
  const w = useWords();
  const step = 360 / part.items.length;
  return (
    <Page title={w("wheelTitle")} how={w("wheelHow")}>
      <div className="prn-wheel">
        {part.items.map((item, i) => (
          <div key={item.id} className="prn-wheel-slot" style={{ transform: `rotate(${i * step}deg) translateY(-30cqw) rotate(${-i * step}deg)` }}>
            <Picture pic={item.pic} className="prn-wheel-pic" />
            <p className="prn-wheel-name">{w(item.text)}</p>
          </div>
        ))}
        <span className="prn-wheel-hub" />
      </div>
      <div className="prn-pointer">
        <Pointer />
      </div>
    </Page>
  );
}

/** The cosy corner's sign: its name big, its line, the ways to calm down small round it. */
function CornerPage({ part }: { part: Extract<Part, { kind: "corner" }> }) {
  const w = useWords();
  return (
    <Page className="prn-page-sign">
      <div className="prn-sign">
        <p className="prn-sign-title">{w("cornerTitle")}</p>
        <p className="prn-words prn-sign-line">{w("cornerLine")}</p>
        <div className="prn-sign-pics">
          {part.items.map((item) => (
            <Picture key={item.id} pic={item.pic} className="prn-sign-pic" />
          ))}
        </div>
      </div>
    </Page>
  );
}

/** The Kita day's two extras: our goodbye ritual and the heart to colour in for the bag. */
function KitaPage({ part }: { part: Extract<Part, { kind: "kita" }> }) {
  const w = useWords();
  const { wave } = part;
  return (
    <Page>
      <div className="prn-ritual" style={{ background: wave.wash }}>
        <p className="prn-page-title">{w("ritualTitle")}</p>
        <Picture pic={wave.pic} className="prn-ritual-pic" />
        <p className="prn-words prn-ritual-line">{w("ritualLine")}</p>
      </div>
      <p className="prn-page-title">{w("heartTitle")}</p>
      <p className="prn-page-how">{w("heartHow")}</p>
      <div className="prn-hearts">
        <Art drawing="heart" />
        <Art drawing="heart" />
      </div>
    </Page>
  );
}

/** The bear child whole: „Where do you feel it?“ */
function BodyPage({ part }: { part: Extract<Part, { kind: "body" }> }) {
  const w = useWords();
  return (
    <Page title={w(part.item.text)} how={part.item.note ? w(part.item.note) : undefined}>
      <Picture pic={part.item.pic} className="prn-body-pic" />
    </Page>
  );
}

/** The pages of one part. */
function PartPages({ part }: { part: Part }) {
  switch (part.kind) {
    case "cards":
      return <CardPages part={part} />;
    case "poster":
      return <PosterPage part={part} />;
    case "wheel":
      return <WheelPage part={part} />;
    case "steps":
      return <StepsPage part={part} />;
    case "faces":
      return <FacesPage part={part} />;
    case "body":
      return <BodyPage part={part} />;
    case "read":
      return <WhyPage />;
    case "corner":
      return <CornerPage part={part} />;
    case "kita":
      return <KitaPage part={part} />;
  }
}

/**
 * Every page of a sheet, in print order. Sheets are fixed data, so scrolling the long page (which names the sheet in
 * view) or printing another sheet never draws these pages again (`memo`); a new language still does, through `useWords`.
 */
export const SheetPages = memo(function SheetPages({ sheet }: { sheet: Sheet }) {
  return sheet.parts.map((part, i) => <PartPages key={i} part={part} />);
});

/** How many A4 pages a sheet prints. */
export const pageCount = (sheet: Sheet) =>
  sheet.parts.reduce((sum, part) => {
    if (part.kind !== "cards") return sum + 1;
    const { runs, tailPage } = cardPages(part.items.length, part.perPage, !!part.tail);
    return sum + runs.length + (tailPage === "own" ? 1 : 0);
  }, 0);
