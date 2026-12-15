# Study: a page from parts, one part edited at a time (sf-editor 1.15.0)

The owner's decision of 2026-12-15 (through the coordinator, msg-b2657f8b and
msg-481e4d47): the page layout is assembled in settings from parts (header,
footer, content); the editor may show the whole page but edits one part at a
time, and no longer locks and labels blocks from the section or the site
(`inheritedBlocks`, deprecated in 1.14.0). The study for the owner is in
Russian in `index.html`, with a live behaviour prototype (`proto.js`).

The parts are Composition Regions 1.0.0 (`layout.regions` / `layout.region`,
GB33 `core/contracts/composition-regions-v1`): name, landmark, placement,
optional label, sticky, accepts and bounds, array order as reading order,
and a per-region digest from `describeRegions`.

Options: A, the whole page drawn, the current part outlined and editable,
the others dimmed with «Изменить <часть>» and a part switch above the page,
template editing as one case (recommended); B, only the current part on the
canvas; C, keep today's page / template pair and only drop the locked marks.

Already there: the document port 1.0.3 marks every region of the resolved
document (`extensions["simai:area"]`: origin level and ref, state inherited /
replaced / cleared, locked) and names the target's parents; the editor does
not read the marks yet. Gap, as an order to the Framework: opening the
origin level of a part from the page (the session is bound to one target)
and the right to save at each parent level; shared words for the landmarks;
and whether a page still replaces an inherited area under the part model.
The page's content is already the `main` landmark.

Local page: laid beside the scenario stand as `studies/page-parts/`, using
the stand's Framework (`../../scenarios/fw/`). Nothing in `package/` changes
before the owner's yes.
