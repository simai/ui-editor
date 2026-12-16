# sf-editor 1.16.1: the table bar by keyboard

Desk note 1 on round 2 of 1.13.1-1.15.0: no key led from a table cell to the
table bar. Now Shift+F10 or the menu key in a cell puts the focus on the bar's
first button, as for a part's bar; ← → (mirrored right to left), Home and End
walk the buttons as one toolbar stop; Tab goes on to the alignment
(sf-segmented, a stop of its own); Escape puts the caret back where it stood.

`table-keys.mjs` (`STAND_URL=<stand> node table-keys.mjs`, Playwright):
Chromium, Firefox, WebKit x LTR/RTL. It fails on any console warning or error.

- `table-keys.jsonl`, the 1.16.1 stand: 6/6 green - Shift+F10 on «Строка выше»,
  the next arrow on «Строка ниже», End on «Удалить столбец», Home back, Tab on
  the alignment, Shift+Tab back, Escape in the same cell with the caret at the
  same offset, Enter on «Строка выше» adds one row and the caret is in a cell,
  undo takes it back; no console line.
- `table-keys-1.16.0-mutant.jsonl`, the same script on the 1.16.0 stand: 6/6
  red, Shift+F10 leaves the focus in the cell.
