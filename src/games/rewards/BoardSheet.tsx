import type { CSSProperties, ReactNode } from "react";
import { dayKey } from "@/lib/days";
import { type Localized, useAppLanguage, useT } from "@/lib/language";
import { type TapState, tapState } from "@/lib/tapTargets";
import {
  AUTO_TITLES,
  type Board,
  type BoardTask,
  boardDays,
  cellKey,
  type CollectWay,
  collectWays,
  MAX_COLLECT,
  MAX_WAYS,
  wayCount,
  isFilled,
  isTemplateTitle,
  type LinkedDays,
  MAX_TASKS,
  type DayField,
  type DayPart,
  DAY_ORDER,
  dayFields,
  fourWeeks,
  periodDays,
  progress,
  taskSlots,
  weekday,
} from "./board";
import { PartSignPic, signSetOf, type WithSigns } from "./daySigns";
import {
  type CatalogMark,
  DAY_NAMES,
  dayNamesIn,
  isWeekend,
  frameClass,
  prizeClass,
  MARK_BY_ID,
  MARKS,
  REWARD_BY_ID,
  type Slot,
  TASK_BY_ID,
  TEMPLATES,
  THEME_BY_ID,
  THEMES,
  motifClass,
  themeVars,
} from "./catalog";
import { ItemPic, MarkPic, PartyPic } from "./pictures";
import { PrizeBack, PrizeDeco, RewardWords } from "./RewardField";
import { CHANGE_REWARD, NO_REWARD, PlusSign, RewardActions, SheetAction } from "./SheetAction";
import { ChildPhoto, photoHead, photoInCorner } from "./ChildPhoto";
import { SheetTitle, titleMarkOf } from "./SheetTitle";
import { groundClass, SheetGround } from "./SheetGround";

/** „Woche vom ____“: the line on a printed week to write its first day on. */
export const WEEK_OF: Localized = { de: "Woche vom", en: "Week of", zh: "起始日期", hi: "हफ़्ता शुरू", es: "Semana del", ar: "أسبوع يبدأ في", ru: "Неделя с" };

/** Goals up to this many stars show one dot each under the reward; more show a bar. */
const MAX_DOTS = 15;

/** What a field is now: has its star, can get one, or lies in the future (a later day of the week or month). */
export type FieldState = "filled" | "open" | "future";

/** How a sheet is drawn: on screen with the stars there are, or empty on paper. */
export interface SheetLook {
  print: boolean;
  /** Paper only: grey instead of colours, to save ink. */
  color: boolean;
  /** Paper only: the mark's outline in each field, to colour in. */
  colorIn: boolean;
}

export const SCREEN_LOOK: SheetLook = { print: false, color: true, colorIn: false };

/** The heading: the grown-up's own, or one made from the kind and the child's name. */
export function useBoardTitle() {
  const t = useT();
  return (board: Board) => {
    const own = board.title.trim();
    const template = TEMPLATES.find((tpl) => tpl.id === board.template)?.title;
    if (own) return isTemplateTitle(own, template) ? t(template) : own;
    return t(AUTO_TITLES[board.kind])(board.childName.trim());
  };
}

/** A task's words: the grown-up's own or the catalogue's. */
export function useTaskLabel() {
  const t = useT();
  return (task: { label?: string; catalog?: string }) => {
    const known = task.catalog ? TASK_BY_ID.get(task.catalog)?.label : undefined;
    return task.label ?? (known ? t(known) : "");
  };
}

/** A reward's words: the grown-up's own or the catalogue's. */
export function useRewardLabel() {
  const t = useT();
  return (reward: { label?: string; catalog?: string }) => {
    const known = reward.catalog ? REWARD_BY_ID.get(reward.catalog)?.label : undefined;
    return reward.label ?? (known ? t(known) : "");
  };
}

/**
 * Where the fields of a collecting board go: a path that winds left to right, then right
 * to left, through a grid about as wide as the board, with the reward as the last stop.
 * Returns the grid size and the cell of each stop (`stops` = fields + 1). The columns are the ones that give the
 * biggest square cells in a box of that `aspect` – a guess from the square root once left a wide, low way with the
 * reward alone in a flat second row.
 */
export function snakeLayout(stops: number, aspect: number): { cols: number; rows: number; cells: { row: number; col: number }[] } {
  let cols = Math.min(2, stops);
  const size = (c: number) => Math.min(aspect / c, 1 / Math.ceil(stops / c));
  for (let c = cols + 1; c <= stops; c++) if (size(c) > size(cols)) cols = c;
  const rows = Math.ceil(stops / cols);
  const cells = Array.from({ length: stops }, (_, i) => {
    const row = Math.floor(i / cols);
    const step = i % cols;
    return { row, col: row % 2 === 0 ? step : cols - 1 - step };
  });
  return { cols, rows, cells };
}

/**
 * A board as one picture, the same on screen and on paper: the heading, the fields
 * (a week grid, today's cards or a winding path) and the reward with a dot per star.
 * Pure markup – the screen adds its taps through `data-field` (see BoardScreen),
 * and every size is relative to the sheet (container units), so it fills a phone, a
 * tablet or an A4 page alike.
 */
export function BoardSheet({
  board,
  stars,
  examples,
  linked,
  today,
  day = today,
  look,
  aspect,
  fresh,
  edit = false,
  onTitle,
  onRewardWords,
}: {
  board: Board;
  stars: Record<string, number> | undefined;
  /** Example stars to show pale where there is no real one (`exampleStars`); never on paper. */
  examples?: Record<string, number> | null;
  linked: LinkedDays;
  /** The real today: highlighted, and the days after it can't get a star yet. */
  today: Date;
  /** A day of the week, month or day shown – today's unless a grown-up looks back. */
  day?: Date;
  look: SheetLook;
  /** Width / height of the sheet, for the path of a collecting board. */
  aspect: number;
  /** The field that just got its star, to pop it in. */
  fresh?: string | null;
  /** Being made or changed: its tasks in a row to tap, and its reward to tap (`data-edit`), never on paper. */
  edit?: boolean;
  /** While it is made: the heading typed right on the sheet. */
  onTitle?: (title: string) => void;
  /** While it is made: the reward's own words typed right on the sheet (`RewardWords`). */
  onRewardWords?: (label: string | undefined) => void;
}) {
  const t = useT();
  const { speechLang } = useAppLanguage();
  const boardTitle = useBoardTitle();
  const title = boardTitle(board);
  const editing = edit && !look.print;
  const rewardLabel = useRewardLabel();
  const theme = THEME_BY_ID.get(board.theme) ?? THEMES[0];
  const mark = MARK_BY_ID.get(board.mark) ?? MARKS[0];
  // Paper starts empty: the stars come on it with stickers or crayons.
  const real = look.print ? undefined : stars;
  const example = look.print || !examples ? undefined : examples;
  // Examples and real stars together; a collecting way's count is the greater of the two.
  const shown = example ? { ...example, ...real, ...maxCounts(example, real) } : real;
  const { count, goal } = progress(board, shown, linked, day);
  const realCount = example ? progress(board, real, linked, day).count : count;
  // Grey prints take their colours from .rw-grey; inline ones would win over it.
  const grey = greyPrint(look);
  const style = grey ? undefined : (themeVars(theme) as CSSProperties);
  const fieldProps = { mark, look, fresh, example, signs: board as WithSigns };
  const dateFormat = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(speechLang, options);

  // The child's photo (user request, November 2026): in a corner of the head, which grows to hold it, or beside the heading.
  // While it is made without a photo, a small example stands beside the heading, so the head is as tall as on paper.
  const framed = board.photo;
  const head = photoHead(framed);
  const corner = photoInCorner(framed);
  const photo = <ChildPhoto photo={board.photo} editing={editing} />;
  const reward = board.reward;

  return (
    <div
      className={`rw-sheet rw-kind-${board.kind}${frameClass(board.frame)}${groundClass(board.ground)}${motifClass(theme, grey)}${look.print ? " rw-on-paper" : ""}${grey ? " rw-grey" : ""}${example ? " rw-with-examples" : ""}${editing ? " rw-editing" : ""}`}
      style={style}
    >
      <SheetGround ground={board.ground} theme={theme} />
      <header className={head.className} style={head.style}>
        {corner && photo}
        <SheetTitle
          title={title}
          own={!!board.title.trim()}
          auto={boardTitle({ ...board, title: "" })}
          mark={titleMarkOf(board.titleMark, board.mark)}
          editing={editing}
          onTitle={onTitle}
          photo={corner ? undefined : photo}
        />
        {look.print && board.kind === "week" && <span className="rw-blank">{t(WEEK_OF)} ____________</span>}
        {look.print && board.kind === "day" && (
          <span className="rw-blank">{t({ de: "Datum", en: "Date", zh: "日期", hi: "तारीख़", es: "Fecha", ar: "التاريخ", ru: "Дата" })} ____________</span>
        )}
        {!look.print && board.kind === "day" && <span className="rw-blank">{dateFormat({ weekday: "long", day: "numeric", month: "long" }).format(day)}</span>}
        {board.kind === "month" && !fourWeeks(board) && <span className="rw-blank">{dateFormat({ month: "long", year: "numeric" }).format(day)}</span>}
        {/* A collecting board's task stands big at the start of its own way, and is changed there. */}
        {editing && board.kind !== "collect" && <EditTasks board={board} />}
        {editing && board.kind === "collect" && collectWays(board).length < MAX_WAYS && <WayAdd />}
      </header>
      <div className="rw-body">
        {board.kind === "week" && (
          <WeekGrid board={board} stars={shown} real={real} linked={linked} today={today} day={day} editing={editing} {...fieldProps} />
        )}
        {board.kind === "month" && (
          <MonthSheet board={board} stars={shown} real={real} linked={linked} today={today} day={day} editing={editing} {...fieldProps} />
        )}
        {board.kind === "day" && <DayCards board={board} stars={shown} real={real} linked={linked} today={today} day={day} editing={editing} {...fieldProps} />}
        {board.kind === "collect" && (
          <CollectWays board={board} shown={shown} real={real} aspect={aspect} rewardLabel={rewardLabel} edit={editing} {...fieldProps} />
        )}
      </div>
      {/* The reward is always there, on paper too: „Ohne Belohnung“ shows Tapsi jumping in confetti, a party together
          (user request, 4 December 2026, replacing „none on paper“), set apart from the fields in its look of „Stil“. */}
      {board.kind !== "collect" && (
        <footer className="rw-goal" data-edit={editing ? "reward" : undefined} title={editing ? t(CHANGE_REWARD) : reward ? undefined : t(NO_REWARD)}>
          <span className={`rw-reward${prizeClass(board.rewardFrame)}`}>
            {editing && <RewardActions />}
            <PrizeDeco frame={board.rewardFrame} />
            <span className="rw-reward-emoji" aria-hidden>
              <PrizeBack frame={board.rewardFrame} />
              {reward ? <ItemPic item={reward} kind="reward" lines={grey} /> : <PartyPic lines={grey} />}
            </span>
            {reward && <RewardWords reward={reward} className="rw-reward-label" editing={editing} onWords={onRewardWords} />}
          </span>
          {goal <= MAX_DOTS ? (
            <span className="rw-dots" role="img" aria-label={`${count} / ${goal}`}>
              {Array.from({ length: goal }, (_, i) => (
                <span key={i} className={i < count ? `rw-dot filled${i >= realCount ? " example" : ""}` : "rw-dot"}>
                  {i < count && <MarkPic mark={mark} />}
                </span>
              ))}
            </span>
          ) : (
            <span className="rw-bar" role="img" aria-label={`${count} / ${goal}`}>
              <span style={{ width: `${(100 * count) / goal}%` }} />
            </span>
          )}
        </footer>
      )}
    </div>
  );
}

/**
 * While a board is made or changed, its tasks as small slips at the head's right end, beside the heading – a tap on the
 * picture swaps it, 🗑️ in its corner takes it – and ＋ for one more. In the head, never a row of their own under it, so
 * the fields below keep the size they have on paper (user request, 6 December 2026). The times of day are the board's,
 * the same for every task, one taken off in its sign's window (user feedback, November 2026: no switches under each card).
 */
function EditTasks({ board }: { board: Board }) {
  const t = useT();
  const taskLabel = useTaskLabel();
  return (
    <div className="rw-edit-tasks">
      {board.tasks.map((task) => {
        return (
          <span key={task.id} className="rw-edit-task">
            <span className="rw-edit-task-card" data-edit="task" data-task={task.id} role="button" tabIndex={0} title={taskLabel(task)}>
              <span className="rw-edit-task-pic" aria-hidden>
                <ItemPic item={task} />
              </span>
              <span className="rw-edit-task-name">{taskLabel(task)}</span>
              {board.tasks.length > 1 && (
                <SheetAction
                  act="delete"
                  bare
                  ask={t({
                    de: `„${taskLabel(task)}“ löschen?`,
                    en: `Delete “${taskLabel(task)}”?`,
                    zh: `删除“${taskLabel(task)}”？`,
                    hi: `“${taskLabel(task)}” मिटाएँ?`,
                    es: `¿Borrar «${taskLabel(task)}»?`,
                    ar: `حذف «${taskLabel(task)}»؟`,
                    ru: `Удалить «${taskLabel(task)}»?`,
                  })}
                  side="right"
                  data={{ "data-edit": "delete-task", "data-task": task.id }}
                />
              )}
            </span>
          </span>
        );
      })}
      {board.tasks.length < MAX_TASKS && (
        <span
          className="rw-edit-task-card rw-edit-add"
          data-edit="add"
          role="button"
          tabIndex={0}
          aria-label={t({ de: "Aufgabe dazu", en: "Add a task", zh: "添加任务", hi: "काम जोड़ें", es: "Añadir tarea", ar: "إضافة مهمة", ru: "Добавить задание" })}
          title={t({ de: "Aufgabe dazu", en: "Add a task", zh: "添加任务", hi: "काम जोड़ें", es: "Añadir tarea", ar: "إضافة مهمة", ru: "Добавить задание" })}
        >
          <PlusSign />
          {t({ en: "Add a task", de: "Aufgabe dazu", zh: "添加任务", hi: "काम जोड़ें", es: "Añadir tarea", ar: "إضافة مهمة", ru: "Добавить задание" })}
        </span>
      )}
    </div>
  );
}

/** A print in grey: line-art pictures to colour in instead of coloured ones. */
const greyPrint = (look: SheetLook) => look.print && !look.color;

interface FieldLook {
  mark: CatalogMark;
  /** The board's signs of the times of day (its `signs` and `partSigns`); hidden: a field in parts shows no sign. */
  signs?: WithSigns;
  look: SheetLook;
  fresh?: string | null;
  /** Example stars shown, if any. */
  example?: Record<string, number>;
}

/**
 * One field: a dashed ring, with the mark in it once it has its star. `hint` shows pale in an empty ring which task
 * it is for, where a day has several small fields (month); `slot` puts a small sun or moon on its edge, filled or not.
 * An example star (`isExample`) looks filled but stays open: a tap gives the real star.
 */
function Field({
  id,
  state,
  mark,
  look,
  fresh,
  next = false,
  hint,
  slot,
  signs,
  isExample = false,
}: FieldLook & { id: string; state: FieldState; next?: boolean; hint?: ReactNode; slot?: Slot; isExample?: boolean }) {
  const real = isExample ? (state === "filled" ? "open" : state) : state;
  const tap: TapState = look.print || real === "future" ? "" : tapState({ goal: next || real === "open", done: real === "filled" });
  return (
    <div
      className={`rw-field ${state}${isExample ? " example" : ""}${next ? " next" : ""}${fresh === id ? " fresh" : ""}`}
      data-field={look.print ? undefined : id}
      data-state={real}
      data-tap={look.print ? undefined : tap}
    >
      <span className="rw-ring">
        {slot && signs && signSetOf(signs.signs) && (
          // While the board is made a tap on a sign opens the part's signs (`data-edit`), where 🗑️ and ⇄ have no room.
          <span className="rw-slot" aria-hidden data-edit={look.print ? undefined : "part-sign"} data-part={look.print ? undefined : slot}>
            <PartSignPic chart={signs} part={slot} lines={greyPrint(look)} />
          </span>
        )}
        {state === "filled" ? (
          <span className="rw-mark">
            <MarkPic mark={mark} />
          </span>
        ) : look.colorIn ? (
          mark.outline ? (
            <svg className="rw-outline" viewBox="0 0 100 100" aria-hidden>
              <path d={mark.outline} />
            </svg>
          ) : (
            <span className="rw-mark pale">
              <MarkPic mark={mark} />
            </span>
          )
        ) : hint ? (
          <span className="rw-mark pale">{hint}</span>
        ) : null}
      </span>
    </div>
  );
}

/** A task's picture and words; `span` rows high where the task has a row per time of day. */
function TaskHead({ task, look, span = 1 }: { task: BoardTask; look: SheetLook; span?: number }) {
  const label = useTaskLabel()(task);
  return (
    <div className="rw-task" style={span > 1 ? { gridRow: `span ${span}` } : undefined}>
      <span className="rw-task-emoji" aria-hidden>
        <ItemPic item={task} lines={greyPrint(look)} />
      </span>
      <span className="rw-task-label">{label}</span>
    </div>
  );
}

type GridProps = FieldLook & {
  board: Board;
  /** Real stars and example ones together. */
  stars: Record<string, number> | undefined;
  /** Only the real ones: a field filled by an example alone stays open. */
  real: Record<string, number> | undefined;
  linked: LinkedDays;
  today: Date;
  day: Date;
  /** Being made: what is made is printed, so no day is marked as today (user request, 2 December 2026). */
  editing?: boolean;
};

/** The state of a task's field on a day, and whether only an example star fills it. */
function fieldOf({ stars, real, linked, today, look, editing }: GridProps, day: Date, task: BoardTask, slot: Slot | undefined) {
  // On paper every day is just a day: no today, no future.
  if (look.print) return { state: "open" as FieldState, isExample: false };
  const filled = isFilled(stars, linked, day, task, slot);
  // Being made, no day lies ahead either: what is made is printed, and faded days would print no differently.
  const state: FieldState = filled ? "filled" : !editing && dayKey(day) > dayKey(today) ? "future" : "open";
  return { state, isExample: filled && !isFilled(real, linked, day, task, slot) };
}

/** The props of `Field` that come from the sheet, without the grid's own. */
const fieldLook = ({ mark, look, fresh, example, signs }: GridProps): FieldLook => ({ mark, look, fresh, example, signs });

/** Tasks in rows (a row per time of day where a task has several), the chosen weekdays in columns, today's column marked on screen. */
function WeekGrid(props: GridProps) {
  const { board, today, day, look, editing } = props;
  const t = useT();
  const names = t(dayNamesIn(board.dayNames));
  const days = boardDays(board, day);
  const todayKey = dayKey(today);
  const rows = board.tasks.flatMap((task) => taskSlots(task).map((slot, i) => ({ task, slot, first: i === 0, span: taskSlots(task).length })));
  const isToday = (d: Date) => !look.print && !editing && dayKey(d) === todayKey;
  // A row is never much taller than a day column is wide: with one or two tasks the field can't grow
  // beyond its column anyway, so the rows stay together in the middle instead of stretching.
  const rowMax = `${(110 / (1.7 + days.length)).toFixed(1)}cqw`;
  return (
    <div
      className="rw-grid"
      style={{
        gridTemplateColumns: `minmax(0, 1.7fr) repeat(${days.length}, minmax(0, 1fr))`,
        gridTemplateRows: `auto repeat(${rows.length}, minmax(0, ${rowMax}))`,
      }}
    >
      <span />
      {days.map((d) => (
        <span
          key={dayKey(d)}
          className={`rw-day${isToday(d) ? " today" : ""}${isWeekend(weekday(d)) ? " rw-weekend" : ""}${board.dayNames === "long" ? " rw-day-long" : ""}`}
        >
          {names[weekday(d)]}
        </span>
      ))}
      {rows.map(({ task, slot, first, span }) => (
        <div key={`${task.id}|${slot}`} className="rw-row">
          {/* A task with several times of day has one head over all its rows. */}
          {first && <TaskHead task={task} look={look} span={span} />}
          {days.map((d) => (
            <div key={dayKey(d)} className={`rw-cell${isToday(d) ? " today" : ""}${isWeekend(weekday(d)) ? " rw-weekend" : ""}`}>
              <Field id={cellKey(d, task.id, slot)} slot={slot} {...fieldOf(props, d, task, slot)} {...fieldLook(props)} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The fields of a board's day, grouped by the part of the day (morning, the day, evening), only parts that have fields. */
function dayGroups(board: Board): { part: DayPart; fields: DayField[] }[] {
  const fields = dayFields(board);
  return DAY_ORDER.map((part) => ({ part, fields: fields.filter((field) => field.part === part) })).filter((group) => group.fields.length > 0);
}

/**
 * A month board: its days (four weeks without dates, or a calendar month) in the look the grown-up chose – a calendar,
 * a table or week blocks. Every field shows its task's picture until it has its star, so no list of tasks is needed
 * over it, and a day's fields stand in the day's order, the morning's first, each part on its own tint (user feedback,
 * November 2026).
 */
function MonthSheet(props: GridProps) {
  const look = props.board.look ?? "calendar";
  if (look === "table") return <MonthTable {...props} />;
  if (look === "blocks") return <MonthBlocks {...props} />;
  return <MonthCalendar {...props} />;
}

/** The days of a month board's sheet, and for a calendar month how many boxes stay empty before its first. */
function monthDays(board: Board, day: Date): { days: Date[]; lead: number; dated: boolean } {
  const days = periodDays(board, day);
  return { days, lead: weekday(days[0]), dated: !fourWeeks(board) };
}

/** One field of a month board's day: the task's picture in its ring until the star comes. */
function MonthField({ props, d, field }: { props: GridProps; d: Date; field: DayField }) {
  return (
    <span className="rw-cell">
      <Field
        id={cellKey(d, field.task.id, field.slot)}
        slot={field.slot}
        hint={<ItemPic item={field.task} lines={greyPrint(props.look)} />}
        {...fieldOf(props, d, field.task, field.slot)}
        {...fieldLook(props)}
      />
    </span>
  );
}

/** A calendar: weekdays in columns, a box per day with its fields in the day's order, each part on its own tint. */
function MonthCalendar(props: GridProps) {
  const { board, today, day, look, editing } = props;
  const t = useT();
  const names = t(DAY_NAMES);
  const { days, lead, dated } = monthDays(board, day);
  const weeks = Math.ceil((lead + days.length) / 7);
  const todayKey = dayKey(today);
  const groups = dayGroups(board);
  const tinted = groups.length > 1;
  return (
    <div className={`rw-calendar${dated ? " dated" : ""}`} style={{ gridTemplateRows: `auto repeat(${weeks}, minmax(0, 1fr))` }}>
      {names.map((name) => (
        <span key={name} className="rw-day">
          {name}
        </span>
      ))}
      {days.map((d, i) => {
        const on = board.days.includes(weekday(d));
        const isToday = !look.print && !editing && dayKey(d) === todayKey;
        return (
          <div key={dayKey(d)} className={`rw-mday${isToday ? " today" : ""}${on ? "" : " off"}`} style={i === 0 ? { gridColumnStart: lead + 1 } : undefined}>
            {dated && <span className="rw-mnum">{d.getDate()}</span>}
            {on && (
              <span className="rw-mfields">
                {groups.map(({ part, fields }) => (
                  <span key={part} className={`rw-mpart${tinted ? ` rw-tint-${part}` : ""}`} style={{ flexGrow: fields.length }}>
                    {fields.map((field) => (
                      <MonthField key={`${field.task.id}|${field.slot}`} props={props} d={d} field={field} />
                    ))}
                  </span>
                ))}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** The sign of a part of the day: ☀️ morning, 🌤️ the day, 🌙 evening. */
const PART_SIGN: Record<DayPart, string> = { morning: "☀️", day: "🌤️", evening: "🌙" };

/** A field's head in a table or a week block: its task's picture, with its time of day's sign where the day has parts. */
function FieldHead({ field, look, tinted }: { field: DayField; look: SheetLook; tinted: boolean }) {
  const label = useTaskLabel()(field.task);
  return (
    <span className={`rw-mhead${tinted ? ` rw-tint-${field.part}` : ""}`} title={label}>
      <span className="rw-mhead-pic" aria-hidden>
        <ItemPic item={field.task} lines={greyPrint(look)} />
      </span>
      {tinted && (
        <span className="rw-mhead-part" aria-hidden>
          {PART_SIGN[field.part]}
        </span>
      )}
    </span>
  );
}

/** A table: a row per task and time of day (the morning's first), a column per day, the weeks parted by a line. */
function MonthTable(props: GridProps) {
  const { board, today, day, look, editing } = props;
  const t = useT();
  const names = t(DAY_NAMES);
  const { days, dated } = monthDays(board, day);
  const shown = days.filter((d) => board.days.includes(weekday(d)));
  const todayKey = dayKey(today);
  const groups = dayGroups(board);
  const tinted = groups.length > 1;
  const fields = groups.flatMap((group) => group.fields);
  const col = (d: Date) => `rw-tcol${weekday(d) === 6 ? " wk-end" : ""}${!look.print && !editing && dayKey(d) === todayKey ? " today" : ""}`;
  return (
    <div
      className="rw-table"
      style={{
        gridTemplateColumns: `minmax(0, 2.4fr) repeat(${shown.length}, minmax(0, 1fr))`,
        gridTemplateRows: `auto repeat(${fields.length}, minmax(0, 1fr))`,
      }}
    >
      <span />
      {shown.map((d) => (
        <span key={dayKey(d)} className={`rw-tday ${col(d)}`}>
          {names[weekday(d)].slice(0, 2)}
          {dated && <b>{d.getDate()}</b>}
        </span>
      ))}
      {fields.map((field) => (
        <div key={`${field.task.id}|${field.slot}`} className={`rw-trow${tinted ? ` rw-tint-${field.part}` : ""}`}>
          <FieldHead field={field} look={look} tinted={tinted} />
          {shown.map((d) => (
            <span key={dayKey(d)} className={`rw-cell ${col(d)}`}>
              <Field id={cellKey(d, field.task.id, field.slot)} slot={field.slot} {...fieldOf(props, d, field.task, field.slot)} {...fieldLook(props)} />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Week blocks: each week a small chart of its own (a row per task and time of day, a column per day), two side by side. */
function MonthBlocks(props: GridProps) {
  const { board, today, day, look, editing } = props;
  const t = useT();
  const names = t(DAY_NAMES);
  const { days, lead, dated } = monthDays(board, day);
  const todayKey = dayKey(today);
  const groups = dayGroups(board);
  const tinted = groups.length > 1;
  const fields = groups.flatMap((group) => group.fields);
  // Weeks from Monday to Sunday; a calendar month's first and last week keep empty places outside the month.
  const slots: (Date | null)[] = [...Array.from({ length: lead }, () => null), ...days];
  const weeks = Array.from({ length: Math.ceil(slots.length / 7) }, (_, w) => Array.from({ length: 7 }, (_, i) => slots[w * 7 + i] ?? null));
  const weekdays = [0, 1, 2, 3, 4, 5, 6].filter((wd) => board.days.includes(wd));
  return (
    <div className="rw-blocks" style={{ gridTemplateRows: `repeat(${Math.ceil(weeks.length / 2)}, minmax(0, 1fr))` }}>
      {weeks.map((week, w) => (
        <div
          key={w}
          className="rw-block"
          style={{
            gridTemplateColumns: `minmax(0, 1.6fr) repeat(${weekdays.length}, minmax(0, 1fr))`,
            gridTemplateRows: `auto repeat(${fields.length}, minmax(0, 1fr))`,
          }}
        >
          <span className="rw-block-name">
            {dated
              ? ""
              : t({
                  de: `${w + 1}. Woche`,
                  en: `Week ${w + 1}`,
                  zh: `第${w + 1}周`,
                  hi: `हफ़्ता ${w + 1}`,
                  es: `Semana ${w + 1}`,
                  ar: `الأسبوع ${w + 1}`,
                  ru: `${w + 1}-я неделя`,
                })}
          </span>
          {weekdays.map((wd) => {
            const d = week[wd];
            return (
              <span key={wd} className={`rw-tday${d && !look.print && !editing && dayKey(d) === todayKey ? " today" : ""}`}>
                {names[wd].slice(0, 2)}
                {dated && d && <b>{d.getDate()}</b>}
              </span>
            );
          })}
          {fields.map((field) => (
            <div key={`${field.task.id}|${field.slot}`} className={`rw-trow${tinted ? ` rw-tint-${field.part}` : ""}`}>
              <FieldHead field={field} look={look} tinted={tinted} />
              {weekdays.map((wd) => {
                const d = week[wd];
                return d ? (
                  <span key={wd} className={`rw-cell${!look.print && !editing && dayKey(d) === todayKey ? " today" : ""}`}>
                    <Field id={cellKey(d, field.task.id, field.slot)} slot={field.slot} {...fieldOf(props, d, field.task, field.slot)} {...fieldLook(props)} />
                  </span>
                ) : (
                  <span key={wd} className="rw-cell rw-tnone" />
                );
              })}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The day's tasks as big cards side by side, each with its fields below (one per time of day). */
function DayCards(props: GridProps) {
  const { board, day, look } = props;
  const cols = board.tasks.length > 4 ? Math.ceil(board.tasks.length / 2) : Math.max(1, board.tasks.length);
  return (
    <div className="rw-cards" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {board.tasks.map((task) => (
        <div key={task.id} className="rw-card">
          <TaskHead task={task} look={look} />
          <div className="rw-card-fields">
            {taskSlots(task).map((slot) => (
              <div key={String(slot)} className="rw-cell">
                <Field id={cellKey(day, task.id, slot)} slot={slot} {...fieldOf(props, day, task, slot)} {...fieldLook(props)} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Per key, the greater of the example's count and the real one: a collecting way's stars (`count…` keys). */
function maxCounts(example: Record<string, number>, real: Record<string, number> | undefined): Record<string, number> {
  return Object.fromEntries(
    Object.entries(example)
      .filter(([key]) => key.startsWith("count"))
      .map(([key, n]) => [key, Math.max(n, real?.[key] ?? 0)]),
  );
}

/**
 * A collecting board's ways, one under the other (user feedback, November 2026): one per task, each to its own reward,
 * so a page holds several without one long path. While the board is made „＋ Noch ein Weg“ in the head adds another
 * (`WayAdd`).
 */
function CollectWays({
  board,
  shown,
  real,
  aspect,
  rewardLabel,
  edit,
  ...look
}: FieldLook & {
  board: Board;
  /** Stars shown, examples included. */
  shown: Record<string, number> | undefined;
  /** Real stars: the next free field is the one after them. */
  real: Record<string, number> | undefined;
  aspect: number;
  rewardLabel: (r: { label?: string; catalog?: string }) => string;
  /** Being made or changed: the start, the ＋ − and the reward are taps. */
  edit: boolean;
}) {
  const ways = collectWays(board);
  return (
    <div className="rw-ways">
      {ways.map((way) => (
        <CollectPath
          key={way.key}
          board={board}
          way={way}
          many={ways.length > 1}
          count={wayCount(shown, way)}
          real={wayCount(real, way)}
          aspect={aspect * ways.length}
          rewardLabel={rewardLabel}
          edit={edit}
          {...look}
        />
      ))}
    </div>
  );
}

/**
 * „＋ Noch ein Weg“ while a collecting board is made: at the head's right end, beside the heading, never a row of its own
 * under the ways, so they keep the size they have on paper (user request, 6 December 2026).
 */
function WayAdd() {
  const t = useT();
  return (
    <span className="rw-way-add" data-edit="add" role="button" tabIndex={0}>
      <PlusSign />{" "}
      {t({
        de: "Noch ein Weg – für eine andere Aufgabe",
        en: "One more path – for another task",
        zh: "再加一条路——给另一个任务",
        hi: "एक और रास्ता – किसी दूसरे काम के लिए",
        es: "Otro camino, para otra tarea",
        ar: "طريق آخر – لمهمة أخرى",
        ru: "Ещё одна дорожка – для другого задания",
      })}
    </span>
  );
}

/**
 * One way to a reward: the task's picture as its first stop, as big as a field (user feedback, November 2026: what is to
 * be done must be big), a dashed ring per star winding left to right and back, and the reward as the last stop. While
 * it is made, the picture swaps the task (its 🗑️ takes the way, where there are more), ＋ − between the last ring and
 * the reward set how many rings, and the reward swaps it – under the mouse each says so.
 */
function CollectPath({
  board,
  way,
  many,
  count,
  real,
  aspect,
  rewardLabel,
  edit,
  ...look
}: FieldLook & {
  board: Board;
  way: CollectWay;
  /** More than one way: each can be taken away. */
  many: boolean;
  /** Stars shown, examples included. */
  count: number;
  /** Real stars: the next free field is the one after them. */
  real: number;
  aspect: number;
  rewardLabel: (r: { label?: string; catalog?: string }) => string;
  /** Being made or changed: the start, the ＋ − and the reward are taps. */
  edit: boolean;
}) {
  const t = useT();
  const taskLabel = useTaskLabel();
  const lines = greyPrint(look.look);
  // Stops: the task (where there is one), a field per star, the reward.
  const start = way.task ? 1 : 0;
  const { cols, rows, cells } = snakeLayout(start + way.goal + 1, aspect);
  const points = cells.map(({ row, col }) => `${col + 0.5},${row + 0.5}`).join(" ");
  const end = cells[cells.length - 1];
  const last = cells[cells.length - 2];
  const at = (a: number, b: number, n: number) => `${(((a + b) / 2 + 0.5) / n) * 100}%`;
  const way0 = String(way.index);
  return (
    <div
      className={`rw-path${edit ? " rw-path-editing" : ""}`}
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
    >
      <svg className="rw-path-line" viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="none" aria-hidden>
        <polyline points={points} vectorEffect="non-scaling-stroke" />
      </svg>
      {way.task && (
        <div
          className="rw-cell rw-path-start"
          data-edit={edit ? "task" : undefined}
          data-task={way.task.id}
          role={edit ? "button" : undefined}
          tabIndex={edit ? 0 : undefined}
          title={taskLabel(way.task)}
          style={{ gridRow: cells[0].row + 1, gridColumn: cells[0].col + 1 }}
        >
          <span className="rw-path-start-pic" aria-hidden>
            <ItemPic item={way.task} lines={lines} />
          </span>
          {edit && <SwapVeil />}
          {edit && many && (
            <SheetAction
              act="delete"
              bare
              ask={t({
                de: `„${taskLabel(way.task)}“ mit seinem Weg löschen?`,
                en: `Delete “${taskLabel(way.task)}” with its path?`,
                zh: `删除“${taskLabel(way.task)}”和它的那条路？`,
                hi: `“${taskLabel(way.task)}” को उसके रास्ते के साथ मिटाएँ?`,
                es: `¿Borrar «${taskLabel(way.task)}» con su camino?`,
                ar: `حذف «${taskLabel(way.task)}» مع طريقها؟`,
                ru: `Удалить «${taskLabel(way.task)}» вместе с дорожкой?`,
              })}
              side="right"
              data={{ "data-edit": "delete-task", "data-task": way.task.id }}
            />
          )}
        </div>
      )}
      {cells.slice(start, -1).map(({ row, col }, i) => (
        <div key={i} className="rw-cell" style={{ gridRow: row + 1, gridColumn: col + 1 }}>
          <Field
            id={`c${way.index}.${i}`}
            state={!look.look.print && i < count ? "filled" : "open"}
            isExample={!look.look.print && i >= real && i < count}
            next={!look.look.print && i === real}
            {...look}
          />
        </div>
      ))}
      {edit && (
        <span
          className="rw-way-count"
          role="group"
          aria-label={t({
            de: "Kreise bis zur Belohnung",
            en: "Circles until the reward",
            zh: "到奖励为止的圆圈",
            hi: "इनाम तक के गोले",
            es: "Círculos hasta el premio",
            ar: "الدوائر حتى المكافأة",
            ru: "Кружки до награды",
          })}
          style={{ left: at(last.col, end.col, cols), top: at(last.row, end.row, rows) }}
        >
          {way.goal > 1 && (
            <span
              className="rw-way-step"
              data-edit="way-goal"
              data-way={way0}
              data-by="-1"
              role="button"
              tabIndex={0}
              title={t({
                de: "Ein Kreis weniger",
                en: "One circle fewer",
                zh: "少一个圆圈",
                hi: "एक गोला कम",
                es: "Un círculo menos",
                ar: "دائرة أقل",
                ru: "На один кружок меньше",
              })}
            >
              <PlusSign minus />
            </span>
          )}
          {way.goal < MAX_COLLECT && (
            <span
              className="rw-way-step"
              data-edit="way-goal"
              data-way={way0}
              data-by="1"
              role="button"
              tabIndex={0}
              title={t({
                de: "Ein Kreis mehr",
                en: "One more circle",
                zh: "多一个圆圈",
                hi: "एक गोला और",
                es: "Un círculo más",
                ar: "دائرة أخرى",
                ru: "Ещё один кружок",
              })}
            >
              <PlusSign />
            </span>
          )}
          <span className="rw-path-hint">{t({ de: "Kreise", en: "Circles", zh: "圆圈", hi: "गोले", es: "Círculos", ar: "الدوائر", ru: "Кружки" })}</span>
        </span>
      )}
      <div
        className="rw-cell rw-path-end"
        data-edit={edit ? "reward" : undefined}
        data-way={edit ? way0 : undefined}
        title={edit ? t(CHANGE_REWARD) : undefined}
        role={edit ? "button" : undefined}
        tabIndex={edit ? 0 : undefined}
        style={{ gridRow: end.row + 1, gridColumn: end.col + 1 }}
      >
        <span className="rw-reward-emoji" aria-hidden>
          {way.reward ? <ItemPic item={way.reward} kind="reward" lines={lines} /> : <PartyPic lines={lines} />}
        </span>
        {way.reward && <span className="rw-reward-label">{rewardLabel(way.reward)}</span>}
        {edit && <SwapVeil />}
      </div>
    </div>
  );
}

/**
 * What a tap on a way's picture or reward does, said on it under the mouse (variant C of four, user decision, November
 * 2026): a light veil over the picture with ⇄ „Tauschen“ – plainly that the tap only swaps it; deleting is its 🗑️.
 */
function SwapVeil() {
  const t = useT();
  return (
    <span className="rw-path-swap" aria-hidden>
      <svg className="rw-path-swap-icon" viewBox="0 0 24 24" aria-hidden>
        <path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4" />
      </svg>
      {t({ de: "Tauschen", en: "Swap", zh: "更换", hi: "बदलें", es: "Cambiar", ar: "استبدال", ru: "Заменить" })}
    </span>
  );
}
