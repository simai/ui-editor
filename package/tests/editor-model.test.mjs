// sf-editor's model (src/smart/editor/js/model.mjs, catalogue.mjs): the one
// block editor of the owner's decision of 2026-11-03 (ui-control
// control/ui-editor/UNIFIED-BLOCK-EDITOR.md; Part B of ONE-EDITOR-ASSIGNMENT).
// Selection by depth, one history for typing and structure, insert, move,
// split into columns, the parameter origin, data bindings, rights and the
// template, site blocks, and the three outputs. Runs in the overlay, against
// the Part A contracts of the pinned ui-source.
import assert from "node:assert/strict";
import test from "node:test";
import Composition from "../src/core/js/composition/index.mjs";
import {EditorModel, VARIANT_EXTENSION, emptyDocument, isolateInvalid, normalizePrinted, requiredTextKeys, withoutStarter, inlineToMarkdown, isValueProblem, refusedClasses, UNFILLED_MEDIA, withoutValueProblems} from "../src/smart/editor/js/model.mjs";
import {catalogueAt, itemKey, pick, pushRecent, searchItems, sectionForPlace, sectionsOf, skeletonOf, tabForPlace, toggleFavourite} from "../src/smart/editor/js/catalogue.mjs";
import cardsType from "../src/core/kits/block/sample-cards/type.json" with {type: "json"};
import cardsEditor from "../src/core/kits/block/sample-cards/editor.json" with {type: "json"};
import renderCards from "../src/core/kits/block/sample-cards/renderer.mjs";
import quoteType from "../src/core/kits/block/sample-quote/type.json" with {type: "json"};
import renderQuote from "../src/core/kits/block/sample-quote/renderer.mjs";
import quoteEditor from "../src/core/kits/block/sample-quote/editor.json" with {type: "json"};

const t = (value) => [{type: "text", value}];
const DOC = {schema: "simai.composition.document", schema_version: 1};

function page() {
    return {
        ...DOC, id: "home", profile: "ui-layout", locale: "en",
        root: {id: "regs", type: "layout.regions", slots: {regions: [
            {id: "hd", type: "layout.region", props: {name: "header", landmark: "banner"}, slots: {default: [{id: "logo", type: "content.paragraph", data: {content: t("Site")}}]}},
            {id: "mn", type: "layout.region", props: {name: "main", landmark: "main"}, slots: {default: [
                {id: "s1", type: "layout.section", props: {width: "normal"}, slots: {default: [
                    {id: "a1", type: "layout.area", slots: {default: [
                        {id: "h1", type: "content.heading", data: {level: 1, content: t("Title")}},
                        {id: "p1", type: "content.paragraph", data: {content: t("Hello world")}},
                        {id: "p2", type: "content.paragraph", data: {content: t("Second")}},
                    ]}},
                ]}},
                {id: "s2", type: "layout.section", slots: {default: [
                    {id: "cards", type: "sample.cards", props: {cols: {xs: 1, md: 2}}},
                ]}},
            ]}},
            {id: "ft", type: "layout.region", props: {name: "footer", landmark: "contentinfo"}, slots: {default: [{id: "copy", type: "content.paragraph", data: {content: t("(c)")}}]}},
        ]}},
    };
}

const editor = (options = {}) => {
    let clock = 1000;
    const model = new EditorModel({document: page(), types: [cardsType], editorManifests: [cardsEditor], renderers: {"sample.cards": renderCards}, now: () => clock, ...options});
    model.tick = (ms) => { clock += ms; };
    return model;
};
const ids = (list) => list.map((node) => node.id);
const valid = (model) => assert.deepEqual(model.validate().diagnostics, []);

test("the page from the tests is a valid Document", () => {
    valid(editor());
});

test("selection by depth: Enter goes down, Esc goes up, text to block to container to section", () => {
    const model = editor();
    assert.equal(model.down().id, "logo");
    model.select("p1");
    assert.deepEqual(ids(model.pathOf("p1")), ["s1", "a1", "p1"]);
    assert.equal(model.down().typing, true);
    assert.deepEqual(model.typing, {id: "p1", key: "content"});
    assert.equal(model.up().id, "p1");
    assert.equal(model.typing, null);
    assert.equal(model.up().id, "a1");
    assert.equal(model.up().id, "s1");
    assert.equal(model.up().id, null);
    model.select("s1");
    assert.equal(model.down().id, "a1");
    assert.equal(model.down().id, "h1");
});

test("one history: a run of typing is one step, structure is one step each, and undo returns both", () => {
    const model = editor();
    model.startTyping("p1");
    model.setText("p1", "content", t("Hello world!"));
    model.tick(100);
    model.setText("p1", "content", t("Hello world!!"));
    assert.equal(model.undoStack.length, 1, "letters typed in one run are one step");
    model.tick(5000);
    model.setText("p1", "content", t("Hello world!!!"));
    assert.equal(model.undoStack.length, 2, "a pause starts a new step");
    model.insert({type: "content.paragraph"}, model.placeAfter("p1"));
    assert.equal(model.undoStack.length, 3);
    model.undo();
    assert.equal(model.node("p1").data.content[0].value, "Hello world!!!");
    assert.equal(model.node("a1").slots.default.length, 3);
    model.undo();
    model.undo();
    assert.equal(model.node("p1").data.content[0].value, "Hello world");
    model.redo();
    assert.equal(model.node("p1").data.content[0].value, "Hello world!!");
    assert.equal(model.canRedo, true);
});

test("Enter on an empty last paragraph of a quote leaves it, as an empty last item leaves a list (owner remark 7)", () => {
    const doc = emptyDocument("page");
    doc.root.slots.default = [{id: "q1", type: "content.quote", slots: {default: [{id: "a", type: "content.paragraph", data: {content: t("Said once.")}}]}}];
    const model = new EditorModel({document: doc, now: () => 0});
    const line = model.splitText("a", 10);
    assert.equal(line.ok, true);
    assert.equal(model.node("q1").slots.default.length, 2);
    const out = model.splitText(line.id, 0);
    assert.equal(out.ok, true);
    assert.deepEqual(ids(model.doc.root.slots.default), ["q1", line.id]);
    assert.deepEqual(ids(model.node("q1").slots.default), ["a"]);
    assert.deepEqual(model.typing, {id: line.id, key: "content"});
    // The only paragraph of a quote stays: a quote is never left empty.
    const only = model.splitText("a", 0);
    assert.equal(only.ok, true);
    assert.equal(model.node("q1").slots.default.length, 2);
    model.undo();
    model.undo();
    assert.deepEqual(ids(model.node("q1").slots.default), ["a", line.id]);
});

test("Enter splits a paragraph at the caret, Backspace at its start joins it back, in one history", () => {
    const model = editor();
    const split = model.splitText("p1", 5);
    assert.equal(split.ok, true);
    assert.equal(model.node("p1").data.content[0].value, "Hello");
    // The space at the cut is drawn by neither block, so it is not kept: what the author sees.
    assert.equal(model.node(split.id).data.content[0].value, "world");
    assert.deepEqual(model.typing, {id: split.id, key: "content"});
    const joined = model.joinBack(split.id);
    assert.deepEqual({id: joined.id, offset: joined.offset}, {id: "p1", offset: 5});
    assert.equal(model.node("p1").data.content[0].value, "Helloworld");
    model.undo();
    assert.equal(model.node("p1").data.content[0].value, "Hello");
    model.undo();
    assert.equal(model.node("p1").data.content[0].value, "Hello world");
    assert.equal(model.node("a1").slots.default.length, 3);
    valid(model);
});

test("Enter drops the collapsible white space at the cut on both sides, never a no-break space or the marks", () => {
    const model = editor();
    model.setText("p1", "content", [{type: "text", value: "Hello  "}, {type: "text", value: " \tworld", marks: ["strong"]}]);
    const split = model.splitText("p1", 6);
    assert.deepEqual(model.node("p1").data.content, [{type: "text", value: "Hello"}]);
    assert.deepEqual(model.node(split.id).data.content, [{type: "text", value: "world", marks: ["strong"]}]);
    model.setText(split.id, "content", [{type: "text", value: "a\u00a0b"}]);
    const kept = model.splitText(split.id, 1);
    assert.equal(model.node(kept.id).data.content[0].value, "\u00a0b");
    const spaces = model.splitText(kept.id, 0);
    assert.equal(model.node(kept.id).data.content.length, 0);
    assert.equal(model.node(spaces.id).data.content[0].value, "\u00a0b");
    valid(model);
});

test("Markdown habits at a paragraph's start turn it into a block; one undo returns the paragraph", () => {
    const model = editor();
    model.setText("p2", "content", t("- first"));
    const made = model.markdownShortcut("p2");
    assert.equal(made.ok, true);
    assert.equal(model.node("p2").type, "content.list");
    assert.equal(model.node(made.id).data.content[0].value, "first");
    model.undo();
    assert.equal(model.node("p2").type, "content.paragraph");
    model.setText("p2", "content", t("## Part"));
    model.markdownShortcut("p2");
    assert.equal(model.node("p2").data.level, 2);
    model.setText("p1", "content", t("1. one"));
    model.markdownShortcut("p1");
    assert.equal(model.node("p1").props.ordered, true);
    valid(model);
});

test("Enter on an empty last list item leaves the list", () => {
    const model = editor();
    model.setText("p2", "content", t("- a"));
    const made = model.markdownShortcut("p2");
    const second = model.splitText(made.id, 1);
    const left = model.splitText(second.id, 0);
    assert.equal(left.ok, true);
    assert.equal(model.node(left.id).type, "content.paragraph");
    assert.equal(model.node("p2").slots.items.length, 1);
    valid(model);
});

test("insert three ways reads one place rule: after a block, from / in an empty line, and the default place", () => {
    const model = editor();
    const after = model.insert({type: "content.quote"}, model.placeAfter("h1"));
    assert.equal(after.ok, true);
    assert.equal(model.node("a1").slots.default[1].id, after.id);
    assert.equal(model.typing.key, "content", "the caret goes into the new block's text");
    model.setText("p2", "content", t("/quo"));
    const slashed = model.insertFromSlash({type: "content.divider"}, "p2");
    assert.equal(slashed.ok, true);
    assert.equal(model.node("p2"), null, "the slash line is replaced");
    assert.equal(model.node(slashed.id).type, "content.divider");
    const refused = model.insert({type: "layout.section"}, model.placeAfter("p1"));
    assert.deepEqual(refused, {ok: false, reason: "place"}, "a text area takes no section");
    model.select("s2");
    const section = model.insert({type: "layout.section"});
    assert.equal(model.place(section.id).parent.id, "mn");
    valid(model);
});

test("a variant is inserted with its tree, new ids, and is remembered for the parameter origin", () => {
    const model = editor();
    const made = model.insert({type: "sample.cards", variant: "three-columns"}, model.placeInside("s2"));
    const node = model.node(made.id);
    assert.deepEqual(node.extensions[VARIANT_EXTENSION], {id: "three-columns"});
    assert.notEqual(node.slots.intro[0].id, "title");
    const cols = model.fields(made.id, "lg").find((field) => field.key === "cols");
    assert.equal(cols.origin, "variant");
    assert.equal(cols.value, 3);
    valid(model);
});

test("move: by drop line, by Alt+arrows, and nothing moves into itself", () => {
    const model = editor();
    assert.equal(model.moveBy("p2", -1).ok, true);
    assert.deepEqual(ids(model.node("a1").slots.default), ["h1", "p2", "p1"]);
    assert.equal(model.moveBy("h1", -1).reason, "edge");
    assert.equal(model.move("p1", {parent: "a1", slot: "default", index: 0}).ok, true);
    assert.deepEqual(ids(model.node("a1").slots.default), ["p1", "h1", "p2"]);
    assert.equal(model.move("s1", {parent: "a1", slot: "default", index: 0}).reason, "inside-itself");
    assert.equal(model.move("s2", {parent: "mn", slot: "default", index: 0}).ok, true);
    assert.deepEqual(ids(model.node("mn").slots.default), ["s2", "s1"]);
    model.startTyping("p2");
    model.moveBy("p2", -1);
    assert.deepEqual(model.typing, {id: "p2", key: "content"}, "Alt+Shift+arrows keep typing");
    valid(model);
});

test("split into columns from the menu: the block goes left, the right column is empty, one undo", () => {
    const model = editor();
    const split = model.splitColumns("p1");
    assert.equal(split.ok, true);
    const section = model.node("s1").slots.default;
    assert.deepEqual(section.map((node) => node.type), ["layout.area", "layout.columns", "layout.area"]);
    const columns = model.node(split.id);
    assert.deepEqual(columns.props.columns, {xs: 1, md: 2});
    assert.equal(columns.slots.columns[0].slots.default[0].id, "p1");
    assert.equal(columns.slots.columns[1].slots.default[0].type, "content.paragraph");
    valid(model);
    const html = Composition.render(model.toJSON(), {registry: model.registry});
    return html.then((result) => {
        // The Framework prints the base (grid-col-1) once a wider screen differs (G-36).
        assert.match(result.html, /class="sf-composition-columns grid gap-4 grid-col-1 md:grid-col-2"/u);
        model.undo();
        assert.deepEqual(ids(model.node("a1").slots.default), ["h1", "p1", "p2"]);
    });
});

test("a side drop adds a column beside a column, up to four, and splits elsewhere", () => {
    const model = editor();
    const split = model.dropBeside("p2", "h1", "left");
    assert.equal(split.ok, true);
    const columns = model.node(split.id);
    assert.equal(columns.slots.columns[0].slots.default[0].id, "p2");
    assert.equal(model.undoStack.length, 1, "the drop and the split are one step");
    const added = model.dropBeside("p1", "h1", "right");
    assert.equal(added.ok, true);
    assert.equal(model.node(split.id).slots.columns.length, 3);
    assert.deepEqual(model.node(split.id).props.columns, {xs: 1, md: 3});
    model.addColumn(split.id);
    assert.equal(model.addColumn(split.id).reason, "limit");
    valid(model);
    model.undo();
    model.undo();
    model.undo();
    assert.deepEqual(ids(model.node("a1").slots.default), ["h1", "p1", "p2"]);
});

test("parameters: origin type -> theme -> variant -> block -> screen, written mobile first, reset to inherited", () => {
    const model = editor({theme: {name: "compact", defaults: {"layout.section": {padding_y: 2}}}});
    let field = model.fields("s1", "xs").find((entry) => entry.key === "padding_y");
    assert.deepEqual([field.origin, field.value], ["theme", 2]);
    field = model.fields("s1", "xs").find((entry) => entry.key === "width");
    assert.deepEqual([field.origin, field.value], ["block", "normal"]);
    // The type's effective value: layout.section's parameter_defaults (width normal), not the schema's bare default.
    field = model.fields("s2", "xs").find((entry) => entry.key === "width");
    assert.deepEqual([field.origin, field.value], ["type", "normal"]);
    model.setParam("s1", "padding_y", 6, "lg");
    assert.deepEqual(model.node("s1").props.padding_y, {lg: 6}, "the phone keeps the theme");
    model.setParam("s1", "padding_y", 4, "xs");
    assert.deepEqual(model.node("s1").props.padding_y, {xs: 4, md: 2, lg: 6}, "the phone's value is the phone's only: the tablet keeps the theme's 2");
    field = model.fields("s1", "md").find((entry) => entry.key === "padding_y");
    assert.deepEqual([field.origin, field.value], ["screen", 2]);
    field = model.fields("s1", "lg").find((entry) => entry.key === "padding_y");
    assert.equal(field.origin, "screen");
    model.setParam("s1", "padding_y", 4, "md");
    assert.deepEqual(model.node("s1").props.padding_y, {xs: 4, lg: 6}, "a value equal to the narrower one is not written");
    field = model.fields("s1", "md").find((entry) => entry.key === "padding_y");
    assert.deepEqual([field.origin, field.value, field.screens], ["block", 4, ["lg"]]);
    model.setParam("s1", "padding_y", 4, "lg");
    assert.equal(model.node("s1").props.padding_y, 4, "one value on every screen is a plain value");
    model.setParam("s1", "padding_y", 2, "xs");
    assert.deepEqual(model.node("s1").props.padding_y, {xs: 2, md: 4}, "the theme's value on the phone keeps the wider screens' 4");
    model.setParam("s1", "padding_y", 2, "md");
    assert.deepEqual(model.node("s1").props.padding_y, {xs: 2, lg: 4}, "the tablet's value is the tablet's only");
    model.setParam("s1", "padding_y", 2, "lg");
    assert.equal(model.node("s1").props.padding_y, undefined, "a value equal to the theme on every screen is not written");
    model.setParam("s1", "width", "wide");
    model.resetParam("s1", "width");
    assert.equal(model.node("s1").props?.width, undefined);
    assert.equal(model.setParam("s1", "width", "huge").reason, "invalid");
    valid(model);
});

test("G-22: a phone value equal to the type's default is the phone's own; the wider screens keep theirs", async () => {
    const model = editor();
    const gap = (screen) => model.fields("cards", screen).find((entry) => entry.key === "gap");
    model.node("cards").props.gap = 5; // a block with gap 5 on every screen
    assert.deepEqual([gap("xs").origin, gap("lg").value], ["block", 5]);
    model.setParam("cards", "gap", 3, "xs");
    assert.deepEqual(model.node("cards").props.gap, {xs: 3, md: 5}, "the phone's 3 (the default) does not clear the desktop's 5");
    assert.deepEqual([gap("xs").origin, gap("xs").value], ["screen", 3]);
    assert.deepEqual([gap("lg").origin, gap("lg").value], ["screen", 5]);
    const {html} = await model.toHTML({resolveBinding: async () => Composition.demoData("cards")});
    assert.match(html, /md:gap-5/u);
    assert.doesNotMatch(html, /lg:gap/u);
    model.setParam("cards", "gap", 5, "xs");
    assert.equal(model.node("cards").props.gap, 5, "the same value on every screen is one plain value again");
    model.setParam("cards", "gap", 3, "lg");
    assert.deepEqual(model.node("cards").props.gap, {xs: 5, lg: 3}, "the desktop's value is the desktop's only");
    valid(model);
});

test("G-36: a phone value equal to the type's default is printed when a wider screen differs, mobile first", async () => {
    const model = editor();
    const split = model.splitColumns("p1");
    assert.deepEqual(model.node(split.id).props.columns, {xs: 1, md: 2});
    const classes = async () => {
        const {html} = await model.toHTML();
        return html.match(new RegExp(`class="([^"]*)" data-sf-composition-id="${split.id}"`, "u"))?.[1] ?? null;
    };
    assert.equal(await classes(), "sf-composition-columns grid gap-4 grid-col-1 md:grid-col-2", "the phone's grid-col-1 is printed, not the grid's implicit auto column");
    model.node(split.id).props.columns = {md: 3};
    assert.equal(await classes(), "sf-composition-columns grid gap-4 grid-col-1 md:grid-col-3", "a phone value left to the type's default is printed too");
    model.node(split.id).props.columns = 1;
    assert.equal(await classes(), "sf-composition-columns grid gap-4", "the default on every screen prints nothing");
    model.node(split.id).props.columns = {xs: 2, md: 2};
    assert.equal(await classes(), "sf-composition-columns grid gap-4 grid-col-2");
    // The canvas draws the phone as the site prints it.
    model.node(split.id).props.columns = {xs: 1, md: 2};
    const phone = model.canvasDocument("xs").document;
    const drawn = (await Composition.render(phone, {registry: model.canvasRegistry})).html;
    assert.match(drawn, new RegExp(`class="sf-composition-columns grid gap-4 grid-col-1" data-sf-composition-id="${split.id}"`, "u"));
    // The Document is not changed by printing it.
    assert.deepEqual(model.node(split.id).props.columns, {xs: 1, md: 2});
    valid(model);
});

test("G-38: a site block made of a section keeps the section, its parameters exposable", () => {
    const model = editor();
    const builder = model.startBuilder({from: "s1"}).builder;
    assert.equal(builder.root.type, "layout.section");
    assert.ok(model.exposable(builder).some((entry) => entry.path === "s1" && entry.target === "props.background"));
    const saved = model.saveBuilder({...builder, exposed: [{key: "background", path: "s1", target: "props.background"}]}, {name: "Hero"});
    assert.equal(saved.ok, true, JSON.stringify(saved.diagnostics));
    assert.equal(saved.manifest.composed.root.type, "layout.section");
    assert.deepEqual(Object.keys(saved.manifest.props_schema.properties), ["background"]);
});

test("the per-screen switch: columns 3/2/1 print grid-col-1 md:grid-col-2 lg:grid-col-3", async () => {
    const model = editor();
    model.setParam("cards", "cols", 3, "lg");
    model.setParam("cards", "cols", 2, "md");
    model.setParam("cards", "cols", 1, "xs");
    assert.deepEqual(model.node("cards").props.cols, {xs: 1, md: 2, lg: 3});
    const {html} = await model.toHTML({resolveBinding: async () => Composition.demoData("cards")});
    assert.match(html, /grid-col-1 md:grid-col-2 lg:grid-col-3/u);
    const canvas = model.canvasDocument("md").document;
    const flat = JSON.stringify(canvas);
    assert.match(flat, /"cols":2/u, "the canvas draws the tablet's value");
});

test("own modifiers: kept as values, unknown classes dropped from the HTML and reported", async () => {
    const model = editor();
    const rules = [/^p-x-\d$/u, /^md:p-x-\d$/u];
    const result = model.setModifiers("p1", "md:p-x-3 fancy", rules);
    assert.deepEqual(result.dropped.map((item) => item.class), ["fancy"]);
    assert.deepEqual(model.modifiersOf("p1"), ["md:p-x-3", "fancy"]);
    const {html, notices} = await model.toHTML({utilityRules: rules});
    assert.match(html, /<p class="md:p-x-3" data-sf-composition-id="p1">/u);
    assert.ok(notices.some((notice) => notice.code === "modifier_unknown"));
});

test("rights: an author writes only in text areas; the layout is locked with its reason; no role switch", () => {
    const model = editor({rights: {layout: false, template: false}});
    assert.equal(model.lockOf("s1"), "layout");
    assert.equal(model.lockOf("a1"), "layout");
    assert.equal(model.lockOf("p1"), null);
    assert.equal(model.lockOf("logo"), "part");
    assert.equal(model.insert({type: "content.paragraph"}, model.placeAfter("p1")).ok, true);
    assert.equal(model.insert({type: "layout.section"}, model.placeInside("mn")).reason, "layout");
    assert.equal(model.remove("s1").reason, "layout");
    assert.equal(model.setParam("s1", "width", "wide").reason, "layout");
    assert.equal(model.splitColumns("p1").reason, "layout");
    assert.equal(model.editTemplate(true).reason, "rights");
    assert.equal(model.startBuilder({from: "s1"}).reason, "rights");
    assert.equal(model.setText("logo", "content", t("x")).reason, "part");
    assert.equal(model.setPart("hd").reason, "rights");
});

test("the site template is a part edited on its own: one part at a time, the frame with the template (1.15.0)", () => {
    const model = editor();
    assert.deepEqual(model.parts().map((part) => [part.id, part.name, part.landmark, part.kind]), [["hd", "header", "banner", "template"], ["mn", "main", "main", "page"], ["ft", "footer", "contentinfo", "template"]]);
    assert.equal(model.currentPart().id, "mn");
    assert.equal(model.lockOf("logo"), "part");
    assert.equal(model.lockOf("regs"), "template", "the frame waits for the template");
    assert.equal(model.lockOf("p1"), null);
    const events = [];
    model.subscribe((event) => events.push(event));
    assert.equal(model.editTemplate(true).ok, true);
    assert.equal(model.currentPart().id, "hd");
    assert.equal(model.templateEditing, true);
    assert.equal(model.lockOf("logo"), null);
    assert.equal(model.lockOf("copy"), "part", "one part at a time: the footer waits");
    assert.equal(model.lockOf("p1"), "part");
    assert.equal(model.lockOf("regs"), null);
    model.setText("logo", "content", t("New site"));
    assert.equal(events.at(-1).scope, "template");
    assert.equal(events.at(-1).part, "header");
    assert.equal(model.setPart("ft").ok, true);
    assert.equal(model.lockOf("copy"), null);
    assert.equal(model.lockOf("logo"), "part");
    assert.equal(model.setPart("nope").reason, "unknown");
    model.editTemplate(false);
    assert.equal(model.currentPart().id, "mn");
    assert.equal(model.templateEditing, false);
    assert.equal(model.lockOf("logo"), "part");
});

test("area marks (document port 1.0.3): the section's and the site's parts are shown and locked, a part the page holds is its own (1.15.0)", () => {
    const doc = page();
    const [hd, mn, ft] = doc.root.slots.regions;
    hd.extensions = {"simai:area": {origin: "site", state: "inherited", locked: false}};
    mn.extensions = {"simai:area": {origin: "page", state: "replaced", locked: false}};
    ft.extensions = {"simai:area": {origin: "page", state: "replaced", locked: false}};
    doc.root.slots.regions.splice(1, 0, {id: "nv", type: "layout.region", props: {name: "nav", landmark: "navigation", label: "Courses"}, extensions: {"simai:area": {origin: "section", state: "inherited", locked: true}}, slots: {default: [{id: "menu", type: "content.paragraph", data: {content: t("All")}}]}});
    const model = editor({document: doc, rights: {template: false}});
    assert.deepEqual(model.parts().map((part) => [part.id, part.kind, part.origin, part.label]), [["hd", "inherited", "site", null], ["nv", "inherited", "section", "Courses"], ["mn", "page", "page", null], ["ft", "own", "page", null]]);
    assert.equal(model.lockOf("logo"), "site");
    assert.equal(model.lockOf("menu"), "section");
    assert.equal(model.setText("logo", "content", t("x")).reason, "site");
    assert.equal(model.setPart("hd").reason, "site");
    assert.equal(model.setPart("nv").reason, "section");
    assert.equal(model.lockOf("copy"), "part");
    assert.equal(model.setPart("ft").ok, true, "a part the page holds needs no template right");
    assert.equal(model.templateEditing, false);
    assert.equal(model.lockOf("copy"), null);
    const events = [];
    model.subscribe((event) => events.push(event));
    model.setText("copy", "content", t("(c) 2027"));
    assert.equal(events.at(-1).scope, "page");
    assert.equal(events.at(-1).part, "footer");
    assert.equal(model.lockOf("p1"), "part");
});

test("data: a source through the host's binding, the mapping and empty text, a runtime link in the same section", async () => {
    const pager = {
        schema: "simai.composition.type-manifest", schema_version: 1, type: "sample.pager", version: "1.0.0", category: "content", mode: "leaf",
        profiles: ["ui-layout", "structured-content"], data_schema: {type: "object", additionalProperties: false, properties: {}},
        props_schema: {type: "object", additionalProperties: false, properties: {}}, presentation: {views: ["default"], presets: [], modifiers: []},
        slots: {}, renderer: {kind: "registered", name: "sample.pager"}, assets: [], capabilities: ["html"],
        runtime: {accepts: {pagination: {shape: "pagination"}}},
    };
    const model = editor({types: [cardsType, pager], renderers: {"sample.cards": renderCards, "sample.pager": ({node, resolvedBindings}) => `<nav data-sf-composition-id="${node.id}">${resolvedBindings.pagination?.page ?? "-"}</nav>`}});
    const data = model.dataOf("cards");
    assert.deepEqual(data.bindings.map((entry) => [entry.target, entry.shape]), [["items", "cards"]]);
    model.setSource("cards", "items", "news");
    model.setSettings("cards", "items", {mapping: {image: "PREVIEW_PICTURE"}, limit: 6, empty_text: "No news"});
    const placed = model.insert({type: "sample.pager"}, model.placeAfter("cards"));
    const offered = model.dataOf(placed.id).runtime[0].publishers;
    assert.deepEqual(offered, [{id: "cards", type: "sample.cards", state: "pagination"}]);
    model.setRuntime(placed.id, "pagination", "cards", "pagination");
    valid(model);
    const answer = {items: [{title: "One"}], page: 2, pages: 5};
    const port = Composition.createSourcePort({sources: async () => [], fields: async () => [], preview: async () => answer});
    const {html} = await model.toHTML({resolveBinding: port.resolveBinding});
    assert.match(html, /<nav data-sf-composition-id="[^"]+">2<\/nav>/u);
    const empty = await model.toHTML({resolveBinding: async () => ({items: []})});
    assert.match(empty.html, /No news/u);
    model.setSource("cards", "items", "");
    assert.equal(model.node("cards").extensions, undefined, "no source, no settings");
});

test("the catalogue: tab by place, hidden what the place cannot take, search in both languages, favourites and recent", () => {
    const model = editor();
    const word = (key) => ({"type-content.paragraph": "Paragraph", "sample.cards.three_columns": "Three columns", "sample.cards.list": "List of cards", "group-data": "Data"}[key] ?? key);
    const inText = catalogueAt(model, model.placeAfter("p1"), {word});
    assert.equal(tabForPlace(model, model.placeAfter("p1")), "text");
    assert.equal(inText.tab, "text");
    assert.equal(inText.items.some((item) => item.type === "layout.section"), false, "a text area takes no section");
    const between = catalogueAt(model, model.placeAfter("s1"), {word});
    assert.equal(between.tab, "blocks");
    assert.ok(between.items.some((item) => item.type === "layout.section"));
    const cards = searchItems(between.items, "карточки", {word});
    // Two levels (S3): a type with variants is one row, as its first variant.
    assert.deepEqual(cards.map(itemKey), ["sample.cards#three-columns"]);
    assert.deepEqual(searchItems(between.items, "data", {word}).map((item) => item.type).filter((type) => type === "sample.cards").length, 1);
    const listCards = {...cards[0], variant: "list"};
    let recent = pushRecent([], listCards);
    recent = pushRecent(recent, cards[0]);
    recent = pushRecent(recent, listCards);
    assert.deepEqual(recent, ["sample.cards#list", "sample.cards#three-columns"]);
    const favourites = toggleFavourite(toggleFavourite([], "content.paragraph"), "layout.section");
    assert.deepEqual(pick(inText.items, favourites).map(itemKey), ["content.paragraph"], "a favourite the place cannot take is not offered");
    const author = editor({rights: {layout: false}});
    const authorItems = catalogueAt(author, author.placeAfter("p1"), {word}).items;
    assert.equal(authorItems.some((item) => item.type === "layout.columns"), false);
    const [columns] = skeletonOf(model, cards[0]);
    assert.deepEqual(columns.children.map((part) => part.kind), ["heading", "row"], "the intro, then the records");
    assert.equal(columns.children[1].children.length, 3, "three columns draw three cards");
    const [list] = skeletonOf(model, listCards);
    assert.deepEqual(list, {kind: "stack", children: [{kind: "card"}, {kind: "card"}]}, "one column draws the records one under another");
});

test("block builder: compose, expose a parameter, save a site block, change it everywhere with the texts kept", async () => {
    const model = editor();
    const started = model.startBuilder({from: "s1"});
    assert.equal(started.ok, true);
    const builder = started.builder;
    const exposable = model.exposable(builder);
    const background = exposable.find((entry) => entry.path === "s1" && entry.target === "props.background");
    assert.ok(background);
    builder.exposed = [{key: "background", path: background.path, target: background.target}];
    const saved = model.saveBuilder(builder, {name: "Наш промо", locale: "ru"});
    assert.equal(saved.ok, true, JSON.stringify(saved.diagnostics));
    assert.equal(saved.manifest.type, "site.nash-promo");
    assert.deepEqual(saved.words, {ru: {"site.nash-promo.name": "Наш промо"}});
    const instance = model.node("mn").slots.default[0];
    assert.equal(instance.type, "site.nash-promo");
    const form = model.fields(instance.id, "xs");
    assert.deepEqual(form.map((field) => field.key), ["background"]);
    model.setParam(instance.id, "background", "primary");
    model.startTyping(`${instance.id}:p1`);
    model.setText(`${instance.id}:p1`, "content", t("Our own words"));
    valid(model);
    let html = (await model.toHTML()).html;
    assert.match(html, /bg-primary-container/u);
    assert.match(html, /Our own words/u);
    // Change the block: a new version reaches the instance; the author's text and value stay.
    const again = model.startBuilder({type: "site.nash-promo"}).builder;
    again.root.slots.default[0].slots.default.unshift({id: "badge", type: "content.paragraph", data: {content: t("New!")}});
    const changed = model.saveBuilder(again);
    assert.equal(changed.ok, true, JSON.stringify(changed.diagnostics));
    assert.equal(changed.manifest.version, "1.1.0");
    assert.equal(changed.changes[0].to, "1.1.0");
    html = (await model.toHTML()).html;
    assert.match(html, /New!/u);
    assert.match(html, /Our own words/u);
    assert.match(html, /bg-primary-container/u);
    valid(model);
});

test("outputs: JSON is the Document, HTML prints utilities, Markdown is the text areas'", async () => {
    const model = editor();
    model.setText("p1", "content", [{type: "text", value: "Hello "}, {type: "text", value: "bold", marks: ["strong"]}, {type: "link", href: "https://simai.io", children: t("link")}]);
    model.setText("p2", "content", t("- a"));
    model.markdownShortcut("p2");
    assert.deepEqual(model.toJSON(), JSON.parse(JSON.stringify(model.doc)));
    const markdown = model.toMarkdown();
    assert.deepEqual(markdown.map((area) => area.id), ["a1"]);
    assert.equal(markdown[0].markdown, "# Title\n\nHello **bold**[link](https://simai.io)\n\n- a");
    assert.equal(inlineToMarkdown([{type: "text", value: "a*b", marks: ["em"]}]), "*a\\*b*");
    const {html} = await model.toHTML();
    assert.match(html, /<section class="p-y-8" data-sf-composition-id="s1"><div class="container m-inline-auto" data-sf-composition-part="frame">/u, "the type's parameter_defaults print (padding_y 8)");
    assert.doesNotMatch(html, /style=/u, "no inline styles");
});

test("remove and duplicate keep the slot rules and select a neighbour", () => {
    const model = editor();
    const copy = model.duplicate("p1");
    assert.deepEqual(ids(model.node("a1").slots.default), ["h1", "p1", copy.id, "p2"]);
    model.remove(copy.id);
    assert.equal(model.selected, "p2");
    valid(model);
});

test("G-30: the arrows with nothing chosen start at the first open block; neighbours cross regions, not a chosen parent's edge", () => {
    const plain = editor();
    assert.ok(plain.lockOf("logo") && plain.lockOf("copy"), "the header and the footer are the site template's");
    assert.equal(plain.neighbour(null, 1), "s1", "↓ starts at the first block a person can change");
    assert.equal(plain.neighbour(null, -1), "s2", "↑ at the last one");
    assert.equal(plain.neighbour("logo", 1), "s1", "from the header region into the main one");
    assert.equal(plain.neighbour("s1", 1), "s2");
    assert.equal(plain.neighbour("s2", 1), "copy");
    assert.equal(plain.neighbour("s1", -1), "logo");
    assert.equal(plain.neighbour("h1", -1), null, "a chosen parent's edge stops the arrows");
    assert.equal(plain.neighbour("p1", 1), "p2");
    assert.equal(plain.neighbour("copy", 1), null);
});

test("G-34: a library block dropped at a side splits, adds a column inside columns, up to four, one undo each", () => {
    const model = editor();
    const first = model.insertBeside({type: "content.quote"}, "p1", "right");
    assert.equal(first.ok, true);
    const columns = model.node(first.columns);
    assert.equal(columns.type, "layout.columns");
    assert.deepEqual(columns.props.columns, {xs: 1, md: 2});
    assert.deepEqual(ids(model.node(columns.slots.columns[0].id).slots.default), ["p1"]);
    assert.equal(model.selected, first.id);
    const inner = model.node(first.id).slots.default[0].id;
    const second = model.insertBeside({type: "content.alert"}, inner, "right");
    assert.equal(second.ok, true, "a block inside the quote gives its side to the quote");
    assert.equal(model.node(first.columns).slots.columns.length, 3);
    assert.equal(model.node(first.columns).slots.columns[2].slots.default[0].type, "content.alert");
    assert.deepEqual(model.node(first.columns).props.columns, {xs: 1, md: 3});
    assert.equal(model.insertBeside({type: "content.paragraph"}, "p1", "left").ok, true);
    assert.equal(model.node(first.columns).slots.columns[0].slots.default[0].type, "content.paragraph");
    assert.equal(model.insertBeside({type: "content.paragraph"}, "p1", "left").reason, "limit");
    assert.equal(model.insertBeside({type: "layout.section"}, "p2", "left").reason, "place");
    valid(model);
    model.undo();
    assert.equal(model.node(first.columns).slots.columns.length, 3);
    model.undo();
    assert.equal(model.node(first.columns).slots.columns.length, 2);
    model.undo();
    assert.equal(model.node(first.columns), null);
    assert.deepEqual(ids(model.node("a1").slots.default), ["h1", "p1", "p2"]);
});

test("G-29: refused classes are grouped by reason, by name", () => {
    assert.deepEqual(refusedClasses([
        {class: "bogus", reason: "modifier_unknown"},
        {class: "also-bogus", reason: "modifier_unknown"},
        {class: "p-x-99", reason: "modifier_invalid"},
        "plain-string",
    ]), [
        {reason: "modifier_unknown", classes: ["bogus", "also-bogus", "plain-string"]},
        {reason: "modifier_invalid", classes: ["p-x-99"]},
    ]);
    assert.deepEqual(refusedClasses([]), []);
    assert.deepEqual(refusedClasses(undefined), []);
});

test("1.2.0 G-20: + and / list the library's sections; a type stands in each of its groups, a search names it once", () => {
    const model = editor();
    const word = (key) => key;
    const between = catalogueAt(model, model.placeAfter("s1"), {word});
    const sections = sectionsOf(between.items);
    const ids = sections.map((section) => section.id);
    for (const id of ["text", "media", "forms"]) assert.ok(ids.includes(id), `section ${id}`);
    const button = between.items.find((item) => item.type === "element.button");
    assert.ok(button, "a button can stand between sections");
    assert.deepEqual(button.groups.slice(1), ["text"], "the button is also in Text (catalogue.also_in)");
    const inText = sections.find((section) => section.id === "text").types.map((type) => type.type);
    assert.ok(inText.includes("element.button"), "the button is listed under Text too");
    assert.equal(sections.find((section) => section.id === "text").count, sections.find((section) => section.id === "text").types.length, "the count is the types it lists");
    const forms = sections.find((section) => section.id === "forms").types.map((type) => type.type);
    for (const type of ["form.form", "form.input", "form.textarea", "form.checkbox", "form.switch", "form.select", "form.button-submit"]) assert.ok(forms.includes(type), type);
    const found = sectionsOf(searchItems(between.items, "button", {word}), {own: true}).flatMap((section) => section.types.map((type) => type.type));
    assert.equal(found.filter((type) => type === "element.button").length, 1, "found once");
    assert.equal(sectionForPlace(model, model.placeAfter("p1"), "slash"), "text", "/ opens Text first");
    assert.equal(sectionForPlace(model, model.placeAfter("s1"), "plus"), "", "+ between sections opens the list of sections");
});

test("1.2.0 G-21: reset after a change returns the variant's value, then the type's", () => {
    const model = editor();
    const made = model.insert({type: "layout.section", variant: "accent"}, model.placeAfter("s1"));
    assert.equal(made.ok, true, JSON.stringify(made));
    let field = model.fields(made.id, "xs").find((entry) => entry.key === "background");
    assert.deepEqual([field.origin, field.value], ["variant", "accent"]);
    model.setParam(made.id, "background", "primary");
    field = model.fields(made.id, "xs").find((entry) => entry.key === "background");
    assert.deepEqual([field.origin, field.value], ["block", "primary"]);
    assert.equal(field.resetTo, "accent", "the reset returns to the variant's value");
    model.setParam(made.id, "background", "accent");
    field = model.fields(made.id, "xs").find((entry) => entry.key === "background");
    assert.deepEqual([field.origin, field.value], ["variant", "accent"], "set back by hand, the variant's value is kept, not dropped");
    model.setParam(made.id, "background", "primary");
    model.resetParam(made.id, "background");
    field = model.fields(made.id, "xs").find((entry) => entry.key === "background");
    assert.deepEqual([field.origin, field.value], ["variant", "accent"], "back to the variant's value");
    model.resetParam(made.id, "background");
    field = model.fields(made.id, "xs").find((entry) => entry.key === "background");
    assert.equal(field.origin, "type", "a second reset leaves the type's value");
    valid(model);
});

test("1.2.0 G-42: a site block's instance takes only its exposed parameters, no own classes", () => {
    const model = editor();
    const builder = model.startBuilder({from: "s1"}).builder;
    builder.exposed = [{key: "background", path: "s1", target: "props.background"}];
    const saved = model.saveBuilder(builder, {name: "Promo"});
    assert.equal(saved.ok, true, JSON.stringify(saved.diagnostics));
    const instance = model.node("mn").slots.default[0];
    assert.deepEqual(model.fields(instance.id, "xs").map((field) => field.key), ["background"]);
    assert.equal(model.setModifiers(instance.id, "m-t-2").reason, "closed");
});

test("1.2.0: the accent section and the grid that holds three columns on the phone", async () => {
    const model = editor();
    const made = model.insert({type: "layout.section", variant: "accent"}, model.placeAfter("s1"));
    const html = (await model.toHTML()).html;
    assert.match(html, new RegExp(`<section class="bg-primary color-on-primary[^"]*" data-sf-composition-id="${made.id}"`, "u"));
    const grid = model.insert({type: "layout.grid"}, model.placeInside(made.id));
    assert.equal(grid.ok, true, JSON.stringify(grid));
    assert.match((await model.toHTML()).html, /class="grid grid-col-3 gap-5"/u);
});

// ------------------------------------------------------------ editor-r1 E1: the Document's check

/** The test page with a list (made the way a person makes one: «- » at a paragraph's start). */
function withList() {
    const model = editor();
    model.setText("p2", "content", t("- a"));
    const first = model.markdownShortcut("p2");
    const second = model.splitText(first.id, 1);
    model.tick(5000);
    return {model, list: "p2", items: [first.id, second.id]};
}

test("E1: a list item dragged out of its list is no drop place, and the drop is refused with the page unchanged", () => {
    const {model, items} = withList();
    valid(model);
    const heard = [];
    model.subscribe((event) => heard.push(event.reason));
    const before = JSON.stringify(model.doc);
    const steps = model.undoStack.length;
    // The drop line asks first (sf-editor dropKept): a side drop and a drop line in a text area are refused.
    const beside = model.wouldKeep("dropBeside", items[1], "h1", "left");
    assert.equal(beside.ok, false);
    assert.equal(beside.reason, "invalid");
    assert.ok(beside.diagnostics.some((entry) => entry.code === "content_parent_invalid"));
    assert.equal(model.wouldKeep("move", items[1], {parent: "a1", slot: "default", index: 0}).reason, "invalid");
    assert.equal(JSON.stringify(model.doc), before, "asking changes nothing");
    assert.deepEqual(heard, [], "asking is heard by nobody");
    // Made anyway (a keyboard path, a host's call): refused, nothing changed, nothing heard.
    const dropped = model.dropBeside(items[1], "h1", "left");
    assert.equal(dropped.ok, false);
    assert.equal(dropped.reason, "invalid");
    const moved = model.move(items[1], {parent: "a1", slot: "default", index: 0});
    assert.equal(moved.reason, "invalid");
    assert.equal(JSON.stringify(model.doc), before);
    assert.equal(model.undoStack.length, steps, "a refused change leaves no step");
    assert.deepEqual(heard, []);
    assert.equal(model.valid, true);
    valid(model);
    // Inside its own list the item still moves, one step, heard once.
    assert.equal(model.wouldKeep("move", items[1], {parent: "p2", slot: "items", index: 0}).ok, true);
    const inside = model.move(items[1], {parent: "p2", slot: "items", index: 0});
    assert.equal(inside.ok, true);
    assert.deepEqual(model.node("p2").slots.items.map((node) => node.id), [items[1], items[0]]);
    assert.equal(model.undoStack.length, steps + 1);
    assert.deepEqual(heard, ["move"]);
    valid(model);
});

test("E1 / G-31: a required field cleared is refused as invalid; the page stays valid and the history unchanged", () => {
    const document = page();
    document.root.slots.regions[1].slots.default[0].slots.default[0].slots.default.push({id: "q1", type: "sample.quote", data: {author: "Author"}, slots: {default: [{id: "qp", type: "content.paragraph", data: {content: t("Said")}}]}});
    const model = editor({document, types: [cardsType, quoteType], editorManifests: [cardsEditor, quoteEditor], renderers: {"sample.cards": renderCards, "sample.quote": renderQuote}});
    const made = {id: "q1"};
    valid(model);
    const steps = model.undoStack.length;
    const cleared = model.setParam(made.id, "author", "");
    assert.equal(cleared.ok, false);
    assert.equal(cleared.reason, "invalid", "the check refuses it: the field is not a required one in the form");
    assert.equal(model.node(made.id).data.author, "Author");
    assert.equal(model.undoStack.length, steps);
    valid(model);
});

test("E1: undo stays open on a page the render refused; a reader without the right gets no undo", () => {
    const model = editor();
    model.remove("p2");
    assert.equal(model.canUndo, true);
    // sf-editor: read-only because the render refused the page, the history open.
    model.setReadOnly(true, {history: true});
    assert.equal(model.remove("p1"), false, "nothing else changes");
    assert.equal(model.undo().ok, true, "the step that broke it can be taken back");
    assert.deepEqual(ids(model.node("a1").slots.default), ["h1", "p1", "p2"]);
    assert.equal(model.redo().ok, true);
    // Read-only because the reader may not write: the history is closed too.
    model.setReadOnly(true);
    assert.equal(model.undo(), false);
    model.setReadOnly(false);
    assert.equal(model.undo().ok, true);
});

test("E1: a Document that came in failing the check is not valid (a host saves nothing), and is still edited around its problem but never made worse", () => {
    const broken = page();
    const area = broken.root.slots.regions[1].slots.default[0].slots.default[0];
    area.slots.default.push({id: "stray", type: "content.list-item", data: {content: t("stray")}});
    const model = editor({document: broken});
    assert.equal(model.valid, false, "sf-editor's change detail says valid: false and Save stays off");
    assert.equal(model.setText("p1", "content", t("Hello again")).ok, true, "text elsewhere is kept");
    assert.equal(model.moveBy("p2", -1).ok, true, "so is a move that adds no problem");
    const steps = model.undoStack.length;
    assert.equal(model.duplicate("stray").reason, "invalid", "a second stray item is refused");
    assert.equal(model.undoStack.length, steps);
    assert.equal(model.remove("stray").ok, true);
    assert.equal(model.valid, true, "removing the stray item makes the page valid again");
});

test("r1b R1 / G-24: a block the catalogue offers goes in with its own values still to fill; the check holds structure, not an empty picture", () => {
    const model = editor();
    const heard = [];
    model.subscribe((event) => heard.push(event.reason));
    // A picture, a file, an HTML block: each comes from the catalogue with a value to fill in (src, href, markup).
    for (const type of ["content.figure", "content.file", "content.html"]) {
        assert.equal(model.wouldKeep("insert", {type}, {parent: "a1", slot: "default", index: 1}).ok, true, type);
    }
    const made = model.insert({type: "content.figure"}, {parent: "a1", slot: "default", index: 1});
    assert.equal(made.ok, true, JSON.stringify(made));
    assert.deepEqual(heard, ["insert"]);
    // Not saved yet: the page names the block and the value to fill in.
    assert.equal(model.valid, false);
    const problem = model.diagnostics()[0];
    assert.equal(isValueProblem(problem), true, JSON.stringify(problem));
    const at = model.atPath(problem.path);
    assert.equal(at.node.id, made.id);
    assert.equal(at.key, "src");
    // The picture moves and is duplicated like any block; structure is still held.
    assert.equal(model.moveBy(made.id, 1).ok, true);
    assert.equal(model.duplicate(made.id).ok, true);
    // A value edit may not leave a value empty that was filled (G-31), and filling it makes the page valid.
    const figure = model.node(made.id);
    figure.data.src = "/a.png";
    model.remove(model.node("a1").slots.default.find((node) => node.type === "content.figure" && node.id !== made.id).id);
    assert.equal(model.valid, true, JSON.stringify(model.diagnostics()));
    // The list-item rule is not loosened by any of it.
    model.setText("p2", "content", t("- a"));
    const first = model.markdownShortcut("p2").id;
    const item = model.splitText(first, 1).id;
    assert.equal(model.move(item, {parent: "a1", slot: "default", index: 0}).reason, "invalid");
});

test("r1b R1: a value problem is a path inside a block's data or props; a placement problem is not", () => {
    assert.equal(isValueProblem({code: "schema_min_length", path: "$.root.slots.default[0].data.src"}), true);
    assert.equal(isValueProblem({code: "schema_required", path: "$.root.slots.default[0].data"}), true);
    assert.equal(isValueProblem({code: "content_parent_invalid", path: "$.root.slots.default[0].slots.default[2]"}), false);
    assert.equal(isValueProblem({code: "slot_cardinality", path: "$.root.slots.default[0].slots.items"}), false);
});

test("r1b R1: the canvas draws a page refused only for values from a copy without them; the stored page keeps them", () => {
    const doc = {root: {type: "layout.page", slots: {default: [{type: "demo.hero", slots: {media: [{type: "content.figure", data: {src: "", alt: "a"}}]}}]}}};
    const copy = withoutValueProblems(doc, [{code: "schema_min_length", path: "$.root.slots.default[0].slots.media[0].data.src"}]);
    assert.deepEqual(copy.root.slots.default[0].slots.media[0].data, {alt: "a"});
    // An address the check calls unsafe (the empty src) is drawn as a media reference no host knows: the placeholder.
    const picture = withoutValueProblems(doc, [{code: "schema_min_length", path: "$.root.slots.default[0].slots.media[0].data.src"}, {code: "unsafe_url", path: "$.root.slots.default[0].slots.media[0].data.src"}]);
    assert.deepEqual(picture.root.slots.default[0].slots.media[0].data, {src: UNFILLED_MEDIA, alt: "a"});
    assert.equal(doc.root.slots.default[0].slots.media[0].data.src, "", "the stored page is not touched");
    // A refusal about structure is not drawn around: the page stays refused.
    assert.equal(withoutValueProblems(doc, [{code: "schema_min_length", path: "$.root.slots.default[0].slots.media[0].data.src"}, {code: "content_parent_invalid", path: "$.root.slots.default[0]"}]), null);
    assert.equal(withoutValueProblems(doc, []), null);
    assert.equal(withoutValueProblems(doc, [{code: "schema_required", path: "$.root.slots.default[0].slots.media[0].data.title"}]), null, "nothing to take out");
});

test("r2 drop variant 2: the slots that take a block are the ones its drop would keep; a list item's are its list only", () => {
    const {model, list, items} = withList();
    const before = JSON.stringify(model.doc);
    const key = (entry) => `${entry.parent}/${entry.slot}`;
    // A list item moved: its own list, nothing else (the text areas take a list item only to break the page).
    assert.deepEqual(model.slotsFor("content.list-item", {movingId: items[1]}).map(key), [`${list}/items`]);
    // A paragraph moved: the open text areas, never the template's regions (locked) nor inside itself.
    const paragraph = model.slotsFor("content.paragraph", {movingId: "p1"}).map(key);
    assert.ok(paragraph.includes("a1/default"));
    assert.ok(!paragraph.some((entry) => entry.startsWith("hd/") || entry.startsWith("ft/")), "the template is locked");
    // A new block from the library is asked as its catalogue choice.
    assert.ok(model.slotsFor("content.paragraph", {choice: {type: "content.paragraph"}}).map(key).includes("a1/default"));
    assert.equal(JSON.stringify(model.doc), before, "asking changes nothing");
    valid(model);
});

test("r2 drop variant 2: ⌘/Ctrl+Shift+↑↓ steps to the next place that takes the block, over the ones that do not", () => {
    const {model, list, items} = withList();
    // Reading order of a paragraph's places in the area: before h1, before p1, before the list, (inside the list: none), after it.
    const places = model.placesFor("content.paragraph", {movingId: "p1"}).filter((place) => place.parent === "a1");
    assert.deepEqual(places.map((place) => place.index), [0, 1, 2, 3]);
    // p1 down: the next place in reading order that takes it, the first list item's text (an item holds
    // paragraphs); every place offered is one the move would keep.
    const all = model.placesFor("content.paragraph", {movingId: "p1"});
    for (const place of all) assert.ok(["same", undefined].includes(model.wouldKeep("move", "p1", place).reason), JSON.stringify(place));
    const down = model.stepPlace("p1", 1);
    const here = all.findIndex((place) => place.parent === "a1" && place.index === 1);
    assert.deepEqual(down, all[here + 2]);
    assert.equal(down.parent, items[0]);
    assert.equal(model.move("p1", down).ok, true);
    assert.equal(model.place("p1").parent.id, items[0]);
    // Up again: back into the area, before the list.
    const up = model.stepPlace("p1", -1);
    assert.deepEqual(up, {parent: "a1", slot: "default", index: 1});
    // A list item steps inside its list only: at the list's top there is nowhere further up.
    assert.equal(model.stepPlace(items[0], -1), null);
    assert.deepEqual(model.stepPlace(items[0], 1), {parent: list, slot: "items", index: 2});
    valid(model);
});

test("1.7.1: only a block whose text is its drawn element is typed on the canvas; Enter on a table types nothing", () => {
    const doc = page();
    const area = doc.root.slots.regions[1].slots.default[0].slots.default[0];
    area.slots.default.push({id: "t1", type: "content.table", data: {caption: t("Prices"), rows: [[t("Plan"), t("Price")], [t("Basic"), t("10")]]}});
    const model = editor({document: doc});
    valid(model);
    assert.equal(model.typesOnCanvas("p1"), true);
    assert.equal(model.typesOnCanvas("h1"), true);
    assert.equal(model.typesOnCanvas("t1"), false);
    assert.equal(model.typesOnCanvas("a1"), false);
    model.select("t1");
    const down = model.down();
    assert.notEqual(down.typing, true, JSON.stringify(down));
    assert.equal(model.typing, null);
    assert.equal(model.selected, "t1");
    // A block with children passes the choice down instead of typing its title.
    const alert = model.insert({type: "content.alert"}, {parent: "a1", slot: "default", index: 0});
    assert.equal(alert.ok, true, JSON.stringify(alert));
    assert.equal(model.typesOnCanvas(alert.id), false);
    model.select(alert.id);
    const child = model.firstChoosable(model.node(alert.id));
    assert.ok(child, "an alert from the catalogue has a first block");
    const into = model.down();
    assert.notEqual(into.typing, true, JSON.stringify(into));
    assert.equal(into.id, child.id);
    assert.equal(model.typing, null);
    // Text still types.
    model.select("p1");
    assert.equal(model.down().typing, true);
});

test("Unknown and foreign blocks (owner 2026-12-10): the page stays valid, the block is moved and deleted, never typed in, kept on save", () => {
    const doc = page();
    const area = doc.root.slots.regions[1].slots.default[0].slots.default[0];
    area.slots.default.push(
        {id: "u1", type: "docara.hero", data: {title: "Hello"}, slots: {default: [{id: "u1p", type: "content.paragraph", data: {content: t("inner")}}]}},
        {id: "f1", type: "content.foreign", data: {source: "markdown", raw: ":::hero\nHello\n:::"}},
    );
    const model = editor({document: doc});
    valid(model);
    assert.equal(model.isForeign("u1"), true);
    assert.equal(model.isForeign("f1"), true);
    assert.equal(model.isForeign("p1"), false);
    assert.equal(model.typesOnCanvas("u1"), false);
    assert.deepEqual(model.fields("u1"), []);
    model.select("u1");
    assert.notEqual(model.down().typing, true);
    // Moved like any block, and its own data and children travel untouched.
    const moved = model.moveBy("u1", -1);
    assert.equal(moved.ok, true, JSON.stringify(moved));
    const kept = model.node("u1");
    assert.deepEqual(kept.data, {title: "Hello"});
    assert.equal(kept.slots.default[0].id, "u1p");
    valid(model);
    // Deleted like any block.
    assert.equal(model.remove("f1").ok, true);
    assert.equal(model.node("f1"), null);
    valid(model);
});

// Desk return R1 (1.8.0 round 1): additional classes set to mt-2 were saved
// as modifiers on a foreign block. No panel write reaches such a block.
test("Nothing written by the panel or typing reaches a foreign or unknown block", () => {
    const doc = page();
    const area = doc.root.slots.regions[1].slots.default[0].slots.default[0];
    area.slots.default.push(
        {id: "u1", type: "shop.promo", data: {title: "Sale"}},
        {id: "f1", type: "content.foreign", data: {source: "markdown", raw: ":::hero\nHello\n:::"}},
    );
    const model = editor({document: doc});
    const before = JSON.stringify(model.doc);
    for (const id of ["u1", "f1"]) {
        assert.equal(model.setModifiers(id, ["mt-2"], []), false, id);
        assert.equal(model.setParam(id, "tone", "accent"), false, id);
        assert.equal(model.resetParam(id, "tone"), false, id);
        assert.equal(model.setSettings(id, "items", {page_size: 3}), false, id);
        assert.equal(model.setSource(id, "items", "news"), false, id);
        assert.equal(model.setRuntime(id, "items", "x", {}), false, id);
        assert.equal(model.setText(id, "title", t("typed")), false, id);
        assert.equal(model.writeText(id, "title", "typed"), false, id);
        assert.equal(model.startTyping(id), false, id);
    }
    assert.equal(JSON.stringify(model.doc), before);
    // A native block is still written.
    assert.notEqual(model.setModifiers("p1", ["mt-2"], []), false);
    valid(model);
});

test("A refused save points at a block (owner 2026-12-10): the three spellings of a storage diagnostic's path", () => {
    const model = editor({document: page()});
    assert.equal(model.blockAtPortPath("node:p1"), "p1");
    assert.equal(model.blockAtPortPath("node:nope"), null);
    const check = model.validate();
    assert.equal(check.valid, true);
    // The Framework check's spelling and a JSON Pointer reach the same block.
    const trail = [];
    let node = model.doc.root;
    const pointer = ["/root"];
    const dollar = ["$.root"];
    while (node.id !== "p1") {
        const [slot, list] = Object.entries(node.slots ?? {}).find(([, items]) => items.some((item) => JSON.stringify(item).includes('"id":"p1"')));
        const index = list.findIndex((item) => JSON.stringify(item).includes('"id":"p1"'));
        pointer.push(`slots/${slot}/${index}`);
        dollar.push(`.slots.${slot}[${index}]`);
        trail.push(list[index].id);
        node = list[index];
    }
    assert.equal(model.blockAtPortPath(`${pointer.join("/")}/data/content`), "p1");
    assert.equal(model.blockAtPortPath(`/values/ru${pointer.join("/")}`), "p1");
    assert.equal(model.blockAtPortPath(`${dollar.join("")}.data.content`), "p1");
    // The page itself, or a path outside the Document, points at no block.
    assert.equal(model.blockAtPortPath("/root"), null);
    assert.equal(model.blockAtPortPath("/values"), null);
    assert.equal(model.blockAtPortPath(""), null);
});

test("1.7.3: the empty page's untouched starter line is not saved once the page holds anything else", () => {
    const fresh = () => new EditorModel({document: emptyDocument("page"), now: () => 0});
    const ids = (document) => {
        const seen = [];
        const visit = (node) => { seen.push(node.id); for (const list of Object.values(node.slots ?? {})) list.forEach(visit); };
        visit(document.root);
        return seen;
    };
    // An untouched empty page is saved as it is: there is nothing else.
    const empty = fresh();
    assert.equal(withoutStarter(empty.doc), empty.doc);

    // Larena 1.7.69: a heading, a paragraph and a figure added above the line, inside the starter area.
    const above = fresh();
    above.select("p1");
    for (const type of ["content.heading", "content.paragraph", "content.figure"]) {
        const at = above.place("p1");
        const made = above.insert({type}, {parent: at.parent.id, slot: at.slot, index: at.index});
        assert.equal(made.ok, true);
        if (type === "content.figure") assert.equal(above.setParam(made.id, "src", "media:7").ok, true);
    }
    const kept = withoutStarter(above.doc);
    assert.ok(!ids(kept).includes("p1"));
    assert.ok(ids(kept).includes("a1") && ids(kept).includes("s1"));
    assert.ok(ids(above.doc).includes("p1"), "the canvas keeps the line to type in");
    assert.deepEqual(Composition.validate(kept).diagnostics, []);

    // A new section above: the starter section, area and line all go.
    const section = fresh();
    assert.equal(section.insert({type: "layout.section"}, {parent: "root", slot: "default", index: 0}).ok, true);
    const alone = withoutStarter(section.doc);
    assert.deepEqual(ids(alone).filter((id) => ["s1", "a1", "p1"].includes(id)), []);
    assert.equal(alone.root.slots.default.length, 1);
    assert.deepEqual(Composition.validate(alone).diagnostics, []);

    // The author changed the section: it stays, only the line and the empty area go.
    const wide = fresh();
    assert.equal(wide.setParam("s1", "width", "wide").ok, true);
    assert.equal(wide.insert({type: "layout.section"}, {parent: "root", slot: "default", index: 0}).ok, true);
    const changed = withoutStarter(wide.doc);
    assert.ok(ids(changed).includes("s1") && !ids(changed).includes("a1") && !ids(changed).includes("p1"));

    // The author typed in the line: it is not the starter any more and stays.
    const typed = fresh();
    typed.setText("p1", "content", [{type: "text", value: "Hello"}]);
    assert.equal(typed.insert({type: "layout.section"}, {parent: "root", slot: "default", index: 0}).ok, true);
    assert.equal(withoutStarter(typed.doc), typed.doc);

    // An empty paragraph the author made is never taken out.
    const own = fresh();
    own.select("p1");
    const made = own.insert({type: "content.paragraph"}).id;
    const ownKept = withoutStarter(own.doc);
    assert.ok(ids(ownKept).includes(made) && !ids(ownKept).includes("p1"));
});

test("1.8.1: every block the catalogue inserts, left unfilled, is drawn on its own and never stops the page", async () => {
    const draw = (model, doc) => Composition.render(doc, {registry: model.canvasRegistry, preview: true, options: {embedded: true, unknown: "placeholder"}});
    const probe = new EditorModel({document: emptyDocument("page"), now: () => 0});
    const types = [...new Set(catalogueAt(probe, null).items.map((item) => item.type))];
    assert.ok(types.includes("content.math") && types.includes("content.code"));
    const isolated = [];
    const fieldsChecked = [];
    for (const type of types) {
        const model = new EditorModel({document: emptyDocument("page"), now: () => 0});
        model.setText("p1", "content", [{type: "text", value: "Kept"}]);
        model.select("p1");
        const made = model.insert({type});
        assert.equal(made.ok, true, `${type} is inserted`);
        // Every required text value has a field in the panel, the type with no editor manifest (raw HTML) too;
        // left empty, the page is refused for saving with the block and the key, and filling it lifts that.
        const keys = requiredTextKeys(model.manifestOf(type));
        for (const key of keys) {
            // In the panel, or edited in place on the canvas (the block standard: code, a formula's source).
            assert.ok(model.fields(made.id).some((field) => field.plane === "data" && field.target === key) || model.fieldAt(made.id, key)?.kind === "text-run", `${type}: a field for ${key}`);
            assert.ok(model.diagnostics().some((entry) => entry.code === "required_empty" && entry.node === made.id && entry.path.endsWith(`.data.${key}`)), `${type}: empty ${key} is not saved`);
            const inPlace = model.fieldAt(made.id, key)?.kind === "text-run";
            assert.equal((inPlace ? model.setField(made.id, key, "x") : model.setParam(made.id, key, "x")).ok, true, `${type}: ${key} is filled ${inPlace ? "in place" : "in the panel"}`);
            assert.equal(model.diagnostics().some((entry) => entry.code === "required_empty" && entry.node === made.id), false, `${type}: filled`);
            model.setParam(made.id, key, "");
        }
        if (keys.length) fieldsChecked.push(type);
        let doc = model.toJSON();
        let result = await draw(model, doc);
        for (let round = 0; !result.html && round < 5; round += 1) {
            const aside = withoutValueProblems(doc, result.diagnostics) ?? doc;
            const again = aside === doc ? null : await draw(model, aside);
            if (again?.html) { result = again; break; }
            const set = isolateInvalid(aside, (again ?? result).diagnostics);
            assert.ok(set, `${type}: the check names a block, not the page (${JSON.stringify(result.diagnostics)})`);
            isolated.push(type);
            doc = set.document;
            result = await draw(model, doc);
        }
        // A block with no renderer here (a diagram) is left out with renderer_unavailable: the editor puts it aside as a plate.
        const missing = (result.diagnostics ?? []).filter((entry) => entry.code === "renderer_unavailable" && entry.node === made.id);
        if (missing.length) {
            const set = isolateInvalid(doc, missing.map((entry) => ({...entry, path: `node:${entry.node}`})));
            assert.deepEqual(set.ids, [made.id], type);
            result = await draw(model, set.document);
        }
        assert.ok(result.html, `${type}: the page is drawn`);
        assert.ok(result.html.includes('data-sf-composition-id="p1"'), `${type}: the rest of the page is drawn`);
        assert.ok(result.html.includes(`data-sf-composition-id="${made.id}"`), `${type}: the new block keeps its place to be chosen`);
    }
    // Nothing the catalogue inserts needs putting aside any more: required text starts empty.
    assert.deepEqual(isolated, []);
    for (const type of ["content.math", "content.html", "content.code"]) assert.ok(fieldsChecked.includes(type), `${type} checked: ${fieldsChecked}`);

    // The Formula of the owner's test: it comes with an empty source, has a field for it, and is filled there.
    const model = new EditorModel({document: emptyDocument("page"), now: () => 0});
    model.select("p1");
    const math = model.insert({type: "content.math"}).id;
    assert.equal(model.node(math).data.source, "");
    // Since 1.10.0 (the block standard) its source is edited in place, a drawn text: not in the panel.
    assert.equal(model.fields(math).some((field) => field.key === "source"), false);
    assert.equal(model.fieldAt(math, "source").field.constraints.view, "drawn");
    assert.equal(model.setField(math, "source", "E = mc^2").ok, true);
    assert.equal(model.node(math).data.source, "E = mc^2");
    // Filled, it passes the check; a site without a formula renderer leaves it to the plate (renderer_unavailable), the page drawn.
    const filled = await draw(model, model.toJSON());
    assert.ok(filled.html.includes('data-sf-composition-id="p1"'));
    assert.ok(filled.html.includes(`data-sf-composition-id="${math}"`) || filled.diagnostics.some((entry) => entry.code === "renderer_unavailable" && entry.node === math));
    assert.equal(filled.diagnostics.some((entry) => entry.code === "schema_required"), false);

    // A page stored with a Formula that has no source at all (an older editor): the block is put aside, the page drawn.
    const stored = emptyDocument("page");
    stored.root.slots.default[0].slots.default[0].slots.default.push({id: "m1", type: "content.math"});
    const loaded = new EditorModel({document: stored, now: () => 0});
    const refused = await draw(loaded, stored);
    assert.equal(refused.html, "");
    const set = isolateInvalid(stored, refused.diagnostics);
    assert.deepEqual(set.ids, ["m1"]);
    const drawn = await draw(loaded, set.document);
    assert.ok(drawn.html.includes('data-sf-composition-id="m1"') && drawn.html.includes('data-sf-composition-id="p1"'));
});

test("1.8.1: isolateInvalid reads every spelling of a path and refuses a page-level problem", () => {
    const doc = emptyDocument("page");
    doc.root.slots.default[0].slots.default[0].slots.default.push({id: "m1", type: "content.math", data: {}});
    for (const path of ["$.root.slots.default[0].slots.default[0].slots.default[1].data.source", "/root/slots/default/0/slots/default/0/slots/default/1/data/source", "/values/ru/root/slots/default/0/slots/default/0/slots/default/1", "node:m1"]) {
        const set = isolateInvalid(doc, [{code: "schema_required", path}]);
        assert.deepEqual(set.ids, ["m1"], path);
        assert.equal(JSON.stringify(set.document).includes('"content.math"'), false);
        assert.equal(JSON.stringify(doc).includes('"content.math"'), true, "the Document itself is not changed");
    }
    assert.equal(isolateInvalid(doc, [{code: "document_id_invalid", path: "$.id"}]), null);
    assert.equal(isolateInvalid(doc, [{code: "x", path: "$.root.props.x"}]), null);
});

test("printedTypes: with none every type is offered; with a list only the listed types and families are made", () => {
    const page = () => {
        const doc = emptyDocument("page");
        doc.root.slots.default[0].slots.default[0].slots.default.push({id: "t1", type: "content.table", data: {rows: [[[], []], [[], []]]}});
        doc.root.slots.default[0].slots.default[0].slots.default[0].data.content = [{type: "text", value: "Hello"}];
        return doc;
    };
    const offered = (model) => new Set(catalogueAt(model, null).items.map((item) => item.type));

    // No list (and anything that is not an array): no filter, the behaviour of today.
    const free = new EditorModel({document: page(), now: () => 0});
    assert.equal(free.printed, null);
    assert.equal(normalizePrinted("content.*"), null);
    assert.ok(offered(free).has("content.table") && offered(free).has("layout.columns"));
    assert.equal(free.unprinted("t1"), false);

    // A site that prints headings, lists and pictures only.
    const site = new EditorModel({document: page(), now: () => 0, printedTypes: ["content.heading", "content.list", "content.figure", "not a type", 7]});
    const types = offered(site);
    assert.ok(types.has("content.heading") && types.has("content.figure") && types.has("content.paragraph") && types.has("layout.section"));
    assert.ok(!types.has("content.table") && !types.has("content.quote") && !types.has("layout.columns"));
    site.select("p1");
    assert.deepEqual(site.insert({type: "content.quote"}), {ok: false, reason: "not-printed"});
    assert.equal(site.insert({type: "content.heading"}).ok, true);
    assert.deepEqual(site.insertFromSlash({type: "content.code"}, "p1"), {ok: false, reason: "not-printed"});
    assert.deepEqual(site.splitColumns("p1"), {ok: false, reason: "not-printed"});
    assert.equal(site.standsBeside("content.heading"), false);
    // A Markdown shortcut makes only a printed block: "> " (a quote) is not, "- " (a list) is.
    site.setText("p1", "content", [{type: "text", value: "> quote"}]);
    assert.deepEqual(site.markdownShortcut("p1"), {ok: false, reason: "not-printed"});
    site.setText("p1", "content", [{type: "text", value: "- item"}]);
    assert.equal(site.markdownShortcut("p1").ok, true);

    // A block already on the page whose type the site does not print: kept, saved, marked; no copy of it.
    assert.equal(site.unprinted("t1"), true);
    assert.deepEqual(site.duplicate("t1"), {ok: false, reason: "not-printed"});
    assert.ok(JSON.stringify(site.toJSON()).includes("\"t1\""));
    assert.equal(site.remove("t1").ok, true);

    // A family: content.* prints every content type; the list can change while editing.
    site.setPrinted(["content.*", "layout.columns"]);
    assert.equal(site.unprinted("p1"), false);
    assert.ok(offered(site).has("content.table") && offered(site).has("layout.columns"));
    site.setPrinted(null);
    assert.equal(site.printed, null);
});

test("printedTypes, desk return R2: a part (a list's item, a tab) follows its parent; entries left out are warned about", () => {
    const t = (value) => [{type: "text", value}];
    const doc = {schema: "simai.composition.document", schema_version: 1, id: "page", profile: "ui-layout", locale: "ru",
        root: {id: "root", type: "layout.page", slots: {default: [
            {id: "l1", type: "content.list", slots: {items: [{id: "i1", type: "content.list-item", data: {content: t("один")}}]}},
            {id: "tb", type: "content.tabs", slots: {tabs: [{id: "tab1", type: "content.tab", data: {title: "Первая"}, slots: {default: []}}]}},
        ]}}};
    const warned = [];
    const warn = console.warn;
    console.warn = (text) => warned.push(String(text));
    try {
        const site = new EditorModel({document: doc, now: () => 0, printedTypes: ["content.list", "content.tabs", "content.", 5]});
        // The parts are not marked; the printed blocks are not either.
        for (const id of ["l1", "i1", "tb", "tab1"]) assert.equal(site.unprinted(id), false, id);
        // A part is made in its parent's slot though its own type is not listed.
        assert.equal(site.insert({type: "content.list-item"}, {parent: "l1", slot: "items", index: 1}).ok, true);
        assert.equal(site.duplicate("i1").ok, true);
        // Outside its parent a part's type is still not printed.
        assert.equal(site.prints("content.list-item"), false);
        // A tabs block's tabs follow it too; with tabs not printed the stored tabs block is marked, its tab is not.
        site.setPrinted(["content.list"]);
        assert.equal(site.unprinted("tb"), true);
        assert.equal(site.unprinted("tab1"), false);
        // Entries left out are warned about; a list of only such entries says nothing is left.
        assert.ok(warned.some((text) => text.includes("content.") && text.includes("5") && !text.includes("nothing is left")), warned);
        site.setPrinted(["*", " content.table"]);
        assert.ok(warned.some((text) => text.includes("nothing is left")), warned);
        const before = warned.length;
        site.setPrinted(["content.*"]);
        assert.equal(warned.length, before);
    } finally {
        console.warn = warn;
    }
});

test("a press chooses as in Figma (S4): the outermost content block, then one level deeper, layout passed over", () => {
    const model = editor();
    const quote = model.insert({type: "content.quote"}, model.placeAfter("p2"));
    assert.equal(quote.ok, true);
    model.finishTyping?.();
    model.typing = null;
    const inner = model.node(quote.id).slots.default[0].id;
    model.select(null);
    assert.equal(model.pressTarget("p1"), "p1", "a paragraph in an area: the paragraph itself");
    assert.equal(model.pressTarget(inner), quote.id, "a paragraph in a quote: the quote first");
    model.select(quote.id);
    assert.equal(model.pressTarget(inner), inner, "inside the chosen quote: one level deeper");
    model.select(inner);
    assert.equal(model.pressTarget(inner), inner, "the chosen block stays; the caller puts the caret");
    model.select("p1");
    assert.equal(model.pressTarget(inner), quote.id, "a press elsewhere starts again from the outermost");
    assert.equal(model.pressTarget("s1"), "s1", "a press on layout alone chooses the layout");
});

test("1.12.0: the empty typed-in line an inserted box gets keeps its variant open; a typed word closes it", () => {
    const model = editor();
    const first = model.manifestOf("layout.section").variants[0];
    const section = model.insert({type: "layout.section", variant: first.id}, model.placeAfter("s1"));
    assert.equal(section.ok, true);
    const {list, current} = model.variants(section.id);
    assert.ok(list.length >= 2 && current, "the section offers its variants");
    const line = model.insert({type: "content.paragraph"}, model.placeInside(section.id));
    assert.equal(line.ok, true);
    assert.equal(model.variants(section.id).open, true, "an empty line is no change of the author's");
    const other = list.find((variant) => variant.id !== current.id);
    assert.equal(model.setVariant(section.id, other.id).ok, true);
    assert.equal(model.variantOf(model.node(section.id)).id, other.id);
    model.undo();
    model.setText(line.id, "content", [{type: "text", value: "Hello"}]);
    assert.equal(model.variants(section.id).open, false, "typed words keep the variant fixed");
});

test("S3: a block's variant is chosen after the insert while it is untouched; a text block converts both ways", () => {
    const model = editor();
    const cards = model.insert({type: "sample.cards", variant: "three-columns"}, model.placeAfter("s1"));
    assert.equal(cards.ok, true);
    const id = cards.id;
    const variants = model.variants(id);
    assert.equal(variants.open, true);
    assert.equal(variants.current.id, "three-columns");
    assert.ok(variants.list.some((variant) => variant.id === "list"));
    assert.equal(model.setVariant(id, "list").ok, true);
    assert.equal(model.variantOf(model.node(id)).id, "list");
    assert.equal(model.node(id) !== null, true, "the block keeps its id");
    model.undo();
    assert.equal(model.variantOf(model.node(id)).id, "three-columns");

    const words = (value) => [{type: "text", value}];
    const at = model.insert({type: "content.paragraph"}, model.placeInside("a1"));
    model.setText(at.id, "content", words("Hello"));
    // The targets are the block's converts_to (block standard F5), own type left out.
    const kinds = model.conversions(at.id);
    const types = kinds.map((kind) => kind.type);
    assert.ok(["content.heading", "content.list", "content.quote", "content.code"].every((type) => types.includes(type)) && !types.includes("content.paragraph"));
    assert.equal(kinds.find((kind) => kind.type === "content.heading").lost, false);
    assert.equal(kinds.find((kind) => kind.type === "content.code").lost, true, "rich text to code loses formatting: the editor asks first");
    const plain = (value) => (value ?? []).map((entry) => entry.value ?? "").join("");
    assert.equal(model.convert(at.id, "content.list").ok, true, "text into a place starts its first block");
    const list = model.node(at.id);
    assert.equal(list.type, "content.list");
    assert.deepEqual(list.slots.items.map((item) => [item.type, plain(item.data.content)]), [["content.list-item", "Hello"]]);
    assert.equal(model.convert(at.id, "content.heading").ok, true, "a place into text keeps its first block's text");
    assert.equal(model.node(at.id).type, "content.heading");
    assert.equal(plain(model.node(at.id).data.content), "Hello");
    assert.equal(model.node(at.id).data.level, 2, "an unmapped target field starts by kind");
    assert.equal(model.convert(at.id, "content.code").ok, true);
    assert.equal(model.node(at.id).data.code, "Hello", "rich text onto plain keeps the words");
    assert.equal(model.convert(at.id, "content.paragraph").ok, true);
    assert.equal(plain(model.node(at.id).data.content), "Hello");
    assert.equal(model.convert(at.id, "content.paragraph").ok, false, "a block does not become its own type");
    model.undo();
    assert.equal(model.node(at.id).type, "content.code", "one undo returns the block before the conversion");
    // The gear's fields are the ones the editor manifest marks quick (F5).
    assert.equal(model.node("s1").type, "layout.section");
    assert.deepEqual(model.fields("s1").filter((field) => field.quick).map((field) => field.key).sort(), ["background", "padding_y", "width"]);
    const bare = editor({document: {...emptyDocument("bare"), root: {id: "root", type: "layout.page", slots: {default: []}}}});
    const started = bare.startPage();
    assert.equal(started.ok, true);
    assert.equal(bare.node(started.id).type, "content.paragraph");
    assert.equal(bare.typing?.id, started.id, "the caret is in the new line at once");
    assert.deepEqual(bare.doc.root.slots.default.map((node) => node.type), ["content.paragraph"], "just a paragraph on the page: no section the author did not add (owner, round 3)");
});

test("every declared conversion loss is named in words, never by its bare key (desk 1.11.0 R1)", async () => {
    const {readFile} = await import("node:fs/promises");
    for (const lang of ["ru", "en"]) {
        const words = JSON.parse(await readFile(new URL(`../src/smart/editor/lang/${lang}.json`, import.meta.url), "utf8")).runtime;
        assert.ok(words["convert-loss-other"], `${lang}: a loss with no word and no label is "other fields"`);
        assert.ok(!/\{losses\}$/u.test(words["convert-confirm"]) || /:\s*\{losses\}$/u.test(words["convert-confirm"]), `${lang}: the losses follow a colon, so one or many read alike`);
        for (const manifest of Composition.BUILTIN_EDITOR_MANIFESTS) {
            for (const entry of manifest.converts_to ?? []) {
                for (const loss of entry.losses ?? []) {
                    const field = (manifest.fields ?? []).find((item) => item?.key === loss || item?.target === loss);
                    assert.ok(words[`convert-loss-${loss}`] || field?.label_key, `${lang}: ${manifest.type} → ${entry.type} loses "${loss}" with no word; it falls back to "other fields"`);
                }
            }
        }
    }
});

test("completeStart gives a block the data fields it lacks as a new one starts them, one undo step", () => {
    const model = new EditorModel({document: {...page(), root: {id: "root", type: "layout.page", slots: {default: [{id: "f1", type: "content.figure", data: {src: "media:x"}}]}}}});
    const before = model.undoStack.length;
    assert.equal(model.completeStart("f1").ok, true);
    assert.deepEqual(model.node("f1").data, {src: "media:x", alt: ""});
    assert.equal(model.undoStack.length, before + 1);
    assert.equal(model.completeStart("f1").same, true);
});

test("search puts the block whose own name holds the words before one its keywords name", () => {
    const items = [
        {type: "form.select", group: "forms", label: "Выпадающий список", keywords: {ru: ["список", "выбор"]}},
        {type: "content.code", group: "text", label: "Код", keywords: {ru: ["список строк"]}},
        {type: "content.list", group: "text", label: "Список", keywords: {}},
    ];
    assert.deepEqual(searchItems(items, "список").map((item) => item.type), ["content.list", "form.select", "content.code"]);
});

test("a table's value per column: align and widths follow the columns, one per column (1.14.0)", async () => {
    const {readColumns, shiftColumns, columnValue, columnBlank} = await import("../src/smart/editor/js/fields.mjs");
    assert.deepEqual(readColumns(undefined, 3), [null, null, null]);
    assert.deepEqual(readColumns("center", 2), ["center", "center"]);
    assert.deepEqual(readColumns([10], 3), [10, null, null]);
    assert.deepEqual(shiftColumns([10, 20, 30], 3, {op: "column-after", column: 1}), [10, 20, 20, 30]);
    assert.deepEqual(shiftColumns([10, 20, 30], 3, {op: "column-before", column: 0}), [10, 10, 20, 30]);
    assert.deepEqual(shiftColumns(["start", "end"], 2, {op: "column-remove", column: 0}), ["end"]);
    assert.equal(shiftColumns(undefined, 2, {op: "column-after", column: 0}), undefined);
    assert.deepEqual(shiftColumns(40, 2, {op: "column-after", column: 0}), [40, 40, 40]);
    const align = {choices: ["start", "center", "end"]};
    const widths = {constraints: {min: 1, max: 100}};
    assert.equal(columnValue(align, "center"), "center");
    assert.equal(columnValue(align, "left"), null);
    assert.equal(columnValue(widths, "40"), 40);
    assert.equal(columnValue(widths, 0), null);
    assert.equal(columnValue(widths, "4.5"), null);
    assert.equal(columnBlank(align, 3), "start");
    assert.equal(columnBlank(widths, 3), 33);
});

test("1.17.2: a table's column widths are not offered in the panel, stored ones stay and follow the columns", () => {
    const doc = page();
    const area = doc.root.slots.regions[1].slots.default[0].slots.default[0];
    area.slots.default.push({id: "t1", type: "content.table", props: {widths: [70, 30]}, data: {rows: [[t("Plan"), t("Price")], [t("Basic"), t("10")]]}});
    const model = editor({document: doc});
    assert.deepEqual(model.panelColumns("t1"), [], "neither the widths nor the alignment (the table bar's)");
    assert.ok(!model.fields("t1").some((field) => field.key === "widths"));
    // Typing in a cell and changing another setting leave them as they are.
    assert.equal(model.setField("t1", "rows.1.1", t("12")).ok, true);
    assert.equal(model.setParam("t1", "look", "stripe").ok, true);
    assert.deepEqual(model.node("t1").props.widths, [70, 30]);
    // They still count the columns, or the Document would be refused (table_widths_count).
    assert.equal(model.editTableField("t1", "rows", {op: "column-after", column: 0}).ok, true);
    assert.deepEqual(model.node("t1").props.widths, [70, 70, 30]);
    valid(model);
    assert.equal(model.editTableField("t1", "rows", {op: "column-remove", column: 0}).ok, true);
    assert.deepEqual(model.node("t1").props.widths, [70, 30]);
    valid(model);
});

test("1.14.0: a table's align and widths are edited per column, never in the panel form, and follow added and removed columns", () => {
    const doc = page();
    const area = doc.root.slots.regions[1].slots.default[0].slots.default[0];
    area.slots.default.push({id: "t1", type: "content.table", data: {rows: [[t("Plan"), t("Price")], [t("Basic"), t("10")]]}});
    const model = editor({document: doc});
    const keys = model.fields("t1").map((field) => field.key);
    assert.ok(!keys.includes("align") && !keys.includes("widths"), keys.join(","));
    const columns = Object.fromEntries(model.columnValues("t1").map((entry) => [entry.key, entry]));
    assert.deepEqual(columns.align.values, [null, null]);
    assert.deepEqual(columns.align.shown, ["start", "start"]);
    assert.deepEqual(columns.widths.shown, [50, 50]);
    assert.equal(model.setColumnValue("t1", "align", 1, "end").ok, true);
    assert.deepEqual(model.node("t1").props.align, ["start", "end"]);
    assert.equal(model.setColumnValue("t1", "widths", 0, "70").ok, true);
    assert.deepEqual(model.node("t1").props.widths, [70, 50]);
    assert.equal(model.setColumnValue("t1", "widths", 0, 0).reason, "invalid");
    assert.equal(model.setColumnValue("t1", "align", 5, "end").reason, "unknown");
    valid(model);
    // A column added after the second takes its values; one removed takes its own along.
    assert.equal(model.editTableField("t1", "rows", {op: "column-after", column: 1}).ok, true);
    assert.deepEqual(model.node("t1").props.align, ["start", "end", "end"]);
    assert.deepEqual(model.node("t1").props.widths, [70, 50, 50]);
    valid(model);
    assert.equal(model.editTableField("t1", "rows", {op: "column-remove", column: 0}).ok, true);
    assert.deepEqual(model.node("t1").props.widths, [50, 50]);
    assert.deepEqual(model.node("t1").props.align, ["end", "end"]);
    valid(model);
    // One undo per step; reset takes the values out.
    model.undo();
    assert.deepEqual(model.node("t1").props.widths, [70, 50, 50]);
    assert.equal(model.resetColumnValues("t1", "widths").ok, true);
    assert.equal(model.node("t1").props.widths, undefined);
    valid(model);
});
