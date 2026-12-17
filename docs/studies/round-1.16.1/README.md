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

## Round 2 (desk return msg-2e0bc041, B1): the caret after an alignment change by keys

`table-keys.mjs` now also changes the column's alignment by keys (Shift+F10,
Tab to the alignment, an arrow), presses Escape, types a letter and checks
the caret is back where it stood and the letter lands there.

| build | result |
| --- | --- |
| 1.16.1 round 1 (b1161 of d148fae, `table-keys-1.16.1-r1-red.jsonl`) | red 6/6: the caret at the cell's start, the letter typed first |
| round 2 (b1161r2 of af4478e, `table-keys.jsonl`) | green 6/6, three engines, LTR and RTL, no console lines |

Cause: the saved caret was a DOM range; the alignment change redraws the
cell, so its nodes were gone. Now the caret is kept as an offset in the
cell's text (`textOffset`) and put back with `setCaret`, the pair the press
already uses.

On b1161r2 with GB35: units 236/0, first paint check and gate 0/0, probes
5/5, `round-1.15/table-align.mjs` 6/6, shell e2e (Chrome) 34/34, one-editor (Chrome) 125 steps.
