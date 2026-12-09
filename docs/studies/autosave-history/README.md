# Study S2: autosave and client-side incremental history

The owner's question of 2026-12-10 (ui-control `board/decisions.md`): what
to keep while a page is edited, where, and how it meets save, refusal,
rights and other authors. The study for the owner is in Russian in
`index.html`, with a live behaviour prototype (`proto.js`).

Options: A, page copies (today's whole-document save plus a local copy);
B, an operation log addressed by block id, kept in the browser until the
server confirms it, sent as patches (or as the whole document to today's
port), replayed on a newer version by block id with last writer wins per
field, recommended; C, a CRDT (Yjs, Automerge).

B answers the backend data standard's open points (ui-control
`control/standards/backend-data`, MAPPING `h.autosave-history`, GAPS
`x.autosave-merge`, critics round 1 D3, D6, D7, D9): merge per field, last
writer wins, marked; id-guarded patch paths (`test` on the item id); one
revision per page, the language in the path; history coalescing declared
by the product. One history format for both.

Local page: laid beside the scenario stand as `studies/autosave-history/`,
using the stand's Framework (`../../scenarios/fw/`). Nothing in `package/`
changes before the owner's yes.
