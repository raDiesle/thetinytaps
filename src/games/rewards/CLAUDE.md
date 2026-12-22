# Belohnungstafel & Zeitplan: both on one page

Route `/belohnungstafel/` (and `/tagesplan/`, the same page opened on a plan, and `/wie-lange-warten/`, opened on a
Countdown: `also` in `games.ts`, so each keeps its own search entry) · ideas H-01, H-02, H-76 and area T (`src/content/ideas/t-reward-chart.ts`) · research
„belohnungstafel“ in `src/content/research/`. One card, „📅 Belohnungstafel & Zeitplan“
(both things it makes, a calendar as its sign – user decision, October 2026; the search entries keep „Tagesplan“, as
parents search for it): the **Belohnungstafel**
(boards of stars, first part below) and the **Tagesplan** (plans of picture cards, second part) share one page, one
row of tabs and one wizard.

## One page, one wizard

`RewardsGame.tsx` is the page for both. On top the grown-up's boards and plans side by side in one row (boards first)
and „＋ Neu“; above that row only ‹ › to go back in time – no switch of views there any more: the view (Tag, Woche,
Monat; a Countdown's Stunden, Woche or Monat) is the wizard's question „Ansicht“ (user feedback, November 2026). The
chart takes the page's whole width: **there are no Vorlagen any more** – no gallery beside the chart and no „🧩
Vorlagen“ button (user request, 26 November 2026); a new chart starts in the wizard, its first question, the five kinds
(below), leading to every other, and its second, each kind's views, to its other shapes. The template data stays in `catalog.ts`: `defaultDraft`,
`draftInSpan` and `draftOfKind` build charts from it. „Bearbeiten“ (and a board's „Rückblick“) work on the one
shown. Each address opens its own kind: `/belohnungstafel/` a board or a plan with a Zähler (below), `/tagesplan/` a
plan of the day, never a Countdown (so the teeth card's return and a search visitor land there), `/wie-lange-warten/` a
Countdown (H-05, user request, November 2026) – the wizard on its kind where none is made yet (a Countdown: `{ kind:
"countdown" }`), with the other charts behind it. On the shelf the three are **one ring-bound calendar** (user request,
26 November 2026; the shelf's part is documented with `Bookshelf.tsx`): a tap opens `/tagesplan/` with the router state
`OPEN_EDITOR` (`openEditor.ts`, which imports nothing, so the home page's chunk never pulls in this page), and the page
opens straight in the editor – the wizard where nothing is made yet, else „Bearbeiten“ on the chart shown
(`opensEditor`), which is the same wizard on that chart. Either starts at its first question, „Was möchten Sie erstellen?“, like every first
visit (below) – only the page's own „Bearbeiten“ starts at the step „Bearbeiten“. Without that state (the teeth card's return, a search visitor, a link) the page opens on the chart as
before. Once a tab or the wizard showed another chart, the address no longer picks (`chosen` in `RewardsGame`). Nothing
remembers which was shown last.

**One wizard, on the chart itself** (`Wizard.tsx`, its steps „Bearbeiten“ and „Stil“ in `ChartEditor.tsx`; user decision,
November 2026: „exakt gleiche Seite für Assistent und Seite … alles gleich aussieht und funktioniert“; user request,
7 December 2026: „bearbeiten eines bestehenden plans soll genau den gleichen wizard schritten und ui elementen folgen
als wenn man einen neuen anlegt“): „＋ Neu“ and „✏️ Bearbeiten“ are the same component, with the same steps and the
same screens – Art, Ansicht (only where the kind has views), Bearbeiten, Stil, then the print's questions – the very
sheet that will be used, changed right on it (WYSIWYG). „Bearbeiten“ is `<Wizard chart at>` on the chart shown
(`openEdit` in `RewardsGame`, `WizardState.edit`): it starts at the step „Bearbeiten“ (user request, 7 December 2026:
„wenn man einen bestehenden plan anklickt und auf ‚bearbeiten‘ geht, öffnet sich der wizard schritt ‚Bearbeiten‘“), its
questions behind it with the chart's own kind picked, and every step is a tap away (`free`; `furthest` starts at
„Stil“). Another kind or view keeps what was written where the new one can hold it (`editedOfKind`, `editedInSpan`: a
day's Zeitplan and Belohnungstafel are one plan without or with a Zähler, Tag and Woche one plan's views, a board's
Tag, Woche and Monat one board's kinds) and else makes the chart anew, as „＋ Neu“ does. **Every change is saved at
once** (user request, 7 December 2026: „jede Änderung speichert sofort, ohne dass man ‚Weiter‘ klicken muss“): on
„Bearbeiten“ and „Stil“ each change of the draft goes to the page (`onKeep`, `keep` in `RewardsGame`: the chart takes
the place of the one it was – in the other row where it became a board or a plan, its stars dropped where its id
changed; `keptId` follows it through the wizard), and a new chart is saved as it reaches „Bearbeiten“, even unchanged
from the recommended answers. An answer only picked on a question is no change yet; its „Weiter“ takes it. The wizard's
key is the opening (`WizardState.opened`), never the chart, so it stays mounted while the chart it saved changes id or
kind. So there is nothing to cancel: never an „Abbrechen“ again – the four worlds' switch leaves the wizard with
everything kept. Never a second editor for a chart in use again, nor the kinds as tabs or the Zeitraum as buttons
inside the editor's box: that first screen looked unlike the wizard's (`rewards.test.ts`). After the wizard's
questions, **„Bearbeiten“** (`stage="edit"`, „Inhalt“ until 6 December 2026) shows **the chart's box**
(`.rw-box-chart`, only where the chart has options) above the sheet; **„Stil“** (`stage="style"`) shows only the compact box of looks (`.rw-box-style`: Darstellung where the view has
several, Farbschema, Rahmen, Hintergrund, Fotorahmen and Nummern in low rows packing side by side; the reward field's look is chosen on the field
itself, see below) above the sheet in its print view. Under either box the sheet's dock (`.rw-sheet-dock`): on „Bearbeiten“
„Modus:“ with its two tabs on the left, on „Stil“ nothing (no bar at all), then the sheet lying in its folder; the way on is „Weiter“ beside „Zurück“ (below). The **five kinds** are the wizard's
first question (`CHART_KINDS`, user request, 26 November 2026: the shelf's three books became one calendar, and the
three functions stay reachable inside the page; 4 December 2026: Sammeln and Erst – Dann are kinds of their own, no
longer Zeiträume), each a small ink drawing (`KindPic`, in `SpanPic`'s style) with its name, in this order – **Zeitplan** (a plan of the day without
stars), **Belohnungstafel** (a chart that counts stars: a board, or a plan with a Zähler), **Sammeln** (a collecting
board), **Erst – Dann** (a plan of pairs) and **Wie lange warten?** (the Countdown) – the shelf's three named as the
shelf named their books (`names.ts`). A new
chart's kind is made by `draftOfKind` (the day's span without a Zähler, with one, a collecting board, pairs or the
Countdown, keeping name, photo, colours and reward). The second question, „Ansicht“, offers **only the spans of the chart's own kind** (`spansOf`, user request,
4 December 2026: a Zeitraum picked on „Wie lange warten?“ turned it into a Belohnungstafel) – a Zeitplan Tag and Woche,
a Belohnungstafel Tag, Woche and Monat, a Countdown Stunden, Woche and Monat (`WAIT_SPANS`), Sammeln and Erst – Dann
none (no
question then); a span never changes the kind (`rewards.test.ts`). The chart's box holds the options (`.rw-options`) – fixed or swappable cards, „Pfeil“ or „Jetzt“-Feld, are no option here but chosen
in the print wizard, since they decide what is cut out (below) – nothing the sheet already does with a tap (user feedback, November
2026: the Zähler, a 🎁 Belohnung switch, „Tag aufteilen?“ and „Anzahl Karten“ stood there twice and went). The
**Tageszeiten** are no option in the band either (user request, 6 December 2026: the buttons „Ganzer Tag“, „Früh &
Abend“, „Früh, Mittag & Abend“ went; never bring a choice of layouts back): a chart's day is parted into any of morning,
midday and evening (`Plan.dayParts` as a list of `Slot`s, `DayParts` in `daySigns.tsx`; numbers there are plans from
before, `partsFromCount`; a board's from its tasks' slots, `boardDayParts`), **all three on a new chart**
(`defaultDraft`, `ALL_PARTS`), and changed right on the sheet, WYSIWYG: on a day's line 🗑️ beside its sign takes that
time of day off **with its cards** (`remove-part`, `withoutTimeOfDay`, `withoutDayPart`; user decision, 6 December
2026: what is removed is gone – never move a removed part's cards into another part, where nobody
put them; a tap removes at once with no confirmation, user feedback, 6 December 2026 – its words under the mouse name
it plainly, never as a question; the line is marked red under the mouse), and a thin dashed „＋ Mittag“ (`PartAdd`, `add-part`) keeps
its place while the plan is made and gives it back empty; one time of day alone is a line of its own (an evening
routine), the last one taken leaves the whole day, under whose line one „＋ Tageszeiten“ parts it into all three again,
its cards shared out in order. A week of stars and a board have no line per part: there the sign's window (`SignDialog`)
offers „„Mittags“ entfernen“ (on a board every task loses that field and a task only at that time goes, `withoutBoardPart`), and a week's row tools show
all three times of day, the ones the chart lacks pale (`.pl-wpart.absent`) – picking one gives it back with that row in
it; a board's task gets one back with its `SlotChips` under „Weitere Einstellungen“. From one
parts on each part has its **sign**, **a window's sky on every new chart** (`NEW_SIGN_SET`, stored with it; user request, 17 December
2026), the sun and moon on a chart saved before without a set (`DEFAULT_SIGN_SET`, `signSetOf`), changed
only on the sheet, never in the band (same request: the one real choice is shown or not): „Ohne Zeichen“ in the sign's
window hides every sign (`Plan.signs`/`Board.signs` `"none"`, `withSignsShown`; the lines then told apart by their
tints; the 🗑️ beside a day's sign takes its time of day, see above) and a pale
„＋ Zeichen“ in its place brings them back as a new chart has them; ⇄ „Tauschen“ or a tap on a sign (also a board's small `rw-slot` on a field,
a week's row head) opens `SignDialog`, one `PickGrid`: an own photo first (a part's own sign, `Plan.partSigns`,
`withPartSign`; its key joins `photoKeysOf`), „Ohne Zeichen“, then **the sets alone**, which every part follows
(`withSignSet`): a window's sky (a new chart's), sun and moon, **the clock** and the other painted sets – a
landscape, animals, cock, plate and bed (`daySigns.tsx`). **No set is made of pictures of things to do** (user
decision, 7 December 2026, T-62): the fox child getting up, eating and going to sleep („Bilder“, the default until
then) are cards of the plan too, and the sign beside its own card made the plan look doubled; a chart saved with them
shows the default (`signSetOf`), and a new set is drawn for the times of day alone (`daySigns.test.ts`). **Never the catalogue's cards there** (user request, 7
December 2026: „entferne die Aktionsbilder zur Auswahl“ – a card's picture is a thing to do, not a time of day;
`daySigns.test.ts`). **Every set is a painted picture or the drawn clock, never emoji or small drawn icons** (same
request: „keine Emojis oder Favicons, sondern Gemini-Bilder in guter Qualität“): a painted set's three signs are one
request of three panels in `DAY_SIGN_QUEUE` (`bilder/prompts.ts`, `zeit-<set>-<part>`), each set built on what a
toddler knows of a day (the light through the window, the sun going up and down, a house by day and by night, the
animals awake then, the day's anchors), and the built site offers a set only once its three are made (`setMade`,
`signSetsOffered`; a chart whose set isn't made, the default's too, draws the clock, `READY_SIGN_SET`, `setDrawn`), the dev server its emoji stand-ins. A
new set joins `DAY_SIGN_SETS` with seven names and its panels there. **A day's sign never lies bare on the sheet's
painted ground** (user feedback, 17 December 2026: the cut-out hill and clouds ran into the meadow's flowers): it stands
on an opaque plate of its own, its time of day's pale tint with an edge in that time's strong colour and a white rim,
rounder than a card and never in a card's colour (`.pl-part-sign-in` in `planner.css`, `daySigns.test.ts`; the clock has
its own face and edge) – and so does any other cut-out picture laid on a ground: look at it on „Blumenwiese“ and
„Wald“, never only on „Schlicht“. **The clock** (`ClockSign`, user request, 7
December 2026: „die Uhrzeit-Range an einer Uhr als Variante“) is a face with the numbers 1–12 and no hands, the part's
hours a wedge in its colour (`clockOf`, `Plan.clock`/`Board.clock`, `DEFAULT_CLOCK` 7–9, 12–14, 18–20); picked, the
window stays open and asks „Von … bis …“ under the pictures in half hours, at most twelve apart (`ClockHours`,
`clockRange`), the hours kept when another set is picked. **A part's sign is sized by its own box**: the picture sits
in `.pl-part-sign-in`, whose `72cqh` measures the sign – on the sign itself, the size container, it measured the next
container up and blew a sign up past the sheet (user feedback, 7 December 2026; `css.test.ts` fails on a size
container setting its own font size in container units). On the
sheet (`edit` on `PlanSheet` / `BoardSheet`, never on paper) every card carries its 🗑️ „Löschen“ as a small round
without words on its top left corner and ⇄ „Bild austauschen“ as the same round on its top right corner, lying on the
frame's corner and reaching only inwards (`CardSwap`, `SheetAction bare`; user feedback, 6 December 2026: the signs say
it, and tabs with words above the cards needed rows of their own that made every card smaller; 1 December 2026: never
in the picture's middle, where it hid what it swaps). The rounds are big enough to hit at a glance – a card's at
least 30 px, every round on the sheet at least 24 px (`--rw-act`; user feedback, 6 December 2026: at 18 px they were
„sehr klein“; `rewards.test.ts`). The picture takes
all the room the card leaves, in its middle (`.pl-card-pic`, a size container, the picture its shorter side). ⇄ (or a
tap on the card) opens its window, which only swaps it for another card –
its stars are its − ＋, its place is where it is dragged (below), 🗑️ takes it at once: never a second way in
the window to do what the sheet already does (user feedback, November 2026: „Früher / Später“, „Entfernen“, „Sterne“ and
„Jeden Tag / Nur Freitag“ went); the reward's ⇄ „Belohnung ändern“ (or a tap on it) opens the rewards, with no 🗑️: „Ohne
Belohnung“ is the first of them, a reward like any other, with Tapsi in confetti as its picture (below). A new card comes from a round ＋ „Schritt hinzufügen“
(`InsertButton`, `InsertGap`, `withInserted`; user feedback, 5 December 2026: the tabs with their words running down a
card's edge were cut off at the sheet's edges and looked stuck on – never bring such a tab back): in a line of one part's
cards it stands between them as an item of its own (`.pl-gap`), one before the first card and one after every card,
with „Schritt hinzufügen“ small under it where the gap is wide enough (a computer) and only the ＋ where it is not, the
words then in its tooltip – words left out whole, never cut; in a grid of rows it is the same circle centred in the
room beside the card, and in a week's column on the middle of a card's foot (over the first card on the middle of its
top edge, between the 🗑️ and ⇄ rounds in its corners, however narrow the card; a counting week's row head too low for
that keeps them at its left end) – never over a round or a card's picture. Under the mouse a blue bar shows where the
card goes, in that part. **A plan's cards are moved by dragging them right on the sheet** (user request, 17 December 2026;
`useCardDrag` in `cardDrag.tsx`, `withCardMoved`): within the day, into another time of day (the card takes it; a time of
day taken away comes back with it) and in a week onto another day, where a week whose days were alike is parted; a
counting week's row goes up or down on every day (`withRowPlaced`; its ▲ ▼ stay for the keyboard). A mouse drags at once, a
finger holds the card for a moment first, so a swipe over the sheet still scrolls the page, and a tap still opens the
card's window. The card's picture is in the hand, its place stays pale, and an orange bar (a frame on an empty place)
shows where it goes; Escape puts it back. A round on the card is never a place to grab it by, and a Countdown has nothing
to move. Anything new on the sheet that cards can stand in must be a place to drop on too (`targetsFor`). Only while a
chart is made, by grown-ups – in use a finger never drags. **The edit view keeps the print view's layout** (user request, 6 December 2026, replacing „the
editor need not place things exactly as the finished chart does“ of 4 December), **on the paper it is printed on** (user
request, 17 December 2026: „insbesondere auch für den Druck das gleiche“ – set out for the screen, seven cards stood in
one row that an upright poster printed in three): the edit view, „Druckansicht“, „Stil“, the wizard's previews and the
print all take one shape, the paper chosen in the print step (`paperShape.ts`, `planPaper`, `boardPaper`; the lying
photo poster where nothing was chosen), as `aspect` for the rows and `--rw-ratio` for the box – never a fixed A4, a
shape measured from the screen or a number of a place's own, and never a row or column there only because of `edit` (a
month ending on a Sunday lays its ＋ on the big day's corner; `paperShape.test.ts`). Only „Am Bildschirm“, the chart in
use, fills the screen with a layout of its own. Every card, part sign, heading and
reward has the size and place it has in „🖨️ Druckansicht“, and the editor's controls take no room of their own – the
＋ between a line's cards is an item of no width (`.pl-gap`, so `space-evenly` spreads the cards as on paper), a grid
of rows gets columns of no width between its card columns (`.pl-gap-grid`), the actions are rounds lying on corners,
and what needs room anyway takes as little as it can (a counting week's „Kreise“ column, `TOOLS_COLUMN`, `TOOLS_MIN`).
Yet nothing overlaps (`__overlaps` in the preview: every round, ＋ and − against every other at 844×390, 375×812,
1024×768 and a computer, every kind): where a card is too small for its rounds, they step aside along its edges, never
over each other or a ＋. A new control on the sheet follows both. No empty ＋ card keeps a place:
the cards always take the best layout, and are set out anew when one comes (user feedback, November 2026); only an
empty day, line or column shows a ＋ place. A board of days shows its tasks as a strip of cards at the right end of the
sheet's head, beside the heading (`EditTasks`, user request, 6 December 2026: over the sheet it pushed the sheet down), and a
collecting board's „＋ Noch ein Weg“ stands there too (`WayAdd`): a
tap swaps one, its 🗑️ takes it (never the last), ＋ adds one in the board's times of day; a collecting board has no
strip, its tasks are its ways (Sammeln, below). The heading of every chart is typed right on the sheet (`SheetTitle`,
its automatic title as the placeholder – so there is no field for the child's name; the field shows what is typed as it
is, never the trimmed heading, which took away every space as it was typed, user feedback, 17 December 2026), its sign before it a tap of its
own to change it or take it away (`titleMark`, „Ohne Zeichen“), with a small ⇄ on its corner (`SwapBadge`) saying it
can be swapped; without one an example sign (the star, `MARKS[0]`) stands there while the chart is made (placeholders,
below). A chart is deleted only from its tab on top (`TabDelete`, 🗑️ beside its name, asking first), never in the
editor, and never the chart open in the editor: its tab has no 🗑️ while it is edited (user request, 1 December 2026).
Only a board keeps „Weitere Einstellungen“ below the sheet (`Editor`: own words, own emoji, times of day, „Von vorn“);
a plan and a Countdown have none (user request, 5 December 2026: `PlanEditor` went – its „Welche Tage?“ is the Woche's
own columns, where a day's card changed makes the days differ, „Heute von vorn“ stands on the plan's screen, the teeth
card's „Zähne putzen“ or „Nur abhaken“ is a choice in that card's window, `CardDialog`, and „Karten nummerieren“ went to
„Stil“). **There is no ↶ Rückgängig and no ↷ Wiederholen** (user request, 6 December 2026: „‚Rückgängig‘ Button und
Funktion brauchen wir doch nicht“ – `history.ts`, its buttons and its keys went; never bring undo back, so what the
editor takes at once, a part or a card by 🗑️, is gone): the „Bearbeiten / Druckansicht“ switch of then and the note
„Direkt auf der Tafel ändern“ went (user request, 1 December 2026) – the
page's world „Bearbeiten“ starts with this editor, and the print wizard's preview is the Druckansicht;
the sheet has a dashed edge while it is changed. **A tap on a style shows the print view** (user request, 4 December
2026: while trying looks one wants to judge the paper, not the editor round it): any choice of „Stil“ – Farben, Rahmen,
Hintergrund, Fotorahmen – draws the sheet as the colour print on the paper chosen (`proof`, `PLAN_PROOF` / `BOARD_PROOF`: no tabs, no
examples, no dashed edge); it stays while further styles are tried, and ends with „✏️ Bearbeiten“,
a tap on the sheet (which then changes nothing it lands on) or any choice in the chart's box. Where the sheet lies below
the screen (a phone on its side) the page goes down to it (`showProof`). **„Modus:“
and two tabs, „✏️ Bearbeiten“ and „🖨️ Druckansicht“, are always there on the step „Bearbeiten“** – and never on „Stil“, which is always the print
view and so has nothing to choose (user request, 7 December 2026: „der Schritt ‚Stil‘ braucht keine ‚Modus‘-Auswahl“) (`ViewTabs`, user request, 6 December 2026:
„zeige doch wieder Druckansicht und auch die aktuelle Ansicht Bearbeiten mit Text als Zusatz wie Modus“ – the one tab to
the view not shown, of earlier that day, did not say which view was on): the view on is the folder's open tab, the
other a paler tab beside it, a tap away; never a switch of two halves standing apart above the sheet, and never one
tab alone again. On a phone they are smaller so all three stay in one row. **Tab and sheet are one shape** (user feedback, 6 December 2026: „Druckansicht soll nach links
… nicht integriert … man sieht die Kante unten rechts vom Tab“ – a yellow tab on the sheet's dashed outline, with the
outline and the card's edge running on beside and under it): the sheet lies in a folder (`.rw-sheet-dock > .rw-main`,
its fill and line `--rw-folder-fill` / `--rw-folder-line`: white and dashed while it is changed, grey and solid in the
print view, as a print preview lays the paper), and the tab of the view on (`.rw-view-tab.on`) is in the folder's own
fill and line, open at its foot and laid over the folder's top edge by the line's width, so no edge runs under it. Never a tab of its own colour standing on a line or on
the sheet's frame (the sheet's frames change with „Stil“), and nothing on the sheet itself marks the edit view (its
dashed outline went to the folder). Where `showProof` scrolls down to it, the tab stops below the page's ✕ corner. **The step „Stil“ is always the print view** (user request, 6 December 2026: „‚Stil‘ zeigt immer Druckansicht an“;
`const proof = stage === "style" || proofShown`): a tap on the sheet goes back to the step „Bearbeiten“ (`onEdit`), as the stepper does (user request, 7 December 2026: „wenn man auf die Druckansicht klickt, soll er zu
‚Bearbeiten‘ wechseln“ – it showed a hand and did nothing), never an edit view inside „Stil“; „Bearbeiten“ opens in the edit view. The bar holding it
scrolls with the page (`.rw-edit-bar`): nothing on top is sticky while a chart is made (user request, 5 December 2026). A colour scheme's swatch in „Stil“ shows its one dominant colour (`theme.main`),
never all its colours together (user feedback, 4 December 2026: one representative colour reads at a glance).
**Defaults of „Stil“** (user request, 6 December 2026, replacing Breit in Farbe and Schlicht of 4 December): ☀️ Sonne
(`DEFAULT_THEME`: warm, neither a boy's nor a girl's colour, the app's own yellow), **Aufgeklebt** (`DEFAULT_SHEET_FRAME`)
and **🐒 Dschungel** (`DEFAULT_SHEET_GROUND`, user request, 17 December 2026, replacing the Blumenwiese) – **one style for every new chart, of every kind, view and Vorlage**
(same request: „nicht jeder Typ hat andere Defaults von ‚Stil‘“): `defaultDraft`, every kind of the wizard and every
`planFromTemplate` / `boardFromTemplate` start in it, and no Vorlage carries a theme of its own (`Template` and
`PlanTemplate` have no `theme`; `rewards.test.ts`). The wizard's preview of a kind or view shows that style too. A chart
saved without a frame, ground or signs keeps the plain line, no ground and the sun and moon, so older ones stay as they
were: a new default is stored with each new chart, never put behind what an older one left out. „Rahmen“ offers
the default first: Aufgeklebt, Ohne Rahmen, Linie, then the rest (`SHEET_FRAMES`). A Zeitraum keeps the whole style,
ground included (`draftInSpan`). The stars are set where they are seen: − and ＋ lie on the card's bottom frame, ＋ in its
right corner and − at the circles' other end (left of them where they stand under the picture, at the left edge of
their column where they stand right of it), no number between them (the circles are the count); under the mouse −
pales the last circle (user feedback, November 2026). **A card's circles are as big as their room allows** (user
request, 7 December 2026: „ein Kreis … soll so groß sein wie der Platzhalter … den Platz bei wenigen ideal nutzen“):
they stand in a room of their own (`.pl-rings`, a size container) and take the grid of it that makes each biggest
(`ringLayout`, the cards' `planLayout`), so one circle fills it, a few grow and many shrink alike, and − ＋ lie on the
frame outside it, never in its row; a single circle is exactly as big as the placeholder of a card without one,
both one cell of that grid. **Where the circles stand is a choice** of a counting day's „Darstellung“ in „Stil“ (same request):
„Kreise rechts vom Bild“ (default and recommended, „Mehr Platz für ein größeres Bild“: the cards are wide,
`RIGHT_CARD`, and the picture takes their height) or „Kreise unter dem Bild“ (`Plan.fieldsAt`, `fieldSideOf`, stored
only when „below“; `STAR_CARD`); a week's small cards keep them below. The circles keep clear of ⇄ in the card's top
right while the chart is made. The card's padding and the gap between picture and circles are small (`2.5cqmin`,
`1.5cqmin`), so the picture is big. On a Belohnungstafel a card without stars shows its first circle faintly where it
would come, a pale dashed ring with the drawn ＋ in it and „Belohnungsfeld hinzufügen“ beside it (`CardRings`' `add`; user
feedback, 1 December 2026: a small „＋⭐“ said neither what it adds nor where); on a small card only the ring, its words
in the tooltip. A Zeitplan's card never shows it (user request, 4 December 2026): a Zeitplan counts nothing, and the
circles for stickers or a pen it may have on paper are chosen in the print wizard (below), never on the card. A part's sign stands big for its whole line (`PartName`), its 🗑️ and ⇄ small rounds on its top corners (user feedback, 6 December 2026): its column is as tall as the line
and the sign a square of most of that height, the same while the chart is made as on paper, a little room
on its left and little on its right, the picture, sky or emoji filling it (user feedback, 5 December 2026: small,
with too little room left of it and too much right of it; `.pl-row-named > .pl-part` in `planner.css`) – yet never
more than `PART_SIGN_SHARE` (26 %) of the sheet's width, and **a card never changes its shape to fill a row**: a part's
line gives its cards the row's height only while they fit side by side (`--n`, `--ratio` on `.pl-steps.pl-line`), else
they get smaller, and a row taller than wide (an upright poster) lays its cards out in rows of their own (`dayLayout`).
On a 50 × 70 cm poster standing upright the sign took more than half of each row and the line squeezed the cards into
strips, which the photo cards, measured on these places, copied as 4 × 30 cm strips (7 December 2026; `plan.test.ts`). Cards are not
numbered unless „Nummern“ in „Stil“ says so (`Plan.numbers`, user feedback, November 2026; a look of the sheet, shown as
two small sheets without and with numbers, `NumbersPic`, since 5 December 2026). **The wizard asks first** (user
request, 6 December 2026: „wie ein Wizard“): what to make, the five kinds as the cards of „Drucken
oder am Bildschirm?“ (`OptionCard`, `KindPic`, a line on what each is, `KIND_HINTS`), then – only where the kind has
views of its own (`spansOf`: Zeitplan Tag and Woche, Belohnungstafel Tag, Woche and Monat, Wie lange warten? its
three) – which view, with them (`SpanPic`, each span's `hint`), the way on „Weiter“ beside „Zurück“ or a second tap on the picked view; Sammeln and
Erst – Dann go straight to the editor. **A new chart starts with no kind picked** (user request, 17 December 2026: „der
User muss sich entscheiden, erst dann taucht unten die Vorschau auf“): no radio filled, nothing below the cards and
„Weiter“ held until one is chosen; only a chart made (under „Bearbeiten“) or a wizard opened on a kind has its own
picked. „Ansicht“, whose preview follows from the kind, starts on its first view. **Only Zeitplan and Belohnungstafel
stand there at first** (same request: „somit hat der User den Fokus auf die ersten beiden Optionen“, `FIRST_KINDS`):
Sammeln, Erst – Dann and Wie lange warten? come at a tap on „Mehr“, a narrow dashed slip beside the two without a radio
(`.rw-kinds-more`), and then all five stay; with one of the three already picked they are there from the start. **The view's „Darstellung“ is a row of „Stil“** where it has several
(`viewLooks`: a counting week „Eine Karte je Zeile“ or „Bild über jedem Kreis“, a counting day „Kreise rechts vom
Bild“ or „Kreise unter dem Bild“, a month Kalender, Tabelle or Wochen), its first row, each look a small drawing
(`LookPic`) like the frames, its name and hint in the tooltip (user request, 7 December 2026: „Darstellung in
Schritt 2 soll verschoben werden zur ‚Stil‘-Seite“ – from 6 December it stood under the views of „Ansicht“; never ask
it there again, `rewards.test.ts`). **No question stands over their cards** (user request, 6 December 2026: „ist selbsterklärend“): „Was möchten
Sie erstellen?“ and „Welche Ansicht?“ are only read out (`OptionRow bare`) and name the steps' tooltips; what to do
there stands once, in the stepper's bubble (below). The cards are
low – the name on top, the big radio beside a small drawing under it, a short line – so the preview below is seen with
them (same request: „nicht so viel Höhe, damit man mehr der Vorschau sieht“). **Once answered, the step „Bearbeiten“ never offers them again** (user request, 6 December 2026; for a chart in use
too since 7 December 2026): no tabs of the kinds, no Zeitraum and no Darstellung in its box (the Darstellung is „Stil“'s) – only the chart's other
options, and no box at all where it has none; the stepper's „Art“ and „Ansicht“ lead back to them. **Both questions show their preview below the cards once an answer is picked** (`ChoiceShown`, user request, 6 December 2026:
„im ersten Wizard-Schritt soll immer die Vorschau angezeigt werden“, „untendrunter“, then „auch dort“ for the view):
the chart of the answer picked, drawn as the print view
(`PLAN_PROOF` / `BOARD_PROOF`, on the paper chosen, `paperShape.ts`). **A preview is the sheet alone** (user feedback, 6 December 2026: „so
viel weißer Rand … es soll die Druckvorschau sein und Platz möglichst genutzt werden“): no caption line over it („Vorschau:
…“ went; only the small sign on its edge, below), no white paper or padding round it and no fixed cap on its width – the page's whole width, only so tall that
it fits the screen below the cards (`--wiz-room`, measured by `ChoiceShown`; at least `MIN_PREVIEW`, where a phone
then scrolls a little; user request, 6 December 2026: „die Vorschau etwas kleiner, damit man mehr sieht ohne zu
scrollen“; `.rw-wiz-preview-sheet`, `rewards.test.ts`); a tap on a card only picks it – its big radio filled, its edge
thick, its name highlighted – and the preview follows **without scrolling the page** (same day: „den Scroll zum Planer
… nicht machen“). **Every step without editing says that its sheet is only a preview** (user
request, 17 December 2026: „ein Symbol am Plan … dass klar ist, dass das Bild unter den Optionen im Wizard ein
Vorschaubild ist“): `PreviewMark`, an eye and „Vorschau“ on a small dark sign half over the sheet's top edge – on „Art“,
„Ansicht“, „Stil“ and the A4 print, never on „Bearbeiten“, never on paper; a new step showing a sheet that can't be
changed gets it. It is dark, unlike everything that can be tapped, and is no button. **A tap on a preview goes to the next step, once
a card of the question was tapped** (same day, „wenn man schon eine erste Klick-Wahl … getroffen hat, soll es zum
nächsten Schritt springen“; `answered` in `Wizard`, with the hand and the yellow ring then); while the answer is only the
preselected one it stays and „Weiter“ on the picked card lights up, swelling three times (`OptionCard lit`,
`OptionNext`), with the few words „Bitte oben auswählen“ for a moment – never a longer message again („Schritt für
Schritt …“ was disliked). Never a way past a question by its preview again; only „Stil“'s
sheet, a step further on, leads back to „Bearbeiten“. And **the picked answer goes on by „Weiter“ beside „Zurück“** in the stepper's row (below) **or by a second tap on the
card already picked** – so a double click on any card picks it and goes on too (`OptionCard onNext`; the picked card's
tooltip says „noch einmal klicken: weiter“). **Every question taking one answer has two „Weiter“** (user request, 7
December 2026: „‚austauschbare Karten‘ soll auch einen ‚Weiter‘-Button direkt bekommen (also zwei Weiter-Buttons, wenn
nur eine Option auswählbar ist in dem Schritt, genauso wie z. B. Schritt 1 und 2“): the stepper's beside „Zurück“, and a
green pill „Weiter“ with its arrow on the picked card's foot, nearly as big as the stepper's (`.rw-option-next`, shown by `OptionCard` whenever it has `onNext`),
its room kept under every card of the question (`.rw-option-goes`) so picking moves nothing. Earlier the same day the
card's „Weiter“ was moved beside „Zurück“ alone („verschiebe die ‚Weiter‘-Buttons … wieder neben das ‚Zurück‘“); the later
request keeps that one and brings the card's back – never only one of the two again. **Each step has its own address**
(user request, 7 December 2026: „jeder Schritt im Wizard sollte eine andere URL haben, damit das Analytics-Tracking
einfacher ist“): `?seite=art`, `ansicht`, `bearbeiten`, `stil`, `nutzung`, `karten`, `format`, `drucken`, `anleitung`
(`STEP_ADDRESS` in `PrintSteps.tsx`, German like the stepper's words and never translated, so Umami's „seite“ counts
one name per step in every language). Only the page calls `useStepAddress`: the wizard tells it its stage by `onStage`,
kept with the wizard's `opened` so a stage of the last opening never names the next – a second call in `Wizard` would
have the page's cleanup delete the step the wizard just set (`rewards.test.ts`). **The picked card is a button to the mouse** (user request, 7 December 2026: „Mauszeiger auf
eine Hand … auch wenn man schon einmal geklickt hat“, „ein neuer Hover-Effekt, wenn schon aktiv“): the hand stays on it
(never `cursor: default` on a card that goes on), and a mouse over it lifts it on a deeper shadow with a soft yellow ring
(`.rw-option-on`, only under `hover: hover`), so a click on it plainly takes the next step. Card and „Weiter“ ask
`screenTap` (`src/lib/tapGuard.ts`), so the second click of a double click that already went on never also takes the
next step's answer under the pointer – never a magnifier or a window for the preview, and never a first tap on an answer that leaves
the step by itself – **on every question of the wizard alike**, the print's too (user request, 7 December 2026: „bei
‚Zu Hause auf Papier‘ auch einen ‚Weiter‘-Knopf wie bei den ersten Schritten im Wizard, als auch gleiches visuelles
Verhalten“: „Drucken oder am Bildschirm?“ with the tile's answers, and „Fest oder austauschbar?“ went on at the first
tap): every `OptionCard` gets `onNext`, and a panel's answer only picks, never calls `onAnswered` (`rewards.test.ts`). On a phone on its side all five kinds stand in one row once „Mehr“ was tapped. In the editor a tap on a step done
(„Art“, „Ansicht“) leads back to its question; an answer is built from the draft so far (`draftOfKind`, `draftWithSpan`), so going back keeps name, colours
and photo. Opened on a kind (`WizardStart`: the Countdown's address with none made) it starts
at „Welche Ansicht?“ of that kind, or in the editor where the kind has none. Behind the questions the chart is
**„Mein Tag“** (`defaultDraft`): the day a family really has, in its order (user request, 17 December 2026: potty, dressing,
breakfast, hands, teeth, jacket, shoes; hands, lunch, hands, playing; supper, teeth, reading aloud, sleep – hands twice at
midday, each a card with a tick of its own), in three times of day with their signs, a Zähler of 1 and the ice cream as its reward
(`DEFAULT_REWARD`, user request, 2 December 2026: a real reward, not the pale example); a Zeitraum keeps
name, colours and reward (`draftInSpan`; the Woche with a Zähler is the board Vorlage „woche“'s tasks, the same every
day). **The wizard's head is the same row as „Bearbeiten“** (`StepRow` in `PrintSteps.tsx`, user feedback, 5 December
2026): the stepper from the page's corner across the row's whole width, **„Zurück“ at its start on every step** (user
request, 7 December 2026: „bei jedem Schritt im Wizard einen ‚Zurück‘-Button“; `.rw-step-back`, a slip of paper with
the drawn arrow back and the word, the arrow alone on a phone, as high as a step's round so the row grows no taller):
one step back, the question it leads to in its tooltip; on the first step its place stays, unseen, so the steps never
move; a tap on a step done goes back too. **„Weiter“ right beside „Zurück“, on every step** (user request, 7
December 2026: „verschiebe die ‚Weiter‘-Buttons in den Wizard-Schritten wieder neben das ‚Zurück‘ und Text soll immer
gleich ‚Weiter‘ heißen. Das visuelle Highlighten soll stärker werden“ – replacing the way on inside each step of 6
December: the arrow on the picked card, „Weiter zu Stil“ beside the sheet's tabs): `StepRow next` (`NextButton`,
`.rw-step-next`), **strong green with white words and clearly bigger than „Zurück“** (user request, 17 December 2026: „größer und
auffälliger, damit man sie sieht“; `--rw-next`, the one green button among yellow and cream, the row no taller for it;
yellow and as high as „Zurück“ it was overlooked), **always the one word „Weiter“** – never a label naming the step it
leads to –, the plainest thing in the row; once something was picked or changed on the
step its halo lights and swells once at each change (`StepNext.changed`, `.rw-step-next-lit`, opacity and transform on
a layer of its own), never a pulse that goes on. It goes on with the answer picked – the wizard's questions, „Drucken
oder am Bildschirm?“ (its answer held by the page, `outputPick` in `RewardsGame`, „Drucken“ counted as picked where it
was the way in or a print answer stands marked), the print's questions –, from „Bearbeiten“ to „Stil“, and on „Stil“
saves the chart (its tooltip says so, `hint`); it is held while there is nothing to go on with (no answer, a chart
without a card), and on the print, the last step, its place stays unseen like „Zurück“'s on the first. It asks
`screenTap`, so a double click takes one step (`rewards.test.ts`). Never a „Weiter“ inside a step again (on a card's
foot, beside the sheet's tabs), never a second one, nor a row of its own for a way on or back – the one exception the
print step's big way on to the guide, which names it (`GuideNext`, below). The wizard is left by
the four worlds' switch at the top left (below), everything already saved; the tabs never unfold in the wizard. No „Digital verwenden“ (user request, 5 December 2026), and **the
stepper** (`.rw-stepper`, user request, 6 December 2026: „ein schöner Wizard-Stepper, der mit einem Wort jeden
Schritt beschreibt“): every step as a number in a round and one word (`STEP_WORDS`, one word in each of the seven
languages, `rewards.test.ts`) – Art, Ansicht (only where the kind has views), Bearbeiten (the chart's content: user
request, 6 December 2026, never „Inhalt“), Stil, Nutzung, Karten (where cards are a choice), Format, Drucken,
Anleitung. **The stepper shows plainly that this is a wizard, step by step** (user request, 21 December 2026, „vor
allem auf PC“: „damit der User weiß, dass es ein Wizard ist und er Schritt für Schritt auswählen muss, bis er die
Aktionen im passenden Schritt bearbeiten kann … es muss klar sein, was im jeweiligen Schritt gemacht werden muss“): on a
tablet or computer its rounds are big (`--rw-step-ring` 52 px on `.rw-step-row`), and **under it a bubble points at the
step shown** (`.rw-step-todo`, its point at `--rw-at` of `--rw-steps`) with „Schritt 3 von 9“ on a dark tag and one
sentence of what to do there – pick an option and click „Weiter“, change the chart right on it, save or print
(`STEP_TODO`, one sentence per step in every app language; a new step gets its sentence, `rewards.test.ts`). The steps
stand in **two groups**, bands behind their rounds with a name and a sign on top (`STEP_GROUPS`): „Plan gestalten“ with
the pencil, warm yellow, from Art to Stil, and „Nutzen & drucken“ with the printer, sky blue, from Nutzung to Anleitung –
so everything for paper is plainly one part; the track runs on through both. **„Bearbeiten“ carries a pencil** on its
round in every state (`.rw-stepper-pencil`), the step where the chart itself is changed, and its bubble is a deeper
yellow. On a phone (shorter side below 600 px) the bands stay without their names and the bubble stays out, so the row
keeps its height above the chart. **Nothing in the row moves from step to step, and the line is one** (user feedback, 6 December
2026: „dass die Position wandert … und dass die Linie nicht zusammenhängend mit jedem Schritt ist, ist komisch … aktueller
Schritt nicht deutlich genug“): the steps are grid columns of one width, each round centred on the same line
(`--rw-step-ring`) with its word under it, and one unbroken track runs from round to round behind them (each step's
`::after` from its middle to the next one's) – never a pill round a step, a word beside its round, or a line with gaps
at every step (`rewards.test.ts`). **Done and current are plain at a
glance, and so is what can be tapped** (user request, 6 December 2026: „grün mit Häkchen“, „visuell klar, dass ich …
direkt klicken kann“): a step done is a green round with a drawn white tick (`StepTick`, never a typed ✓) and the track
to it green, the step shown the biggest round, yellow in a halo of yellow, its word bold and dark, those to come a
white round with a pale edge on a pale track. A step that can be tapped (`.rw-stepper-open`) has its round lifted on a
shadow and its word underlined, „Springen zu: …“ in its tooltip, the round rising under the mouse; a step that can't be
tapped lies flat. A step done is a tap back to it; under „Bearbeiten“ every step is while nothing was changed (`free`), a later one saving the chart as it is. **The wizard remembers
how far it was** (user request, 6 December 2026: „wenn ich zurück springe … kann ich wieder mit meiner vorherigen
Auswahl zum gleichen Schritt springen“): back on a question, every step reached before stays done and a tap away
(`StepRow reached`, `furthest` in `Wizard`), and a tap there, or „Weiter“, goes on with the draft as it was – while the
question's answer is still the one taken; another kind or view makes a new chart, so the steps after it are new again.
**The same goes for the print's steps** (user request, 17 December 2026: „wenn ich ‚Nutzung‘, ‚Karten‘ und ‚Drucken‘ …
schon war …, soll der Wizard-Schritt … grün … aber nicht grau“): Nutzung to Anleitung, once shown on this chart, stay
green with their tick wherever one jumps back to, also into „Bearbeiten“ (`been` in `RewardsGame`, kept for the visit,
`StepRow been`, `onAnew` forgets them); a step that only came since (Format, once the cards are swappable) is new, and
„Anleitung“ stops glowing red once seen. A step visited is never grey again, nor the track from the step shown to a done one after it. Where a column is too
narrow for its word (`@container rw-step`), only the step shown keeps it, reaching over its neighbours' columns. „Weiter“ on „Stil“ (the chart already saved) asks the
next question, „Drucken oder am Bildschirm?“ (below). Never a „Weiter“ at the page's
foot again: it was not seen there (same feedback). No note explains the Zeitraum: its picture
buttons say it (the note with an arrow went, user feedback, November 2026). While the wizard is open nothing on top or below belongs to the chart behind it.

**Placeholders** (user request, 1 December 2026): while a chart is made, what it has not got yet shows as an example
in its place, so the sheet looks as it will in use – the child's photo
(`ExamplePortrait`: a made-up child's face, `EXAMPLE_PICTURES` by „Junge / Mädchen“, drawn `ExampleFace` until its
picture is made) and the heading's sign (the star). Each is pale (`.rw-ghost`), dashed round, carries its ⇄ action and
only a small struck printer in its corner (`GhostNote`, its words in the tooltip `NOT_PRINTED_TIP`; user request, 2
December 2026: the slip „Beispiel – wird nicht gedruckt“ hid the placeholder's figure), and is never on paper or the poster: only where
`editing` (`edit && !look.print`) – `rewards.test.ts` checks the sheets.

**A photo of the child** (user request, November 2026) goes on any board or plan, every Zeitraum: while the chart is
made the example portrait stands beside the heading, **before its sign**, as a photo in the top left corner stands
before the sign on paper – a little taller than the heading's line, and the example star after it smaller than a
chosen sign, since it is not printed (`EXAMPLE_PHOTO`, `.rw-title-mark.rw-ghost`; user requests, 6 December 2026: first
no taller than the line, so the head is as tall as on paper, then „das Foto zuerst wie beim Druck, der Foto-Platzhalter
größer und der Stern kleiner“; `SheetTitle` puts the photo first, on paper too; `ChildPhoto`, `data-edit="add-photo"`, „Foto wählen“), and
a tap on it opens the photo window (below) – the one way in. Once there the photo is a print, a little askew, held by a
strip of tape, still (no animation), greyed with the rest in the grey print; it carries ⚙️ and 🗑️ like a card, and ⚙️ (or
a tap on it) opens the photo window on it at once. It always stands **top left**, before the heading: choosing its place
(top right, beside the heading) was taken out, and so were words and stickers on it (user request, 17 December 2026) –
never bring one of them back; a `place` an older chart saved is ignored, words and sticker of an older photo go when it is
opened again. **Its frame is in the picture itself, the sheet adds none**: a white rim of the sheet's own lay round every
photo, so „Ohne“ still showed a white frame and „Fotorand“ a double one (same request; `chartPhoto.test.ts`) – so a choice
made in the photo window is looked at on the sheet too, in „Bearbeiten“, not only in the window. It is as big as the head
allows (`--rw-portrait-h`), reaching a little into the sheet's edge and the gap under the head rather than taking that
room from the cards. The photo makes the head as tall as itself (`photoHead`, `.rw-head-portrait`), so the cards are set
out below it and never lie under it – except on a day with times of day, where it costs the pictures no height (user
request, 17 December 2026, chosen from several drafts): there it stands at the top of the column of the times of day's
signs, right above the morning's sign, as wide as that column, with the low heading beside it (`DayBands`, `photo` in
`dayLayout`); the cards keep to the right of that column, so none ever lies under it. It is data on the chart (`Board.photo`, `Plan.photo`, optional, so old charts need
nothing), so screen, editor and both A4 orientations draw it from the same sheet, and a later export can too. **The photo never leaves the device**: it is
read with its EXIF orientation, shrunk to `PHOTO_MAX_SIDE` and re-encoded as JPEG in a canvas (which drops EXIF: place,
camera, time), kept in IndexedDB by a random key (`photoStore.ts`, the one file that touches IndexedDB), and shown by an
object URL – never in a URL or address, `localStorage`, a log, `track()` or a picture prompt (`chartPhoto.test.ts`
checks the sources). 🗑️ takes it from the chart; `RewardsGame` deletes every
stored photo no saved chart names, but only while neither the wizard nor „Bearbeiten“ is open, so a photo taken off and
put on again while the chart is changed is still there –
deleting a chart, 🗑️ on the photo or leaving the wizard by a tab on top deletes the file. A Zeitraum keeps the photo
(`draftInSpan`). The Datenschutzerklärung names it (IndexedDB, `tracking.test.ts`). Its classes are `rw-portrait*`:
`rw-photo*` belongs to the photo prints (`PhotoPrint`).

**An own photo for a task or card** (T-13: the child's own potty, toothbrush or Kita door, which a two-year-old knows
best): the window a card of a plan or a task of a board opens (a tap or its ⚙️) starts its one list of pictures with
„Foto wählen“ (a drawn camera, `CameraSign`), which opens the same photo window as the child's photo, and once there
the photo on it and every photo of „Meine Fotos“ as tiles of their own, right after „Foto wählen“ and before the
pictures we offer (user request, 1 December 2026: an uploaded photo is used again with one tap, cut and framed as the
chart's photos are, `bakePhoto`), and „Ohne Foto“, which brings the picture back (`OwnPhotoPicks`, `withCardPhoto`,
`withTaskPhoto`) – tiles like the others, no heading or note of their own (below).
**Words and sticker are changed on the card, the frame once for the chart** (user request, 1 December 2026: WYSIWYG on
the card, never in the window that swaps the picture): while a plan is made, two places lie over an own photo where
the drawn photo has them (`PhotoOnCard`, given `PhotoTools` by `ChartEditor`) – the sticker's round in its top right
corner (a tap opens none, the card's picture, star, heart, sun or moon beside it) and the words' band at its foot
(a tap types there, Enter or a tap away keeps it) – pale and dashed while empty. The frame and its colour are the
chart's „Fotorahmen“ in „Stil“ (`Plan.photoStyle`, `Board.photoStyle`, `photoStyleOf`; only on a chart
with an own photo), which draws every own photo of its cards, tasks and signs anew at once (`ownPhotos.ts`,
`withPhotosRedrawn`). The board's task strip is too small for the places: a task's words and sticker
stay in the photo window, its frame the chart's too; the child's photo keeps a frame of its own. The photo
window knows where a photo goes by `pickPhoto(target, apply)` in `ChartEditor` (`PhotoTarget`: the child, a card, a part's sign). The card keeps its name, stars and
place; only its key is new on it (`PlanStep.photo`, `BoardTask.photo`, a key in the same store, read by the same
`photoStore`). `ItemPic` draws it wherever the picture stood – screen, A4, cut-out cards, poster, Urkunde – as a square
cut of its middle with soft corners (`.rw-item-photo`, grey on a grey print), its place empty while it is read and the
picture or emoji where it is not on this device; the photo prints draw it on their canvas the same way
(`PhotoCard.photo`, `usePhotoUrls` in `PlanPrint`). Swapping the card, „Ohne Foto“ or an emoji typed under „Weitere
Einstellungen“ takes it off, and `photoKeysOf` keeps every task's and card's photo when the store is cleaned – a new
place that can hold a photo key joins it there, or its photo is deleted at the next visit (`chartPhoto.test.ts`). Only
tasks, cards, signs and the reward have one (the reward since 4 December 2026, user request: „man kann auch selbst ein
Bild für die Belohnung hochladen und bearbeiten“ – „Foto wählen“ and „Meine Fotos“ lead the reward's window,
`withRewardPhoto`, its hint `REWARD_HINT`, and a collecting way's reward too); not the Countdown's big day.

**The photo window** (`PhotoEditor.tsx`, user request, 1 December 2026; T-41 to T-46): every way to an own photo – the
child's, a card's or task's, a part's sign – opens it. First it says what to photograph for this very card
(`photoHintFor`, `photoHints.ts`: the laid dining table with the child's own plate for the meal, the own toothbrush in
its cup; every catalogue card, part of the day, the child and an own card, in all seven languages, `photoEdit.test.ts`)
with three short tips, then „Foto auswählen“, „Jetzt fotografieren“ (the camera, only on touch screens) and **„Meine
Fotos“**: every original ever chosen, kept shrunk to `LIBRARY_MAX_SIDE` in the same IndexedDB store under its own key
and listed in `LIBRARY_KEY` (`readLibrary`, `withLibraryPhoto`), so a photo is chosen once and used on every chart and
poster; 🗑️ on its tile is the only thing that removes one. A picked photo opens the edit step: a canvas preview of the
finished picture, dragged to move the cut (`movedCrop`), zoomed by two fingers, the wheel or a slider (`zoomedCrop`,
`MAX_ZOOM`); for the child its shape (landscape first and picked at the start, square, portrait, `SHAPE_RATIO`; user request, 17 December 2026) and a frame (`PHOTO_FRAMES`: none,
white print – narrow, 5 % –, colour or dots) in a colour of the sheet; but for the child's photo one line of words on a paper strip (`photoText`, `TEXT_MAX`)
and a small sticker in a corner (a star, heart, sun or moon, or the card's own picture so the photo still reads as its
card) – for a plan's card only cut there, its words and sticker on the card (above), and every other photo's frame the
chart's. „Foto übernehmen“ draws it all into one JPEG (`drawEdited`, `editedSize`) stored under a new key
(`newEditedKey`, `EDITED_PREFIX`) – that key is what the chart names, so sheet, A4, photo prints and poster draw it as
any photo – and keeps the recipe (original's key, cut, frame, words, sticker; `EDITS_KEY`), so opening the window on it
again starts from the original with every choice as it was. Cleaning (`RewardsGame`, only while nothing is edited)
keeps every key a saved chart names or „Meine Fotos“ lists, and only the recipes of photos still on a chart
(`keepOnlyEdits`); the first visit after this came takes the originals already on charts into „Meine Fotos“
(`seedLibrary`). Classes `rw-pe-*`.

The page is one tall page of the book that carries everything and scrolls with it (user feedback,
November 2026): `<Sky />` lies in the page's box (`position: absolute`), not fixed to the window, the text for search
engines is on it too, and the content keeps inside its paper margin. The wizard is printed on the page, no card laid on
it; its buttons are paper (`:root` rules at the end of `rewards.css`, kept in the folder rather than in
`book.css`, T-19). The families, the room's floor and its toys at the page's foot stay out here: the chart fills the page.

No board or plan exists before the wizard made one (`DEFAULT_REWARDS_SETTINGS`, `DEFAULT_PLANNER_SETTINGS` are
empty): with nothing made – a first visit – the page is the wizard, with no ✕ and no row of tabs, as there is nothing
behind it. Only where an older version's first board or plan (`erste`, `erster-plan`, made before anything was saved)
already has stars, `rewardsDefaults` / `plannerDefaults` keep it. Where only the other kind is made than the address asks for (a plan
without a Zähler, the Belohnungstafel's book opened), the wizard opens with the other kind's chart behind it, which ✕ shows (`pageStart` in `settings.ts`, user feedback, November 2026): a book is
never just its neighbour's chart.

# Belohnungstafel

Not a game but a tool for grown-ups that a child taps too: a reward chart the parents design freely and that looks
the same on screen and on paper (A4 from the browser, also offline). It stands on the home page's shelf among the
„Alltagshelfer“ as one ring-bound calendar for the Zeitplan, „Wie lange warten?“ and the Belohnungstafel, which opens the
editor (above), but has no
`GameShell`: nothing to start or leave, no play time counted, and `PlaytimeLock` lets it through, so the evening
brushing's star still lands after the minutes are over. It may become a website of its own one day (T-19), so the
folder leans on few shared parts (`MenuHead`, `PanelButton`, `SettingControls`, `useStoredSettings`, sfx, tap
targets) – keep it that way.

## Files

- `catalog.ts` – `CHART_TYPES` (Belohnungstafel, Zeitplan) and what grown-ups pick from: tasks (with `linked` for Zähne putzen and Töpfchen, and `slots` for the
  times of day they come with – Zähne putzen: morning and evening), the times of day (`SLOTS`: ☀️ morgens, 🌤️ mittags,
  🌙 abends), rewards (time together first, the ice cream last), marks for a field (with an outline to colour in for
  some), the colour schemes (`THEMES`, below; `themeVars`, `motifClass`), the four views (`KINDS`: Tag, Woche, Monat, Sammeln, each with a line for grown-ups) and the
  templates (without a name or sign of their own, since a chart is called what its sheet says; `slots` where a task has other times than in the catalogue: „Mein Tag“ dresses in
  the morning, bathes in the evening and brushes at both). Each entry has an
  emoji; its picture comes from `pictures.tsx`.
- `board.ts` – a board and the star log, pure functions: days of a week or month board (a month is four weeks from
  `Board.start` without dates, `fourWeeks`/`fourWeeksOf`/`periodDays`/`boardShift`, or a calendar month with
  `span: "month"`; its look `MonthLook`), a day's fields in the day's order (`dayFields`, `DAY_ORDER`), field keys (`YYYY-MM-DD|task`,
  with a time of day `YYYY-MM-DD|task|evening`, or `count|task` per way on a collecting board – an older board's `count`
  is its first way's; `cellKey`/`parseCellKey`; the ways: `collectWays`, `wayCount`, `addWayStar`, `withWayGoal`, `withWayReward`), the fields
  of a task (`taskSlots`), progress, add, take back, start over, `withKind` (the same board in another view: stars
  stay, the goal fits), `exampleStars`, `shiftPeriod`/`samePeriod`/`OLDEST_BACK` for looking back, `reviewPeriods`
  for the Rückblick, `suggestsCertificate`/`longerGoal`/`oncePerDay` for the Urkunde and winding down, `possessive`
  for the title („Lenas Sterne“).
- `linked.ts` – what Zähne putzen (`loadWeek`, with morning or evening) and Aufs Töpfchen (`loadStars`, a count) did
  on which day; such a field is filled without a star in the log – brushing fills the field of its time of day, the
  potty fills a task's fields in the order of the day. Only on day, week and month boards: those games keep two weeks,
  a collecting board would lose stars.
- `settings.ts` – boards, the current one and the print options (`tinytaps.rewards.v1`); stars live apart
  (`tinytaps.rewards.stars.v1`), so changing a board never loses them. The first board has the fixed id `erste`, so
  its stars stay before anything was saved.
- `paperShape.ts` – the paper a chart is printed on as one shape for editor, previews and print (A4, a poster, half a
  poster beside another chart; `paperShape.test.ts`).
- `SheetGround.tsx` – the sheet's painted ground behind its cards (`SheetGround`, `groundClass`, `groundsOffered`; above).
- `SheetTitle.tsx` – the heading of a board and a plan alike, typed on the sheet, with its sign (`titleMarkOf`).
- `RewardField.tsx` – the reward's field's drawn looks (`PrizeDeco`, `PrizeBack`) and its words typed on the sheet
  (`RewardWords`).
- `chartPhoto.ts` – the photo of the child on a chart as data (`ChartPhoto` on `Board.photo` and `Plan.photo`: its
  key, frame `ratio`), the size it is shrunk to and its keys, pure functions;
  `photoStore.ts` – the photos themselves in IndexedDB (`tinytaps-photos`), shrunk and re-encoded first
  (`shrinkPhoto`), `keepOnlyPhotos`; `ChildPhoto.tsx` – the photo on the sheet (or its pale example portrait while
  the chart is made) and `photoHead`, the head's room for it (below).
- `BoardSheet.tsx` – the sheet itself, used for screen and print alike: week grid, a month as calendar, table or
  four week blocks (`MonthCalendar`, `MonthTable`, `MonthBlocks`), day cards or a snaking path
  (`snakeLayout`) to the reward, and the goal below. Sized in container units (`cq*`), so it fits any box.
- `BoardScreen.tsx` – the sheet on screen and the star flow (below).
- `Editor.tsx` – a board's content in the step „Bearbeiten“ (and `SlotChips`, how often a day a task gets a star); `PrintPanel.tsx` – the board's print wizard (steps 2 to 4)
  with the preview and the print pages; `openEditor.ts` – `OPEN_EDITOR`, the router state of the shelf's calendar;
  `Wizard.tsx` – the one wizard of „＋ Neu“ and „Bearbeiten“, `ChartEditor.tsx` – its steps „Bearbeiten“ and „Stil“ (above), `PhotoEditor.tsx` – the photo window,
  `photoDraw.ts` – drawing an own photo with its recipe (`drawEdited`, `bakePhoto`, `inStyle`), `photoSwatches.tsx` –
  the small drawn frames and stickers to pick, `PhotoOnCard.tsx` – words and sticker on the card, `ownPhotos.ts` – a
  chart's own photos and their keys swapped, `SheetAction.tsx` – its actions with their
  words (🗑️ „Löschen“, ⇄ „Bild austauschen“, ⚙️ „Ändern“) and the drawn `PlusSign`, `Wizard.tsx` – „＋ Neu“ around it; `Review.tsx` – „📜 Rückblick“ (and
  `usePeriodLabel`, „Letzte Woche“, shared with the ‹ › on top); `Certificate.tsx` – „🏅 Urkunde“ (below);
  `RewardsGame.tsx` – the page for boards and plans
  (above). There is no „ℹ️ Über die Tafel“ or „Über den Plan“ (removed with every menu's „Über das Spiel“, user
  decision, October 2026): the chart explains itself by its pictures, the wizard and „Bearbeiten“.
- `pictures.tsx` – the pictures of `bilder/` in place of the catalogue's emoji (`ItemPic`, `MarkPic`, `Pic`): tasks,
  plan cards, rewards and marks on screen, in the wizard and the editor's chips, on paper and on the photo prints
  (`PhotoCard.picture`, drawn on the canvas); Tapsi celebrating (`fest`, `PartyPic`) in the field of a chart „Ohne Belohnung“, at a party without a reward and at the end of a
  plan, Tapsi with the star (`stern-halten`, unused since „Über die Tafel“ went, waiting for a new place), and the `-linie` twins on grey prints. An `<img class="rw-pic">` takes its size from the font size the
  emoji had (`1.2em`, more where there is room). `tafel.webp` is the page's share picture (`tools/shareSources.ts`).
- `bilder/prompts.ts` – every picture of the chart as its Gemini prompt (made on 30 October 2026). A changed or
  new prompt goes into the picture queue (`/bild-erzeugen`); `/management/` shows no prompts to review, only what waits. Card pictures are
  free-standing cut-outs (never „inside a circle“, `rewards.test.ts`), at least 600 px for photo prints; the `-linie`
  twins are drawn from the colour picture flattened onto white.

## The page

From the first visit, above the board: ‹ › to go back to earlier days, weeks or months (about two months, as long as stars are kept) to add a forgotten star; the
label turns yellow while it shows the past, and another board or view starts at today again. Below it the
row of charts. **Each chart there is the sheet itself, small, with the heading that stands on it below** (`ChartTab`;
user feedback, 17 December 2026: „ist doch quatsch wenn jeder plan gleich aussieht und heißt und man nichts hat woran man
ihn identifizieren kann“ – name and emoji came from the ready-made chart it was once made from, so every plan was
„🌅 Mein Tag“, whatever heading had been typed). The name is always `boardTitle` / `planTitle`, the same words as on the
sheet, so a heading typed there renames it; charts with the same heading are told apart by a number, „Mein Tag (2)“
(`toldApart` in `chartNames.ts`), in the list, the delete question and the poster's companion alike. Never a name, emoji
or picture of a Vorlage in the list again (`rewards.test.ts`). On phones both
rows share one line that scrolls sideways, so the board keeps the screen.

The board takes the page's whole width: no gallery of Vorlagen beside it (taken out, user request, 26 November 2026).

A board shows example stars only while it is made, in the editor's edit view (`exampleStars`, passed by
`ChartEditor` unless its print view shows; user request, 5 December 2026): the first two days of a week (Monday and
Tuesday, the second short of one), the first four days of a month, all but the last card of a day, two on a path –
pale and dashed, with no note about them. They are never in the log, never on the screen in use („Am Bildschirm“
starts empty, the line „Blasse Sterne sind nur ein Beispiel … Ausblenden“ went), never in the print view and never on
paper.

„📜 Rückblick“ (not on a collecting board) shows in place of the board the last weeks to look at together with the
child – what already worked (T-18): one big, newest first, and all of them below as small pictures in a strip that
scrolls sideways. A tap on the big one, ‹ › or the arrow keys flip on (round), a small one shows it big. A month board
looks back by months, a day board by weeks (a day is too little). Only weeks with stars, as far back as stars are
kept; nothing can be changed there – a forgotten star is added on the board with ‹.

„🏅 Urkunde“ (T-15, a board with tasks) shows in place of the board what ends a round when something works by
itself: a certificate on one A4 page standing – a rosette, „Urkunde für Lena“ (a line to write on without a name),
the task's picture big (its line-art twin on a grey print), its name, „Das kann ich jetzt ganz allein!“, the board's
marks, the date and a line to sign – beside the task to pick, the child's name and „Urkunde drucken“. Below, „Wie
geht es weiter?“ says how parents' guides wind a reward chart down (announce it, then make the stars rarer, then let
the task go) and does each in one tap: „Mehr Sterne bis zur Belohnung: 8 statt 5“ (`longerGoal`, half as many again,
on a collecting board the next size; not on a day board), „nur noch einmal am Tag“ for a task with several times
(`oncePerDay` keeps the last, brushing the evening), and „ablösen“, which takes the task off the board and opens
„Bearbeiten“ for the next one. Once the goal is reached (on a day board: the last seven days full,
`suggestsCertificate`), a line under the board asks „Klappt es schon von selbst?“ and opens the Urkunde – a grown-up's
line, never a party a child taps into. The certificate prints in colour or grey as the board does.

**Four worlds** on one switch (`WorldSwitch`, `PAGE_WORLDS` in `pageParts.tsx`; user request, 3 December 2026:
„das Bearbeiten und Drucken separat vom Verwenden digital des Plans“), **drawn signs only** – a list, a screen, the
pencil, a printer, their names and a line on each only in the tooltip and read out (user request, 6 December 2026:
„zeige nur Icons an“) – clipped at the top left as close beside the ✕ corner as it goes, on every page with a chart
(`.rw-world-dock`, fixed; user request, 7 December 2026: „diese 4 button toggler wird da angezeigt wo aktuell ist
‚tafeln & optionen‘ und das alte ‚abbrechen‘ und ersetzt es“; the page's title moves right of it, `.rw-docked`).
**„Alle Pläne“** (first, the list's sign) is the only world showing „＋ Neu“, the charts' tabs, ‹ Heute › (or a board's
‹ › of its weeks) and a board's Rückblick and Urkunde, all in one row on the left (`.rw-topbar`, `.rw-topbar-tools`;
user requests, 6 and 7 December 2026: „in die gleiche Zeile … damit wir Platz sparen“, „alles links angeordnet“; on a
phone held upright they wrap onto a second line), the chart shown below them; in the other three that row is gone
(`listOpen` in `RewardsGame`, closed on every visit, not stored). „Am
Bildschirm“ (the chart in use, the child taps it – nothing of paper there), „Bearbeiten“ (never „Bearbeiten &
Drucken“: a chart made may as well stay on the screen; user request, 5 December 2026), which is the wizard of „＋ Neu“ on the chart shown, at its step „Bearbeiten“ (user request, 7 December 2026), and „Drucken“, the same steps entered
later: at „Drucken oder am Bildschirm?“ with the tile „Drucken“ marked as the way taken
(`printFirst` in `RewardsGame`, `OutputStep printing`; user request, 6 December 2026: „das Drucken startet den Wizard
einfach später im Prozess und springt direkt hin zu der ersten Frage, die relevant für das Drucken ist“). The switch
shows „Bearbeiten“ on during the wizard's steps up to „Stil“, „Drucken“ on every step after them. The chart
is made one question at a time (`makeSteps(cards, cutOut)` in `PrintSteps.tsx`): **edit** („Bearbeiten“, the chart itself
turned into the editor, above), **style** („Stil“, its looks over the print view), **output** – „Drucken oder am
Bildschirm?“ (`OutputStep`; „Am Bildschirm“ a picture card that shows the chart in use) – **„Drucken“ is a tile holding
its two answers, never a card to pick first** (`.rw-print-tile`, twice as wide as „Am Bildschirm“; user request, 7
December 2026: „‚Wo möchten Sie drucken‘ soll innerhalb der Kachel von ‚Drucken‘ sein, weil es ja eine Teilauswahl
dessen ist … die Optionen sofort innerhalb von ‚Drucken‘ anzeigen“, replacing the question that came under both cards
after a tap on „Drucken“, 6 December): it has no drawing of its own and shows at once, with no question over them,
**„Beim Fotoservice Ihrer Wahl“ first, „Empfohlen“** (named by where it is printed, user request, 7 December 2026: „Als
Fotoposter, beim Fotoservice Ihrer Wahl“ lost its start), drawn as a photo service ordered from the phone
(`PhotoServicePic`), and „Zu Hause auf Papier“ as a printer (`PrinterPic`) (`WhereRow`, rendered by the panels as their
step `"where"`, its legend only read out). **„Nutzung“ is names and drawings alone** (user request, 17 December 2026:
its ✓ and – lines, „✓ Sie wählen selbst, wo Sie drucken“ and „Wo möchten Sie die Tafel drucken?“ were taken out as
unnecessary) – never a line of pros, cons or explanation there again; a tap on either picks
it and „Weiter“ beside „Zurück“ goes on – the tile's two answers and „Am Bildschirm“ are one choice, picking one unpicks
the other (`OutputStep`'s `picked`, `WherePick`) –, and the poster is the default where nothing was answered (`medium ?? "poster"`) –, **way** – „Fest oder austauschbar?“, „Alles fest auf
einem Bild“ marked „Empfohlen“ (`OptionCard`'s `recommended`; a Countdown has no way step, `printsCards` never), **medium** –
„Wo die Karten drucken?“, only with swappable cards (`MediumStep`: paper to cut or photo prints) – and **print**,
the only step with the preview: the poster's panel, the cards' photo prints, or the A4 group with its own options
(orientation, ink, the note) and „Drucken“, and over it the ideas for finishing and using the chart (`PrintTips`, see
the rules) – and last **guide** („Anleitung“, `PrintGuide`, address `?seite=anleitung`), the steps from the saved
pictures to the chart on the wall for exactly what was chosen. Choices are cards (`OptionCard`): a small
drawing of what comes out, its name, and – but for „Nutzung“ – what speaks for (✓) and against (–) it in a few words,
the chosen one framed and its name highlighted (how they are laid out: see the rules). On top of every step the stepper alone (`StepRow`, above), never sticky. A tap on a choice
picks it, and every step goes on with „Weiter“ beside „Zurück“ (or a second tap on the picked card), as the wizard's
first questions do. „＋ Neu“ stands first, far left, then the charts' tabs (`.rw-boards`); on a phone the tabs keep their
sideways row and the switch a line of its own.

**Pfeil, „Jetzt“-Feld, Aufkleber oder Stift** (`NOW_WAYS`, `Plan.nowField`, `PlanPrintOptions.tick`) is picked on the
print step's tiles (`PrintTips`, `planIdeas`, `planExtras`, `pickPlanExtras`; only a Jetzt – Dann without a Zähler,
`choosesNowWay`), never while editing and **never in a step of its own**: the step „Extras“ (`FinishStep`) asked the same
thing right before those tiles and was taken out (user request, 17 December 2026). Arrow and „Jetzt“ field are either or;
with neither, the sheet gets circles for the mark picked (stickers or pen). It decides
what is cut out – the paper arrow (drawn under the sheet with a dashed cut line, `CutArrow`, and printed to cut out,
`printsArrow`), every card (scissors at their dashed edges; the field only with swappable cards, and choosing fixed
cards takes it away; its poster shows the empty frames, as the A4 sheet does) – or nothing: **„Aufkleber zeigen, was geschafft ist“ and „Mit dem Stift ankreuzen“** (user
request, 4 December 2026: like a Belohnungstafel, only without a reward) print empty circles under every card, the
same round rings as the Belohnungstafel's (`TickFields`, `PlanLook.fields`, only on paper and the poster), and no
arrow. How many is one number for the whole sheet, set by ▼ ▲ under the tiles (`FieldCount`, 1 to `MAX_TICK_FIELDS`,
`TICK_FIELDS` = 5 by default, `planFields`): the circles count the days a sheet hangs, and each card stands once in its
part of the day, so a count per card would only ask the same thing again – a card that needs more is a Belohnungstafel's
− ＋. Above four they go in two rows (`tickRows`), so a week's seven stay big enough for a sticker, and the preview beside
the choice shows them at once. The A4 note says what they are for, with the sticker link on German screens
(`TICK_NOTES`). With the arrow on, a line under the tiles says that without it every card
gets circles. The screen follows the arrow or the field: the arrow moves along, or the card flies into the
Fertig-Kiste.

## Times of day

A task can have a field per time of day (`BoardTask.slots`: morning, noon, evening; none means once a day): a new
board's are carried over from the chart it was made from (`withBoardDayParts`; a new task gets the board's,
`taskInParts`), one is taken off every task in its sign's window (`withoutBoardPart`), and each task's are still set
with `SlotChips` under „Weitere Einstellungen“. A catalogue task has no times of its own; the Vorlage
„Zähne-Woche“ brushes morning and evening (`Template.slots`). The week grid
gives such a task a row per time under one head, the month and day views put its fields side by side; every such
field carries the sign of its time on its edge, filled or not, on screen and on paper – the board's set
(`Board.signs`, the windows on a new board, or a part's own `partSigns`), none where 🗑️ hid them. A day is full with every time.
A day always runs in its order – the morning's fields first, then the day's (midday or once a day), then the
evening's (`dayFields`, `weekRows`) – each part on its own tint (`--rw-tint-morning`, `-day`, `-evening`, grey on a
black-and-white print) where a sheet has more than one. On a plan's lines the tint is a light wash with an edge in it,
on a painted ground almost clear (`.rw-grounded`), so the ground shows behind the cards – never a solid band over it
(user feedback, 5 December 2026: the morning and evening bands hid the meadow).

## The star flow

The child taps an open field and its star pops in with a sound – one tap is enough (user decision, November 2026: the
grown-up's hold and the big star to send off are gone). A filled field twinkles, a field of a later day wiggles. On a collecting board any open field of a way fills that way's
next one, and its goal brings that way's own reward to the party. A full day gets a few hearts, stars and notes rising from it, the goal a party. „Stern zurück“ shows for
`UNDO_MS` after a star, for a wrong tap.

## Printing

`PrintPages` renders A4 pages (mm-sized, `@page` set per board) into the shared `PrintRoot` (`src/components/`, class
`rw-print-root` for its pages) at the end of `<body>`, whose CSS hides everything else while printing – never a rule of
this game's own hiding `body > :not(…)`, which once blanked out another game's print (the poster of „Mutmach-Sätze“). The print is empty, with „Woche vom ____“ / „Datum ____“ to fill in (a calendar month prints its month, this one or
the next; four weeks print „1. Woche“ to „4. Woche“ without dates); options: orientation
(auto: portrait for a day board with up to two tasks), colour or black and white to colour in (`InkChoice`; no inline colours, so `.rw-grey` wins), fields
to colour in, a page of stickers to cut out, and a page of the tasks and the reward as picture cards to cut out
(`cards`, T-20, for a Velcro board beside the chart). Both charts print such cards with the same `CutCardPages`
(`PrintPanel.tsx`), never a page layout of their own. Any later print feature (H-02: Schnullerfee-Brief) can
use the same way.

**Fotoabzug** (`photo.ts`, `PhotoPrint.tsx`, H-02): cards for a Velcro board are made for photo paper first – firm,
wipeable, no laminating, and every drugstore, photo kiosk and online shop prints it. The grown-up picks 9 × 13
(3.5 × 5″), 10 × 15 (default, 4 × 6″ abroad), 13 × 18 (5 × 7″), 15 × 20 (6 × 8″) or 20 × 30 cm (8 × 12″; user request,
7 December 2026: „biete mehr Größen an“); `photoLayout` splits the whole photo into a grid
of cards of at least `MIN_CARD_MM` (a plan's pictures) or `MIN_STAR_MM` (the board's stars), each card filling its cell
up to the photo's edge and touching its neighbours, its coloured frame `PHOTO_SAFE_MM` in from its cell's edge, so a
shop trimming the photo takes only a strip of paper; the dashed cut lines run only between the cards (user request,
7 December 2026: as few cuts as can be – nothing to cut round the outside, every cut parts two cards and leaves no
white edge). A canvas draws each photo as a 300-dpi JPG in the exact
shape of the format (`photoPx`), shown in the panel with its save sign (and the share sign where the browser can share
files, so a phone hands it to the photo app or a shop's app; `SaveShare`, below). How to order, cut and stick them is the wizard's last
step, „Anleitung“ (below). **No card size to pick** (user feedback, 7 December 2026: „Kartengröße – ich verstehe nicht, was das soll … die
Größe der Bildkarten muss genau auf die Größe der Platzhalter der Aktionskarten passen“; the choice „Klein / Mittel /
Groß“ was taken out again, `rewards.test.ts` keeps it out): a plan's picture cards as photos take **exactly the size of
their places on the sheet they go onto**, measured there – on the photo poster's stage when the sheet is a poster
(`PosterPrint`'s `onCardPlace`, in the poster's real mm), on the A4 preview when it is printed at home –, by
`useCardPlace` / `measureCardPlace` (`PhotoPrint.tsx`: every `.pl-card` but a Countdown's nights and big day, and the
empty frames of a „Jetzt“ field, against their `.rw-page`, the smallest where they differ), kept as
`PlanPrintOptions.cardPlace` with the medium it was measured on, so the guide step, which shows no sheet, names the
same size. `placeLayout` sets them on the photo from its top left corner, upright or turned by a quarter, whichever
puts more on one photo, with cut lines also at the grid's far edges where white is left; only the photo sizes they fit
on are offered (`photoFormatFor`). They carry no words, as on the sheet, so the picture fills the card (`drawCard`,
`side * 0.9`): never a smaller card with empty height round a small picture, and never a size of its own that would no
longer match the poster's or the sheet's places. The board's task cards keep one fixed size (`MIN_CARD_MM`, down to
`LEAST_CARD_MM` where that saves a photo; they hang beside the chart, no places on it), the stars `MIN_STAR_MM`.
**What is made stands on tabs side by side** (`PrintTabs`, user request, 7 December 2026: „‚Bildkarten‘ und
‚Fotoposter‘ deutlich erkennbar … nebeneinander, und man wechselt zwischen ihnen, um einzustellen und dann
herunterzuladen“): „Bildkarten“, „Sterne zum Ankletten“ (a board's stars), „Fotoposter“ and „A4-Papier“, only those
the choices made print, each a big radio, a small drawing and a plain name – never „Als …“ (same request) –, the open
one joined to its panel, whose group carries no heading of its own (`.rw-untitled`); the panels stay mounted while
hidden, so a poster drawn once is not drawn again. **Picture cards come first** (earlier the same day: „zeige ‚Bildkarten‘ vor dem eigentlichen Planer“): the cards'
tab, then the stars, the poster and A4.

**Fixed or swappable** (T-31, the wizard's step 2, `PrintOptions.way`, `PlanPrintOptions.way`): „Alles fest auf einem
Bild“ (nothing to cut: no sticker or card pages, no photo print of cards, a plan without the „Jetzt“ field) and
„Austauschbare Karten“ (Velcro cards, swapped, added or moved whenever a day is different). A board picking cards with
neither stickers nor cards on gets both. A chart's old options pick its way until one is chosen (stickers or cards on:
cards). What the sheet and the cards go on is step 3 (`PrintOptions.medium`, `cardsOn`).

**Fotoposter** (T-32 to T-40; `poster.ts` the formats and arithmetic, `PosterPrint.tsx` the panel): the very sheet of
screen and A4, laid out with its short side at 210 mm (`layoutSize`) in an offscreen stage (`.rw-poster-stage`,
portalled to `body`) and rasterized by `html-to-image` (imported when needed) into a JPG at the format's pixels. **The
sizes follow the country** (user request, 7 December 2026: „ggf. weichen die Formate bzw. Größenangaben je Land ab“):
centimetres (20 × 30, 30 × 40 the default, 30 × 45, 40 × 60, 50 × 70, a panorama 30 × 90 / 40 × 120, a square 30 × 30;
`POSTER_FORMATS`) or, in the United States and Canada and for English without a country, inches (8 × 10, 11 × 14 the
default, 12 × 18, 18 × 24, 24 × 36, 12 × 36 / 20 × 60, 12 × 12; `INCH_FORMATS`; 30 × 45 / 12 × 18″ „Mittel“ and 50 × 70
/ 24 × 36″ „Wandposter“ added on user request, 7 December 2026: „biete mehr Größen an“), by `posterUnit` from the browser's languages; both sets offer the same uses
(`posterFormatsFor`, `first`, `companion`), and **„Eigene Größe“** lets a grown-up type width and height in that unit
(`OwnSize`, `customFormat`, `CUSTOM_MM`, its dpi as high as the canvas allows), the longer side across making it „Quer“,
so what was typed is what comes. **„Format: Quer / Hoch“ starts with „Quer“, first and default** (`PosterOptions.turn`,
missing means lying; never on a panorama, a square or with a companion). **The poster has no margin and no trim line**
(same request: „der Plan soll über den Schnittrand gehen … es ist kein klassisches Druckprojekt“): the sheet fills it to
its edges (the stage has no padding), nothing is dashed on the preview, and it is never drawn bigger than the format
chosen – never a „Rand“ to choose again (its „Weiß“, „Sanfte Farben“ and „Bilderbuch“ pictures were deleted the same
day). It redraws once the stage has stood still `SETTLE_MS` (the child's photo arrives later from IndexedDB). The
seasonal and all-year borders are drawn grounds of „Stil“ (`drawnGround.tsx`, `drawn: true` in `SHEET_GROUNDS`), so
screen, A4 and poster show them alike. On 40 × 60 (18 × 24″) another chart may join it (T-39, `PosterCompanion`, built
in `RewardsGame`): the poster stands upright, the plan above, the board below. **The panel's order** (same request): the
guide and the ideas first (below), then the size choices with the door beside them (`.rw-poster-size`: a door of 2 m
showing the poster at true size, `DoorScale`, whose tap shows the poster big in a window, `BigPoster` – a drawn
magnifier on the print's lower right corner says so, `ZoomSign`, user request, 17 December 2026: a small drawing that a
tap shows big carries that sign), and the preview, big – as wide as the page and up to 70 % of the screen's height. **Save and share sit on top of the picture they
save, as two small drawn signs** (user requests, 7 December 2026: „direkt oben am Bild … mehr integriert … als darunter
mit Abstand“, then „kleiner und … als nur Symbol direkt oben an das Bild“): a small paper tab joined to the picture's
top edge at its right, holding a round sign each – an arrow into a tray, three dots joined – their words „Speichern“
and „Teilen“ only the tooltip and read out (`SaveShare`, `.rw-save-share`, before the picture in the markup), poster
and photo prints alike – never under it or apart from it, never a strip across its width with words or emoji. A tap on the preview opens
the same big window. The ideas (`PrintTips`, „Fotoservice prüfen“ with a poster) stand first in the print step, where
one checks what one's photo service offers before picking the sizes.
**The panel explains and warns of nothing** (user request, 17 December 2026): no line under a chosen size („Wandposter –
ein Monat, quer durchs Zimmer zu sehen“), no „Auf 40 × 60 cm passen Plan und Tafel zusammen“, no „Das Foto wird bei 50 ×
70 cm unscharf“ (T-37) – the sizes, the door and the preview say enough, and **what could come out badly is made better,
never warned about**: originals are kept big (`LIBRARY_MAX_SIDE`), and a small or far zoomed photo is stored at full size,
enlarged once and sharpened (`editedSize`, `sharpened`, `enlarged`): clearer edges on a big poster, though no detail the
photo never had.

**„Anleitung“ is the wizard's last step** (`"guide"`, `PrintGuide.tsx`, after „Drucken“, user request, 7 December 2026:
„soll im Wizard ein separater Schritt sein und sich anpassen je nach Selektion“): a plain box, never folded (no
`<details>`), headed only „Anleitung“, without any emoji – numbered circles on a dashed line – and only the steps that
fit what was chosen, each a title and one short line: save or share (or print at home), order the poster matte as
„ganzes Bild“ without a border (on acrylic where crosses were picked), order the photo cards like holiday photos at the
size chosen, cut along the dashed lines and round the corners, then one step for each idea picked in the print step
(Velcro with its link, the arrow, stickers, crosses) and safety last. It has no „Weiter“; „Zurück“ leads to „Drucken“. **That one more step comes is plain on the print step** (user
request, 7 December 2026: „irgendwo muss groß sichtbar sein, dass man noch einen Schritt weiter die Anleitung sieht … Anleitung rot leuchten
lassen“): the stepper's „Anleitung“ is a red round in a still red halo with its word red and bold, a tap away
(`rw-stepper-beckon`, never moving), and under the tabs a big red slip „Noch ein Schritt: die Anleitung“ leads there
(`GuideNext`) – the one way on inside a step, allowed since it names the guide and is no „Weiter“.
**Under the guide „Wo finde ich meine Pläne wieder?“** (`.rw-guide-list-button`, `FindList`; user request, 17 December
2026: „einen Button …, der … den Button oben links auf der Seite der ‚Liste‘ von Plänen aufleuchten lässt“) lights the
list's sign in the worlds' switch at the top left (`WorldSwitch listLit`, `.rw-world-glow`) and says in a line where it
is: the glow swells three times, then stands still until the step is left; a second tap swells it anew. It only shows
the way, never opens the list itself. The switch's signs keep their places in Arabic, so the glow is placed with `left`.
Never a guide inside the print step again, nor a step „pick the same size“ (`rewards.test.ts`). The stickers' drawing
(`TickPic`) shows the backing sheet with one column of stars to peel off, its first one gone, never a blank white label.

## Rules

- No punishment, ever: a star is never taken away by the board, only undone right after a mistake; a missed day stays
  an empty field, not a cross or a sad face. No screen time as a reward (T-21 rejected).
- Winding down only ever asks more of a habit that already works – a longer way to the same reward, fewer fields a
  day, a task let go with a certificate – never fewer stars for the same thing or a reward taken back (`rewards.test.ts`
  checks `longerGoal` never shortens).
- Only one set of pages waits for the printer: a panel that prints on its own (the Urkunde) hides the board's print
  pages below it on a computer, or both would come out of the printer (`.rw-print-root` is one per panel).
- The Rückblick shows only what worked: a week without stars is left out, never shown empty or counted as missed
  (`rewards.test.ts` checks `reviewPeriods`).
- Few tasks: the editor advises one to three and allows `MAX_TASKS`; templates use at most three.
- The child's name stays in localStorage only – never in a URL, a log or a picture prompt.
- **An own photo never leaves the device, edited or not**: crop, frame, words and sticker are drawn in a canvas in the
  browser, and the result is a new photo in the same store – never a server, a picture prompt, `track()` or an address.
  An edited photo is a raster drawn by `drawEdited`, never a layer of CSS over the original, so every print and the
  poster show it alike. Never delete an original „Meine Fotos“ still lists, and never one a recipe of a photo on a
  chart needs (`keepOnlyPhotos` is given both; `chartPhoto.test.ts` lists the files allowed to touch the store).
- A sticker on a photo stays small, in a corner: it ties the photo to its card, it never covers what the child knows
  the photo by.
- What is printed and what is on screen come from the same `BoardSheet`; never give print its own layout. The photo
  poster too: it rasterizes that sheet to its edges, never a poster layout or margin of its own – a new look for the poster is a
  ground of the sheet in „Stil“ (`SHEET_GROUNDS`, so screen and A4 get it too), never a decoration only the poster
  has (user request, 3 December 2026), and a new size joins `POSTER_FORMATS` and its inch twin `INCH_FORMATS` (checked in `poster.test.ts`).
- No fox, bear or Tapsi as decoration on a poster (T-33 asked for them at the edge): mascots stand only where they do
  something (root `CLAUDE.md`).
- **One everyday thing shows a print's size: a door of 2 m** (`DoorScale`, user request, 3 December 2026): the poster's
  panel shows the sheet at true size beside it, with a caption „… neben einer Tür (2 m)“ (`useBesideDoor`) – never a
  room of several things or a child beside it. The question where to print (`WhereRow`) shows what each answer is (a
  photo service, a printer), not its size (user request, 7 December 2026).
- A row of choices styled for itself overrides the shared `.choice` as `.choice.rw-…`: its legend floats left
  (`start-screen.css`), and big picture buttons wrapped beside it until a rule of their own set it on a line of its own.
- html-to-image copies an svg's children without their stylesheet: a collecting board's dotted way (`fill: none` by
  class) came out as a black shape. `inlineSvgStyles` writes their computed styles on for the drawing and takes them
  off again; a new style an svg on the sheet needs from CSS joins `SVG_STYLES`. Look at the poster of every Zeitraum
  after changing a sheet's svg.
- The poster is drawn only after the stage stands still, and a hidden Browser pane throttles its timers: „wird
  gezeichnet“ standing for seconds there is no bug – wait, or look with the pane shown.
- Defaults are the same on every load: no random id in anything `rewardsDefaults` gives, since an unsaved
  default is rebuilt on each load and stars are keyed by board and task id (a random task id once lost the stars).
- The views and the ready-made boards are clear from the first visit, never behind a menu: a first visit opens the
  wizard's question „Was möchten Sie erstellen?“, each kind's views named one step later with a preview of each
  (parents do ask for months: „belohnungskalender“, „monthly reward chart“), every view has at least one template for the Zeitraum to start from, and so has every view
  of a plan (`rewards.test.ts` checks), and switching a view never loses stars. Once made, the view is changed by the
  wizard's „Welche Ansicht?“ under „Bearbeiten“ as for a new chart (user request, 7 December 2026), never a row of view pictures or a switch on
  top of the page (user feedback, November 2026). Never bring back a
  gallery of Vorlagen or a „🧩 Vorlagen“ button (user request, 26 November 2026): the wizard's five kinds and
  each kind's views are the ways to another chart, and the chart keeps the page's width (`rewards.test.ts`).
- The editor's order is fixed (user request, 1 December 2026, replacing that of 26 November): on the step „Bearbeiten“ the chart's box with the
  chart's options (kind and Zeitraum are the wizard's questions before it), on „Stil“ the box of
  looks alone, never beside the chart's box; under it „Modus:“ and its tabs docked on the sheet (on „Stil“ nothing), then the sheet
  (`rewards.test.ts`). A new option of a chart joins the chart's box; a new choice of the sheet's look (colours, frame, and later a font, a card's shape,
  a paper – ideas T-57 to T-61) joins „Stil“, as a row of small drawn pictures like the frames (`FramePic`). The kinds'
  names are the shelf's names of its three (`names.ts`) and the kinds' own names, all in seven languages
  (`rewards.test.ts`).
- **A Zeitraum never changes the kind** (user request, 4 December 2026): each kind offers only the spans that fit it
  (`spansOf`), so picking one keeps a Countdown a Countdown and a Zeitplan a Zeitplan. A shape that is a different
  chart (pairs, collecting, waiting) is a kind of its own in the wizard's first question, never a span of another kind.
- **The page has four worlds, „Alle Pläne“, „Am Bildschirm“, „Bearbeiten“ and „Drucken“, on one switch of drawn signs
  at the top left beside ✕** (user request, 3 December 2026, replacing the three modes of 2 December; named „Bearbeiten“
  since 5 December 2026; „Drucken“ and signs only since 6 December 2026; „Alle Pläne“ and the place beside ✕ since 7
  December 2026): using the chart on the device is apart from making it, and
  nothing of paper (preview, way, medium) shows „Am Bildschirm“. „Bearbeiten“ and „Drucken“ are two ways into the
  same steps, never a second wizard: a new world or shortcut enters `makeSteps` at a step of its own. Nothing on the
  page above the chart takes a row of its own beside the tabs' row (`rewards.test.ts`). Making asks one question at
  a time – edit, style, print or on screen? (with „Drucken“ a tile holding its answers: at a photo service or at home?, user
  requests, 6 and 7 December 2026 – never a step of its own later, nor a question under the cards), fixed or swappable?, where to print the cards?, marking (a Jetzt – Dann only),
  print (`makeSteps`) –
  with the stepper of one word a step (user request, 6 December 2026, replacing „never the numbered steps“; „Zurück“ and
  „Weiter“ at its start since 7 December 2026), compact and never sticky, never a fourth button or a second switch; what only matters for paper (fixed or swappable cards, arrow or field, A4 or poster, paper or
  photo cards) is a step of it, never an option while editing, and the print's preview comes only in the last
  step, after every question (user request, 5 December 2026; `rewards.test.ts`).
- **No print text names a photo service or shop of one country** (user request, 5 December 2026: they differ by
  country): „bei einem Fotoservice Ihrer Wahl“, never dm, Rossmann, Müller, CEWE or Pixum; and the first question about
  printing says that grown-ups choose where they print, the site prescribing none (`rewards.test.ts`). A choice that a
  printer at home can make too never names the photo service in its title: the cards' „Als Fotoabzüge“ (user request,
  7 December 2026: a photo printer at home prints them as well) says the service and the photo printer only in its ✓
  line, and the days it takes only for the service. Its drawing (`PhotoCardsPic`) is a photo of the usual 10 × 15 cm
  (2 : 3) with the cards on it edge to edge and the dashed cuts between them, as `photoLayout` lays them, and beside it
  a print of passport photos with a face on each, the print everyone knows cut apart the same way (same request).
- **A choice of the print wizard shows what it makes** (user request, 3 December 2026): a card with a small drawing of
  the result, its name, and in a few words what speaks for and against it (`OptionCard`, ✓ and – at the start of each
  line; „Nutzung“ without those lines) – never a bare toggle or a paragraph of notes.
- **A choice's name is what catches the eye** (user request, 17 December 2026: „da soll der Eye-Catcher drauf sein“):
  the biggest, boldest thing on its card (`.rw-option-title`, well above the text's size; the tile „Drucken“ bigger
  still), its drawing as big as the card allows. **Cards stay low where there is room**: on a card at least 380 px wide
  the ✓ and – lines stand right of the drawing, never under it (the container `rw-option` on the card's cell, the cell
  `rw-option-told` when it has lines), so a question fits the screen; a narrow card keeps them below. A card without
  lines is drawing and name alone, with no empty column (`rewards.test.ts`).
- **How the chart is finished and used is picked on tiles in the print step, never a question of the wizard** (user
  requests, 7 December 2026: „‚im Acrylrahmen‘ soll keine Option sein zum Auswählen … alles soll auch visuelle Hilfe
  bekommen“, then „man kann aktiv auswählen … für welche Variante bei ‚Fotoservice prüfen‘ man sich entscheidet“):
  `PrintTips` stands first in the print step („Fotoservice prüfen“ with a poster, a short ask what sizes and materials
  the service has), its tiles buttons that a tap picks or unpicks (`aria-pressed`, a ✓ in the corner, several at once),
  stored with the chart (`extras`, `PrintExtra`; untouched, `defaultExtras` picks stickers or crosses as the chart's
  ticks say, the arrow and Velcro where they fit), and the guide (above) follows what is picked. On a plan's Jetzt – Dann the tiles also decide what is printed (above). Each tile is a small
  drawing and a title, nothing more (user request, 17 December 2026: lines like „Gehen von Fotopapier und Acryl wieder
  ab.“ and „Ohne Pfeil bekommt jede Karte Kreise …“ under the tiles were taken out) – what to do with it stands in the
  guide's step alone; only the struck magnets say why. In this order: **stickers first, a tile of their own apart from the crosses**, a
  whiteboard marker's crosses, titled „Stift“, in the guide „Mit abwaschbarem Stift auf Fotopapier oder Acrylrahmen“ (user request,
  7 December 2026; on a poster ordered on acrylic – so never a tile „Als Acrylglasbild“ beside them, same
  request), an arrow for what is up (a plan whose Jetzt – Dann uses the arrow: on A4 it comes on the sheet, beside a photo poster on an A4 page of its own in three sizes, `PosterArrowPage`), the „Jetzt“ field (only with cards to
  swap), and Velcro dots (only with cards to swap).
  **Stickers and the pen are one choice, either or** (same day: „die Optionen … sind entweder oder“): their tiles are
  radios (`rw-print-tip-radio`, a round mark, picking one unpicks the other, `MARKS`), while the arrow and Velcro stay
  boxes of their own (`rw-print-tip-box`, a square tick); the tiles share the box's whole width (`flex: 1 1 144px`, six in one row on a computer).
  **Magnets stand beside Velcro, small and struck through** (same day: „gefährlich für Kinder“): a narrow tile with a
  red-crossed horseshoe, „Magnete“ struck and „Gefährlich für Kinder“, never a button and never in the guide. The
  stickers' backing sheet and the Velcro dots carry a small drawn shopping cart in a corner (`CartMark`, same day) – a
  sign that they are bought, never a link.
  The tiles carry no shop link, no „🛒 Zweiter Einkauf“, no „Whiteboard-Stifte gibt es zum Beispiel hier“ and no
  „Papierkarten vorher laminieren“ (same request): what to buy is linked in the guide's step and the A4 note. **No
  acrylic frame to buy separately** („zu umständlich“). The marker on the crosses' tile is drawn as a real whiteboard
  marker – white barrel with a blue label, grey cone, nib, a blue cap posted on its end (`MarkerPen`), never a plain
  blue stroke that wasn't seen as a pen. A new idea of that kind joins them with its drawing and its guide step, never
  as a question of the wizard (`rewards.test.ts`).
- **The guide and the ideas say only the essentials** (user request, 7 December 2026: „so kurz wie möglich“): a step
  of the guide is a title and one short line, a tile its title alone – never a paragraph, and nothing
  said twice between them (`rewards.test.ts` counts the words).
- **Every question of the wizards marks its default answer „Empfohlen“** (`OptionCard recommended`, user request, 6
  December 2026: „jede default empfohlene Option … markiert, damit es leichter ist zu entscheiden“), **and it is always
  the first card** (user request, 17 December 2026: „‚empfohlen‘ soll immer die erste Option sein“ – it sat on the
  Belohnungstafel, second, and on a Countdown's week): the Zeitplan, a kind's first view, a view's first look, the arrow,
  the photo poster inside „Drucken“ – the same whatever was picked before. Where a question starts with an answer picked
  for a new chart it is that one (`inFirstSpan`). To recommend another answer, move it to the front, never the mark
  (`rewards.test.ts`). The mark is
  a red prize ribbon with a golden star and notched ends, stuck on askew over the card's top edge, white on the red of the
  book's titles (`.rw-option-badge`; user requests, 7 December 2026: the small green pill was hardly seen, then „noch
  sichtbarer, größer“: set bigger than the card's name, never smaller) – never a plain pill again, and still: no shine, no motion. Every such card has a
  big round radio, filled yellow with an ink dot when picked – and so does every choice of the print step (the photo
  and card sizes, the poster's sizes and „Quer / Hoch“, A4's options: a ring before its words, `:root
  .settings.rw-print-panel .choice button::before`; user request, 7 December 2026: „mit Radio-Button-Stil“) –, and the picked card a thick edge on warm paper (user
  request, 6 December 2026: „was aktiv ausgewählt wurde soll deutlicher sein … ein großer Radio-Button, kindgerecht“). The print itself shows
  only in the last step.
  A new print choice joins a step as such a card, in all seven languages.
- **Cards to swap are a choice of every chart that has cards** (user request, 3 December 2026: „man will einfach die
  Karten flexibel austauschen können“, not only for „Karte wandert“): `printsCards` is „choice“ for every view but the
  Countdown, whose one card has nothing to swap; a Jetzt – Dann with the field must have its cards.
- **While a chart is made nothing is „today“** (user request, 2 December 2026: what is made is mostly printed): no
  „Heute“, no lit day, no pale past days, no faded later days (`fieldOf`'s `editing`) and no moons for the nights until
  a day – only „Am Bildschirm“ shows them, paper never. And making is about the current period: a day, week or month
  looked back at with ‹ › while using the chart stays for the way back, but the editor and the print take today's
  (`shift` in `RewardsGame`, code review, December 2026: the hidden day was printed while the note said „the day on
  screen“).
- **A week names its days short („Mo“) or whole („Montag“)**, chosen right under the week's sheet while it is made,
  each choice written as the sheet will show it (`DayNamesChoice`, `Plan.dayNames`, `Board.dayNames`, `dayNamesIn`;
  user request, 2 December 2026), and **Saturday and Sunday are set apart** on every week, screen and paper: a warm
  wash behind the day (`.rw-weekend`, `--rw-weekend`, grey on a black-and-white print), a field keeping its time of
  day's tint and getting the weekend's colour as its edge.
- A chart is deleted from its tab only, and never the one being edited (user request, 1 December 2026): no „löschen“ in
  the editor or the edit bar, and the tab of the chart open in the editor shows no 🗑️ (`TabDelete`, `rewards.test.ts`).
- **What a chart has not got yet shows as a pale example while it is made, never on paper** (user request, 1 December
  2026): the child's photo, the heading's sign (the reward no longer: „Ohne Belohnung“ is printed, below) – each `.rw-ghost`, with its ⇄ and only the struck printer
  in its corner (`GhostNote`, never words that cover the placeholder; 2 December 2026), only where `editing`. A new thing a chart may lack gets the same, never an empty frame
  or a lone ＋. An example picture is a made-up face, never a real child's photo (`EXAMPLE_PHOTO_QUEUE`).
- **The reward's field is set apart from the cards it is earned by** (user request, 4 December 2026: „damit klar ist,
  dass das die Belohnung ist, und die anderen Felder das, was man dafür tun muss … mehrere Varianten … als Teil der
  Rahmen-Stile“): its look (`REWARD_FRAMES`, `Board.rewardFrame`, `Plan.rewardFrame`) is chosen on the field itself, by
  the brush „Aussehen“ beside ⇄ „Belohnung ändern“ (`RewardActions`; on a plan's field top left with ⇄ top right, both
  only signs where the field is narrow; on a board's low field over its ends, from the foot on the gift), which opens a
  window of the looks (`RewardLookDialog`), each drawn WYSIWYG as the real field on a little piece of this sheet – its
  colours, wrapping paper, reward and words, card-shaped like a plan's or low like a board's (user request, 5 December 2026:
  no longer a row of small pictures in „Stil“, never both): a gift (default) wrapped in the scheme's own reward colour (red on
  „Sonne“) with the scheme's motif on its paper, a lid, a ribbon crossing it and a bow, the reward's picture big on a
  white round in its middle and its words on a white tag below, so the room above and below the picture is the gift's
  and never empty (user request, 4 December 2026: the picture was small in a big empty field), a double gold frame with a star in each corner, a rosette behind the picture with its words on a band, sun
  rays behind it, or plainly like the cards. Its class is `prizeClass` on `.pl-goal` and `.rw-reward` (`.rw-prize-<id>`),
  its drawn parts still svgs in `RewardField.tsx` (`PrizeDeco`, `PrizeBack`) with classes `rw-pz-*` – never
  `rw-prize-…`, which the data classes take (a rosette's svg once got the box's rules). Grey on a grey print
  (`--rw-gold`), nothing moves. A new look joins `REWARD_FRAMES` with seven names and its CSS, and
  shows in the window by itself (`rewards.test.ts`); look at it on a plan and on a board (where the low field's actions
  hang from its foot), in its window and in the print preview. A drawn part keeps every shape with its line inside its
  svg's viewBox (user feedback, 5 December 2026: the rosette's outer petals reached past `0 0 60 78` and were cut off at
  the left, right and top; its viewBox is now `-2 -2 64 82`, checked in `rewards.test.ts`) – never count on the svg's
  overflow. On a plan the field is as big as one card and stands in the middle of the sheet's height beside them
  (`.pl-goal`: `align-self: center`, `aspect-ratio: 4 / 5`; user feedback, 5 December 2026: stretched over every row
  it looked odd) – never grown to the sheet's whole height again. On a day with times of day it stands inside the latest
  row with room for it at its right end, never in a column of its own beside all rows, which made every picture smaller
  (`reward` in `dayLayout`; user request, 17 December 2026).
- **A colour scheme is a set of matched colours, never one colour for everything** (user request, 4 December 2026:
  „die Wahl eines Themes soll nicht konsequent die Farbe vorgeben … Farbschemas, die gut aufeinander abgestimmte Farben
  anbieten … auch Hintergrundfarben“): each of `THEMES` („Farbschema“ in „Stil“) gives the paper, the main colour and the
  ink, the three day parts' tints, the weekend's wash and its edge, and the reward's own colour, ribbon, motif colour and
  ink with a motif for the gift's paper (`pattern`: dots, waves, flowers, hearts, stars). `themeVars` sets them all as
  `--rw-*` on the sheet (screen, A4 and poster alike) and `motifClass` adds `.rw-motif-<pattern>`; a grey print sets
  neither, so `.rw-grey` keeps its greys and the gift is white with outlines. The reward's colour is always another than
  the main one, so the reward stands apart from the cards; the swatch in „Stil“ shows only the scheme's dominant colour
  (`main`), never all its colours side by side (user feedback, 4 December 2026, replacing a round of all of them the same
  day: one representative colour reads at a glance; the print view shows the rest). A new scheme gives every field and, with a new motif, its mask in `rewards.css`
  (`rewards.test.ts`); look at it on a plan and a board, and its tints side by side, before adding it.
- A frame is a class on the sheet (`frameClass`, `.rw-sheet.rw-frame-<id>`), so screen, A4 and poster draw it alike; a
  new frame joins `SHEET_FRAMES` with its picture and seven names (`rewards.test.ts`). „Linie“ is saved as no frame at
  all, what a chart without one has; a new chart starts with `DEFAULT_SHEET_FRAME`, „Aufgeklebt“ (see „Defaults of
  „Stil““ above). A frame is the whole chart's style, not only the sheet's edge (user request, 2 December 2026):
  it draws the cards' borders and the actions' tabs alike (double, dashed, dotted with round tabs, wide, „Aufgeklebt“
  with white cards held by tape, „Ohne“ with shadows), and the two loose ones set the cards a little askew so the chart
  looks made by hand. Its button (`FramePic`) shows only the line, big, as a cross through it – solid, double, dashed,
  dotted, the wide band in the chart's colour, two strips of tape, loose cards for none (user feedback, 5 December 2026:
  little sheets with two cards each could not be told apart). The frames stay plainly different from each other.
- A painted ground („Hintergrund“, user request, 2 December 2026: „mit mehr Liebe“, so a chart is more than its cards)
  is a picture-book border of motifs round the sheet's edges with a calm, almost white middle where the cards lie
  (`SHEET_GROUNDS`, `Board.ground`, `Plan.ground`; „Schlicht“ is saved as none, „Dschungel“ the default). It is the sheet's first
  child (`SheetGround`, `.rw-grounded` holds it behind everything, laid over the theme's paper by multiply), painted twice
  – `grund-<id>` lying, `grund-<id>-hoch` standing, chosen by the sheet's own shape (`@container (orientation:
  portrait)`) – so screen, A4 and poster draw it alike; a grey print greys and lightens it. Its „Stil“ button (64 × 48)
  shows a close cut of the one thing that stands for it, never the whole sheet shrunk (user feedback, 5 December 2026:
  too small to recognise): `grund-<id>-klein`, 192 × 144 cut from the lying picture (the meadow's daisy with the
  ladybug, the sea's starfish in the wave, the balloons, the forest's trees and mushrooms, the raspberries, the moon), so
  the editor never fetches the big pictures; a drawn ground looks through `PIC_WINDOW` (`drawnGround.tsx`) at its part of
  a whole sheet. **The chosen ground is the whole sheet's**: nothing of another lies over it (user feedback, 5 December
  2026: every colour print had the theme's strip of sky over its top, whatever ground was chosen). The sky with the sun
  is a ground of its own, „☀️ Sonnenhimmel“ (`"sunny"`), **painted round the whole sheet like every other ground** (user
  feedback, 6 December 2026: as the strip `streifen-sonne` along the top it covered only a piece of the sheet) – never a
  strip along the top again (both its pictures made 7 December 2026). The themes' strips
  (`streifen-sonne`, `-meer`, `-wiese`, `-beere`, `-nacht`) wait unused. In the
  built site a ground is offered and drawn only once both its pictures are made (`groundsOffered`); the dev server shows
  its emoji in the sheet's corners. A new ground joins `SHEET_GROUNDS` with seven names and its prompts in
  `SHEET_GROUND_QUEUE` (`rewards.test.ts`). **Besides the calm nature grounds come the themes children love** (user
  request, 17 December 2026: „viel mehr Hintergründe … Themes, was Kinder mögen, wie Pferde, Feuerwehr“; `ThemeGround`,
  `THEME_GROUND_MOTIFS`): horses, fire trucks, dinosaurs, building site, trains, space, farm, under the sea, unicorns,
  pirates, jungle, cats & dogs, cars, airplanes, football and penguins, offered after the nature grounds and before the
  drawn ones. Painted in the same watercolour border with the calm middle; vehicles have no faces, animals are real
  animals, and nothing frightens (no flames, skulls, weapons or bared teeth). A new theme is welcome the same way – its
  names in seven languages, its motif in `THEME_GROUND_MOTIFS`, a close cut for its button, its name in the search texts
  of /tagesplan/ and /belohnungstafel/ – and its two pictures are made together with others, two to a sheet.
- The wizard and „Bearbeiten“ are one wizard (`Wizard`, its steps „Bearbeiten“ and „Stil“ in `ChartEditor`), the chart itself changed in place: a new choice joins
  it on the sheet (a tap on what it changes, opening a window of picture cards) or as an option in the chart's box or „Stil“,
  never as a step, a page or a second editor of its own (user decision, November 2026). Only what a board needs typed
  stays under „Weitere Einstellungen“; a plan has none.
- Never put into the band what a tap on the sheet does (user feedback, November 2026): one place for each change, the
  one where its result is seen. The same goes for „Weitere Einstellungen“: nothing there that the sheet, the band or
  the edit bar already does (the name, the colours, the heading and „löschen“ stood there twice and went, user feedback,
  November 2026); a chart with nothing left to type there shows no „Weitere Einstellungen“. And so for every window a
  tap opens: it offers only what is not on the sheet already (the reward's window lost its goal on a collecting board,
  whose circles have their own − ＋, and its 🗑️; user feedback, November 2026). A count that the sheet shows (star fields) is never written beside its − ＋ as well.
- **The editor works on phones and tablets as on a computer** (user feedback, 5 December 2026: „nicht mobile friendly“).
  „Stil“ is a step of its own on every screen, its rows
  wrapping where narrow (beside the chart's box it left an empty space under the chart's options, and folded under it
  it was one more bar; user request, 6 December 2026). The sheet has its
  paper's shape on every screen – never squeezed into the screen's height, which set the cards in one flat row with small
  pictures – and while it is edited never less than a least size (`--rw-sheet-least`, the same area for every shape), so
  a card's rounds leave its picture free: **on a phone held upright it is wider than the page and pushed sideways in its
  folder** (user request, 17 December 2026: at the page's width seven cards were 27 px wide under rounds of 30), a card
  dragged to the screen's edge pushing it on (`cardDrag.tsx`), while the print view is seen whole; on every other screen
  it keeps inside the page. The steps' row stands below the worlds' switch there, with the page's whole width. The sheet's edit actions never lie over each
  other or over a card, at any size (check 844×390, 375×812, 1024×768 and a computer, every kind, with and without
  stars): where a card is too narrow for both rounds side by side ⇄ stays on top in the middle and 🗑️ moves to the
  foot's middle, stepping in past a week column's ＋ (`planner.css`, `@container (max-width: 68px)`, wide enough for two 30 px rounds); a counting week's
  cell narrower than its − ＋ side by side stacks them (`max-width: 46px`); a sheet whose least height is more than its paper's
  shape grows its box (`min-height: auto`), never lying over „Weitere Einstellungen“ below it.
- **A window of pictures to pick is one list** (`PickGrid`, user request, 27 November 2026): every picture in its
  order – the own photo's tiles or „Ohne Belohnung“ first, then the rituals, then the day's pictures – with no headings
  splitting it („Eigenes Foto“, „Rituale …“, „Bilder für den Tag“, „Tauschen gegen“ went) and no note in it (the note on
  the own potty's photo went); a search over their names on top (case and accents ignored, focused at once only with a
  mouse, never popping a phone's keyboard over the pictures), and the window as wide as the screen with big pictures
  (`EditDialog wide`). A new window of pictures uses the same (`rewards.test.ts`). On a phone such a window keeps its
  room for the pictures: no heading with the picture chosen before, the search and ✕ share the top line
  (`.rw-pick-dialog`, user request, 1 December 2026).
- Every action on the sheet and in the edit bar says what it does under the mouse (`title`): ⚙️, 🗑️, ＋, − ＋ at the
  stars, the reward's tag, the kinds, the Zeitraum, the frames, the tabs' 🗑️, the window's ✕ (user request, 27 November 2026).
- While a chart is made its circles hold no real stars (`ticks`/`stars` `undefined` in `ChartEditor`): a star is
  stuck on or coloured in, never printed (user request, 27 November 2026); the stars are seen on the chart itself. A
  board's edit view shows only its pale example stars, its print view none (user request, 5 December 2026).
- **Every action on the sheet says what it does** (user request, 27 November 2026): a drawn sign (`SheetAction`: 🗑️,
  ⇄, ⚙️, the brush; an add „＋ Schritt hinzufügen“, „＋ Foto“, „＋ Zeichen“), never an emoji in a ring, which cut
  through the bin; under the mouse each says its question („„Anziehen“ löschen?“) and a 🗑️ marks in red what it would
  take. **Swap and delete are small rounds without words** (`SheetAction bare`; user feedback, 6 December 2026: „tauschen“
  and „löschen“ explain themselves, as on a part of the day's sign, and their words took room): on every card, a part's
  sign, a week's row head, the reward (⇄ and the brush), the example portrait and a Countdown's night; their question
  stays in the tooltip and is read out. Only an action whose sign alone would not say it keeps a few words on its pill
  (⚙️ „Ändern“, an add). Each sits on what it acts on: a card's 🗑️ on its top left corner, its ⇄ on the top right –
  never in the picture's middle, which it hid. A new thing that can be removed or changed on the sheet
  gets the same with a `data-edit` of its own in `ChartEditor`, not a button somewhere else. Where words don't fit
  they are left out whole (the ＋ stays, the words in the tooltip), never cut to „Schri…“, and two tabs side by side
  always keep room between them (a week's narrow cards keep only their signs, user feedback, 2 December 2026).
- **Every ＋ and − to tap while a chart is made is the drawn `PlusSign`** (user feedback, 27 November 2026: a typed ＋
  sat off the middle of its button): strokes in the middle of their box, in the sheet's corner place, the child's
  portrait's badge, the insert tabs, the stars' and ways' − ＋ alike.
- `.rw-field` (`rewards.css`) loads after `planner.css` on the dev server: a plan rule that hides or shows a star field
  needs more weight than it (`.pl-rings-grid > .pl-star`), and a size in `padding: %` resolves against the card, not the
  action – size with `var(--rw-act)`.
- The options draw the eye, as they lead to the other charts grown-ups come for (user feedback, November 2026, replacing
  „quiet options“): the Zeitraum as big picture buttons (`SpanPic`, the shape of each chart) beside its visible name,
  the chosen one yellow, the first step in the chart's box, the other options after it there; what a choice means goes into its button in a few words with a visual sign,
  never a paragraph of notes under it.
- What sets the charts apart is said where grown-ups decide, not only found deep in an option (user feedback, November
  2026): the black-and-white print, whose every picture has its `-linie` twin drawn to colour in, is named in the
  print step's A4 choice („auch schwarz-weiß zum Ausmalen“, `PrintSteps.tsx`), in both search texts (`seo.de.ts`, `seo.en.ts`) and in the
  print panel as a choice named for what it gives, „🖍️ Schwarz-weiß zum Ausmalen“ beside „🎨 In Farbe“ (`InkChoice`),
  never as a switch „In Farbe“ that only says what is lost when off.
- The first screen says, without scrolling, that the chart is changed right on the sheet (its actions' words and the
  pale examples, never a note above it); the Zeitraum's picture buttons show the kinds without a note; the way on is
  „Weiter“ beside „Zurück“ (and on the picked card, above), and
  what it leads to (print or on screen) is its next question, never a note.
  On a phone nothing stands above it but the page's corner and notes: the hidden title keeps no room
  (`.rw-making .rw-first > .menu-head`), and the first row starts beside the corner.
- **In daily use the chart is the page** (user request, 5 December 2026: „wenn man eine Tafel angelegt hat, sollte per
  Default alle Optionen … mehr versteckt werden … der Fokus liegt auf die Bedienung des Plans für das Kind“): „Am
  Bildschirm“ shows only the chart and the four worlds' switch; its tabs, „＋ Neu“, Rückblick and Urkunde and ‹ Heute ›
  are the world „Alle Pläne“ (above; user request, 7 December 2026, replacing the fold „Tafeln & Optionen ▾“ of 5–7
  December and the wizard's „Abbrechen“), closed on every visit; going to „Am Bildschirm“ brings the chart back to
  today and closes a panel. The wizard („＋ Neu“, „Bearbeiten“) and the print's steps never show that row (user request,
  6 December 2026: „wenn ich einen neuen anlege … minimiert hinter einem Button“). A new option of the page goes into
  „Alle Pläne“, never beside the chart in use, and never a fold or a way out of the wizard beside the switch again.
- A kind's drawing in the wizard (`KindPic`) keeps every stroke inside its viewBox: the Countdown's moons stood
  so far left that their arcs were cut (user feedback, 5 December 2026).
- What a sheet shows for one card stays as nice in every view as the Belohnungstafel was before the charts were made
  one: star fields are the board's big rings with its star sticker (`CardRings`, `rw-field`) – **an empty ring is
  plainly seen, on screen and on paper** (user feedback, 22 December 2026: „ein wichtiges Element“, a thin ring in the
  sheet's light main colour on white was hardly seen): its dashed line thick and a darker shade of the main colour, half
  way to the scheme's ink, its inside softly tinted (`.rw-ring` in `rewards.css`) – never back to the pale main colour
  on white; only the faint „Belohnungsfeld hinzufügen“ ring (`.pl-star-add-ring`) stays pale, as it is no field yet –, a counting card is wide with
  its circles right of the picture (`RIGHT_CARD`) or taller than wide with them below it (`STAR_CARD`), and a counting week is the old grid – a row per card, a column per day (`WeekStars`,
  `weekRows`), also when single days differ (a day without a row's card leaves its place empty). Look at every
  Zeitraum with and without a Zähler after changing a sheet.
- **The circles are changed where they are, never inside a card or in a window** (user feedback, November 2026): in a
  counting week each day's cell has its own small − ＋ in its bottom right corner, where its circles leave it empty, the
  circles keeping their size from paper (`withCellStars`; − on the last takes the
  card off that day, a big pale ＋ ring brings it back), and the row's ＋ − for every day stand in a column of their own
  right of the grid, headed „Kreise“, with ▲▼, a ＋ for a row above or below, and the row's time of day where the week has parts (`RowTools`). A tap on a circle while
  the chart is made opens nothing; the card's picture swaps it, its 🗑️ takes the row.
- **The layout is chosen, never changed by what is tapped** (user feedback, November 2026: picking a card turned the
  week into a picture per day): „Darstellung“ chooses it – a week „Eine Karte je Zeile“ (default) or „Bild
  über jedem Kreis“ (`Plan.weekLook`), a day's circles right of the picture (default) or under it (`Plan.fieldsAt`), a month Kalender, Tabelle or Wochen (`Board.look`) –, in the wizard's
  step „Stil“ as its first row, for a new chart and one in use alike (`viewLooks`, `withLook`; user request, 7 December
  2026, moved there from „Ansicht“). A new look joins `viewLooks`, with its small picture (`LookPic`), its default first.
- **A month shows its tasks in its fields, not above them** (user feedback, November 2026: tasks over the days and only
  circles per day was unusual): each field carries its task's picture, plainly visible (`.rw-mark.pale` stays bright in
  a month), in the day's order and tints. The tasks are named once – on the sheet's own fields or row heads.
- **A month is four weeks without dates by default** (user feedback, November 2026): „1. Woche“ … „4. Woche“ from this
  week's Monday (`withStart`), on and on in blocks of 28 days; „Monat als: Kalendermonat“ in the band makes it a dated
  month (`span: "month"`). The week's sheet shows no dates either, only the weekdays.
- No count of stars under the reward (user feedback, November 2026): on paper it is in the way, the fields show them.
- A new class name is checked against the folder first (`grep`): the editor's undo buttons (removed since) were first
  called `rw-undo`, the class of „Stern zurück“, and stood fixed in the screen's corner.
- **The Zähler** (`PlanStep.stars`, user decision, November 2026): above 0 the plan's cards count stars – a star field
  per star under each card, the child taps the card for the next star, and there may be a reward; only at 0 the paper
  arrow (or the „Jetzt“ field) shows the card to do. A card may have more stars than the others, every day or on one
  weekday only (`withStepStars`, two stars on Monday for brushing), set right on the card with the − ＋ at its stars; in a
  week's grid the row's − ＋, ⚙️, 🗑️ and its picture change the card of every day alike (`withEveryDay`, `data-every`). A plan with a Zähler is a Belohnungstafel: „✓ Tafel
  anlegen“, and the Belohnungstafel's book opens it.
- **One reward** for the whole chart (each way on a collecting board), a new chart starting with the ice cream
  (`DEFAULT_REWARD`, user request, 2 December 2026). **„Ohne Belohnung“ is printed like any reward** (user request, 4
  December 2026: „soll sie auch ausgedruckt werden mit dem Bild, das wir vorgesehen haben – das Kind springt in die
  Luft“): the reward's field shows Tapsi jumping in confetti (`PartyPic`, `fest`, its line-art twin `fest-linie` on a
  grey print, made 7 December 2026), on screen, A4 and poster alike, and a collecting way ends in it too – never
  a sheet without its goal, never a pale example reward. „Ohne Belohnung“ is a choice like any reward, after „Foto
  wählen“ and the own photos in the reward's window, and one is always chosen: no 🗑️ on a reward (`RewardActions`).
  The reward's words are typed right on its field while the chart is made (`RewardWords`, the catalogue's name as the
  placeholder, `reward.label`); a collecting way's under „Weitere Einstellungen“. It takes away only the reward (`Plan.reward` null) – the stars stay.
  Null (chosen) and missing (never had one) stay apart through every switch of kind or Zeitraum: only a chart that
  never had one gets the ice cream when it becomes a Belohnungstafel (`draftOfKind`; code review, December 2026).
- **Sammeln is one way per task** (user feedback, November 2026): each task starts its own row of circles to its own
  reward (`BoardTask.goal`, `BoardTask.reward`, `collectWays`), up to `MAX_WAYS` on a page, so several fit one sheet
  instead of one huge one. A way starts with its task as a big picture – no small chip with picture and words above it
  – a tap there only swaps it, and its 🗑️ (only with two ways or more) takes the way. Its circles are changed by the − ＋
  between its last circle and its end (`.rw-way-count`, 1 to `MAX_COLLECT`), the end swaps its reward, and „＋ Noch ein
  Weg – für eine andere Aufgabe“ at the right end of the sheet's head adds one (`WayAdd`; under the ways it took the
  sheet's room, 6 December 2026). Under the mouse the way marks all three (a dashed square round
  picture and reward, „Kreise“ at the − ＋), and the picture or reward under it gets a light veil with ⇄ „Tauschen“
  (`SwapVeil`, picked from four variants, user decision, November 2026) – a tap there only swaps, deleting is its 🗑️,
  whose square turns red. A new thing on the sheet that a tap swaps shows the same veil. A way's circles take the columns that
  give the biggest cells (`snakeLayout`), so a low way stays one row.
- A sheet in the editor stands in a row (`rw-main` round `rw-screen`), like the chart on the page: in a column under a
  box with only a min-height it got no height and shrank to a strip.
- A button that can do nothing is left out, never shown greyed.
- Group what belongs together, and what nobody wants without the other goes on one page: Mein Morgen and Mein Abend
  are one „Mein Tag“ (a plan's `parts`, a board's tasks with their times of day), printed on one page (user feedback,
  October 2026). A view's name says what it shows, never „Tagesansicht“, which reads as „one day only“. What differs
  only in shape is one view with its shape chosen among the options, never views or Vorlagen of their own: the old
  Ablaufplan, Jetzt – Dann and „Mein Kita-Tag“ were one plan told apart only by parts and number of cards, and are now
  the one „Jetzt – Dann“ (user feedback, November 2026).
- Never show a board or plan the grown-up didn't make: no default chart (a Zähne-Woche nobody chose was removed),
  a first visit always starts with the wizard (`rewards.test.ts`, `plan.test.ts` check the empty defaults).
- Boards and plans are one page: never a second page, menu card or wizard for one of them; a new kind of chart joins
  `CHART_TYPES` and the wizard's first step, its views placed in the time spans (`SPANS`).
- A board is never made on an empty sheet: the editor's edit view shows example stars as if in use, but never a full
  board (`rewards.test.ts` checks), pale, never saved, never on the screen in use, in the print view or on paper, and
  with no note explaining them (user request, 5 December 2026).
- What is done more than once a day gets a field each time, marked with its time of day (Zähne putzen: morning and
  evening); a linked game fills the field of the time it was played, never every field of the day.
- Class names built from data get a prefix of their own (`rw-kind-${kind}`), never plain `rw-${id}`: `rw-day` and
  `rw-month` once styled a whole sheet with the rules of a weekday label and the calendar.
- A new catalogue entry needs its picture prompt and line-art twin in `bilder/prompts.ts`, and the pictures made
  (`rewards.test.ts` checks both).
- A picture stands for the catalogue's emoji only: a task, card or reward whose emoji a grown-up changed, and an own
  one, shows that emoji (`itemPicture`); never put a picture over what a grown-up chose.
- A rule that changes `.rw-page` (its `display`, padding) for one kind of page goes after `.rw-page` in `rewards.css`,
  never into `planner.css`: the two stylesheets load in another order on the dev server than in the build, so a page's
  grid in `planner.css` lost to `.rw-page`'s flex and the cut-out cards stood as tall strips in the preview.
- A picture loads when it is seen (user request, November 2026): the chips under the
  folded „Weitere Einstellungen“ stand inside `LazyPictures` (`loading="lazy"`; the folded chips alone were 45 files,
  2 MB, on every first visit). A new place showing many pictures out of sight (a list below the screen, something
  folded) does the same; a chart itself and every print never, so a print misses no picture (`loading.test.tsx`).
- On paper a picture never takes more room than the emoji it replaces where words stand beside it (a week row): the
  bigger pictures cut „Zähne putzen“ to „Zähne putze“ in the A4 preview. Look at the print preview after changing sizes.

# Tagesplan

Route `/tagesplan/` (the page above, opened on a plan) · ideas H-03, H-41–H-43 (H-41, H-42 done), T-20 · research
„tagesplan“ in `src/content/research/`.

A picture schedule („Strukturtafel“), called „Zeitplan“ beside the Belohnungstafel (`CHART_TYPES`), in four views (`PLAN_VIEWS`) –
three ways of showing the same cards, and the Countdown: **Jetzt – Dann** (view id `"day"`: the day's cards in reading
order, left to right and row by row, a row per part of the day where it has two; all of them stay fixed on one sheet
and a paper arrow cut out of card (`PaperArrow`) points up at the card to do from below it and moves on;
or, as a variant, `nowField`, the card to do stands big on a panel of its own under „Jetzt“, the others smaller under
„Dann“, and done cards go into the Fertig-Kiste), **Erst – Dann** (pairs of two, each a small board of its own, up to four on a
page to cut apart) and the **Woche** (a column per day); the **Countdown** (H-41, H-05, „Wie oft noch schlafen?“, „Wie lange
warten?“ in the wizard's kinds) is a chart of its own: one card, the picture of a big day (Geburtstag, Urlaub, Oma
und Opa), and a field for every night of the waiting – or every hour, or the nights as a month's calendar, its Zeitraum
(below) – – the fox or bear child asleep in its bed (`NIGHT_LOOKS`, picked
on the sheet, else following „Junge / Mädchen“) with a star field under it like the Belohnungstafel's, which the child
fills in the morning. Like the Belohnungstafel a tool, not a game: no `GameShell`, `PlaytimeLock` lets it through, and it
shares the board's page and parts (sheet look, themes, `A4`/`Preview`, the star log).

## Files

- `plan.ts` – a plan (`Plan`: its `view`, `days` as seven lists Monday first, or `same: true` and only `days[0]`,
  `nowField` for the „Jetzt“ field; a step's `part` is its part of the day, morning or evening; `fromOlder` reads a
  plan saved as the old view „now-next“ as a Jetzt – Dann with the field, `numbers` for numbered cards), pure functions:
  `planFromTemplate`, `templateLists`,
  `stepsOn`, `stepDone` (a tick in the log, or the linked game – brushing only for the step's `slot`), `currentStep`,
  `nowSteps` (the cards to do now: one, or on an Erst–Dann the first open one of every pair), `partsOf`, `pairsOf`,
  `splitDone` (the row and the Fertig-Kiste), `restartDay` (a day, or only some of its steps),
  `nightsUntil`, the Countdown's `bigDayOf`, `bigDayStep`, `moonsLeft`, `nightsOf` (its nights and their state),
  `bigDayCome`, `withBigDay`, `withNightsLeft` (＋ and 🗑️ on the sheet; `Plan.bigDay`, `Plan.since`, `Plan.night`,
  `COUNTDOWN_NIGHTS`, `MAX_NIGHTS`; its Zeitraum `Plan.wait`, `WaitSpan`, `waitOf`, `waitMost`, `withWait`, the hours
  `Plan.fromHour`/`toHour`, `hoursOf`, `withBigHour`, `COUNTDOWN_HOURS`, `MAX_HOURS`, `WEEK_NIGHTS`, `MAX_MONTH_NIGHTS`, `monthLater`, the start `withWaitStart`/`startKey`, `noDayNames`, and
  `momentOn`, the real time when the day shown is today), `withSteps`, `withSame`, `distinctSteps` (the cards
  to print, a card twice where one day has it twice).
- `catalog.ts` – `ACTIVITIES` (the day's parts, beside the board's `TASKS`), `PLAN_VIEWS`, `NOW_WAYS` (the notes under the A4 sheet:
  what the marker or the „Jetzt“ field means to make) and `PLAN_TEMPLATES`: Mein Tag (Jetzt – Dann:
  morning, midday and evening as `parts` on one page), Erst – Dann (four pairs), Wochenplan (own weekdays, with the Kita), Wie oft noch schlafen? (a
  Countdown to a birthday five nights away).
- `PlanSheet.tsx` – the sheet for screen and print, one component per view: `DaySteps` (the rows – `planLayout` picks
  rows and columns for one part, as many in a row as fit unless another row makes the cards clearly bigger, several
  parts get a line each on their tint, with their chosen sign before it – with the paper arrow under the card to do; with the field
  the „Jetzt“ panel under a 👇, the other rows and on screen the Fertig-Kiste below, `DoneBox`, and on paper `FieldFrames`),
  `FirstThen` (`pairLayout`), `WeekColumns` (moons for the nights until a day), `Countdown` (a field of `NightCard`s,
  each the night's picture `NightPic` over one `StarFields` ring, ➜ the big day's card; once the big day has come only the card, big and golden). No date on the sheet: only a printed
  plan whose weekdays differ names its weekday.
- `dayLayout.ts` – how a day's times of day share the sheet: the one size of all its cards, each band's rows and height,
  the signs' column, and where the photo and the reward stand (drawn by `DayBands` in `PlanSheet.tsx`, `.pl-banded` in
  `planner.css`, whose lengths are in `--pl-u`, a hundredth of the sheet's shorter side).
- `cardDrag.tsx` – moving a plan's cards and a week's rows by dragging them while the plan is made (`cardDrag.test.ts`).
- `PlanScreen.tsx` – the sheet on screen and the tick flow (below);
  `PlanPrint.tsx` – the plan's print wizard (steps 2 to 4): the poster, the cards as photo prints (`PhotoPrint`) or
  A4 with the cards to cut out (`CutCardPages`) – whether cards come is `printsCards`: a Countdown never, a Jetzt – Dann
  with the field always, every other plan as chosen; `PrintSteps.tsx` – the wizard's parts shared by board and plan
  (`makeSteps`, `StepRow`, `OutputStep`, `WayStep`, `MediumStep`, `PrintTips`, the option cards and their drawings);
  `DoorScale.tsx` – a print beside a door at true size;
  `planSettings.ts` – plans, current one, print options
  (`tinytaps.planner.v1`); the page is `RewardsGame.tsx`; `pageParts.tsx` – `useComputer`, `PanelButton`, the four worlds (`WorldSwitch`, `PAGE_WORLDS`), `Pick` (a picture card to choose in the editor's windows);
  `planner.css` – classes `pl-`.
- `rituals.ts` – the rituals (H-58, research „rituale“): catalogue cards like the activities (`STEP_BY_ID` finds them,
  `ritualOf(step)` tells one), each with when it belongs, its words for the grown-up in parts (what they ask, say, or
  the child says after them) and how it goes best; `RitualCard.tsx` – those words as a card: `RitualDialog` on screen,
  `RitualPages` on paper (two by two standing, four in a row lying). The editor offers them first in its one list of
  pictures, with no heading of their own; the template „Mein Tag mit Ritualen“ puts all four on the day.
- Ticks live in the board's star log (`REWARDS_STARS_KEY`) under the plan's id, keyed `YYYY-MM-DD|stepId` (`cellKey`).

## The tick flow

The child taps the card to do. In Jetzt – Dann with the marker the card stays in its place with a tick and the paper
arrow slides on to the next card, as at home the paper arrow moves along the sheet; with the „Jetzt“ field the card
flies with a sound into the Fertig-Kiste at the bottom edge (H-42), as on a Velcro board at home, and the row gets
shorter until only the last card (the bed) is left. The last one starts a
small party. The flight (`PlanScreen`, Web Animations from the card's or the marker's old place, `flyFrom`) only
follows a tap, and is left out with reduced motion. On a
Countdown (H-05) the field of each night slept glows in the morning, a 👇 over the first: the child's tap puts the star
into its ring, with the rooster's crow (`playCrow` from `realSounds`). A tap on any glowing night fills the oldest one waiting (a morning was missed). The tick is the
morning's key with the task id `nacht`, so another picture keeps the stars. A tap on a night still to come or on the
big card counts the nights, each lighting up with a rising note, then the card wiggles; while a night glows on the big
day itself, that night wiggles instead. The last morning's star lands first, then the picture comes big with the party.
„↶ Zurück“ takes a star back like any tick. In the
week the cards are small and stay in their column with a ✓. A done card (in the box) twinkles, the box itself names
what is in it, a later one wiggles (in the week: „Noch N-mal schlafen“). With a Zähler (above) any open card of today takes a tap: one star per tap pops into its fields until it has
them all, and the reward's party comes when its goal is reached. A key wiggles the „Jetzt“ card but
never ticks it. „↶ Zurück“ shows for a moment after a tick; when the day is done „↺ Von vorn“ starts it again and
every card flies back out of the box (the marker back to the first). On an Erst – Dann each pair stands on its own: the first open card of every
pair is „now“, done cards keep their place with a tick, and „↺ Von vorn“ (shown once a pair is done) clears only the
finished pairs, so the pair can be used again. A new plan starts with nothing ticked: no example ticks and no
note about them (user request, 5 December 2026 – the print view shows what paper looks like; a board's example stars
stay). A card done is plain for a child who can't read: its picture pales, the card keeps its frame, and a big green
tick lands on the picture's middle (`.pl-tick`), never a small badge in a corner (same request).

A card whose step is a game of the site (the teeth card, the ritual „Wie geht's dir?“; `gameOf`, `GAME_ROUTES` in
`plan.ts`) is ticked by a tap at once like every other card, and opens its game only by a small round ▶ on its top
right corner (`OpenGame` in `PlanSheet.tsx`, `data-open-game`, `openGame` in `PlanScreen`; user request, 8 December
2026: „wenn man aber direkt auf die aktion klickt wird die aktion auf erledigt sofort gesetzt wie bei anderen aktionen
auch“ – until then the tap on the card itself opened the game). The ▶ stands only on the card to do now, on the chart in
use – never on paper, never while the chart is made – and never moves or glows. From the ▶ the plan
navigates there with `{ returnTo }` in the router state (`src/lib/routine.ts`), `GameShell` plays at once without the
start screen, and leaving (✕, Esc) goes back to the plan. The plan first notes the card (`waitForStep`, per
visit), the brushing's end calls `finishRoutineStep`, and back on the plan `takeFinishedStep` ticks exactly that card –
also a morning routine's teeth brushed after 14:00, which Zähne putzen files as evening. Left early with ✕, the card
stays „Jetzt“. Such a step is part of the day, not play: no game counted, no play time, and `PlaytimeLock` lets it through. Under
Bearbeiten a grown-up sets the card to „Nur abhaken“ (`PlanStep.noGame`) when the family brushes without the app.
The ritual „Wie geht's dir?“ opens its game the same way, by its ▶ (`Ritual.game`, C-33).

A ritual's card without a game (Mutmach-Sätze, Erzählen, Gute-Nacht-Sätze), tapped when it is the one to do, opens its words over the
plan (`RitualDialog`) for the grown-up to read from; „✓ Gemacht“ ticks it like a tap on any other card, ✕, Esc or a tap
beside it close it without a tick. The plan prints every ritual it has as a card after its pages (`ritualsOf`).
The card „Gute-Nacht-Sätze“ shows tonight's encouraging sentence under its words (P-03, `GoodNightSentence.tsx`): one of
the poster's ten from „Mutmach-Sätze“ (`src/games/encourage/content.ts`), a different one each evening in a fixed order
(the day's number round the ten), never counted or starred, with its picture once made, said quietly by Tapsi's voice
once recorded (`encourageVoice`). Under it ♪ (`SongButton` of „Mutmach-Sätze“) sings the encouraging lullaby
„Wiegen, wiegen, sacht“ (P-09, `useLullaby` in `src/games/encourage/lullaby.ts`) once a grown-up taps it, and stops it
at a second tap or when the card closes; it shows only once the lullaby's file is there in the app language or English.
Only on the screen: the printed card keeps its own words.

## Rules

- A key never ticks a card – only a tap on the card to do does, so a child hammering keys doesn't finish the day.
- A tap on a card always ticks it, also on a card with a game of the site: its game opens only from the card's ▶
  (`OpenGame`), never from a tap on the card (user request, 8 December 2026; `plan.test.ts`). The ▶ shows only when the
  card is „Jetzt“ (never a done or later card) and only on the chart in use, and the game always comes back to the plan. A finished game ticks the card it was opened for, whatever
  its own log says (by the clock a late morning brushing is an evening one), so the child never comes back to a card
  that still glows after brushing.
- Few steps: three to six for two- and three-year-olds, `MAX_STEPS` at most, or `MAX_PART_STEPS` (seven, the
  user's own morning) in each part of a day in parts (`stepLimit`); a template and every shape the wizard offers stay within it (`plan.test.ts`).
- A Countdown is a chart of its own, never a view the Zeitraum switches into or out of on the page (its one card is
  a day, not a routine), and has its own name and address („Wie lange warten?“, `/wie-lange-warten/`), reached in the wizard by its card among the kinds. Everything
  of it is changed on the sheet (user feedback, November 2026): ＋ after the nights adds one, 🗑️ on a night still to
  come takes one (`withNightsLeft`), ⚙️ on a night picks the picture of every night (`NightDialog`, `NIGHT_LOOKS`), and a
  tap on the big day's card opens its date and picture (`BigDayDialog`) – never in the band, with one exception: the
  day the waiting begins, „Beginnt“ in the chart's box (`WaitStart`, user request, 6 December 2026), since no night on
  the sheet stands for a day not yet on it. It has no Zähler, no
  examples and no cards to cut out, and it never counts more than its Zeitraum allows (`waitMost`). Each night
  is a card of its own, plainly a field, with the Belohnungstafel's star ring under it; on paper only the nights from
  the day of printing, the rings empty for a sticker or a crayon (`plan.test.ts`).
- **A Countdown waits in Stunden, a Woche or a Monat** (`Plan.wait`, its Zeitraum, user request, 4 December 2026:
  „während eines Tages … stundenbasiert“, „in 6 Tagen gehen wir in den Zoo“, „Weihnachten am 24.“): **Stunden** – a
  field per hour from `fromHour` to the big hour `toHour` (`COUNTDOWN_HOURS` by default, at most `MAX_HOURS`), each a
  drawn clock with its hour's hand in red and no digits (`HourPic`), ticked `stunde<hour>` on today's key, an hour
  reached glows and its tap plays a ding (`playDing`), the page redraws at each full hour (`timers.later`), and
  `BigDayDialog` picks the hour instead of a date, the heading saying „Wie viele Stunden noch?“ (`HOURS_TITLE`);
  **Woche** – a bed for every night, as many as it takes up to `MAX_NIGHTS` (31; user request, 6 December 2026: „beliebig
  viele hinzufügen, also auch z.b. 2 wochen lang von mittwoch aus“), beginning on the day chosen under „Beginnt“ –
  today or one of the next six weekdays (`withWaitStart`, `startKey`; nights not yet begun stand as „later“) –, more
  than seven set out in rows of seven (`WEEK_NIGHTS`), each bed with its night's weekday over it, on by default and
  switched off by „Ohne“ under the sheet beside „Mo“ / „Montag“ (`Plan.noDayNames`, `DayNamesChoice none`, the weekend
  in its colour); **Monat** – made for several months (same request): one month by default (`monthLater`, from today),
  from a day chosen with a date under „Beginnt“, up to `MAX_MONTH_NIGHTS` (half a year), every day a cell in rows of
  weeks, Monday first, its day numbers and the month's name for the grown-up, days outside the waiting empty, the big
  day a golden cell with its picture (`MonthNights`): up to six weeks one calendar (a 1st names its month), longer one
  calendar per month side by side (a week belongs to the month of its Thursday), all of one height. Switching keeps it a
  Countdown and fits the big day into the new span (`withWait`): a week longer than seven nights stays as it is in the
  month, a month shorter than `MAX_NIGHTS` stays as it is in the week.
- **Every change of a Countdown's days stores its Zeitraum** (`withBigDay`, `withWaitStart`, `withWait` set
  `Plan.wait`): an older plan without one has its span guessed from its length (`waitOf`, more than `WEEK_NIGHTS` is a
  month), so a week grown past seven nights turned into a month by itself (6 December 2026; `plan.test.ts`).
- A Countdown's night gets its star only by the child's tap on its morning (H-05), never by itself: the waiting is
  the child's to count. Each night of the waiting stays on the sheet (from `Plan.since`), so the stars grow as the nights
  to come get fewer; a new big day after the old one is over starts a new waiting, a big day moved keeps the suns (`withBigDay`).
- No clock times and no dates on a plan's sheet: order, „Jetzt – Dann“ and moons for the days to come; toddlers read
  no clock (the date in the corner was removed, user feedback, October 2026). The exceptions: a Countdown's
  Zeitraum – its hours are clock faces without digits, and its month a calendar whose numbers and name are for the
  grown-up, the child still counting the fields – and the time of day's sign „Uhr“, which a grown-up picks (user
  request, 7 December 2026): a dial whose coloured wedge a child sees as „when the little hand is there“, its numbers
  for the grown-up, never a digital time.
- No words for the child on a plan's sheet (user feedback, November 2026): a card is its picture only (its word is the
  tooltip and what is read out), a part of the day is its ☀️ or 🌙, „Jetzt“ is a 👇, an Erst – Dann pair is card ➜ card.
  Only what grown-ups need stays written: the heading and the week's day names. The cards are square, with little room
  between them, so as many as possible fit a row.
- In Jetzt – Dann every card stays fixed on one sheet in reading order and only a marker moves to show the card to do
  – on screen a paper arrow cut by hand, red card with a strip of tape, as one a family would make (user feedback,
  November 2026), and on paper a narrow strip under every card where the real one goes (its head lies over the card's foot; never more
  room than that under all the cards for an arrow pointing at one, 17 December 2026) – that is the default, since nothing is cut out and one sheet is the whole plan (user feedback, November 2026). The
  card that moves into a „Jetzt“ field is a variant (`nowField`), and its cost is said plainly wherever it is chosen
  (the print step's tile) and printed: its cards are printed separately, cut out and fixed with Velcro (`NOW_WAYS`'
  notes, `printsCards`). With the field, „Jetzt“ stands apart: its card big on a lit panel under a 👇 on a
  banner edged in the ink's colour, parted from the smaller cards to come by a line, so it is plain which card matters now (user feedback,
  October 2026). Erst – Dann is a view of a plan, like the week; it holds up to four pairs, a page of them
  (`plan.test.ts`).
- Printed cards are big (at least `MIN_CARD_MM`, 4.5 cm, room for a 20 mm Velcro dot) and the texts suggest Velcro
  (Klett), never small magnets: they are a choking hazard under three (research „belohnungstafel“, „tagesplan“).
  The one exception: where smaller cards, down to `LEAST_CARD_MM` (3.8 cm, still room for the dot), fit on one photo
  fewer, they are made smaller – a photo never carries a lone card or two that a smaller grid would have taken onto the
  ones before (user decision, 7 December 2026: seven cards made a second photo with only „Schlafen“ on it; the photo
  print's `least`, `photo.test.ts`). Where the photos stay as many, the cards stay big.
- Cards to cut out touch each other, on a photo and on A4 alike (`CutCardPages`: no gap in the grid, each card's frame
  drawn inside it, one dashed line shared between neighbours and the scissors only on the first): one cut parts two cards
  and leaves no white edge (user request, 7 December 2026). Never a gap or a white margin between cards again.
- Every print instruction that names something to buy links a search at the Amazon store of the visitor's country
  (`shopLinks.tsx`, `amazonStore` from the browser's languages, else the app language's; user request, 5 December
  2026), in every app language, the link's words never naming the shop: „Aufkleber“ → `StickerLink`, „Klettpunkte“ →
  `VelcroLink`, whiteboard markers → `MarkerLink` – in the board's A4 note, the guide's steps (`PrintGuide`) and
  the plan's note alike, never on the print step's tiles (user request, 7 December 2026;
  `rewards.test.ts` checks). On amazon.de the user's own
  picks stay (`STICKER_EXAMPLE`, `VELCRO_EXAMPLE`); where the country has no store (Russia, China) nothing is linked.
  Links are cut to the product or search, without tracking parameters.
- Pictures for the boards are made for print first: cards go on a photo format every shop sells (`PHOTO_FORMATS`,
  never a size of our own), in its exact shape at 300 dpi, nothing that matters within `PHOTO_SAFE_MM` of a card's edge
  (`photo.test.ts` checks). A generated picture that replaces an emoji must still be sharp there: at least 600 px
  square (5 cm at 300 dpi).
- A new activity needs its `schritt-<id>` prompt and line-art twin in `bilder/prompts.ts` (`plan.test.ts` checks).
- A new task or activity of the catalogue comes with its picture: its action goes into `TASK_ACTIONS` or
  `ACTIVITY_ACTIONS` (who else stands in it into `CAST`, each once), and `CARD_PICTURE_QUEUE` puts it and its line-art
  twin into the picture queue until made – in the commit that adds the entry, or `rewards.test.ts` fails. Dressing comes
  with its undressing (Anziehen/Ausziehen, Schuhe, Jacke; user request, 17 December 2026): a routine runs both ways, so a
  new piece to put on gets its card to take off too, the picture showing plainly the moment it comes off.
- **Every face on a card is happy** (user request, 17 December 2026: „achte darauf, dass die Gesichter immer fröhlich
  aussehen“): a warm smile, brows raised softly – never frowning, worried, sulky, startled or blank, also on a card about
  something hard (the nose, the broccoli, the dentist). `HAPPY_FACE` stands in every card's prompt (`plan.test.ts`), and
  every face is looked at magnified before a picture is kept; eight of the first cards were redrawn for it, only their
  faces, with the old picture as the reference and their twins after them.
- A ritual's words are for the grown-up, never on the child's card: the card is its picture like any other, the words
  open on a tap and are printed on cards of their own. They say what to say, in the family's own voice („Ich hab dich
  lieb, genau so, wie du bist“), never something that promises achievement („Ich bin der Beste“): self-statements a
  child doesn't believe can backfire, so „Ich schaffe das“ always comes with „hilft mir jemand“ (research „rituale“).
  The child is never made to repeat them; the card's `how` says so. Paper cards of words stay taller than wide on both
  orientations: two by two on a page lying cut the good-night card's last lines – look at the print preview after
  adding lines.
- Container units: a `.pl-col` sizes its own gap, padding and border in the sheet's units (`cqmin`), what is inside
  it in its own width (`cqi`) – cqi on the column itself resolves against the sheet and gave huge borders and tiny cards.
- Defaults are the same on every load (the old first plan kept the fixed id `erster-plan`), as for the board.
- Cards always stand in the best layout (user feedback, November 2026, replacing „a card added fills the last row
  first“): `planLayout` counts only the cards, never a ＋ place, so no empty place is kept, and a card added may set
  them out anew (`plan.test.ts`). New cards come from the ＋ on a card's edge (`InsertCard`), a new night from the ＋ at
  the last night's edge.
- **All action pictures on one plan are the same size** (user request, 17 December 2026, a lasting rule: a part with fewer
  cards once showed them bigger than its neighbours), whatever the number of cards in each time of day, on screen, in the
  editor and in print: `dayLayout` looks for the one card size that is biggest for all bands together, trying every way
  to put them into rows; the cards stand in columns shared by all bands (`plan.test.ts`, „all of one size“). Never give a
  band with room to spare bigger pictures: the room stays empty.
- **A day with times of day wastes no height** (same request: bigger pictures, no gaps): its times of day are bands
  from edge to edge, one right under the other with only a thin line between them – never boxes with a gap – and the
  heading is a low strip (`DAY_HEAD`). A change there is looked at with 1 to 7 cards a part, uneven ones too (5/2/3),
  with and without stars, reward, photo and signs, lying and upright, in the editor and on the poster; the sheet's whole
  shape goes in as `ratio`, beside `aspect` for the plans without bands.
- A card standing alone in the row (the others in the Fertig-Kiste) keeps a card's shape: a day's slot is never wider
  than tall, or the last card stretched across the whole sheet.

## Languages

Board, plan, wizard, prints and the catalog speak the app language (German, English, Chinese, Hindi, Spanish, Arabic,
Russian; `useAppLanguage()`), translated in October 2026: every text inline as `t({ de, en, zh, hi, es, ar, ru })` or a
`Localized` in `catalog.ts`. New lines are written English first and come with all seven languages
at once (`t({ en: "…", de: "…", … })`; a `Localized` field of `catalog.ts` taking one becomes a `Texts` of
`src/lib/language.ts`; root `CLAUDE.md`, user decision, 22 November 2026), and a changed line of the older German-first
ones is changed in its German and its translations; both are marked in
`src/content/ideas/languageStatus.ts` (`inlineTexts.test.ts` fails on a line missing a language while the row says done).
- What is built from parts has a form per language, never German pieces glued together: weekday names from
  `DAY_NAMES` (catalog.ts), headings with the child's name from `AUTO_TITLES` (board.ts; Russian puts the name first,
  „Лена: мой день“, as a typed name can't be declined), „Noch 3-mal schlafen“ with `Intl.PluralRules` (`SLEEPS_LEFT`).
- What the board and the plan are meant to say to the child (praise, „Schon fertig:“, „Noch 3-mal schlafen, dann …“)
  lives as data in `lines.ts` (`REWARD_LINES`, `SLEEPS_UNTIL`), listed on /management/ (🎙️ Stimmen) to record: nothing
  says it until it is recorded, then the game says it with `recordedVoice`.
- A template's title is stored in the language the board or plan was made in, and shown in the app language as long
  as it is still a template's own title in any language (`isTemplateTitle`); a title a grown-up typed stays as typed.
- Chinese, Hindi and Arabic have no Latin letters (no „A4“ there, „cm“ as 厘米 / सेमी / سم); no text names a shop or
  photo service, and shop links follow the visitor's country (above).
