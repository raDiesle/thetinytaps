import type { ReactNode } from "react";
import { DEV } from "@/lib/buildInfo";
import encouragePictures from "../encourage/bilder/*.webp?glob";
import needPictures from "../feelings/bilder/brauche-*.webp?glob";
import feelingPictures from "../feelings/bilder/gefuehl-*.webp?glob";
import comfortPictures from "../feelings/bilder/trost-*.webp?glob";
import kitaPictures from "../kitastory/bilder/kita-*.webp?glob";
import { Art, Pointer } from "./art";
import ownPictures from "./bilder/*.webp?glob";
import type { Item, Pic, Sheet } from "./sheets";
import { useWords, type WordKey } from "./words";

// The pages of „Zum Ausdrucken“ as they are printed, A4 upright: the same pages show small on the screen behind ⚙️
// („Pages“), so everything inside is sized in container units of the page (`cqw`) and a page looks alike at any width.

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
export const pictureUrl = (pic: Pic) => ("draw" in pic ? undefined : FOLDERS[pic.from].get(pic.file));

/** Whether a tile's picture is there: drawn, or painted and made. */
export const hasPicture = (pic: Pic) => "draw" in pic || pictureUrl(pic) !== undefined;

/** Whether every picture a sheet shows is there – the sheet's card waits as „in Bearbeitung“ until then. */
export const sheetComplete = (sheet: Sheet) => sheet.items.every((item) => hasPicture(item.pic));

/** A tile's picture: the drawing, the painted picture, or (dev server only) its placeholder naming the file. */
export function Picture({ pic, className }: { pic: Pic; className: string }) {
  if ("draw" in pic)
    return (
      <div className={`${className} prn-drawn`}>
        <Art drawing={pic.draw} />
      </div>
    );
  const url = pictureUrl(pic);
  if (url) return <img className={className} src={url} alt="" draggable={false} decoding="async" />;
  return <div className={`${className} prn-missing`}>{DEV ? `${FOLDER_PATHS[pic.from]}/bilder/${pic.file}.webp` : null}</div>;
}

/** One A4 page: the sheet's title, the line for grown-ups, what it holds, and the site at its foot. */
function Page({ title, how, children, className = "" }: { title?: string; how?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`prn-page ${className}`}>
      {title && <h2 className="prn-page-title">{title}</h2>}
      {how && <p className="prn-page-how">{how}</p>}
      <div className="prn-page-body">{children}</div>
      <p className="prn-page-foot">littlestepstogrow.com</p>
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

/** Cards eight to a page, 2 × 4, with dashed lines to cut along. */
function CardPages({ sheet }: { sheet: Sheet }) {
  const w = useWords();
  return chunks(sheet.items, 8).map((run, i) => (
    <Page key={i} title={i === 0 ? w(sheet.title) : undefined} how={i === 0 && sheet.how ? w(sheet.how) : undefined}>
      <div className="prn-cards">
        {run.map((item) => (
          <Card key={item.id} item={item} />
        ))}
      </div>
    </Page>
  ));
}

/** A poster: every item with its picture beside its name and the small line under it. */
function PosterPage({ sheet, title }: { sheet: Sheet; title: WordKey }) {
  const w = useWords();
  return (
    <Page title={w(title)} how={sheet.how ? w(sheet.how) : undefined}>
      <div className="prn-poster">
        {sheet.items.map((item) => (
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
function StepsPage({ items, title, how }: { items: Item[]; title: string; how?: string }) {
  const w = useWords();
  return (
    <Page title={title} how={how}>
      <ol className="prn-steps" style={{ gridTemplateRows: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((item, i) => (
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

/** The faces to colour in, then the bear child whole: „Where do you feel it?“ */
function ColouringPages({ sheet }: { sheet: Sheet }) {
  const w = useWords();
  const faces = sheet.items.filter((item) => item.id !== "where");
  const where = sheet.items.find((item) => item.id === "where");
  return (
    <>
      <Page title={w("colourTitle")} how={sheet.how ? w(sheet.how) : undefined}>
        <div className="prn-faces">
          {faces.map((item) => (
            <div key={item.id} className="prn-face">
              <Picture pic={item.pic} className="prn-face-pic" />
              <p className="prn-face-name">{w(item.text)}</p>
              <span className="prn-face-box" />
            </div>
          ))}
        </div>
      </Page>
      {where && (
        <Page title={w(where.text)} how={where.note ? w(where.note) : undefined}>
          <Picture pic={where.pic} className="prn-body-pic" />
        </Page>
      )}
    </>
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
export function WhyPage() {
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

/** The jar's label, twice on a page: one to stick on, one to spare. */
function JarPage() {
  const w = useWords();
  const label = (
    <div className="prn-jar">
      <p className="prn-jar-title">{w("jarTitle")}</p>
      <p className="prn-jar-how">{w("jarHow")}</p>
    </div>
  );
  return (
    <Page>
      <div className="prn-jars">
        {label}
        {label}
      </div>
    </Page>
  );
}

/** The feelings wheel: the eight feelings round a circle, and the pointer to cut out beside it. */
function WheelPage({ sheet }: { sheet: Sheet }) {
  const w = useWords();
  const step = 360 / sheet.items.length;
  return (
    <Page title={w("wheelTitle")} how={w("wheelHow")}>
      <div className="prn-wheel">
        {sheet.items.map((item, i) => (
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
function CornerPage({ sheet }: { sheet: Sheet }) {
  const w = useWords();
  return (
    <Page className="prn-page-sign">
      <div className="prn-sign">
        <p className="prn-sign-title">{w("cornerTitle")}</p>
        <p className="prn-words prn-sign-line">{w("cornerLine")}</p>
        <div className="prn-sign-pics">
          {sheet.items.map((item) => (
            <Picture key={item.id} pic={item.pic} className="prn-sign-pic" />
          ))}
        </div>
      </div>
    </Page>
  );
}

/** The Kita day's two extras: our goodbye ritual and the heart to colour in for the bag. */
function KitaPage({ sheet }: { sheet: Sheet }) {
  const w = useWords();
  const wave = sheet.items.find((item) => item.id === "wave");
  return (
    <Page>
      <div className="prn-ritual" style={{ background: wave?.wash }}>
        <p className="prn-page-title">{w("ritualTitle")}</p>
        {wave && <Picture pic={wave.pic} className="prn-ritual-pic" />}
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

/** Every page of a sheet, in print order. */
export function SheetPages({ sheet }: { sheet: Sheet }) {
  const w = useWords();
  const pages: ReactNode[] = [];
  if (sheet.layout === "cards") pages.push(<CardPages key="cards" sheet={sheet} />);
  if (sheet.layout === "poster") pages.push(<PosterPage key="poster" sheet={sheet} title="feelingsTitle" />);
  if (sheet.layout === "steps") pages.push(<StepsPage key="steps" items={sheet.items} title={w(sheet.title)} how={sheet.how ? w(sheet.how) : undefined} />);
  if (sheet.layout === "colouring") pages.push(<ColouringPages key="colouring" sheet={sheet} />);
  if (sheet.layout === "read") pages.push(<WhyPage key="read" />);
  if (sheet.extra === "jar") pages.push(<JarPage key="jar" />);
  if (sheet.extra === "wheel") pages.push(<WheelPage key="wheel" sheet={sheet} />);
  if (sheet.extra === "corner") pages.push(<CornerPage key="corner" sheet={sheet} />);
  if (sheet.extra === "turns")
    pages.push(<StepsPage key="turns" items={sheet.items.filter((item) => item.id.startsWith("turn-"))} title={w("turnTitle")} how={w("waitParents")} />);
  if (sheet.extra === "kita") pages.push(<KitaPage key="kita" sheet={sheet} />);
  if (sheet.extra === "cards") pages.push(<CardPages key="as-cards" sheet={sheet} />);
  return pages;
}
