# Round 1.16.5: a range that begins where a bold run begins

Desk note N5 on 1.16.4: a restored range that starts exactly at the start of
a bold run starts in the plain text before it.

## The cause

`textPoint` turns a text offset into a DOM point. At the boundary between two
text nodes it always took the end of the earlier node. For «Рас» + **шир** +
«енный», offset 3 became the end of «Рас», so a range 3>5 came back starting
outside the bold run.

## The fix

The start of a range (the lower of anchor and focus) now takes the start of
the later node at a boundary, and its end takes the end of the earlier node.
A caret (anchor equals focus) still takes the earlier node, as before. The
change is in `package/src/smart/editor/index.js`, in `textPoint` and
`setTextSelection`.

## The study

`bold-start.mjs` serves the long page's cell `rows.2.0` as «Рас» + **шир** +
«енный» by rewriting `documents.js` in the route. It asks for that file
uncompressed, because Firefox hands the route a zstd body.

- Ranges by keys: 3>5, 3>6, 5>3 and 6>3, plus a caret at 3>3.
- Each with the alignment kept and with it changed (the cell is redrawn).
- Shift+F10 opens the bar, Escape closes it, then a letter is typed.
- Passes when:
  - the offsets come back the same;
  - the restored start of a range is inside the bold run (a caret's is not);
  - a letter typed over a range is bold;
  - the console is clean.

```
STAND_URL=<the stand's origin>/scenarios-1165 node docs/studies/round-1.16.5/bold-start.mjs
```

## Results

| Build | Chromium | Firefox | WebKit |
|---|---|---|---|
| 1.16.4 (`bold-start-1.16.4-red.jsonl`) | 2/10 | 2/10 | 2/10 |
| 1.16.5 (`bold-start.jsonl`) | 10/10 | 10/10 | 10/10 |

- **On 1.16.4** every range case was red: its start came back in «Рас».
  Only the caret cases passed.
- **What was the same on both builds:** in all three engines the browser
  itself put the typed letter into the bold run on 1.16.4 too. So the visible
  typing result did not change. The difference is where the restored range
  starts, and with it any next action that reads the selection's start.
- **WebKit backward ranges (5>3, 6>3):** the browser's own selection before
  the bar started at the end of «Рас». 1.16.5 puts it back at the start of
  the bold run: the offsets are the same, the node is not.
- **Firefox caret at 3>3:** the browser placed the caret inside the bold
  run. Both builds put it back at the end of «Рас», so a letter typed there
  is plain. This is unchanged from 1.16.4.

## Other checks of the 1.16.5 build

- 1.16.4 `table-selection`: 12/12.
- 1.16.1 `table-keys`: all pass.
- Units: 238 pass, 0 fail, 3 skipped.
- First paint: clean.
- Browser probes: 5/5.
- Hygiene: ok.
