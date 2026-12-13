// sf-editor 1.10.0: fields edited in place by the block standard
// (core.runtime 1.81.0). One test per kind: a text (plain with new lines,
// rich), a table (cells, rows, columns within limits), a list (add, remove,
// move), a drawn text with no renderer on the site; and the marks the
// editor reads from the Framework's drawing for editing.
import assert from "node:assert/strict";
import test from "node:test";
import Composition from "../src/core/js/composition/index.mjs";
import {EditorModel, emptyDocument} from "../src/smart/editor/js/model.mjs";
import {blankValue, editList, editTable, fieldAtPath, inPlaceFields, pathParts, readPath, writePath} from "../src/smart/editor/js/fields.mjs";

const modelWith = (type) => {
    const model = new EditorModel({document: emptyDocument("page"), now: () => 0});
    model.select("p1");
    const made = model.insert({type});
    assert.equal(made.ok, true, `${type} is inserted`);
    return {model, id: made.id};
};

test("1.10.0 fields: paths are read and written without touching what is beside them", () => {
    assert.deepEqual(pathParts("items.2.title"), ["items", 2, "title"]);
    const data = {rows: [[["a"], ["b"]], [["c"], ["d"]]], caption: []};
    const next = writePath(data, "rows.1.0", [{type: "text", value: "x"}]);
    assert.deepEqual(readPath(next, "rows.1.0"), [{type: "text", value: "x"}]);
    assert.deepEqual(readPath(data, "rows.1.0"), ["c"], "the old value is not changed");
    assert.equal(next.rows[0], data.rows[0], "rows off the path are shared");
});

test("1.10.0 fields: a table is edited in place: cells, rows and columns within its limits", () => {
    const {model, id} = modelWith("content.table");
    const rows = model.node(id).data.rows;
    assert.equal(rows.length, 2, "a new table starts two by two");
    assert.equal(rows[0].length, 2);
    assert.equal(model.fieldAt(id, "rows").kind, "table");
    assert.equal(model.fieldAt(id, "rows.1.0").kind, "cell");
    assert.equal(model.fields(id).some((field) => field.target === "rows"), false, "the table is not in the panel");

    assert.equal(model.setField(id, "rows.0.1", [{type: "text", value: "Цена"}]).ok, true);
    assert.deepEqual(model.node(id).data.rows[0][1], [{type: "text", value: "Цена"}]);
    assert.equal(model.editTableField(id, "rows", {op: "row-after", row: 1}).ok, true);
    assert.equal(model.node(id).data.rows.length, 3);
    assert.equal(model.editTableField(id, "rows", {op: "column-before", column: 0}).ok, true);
    assert.equal(model.node(id).data.rows.every((row) => row.length === 3), true, "every row gets the new column");
    assert.deepEqual(model.node(id).data.rows[0][2], [{type: "text", value: "Цена"}], "the typed cell moves with its column");
    assert.equal(model.editTableField(id, "rows", {op: "column-remove", column: 0}).ok, true);
    assert.equal(model.editTableField(id, "rows", {op: "row-remove", row: 2}).ok, true);
    assert.deepEqual(model.node(id).data.rows.map((row) => row.length), [2, 2]);
    model.undo();
    assert.equal(model.node(id).data.rows.length, 3, "one undo step per table edit");

    const field = model.fieldAt(id, "rows").field;
    assert.equal(editTable(field, [[[]]], {op: "row-remove", row: 0}).refused, "min_rows");
    assert.equal(editTable(field, [[[]]], {op: "column-remove", column: 0}).refused, "min_columns");
    assert.equal(editTable({...field, constraints: {...field.constraints, max_columns: 1}}, [[[]]], {op: "column-after"}).refused, "max_columns");
    assert.equal(model.editTableField(id, "rows", {op: "row-remove", row: 0}).ok, true);
    assert.equal(model.editTableField(id, "rows", {op: "row-remove", row: 0}).ok, true);
    const refused = model.editTableField(id, "rows", {op: "row-remove", row: 0});
    assert.deepEqual(refused, {ok: false, reason: "table-min_rows"}, "the last row stays");
    assert.equal(model.valid, true);
});

test("1.10.0 fields: code is one plain text with new lines and tabs kept", () => {
    const {model, id} = modelWith("content.code");
    assert.equal(model.fieldAt(id, "code").kind, "text-run");
    assert.equal(model.fields(id).some((field) => field.target === "code"), false, "code is typed on the canvas, not in the panel");
    assert.equal(model.setField(id, "code", "const a = 1;\n\tconst b = 2;").ok, true);
    assert.equal(model.node(id).data.code, "const a = 1;\n\tconst b = 2;");
    model.setField(id, "code", "const a = 1;\n\tconst b = 2;\n");
    model.setField(id, "code", "const a = 1;\n\tconst b = 2;\nx");
    model.undo();
    assert.equal(model.node(id).data.code, "", "a run of typing (no pause) is one undo step");
});

test("1.10.0 fields: a single-line plain text takes no line break; a rich text keeps inline content", () => {
    const field = {key: "label", target: "label", plane: "data", property: {type: "text", version: 1}, constraints: {inline: "plain", enter: "next", max_length: 5}};
    const fields = inPlaceFields({fields: [field]});
    assert.equal(fieldAtPath(fields, "label").kind, "text-run");
    assert.equal(fieldAtPath(fields, "label.0"), null, "a text has no inner path");
    const {model, id} = modelWith("content.table");
    assert.equal(model.setField(id, "caption", [{type: "text", value: "Тарифы"}]).ok, true);
    assert.deepEqual(model.node(id).data.caption, [{type: "text", value: "Тарифы"}]);
});

test("1.10.0 fields: a list's items are added, moved and removed within min and max", () => {
    const field = {key: "items", target: "items", plane: "data", property: {type: "list", version: 1}, constraints: {min: 1, max: 3}, item: {fields: [{key: "title", target: "title", plane: "data", property: {type: "text", version: 1}, constraints: {inline: "plain"}}], blank: {title: ""}}};
    let id = 0;
    const makeId = () => `n${(id += 1)}`;
    const one = editList(field, [{id: "a", title: "A"}], {op: "add", index: 0}, makeId);
    assert.equal(one.items.length, 2);
    assert.equal(one.items[1].id, "n1", "items that carry ids get one");
    assert.equal(one.index, 1);
    const moved = editList(field, one.items, {op: "move", index: 1, to: 0});
    assert.equal(moved.items[0].id, "n1");
    assert.equal(editList(field, [{}, {}, {}], {op: "add", index: 2}, makeId).refused, "max");
    assert.equal(editList(field, [{}], {op: "remove", index: 0}).refused, "min");
    const fields = inPlaceFields({fields: [field]});
    assert.equal(fieldAtPath(fields, "items.2.title").kind, "text-run");
    assert.equal(fieldAtPath(fields, "items.2").kind, "item");
    assert.equal(fieldAtPath(fields, "items.2.nothing"), null);
});

test("1.10.0 fields: a formula with no renderer on the site is drawn as its source, marked to be typed; the page never stops", async () => {
    const {model, id} = modelWith("content.math");
    assert.equal(model.setField(id, "source", "E = mc^2").ok, true);
    const result = await Composition.render(model.toJSON(), {registry: model.canvasRegistry, preview: true, options: {embedded: true, unknown: "placeholder", editing: true, editorManifests: model.editorManifests}});
    assert.ok(result.html, JSON.stringify(result.diagnostics));
    assert.equal((result.diagnostics ?? []).some((entry) => entry.code === "renderer_unavailable"), false);
    assert.match(result.html, new RegExp(`data-sf-composition-id="${id}"[^>]*data-sf-editor-drawn="content.math"`, "u"));
    assert.match(result.html, /<pre data-sf-composition-field="source">E = mc\^2<\/pre>/u);
    // What the site prints keeps the host's renderers: no stand-in leaves the canvas.
    assert.equal(model.registry.renderers.has?.("content.math") ?? false, false);
});

test("1.13.0 fields: the formula drawn as its source keeps its label under it", async () => {
    const {model, id} = modelWith("content.math");
    assert.equal(model.setField(id, "source", "a^2").ok, true);
    assert.equal(model.setParam(id, "label", "(1) <b>").ok, true);
    const result = await Composition.render(model.toJSON(), {registry: model.canvasRegistry, preview: true, options: {embedded: true, unknown: "placeholder", editing: true, editorManifests: model.editorManifests}});
    assert.match(result.html, /<\/pre><p class="sf-editor-drawn-caption">\(1\) &lt;b&gt;<\/p>/u);
});

test("1.13.0 columns: «Колонки: 3» on two columns adds the third; fewer takes away only empty ones", () => {
    const {model, id} = modelWith("layout.columns");
    const count = () => model.node(id).slots.columns.length;
    const start = count();
    assert.equal(model.setParam(id, "columns", start + 1, "md").ok, true);
    assert.equal(count(), start + 1);
    assert.equal(model.setParam(id, "columns", start, "md").ok, true);
    assert.equal(count(), start, "an empty last column goes");
    const last = model.node(id).slots.columns.at(-1);
    model.select(last.slots.default[0].id);
    model.setField(last.slots.default[0].id, "content", [{type: "text", value: "kept"}]);
    model.setParam(id, "columns", start - 1, "md");
    assert.equal(count(), start, "a column with text stays");
});

test("1.10.0 fields: drawn for editing, the Framework marks the table and the code the editor types in", async () => {
    const {model, id} = modelWith("content.table");
    model.select(id);
    const code = model.insert({type: "content.code"}).id;
    const result = await Composition.render(model.toJSON(), {registry: model.canvasRegistry, preview: true, options: {embedded: true, unknown: "placeholder", editing: true, editorManifests: model.editorManifests}});
    assert.ok(result.html, JSON.stringify(result.diagnostics));
    assert.match(result.html, /data-sf-composition-table="rows"/u);
    assert.match(result.html, /data-sf-composition-field="code"/u);
    assert.ok(model.fieldAt(code, "code"));
    assert.deepEqual(blankValue(model.fieldAt(id, "rows").field).length, 2);
});

const hasItems = typeof Composition.slotItems === "function";

test("1.13.0 in-place actions: a step's bar inserts, moves, renames and removes within its limits", {skip: !hasItems && "the pinned core runtime has no slotItems (core.runtime 1.89.0)"}, () => {
    const {model, id} = modelWith("content.steps");
    const first = model.node(id).slots.steps[0].id;
    const item = model.itemOf(first);
    assert.equal(item.titleField, "title");
    assert.equal(item.can.back, false, "the first step goes no further back");
    const made = model.itemAction(first, "after");
    assert.equal(made.ok, true);
    assert.deepEqual(model.node(id).slots.steps.map((step) => step.id), [first, made.id]);
    assert.equal(model.itemAction(made.id, "back").ok, true);
    assert.deepEqual(model.node(id).slots.steps.map((step) => step.id), [made.id, first]);
    assert.equal(model.itemAction(first, "kind", "done").ok, true);
    assert.equal(model.itemAction(first, "remove").ok, true);
    assert.equal(model.itemOf(made.id).can.remove, model.itemOf(made.id).min < 1, "the last step stays when one is required");
});

test("1.13.0 in-place actions: a column added from its bar counts in «Колонки»", {skip: !hasItems && "the pinned core runtime has no slotItems (core.runtime 1.89.0)"}, () => {
    const {model, id} = modelWith("layout.columns");
    const first = model.node(id).slots.columns[0].id;
    const start = model.node(id).slots.columns.length;
    assert.equal(model.itemAction(first, "after").ok, true);
    assert.equal(model.node(id).props.columns.md, start + 1);
});

test("1.13.0 printedStrict: only the page's frame is printed unasked; a paragraph still goes in a host block's text place", () => {
    const loose = new EditorModel({document: emptyDocument("page"), now: () => 0, printedTypes: ["content.heading"]});
    assert.equal(loose.prints("content.paragraph"), true, "without the switch the frame and the paragraph stand, as before");
    assert.equal(loose.prints("layout.section"), true);
    const strict = new EditorModel({document: emptyDocument("page"), now: () => 0, printedTypes: ["content.heading"], printedStrict: true});
    for (const type of ["layout.page", "layout.regions", "layout.region"]) assert.equal(strict.prints(type), true, type);
    for (const type of ["layout.section", "layout.area", "content.paragraph"]) assert.equal(strict.prints(type), false, type);
    assert.equal(strict.prints("content.heading"), true);
    const root = strict.doc.root;
    assert.equal(strict.prints("content.paragraph", {parent: root.id, slot: Object.keys(root.slots ?? {default: []})[0]}), false, "no loose paragraph in the page's frame");
    const quote = new EditorModel({document: emptyDocument("page"), now: () => 0, printedTypes: ["content.quote"], printedStrict: true});
    quote.select("p1");
    const made = quote.insert({type: "content.quote"});
    if (made.ok) {
        const slot = Object.keys(quote.node(made.id).slots ?? {})[0];
        if (slot && quote.accepts(made.id, slot, "content.paragraph")) assert.equal(quote.prints("content.paragraph", {parent: made.id, slot}), true, "a host block's text place takes a paragraph");
    }
    const listed = new EditorModel({document: emptyDocument("page"), now: () => 0, printedTypes: ["content.paragraph", "layout.section"], printedStrict: true});
    assert.equal(listed.prints("content.paragraph"), true);
    assert.equal(listed.prints("layout.section"), true);
    listed.setPrinted(["content.heading"], false);
    assert.equal(listed.prints("layout.section"), true, "the switch turned off");
});
