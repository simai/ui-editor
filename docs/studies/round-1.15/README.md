# Round 1.15.0: a page from parts, one part edited at a time

The owner's decision of 2026-12-15 (option A of `docs/studies/page-parts`,
taken by recommendation, q-407a6828a4; the coordinator's go of msg-687fa4a3).

Evidence on the local GB33 stand (`scenarios-1150`, the scenario
`?s=parts`, with levels and `&opt=template` without them):

- `parts.mjs` — the run: a page of parts set on the editor, with and
  without the document port's area marks, in Chromium, Firefox and WebKit
  (`STAND_URL=<stand> node parts.mjs`, Playwright).
- `parts.jsonl` — six runs, no errors: the switch names the part; the dimmed
  parts are named in their corner (with where they come from when marked);
  the menu lists the parts with the site's and the section's off and said; a
  press on the footer makes it the part and chooses its block; typing there
  goes out as change with scope template (no marks) or page (marked as the
  page's) and part footer; a block of another part offers «Изменить
  содержимое» in the panel; a press on the site's header says where it is
  changed and does not switch.
- `parts.png` — the levels scenario after a press on the footer.

Checks of the round: units 223/0; first paint check 0 and gate 0 (the bar's
part switch in place of «Изменить шаблон», snapshots retaken); the set's
browser probes 5/5 (flows, host gaps and parity follow the part model).
