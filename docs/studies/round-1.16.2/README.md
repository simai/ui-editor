# sf-editor 1.16.2: the Firefox and WebKit reds of the screen's e2e

The coordinator's round after 1.16.1: the reds that
`docs/studies/round-1.15/shell-e2e.md` found in Firefox and WebKit, the same
on the committed 1.13.0 build. Everything over GB35, the screen's dist
swapped to the set's build (see `package/README.md`).

## What each red was

| red | cause | fix |
| --- | --- | --- |
| WebKit shell: typing in the template's footer lost (2 of 34) | a press on a part that becomes the edited one put the caret into the main part's lock mark («Содержимое») after the redraw | the editor holds the caret where the press landed until the pointer is up (`holdCaret`) |
| WebKit one-editor S06, S11: page error `ResizeObserver loop completed` | the editor's toolbar observer placed the toolbar inside its own callback, changing the size it watches; not sf-tabs | the callback places it in the next frame, as the page observer already did |
| Firefox one-editor S05 | passes alone; the driver read the «Результат» dialog after a fixed 400 ms | the driver polls for the dialog (up to 3 s) |
| Firefox one-editor S15 | headless Firefox on macOS does not Tab out of the last text field | the driver blurs the field when Tab left it focused |

## Red and green

| build | Chrome | Firefox | WebKit |
| --- | --- | --- | --- |
| 1.13.0, 1.15.0 (round-1.15/shell-e2e.md) | shell 34/34, one 125 | shell 34/34, one S05 S15 red | shell 32/34, one S06 S11 red |
| 1.16.1 (b1161, f94c71a) | shell 34/34, one 125 | shell 34/34, one 125 (S05 and S15 are flaky: green this run) | shell 32/34 (template footer typing), one S06 S11 red (ResizeObserver) |
| 1.16.2 (b1162, d32f1fa, with 1.16.0 round 2) | shell 34/34, one 125 | shell 34/34, one 125 | shell 34/34, one 125 |

On b1162 also: first paint check and gate 0/0, browser probes 5/5.

## What is left: sf-drawer (a Framework part)

`round-1.16/levels-save.mjs` on b1162 (`levels-save.jsonl`): all 21 cases
behave as asked; 2 WebKit runs still carry the console error `ResizeObserver
loop completed`. `ro-webkit.mjs` tags every observer and lists those that
fired with the error: the editor's page observer (already deferred to the
next frame) and sf-drawer's edge observer, whose callback runs
`onPanelScroll()` and `placeCloseOnAxis()` in the same frame. With the
drawer as shipped 3 of 20 WebKit runs raise the error; with that callback
deferred to the next frame (`DRAWER_RAF=1`) 0 of 20. The fix belongs to
sf-drawer in the Framework: the coordinator answered that sf-drawer 1.22.7
(desk-accepted, with the train for the next pair) defers exactly this
observer; the WebKit red on the levels flow should go once the set pins the
pair that carries it.
