# sf-editor 1.16.4: a selected range kept through the table bar

Desk note on 1.16.1 round 2: with a range selected in a table cell, Escape
from the table bar put back only the selection's start.

Fix: `focusTableBar` keeps the selection's anchor and focus as text offsets in
the cell; Escape puts the range back with its direction
(`setTextSelection`, the same text walk as `setCaret`), a caret alone as
before. The offsets survive an alignment change that redraws the cell.

## Red and green

`table-selection.mjs`: two letters selected back from the end of a cell,
Shift+F10, then Escape (with the alignment unchanged, or changed by Tab and an
arrow); the selection must come back as it was, anchor and focus, and a letter
then replaces the selected text. Three engines x LTR/RTL x alignment
unchanged/changed. Fails on any console warning or error.

| build | result |
| --- | --- |
| 1.16.1 round 2 (b1161r2 of af4478e, `table-selection-1.16.1-r2-red.jsonl`) | red 12/12: only the caret comes back, at the focus end; the letter is added, nothing replaced |
| 1.16.4 (b1164 of 4bdd01f, `table-selection.jsonl`) | all 12 behave as asked; 11/12 green, the one red is WebKit RTL's console `ResizeObserver loop completed` |

The WebKit console red is sf-drawer's edge observer, as in round-1.16.2: on
this table flow (WebKit RTL, alignment change, Escape, typing) the observers
fired with the error were sf-drawer's edge observer and the editor's page
observer (already deferred); 2 errors in 12 runs as shipped, 0 in 20 with the
drawer's callback deferred to the next frame. Fixed in sf-drawer 1.22.7
(next pair).

On b1164 with GB35: units 237/0, first paint check and gate 0/0, probes 5/5,
`round-1.16.1/table-keys.mjs` 5/6 (all six behave; the red is the same WebKit
RTL console error), `round-1.16/levels-save.mjs` all 27 behave (24/27 green,
three WebKit runs with the same console error), shell e2e 34/34 in Chrome,
Firefox and WebKit, one-editor (Chrome) 125 steps.
