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

## Round 2

The desk returned round 1 on one visible change against the browser (B1).
At 1440 LTR, Firefox keeps the lower end of a range at the end of the bold
run (6>8, a drag 6>9 or 9>6) inside the bold node. A letter typed without the
bar is bold there. Round 1 moved that end to the start of the plain run, so
the same letter typed after Shift+F10 and Escape was plain. At 390 and in RTL
the same Firefox holds that end in the plain node. No fixed side rule matches
the browser in every layout.

### The fix (round 2)

When the table bar opens, it records which side of a run boundary each end
of the selection sat on, as well as its text offset. The test
(`leansForward`): a point at the start of a text node, or before a child of
an element, sits at the start of the later run. Escape puts each end back on
that side, and a caret the same way, which also closes the desk's N3. A
selection the bar did not record keeps the round 1 rule.

### The study: `bold-sides.mjs`

The measure is the browser. Each case runs twice on fresh loads:

1. the selection, then a letter;
2. the same selection, then Shift+F10, Escape (with the bar unchanged, or
   after an alignment change that redraws the cell), then the same letter.

A case passes when:

- the selection is the same in both loads (offsets and DOM side);
- Escape gives the same offsets back;
- the cell's HTML after the letter is identical in both loads;
- the console has nothing except the known WebKit `ResizeObserver loop` line
  from sf-drawer, which is counted apart.

The arrows are measured per load: the study checks which one steps +1, as the
desk does. Each selection starts from a point inside a run, never on a
boundary.

**Cases.** The cell is «Рас» + **шир** + «енный», with boundaries at 3 and 6.

- By keys: 3>5, 5>3, 1>3, 3>1, 3>6, 6>3, 4>6, 6>4, 6>8, 8>6, and carets at
  3 and 6.
- By a real mouse drag: 3>5, 5>3, 6>9, 9>6, 1>6, 6>1.
- In each of 1440 and 390 wide, and LTR and RTL page.

**Coverage.** Every engine saw ends at all four sides of a boundary: end of
the plain run, start of bold, end of bold, start of the plain run.

### Results

| Build | Chromium | Firefox | WebKit |
|---|---|---|---|
| 1.16.5 round 1 (`bold-sides-1.16.5-r1.jsonl`) | 144/144 | 132/144 | 144/144 |
| 1.16.5 round 2 (`bold-sides.jsonl`) | 144/144 | 144/144 | 144/144 |

- **Round 1 in Firefox: 12 red.** The typed letter differed from the browser
  in two places:
  - the desk's B1, a drag 6>9 or 9>6 at 1440 LTR;
  - a caret at 6 (N3), at 1440 and 390, LTR and RTL.
- **Round 2: none red.**
- **WebKit:** the sf-drawer line appeared in 36 of 144 records on round 2 and
  in 46 on round 1. It is fixed in sf-drawer 1.22.7, which comes with the
  next Framework pair.

### Other checks of the round 2 build (4bbc646)

- 1.16.4 `table-selection`: 12/12.
- 1.16.1 `table-keys`: all pass.
- Units: 238 pass, 0 fail, 3 skipped.
- First paint: clean.
- Browser probes: 5/5.

`bold-start.mjs` from round 1 is superseded. It measured round 1's fixed
rule, not the browser.
