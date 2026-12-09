# Block editing standard: draft 1

Status: draft for the SIMAI Framework order. The owner agreed option B of
study S1 and added nesting (ui-control `board/decisions.md`): a block says
whether it holds other blocks, and if so where: the whole block, or a part of
it (a column, a card body, a card footer). Nothing here is released; names
are proposals for the Framework to settle.

Measured against the pair `ui-8c775096829b` (ui-source `ff9e7e1b5`): the
type manifest (`simai.composition.type-manifest` 1) and the editor manifest
fields (`key`, `plane`, `target`, `property {type, version}`, `constraints`,
`group`, `label_key`, ...). Property types in use there are `string`,
`integer`, `boolean`; slots exist on the block level (`slots.<name>
{min, max, types, categories, groups, label_key, empty_key}`) and the
renderer receives each slot's HTML as `slots.<name>`.

## 1. Goal

A block made by anyone (the Framework, a product, a third party) declares
what in it is editable and where it draws it. The editor, knowing nothing
else of the block, then edits it in place like a native one: types text,
adds, moves and removes list items, edits table cells, rows and columns, and
drops other blocks into the block's places. The block author writes no
editing code.

A block declares three things:

1. **Fields**: its data, by kind (section 2).
2. **Places**: whether it holds other blocks, where, and which (section 3).
3. **Marks**: where its renderer draws each field, item and place
   (section 4).

## 2. Field kinds

New `property.type` values for editor manifest fields, beside `string`,
`integer`, `boolean`. A field's `target` is its path in the node's `data`
(`plane: "data"`).

### 2.1 `text`

One run of text, edited in place.

```json
{"key": "heading", "plane": "data", "target": "heading",
 "property": {"type": "text", "version": 1},
 "constraints": {"inline": "plain", "max_length": 200, "required": false},
 "placeholder_key": "mail.steps.heading_placeholder"}
```

- `inline`: `plain` (a string) or `rich` (the Composition inline content,
  an array of inline nodes, as `content.paragraph` keeps it).
- Enter inside a `text` field does not make a new block; Enter at its end
  moves to the next field, or adds an item when the field is inside a list
  (2.2).

### 2.2 `list`

An array of items, each an object of fields.

```json
{"key": "items", "plane": "data", "target": "items",
 "property": {"type": "list", "version": 1},
 "constraints": {"min": 1, "max": 12},
 "item": {
   "fields": [
     {"key": "title", "property": {"type": "text", "version": 1}, "constraints": {"inline": "plain", "required": true}},
     {"key": "text", "property": {"type": "text", "version": 1}, "constraints": {"inline": "plain"}}
   ],
   "blank": {"title": "", "text": ""},
   "label_key": "mail.steps.item"
 }}
```

- Each stored item carries a stable `id` (the editor gives one to an item
  without it). History, merging and patches address items by this id
  (backend data standard D6), never by position alone.
- `blank` is the item added by Enter at the end of the last field of an
  item, or by the add control.
- `min` and `max` are kept by the editor: no removal below `min`, no
  addition above `max`.
- Item fields may be any kind, `list` and `table` included, to one level of
  nesting (a list in a list item, no deeper) in this version.

### 2.3 `table`

Rows of cells.

```json
{"key": "rows", "plane": "data", "target": "rows",
 "property": {"type": "table", "version": 1},
 "constraints": {"header": "first-row", "max_rows": 50, "max_columns": 8,
                 "cell": {"inline": "rich"}}}
```

- Stored as an array of rows, each an array of cells; a cell is `text`
  content of `cell.inline`. Rows carry no id in this version: tables are
  edited as a whole value in history and merging (a table edited by two
  people at once keeps the later table).
- `header`: `none`, `first-row`, `first-column`, `both`.
- Tab moves to the next cell; Enter in the last row adds a row; row and
  column controls add and remove within the limits.

### 2.4 Other fields

`string`, `integer`, `boolean` and choices stay as they are and are edited in
the panel. Any field of 2.1 to 2.3 that the renderer does not mark (4) is
edited in the panel too: an unmarked field is never lost, only not in place.

## 3. Places for other blocks

A block that holds no other blocks declares no places: `mode: "leaf"`, as
today. A block that holds blocks is `mode: "composite"` and declares each
place in `slots`. Three forms:

### 3.1 The whole block is the place

The block is a frame around its children (a section, a callout, a
details box).

```json
"slots": {"default": {"role": "body", "min": 0, "max": 20,
  "categories": ["content", "media"], "label_key": "x.callout.body"}}
```

`role: "body"` says the slot fills the block's main area; the editor
treats a drop anywhere on the block's empty area as a drop into it.

### 3.2 Named parts of the block

A card with a body and a footer; a hero with a media part and a text part.

```json
"slots": {
  "body":   {"min": 0, "max": 10, "categories": ["content"], "label_key": "x.card.body"},
  "footer": {"min": 0, "max": 3, "types": ["content.button", "content.link"], "label_key": "x.card.footer"}
}
```

This is today's form; what is new is the mark (4.3) and `role`.

### 3.3 A place in every item of a list (repeated places)

Columns, where each column holds blocks; tabs, where each tab holds blocks;
a list of cards, where each card has a body.

```json
"fields": [{"key": "columns", "plane": "data", "target": "columns",
  "property": {"type": "list", "version": 1},
  "constraints": {"min": 1, "max": 4},
  "item": {"fields": [{"key": "width", "property": {"type": "integer", "version": 1}}],
           "blank": {"width": 1},
           "slot": "column"}}]

"slots": {"column": {"repeat": "columns", "min": 0, "max": 20,
  "categories": ["content", "media", "data"], "label_key": "x.columns.column"}}
```

- `repeat` names the `list` field; the slot exists once per item.
- Stored in the node's `slots` under `<slot>@<item id>`:
  `"slots": {"column@c1": [ ... ], "column@c2": [ ... ]}`. The node stays one
  node; its children stay ordinary nodes with ids.
- Removing an item removes its place; its blocks are removed with it after
  the editor's confirmation when the place is not empty. Moving an item moves
  its place. Validation refuses a `<slot>@<id>` key with no such item.
- The renderer receives repeated places as `slots.column` = an object by item
  id: `{c1: "<html>", c2: "<html>"}`.

### 3.4 What a place accepts

As today, by `types`, `categories` and `groups`, plus:

- `accepts: "none" | "any"`: explicit forms; `none` is the same as no slot,
  for a block that wants to state it holds nothing.
- `exclude`: types refused (for example a column refusing `layout.columns`
  to stop columns inside columns).
- `depth`: the most levels of this block's own type inside itself (default
  1: a card holds no card unless it says so).

The catalogue shows in a place only what it accepts; a drop of anything else
is refused with the place's name.

## 4. Marks in the markup

The renderer adds data attributes; it does not draw editing controls. The
marks are only written when the renderer is called with `editing: true`;
the published HTML carries none.

### 4.1 Fields

`data-sf-field="<path>"` on the element whose text is the field's value.
The path is the field's `target`, with item positions for list items:
`heading`, `items.2.title`. The element holds only the value's text (rich
inline elements allowed for `inline: rich`), nothing else.

### 4.2 List items and tables

- `data-sf-item="<list path>.<index>"` on the element of one item (it
  contains the item's field marks). The editor puts the item controls (up,
  down, add, remove) beside it.
- `data-sf-table="<path>"` on the `table` element; its cells are found by
  row and column (`tr`, `th`, `td`), no mark per cell.

### 4.3 Places

`data-sf-slot="<slot>"` on the element that contains the slot's children,
or `data-sf-slot="<slot>@<item id>"` for a repeated place. The renderer puts
the slot's HTML inside it and nothing else. The editor draws the drop zone
and the empty-place prompt (`empty_key`) there.

## 5. The check

The Framework checks a block kit (in the kit's test and in the registry
build) and the editor checks again when it draws:

1. Every `text`, `list`, `table` field has at most one mark per value; an
   item field's marks sit inside its item's mark.
2. Every mark names a declared field, item or place; an unknown mark is an
   error (`mark_undeclared`).
3. A declared `list` or `table` without a mark is a warning
   (`field_unmarked`: panel only); a declared slot without a mark is an
   error (`slot_unmarked`: its children could not be shown).
4. A rendered field's text equals the stored value (no transformation the
   editor cannot write back); a mismatch is an error (`field_transformed`).
5. Repeated places: one `data-sf-slot` per item, keyed by the item id.

The check runs on the kit's sample data and on each `variant`.

## 6. Examples

### 6.1 Mail "Steps" (`mail.steps`)

Fields: `heading` (`text`, plain), `items` (`list`, min 1, max 12, item
fields `title` and `text`, both `text`). No places (`mode: leaf`).

```html
<section class="mail-steps" data-sf-composition-id="b1">
  <h3 data-sf-field="heading">Three steps to start</h3>
  <ol>
    <li data-sf-item="items.0"><b data-sf-field="items.0.title">Confirm the address</b>
      <span data-sf-field="items.0.text">by the link in the letter</span></li>
  </ol>
</section>
```

### 6.2 Table (`content.table`)

Fields: `caption` (`text`), `rows` (`table`, header `first-row`). Today's
`content.table` keeps `rows` already; only the field kind and the mark are
new.

```html
<figure data-sf-composition-id="b2">
  <table data-sf-table="rows"> ... </table>
  <figcaption data-sf-field="caption">Plans</figcaption>
</figure>
```

### 6.3 Card (`x.card`)

Fields: `title` (`text`). Places: `body` (content, max 10), `footer`
(buttons and links, max 3).

```html
<article class="card" data-sf-composition-id="k1">
  <h3 data-sf-field="title">Summer course</h3>
  <div data-sf-slot="body"> ...children... </div>
  <footer data-sf-slot="footer"> ...children... </footer>
</article>
```

### 6.4 Columns (`x.columns`)

Fields: `columns` (`list`, min 1, max 4, item field `width`, item slot
`column`). Places: `column` repeated over `columns`, refusing
`x.columns` inside (`exclude`).

```json
{"id": "cols1", "type": "x.columns",
 "data": {"columns": [{"id": "c1", "width": 2}, {"id": "c2", "width": 1}]},
 "slots": {"column@c1": [{"id": "p1", "type": "content.paragraph", "data": {"content": []}}],
           "column@c2": []}}
```

```html
<div class="grid" data-sf-composition-id="cols1">
  <div data-sf-item="columns.0" data-sf-slot="column@c1"> ...children... </div>
  <div data-sf-item="columns.1" data-sf-slot="column@c2"> ...children... </div>
</div>
```

The item and its place may share one element, as here: the item controls
then move and remove the column with its blocks.

## 7. What the editor does with it

One generic layer, the same for every block: makes marked fields editable in
place and writes them back by path; draws item controls and table controls;
keeps `min`, `max` and limits; draws drop zones in marked places and accepts
only what the place accepts; leaves unmarked fields to the panel. The
behaviour is shown by the S1 prototype (`proto.js`) for fields, lists and
tables; places use the editor's existing slot handling.

## 8. Open points for the Framework

1. The names: `text`, `list`, `table`, `role`, `repeat`, `accepts`,
   `exclude`, `depth`, the `@` key form, the `data-sf-*` attribute names.
2. Whether `content.table` moves to the `table` field kind in a minor
   version of its manifest, and `content.list` stays a composite of
   list-item nodes (it is native already).
3. The port node limit (200) is unaffected: list items, table cells and
   repeated places add no nodes; only blocks dropped into places are nodes.
4. The block author guide (the set's docs) is written from this standard
   once the Framework names are settled.
