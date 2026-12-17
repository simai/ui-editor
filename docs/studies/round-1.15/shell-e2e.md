# The screen's end-to-end checks over sf-editor 1.15.0

The train stopped the 1.15.0 release (msg-240b53a6): `scripts/e2e-shell.mjs`
and one-editor S09 still pressed «Изменить шаблон», which 1.15.0 replaced with
the part switch. The driver (`scripts/one-editor/component.mjs`) now opens the
template as 1.15.0 does, a press on the dimmed part, and closes it through the
part switch back on «Содержимое»; for a build without the part switch it keeps
the bar button. S09 checks what the prototype and the component share: the
template is dimmed and locked on the page, its own edit says it reaches every
page, the footer is typed in there and the page is not, «Готово» locks it
again. `--engine firefox|webkit` runs the same checks in Playwright's builds.

Run: the screen built (`node scripts/build-ui.mjs`), the b1150 build of
335e41d (package as at ea4b892) at `dist/pkg/editor/smart`, GB35 at `dist/fw`.

| check | Chrome | Firefox | WebKit |
| --- | --- | --- | --- |
| e2e-shell, 1.15.0 | 34/34 | 34/34 | 32/34 |
| e2e-one-editor, 1.15.0 | 125 steps, 0 failed | 2 failed (S05, S15) | 2 failed (S06, S11: ResizeObserver page error) |
| e2e-one-editor --target prototype | 146 steps, 0 failed | - | - |
| e2e-shell, committed 1.13.0 | - | - | 32/34, the same two |
| e2e-one-editor, committed 1.13.0 | - | 2 failed (S05, S15) | 1 failed (S06, ResizeObserver) |

Chrome, the engine the train and CI run, is green. The Firefox and WebKit reds
are the same on the committed 1.13.0 build, so 1.15.0 brings none of them;
the screen's checks had not been run in those engines before:

- WebKit, shell: text typed in the footer in the template's edit does not
  reach the page (with the old bar button on 1.13.0 too).
- Firefox: S05 «Результат» does not open the dialog; S15 the unknown class is
  not reported.
- WebKit: «ResizeObserver loop completed with undelivered notifications» as a
  page error in S06 (and S11 in one run).
