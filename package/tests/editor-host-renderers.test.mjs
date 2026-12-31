import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import "../src/core/js/composition/index.mjs";
import {EditorModel} from "../src/smart/editor/js/model.mjs";

// A host's own renderers and the typing. The element cannot be loaded here; its
// own methods are taken from its source (EDITOR_SOURCE: another version's index.js).
const source = readFileSync(process.env.EDITOR_SOURCE ?? new URL("../src/smart/editor/index.js", import.meta.url), "utf8");
const method = (name, scope = {}) => {
    const found = new RegExp(`^    (async )?${name}\\([^\\n]*\\) \\{\\n[\\s\\S]*?^    \\}$`, "mu").exec(source);
    assert.ok(found, `index.js has ${name}`);
    return new Function(...Object.keys(scope), `return {${found[0]}}.${name}`)(...Object.values(scope));
};

const text = (value) => [{type: "text", value}];
const words = (content) => content.map((entry) => entry.value).join("");
// A host's block with a text of its own, drawn by the host.
const noteType = {...structuredClone(new EditorModel({}).manifestOf("content.paragraph")), type: "site.note", renderer: {kind: "registered", name: "site.note"}};
const doc = () => ({
    schema: "simai.composition.document", schema_version: 1, id: "page", profile: "ui-layout", locale: "en",
    root: {id: "root", type: "layout.page", slots: {default: [{id: "s1", type: "layout.section", slots: {default: [
        {id: "a1", type: "layout.area", slots: {default: [
            {id: "n1", type: "site.note", data: {content: text("Stored")}},
            {id: "p1", type: "content.paragraph", data: {content: text("Next")}},
        ]}},
    ]}}]}},
});

test("a letter in a block the host draws, the draft saved, another block chosen: the canvas keeps what was typed", () => {
    const model = new EditorModel({document: doc(), types: [noteType], renderers: {"site.note": ({node}) => `<p>${words(node.data.content)}</p>`}});
    assert.equal(model.typesOnCanvas("n1"), true);
    model.select("n1");
    assert.equal(model.startTyping("n1").ok, true);
    const element = {isConnected: true, ownerDocument: {}, shown: "Stored typed", replaceChildren(value) { this.shown = value; }};
    const one = {
        model, sessionElement: element, sessionId: "n1", lockNote: null,
        // The inline session puts the element's first DOM back when it commits.
        session: {commit() { element.shown = "Stored"; }},
        finishSession: method("finishSession", {renderInlineDom: (_, content) => words(content)}),
        blockElement: () => null, closeCatalogue() {}, announce() {}, refresh() {}, placeOverlays() {},
        choose: method("choose"),
    };
    model.setText("n1", "content", text("Stored typed"));
    // The save's answer changes neither the Document nor the canvas; the host sets nothing.
    one.choose("p1");
    assert.equal(model.selected, "p1");
    assert.equal(element.shown, "Stored typed");
    assert.equal(words(model.node("n1").data.content), "Stored typed");
});

/** redraw() over stand-ins: a page whose fields are drawn from the Document, a caret in one of them. */
function canvas({during = () => {}} = {}) {
    const field = (value) => ({closest() { return this; }, dataset: {sfEditorOwner: "c1", sfEditorField: "code"}, textContent: value, isConnected: true});
    const model = {typing: null, pageMark: {}, code: "let a", editorManifests: [], theme: {}, canvasDocument: () => ({document: {code: model.code}, hidden: []})};
    const one = {
        model, drawToken: 0, codeCache: new Map(), pendingAfterDraw: [], pendingField: null, fieldInputs: 0, fieldTyped: null, watched: 0, session: null,
        page: {isConnected: true, dataset: {}, setAttribute() {}, querySelector: () => null, querySelectorAll: () => []},
        focused: field("let a"), at: 5,
        refresh() {}, finishSession() {}, decorate() {}, placeMarks() {}, wireFields() {}, placeOverlays() {}, applyReadOnly() {},
        watchFieldCaret() { this.watched += 1; },
        fieldCaret() { return this.focused ? {id: "c1", path: "code", at: this.at} : null; },
        focusField(id, path, at) { this.focused = this.drawnField; this.at = at; this.ownerDocument.activeElement = this.focused; return true; },
        ownerDocument: {activeElement: null},
    };
    Object.defineProperty(one, "pageElement", {get: () => one.page});
    Object.defineProperty(one.page, "innerHTML", {set(html) { one.drawnField = field(html); one.focused = null; }});
    let turn = 0;
    const Composition = {async render(document) { during(one, turn += 1); await null; return {html: document.code, diagnostics: []}; }};
    one.redraw = method("redraw", {Composition, withoutValueProblems: () => null, isolateInvalid: () => null, isPlainObject: (value) => Boolean(value) && typeof value === "object", requestAnimationFrame() {}, customElements: {}, CARET_HOLD: 400});
    return one;
}

test("other renderers set while a field is typed in: the new field's caret is held while the page's scripts draw it", async () => {
    const one = canvas();
    await one.redraw();
    assert.equal(one.focused, one.drawnField, "the caret is in the new field");
    assert.equal(one.fieldTyped?.phase, "typed");
    assert.equal(one.fieldTyped.element, one.drawnField);
    assert.equal(one.fieldTyped.at, 5);
    assert.equal(one.fieldTyped.text, "let a");
    assert.ok(one.fieldTyped.until > performance.now());
    assert.equal(one.watched, 1);
});

test("a letter typed while the canvas is being drawn is on the new canvas, the caret after it", async () => {
    const one = canvas({during: (self, turn) => {
        if (turn !== 1) return;
        self.model.code = "let ab";
        self.at = 6;
        self.fieldInputs += 1;
    }});
    await one.redraw();
    assert.equal(one.drawnField.textContent, "let ab");
    assert.equal(one.at, 6);
});

test("a canvas drawn with no field typed in holds nothing", async () => {
    const one = canvas();
    one.focused = null;
    await one.redraw();
    assert.equal(one.fieldTyped, null);
});

/** A press that started the typing, with what WebKit does to the session before the button is let go. */
function press({ended, selected = "p1", focus = "body"}) {
    const doc = {body: {name: "body"}, getSelection: () => ({rangeCount: 0}), addEventListener(name, listener) { this[name] = listener; }};
    const element = {isConnected: true, contains: () => false};
    doc.activeElement = focus === "body" ? doc.body : {name: focus};
    const one = {
        ownerDocument: doc, session: {}, sessionElement: element, sessionId: "p1", activated: [], put: [],
        model: {selected: "p1", place: () => ({node: {id: "p1"}})},
        activate(id, at) { this.activated.push([id, at]); },
        holdCaret: method("holdCaret", {setCaret: (_, at) => one.put.push(at), setTimeout: (callback) => callback()}),
    };
    one.holdCaret(3);
    if (ended) Object.assign(one, {session: null, sessionElement: null, sessionId: ""});
    one.model.selected = selected;
    doc.pointerup();
    return one;
}

test("a press on a bold word: WebKit takes the focus from the text while its first DOM is replaced, the typing starts again", () => {
    assert.deepEqual(press({ended: true}).activated, [["p1", 3]]);
    assert.deepEqual(press({ended: false}).activated, []);
    assert.deepEqual(press({ended: false}).put, [3], "a session that stays only gets its caret back");
});

test("a typing that ended for another reason is not started again", () => {
    assert.deepEqual(press({ended: true, selected: "p2"}).activated, []);
    assert.deepEqual(press({ended: true, focus: "a field of the panel"}).activated, []);
});
