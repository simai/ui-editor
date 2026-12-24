# Round 1.17: the editor's keys in SF.shortcuts

Owner decision 2026-12-10: the Framework holds one registry of keyboard
shortcuts, and the editor moves to it from its own table. `SF.shortcuts` is in
core since core.runtime 1.82.0, so in the pinned pair `ui-ed1ebcc48f9f`.

## What moved, what stayed

- **Moved:** fourteen actions, registered as `editor.<action>` in the
  `component` scope of the editor's element, with their names and the group
  «Page editor» in the editor's language. The list is `ACTIONS` in
  `js/keymap.mjs`; menus and titles read `KEYMAP` of the same file.
- **Stayed in the editor:** arrows, Enter, Escape, Shift+F10 and the menu key.
  The standard calls them navigation, not shortcuts
  (foundation-keyboard-shortcuts.md, rule 1).
- **Gone:** the editor's own matching of keys, and a second table of key glyphs
  in the titles of a part's buttons.

The registry listens on the document, after the text being typed has heard the
key, and the browser's own undo would run first there. So the editor hands a key
of its own to `SF.shortcuts.handle(event)` on the way in. The registry decides
who runs, and its document listener then finds the key taken.

## The study

`keys.mjs` presses every key in every place of the focus: a chosen block, a part
of a block, typed text, a table cell, a panel's field, the grip. Each case is a
fresh load. It runs on Chromium, Firefox and WebKit, as a Mac and as Windows
(`navigator.platform` set, keys with Control). The Russian and QWERTZ cases are
dispatched events: the test machine has no such layout.

| Build | Chromium | Firefox | WebKit |
|---|---|---|---|
| 1.16.5, as it was | 84/84 | 84/84 | 84/84 |
| 1.17.0 | 86/86 | 86/86 | 86/86 |

The two more on 1.17.0 are the registry's own case, once per platform: fourteen
named entries, no conflict, the page's own mod+z not run inside the editor and
run outside it, no entry left after the editor is removed, all back when it
returns.

The page after the keys is the same on both builds in every case but these:

| Case | 1.16.5 | 1.17.0 |
|---|---|---|
| Ctrl/⌘+Z, Ctrl/⌘+D when the key prints a Cyrillic letter | not heard | undo, duplicate |
| Alt+↑↓ on the grip | the block moves two places | one place |
| Shift+Backspace on a chosen block | removes it | nothing |

The last one is the Framework's rule: a combination is exact. By the same rule
Control is no longer ⌘ on a Mac; no case here presses it.

## Other checks (build of f19b327)

- Units: 239 pass, 0 fail, 3 skipped. First paint clean. Browser probes 5/5.
- Shell e2e: 34/34 in Chrome, Firefox and WebKit. One editor: 125 steps.

Not covered: two editors on one page, the help sheet drawn, phone width.
