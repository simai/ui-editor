# Changes

The set `editor`, by its npm version `@simai-studio/editor`; component
versions in brackets.

## 1.17.2 — 2026-12-31

`sf-editor` 1.17.2 (head 77395a7, accepted by the acceptance desk),
released over the SIMAI Framework pair `ui-ed1ebcc48f9f` (group build
35; ui-source `ed3ba142e`; npm `@simai-studio/ui@5.20261215.246`;
core.runtime 1.98.0), as 1.17.1; a patch. The set needs core.runtime
1.88.0 or newer. Checked over the pair `ui-788a14cf6965` (group build 41).
Evidence: ui-control `control/evidence/2026-12-31-editor-1.17.2`.

Repairs found on the owner's stand of 1.17.0, by the hosts, and by reading the code.

- Changed: the settings panel no longer offers a table's column widths. They act on no screen, and no host is known to apply them. Widths already stored stay in the Document as they are and still follow added and removed columns.
- What was begun for one page is not written into the next one the host gives meanwhile: a file still being uploaded, the last change of a field in the panel, text typed while the next page is drawn. Blocks are numbered alike in every page, so the next page took them as its own. The storage's late answer (published, history, restored) is not shown on another page either. The same page given back after a save keeps its running upload; pages are told apart by the storage's target, else by the Document's `id`; another language is another page even with the same target and `id`, by the storage's language, else by the Document's `locale`.
- A host that sets `renderers`, `types` or `theme` while a person types in a field on the page (code, a table's cell) no longer takes the caret: the page is drawn again, and the field keeps its focus while the page's scripts draw it once more. The focus fell to the page's body, so Escape no longer reached the editor. A letter typed while the page is being drawn is kept on it. Undo and redo draw the page the same way, so they keep the caret in a code block too. A host need not set `renderers` again after a save: since 1.7.1 the canvas keeps the typed text by itself.
- WebKit: a press on a bold word (or another marked one) opens the text for typing, as one on plain words does. The text closed again at once.
- A double or triple press on an empty page's start line keeps the caret in the new line, so what is typed next is kept. The line is lower than the start line it takes the place of: the second press landed beside it and chose the page.
- The parts of a collection move the way they are drawn: cards in a row are named and moved «Left» and «Right» (mirrored right to left) with Alt+←→, the same cards one under another «Up» and «Down». Alt+↑↓ still moves a card in a row. In English a tab and a column are moved «Left» and «Right» too, not «Back» and «Forward», which changed places right to left.
- Changed: while the caret is in the title of a tab, a column or a card in a row, Alt+←→ and Alt+Shift+←→ belong to the text (on a Mac they walk and select by words). Up to 1.17.1 Alt+Shift+←→ moved the tab or the column there. The keys move the part when the part itself is chosen (Escape from its title); the buttons of its bar move it in both cases. The page's help sheet says so, and the buttons do not name the keys while a title is typed in.
- The trailing + of a row that reaches the canvas edge stands under or over the last part, no longer on its corner.
- A dimmed part's chip never lies over the part's text: where its corner is taken (a phone) it stands under the text.
- A block type or a storage code of the host's own no longer warns in the console as a lost word; a file the host refuses with such a code is said in words, not by its key.

The new probe `editor-escape` leaves code, a cell, a caption and a tab's name by Escape at once and after a wait, in Chromium, Firefox and WebKit. Known faults that 1.17.1 has too, left for the next version: after redo in a field the caret stands before the letters given back; in WebKit a button's placeholder word is not replaced by the first key when the caret stands at its end; in Firefox Undo does not take back a block dropped at another one's side, and a refused class typed in the settings panel gets no words under the field.

Not checked: a phone and its keyboard, a real input method, composition in Firefox and WebKit, a screen reader.

## 1.17.1 — 2026-12-29

`sf-editor` 1.17.1 (head ab4bf12, accepted by the acceptance desk),
released over the SIMAI Framework pair `ui-ed1ebcc48f9f` (group build
35; ui-source `ed3ba142e`; npm `@simai-studio/ui@5.20261215.246`;
core.runtime 1.98.0), as 1.17.0; a patch. The set needs core.runtime
1.88.0 or newer.
Evidence: ui-control `control/evidence/2026-12-29-editor-1.17.1-typing-accept`.

- Letters typed fast in a field on the page (a table's cell or caption, a tab's name, code) keep their order. On a page that listens to input before the editor, the editor took the next letter for a redraw of the field when it came within 400 ms, and put the caret back before it: «Шаг» became «Шга». The person's own typing is now told from a redraw; a code block a page script draws again while it is typed in still gets its caret and its focus back.

The new probe `editor-typing` types with real keys, at 30 to 350 ms a letter, in Chromium, Firefox and WebKit: text and caret are right after every key it checks. Known faults that 1.17.0 has too, left for 1.17.2: undo and redo in a code block can take the caret out of it; after redo in a cell the caret stands before the letters given back; in WebKit a button's placeholder word is not replaced by the first key when the caret stands at its end.

Not checked: a real input method, composition in Firefox and WebKit, autocorrect and drop by hand.

## 1.17.0 — 2026-12-25

`sf-editor` 1.17.0 (head 86df59d, accepted by the acceptance desk in
round 1), released over the SIMAI Framework pair `ui-ed1ebcc48f9f`
(group build 35; ui-source `ed3ba142e`; npm
`@simai-studio/ui@5.20261215.246`; core.runtime 1.98.0), as 1.16.5; a
minor. The set needs core.runtime 1.88.0 or newer.
Evidence: ui-control `control/evidence/2026-12-25-editor-1.17.0-release`.

The editor's keys move to the Framework's registry `SF.shortcuts` (owner decision 2026-12-10).

- Fourteen actions (undo, redo, the side panels, move, duplicate, remove, a part's add, rename and move) are entries of `SF.shortcuts` named `editor.<action>`, in the editor's language and in its own scope: a page's help sheet lists them, a conflict with the page's own keys is caught, and two editors on a page keep to themselves. They go when the editor leaves the page.
- A letter key works on any layout: Ctrl+Z and Ctrl+D are heard on a Russian one, and on QWERTZ the key that prints z undoes.
- A combination is exact, as everywhere in the Framework: a key held with a modifier the action does not name is not the action (Shift+Backspace no longer removes a block), and `mod` is ⌘ on a Mac, no longer Control too.
- Alt+↑↓ on a block's grip moves it one place: 1.16.5 heard the key twice, on the page and on the grip, and moved it two places.
- A part's button titles write their keys as every other title does (Ctrl+Shift+↵, not Shift+Ctrl+↵). The editor's own reading and drawing of keys is gone.

The page after the keys was compared with 1.16.5, case by case, in Chromium, Firefox and WebKit, as a Mac and as Windows. It differs in six cases, the same in each engine:

| Case | 1.16.5 | 1.17.0 |
|---|---|---|
| Undo on a Russian layout (two cases) | not heard | undoes |
| Duplicate on a Russian layout | not heard | duplicates the block |
| Alt+↑ on a block's grip | moves it two places | one place |
| Alt+↓ on a block's grip | moves it two places | one place |
| Shift+Backspace on a chosen block | removes it | does nothing |

Not checked: a real Windows machine (the platform is emulated), and the editor in a browser over a pair newer than `ui-ed1ebcc48f9f`.

## 1.16.5 — 2026-12-18

`sf-editor` 1.16.5 (head f56eb80: 1.16.5 570814e with the round 2 fix
4bbc646, accepted by the acceptance desk in round 2), released over
the SIMAI Framework pair `ui-ed1ebcc48f9f` (group build 35;
ui-source `ed3ba142e`; npm `@simai-studio/ui@5.20261215.246`;
core.runtime 1.98.0), as 1.16.4; a patch. The set needs core.runtime
1.88.0 or newer.
Evidence: ui-control `control/evidence/2026-12-18-editor-1.16.5-release`.

Desk note N5 on 1.16.4: a range that begins exactly where a bold run begins comes back beginning in the run.

- When the table bar opens, each end of the selection keeps the side of a run boundary it sat on (the end of the earlier run or the start of the later one), and Escape puts it back there, so a letter typed after the bar takes the format it would have taken without it. Round 2 (desk return): a fixed side rule differed from the browser in some layouts; a caret is kept the same way.

## 1.16.4 — 2026-12-18

`sf-editor` 1.16.4 (head 234d720: 1.16.4 4bdd01f accepted by the
acceptance desk, with 1.16.3 round 2 28e1343 accepted), released over
the SIMAI Framework pair `ui-ed1ebcc48f9f` (group build 35;
ui-source `ed3ba142e`; npm `@simai-studio/ui@5.20261215.246`;
core.runtime 1.98.0), as 1.16.2; a patch that carries 1.16.3. The set
needs core.runtime 1.88.0 or newer.
Evidence: ui-control `control/evidence/2026-12-18-editor-1.16.4-release`.

Desk note on 1.16.1 round 2: Escape from the table bar puts back a range selected in the cell, not only its start.

- The selection is kept as the text offsets of its anchor and focus in the cell, its direction included, and put back after an alignment change that redraws the cell.

## 1.16.3 — 2026-12-18, released in 1.16.4

Desk remark on 1.16.0 round 2: an unavailable storage no longer keeps the person in a part edited at its level for the host's retry delay.

- «Сохранить ещё раз» is offered while the storage is unavailable, as after a refusal, and saves now.
- Leaving the part asks the storage once more at once instead of waiting out its `retry_after`; still unavailable, the part stays open with the edit and the scheduled retry.

- Round 2 (desk return): a leave while a save is on its way waits for it and is decided by its answer; unavailable stops there. Two quick leaves no longer send four requests in a row.

## 1.16.2 — 2026-12-17

`sf-editor` 1.16.2 (head a57da66: 1.16.2 97731c9 accepted by the
acceptance desk, with 1.16.1 fbf91f7 accepted in round 2), released
over the SIMAI Framework pair `ui-ed1ebcc48f9f` (group build 35;
ui-source `ed3ba142e`; npm `@simai-studio/ui@5.20261215.246`;
core.runtime 1.98.0), as 1.16.0; a patch that carries 1.16.1. The set
needs core.runtime 1.88.0 or newer. The WebKit ResizeObserver page
error left in sf-drawer's edge observer is the Framework's (sf-drawer
1.22.7, a later pair).
Evidence: ui-control `control/evidence/2026-12-17-editor-1.16.2-release`.

The screen's end-to-end checks in Firefox and WebKit (first run there in 1.15.0, docs/studies/round-1.15/shell-e2e.md):

- A press keeps its caret in the text it started. WebKit's own selection for the press runs after the editor's pointerdown and could land in another element (a dimmed part's mark), so a session had no caret and what was typed went nowhere: text typed in the footer while editing the template was lost. When the press ends, a caret outside the text is put back where the press landed; a selection made inside it is kept.
- The floating bar is placed again in the next frame when its size changes, as the page's observer does, not inside its ResizeObserver callback: placing it there could change its size in the same frame, which WebKit reported as a ResizeObserver loop (a page error) when a block was chosen.
- Not the editor, the screen's one-editor driver: a text field is committed when a headless Firefox on macOS cannot Tab out of it (S15), and «Результат» is waited for until it opens (S05).

## 1.16.1 — 2026-12-17, released in 1.16.2

- The table bar can be reached by keyboard (desk note 1 on round 2 of 1.13.1-1.15.0, pre-existing): in a table cell Shift+F10 or the menu key puts the focus on the bar's first button, as for a part's bar. The bar's buttons are one toolbar stop (← → walk them, Home and End), the alignment sf-segmented is a stop of its own; Escape puts the caret back where it stood in its cell. A bar action leaves the caret in the cell it makes, as with a press. Leaving the bar for anything but the bar or a cell leaves the cell.

- Round 2 (desk return): Escape after changing the column's alignment by keys puts the caret back where it stood. The caret is kept as an offset in the cell's text, not a node, since the alignment change redraws the cell.

## 1.16.0 — 2026-12-17

`sf-editor` 1.16.0 (head 3a8c43b, accepted by the acceptance desk in
round 2), released over the SIMAI Framework pair `ui-ed1ebcc48f9f` (group
build 35; ui-source `ed3ba142e`; npm `@simai-studio/ui@5.20261215.246`;
core.runtime 1.98.0), as 1.15.0; the set needs core.runtime 1.88.0 or
newer. simai.document-port editions 1.0.0-1.1.0 are accepted; the pair
carries 1.0.x. Editing a part at its level needs a host that declares
the origin-levels capability (1.1.0); without it a part of the section
or the site stays shown and not edited here, as in 1.15.0.
Evidence: ui-control `control/evidence/2026-12-17-editor-1.16-release`.

Round 2 (desk return msg-9b52c2d7, B1): an edit of a part opened at its level is never lost or stuck when the level's save does not go through.

- The save line's buttons act on the session it speaks of: «Оставить мои», «Взять сохранённую» and «Сохранить ещё раз» go to the part's level while a part is edited there, not to the page. Taking the stored version draws the part as its level holds it.
- Leaving a part edited at its level saves it at once (no waiting out the delay) and waits for the answer; the part is left only when nothing is unsaved. A conflict, a refusal or an unavailable storage keeps it open, says «изменения ещё не сохранены», and the line keeps its buttons; an unavailable storage tries again on its own. The same holds when another part opens at its level and for «Заменить только для этой страницы».
- DocumentSession.flush(): saves what is pending now and waits for the answer, a save already on its way included.
- `mode-change` is heard after the render that draws the mode: a listener reading the root class (`sf-editor--template`) finds it already agreeing (desk note).

A part of the page is edited where it is stored (simai.document-port 1.1.0, origin-levels; owner yes 2026-12-16, q-39185304b9, as in the study ui-source docs/studies/document-port-origin-level). The port edition is accepted by the desk (round 2, ui-source 94ce2e7ad) and goes out with the next Framework pair; this round runs against it as the candidate.

- «Изменить шапку» on a part from the site or the section opens it there: the editor saves what the page holds, asks the host for the part's level (`document.open-level {area}`, the area by its region name, never a level or a ref), loads the level's own port and makes the part the one edited. Edits of the part go into the level's own value (the part put in its place, without the area mark); the page's value and revision do not change. Leaving the part saves it and loads the page again, so the page draws the new part.
- Rights before opening: the parts menu and the block panel read `target.parents[].rights` of the page's load. A part whose level the reader may save is offered («Изменить шапку»); one the reader may not is off and says where it changes and who changes it: in the menu briefly («меняется в разделе · Редактор раздела»), in the block panel in full («Меню раздела «Курсы»» меняется на уровне раздела. Изменяет: Редактор раздела.»). `changed_by` is drawn as roles, at most five labels. With origin levels the part switch stays even when no part can be opened, so its menu still says where each part changes and who, and offers the replacement. A link to the level's own editor (`href`) is shown only when the part is not edited here and only when it stays on the host (the port's SAFE_HREF: a path not starting `//` or `/\`, or https; no backslash or white space).
- «Заменить только для этой страницы» is its own command, in the parts menu (under the part, «Шапка» станет своей у этой страницы) and in the block panel, never what an edit does; a part open at its level is left (saved there) first: the inherited part is copied into the page's value in every language and saved with `replace` naming it; it becomes the page's own part. Every save to a host with origin-levels carries `replace` (an empty list included), so a part carried in without its name is refused by the host, not copied silently.
- The warning: a part opened at a level that the host says reaches more than one page (`reach.pages`) says so when it opens («Изменения появятся на всех страницах с этой частью: 12.») and keeps a badge «страниц: 12» beside the part switch.
- A refusal of the host is said with the part and the reason («Шапка здесь не правится: эту часть меняют не в редакторе.» for `level-not-editable`); the part then stays off with the same words and, when given, the link.
- A new event `sf-editor-mode-change {mode: page | template, part}` (ui-mail's order, coordinator msg-94766deb): fired when a part of the site template becomes the one edited (edit-template, the part switch, a press on a template part) and when the page does again; only on a change, never on first draw. A host that offers other blocks in each mode listens to it instead of the editor's `sf-editor--template` class.
- Tests: `tests/editor-document-port-levels.test.mjs` runs the editor's session in front of the Framework's reference host, which passes the port's 60-case kit (read from a ui-source checkout at the candidate, never copied here): the kit passes 60/60, the session loads in every case's state, draws only safe links and at most five roles, sends `replace` on every save to an origin-levels host with every payload valid against the port's schema; the two-level flows the kit cannot drive (the header saved at the site, the page unmoved; replace; an implicit replacement refused; rights false refused at the opened port). Stand scenario `levels` (three choices: the site header editable, no rights on the site, a theme preset).

## 1.15.0 — 2026-12-17

`sf-editor` 1.15.0 (head ea4b892, accepted by the acceptance desk in
round 2), released over the SIMAI Framework pair `ui-ed1ebcc48f9f` (group
build 35; ui-source `ed3ba142e`; npm `@simai-studio/ui@5.20261215.246`;
core.runtime 1.98.0), as 1.13.0; the set needs core.runtime 1.88.0 or
newer. It carries 1.14.0 and 1.13.1 below, which were not released on
their own. simai.document-port editions 1.0.0-1.1.0 are accepted; the
pair carries 1.0.x, and 1.1.0 comes with a later pair.
Evidence: ui-control `control/evidence/2026-12-17-editor-1.15-release`.

A page from parts, one part edited at a time (owner decision 2026-12-15; study docs/studies/page-parts, option A):

- The page's parts are its Composition Regions in reading order. The whole page is drawn; the part being edited is open, the others are dimmed and locked, each named in its corner (its label, else «Шапка», «Меню», «Содержимое», «Боковая колонка», «Подвал» by its landmark, else its name).
- The bar's part switch («Часть: Содержимое») lists the parts; one that cannot be edited here is off with the reason. A press on a dimmed part makes it the one edited; the panel of a block in another part offers «Изменить шапку» (or the other part). The page's content (the main landmark) is the part by default.
- With a document port that resolves levels (simai.document-port 1.0.3, levels) the editor shows the resolved document: each part is marked with where it comes from. A part of the section or the site is shown, said («для всего раздела», «для всего сайта») and not edited here; editing it where it is stored waits for the Framework's port (order of 2026-12-15). A part the page holds itself is edited like its content. Without marks the parts other than the content are the site template, as before, edited with the template right.
- «Изменить шаблон» (edit-template) makes the template's first part the one edited. New action edit-part {part} (a part's id or name); change carries part, the name of the part being edited.
- `inheritedBlocks` (1.13.0, deprecated in 1.14.0) is removed: the section's and the site's parts replace the locked blocks.

- The table bar's column alignment is one icon-only sf-segmented (start, centre, end; named «Выравнивание столбца» / "Column alignment") instead of three buttons that wrote aria-pressed (owner decision C211: a choice of one among several is sf-segmented; the Framework warned in the console each time the bar was drawn). A press keeps the caret in its cell; the value written is unchanged. Desk returns msg-faa1016a (1.13.1 + 1.14.0) and msg-d6fd6365 (1.15.0).

- simai.document-port 1.1.0 is declared (x-port supports 1.0.0-1.1.0; Framework msg-af9eac87). 1.1.0 only adds fields, so the editor's side is unchanged; opening the origin level, rights before opening and «заменить только для этой страницы» come in a later round.

## 1.14.0 — 2026-12-17, released in 1.15.0

A table's value per column (each: "column", core.runtime 1.88.0, GB33; the Framework order of 2026-12-12):

- The table bar aligns the caret's column: start, centre, end as three pressed-or-not icons, named by the side the reader sees (right to left, start is the right edge).
- The settings panel sets the table's widths: one weight per column (1 to 100), empty while unset and showing the equal share; one set fills the others, reset takes them all out.
- Neither is a single value in the panel nor in the gear any more; a column added takes the values of the one beside it and one removed takes its own along, so the widths always count the columns (table_widths_count). A scalar stored value reads as that value for every column.

Owner decisions of 2026-12-15:

- The settings panel's head says «Блок» for every block; «Контентный блок» and «Блок сайта» are gone from it (the word kind-content is removed; «Блок сайта» stays in the add list).
- `inheritedBlocks` is deprecated: the page is to be edited one part (Composition Region) at a time, which replaces locking and marking blocks from the section or the site. It still works and is removed with that part switch; do not adopt it.

Over the SIMAI Framework pair ui-ed1ebcc48f9f (group build 35, as 1.13.0). Its sf-button-icon 1.15.0 `focusable-disabled` is set on the part's bar, its trailing + and the gear: an action that is off stays in the keyboard walk and says why («Левее: дальше некуда»), a press does nothing; Shift+F10 still lands on the first action that stands.

## 1.13.1 — 2026-12-17, released in 1.15.0

- Right to left, a tab's or a column's move says the side it goes to: back is «Правее», forward «Левее», in the bar and in the status line (desk note on 1.13.0).

## 1.13.0 — 2026-12-15

`sf-editor` 1.13.0 (head 6323c07, accepted by the acceptance desk in
round 2), released over the SIMAI Framework pair `ui-ed1ebcc48f9f` (group
build 35; ui-source `ed3ba142e`; npm `@simai-studio/ui@5.20261215.246`;
core.runtime 1.98.0); the set needs core.runtime 1.88.0 or newer, and the
parts' bar lights up from core.runtime 1.89.0 (`slotItems`, `typeRun`).
Evidence: ui-control `control/evidence/2026-12-15-editor-1.13-release`.

Owner remarks 10–12 of 2026-12-12 (the blocks study, docs/studies/round-1.13/blocks.ru.md).

- A block with nothing to set keeps its gear in place, off, its title saying why («У блока «Шаг» нет настроек»); +, the grip and the gear still stand and move together (remark 10).
- Enter on a chosen empty section or columns goes into a line typed in its first empty place.
- A panel or quick field commits to the block it was drawn for: words typed in a button's quick field and left by a press on another block stay with that button (remark 12).
- / finds a block named in two words typed whole («/пустое место»); a space that leaves nothing found closes the list, so a slash in running text stays text (remark 11).

In-place actions (owner decision 2026-12-12, option A; core.runtime 1.89.0 `slotItems` and `typeRun`, read when the page's runtime has them):

- A part of a block that its place declares an item (a tab, a step, a question, a card, a list item, a column) has its own bar over it: insert before or after, move back or forward, rename, its kind (a step's), duplicate, remove. An action the limits forbid is drawn off with its reason (the least, the most, the edge); each action is one undo step and is said in the live region. Mod+Enter and Shift+Mod+Enter insert after and before, F2 renames.
- A press on a tab's button chooses that tab; a second press puts the caret in its name. A new tab comes named «Вкладка N», the name chosen so typing replaces it.
- A new block that opens with a named part (steps, a question, a card) starts in that part's name; a question's name takes spaces in its summary.
- A button's words are typed on the canvas, where core.runtime 1.89.0 draws them: the placeholder word is chosen, so the first key replaces it and nothing is stored before (choosing, not emptying, keeps WebKit's first letter).
- A refused part action and a key on a block from the section or the site say their words («Левее: дальше некуда», «Этот блок из раздела.»), not the word key; the part's bar asks for no missing word (desk round 2, B1).
- Alt+Shift+←→ in a tab's or a column's name moves the part, so word selection by keys is not there; documented in the keys table (desk note N4).
- The first-paint snapshots author, empty and reference retaken: each now carries the part's bar and its trailing + as hidden places (desk round 2, B2).
- «Колонки: N» and the columns stay one number: more adds columns to type in, fewer takes away only empty ones at the end; a column added from its bar counts.
- A formula or a diagram drawn as its source (no renderer on the site) keeps its label or title under it.
- One chrome at a time: while a part's bar stands, the block's gear is not drawn (its settings stay in the panel).
- A trailing + after a collection's last part adds one at its end (beside it in a row of tabs or columns, under it in a column of steps or questions), off at the place's most.
- Shift+F10 or the menu key puts the focus on the part's bar (← → walk it, Home and End, one Tab stop); Escape brings it back to the canvas.
- Alt+arrows move a part along its collection: ↑ ↓ for steps, questions and cards, ← → for tabs and columns (turned over right to left); with Shift while its name has the caret, so Alt+← → still walk words there. The buttons' titles say the keys.
- On a phone the part's bar docks at the screen's bottom in place of the block's actions, its buttons full size.

Expert book C170 (owner decisions 2026-12-14): the panel's head starts with the block's kind — «Контентный блок» for a block that shows a host source's records (it has bindings), «Блок сайта» for a built site block, «Блок» for the rest (2v). `inheritedBlocks` (`{id: "section" | "site"}`): a block the page takes from its section or the site, and all inside it, is locked like the template, marked «Из раздела» / «Из сайта»; a press and the panel say where it is changed (2g).

A press on a locked block (the template's, one from the section or the site) puts the focus on the canvas: ⌫ there is refused and said, no longer the browser's back in WebKit. `printed-strict` and `inherited-blocks` are declared in component.json, so a host that sets them after the first draw is heard.

Pinned to the SIMAI Framework release ui-ed1ebcc48f9f (group build 35, ui-source ed3ba142e, core.runtime 1.98.0), which carries `slotItems` and `typeRun`: the parts' bar is on. On an older core (1.88.0 to 1.88.x, as group build 33) the parts' bar stays off.

ui-mail order (letter page round 2): `printedStrict`. With it on, only the page's frame (page, template regions) is printed unasked; a section, an area and a paragraph are offered (catalogue, library, /, Markdown, copies) only when `printedTypes` lists them, and a paragraph still goes in a host block's own text place. Off, nothing changes.

Desk E1 on 1.12.0 (the ui-mail letter page): a double press on a text inside a host block puts the caret there at once in Chromium and Firefox too. A pointerdown's detail is 0 in Blink and Gecko (only WebKit counts there), so the browser's dblclick finishes the double press there; two single presses stay two (S4's three presses in a host block hold). The 1.2 probe double-presses a host block's text in all three engines.

## 1.12.0 — 2026-12-13

`sf-editor` 1.12.0 (head d3b135a, accepted by the acceptance desk in
round 2), released over the SIMAI Framework pair `ui-a3ed606b08dc` (group
build 32; ui-source `cc540c024`; npm `@simai-studio/ui@5.20261212.755`;
core.runtime 1.86.0); the set needs core.runtime 1.84.0 or newer.
Evidence: ui-control `control/evidence/2026-12-13-editor-1.12.0-release`.

- Desk round 1 return (R1-R3): a typed table cell is filled with the alpha scale's state step 8 (`--sf-primary-50--alfa-8`), not a mix of the editor's own; ↓ out of a code block at the page's end leaves the caret in the new line in Firefox and WebKit too (the watch that gives a redrawn code block its focus back took it from the new line); on a phone /кнопка opens the block's settings drawer with the caret in its words, since the gear row is not drawn there.

- Pages built by hand (owner remark 7, 2026-12-12): after an insert the caret goes where the next typing belongs - an inserted block's first field typed in place (code, a formula; a table's first cell, not its caption), a line inside an empty section or columns, a line below a divider or a gap typed with /, or a button's quick fields; an empty last paragraph leaves a quote, a note, details or a tab on Enter; ↑↓ lead out of a code or formula field, ↓ out of the page's last block or table adds a line; a block whose field is typed in place is no «fill in the settings» blank; an empty required field with no panel name says the block is empty. The empty line an inserted section or columns gets keeps its variant open, so «С областью текста» is still chosen after the insert (desk preparation, shell e2e S14).

- The inserter's second level shows each block's own icon, as the sections do on the first level (owner remark 3, 2026-12-12); the variant pictures stay where a variant is chosen, in the right panel. A table cell typed in has a light fill and no outline (remark 8).

The owner's remarks 1, 2, 4, 5 and 6 of 2026-12-12, on the 1.12.0 round stand.

- One state for the block's buttons: +, the grip and the gear stand at the
  chosen block or the one typed in (a table's cell included), and show, hide
  and move together. The gear no longer hides while typing; its press leaves
  the typing and opens the block's fields.
- A block being typed in, or a field of it edited, has no block frame: the
  field's own ring says where the person is (a table's cell as a paragraph).
- The gear's sheet floats with core Position (Floating UI flip and shift
  against the window, fixed): it stays in the window and never widens the
  page. In the sheet a heading's level is one list of H1-H6.
- The inserter's «back» starts where the search field starts and keeps its
  own padding.

The owner's remarks 4 and 5 of 2026-12-11, on 1.11.0.

- The arrows go across text blocks while typing: up on the first line and
  down on the last to the text block before or after at the same horizontal
  place; left at the start and right at the end to its end or start.
- An empty picture says what to do: drop an image on it or press to choose
  one through the host's upload (`media.upload`); with no upload a press
  opens its settings for the address.
- A usability pass over every catalogue block with real presses (insert,
  fill, change, convert, delete, empty state; the owner's page in
  `docs/studies/scenarios-1.12/README.ru.md`), and what it found:
  - an empty file link hides the renderer's media reference behind a plate
    that opens the settings;
  - a block that draws nothing (an empty HTML block, an empty container)
    says its name and how to fill it;
  - a block inserted from the catalogue keeps the keys on the canvas;
  - the gear focuses its first field at once (it was held for the next page
    draw and jumped to the gear at a later delete); undo works on the chosen
    block's bar;
  - a file field's own change event never reaches the host as the editor's.

The owner's remarks of 2026-12-12 on the 1.12.0 stand, one round:

- +, the grip and the gear stand level with the middle of the block's first
  line (text, a table's first row; a picture's top), and on a block taller
  than the canvas shows they stick to its top together, by CSS sticky on a
  rail as tall as the block: nothing is placed again on scroll.
- In a column with no room at its start, + and the grip stand at its end
  after the gear, else one under the other in the gap at its start, + on
  the first line; above or below only where none of these has room.
- A drop between blocks is the default: in a section's gap the point goes
  to the nearest block there; beside (two columns) is offered only where
  the pointer is held at a side's middle band for half a second.
- No line marks the tablet and phone edge (over the 1.11.0 round 4 edge).
- Table: a typed cell is outlined inside it (all four sides); the empty
  caption is named «Table caption — optional» and shows only while the
  table is chosen or typed in; the arrows go between cells as between
  blocks, and out of and into the table.
- A file or picture field gets Remove the file (beside Upload, in the gear
  and the panel): the address goes back to not filled and the block shows
  its empty plate, one undo step (study `docs/studies/round-1.12/`).

## 1.11.0 — 2026-12-12

`sf-editor` 1.11.0 (head 65f4eff, accepted by the acceptance desk in
round 6), released over the SIMAI Framework pair `ui-a3ed606b08dc` (group
build 32; ui-source `cc540c024`; npm `@simai-studio/ui@5.20261212.755`;
core.runtime 1.86.0), built against the block standard candidate F1-F5
(ui-source b5d72f235, core.runtime 1.84.0), which group build 31 released.
Evidence: ui-control `control/evidence/2026-12-12-editor-1.11.0-release`.

The study S3 and S4 decisions (owner 2026-12-11).

- Start line: an empty page and an empty place offer a line to type in.
- Catalogue: one row per type; the variant is chosen in the panel while the
  block is untouched.
- Conversion (F5 `converts_to`): the grip's menu and the block's name in the
  panel offer the targets the block declares; one whose `content_lost` is
  true says what goes and asks first. The same id in the same place, one
  undo step, unmapped target fields start by kind. The editor's own list of
  text kinds is gone.
- The gear (F5 `quick`): the fields the editor manifest marks quick, at most
  five; a site block's first five exposed parameters; none, and the gear
  opens the panel. The editor's own pick of fields is gone.
- S4: the block frame, Figma-like choice by depth, the status line chain.
- Enter in the middle of a line drops the collapsible white space at the cut
  (the browser draws neither block's edge space); the loss question reads
  in words ("Будет потеряно: …", desk R1).
- Round 3 (owner review 2026-12-11):
  - the empty page's start line becomes just a paragraph where it stands:
    no section the author did not add, no inset, nothing moves;
  - the gear's sheet is opaque (the popup surface), so the chosen block's
    frame never shows through it;
  - «All settings» opens the docked right panel on Parameters, opened if it
    was closed (a drawer on a narrower screen);
  - +, the grip and the gear stand at the top of the frame, one level, with
    no plate on hover or press (the ink changes, the focus ring stays);
  - the tablet and phone previews stand on the same white sheet as the
    desktop, the device's width a thin line, its content off the edge;
  - developer mode (`developer` attribute or property, off by default): a
    field's Framework classes, the parameter sets card, the classes field and
    the JSON and HTML tabs show only there; an author sees none of them.
- The set needs core.runtime 1.84.0 or newer (`set.json`, was 1.43.0): the
  F5 block standard (converts_to, quick). Catalogue names are one line cut by
  the Framework's `overflow="truncate"`, the whole name in its tooltip (as
  1.10.0 over buttons 1.24.0).
- Round 4 (desk return): the device edge of the tablet and phone preview
  is drawn with the border system's hairline step (`--sf-px`, as its
  `.outline` and `.border`), not the context width that is 0; the gear's
  and the panel's field labels go on a second line instead of being cut.

## 1.10.0 — 2026-12-11

`sf-editor` 1.10.0 (head f287476: 985d217, accepted by the acceptance
desk in round 3, and the catalogue-name fix bdbde73 accepted on GB31),
released over the SIMAI Framework pair `ui-a5e1e66db743` (group
build 31; ui-source `a56fc2a18`; npm `@simai-studio/ui@5.20261211.1513`;
core.runtime 1.85.0), the first pair that carries the block standard it
was built against (candidate ui-source 0efe6945d, core.runtime 1.81.0).
Evidence: ui-control `control/evidence/2026-12-11-editor-1.10.0`.

The block standard on the canvas (E1-E6, E8 of the block standard plan).

- The set needs core.runtime 1.81.0 or newer (`set.json`, was 1.43.0): the
  canvas takes Composition and the block standard from the runtime.
- Catalogue names (a section, a type, a variant card) are one line cut
  with an ellipsis by the Framework's own `overflow="truncate"`, the whole
  name in its tooltip: over buttons 1.24.0 (GB30, D + B) a long label had
  drawn past its 108 px card button (the GB31 train's editor-parity red).

- The editor's keys in one table (owner decision 2026-12-10): `js/keymap.mjs`
  holds every combination once; the menus, the titles, the status line's
  words and the key handler read it, so no key is written twice. The keys
  themselves do not change. It moves to the Framework's SF.shortcuts
  registry when that lands.
- The browser probes load the built files by URL: a Framework core whose
  entry needs its script's address (SF.Composition) did not start when
  inlined.
- Merged 1.9.0 round 2 and its desk return (2fc92d1..dd86f86).
- Fields edited in place (E1): the editor reads a block's editor manifest
  (a text, a list, a table) and the marks its renderer draws for editing
  (`data-sf-composition-field`, `-table`, `-slot`), and knows no block.
  Each marked text is typed where it stands; an in-place field is no
  longer in the panel.
- Tables: a cell is typed in place; the table's bar above it adds a row
  above or below and a column before or after, removes the row or the
  column, within the table's limits (the last row stays, with the reason
  in the status line). Tab goes to the next cell and adds a row after the
  last; Enter goes to the cell below. One undo step per table edit.
- Code is typed as many lines (E2): Enter a new line, Tab an indent.
- A formula or a diagram the site has no renderer for (E3) is drawn on the
  canvas as its source and typed in place, never put aside as «Нет
  предпросмотра»; what the site prints is unchanged.
- A place the renderer marks (E4) is offered empty where it is drawn; a
  place that takes nothing is never offered.
- Composition comes from the page's runtime, `SF.Composition` (E5): the
  editor bundles no second copy. `editor.min.js` 580 609 → 262 314 bytes
  (gzip 162 455 → 72 164).
- A new block's in-place fields start by their kind (E6): a table two by
  two within its limits; the code and table blanks leave the model. The
  Markdown shortcuts and splitting and joining lines keep their type
  names: the candidate gives a paragraph and a heading no `content` field
  with `enter: split` yet.
- The guide: «Стандарт блоков» (E8).
- The scenario stand takes a built Framework candidate (`FW_DISTR`).

Desk returns (rounds 1 and 2):

- Code keeps its caret when the page's highlighter draws it again (R1).
- A text block offers no optional empty place, so a list is not drawn
  three times as tall (R2).
- A new code block can be typed into (R3): its empty field fills its
  line, so a press puts the caret there; Enter on a chosen code block
  puts the caret in its field; the field takes the focus back when the
  page's highlighter first frames the block.

## 1.9.0 — 2026-12-11

`sf-editor` 1.9.0 (head dd86f86, accepted by the acceptance desk after a
narrow check of round 2's returns), released over the SIMAI Framework pair
`ui-3d3993ba74b4` (group build 29; ui-source `17d034ea8`; npm
`@simai-studio/ui@5.20261210.611`), the pair of 1.8.x. Evidence: ui-control
`control/evidence/2026-12-11-editor-1.9.0`.

Study S2, option A (owner 2026-12-10: the current behaviour, put in order)
and E7 of the block standard plan.

- The chosen block's floating bar stays above the block, at its end, but
  never covers the page's text: where it would, it moves to the first free
  side (below, above or below at the start, beside the page), and where
  none is free (a short line between close neighbours) it stands in the
  canvas's margin as a column of its buttons, without the crumbs. It is
  checked again once its buttons are drawn and the page has settled. It
  keeps off the place the gutter glides to and steps aside while the
  catalogue is open.
- The gutter (+ and grip) stays beside the block's start; with no room
  there it goes above or below the block, never over text. After its
  block is deleted it comes back at the block under the pointer or the
  chosen one (it stayed hidden until the pointer crossed into another
  block).
- The first-use hint stands in the status line under the canvas, in place
  of the keys, never as a box over the page.
- Layers from the Framework: the editor's own z-index numbers become the
  layer roles (`--sf-layer--sticky`, `--sf-layer--popover`), and the
  catalogue, help and the lock note stand in the Framework's one layer
  stack (`core/js/layer-stack.js`) while open.
- Lengths from the systems (E7): the three-column layout starts at the
  Framework's `xl` step, 72rem (owner's yes to F6, was 75rem), and the
  tablet layout at `md`, 44rem (was 48rem), read from
  `core/js/breakpoints.js` in script; the preview frames, flex bases,
  outlines and the hidden-text box use the size scale, the focus tokens and
  `--sf-px`.

Measured on the stand (`scenarios-190`, real pointer moves, clicks and
keys, 3 reloads each at 1440 light, 1440 dark and 390): over the 32 blocks
of the long page the gutter, the bar and the hint cover text 0 times; on 4
adds, 4 deletes and 4 drags per reload the bar, the gutter, the catalogue
and the hint meet 0 times.

Round 2 (desk return R1–R3, owner remarks B1, B3, B8, B9, B11, B13, B14,
C16):

- After a delete the gutter goes to the block now under the pointer;
  over the gap the deleted block left it goes to the block of that area
  nearest the pointer, else to the chosen one, never to the area itself
  (R1).
- What happened («Блок удалён», «Блок перемещён», a refusal) is shown in
  the status line under the canvas, in place of the keys, never as a box
  over the page; the live region stays for a screen reader (R2).
- The margin column is placed again when its buttons draw and it would
  end under the canvas's edge (R3).
- The gutter stands level with the block's first line of text (B1), and
  never in a block beside its own: the second column's gutter no longer
  covers the first column (B3).
- The chosen block's frame, the bar and the gutter follow the page: they
  are placed again when the canvas's width changes (a device switch, C16),
  when the chosen block changes its size (a parameter, B11) and when it was
  measured before its parts drew.
- Two blocks touching in a text flow (a button and its copy in a note) are
  parted by a space token in the editor, so a copy never reads as laid over
  its original (B13). The page's own flow spacing for such blocks is a
  Framework matter.
- The left panel: its tabs and the search stay put and only the list
  scrolls, with the Framework's one scrollbar in its thin, flush and square
  modes (B9); the structure is the compact tree, size 1/2 (B8); a
  catalogue row is one item — the whole row takes the hover and the focus
  ring, the name draws no plate of its own (B14).
- The desktop screen is one white sheet; the frame is drawn only in the
  tablet and phone previews (owner, S3 A2). The library's favourite star
  is the Framework's plain toggle with one stable name, and a favourite's
  star stays seen in its row.

Narrow check (desk return 2):

- At every width below the wide layout the notice («Блок удалён», «Блок
  перемещён», a refusal) takes the status line under the canvas; the path's
  crumbs give way to it while it stands (2.4 s), and it is at least
  2 × `--sf-space-7` wide.
- A catalogue row draws one focus ring: the name's button inside it takes
  none by its focus tokens.
- + and the grip stand at once beside the block, with no glide (all widths,
  reduced motion too), so a quick click on a block's first line reaches the
  text and puts the caret there instead of opening the catalogue.

## 1.8.2 — 2026-12-10

`sf-editor` 1.8.2 (head e2d2cd9, accepted by the acceptance desk, round 2),
released over the SIMAI Framework pair `ui-3d3993ba74b4` (group build 29;
ui-source `17d034ea8`; npm `@simai-studio/ui@5.20261210.611`), the pair of
1.8.0 and 1.8.1. Evidence: ui-control `control/evidence/2026-12-10-editor-1.8.2`.

For hosts: a host may pass `printedTypes` (owner option A, 2026-12-10).
The editor then offers only the listed types; a stored block the site no
longer prints is kept, marked «Не на сайте» and stays editable; the parts
of a block follow their parent. The guide is `guide/connection.md` (site
`site/content/ru/guide/connection.md`). With no `printedTypes` nothing
changes.

The catalogue filter, agreed by the owner (option A: the name
`printedTypes`, families with `.*`, the page's frame always stands).

- `printedTypes`, an optional host property: the types the site prints,
  as type names and `family.*`. The catalogue, the slash menu, Markdown
  shortcuts, a copy and columns offer and make only those (`not-printed`
  refusal); the page's frame and the site's own blocks always stand. A
  block already on the page whose type is not listed is kept, saved as it
  is and marked «Не на сайте» / "Not on the site". Without it nothing
  changes.
- The parts of a block (a list's items, a tabs block's tabs: the types its
  slot names) follow their parent: never marked by themselves, and made in
  their parent's slot though their own type is not listed.
- A block both put aside and not printed shows both chips, one under the
  other; a Markdown shortcut refused as not printed says «Сайт не
  показывает такие блоки» in the status line (once per line).
- Entries of `printedTypes` that are not a type name or a family are
  warned about in the console; when none is left, so that only the frame
  is offered, the warning says so.
- File versions 1.8.2.

## 1.8.1 — 2026-12-10

`sf-editor` 1.8.1 (head be64089, accepted by the acceptance desk, round 2),
released over the SIMAI Framework pair `ui-3d3993ba74b4` (group build 29;
ui-source `17d034ea8`; npm `@simai-studio/ui@5.20261210.611`), the pair of
1.8.0. Evidence: ui-control `control/evidence/2026-12-10-editor-1.8.1`.

Carries the 1.7.3 repair, released on the 1.7 line as `editor-c644fd8e17e1`
(Larena 1.7.69).

For Larena: a page saved earlier with an empty code, formula, diagram or
HTML block now refuses to save until the block is filled or removed. The
page opens and stays editable; the block stands as a plate marked
«Не заполнен» and the save line names the block and the field.

- A block that fails the Framework's check no longer stops the page (owner
  test: a Formula inserted from the catalogue made the page read-only,
  `schema_required` at `data.source`). A required text value the type gives
  no default for (a Formula's or a diagram's source, raw HTML's markup)
  starts empty, and the parameter panel has a field for it, a type with no
  editor manifest (raw HTML) too. Required means filled for saving (owner's
  decision): while such a value is empty the block stays editable and the
  page drawn, but the page is not saved and the save line names the block
  and the field, as for a picture with no file (an empty alt stays a
  decorative picture). A stored block
  that still fails is put aside on the canvas as a plate with the same id
  and place, marked «Не заполнен»: it can be chosen, filled, moved or
  removed, the rest of the page is drawn and editable, and the page is not
  saved until it is filled (the save line names the block and the field).
  A problem of the page itself is refused as before. Tests cover every type
  the catalogue inserts.
- A block the site draws with its own renderer (a diagram, a formula with
  no renderer registered here) was left out of the canvas silently: it now
  stands as a plate marked «Нет предпросмотра», so it can be chosen.
- The left and right panels can be hidden on a wide screen: buttons at the
  ends of the bar, and mod+\ for both. The choice is kept for this browser
  (`SF.Preferences` key `sf-editor/panels`). Tablet and phone keep their
  drawers.

- The empty page's untouched starter line is not saved once the page holds
  anything else. An author who opened an empty page and added a heading, a
  paragraph and a picture above its line published the empty paragraph
  (and its section) under them. "Untouched" is the starter exactly as the
  empty page made it: paragraph `p1` with no inline content, in area `a1`
  with no parameters, in section `s1` whose only parameter is width
  `normal`; a line typed in and cleared again is empty and goes too. The
  area and the section go with it when nothing else is left in them and
  the author changed none of their parameters. An empty paragraph the
  author made stays. What leaves it out: the `change` event's Document,
  the document port's draft and the JSON output; the canvas keeps the line
  to type in.

## 1.8.0 — 2026-12-10

`sf-editor` 1.8.0 (head dd45375, accepted by the acceptance desk, round 2),
released over the SIMAI Framework pair `ui-3d3993ba74b4` (group build 29;
ui-source `17d034ea8`; npm `@simai-studio/ui@5.20261210.611`); it carries the
1.7.2 repair. Evidence: ui-control `control/evidence/2026-12-10-editor-1.8.0`.

Three owner decisions of 2026-12-10 (ui-control `board/decisions.md`,
items 2, 4 and 5). New behaviour and new look, hence a minor version.

- Foreign and unknown blocks: a block of a type the host did not register,
  and a preserved block of another editor (`content.foreign`, a Docara
  directive), are drawn as the Framework's plate with a lock and the words
  "Foreign block". They are chosen, moved and deleted like any block, never
  edited, and saved as they are. The editor's check passes the Framework's
  `unknown: 'placeholder'`, so such a page is no longer refused as
  `type_unknown`; the HTML result still refuses an unknown type.
- A refused save points at the block: `data.diagnostics[].path` (the
  Framework check's spelling, a JSON Pointer, alone or under
  `/values/<language>`, or `node:<id>`) outlines the block, chooses it,
  brings it into view and names its type in the save line. The storage's
  own text (`message`) is still not shown. A refusal code outside the
  contract is "the storage refused" instead of the bare key.
- Publish and History through the editor: a port announcing `publish`
  gets `document.publish` (after the typed input is saved) and
  `document.rollback`; one announcing `history` gets `history.list` and
  `document.restore`. The answer is shown in the page panel, which now opens
  for such a port without `pageSettings`. Without the capability the host
  hears `sf-editor-page-action` as before, never both.

Desk return, round 1:

- No panel field and no typing writes into a foreign or unknown block (it
  was given additional classes as modifiers); its panel says it is not
  edited here and shows no fields.
- A refusal that names a block while text is being typed outlines the block
  in place and leaves the caret where it was; it no longer chooses the
  block and ends the typing.

## 1.7.2 — 2026-12-10

`sf-editor` 1.7.2, a repair on 1.7.1 (head 07670d4, accepted by the
acceptance desk), released over the same SIMAI Framework pair
`ui-8c775096829b` (group build 27; ui-source `ff9e7e1b5`; npm
`@simai-studio/ui@5.20261208.1129`). No new behaviour, hence a patch
version. Evidence: ui-control
`control/evidence/2026-12-10-editor-172-accept`, release evidence
`control/evidence/2026-12-10-editor-1.7.2`.

- A document port whose element has no value in the language being edited
  (a new page) opens it as the editor's empty page, editable. The draft was
  made without `id` and `profile`; the Framework refused it as
  `document_id_invalid` and the editor opened read-only, so Larena 1.7.68
  could not create a page. The empty page takes its id from the element's
  `target.ref` (made to the document id rule, `page` when nothing is left)
  and the language as its locale.

## 1.7.1 — 2026-12-08

`sf-editor` 1.7.1, the repairs gathered after 1.7.0 (head cee4f9d,
accepted by the acceptance desk), released over the SIMAI Framework pair
`ui-8c775096829b` (group build 27; ui-source `ff9e7e1b5`; npm
`@simai-studio/ui@5.20261208.1129`). No new behaviour and no change of
look, hence a patch version. Evidence: ui-control
`control/evidence/2026-12-08-editor-171-repairs-accept`, release evidence
`control/evidence/2026-12-08-editor-1.7.1`.

- Typed text stays on the canvas when another block is chosen. The Document,
  the `change` event and the saved draft were right, but the canvas showed
  the text as it was before the typing until the next full redraw
  (`finishSession` drew the text only on Escape). Found by the ui-mail page.
- Enter on a chosen table, figure, signatures, alert, details, step or card
  block no longer puts an empty typing field in its place. Only a block
  whose drawn element is its text (a `content` field) is typed on the
  canvas. On the others Enter now does what it does on any block that is
  not text: nothing on a table, a figure and signatures, and the choice
  goes to the first child of an alert, details, a step and a card. The
  Document was never touched; the block's look came back only after a
  redraw. Found by the Docara page. The own text of these seven blocks
  (caption, title, summary) is edited nowhere in the editor, before and
  after this repair: the panel has no field for it (docs/GAPS.md, G-43).
- docs.md: what a host should know (the `document` property, the rate of
  `change`, event names, calling actions, height); no old pair, no promise.
- README: the page links the Core stylesheet
  (`distr/core/css/core.min.css`); without it the editor is drawn unstyled.
- The light example no longer puts `class` on `sf-editor`: the element is
  `display: contents` and the class did nothing; a host renderer that checks
  attributes refused it.

## 1.7.0 — 2026-12-05

`sf-editor` 1.7.0, rounds editor-r1 and editor-r2 (merged from
`round/editor-r2` b5e72f9, accepted by DEV), released over the SIMAI
Framework pair `ui-1528362d8563` (group build 26; ui-source `b11f57eed`;
npm `@simai-studio/ui@5.20261204.638`). New behaviour and the `change`
event's `valid`, hence a minor version. Evidence: ui-control
`control/evidence/2026-12-05-editor-r2b-accept`, release evidence
`control/evidence/2026-12-05-editor-release`.

### Round editor-r2 (2026-12-05)

Owner decisions 2026-12-04: invalid drop variant 2, tablet and phone variant 3.

- `sf-editor`: while a block is dragged, the places that take it are outlined
  (`EditorModel.slotsFor`); over a place that does not, the pointer is
  `not-allowed` and the reason stands beside it; let go there and nothing
  moves, the reason stays in the status line.
- `sf-editor`: the status line is in sight: a pill under the bar for 2.4 s
  (6 s for a refusal or Save's reason, in the error colours); the text stays
  for screen readers. Save off: its reason is the status bar's first row.
- `sf-editor`: «Переместить в…» in the block menu (Shift+⌘/Ctrl+↓) opens a
  drawer with only the places that take the block (`EditorModel.placesFor`);
  ⌘/Ctrl+Shift+↑↓ steps to the next such place (`EditorModel.stepPlace`).
- `sf-editor`: three columns only from 75rem (1200). Below, the bar is one
  row (help, output, theme and the template in «Ещё»), «Блоки» and
  «Параметры» slide in as `sf-drawer` (C157); on a phone they are bottom
  sheets, the chosen block's actions (up, down, add below, hide on the
  phone, parameters, delete) stand at the bottom, «+» offers paragraph,
  heading, picture, list and button, and columns, the template and the block
  builder are off with «На планшете или компьютере». While typing on a phone
  the formatting strip has the bottom and the actions step aside.
- `sf-editor` uses `sf-drawer` (lazy relation `cl-drawer`).
- `sf-editor` (r2b): «Скрыть на телефоне» is a plain toggle with one name;
  `aria-pressed` says it is on and the Framework draws the pressed look
  (C211, C309, C393), so the console stays clean. The bar's buttons of one
  group are 8 apart (C105). A field value the check refuses names its field
  in the status line, and the field shows the kept value again.

### Round editor-r1 (2026-12-04)

- `sf-editor`: every change is held to the SIMAI Framework Document check. A
  change after which the Document fails `Composition.validate` where it did
  not before (a list item dragged out of its list, a required field cleared)
  is taken back before anyone hears of it and refused with «That would break
  the page»; the page, the choice and the history stay as they were. The drop
  line asks first (`EditorModel.wouldKeep`), so such a place is never offered.
- `sf-editor`: the check tells structure from values. Where a block stands
  and what a slot holds is held for every change; a value a block's own
  schema requires is held only against a value edit (a field cleared). A
  block the catalogue offers (a picture, a file, HTML) goes in with its value
  still to fill, as before (G-24: the split hero's empty picture place takes
  a picture again); until it is filled the page is not valid, and the line,
  `invalidReason` and the `change` event's `invalid` say which block and
  which value.
- `sf-editor`: a refused drop and a part at its block's edge (Alt+↑ on the
  first list item) say why in the line: «Этот блок стоит только внутри
  блока «Список».». A drop on the block's own place says nothing.
- `sf-editor`: undo and redo stay on a page the render refused (it is
  read-only only because it cannot be drawn), so the step that broke it can be
  taken back. A reader without the right to write still has no history.
- `sf-editor`: the `change` event says `valid` (false while the Document fails
  the check, for a page that came in broken); such a Document is never
  written to a document port as a draft.
- `sf-editor`: on a phone (below 600px) the bar is two rows that do not wrap
  further: the page's name, undo, redo and the template as an icon; the
  screens, the host's controls and «More» (help, output, theme).
- `sf-editor`: the library tabs keep the panel's inset at every width (the
  inset stood on `sf-tabs`' host, which draws no box; at 768 «Блоки» touched
  the edge).
- `sf-editor`: after every undo and redo the frame and the floating bar are
  placed again once the page has its new layout.
- `sf-editor`: every `sf-dropdown` of the editor's own carries a
  `data-sf-role`, so its part ids never repeat those of a dropdown drawn on the
  page (two `sf-dropdown-1--trigger`).
- `sf-editor`: a page the render refuses only for values not filled yet (a
  picture placed from the catalogue, its file still empty) is drawn from a
  copy where they do not stop the drawing (an unfilled address becomes a
  media reference no host knows, drawn as the block's placeholder; other
  values are left out): the block can be chosen and filled and the page is no
  longer turned read-only. Save stays off with the reason until the value is
  filled.
- `sf-editor`: a list item let go in a refused place says why every time; the
  per-drag answer was cached as a bare yes/no, so a second pass over the same
  place lost the reason and the drop was silent.

## 1.6.4 — 2026-12-01

- `sf-editor` 1.6.4: a block pressed or dragged in from the library hands the keys
  to the canvas, so ⌘Z (Ctrl+Z) right after the insert undoes it. Before, the
  library's redraw dropped focus to the page body, where the editor hears no
  keys; only the bar's undo button worked. A new text being typed keeps its
  own focus; an insert from the keyboard (Enter on a library row) keeps focus
  in the library.
- Still over SIMAI Framework `ui-4f5678e8c0ed` (ui-source `1b1b9ea75610`).

## 1.6.3 — 2026-11-28

- `sf-editor` 1.6.3 also takes `simai.document-port` 1.0.3 (draft 3 with valid
  Composition case documents): it supports 1.0.0–1.0.3. The new edition changes
  no intent, answer or schema; its pages have `layout.regions` as their root,
  which the editor already draws. Still over SIMAI Framework `ui-4f5678e8c0ed`.

## 1.6.2 — 2026-11-28

- `sf-editor` 1.6.2: a page the SIMAI Framework render refuses (an invalid
  Document) is no longer drawn as an empty canvas you can type on. A bar
  names the reason and the page opens read-only, so nothing is saved over
  the stored page.
- `media:<id>` pictures are drawn through the render's `media(ref)` option
  with the host's `editor.media.url`; an unknown reference keeps the
  picture's placeholder.
- No more «no word … the key is shown» warnings for the Framework's
  catalogue words while its editor dictionary is still loading.
- Built over SIMAI Framework `ui-4f5678e8c0ed` (group build 20).
- This content was prepared as 1.6.1; that number was already taken by the
  lock-only re-release below, so it is released as 1.6.2.

## 1.6.1 — 2026-11-27

- The components of 1.6.0 (`sf-editor` 1.6.0), rebuilt over SIMAI Framework
  `ui-4f5678e8c0ed` (group build 20, ui-source `1b1b9ea75610`; npm
  `@simai-studio/ui@5.20261127.1637`, core.runtime 1.70.0): a site serves a
  set only over its own exact pair. No behaviour changed.

## 1.6.0 — 2026-11-27

- `sf-editor` 1.6.0 takes the page's storage through SIMAI Framework's
  `simai.document-port` 1.0.2, by `connectPort` beside the source port: it
  loads the page, saves every change as a draft against the revision, keeps
  the unsaved input when the storage is unreachable or the session ended,
  and on a conflict offers «Оставить мои» or «Взять сохранённую».
- `editor.media` {upload, url}: an image field uploads a file through the
  host and keeps its `media:<id>` reference; the canvas draws it from `url`.
- `readonly`, and by itself without `rights.save`: the page opens for reading
  only.
- Built over SIMAI Framework `ui-73df5d1b4d4c`, as 1.5.2.

## 1.5.2 — 2026-11-26

- Built over SIMAI Framework `ui-73df5d1b4d4c` (group build 19, ui-source
  `5e30b946fd0e`; npm `@simai-studio/ui@5.20261125.1855`, core.runtime
  1.69.0). `sf-editor` 1.5.2 is the same editor as 1.5.0; the number is
  above the simai/ui-pro copy's 1.5.1. The set still needs core.runtime
  1.43.0 or newer.

## 1.5.0 — 2026-11-22

- `sf-editor` 1.5.0: takes back the simai/ui-pro copy's 1.3.3 and 1.4.0
  (ui-pro f6c4382). Keys are named in the platform's marks through the
  Framework's sf-kbd helper (C04, DF-12): ⌘Z and ⌥↑ on a Mac, Ctrl+Z and
  Alt+↑ elsewhere. The library's favourite star is the Framework's toggle
  look of sf-button-icon (C393), with aria-pressed.
- Built over SIMAI Framework `ui-9ceecc24c988` (group build 15, ui-source
  `e7ea89e07a3a`; npm `@simai-studio/ui@5.20261121.928`, core.runtime
  1.65.0). The set still needs core.runtime 1.43.0 or newer.

## 1.4.0 — 2026-11-19

- `sf-editor` 1.2.4: over SIMAI Framework `ui-7fb26d395af2` a segmented
  track folds into its dropdown when its labels do not fit (sf-segmented
  1.6.0, C47). The heading level row keeps H1–H3 as a track at 1440:
  «More» is a compact button (⋯) that opens the editor's menu with H4–H6,
  and shows the chosen deeper level (H5) when there is one, instead of a
  dropdown field whose label and chevron took the track's room.
- The probes follow the pair: a card title is 14 on a phone (C34, C89); the
  accent section's roles are read outside the bg-primary place, whose own
  primary and on-primary are its ink and fill (C42 (4)); the parity probe
  measures the control a person sees when the level track is folded.
- `sf-editor` 1.2.5: the editor's menu (the block's ⋯, the heading level's
  H4–H6) is drawn only while open (`sf-menu-context` with `popup`); before,
  a closed menu that had entries stayed drawn at the window's bottom.
- `sf-editor` 1.3.0 (K-07, C102): the Structure tab is the Framework tree
  `sf-tree` (2.1.2) instead of the editor's own list with role tree: one Tab
  stop, the arrows walk the blocks, ArrowRight and ArrowLeft open and close a
  branch, Space or a press chooses the block, a closed branch stays closed. A
  locked block shows a lock icon. The set now requires `cl-tree`.
- `sf-editor` 1.3.1 (form study FM-1, FM-2, FM-5; C52, C153 (1), C22): the
  parameter groups, the page panel and the data groups are compact regions
  (`data-sf-density="compact"`); their fields take the default size instead
  of `size="1/2"` by hand. Fields stand `--sf-space-1` apart, groups
  `--sf-space-3` over a line. A field's label is in the text colour and
  regular, one step under the value as in `sf-form`, 14 on a phone.
- `sf-editor` 1.4.0: takes back the simai/ui-pro copy (1.2.6, 1.3.2) and
  TL-4 of the toolbar study (C184 (1)(3)). The bar and the chosen block's
  tool row are toolbars: one Tab stop each, ← → walk the buttons and wrap,
  Home and End go to the ends; the screen switch and a host's slot controls
  stay their own stops. On a grip ↓, the menu key and Shift+F10 open the
  block's menu (C164 (2)). The editor relates `cl-empty-state` (lazy), the
  error state of a failed fragment; the set now requires it.
  Right to left, the path chevrons and separators point the right way:
  the editor no longer turns `chevron_right` a second time over the
  Framework's icon layer.
- Built over SIMAI Framework `ui-dc9fc39aeb26` (ui-source `1dd18375cbc2`),
  which carries `simai.document-port` 1.0.0, `sf-form` and core's roving
  helper (npm `@simai-studio/ui@5.20261118.1205`, core.runtime 1.61.0). A
  Russian page includes `distr/core/lang/ru.js` (README). The set still
  needs core.runtime 1.43.0 or newer.

## 1.1.1 — 2026-11-09

- `sf-editor` 1.2.3: over SIMAI Framework `ui-b4a77681f0a7` the 1/3 control
  is 28 on a desktop (C27). The gutter's + and grip keep following
  `--sf-ui-1/3--control-height` (28 on a desktop, the phone step on a
  phone), with no local size. The gutter stands in the canvas's start inset,
  which grows with the ladder, never at a negative offset: it stays inside
  the window at 1280, 1440 and 390. At 1440 the sheet is 788 wide beside
  the larger room. The gap between the gutter and its block is a space
  token (`--sf-space-1/4`) instead of a number in the script; the drawing is
  the same.
- The parity probe reads the 1/3 control and the gutter's room from the
  tokens: + and the grip are a 1/3 control high, the sheet fills the canvas
  beside the room, and the gutter stays inside the window at 1440 and 390.
- Built over SIMAI Framework `ui-b4a77681f0a7` (ui-source `a29cc9989beb`,
  npm `@simai-studio/ui@5.20261109.1121`, core.runtime 1.47.0). The set
  still needs core.runtime 1.43.0 or newer.

## 1.1.0 — 2026-11-09

- `sf-editor` 1.2.2: the editor writes the names of SIMAI Framework
  `ui-d6f01121baca` instead of their dated aliases, which leave on
  2027-01-01: `sf-segmented` (appearance `track`) for `sf-button-group`
  (appearance `segmented`), relation `cl-segmented` for `cl-button-group`;
  appearance `ghost` for `link` on `sf-button`; the theme roles
  `--sf-surface-page`, `--sf-surface-area`,
  `--sf-on-surface-container-variant`, `--sf-surface-state-hover`,
  `--sf-primary-state-select` and `--sf-shadow-card` for `--sf-surface-0`,
  `--sf-surface-1`, `--sf-on-surface-container--variant`,
  `--sf-surface-transparent-hover`, `--sf-primary-transparent-select` and
  `--sf-elevation-1--shadow`. The editor draws the same.
- Shadows by place (C20): the four floating panels (help, the floating block
  toolbar, the catalogue, the lock note) stand on the overlay place, `--sf-surface-popup`,
  `--sf-shadow-overlay` and `--sf-on-surface-popup-variant`, for the
  `--sf-elevation-2` roles; the page sheet takes `--sf-shadow-raised` for
  `--sf-shadow-card`. The former names stay until 2027-01-01. The panels
  take C20's overlay look (approved by the owner).
- The reference names one `args` object per action (standard §4.4, the
  pair's generator); the actions already took it beside the fields in order.
  First-paint snapshots retaken over the pair.
- Built over SIMAI Framework `ui-cb287da78ab1` (ui-source `44a5efda6649`,
  npm `@simai-studio/ui@5.20261109.559`, core.runtime 1.45.0), the first
  pair that carries the shadow places (C20). A minor version: the set now
  needs core.runtime 1.43.0 or newer (it needed 1.25.0), since an older pair
  has no `sf-segmented`, none of these names and no shadow places.

## 1.0.1 — 2026-11-08

- `sf-editor` 1.2.1: the canvas draws the page with Composition render
  `options.embedded`, so the page's main landmark is not nested in the
  editor's own (SIMAI Framework ui-source #60); the HTML a site prints keeps
  its landmarks.
- Built over SIMAI Framework `ui-0c23f6a0af12` (ui-source `da48ba8fde77`,
  npm `@simai-studio/ui@5.20261108.1449`, core.runtime 1.39.0); still runs
  with core.runtime 1.25.0 or newer (an older pair ignores the option).

## 1.0.0 — 2026-11-06

- First version of the set: `sf-editor` (1.2.0), the one block editor,
  moved from the SIMAI Pro package (ui-pro `4032e9f6f316`, the release
  `pro-4032e9f6f316`) with no change in behaviour.
- Built over SIMAI Framework `ui-1e5ec795a1ce` (ui-source `54c89e61ef9b`,
  core.runtime 1.30.0), the first pair whose name registry names this set as
  the owner of `sf-editor`; needs core.runtime 1.25.0 or newer.
- `sf-editor-inline` and `sf-editor-overlay` stay the Framework's;
  `sf-editor-content` is retired on the Framework side as a dated alias of
  `sf-editor`.
