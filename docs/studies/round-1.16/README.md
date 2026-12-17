# Round 1.16: a part is edited where it is stored (simai.document-port 1.1.0)

Owner yes 2026-12-16 (q-39185304b9, «как в исследовании»); the port edition
accepted by the desk in round 2 (ui-source 94ce2e7ad, candidate for the next
Framework pair). Stand scenario `levels` (site/scenarios), its host keeps the
page, its section and the site apart and answers `document.open-level`.

`levels.mjs` drives it in chromium, firefox and webkit over three choices;
`levels.jsonl` is the run on stand `scenarios-1160` (GB35 distr), the
screenshots are chromium's.

- Default: the parts menu says the section's menu is changed in the section by
  «Редактор раздела» (off) and offers «Заменить только для этой страницы»
  under the header and the footer. A press on the header opens it at the site
  with «Изменения появятся на всех страницах с этой частью: 12.» and the badge
  «страниц: 12»; typing saves at the site (revision 40 → 41) while the page
  stays at 7 and holds only `main`; leaving draws the page with the new header.
  Replacing the footer saves the page (7 → 8) holding `main` and `footer`; the
  site is untouched.
- `reader`: the site is not the reader's to change: the header and the footer
  are off («меняется на сайте · Администратор сайта»), the panel says it in full
  and links to the host's own editor (`/stand/site-layout/`, a path on the
  host); the replacement stays offered.
- `preset`: the host refuses the site level `level-not-editable`; the editor
  says «Шапка» здесь не правится: эту часть меняют не в редакторе. and shows
  the link.

No page errors in any engine; webkit reports one benign ResizeObserver loop
notice in `reader`.

## sf-editor-mode-change

`mode.mjs` on the stand scenario `parts` (template choice) in three engines, `mode.jsonl`: nothing on first draw; `{mode: template, part: header}` when the header becomes the part, nothing when the footer follows (still template), `{mode: page, part: main}` back; the same through edit-template on and off and a press on the footer. The event agrees with the root class every time. No page errors.

## Table alignment from 1.15.0

The 1.15.0 fix (sf-segmented, C211) merged in fc46905; `../round-1.15/table-align.mjs` on the 1.16.0 stand: `table-align.jsonl`, Chromium, Firefox, WebKit × LTR/RTL 6/6 green, no console line.

## Round 2: a part's edit at its level when the save does not go through (desk return msg-9b52c2d7, B1)

`levels-save.mjs` on the `levels` scenario, three engines, seven cases: the
site header is opened at the site and typed in; the level's next
`document.save` answers once as the case says, then the stand's host answers
again. Cases: conflict then «Оставить мои»; conflict then «Взять сохранённую»;
refused then «Сохранить ещё раз»; unavailable (the session retries on its
own); and a leave within 0.8 s of typing with the save applied, refused or
unavailable.

| build | green |
| --- | --- |
| 1.16.0 head 1a2a8e6 (`levels-save-1.16.0-red.jsonl`) | 3/21 (only the fast leave whose save is applied) |
| round 2 (`levels-save.jsonl`, build of 5031c73) | 20/21; all 21 behave as asked, the one red is WebKit's console `ResizeObserver loop completed` from the toolbar's observer, the known WebKit red that 1.16.2 fixes (an earlier run of the same code: 21/21) |

On 1.16.0 the conflict and retry buttons acted on the page, the part stayed
stuck in conflict or refusal; an unavailable or fast leave closed the part,
dropped the edit and the line said «Сохранено».

## Round 2: mode-change and the root class (desk note)

`mode.mjs` now records `rootAtEvent`, whether the root carries
`sf-editor--template` when a listener hears the event. On 1.16.0
(`mode-1.16.0-red.jsonl`) it disagrees in all 15 events (5 per engine); on
round 2 (`mode-r2.jsonl`) it agrees in all 15, the events themselves
unchanged (none on first draw, none within a mode).

## Round 2: the whole set on the build of 5031c73 (GB35)

Units 236/0; first paint check and gate 0/0; browser probes 5/5; `levels.mjs`
green; shell e2e Chrome 34/34, Firefox 34/34, WebKit 32/34 (the two template
footer typing reds that are the same on 1.13.0 and fixed in 1.16.2);
one-editor (Chrome) 125 steps.
