# 1.13.0 item bar: both states

The set is pinned to GB33 (ui-87018fb0417e, core.runtime 1.88.0). The parts' bar
reads `Composition.slotItems` and `typeRun` (core.runtime 1.89.0) and is off on
a core without them. Two runs of the same build (8a281e2) on the scenario stand
(`site/scripts/scenarios.sh`, scenario «hand-text»), Chromium, Firefox and
WebKit, 1440 and 390 px wide.

- `off-gb33.mjs` / `off-gb33.json`, on the GB33 distr: no part's bar and no
  trailing +, the gear shows on the chosen tabs block, the phone keeps the
  block's actions, Shift+F10 stays on the canvas, Alt+↓ still moves the block,
  no page or console errors.
- `on-inplace.mjs` / `on-inplace.json`, on the inplace-c2 candidate: a press on
  a tab draws its bar and hides the gear; the trailing + adds a tab; Shift+F10
  puts the focus in the bar and Escape brings it back to the canvas; Alt+→
  moves the tab after its neighbour; in a new step's name Alt+↑ does not move
  it and Alt+Shift+↑ does; at 390 px the bar docks at the bottom in place of
  the block's actions.

Run: `STAND_URL=<the stand's address> node off-gb33.mjs` (and `on-inplace.mjs`).
