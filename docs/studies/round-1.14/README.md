# sf-editor 1.14.0: a table's value per column

The Framework order of 2026-12-12 (content.table `align` and `widths`, each
with `each: "column"`, core.runtime 1.88.0, in GB33 `ui-87018fb0417e`):
the editor edits both per column, with the table.

- **Align** in the table bar, for the column with the caret: three icons,
  the chosen one pressed (`aria-pressed`). They are named by the side the
  reader sees: right to left, start is the right edge.
- **Widths** in the settings panel: one weight per column (1 to 100),
  each named by its column. While unset the fields are empty and show the
  equal share. Setting one fills the others with that share, and reset
  takes them all out.
- Neither is a single value in the panel nor in the gear (core
  `gearFields`).
- A column added takes the values of the column beside it, and a removed
  column takes its own along. So the widths always count the columns
  (`table_widths_count`).

![The table bar with the column aligned to the end, and the widths in the panel](table-columns.png)

## Run

`table-columns.mjs` runs on a scenario stand over GB33. It uses the stand's
«long» page with table m24, in Chromium, Firefox and WebKit, at 1440 px,
left to right and right to left:

```
STAND_URL=<stand> node table-columns.mjs
```

`table-columns.jsonl` is the run on 1.14.0. Each line records:
- the bar's three icons and their names;
- `align` after «end» (`["start","end","start"]`), with the caret kept in its cell and the cell drawn `text-end`;
- the column added after it taking «end»;
- four width fields showing 25;
- `widths` `[70,25,25,25]` after 70 typed in the first;
- reset offered;
- nothing of either in the gear;
- the page valid;
- no page error or missing word.

Units cover the helpers (`readColumns`, `shiftColumns`, `columnValue`,
`columnBlank`) and the model: columnValues, setColumnValue,
resetColumnValues, and the shift on column-after and column-remove, with
undo.
