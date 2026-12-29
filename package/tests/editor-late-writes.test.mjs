import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import "../src/core/js/composition/index.mjs";
import {EditorModel, emptyDocument} from "../src/smart/editor/js/model.mjs";

// What was begun for one page is not written into the next one (1.17.2): blocks
// are numbered alike in every Document, so a number alone is not the block. The
// element cannot be loaded here; its own methods are taken from its source.
const source = readFileSync(new URL("../src/smart/editor/index.js", import.meta.url), "utf8");
const method = (name) => {
    const found = new RegExp(`^    (async )?${name}\\([^\\n]*\\) \\{\\n[\\s\\S]*?^    \\}$`, "mu").exec(source);
    assert.ok(found, `index.js has ${name}`);
    return new Function(`return {${found[0]}}.${name}`)();
};

const text = (value) => [{type: "text", value}];
const page = (id, src = "media:unfilled", alt = "") => ({
    schema: "simai.composition.document", schema_version: 1, id, profile: "ui-layout", locale: "en",
    root: {id: "root", type: "layout.page", slots: {default: [{id: "s1", type: "layout.section", slots: {default: [
        {id: "a1", type: "layout.area", slots: {default: [
            {id: "f1", type: "content.figure", data: {src, alt, decorative: true}},
            {id: "p1", type: "content.paragraph", data: {content: text(id)}},
        ]}},
    ]}}]}},
});

function editor(document) {
    const said = [];
    const model = new EditorModel({document});
    const one = {
        model, main: model, breakpoint: "xs", isReadOnly: false, uploads: new Set(), pendingAfterDraw: [],
        sfWord: (key) => key, word: (key) => key, choiceWord: (field, choice) => String(choice), reasonText: (key) => key, say: (words) => said.push(words),
        refresh() {}, redraw() {}, afterDraw() {}, said,
    };
    for (const name of ["formOf", "uploadInto", "onField", "columnForm", "isDrawnFor", "onFieldInput"]) {
        if (new RegExp(`^    (async )?${name}\\(`, "mu").test(source)) one[name] = method(name);
    }
    one.src = () => one.main.node("f1").data.src;
    one.field = () => one.formOf("f1").find((entry) => entry.media && entry.key === "src");
    // The host's upload answers when the test says so.
    one.mediaHost = {upload: () => new Promise((resolve) => { one.answer = () => resolve({answer: "applied", data: {ref: "media:late"}}); })};
    one.type = (field, value) => one.onField({stopPropagation() {}, currentTarget: {value}, detail: {value}}, field);
    return one;
}

test("a file uploaded for one page is not put into the next one", async () => {
    const one = editor(page("first"));
    const done = one.uploadInto(one.field(), {}, "f1");
    one.main.setDocument(page("second"));
    one.answer();
    await done;
    assert.equal(one.src(), "media:unfilled");
    assert.ok(!one.said.includes("upload-done"), "nothing says it was placed");
});

test("a file chosen for one page while the picker was open is not uploaded for the next one", async () => {
    const one = editor(page("first"));
    const field = one.field();
    one.main.setDocument(page("second"));
    await Promise.race([one.uploadInto(field, {}, "f1"), Promise.resolve()]);
    assert.equal(one.answer, undefined);
});

test("the same page given back by the host after a save keeps a running upload", async () => {
    const one = editor(page("first"));
    const done = one.uploadInto(one.field(), {}, "f1");
    one.main.setDocument(page("first", "media:unfilled", "given back by the host"));
    one.answer();
    await done;
    assert.equal(one.src(), "media:late");
});

test("an upload for the page goes to the page while a site block is built", async () => {
    const one = editor(page("first"));
    const done = one.uploadInto(one.field(), {}, "f1");
    one.model = new EditorModel({document: page("block")});
    one.answer();
    await done;
    assert.equal(one.src(), "media:late");
    assert.equal(one.model.node("f1").data.src, "media:unfilled");
});

test("a panel field's last change goes to its own page only", () => {
    const one = editor(page("first"));
    const field = one.field();
    one.type(field, "https://example.com/a.png");
    assert.equal(one.src(), "https://example.com/a.png");
    one.main.setDocument(page("second"));
    one.type(field, "https://example.com/b.png");
    assert.equal(one.src(), "media:unfilled");
});

test("the empty page's own id names no page: its blocks do", () => {
    const model = new EditorModel({document: emptyDocument()});
    const before = model.pageMark;
    model.setDocument(emptyDocument());
    assert.equal(model.pageMark, before);
    model.setDocument(page("page"));
    assert.notEqual(model.pageMark, before);
});

test("another storage target or another language is another page", () => {
    const model = new EditorModel({document: null});
    model.setDocument(page("same"), {ref: "page:1"});
    const first = model.pageMark;
    model.setDocument(page("same"), {ref: "page:1"});
    assert.equal(model.pageMark, first);
    model.setDocument(page("same"), {ref: "page:2"});
    assert.notEqual(model.pageMark, first);
    const second = model.pageMark;
    model.setDocument({...page("same"), locale: "ru"}, {ref: "page:2"});
    assert.notEqual(model.pageMark, second);
});

test("the storage's late answer about one page says nothing on the next one", async () => {
    for (const [name, ask] of [["publishThroughPort", "publish"], ["rollbackThroughPort", "rollback"], ["restoreThroughPort", "restore"], ["openPortHistory", "history"]]) {
        const one = editor(page("first"));
        const session = {settled: true, pending: null, [ask]: () => new Promise((resolve) => { one.answer = () => resolve({answer: "applied", data: {drafts: [{revision: "r1"}]}}); })};
        Object.assign(one, {
            documentSession: session, portView: null, portTime: () => "", portAnswerText: () => "",
            setPortState(next) { this.portView = {...this.portState, ...next}; },
        });
        Object.defineProperty(one, "portState", {get() { return this.portView ?? {busy: "", note: "", tone: "", list: null}; }});
        if (name !== "openPortHistory") one.openPortHistory = () => { one.opened = true; };
        one[name] = method(name);
        const done = one[name](name === "openPortHistory" ? {} : "r1");
        await Promise.resolve();
        // Another port is connected (connectDocumentPort).
        one.documentSession = {settled: true};
        one.portView = null;
        one.answer();
        await done;
        assert.equal(one.portView, null, name);
        assert.deepEqual([one.said, one.opened, one.restoring ?? false], [[], undefined, false], name);
    }
});

test("what is typed on the page before, while the next one is drawn, is not taken by the next one", () => {
    const one = editor(page("first"));
    const element = {dataset: {sfEditorOwner: "f1", sfEditorField: "alt"}, contentEditable: "plaintext-only", innerText: "typed"};
    one.drawnMark = one.main.pageMark;
    const written = [];
    one.main.setField = (...args) => { written.push(args); return {ok: true}; };
    one.onFieldInput(element);
    one.main.setDocument(page("second"));
    one.onFieldInput(element);
    assert.equal(written.length, 1);
});

// Larena: the languages of one page share its Document id and its storage
// target; the language stands apart, and a Document need not carry its locale.
const inLanguage = (locale) => {
    const {locale: own, ...document} = page("shared");
    return locale ? {...document, locale} : document;
};

/** Puts one language of a page into the editor, by the document property or by the port. */
const givers = {
    document: (one, locale) => one.main.setDocument(inLanguage(locale)),
    "port, locale in the Document": (one, locale) => fromPort(one, locale, inLanguage(locale)),
    "port, no locale in the Document": (one, locale) => fromPort(one, locale, inLanguage()),
};

function fromPort(one, language, value) {
    Object.assign(one, {
        onDocumentSession: method("onDocumentSession"), pickLanguage: () => language, finishSession() {}, adopt() {}, seen: {},
    });
    one.onDocumentSession({type: "loaded", session: {languages: ["en", "ru"], element: {target: {ref: "record:7/body"}}, shownOf: () => value}});
}

for (const [name, give] of Object.entries(givers)) {
    test(`another language of the same page is another page (${name})`, async () => {
        const one = editor(null);
        give(one, "en");
        const field = one.field();
        const done = one.uploadInto(field, {}, "f1");
        give(one, "ru");
        one.answer();
        await done;
        one.type(field, "https://example.com/en.png");
        assert.equal(one.src(), "media:unfilled");
    });

    test(`the same language given back is the same page (${name})`, async () => {
        const one = editor(null);
        give(one, "ru");
        const done = one.uploadInto(one.field(), {}, "f1");
        give(one, "ru");
        one.answer();
        await done;
        assert.equal(one.src(), "media:late");
    });
}

test("a language with its locale and one without it are two pages", () => {
    const model = new EditorModel({document: inLanguage()});
    const before = model.pageMark;
    model.setDocument(inLanguage("ru"));
    assert.notEqual(model.pageMark, before);
});
