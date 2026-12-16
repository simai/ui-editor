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
