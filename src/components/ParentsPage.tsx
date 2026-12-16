import { useEffect } from "react";
import { StepBack } from "@/components/StepBack";
import { useT } from "@/lib/language";
import { playPageTurn } from "@/lib/sfx";
import "./parentsPage.css";

/** One page read for a story's parents' page: the body that wrote it and where it stands. */
export interface ParentsSource {
  /** Who wrote it and its title, as the page itself names them („NHS – Bumps and bruises“), never translated. */
  name: string;
  /** Its address, opened in a new tab. */
  url: string;
}

/**
 * A few words for the parents after a story (U-25), already in the language shown: what the story shows and what helps,
 * then where that advice comes from. The same words are meant as the story's video description, so they stand on their
 * own, plain text without markup.
 */
export interface ParentsNote {
  /** A few short paragraphs, each one thought: what the story models and what the sources advise. */
  points: string[];
  /** The pages the advice comes from, read before it was written. */
  sources: ParentsSource[];
  /** The language the points are in, where it isn't the app's (a story not yet translated shows its English). */
  lang?: string;
  /**
   * False leaves out the advice every other story ends with, to stop and ask along the way: a bedtime story is read
   * through quietly and prepares for nothing, so its own points say how to read it (Q-18).
   */
  together?: boolean;
}

/** The name of the page and of the small link to it under the story's last page. */
export const FOR_PARENTS = {
  en: "For parents",
  de: "Für Eltern",
  zh: "写给家长",
  hi: "माता-पिता के लिए",
  es: "Para las familias",
  ar: "للأهل",
  ru: "Для родителей",
};

/**
 * The advice every story's page ends with (but a bedtime story's, `together`): read it several times together and ask along the way – so the picture book
 * that helped children before an operation was read (research „alltagsgeschichten“, the study „Tom is in Hospital“).
 */
const READ_TOGETHER = {
  en: "Read the story together several times, and stop now and then to ask: What is happening here? How does it feel? What comes next? A story your child knows well is one they can tell along with you – and remember when the real moment comes.",
  de: "Lesen Sie die Geschichte mehrmals gemeinsam und halten Sie zwischendurch an, um zu fragen: Was passiert hier? Wie fühlt sich das an? Was kommt jetzt? Eine Geschichte, die ein Kind gut kennt, kann es mit Ihnen erzählen – und sich daran erinnern, wenn der echte Moment kommt.",
  zh: "和孩子一起多读几遍这个故事，时不时停下来问问：这里发生了什么？感觉怎么样？接下来会怎样？孩子熟悉的故事，能跟着您一起讲，等真正的时刻到来时，也会想起它。",
  hi: "यह कहानी बच्चे के साथ कई बार पढ़िए, और बीच-बीच में रुककर पूछिए: यहाँ क्या हो रहा है? कैसा लग रहा है? आगे क्या होगा? जो कहानी बच्चा अच्छी तरह जानता है, उसे वह आपके साथ सुना सकता है – और असली पल आने पर उसे याद कर सकता है।",
  es: "Lean juntos la historia varias veces y paren de vez en cuando para preguntar: ¿Qué pasa aquí? ¿Cómo se siente? ¿Qué viene ahora? Una historia que el niño o la niña conoce bien la puede contar con ustedes, y recordarla cuando llegue el momento de verdad.",
  ar: "اقرؤوا القصة معًا عدّة مرّات، وتوقّفوا بين حين وآخر لتسألوا: ماذا يحدث هنا؟ بماذا يشعر الصغير؟ ماذا سيحدث الآن؟ القصة التي يعرفها الطفل جيدًا يستطيع أن يرويها معكم، وأن يتذكّرها حين تأتي اللحظة الحقيقية.",
  ru: "Читайте историю вместе несколько раз и время от времени останавливайтесь, чтобы спросить: что здесь происходит? Каково это? Что будет дальше? Историю, которую ребёнок хорошо знает, он может рассказывать вместе с вами – и вспомнить, когда наступит настоящий момент.",
};

const SOURCES = { en: "Sources", de: "Quellen", zh: "资料来源", hi: "स्रोत", es: "Fuentes", ar: "المصادر", ru: "Источники" };

const BACK = {
  en: "Back to the story",
  de: "Zurück zur Geschichte",
  zh: "回到故事",
  hi: "कहानी पर वापस",
  es: "Volver a la historia",
  ar: "العودة إلى القصة",
  ru: "Назад к истории",
};

/**
 * The page after a story's end that only grown-ups read (U-25): a sheet of the book's paper laid over the last page,
 * with the story's title, what it shows and what helps, the advice to read it together several times, and the sources as
 * links. Nothing on it is for the child: no picture, no voice, no sound but the page turning; a tap on the paper does
 * nothing, ◀ (and ← or Backspace) goes back to the story's end, which stays as it was under the sheet.
 */
export function ParentsPage({ title, note, onBack }: { title: string; note: ParentsNote; onBack: () => void }) {
  const t = useT();
  const back = () => {
    playPageTurn(0.6);
    onBack();
  };
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === "ArrowLeft" || e.key === "Backspace") {
        // The book's own keys stay off while the sheet is open.
        e.stopImmediatePropagation();
        playPageTurn(0.6);
        onBack();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onBack]);
  return (
    <div className="pp-sheet" data-tap-root onPointerDown={(e) => e.stopPropagation()}>
      <div className="pp-scroll">
        <article className="pp-page">
          <p className="pp-kicker">{t(FOR_PARENTS)}</p>
          <h2 className="pp-title">{title}</h2>
          <div lang={note.lang}>
            {note.points.map((point) => (
              <p key={point} className="pp-point">
                {point}
              </p>
            ))}
          </div>
          {note.together !== false && <p className="pp-point pp-together">{t(READ_TOGETHER)}</p>}
          <h3 className="pp-sources-title">{t(SOURCES)}</h3>
          <ul className="pp-sources">
            {note.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.name}
                </a>
              </li>
            ))}
          </ul>
        </article>
      </div>
      {/* The book's own small, quiet ◀ (`StepBack`), printed in the bottom left corner. */}
      <StepBack printed className="cb-back" label={t(BACK)} onBack={back} />
    </div>
  );
}
