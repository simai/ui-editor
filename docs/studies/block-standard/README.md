# Study S1: one block standard for in-place editing

The owner's question of 2026-12-10 (ui-control `board/decisions.md`, items
1 and 3): can one standard let any block, the set's own or a third party's,
be edited in the editor like a native one, lists, tables and any data inside
a block included, in the most natural in-place way?

The study for the owner is in Russian in `index.html`, with a live
behaviour prototype (`proto.js`): the mail "Steps" block and a table edited in
place by one generic layer that reads only the block's field declaration and
the marks its renderer leaves in the HTML.

Options: A, every repeated part is a child node (as the Framework list);
B, block data with declared field kinds (text, list, table) and marks in the
markup (`data-sf-field`, `data-sf-item`, `data-sf-table`), recommended;
C, blocks only composed of native blocks (as site blocks). B needs new field
kinds and mark rules in the SIMAI Framework standard first; nothing in
`package/` changes before the owner's yes.

Local page: laid beside the scenario stand as `studies/block-standard/`, using
the stand's Framework (`../../scenarios/fw/`).

The owner agreed option B and added nesting (a block declares whether it
holds other blocks, the whole block or named parts, and which).
`STANDARD.md` is the draft of the Framework standard from that decision:
field kinds, places (whole, named, repeated per list item), marks, the check,
and examples (mail Steps, table, card, columns).
