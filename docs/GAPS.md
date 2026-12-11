# Gaps

What the editor needs and the pinned releases do not give yet. Each gap names
who owns it and what the editor does meanwhile. A Framework defect has a
`simai/ui-source` issue; an editor part is ordered from `simai/ui-pro`. A gap
closes when a pinned release brings the part and the workaround goes.

Pinned: Framework `ui-a5e1e66db743` (`@simai-studio/ui@5.20261211.1513`),
the set `editor` 1.10.0 `editor-59efb6a5f55a` (`sf-editor` 1.10.0, [`framework.lock.json`](../framework.lock.json)).
The gaps below were written against `sf-editor` 1.2.0 (`pro-4032e9f6f316`
over `ui-c759b3cb3e31`); the one-editor scenarios and the accessibility suite
were re-run on `sf-editor` 1.6.x on 2026-12-01 (below, «The scenarios on
sf-editor 1.6.x»): the known gaps are unchanged, G-34 and G-35 are new. G-43 was found
by the acceptance of the 1.7.1 repairs on 2026-12-08.

| Id | Gap | Owner | Meanwhile | Closes when |
|:---|:---|:---|:---|:---|
| G-01 | `sf-resizer` inside `sf-drawer` stands off the panel's edge: the panel keeps a scrollbar's room at both sides | Framework, [simai/ui-source#59](https://github.com/simai/ui-source/issues/59) (open) | `src/ui/app.css` lets the panel overflow and scrolls its body instead, as ui-mail does | a release fixes #59; the two rules go |
| G-04 | `layout.columns` names the asset `composition/layout`, but no stylesheet ships for `.sf-composition-columns` (still none in `ui-eea8c0a97cc7`) | Framework, [simai/ui-source#61](https://github.com/simai/ui-source/issues/61) | the seeded columns are drawn by sf-editor with the grid utilities it prints | the stylesheet ships |
| G-06 | No page-list part: rename, delete, order, a page's state. `sf-menu` lists the pages, but draws an item without `href` as plain text | ui-pro (an editor part), to order | each item gets `href="#page=<id>"` and the shell cancels `sf-menu-navigate` | ui-pro ships a page list over a storage port |
| G-07 | No storage port for documents: the Framework keeps view preferences (`SF.Preferences`), not documents | ui-pro or the Framework, to agree | `src/ui/pages.ts` keeps pages in IndexedDB (`ui-editor` / `pages`), in memory when IndexedDB is refused; the shell copies a template change into every page | a port is released and the store moves behind it |

### sf-editor in this shell (C2, rechecked on 1.2.0)

Found by the one-editor scenarios (`scripts/e2e-one-editor.mjs`, the
component driver's `differs` names each failing check's gap) and the shell's
own runs; open on `sf-editor` 1.2.0. All are ui-pro's (`simai/ui-pro`,
sf-editor) unless the row says otherwise; none has a workaround in the shell.

| Id | Gap | Scenarios | Closes when |
|:---|:---|:---|:---|
| G-20 | What is left of the one catalogue: there is no «Сохранённые» section (open in the Framework), and a block picked from the + between sections lands at the seam bare, not in a section of its own | S02 (1 check), S03 (1) | «Сохранённые» ships; a block between sections gets its section |
| G-23 | The Data tab has a mapping preset («Как задано в источнике»), not the shape's fields mapped to the source's; a pagination seeded beside a list follows none («Блок в этой секции» is empty) and the Document has no binding to say it | S07 (3) | the field mapping, and the Document's form of a runtime binding a host can seed |
| G-25 | No editing of a block's own items in place (the features' points, a columns block's + at the right edge, «Добавить пункт», icons) | S19, S20 | the owner's second review is built |
| G-26 | Content blocks (a paragraph) have no visibility per screen; only sections and areas have «Скрыт» | S22 | every block has it |

### A block made with the block author kit (sample.quote)

The SIMAI Framework block author kit's sample block (`simai/ui-source`
`feat/block-author-kit` at `b77e0ef6`, copied into
[`examples/kit/sample-quote`](../examples/kit/sample-quote)) given to
`sf-editor` 1.2.0 by a host made of nothing else
([`examples/block-kit.html`](../examples/block-kit.html),
`scripts/e2e-kit.mjs`, 2026-11-06). The quote opens drawn by its own
renderer, its five fields carry the kit's words, centre and large write
`props`, «Сбросить» removes them, it moves and goes whole and undo brings it
back byte for byte, and the saved Document validates with the kit's registry
and draws the case's HTML. What it does not do:

| Id | Gap | Owner | Closes when |
|:---|:---|:---|:---|
| G-30 | Choosing a choice field's default writes it (`align: "start"`, `size: "default"`) instead of removing the key; only «Сбросить» removes it | ui-pro, sf-editor | a choice equal to the manifest's `default` removes the key |
| G-31 | Clearing a required data field (`author`, required by the type's `data_schema`) removes the key: nothing refuses or flags it, the Document turns invalid and the canvas draws nothing at all | ui-pro, sf-editor | a required field is marked, and clearing it is refused or flagged with the page still drawn |
| G-32 | A Document holding a type the host did not register opens and is kept unchanged, but the canvas draws nothing: the Framework's render refuses the whole Document on `type_unknown` | ui-pro, sf-editor (or the Framework's render, to agree) | the unknown block is drawn as a placeholder with its type and the rest of the page is drawn |
| G-33 | The kit's type manifest has no `catalogue` (label, group): the catalogue shows «Group sample» and the block «Quote» from the type name, with a missing-word warning for each | Framework, the block author kit | the kit's template and sample carry `catalogue` and its words |

## The scenarios on sf-editor 1.6.x (2026-12-01)

Moving the shell from `sf-editor` 1.2.0 (Pro) to the set's 1.6.3 turned 13
scenario checks red (Quality run 46712328334). None was an editor regression
of a settled behaviour; each was the driver or the shell lagging behind:

- **The Structure tab (S06, S08, S12, S15, S21 and their follow-ups).**
  `sf-tree` draws a branch's open/close toggle as the row's first button; the
  driver pressed it and folded the branch instead of choosing the block. It
  now presses the row's name, as a person does.
- **The right panel's tabs (S07, S18).** Four tabs (Параметры, Данные, JSON,
  HTML: 298 px) do not fit the 272 px panel, so `sf-tabs` folds the last three
  into «Ещё (3)». The driver opens «Ещё» and picks the tab there.
- **«Показать как» and two-way fields (S07, S21).** They are `sf-segmented`
  tracks (since set 1.1.0), which fold into their dropdown when the labels do
  not fit (C47); the driver reads and sets them as a track or through the
  dropdown.
- **No main landmark (S18, axe `landmark-one-main` and `region`).** Since
  `sf-editor` 1.2.1 the canvas draws the page embedded (ui-source #60): its
  main region is a marked div, not a `<main>`, so the host gives the main
  landmark. The shell said «no main landmark here»; `src/ui/index.html` now
  puts `sf-editor` in `<main>`.

Two checks stay red, both Framework parts outside every landmark; the
scenarios and `scripts/e2e-a11y.mjs` allow nothing (G-31 of 1.2.0), so they
are not listed as known:

| Id | Gap | Owner | Scenarios | Closes when |
|:---|:---|:---|:---|:---|
| G-34 | After «Ещё» of `sf-tabs` has opened once, the shared `sf-menu-context` (`data-sf-menu-shared`, at the end of `body`, `display: contents`) keeps `aria-label="Ещё"` on its host while closed; axe counts it as content outside a landmark (`region`). Without that attribute axe finds nothing | Framework (`sf-menu-context`, `core/js/menu-open.js`) | S18 «axe: the Data tab» | the closed shared menu carries no name outside a landmark |
| G-35 | On a narrow screen (400 % zoom) the inline text toolbar (`core/js/composition/inline-editor.mjs`) is shown while typing and is appended to `body`: a `role="toolbar"` outside every landmark (`region`) | Framework (Composition inline editor) | e2e-a11y «400 % zoom, typing» | the toolbar stands in a landmark, or the host can give it a place |
| G-43 | The own text of seven blocks is edited nowhere: the caption of a table, a figure and signatures, the title of an alert, a step and a card, the summary of details. `EditorModel.fields()` keeps a data field named `content`, `summary`, `title` or `caption` out of the panel as text typed on the canvas, and only `content` is typed there. The same rule hides such a field of a host's own type. Until 1.7.1 Enter on these blocks put an empty typing field in their place instead (repaired; the gap is what is left) | sf-editor, a behaviour change: the owner's decision | acceptance of the 1.7.1 repairs (ui-control `control/evidence/2026-12-08-editor-171-repairs-accept`, `probe/panel.mjs`) | the text is typed on the canvas at its own element, or the panel shows the field |

## What sf-editor 1.2.0 closed

Repinned 2026-11-05 to `pro-4032e9f6f316` (`sf-editor` 1.2.0, simai/ui-pro
4032e9f) over `ui-c759b3cb3e31` (`@simai-studio/ui@5.20261105.1314`):

- **G-20** mostly: the + and / catalogue are the library's one list of
  sections, opened in place with «Назад»; the + between sections opens on the
  sections, a text area's + and / open on Текст, a type stands in two
  sections (the button in Текст too), Формы is listed. What is left is in the
  table. The driver follows the new markup: a section is a row of the list,
  a type listed only by its variants is picked by its first one.
- **G-21**: «Сбросить» returns the variant's value (S06 passes).
- **G-42**: a site block's instance shows its author only the exposed
  parameters (S08 passes).
- The page panel: with nothing chosen, the right panel shows the page's
  settings (`page-settings`, slot `page`, events `page-change` and
  `page-action`); both launch modes give it the page's settings
  ([HOST-EMBED.md](HOST-EMBED.md)).

## What sf-editor 1.1.0 closed

Repinned 2026-11-04 to `pro-978d513cf4bf` (`sf-editor` 1.1.0, simai/ui-pro
978d513) over `ui-c3015f76bcc2` (`@simai-studio/ui@5.20261104.451`), the visual
parity pass:

- **G-20** in the library: one list of sections (Текст, Медиа, Элементы,
  Макет, Части страницы, Маркетинг, Данные), «Назад», variants as pictures,
  favourites above the sections, recent, and search over every section. The
  built-in Элементы and Макет types are there (button, icon button, label,
  icon, container, grid, empty space). The demo types sit in the groups
  `page-parts`, `marketing` and `data`. What is left is in the table.
- **G-21** mostly: the section has variants (soft, accent) and a value from
  one says so. The seeded hero and features sections are made from them.
- **G-36** for any type: a type's `parameter_defaults` print where a node sets
  nothing. The demo grids declare theirs (`{cols: 3, gap: 5}`), and the
  renderers' `grid()` workaround went.
- **G-39**: the paragraph's `lead` prints `text-large`; the hero's `text-2`
  went.
- **G-41**: the + catalogue stays within the window (S03 passes its picks).
- The section prints its own spacing and width; the seed's spacing on every
  section went, and the S06 and S12 differences it caused with it.
- The bar takes the host's controls in its `start` and `actions` slots and
  shows the page's name (`heading`); the shell's own strip went.

## What sf-editor 1.0.3 closed

Repinned 2026-11-04 to `pro-968c4f47c3b8` (`sf-editor` 1.0.3, simai/ui-pro
968c4f4) over `ui-eea8c0a97cc7` (`@simai-studio/ui@5.20261103.2154`):

- **G-36**: the phone's value is printed wherever a wider screen differs; S05
  and S06 pass their columns and modifier checks.
- **G-37**: the + catalogue is anchored to its button and stands beside it.
  What is left is its bottom edge (G-41).
- **G-38**: «Сделать блок из этого…» on a section keeps the section and offers
  «Секция · Фон». S08 passes whole.

G-40 was the driver's, not sf-editor's: sf-editor keeps what an author types
in an instance as `data.texts`, by part and as inline content, where the
prototype keeps `data.text`. The driver reads both, and types at the
instance's first line.

## What sf-editor 1.0.2 closed

Repinned 2026-11-04 to `pro-bff42cdcb4f4` (`sf-editor` 1.0.2) on the same
pair. Its fixes and the workarounds that went with them:

- **G-22**: a screen value equal to the type's default is kept for that screen
  (S06: the phone has 1, the desktop keeps 2).
- **G-24**: the split hero's empty `media` place draws the host's prompt
  («Картинка или видео»); a press opens the catalogue narrowed to that place,
  and the picked picture goes into it (S11).
- **G-27**: after «Изменить шаблон» the editor still draws; the shell's check of
  choosing a page is a plain check again.
- **G-28**: «Результат» opens on the first press; the driver's second press went.
- **G-29**: refused classes are named.
- **G-30**: ↓ on the canvas with nothing chosen chooses the first block.
- **G-31**: axe finds nothing in any state; `scripts/e2e-a11y.mjs` allows nothing.
- **G-32**: the gutter no longer covers a block's text; the driver presses the
  line's start.
- **G-33**: «Разделить на колонки» is one undo step. Checked as written: one
  Ctrl+Z on the canvas reverts the split. The dialog «Результат» gives the focus
  back to its button on the bar, where the editor's keys rest by design, so
  after reading the output the driver goes back to the page first, as a person
  would.
- **G-34**: a side drop from the library puts the block beside the other one,
  and a side drop inside a column adds a column (S05).
- **G-35**: on a phone and at 400 % zoom the page does not scroll sideways.

The four checks left unclassified by C2 were checked by hand:

- **S04** (the grip drag of a list) was the driver's: a list's own 20 px beside
  its items was stepped over, so the hover found an item. The driver now tries
  a block's start; S04 passes.
- **S01** (a click on a section's frame) is a difference of design: a section
  draws no padding unless a value or the theme gives one, so in the default
  theme its area fills it and there is no frame of its own to press; Esc or the
  path chooses it. Since the seeded sections set their spacing (the look of
  the page, 2026-11-04), the frame is there and S01 passes.
- **S03** stopped at G-37, **S08** at G-38 (both closed by 1.0.3).

## What sf-editor 1.0.0 closed (C2)

Repinned 2026-11-03 to `pro-c47fe37db37d` on `ui-b8e23367889f`. The one editor
replaced the Layout and Content modes, and with them:

- **G-15 to G-19** and their workarounds: the content's own sheet styles, the
  overlay parked while typing, the second-click listeners, one outlet per
  layout, two histories. A page is one Document; text areas are `layout.area`
  blocks, as many as it needs, and one undo serves typing and structure (S13).
- **G-05** (no properties panel), **G-08** (no Document operations, and
  `src/ui/document.ts`): sf-editor edits the Document and has its parameters panel.
- **G-03**: the page's root is `layout.regions`, its main region the page's
  `main` landmark; the shell has none of its own.
- **G-09 to G-12**, the overlay's: the overlay is not used.
- **G-14** and `src/ui/media.ts`: the one editor keeps no files (files are
  only in `sf-editor-content`, as the Framework's letter says).

## What `ui-a7c68408a293` and `larena-7bc706e9a07f` closed

Repinned 2026-11-01 from `ui-2194bce0e673` and `larena-5a2ae14a0ea0`.

- Plan step 1 arrived: `sf-composition-overlay` 1.3.0 draws the toolbar above
  the selected block with icon actions and keys, one + at the seam under the
  pointer, gliding moves and no script on scroll. The Layout mode uses it
  (`scripts/e2e-layout.mjs`).
- Plan step 2's inline component atom arrived (`content.heading` and
  `content.paragraph` 1.1.0, `sf-inline-editor` 1.2.0). The editor takes it
  with `sf-content-editor` (G-02); nothing here uses it yet.
- Still open on this pair, checked again: #59 (without the two rules of G-01
  each handle stands 15 px off its edge), #60 (`layout.page` still renders
  `<main>`), #61 (no stylesheet for `.sf-composition-columns` in the package).

## What `ui-3b75bb31a203` and `larena-68015a3b75a0` closed

Repinned 2026-11-01 from `ui-a7c68408a293` and `larena-7bc706e9a07f`.

- G-02 closed: plan step 5's `sf-content-editor` arrived in the `larena`
  package. The Content mode types in it, and `content.outlet` with
  `render(layout, {content})` puts the content in the layout.
- #59 to #63 are still open in simai/ui-source; their workarounds stay.

## What `larena-27366c53cfdf` closed

Repinned 2026-11-01 from `larena-68015a3b75a0`, on the same Framework pair.

- G-13 closed: `sf-content-editor` 1.0.1 writes a title edit to `data.title`,
  and its title is a textbox, not an `h1` (simai/ui-pro `c992336`, `4ac22ac`).
  The editor's guard and the a11y gate's allowance are gone;
  `scripts/e2e-content.mjs` checks that a typed title is saved and the page
  list follows it.

## What `ui-a823cf887c20` and `larena-779d07ef29e3` closed

Repinned 2026-11-01 from `ui-3b75bb31a203` and `larena-27366c53cfdf`.

- The owner's review of `sf-content-editor` 1.0.1 (simai/ui-pro `71b22c2`,
  1.1.0): the gutter stands outside the text, menus open at their trigger and
  the `/` menu at the caret, parameters go to the host's Properties panel
  (`parameters="host"`), and pictures can be dropped or pasted on the page.
- G-05 is closed for the Content mode: the right panel edits the chosen
  block's parameters. It stays open for the Layout mode.
- The editor keeps dropped and pasted pictures in IndexedDB (`ui-editor` /
  `media`, `src/ui/media.ts`); a picture outlives a reload in the editor and on
  the canvas. G-14 is new: the canvas draws them through a swap.
- Filed with the release: simai/ui-source #68 (`openFor` on a
  `display: contents` host anchors at 0,0; ui-pro anchors to the inner button),
  #69 (no menu offset: 4 px, not the specified 8), #70 (the Loader leaves
  elements in a closed `sf-popover` undefined; ui-pro renders the form on open)
  and #71 (G-14). #59 to #63 are still open; their workarounds stay.

## What `pro-1fcb47404ee8` closed

Repinned 2026-11-02 from `larena-f8939812c7f9`, with the Framework moved to
`ui-2d39b617a719`. The Pro package is now named `pro` (the owner's decision of
2026-11-02): its release and receipt come from `simai/ui-pro`, the page
declares `packages.pro` and the package is served from `pkg/pro/`. Released
`larena-<12>` ids above stay as they were.

- `sf-content-editor` 1.2.1 (simai/ui-pro `1a16a17`): steps take
  `sf-procedure`'s geometry, and the example names the 1.2 parameters.
- `sf-content-editor` 1.2.2 (simai/ui-pro `53b6aa6`), the owner's remarks on
  the docs example:
  - the + and the grip stand 4px outside a block's highlight, with their icons
    centred;
  - under 640px of sheet the + stands above the grip instead of going;
  - the quick toolbar covers no block's text;
  - the grip menu's keys are one size step smaller.

## What `larena-f8939812c7f9` closed

Repinned 2026-11-02 from `larena-86cd44526d9c`, with the Framework moved to
`ui-1232b187244c`, the pair that brings `content.file` 1.0.0.

- `sf-content-editor` 1.2.0 (simai/ui-pro `f893981`, the dispatcher's task):
  the File block. File is a kind in the + and / menus; an empty File block is
  the drop zone for any file; a document dropped on the page becomes a File
  block at the drop line; the block stores href, label, mime and size and draws
  the download-file row. The editor keeps the file in IndexedDB like a picture
  (G-14 covers file links too), and an empty File block outlives a reload as a
  note on the canvas.

## What `larena-86cd44526d9c` closed

Repinned 2026-11-01 from `larena-779d07ef29e3`, on the same Framework pair.

- `sf-content-editor` 1.1.1 (simai/ui-pro `86cd445`), the dispatcher's three
  small items on 1.1.0: Enter in the + menu search takes the first match and
  the new block keeps the focus; a kind is found by its English names in every
  language (`/div` in Russian); the gutter stands at a picture's top.
- Filed with it: simai/ui-source#72 (Enter in an `sf-context-menu` search field
  does nothing; ui-pro takes the first row meanwhile).
