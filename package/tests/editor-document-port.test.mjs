// sf-editor's side of simai.document-port 1.0.2 (src/smart/editor/js/document-port.mjs):
// load, autosave against the revision, the client_key of a repeat, the
// conflict choice and the answers that keep the unsaved input. A host in
// memory answers as the port's kit describes; timers are driven by hand.
import assert from "node:assert/strict";
import test from "node:test";
import {DOCUMENT_PORT, DocumentSession, capabilitiesOf, isDocumentPort, portId} from "../src/smart/editor/js/document-port.mjs";

const doc = (text, locale = "ru") => ({schema: "simai.composition.document", schema_version: 1, locale, root: {id: "root", type: "layout.page", data: {text}}});

function memoryHost({rights = {save: true, publish: false}, languages = ["ru", "en"]} = {}) {
    const store = {revision: "1", values: {ru: doc("один")}, keys: new Map()};
    const sent = [];
    const host = {
        id: DOCUMENT_PORT,
        capabilities: ["history"],
        sent,
        store,
        mode: null,
        async send(intent, payload) {
            sent.push({intent, payload: structuredClone(payload)});
            if (host.mode === "throw") throw new Error("network");
            if (host.mode === "unavailable") return {answer: "unavailable", reason: "storage-unavailable", retry_after: 2};
            if (host.mode === "expired") return {answer: "refused", reason: "session-expired"};
            if (intent === "document.load") {
                return {answer: "applied", data: {target: {level: "page", ref: "page:1"}, revision: store.revision, languages, values: structuredClone(store.values), rights, limits: {max_nodes: 200, max_bytes: 262144}}};
            }
            if (intent === "document.save") {
                const seen = store.keys.get(payload.client_key);
                if (seen) return seen.input === JSON.stringify(payload) ? seen.answer : {answer: "conflict", reason: "idempotency-conflict", current_revision: store.revision, current: {revision: store.revision, values: structuredClone(store.values)}};
                if (payload.expected_revision !== store.revision) return {answer: "conflict", reason: "stale-revision", current_revision: store.revision, current: {revision: store.revision, languages, values: structuredClone(store.values)}};
                for (const [language, value] of Object.entries(payload.values)) {
                    if (value === null) delete store.values[language];
                    else store.values[language] = structuredClone(value);
                }
                store.revision = String(Number(store.revision) + 1);
                const answer = {answer: "applied", data: {revision: store.revision, values: structuredClone(payload.values)}};
                store.keys.set(payload.client_key, {input: JSON.stringify(payload), answer});
                return answer;
            }
            return {answer: "refused", reason: "unknown-intent"};
        },
    };
    return host;
}

function clock() {
    let id = 0;
    const due = new Map();
    return {
        setTimeout(fn, ms) { id += 1; due.set(id, {fn, ms}); return id; },
        clearTimeout(handle) { due.delete(handle); },
        async run() {
            const all = [...due.entries()];
            due.clear();
            for (const [, {fn}] of all) await fn();
            await new Promise((resolve) => setImmediate(resolve));
        },
        get waiting() { return [...due.values()].map(({ms}) => ms); },
    };
}

let keys = 0;
const key = () => `key-${(keys += 1)}`;

test("the port is told by its id and its send, as connect-port reads it", () => {
    assert.equal(portId({id: DOCUMENT_PORT}), DOCUMENT_PORT);
    assert.equal(portId({port: DOCUMENT_PORT}), DOCUMENT_PORT);
    assert.equal(isDocumentPort({id: DOCUMENT_PORT, send() {}}), true);
    assert.equal(isDocumentPort({id: DOCUMENT_PORT}), false);
    assert.equal(isDocumentPort({sources() {}, fields() {}, preview() {}}), false);
    assert.deepEqual([...capabilitiesOf({capabilities: ["history", "publish"]})], ["history", "publish"]);
    assert.deepEqual([...capabilitiesOf({capabilities: {history: {}, publish: null}})], ["history"]);
});

test("load keeps the element; an edit is saved after the delay against the loaded revision", async () => {
    const host = memoryHost();
    const timers = clock();
    const session = new DocumentSession(host, {timers, key});
    await session.load();
    assert.equal(session.state, "ready");
    assert.equal(session.revision, "1");
    assert.deepEqual(session.valueOf("ru"), doc("один"));
    assert.equal(session.valueOf("en"), null, "a language without a value is absent, never filled from another");
    session.edit("ru", doc("два"));
    assert.equal(session.state, "pending");
    await timers.run();
    const save = host.sent.at(-1);
    assert.equal(save.intent, "document.save");
    assert.deepEqual(save.payload.values, {ru: doc("два")}, "only the edited language is written");
    assert.equal(save.payload.expected_revision, "1");
    assert.ok(save.payload.client_key);
    assert.equal(session.state, "ready");
    assert.equal(session.revision, "2");
    assert.deepEqual(host.store.values.ru, doc("два"));
});

test("a stale revision is a conflict: nothing repeats on its own, the input is kept, and the person chooses", async () => {
    const host = memoryHost();
    const timers = clock();
    const session = new DocumentSession(host, {timers, key});
    await session.load();
    host.store.values.ru = doc("чужое");
    host.store.revision = "5";
    session.edit("ru", doc("моё"));
    await timers.run();
    assert.equal(session.state, "conflict");
    assert.equal(session.conflict.reason, "stale-revision");
    assert.equal(session.conflict.revision, "5");
    assert.deepEqual(session.conflict.current.values.ru, doc("чужое"), "the stored version to show beside the unsaved one");
    assert.deepEqual(session.pending, {ru: doc("моё")});
    const before = host.sent.length;
    session.edit("ru", doc("моё ещё"));
    await timers.run();
    assert.equal(host.sent.length, before, "a conflict is never repeated unchanged");
    await session.keepMine();
    assert.equal(host.sent.at(-1).payload.expected_revision, "5");
    assert.deepEqual(host.store.values.ru, doc("моё ещё"));
    assert.equal(session.state, "ready");
});

test("take theirs lets the unsaved input go and gives the stored version", async () => {
    const host = memoryHost();
    const timers = clock();
    const session = new DocumentSession(host, {timers, key});
    await session.load();
    host.store.values.ru = doc("чужое");
    host.store.revision = "7";
    let taken = 0;
    session.subscribe(({type}) => { if (type === "taken") taken += 1; });
    session.edit("ru", doc("моё"));
    await timers.run();
    assert.equal(session.takeTheirs(), true);
    assert.equal(taken, 1);
    assert.equal(session.pending, null);
    assert.equal(session.revision, "7");
    assert.deepEqual(session.valueOf("ru"), doc("чужое"));
    assert.equal(session.state, "ready");
});

test("unavailable repeats the same write with the same client_key after retry_after", async () => {
    const host = memoryHost();
    const timers = clock();
    const session = new DocumentSession(host, {timers, key});
    await session.load();
    host.mode = "unavailable";
    session.edit("ru", doc("два"));
    await timers.run();
    assert.equal(session.state, "unavailable");
    assert.deepEqual(timers.waiting, [2000], "retry_after is seconds");
    const first = host.sent.at(-1).payload;
    host.mode = null;
    await timers.run();
    const second = host.sent.at(-1).payload;
    assert.equal(second.client_key, first.client_key, "a repeat is the same operation");
    assert.deepEqual(second, first);
    assert.equal(session.state, "ready");
});

test("a send that throws is read as unavailable, never as an error of the editor", async () => {
    const host = memoryHost();
    const timers = clock();
    const session = new DocumentSession(host, {timers, key});
    await session.load();
    host.mode = "throw";
    session.edit("ru", doc("два"));
    await timers.run();
    assert.equal(session.state, "unavailable");
    assert.equal(session.reason, "storage-unavailable");
    assert.deepEqual(session.pending, {ru: doc("два")});
});

test("session-expired keeps the input and waits for retry after sign-in", async () => {
    const host = memoryHost();
    const timers = clock();
    const session = new DocumentSession(host, {timers, key});
    await session.load();
    host.mode = "expired";
    session.edit("ru", doc("два"));
    await timers.run();
    assert.equal(session.state, "refused");
    assert.equal(session.reason, "session-expired");
    session.edit("ru", doc("три"));
    assert.deepEqual(timers.waiting, [], "no write until the person signs in");
    host.mode = null;
    await session.retry();
    assert.deepEqual(host.store.values.ru, doc("три"));
    assert.equal(session.state, "ready");
});

test("rights: no save, or a language outside rights.languages, takes no edit", async () => {
    const host = memoryHost({rights: {save: true, languages: ["ru"]}});
    const session = new DocumentSession(host, {timers: clock(), key});
    await session.load();
    assert.equal(session.canWrite("ru"), true);
    assert.equal(session.canWrite("en"), false);
    assert.equal(session.edit("en", doc("two", "en")), false);
    const reader = new DocumentSession(memoryHost({rights: {save: false}}), {timers: clock(), key});
    await reader.load();
    assert.equal(reader.canWrite("ru"), false);
    assert.equal(reader.edit("ru", doc("x")), false);
});

test("an edit while a save is on its way is saved after it, against the new revision", async () => {
    const host = memoryHost();
    const timers = clock();
    const session = new DocumentSession(host, {timers, key});
    await session.load();
    session.edit("ru", doc("два"));
    const flight = session.save();
    session.edit("ru", doc("три"));
    await flight;
    await timers.run();
    assert.deepEqual(host.sent.filter(({intent}) => intent === "document.save").map(({payload}) => payload.expected_revision), ["1", "2"]);
    assert.deepEqual(host.store.values.ru, doc("три"));
    assert.equal(session.state, "ready");
});

test("a load that is not applied leaves the session failed with the port's reason", async () => {
    const session = new DocumentSession({id: DOCUMENT_PORT, send: async () => ({answer: "refused", reason: "access-denied"})}, {timers: clock(), key});
    await session.load();
    assert.equal(session.state, "failed");
    assert.equal(session.reason, "access-denied");
    assert.equal(session.edit("ru", doc("x")), false);
});

// Publish and History through the editor (owner 2026-12-10): the session sends
// the port's own intents when the port announces publish and history.
function publishingHost() {
    const store = {revision: "3", values: {ru: doc("три")}, drafts: [{revision: "3", at: "2026-12-10T10:00:00Z", languages: ["ru"]}, {revision: "2", at: "2026-12-09T10:00:00Z", languages: ["ru"]}], publications: [], published: null, old: {"2": {ru: doc("два")}}};
    const sent = [];
    return {
        id: DOCUMENT_PORT,
        capabilities: ["history", "publish"],
        sent,
        store,
        rights: {save: true, publish: true},
        async send(intent, payload) {
            sent.push({intent, payload: structuredClone(payload)});
            if (intent === "document.load") return {answer: "applied", data: {target: {level: "page", ref: "page:1"}, revision: store.revision, languages: ["ru"], values: structuredClone(store.values), rights: this.rights, limits: {max_nodes: 200, max_bytes: 262144}, published: store.published}};
            if (intent === "document.save") {
                store.revision = String(Number(store.revision) + 1);
                store.values = {...store.values, ...payload.values};
                store.drafts.unshift({revision: store.revision, at: "2026-12-10T11:00:00Z", languages: ["ru"]});
                return {answer: "applied", data: {revision: store.revision, values: payload.values}};
            }
            if (intent === "document.publish") {
                if (!this.rights.publish) return {answer: "refused", reason: "access-denied"};
                if (payload.revision !== store.revision) return {answer: "conflict", reason: "stale-revision", current_revision: store.revision};
                if ((store.published?.id ?? null) !== payload.expected_published) return {answer: "conflict", reason: "environment-changed", current_revision: store.revision};
                const publication = {id: `p${store.publications.length + 1}`, revision: store.revision, state: "published", languages: ["ru"], at: "2026-12-10T12:00:00Z"};
                store.publications.unshift(publication);
                store.published = publication;
                return {answer: "applied", data: {publication}};
            }
            if (intent === "history.list") return {answer: "applied", data: {drafts: store.drafts.slice(0, payload.limit), publications: store.publications, more: {drafts: false, publications: false}}};
            if (intent === "document.restore") {
                if (payload.expected_revision !== store.revision) return {answer: "conflict", reason: "stale-revision", current_revision: store.revision};
                const values = store.old[payload.revision];
                if (!values) return {answer: "refused", reason: "not-found"};
                store.revision = String(Number(store.revision) + 1);
                store.values = structuredClone(values);
                return {answer: "applied", data: {revision: store.revision, values: structuredClone(values)}};
            }
            return {answer: "refused", reason: "unknown-intent"};
        },
    };
}

test("publish, history and restore go to a port that announces them; an unsaved page is not published", async () => {
    const host = publishingHost();
    const timers = clock();
    const session = new DocumentSession(host, {timers, key: (() => { let n = 0; return () => `k${++n}`; })()});
    await session.load();
    assert.equal(session.canPublish, true);
    assert.equal(session.hasHistory, true);
    assert.equal(session.published, null);
    // Typed and not yet saved: refused here, nothing sent.
    session.edit("ru", doc("четыре"));
    assert.deepEqual(await session.publish(), {answer: "refused", reason: "unsaved"});
    assert.equal(host.sent.some((entry) => entry.intent === "document.publish"), false);
    await timers.run();
    assert.equal(session.settled, true);
    const published = await session.publish();
    assert.equal(published.answer, "applied");
    assert.deepEqual(host.sent.at(-1).payload, {revision: "4", client_key: host.sent.at(-1).payload.client_key, expected_published: null});
    assert.equal(session.published.id, "p1");
    const listed = await session.history();
    assert.equal(listed.answer, "applied");
    assert.deepEqual(host.sent.at(-1), {intent: "history.list", payload: {limit: 20}});
    assert.deepEqual(listed.data.drafts.map((entry) => entry.revision), ["4", "3", "2"]);
    // Restore: a new revision with the old values; the session takes it as the page.
    const events = [];
    session.subscribe((event) => events.push(event.type));
    const restored = await session.restore("2");
    assert.equal(restored.answer, "applied");
    assert.equal(session.revision, "5");
    assert.deepEqual(session.valueOf("ru"), doc("два"));
    assert.ok(events.includes("taken"));
    assert.equal(host.sent.at(-1).payload.expected_revision, "4");
});

test("a port without publish or history is not asked; a reader without the publish right is not offered it", async () => {
    const plain = memoryHost();
    const session = new DocumentSession({...plain, capabilities: []}, {timers: clock()});
    await session.load();
    assert.equal(session.canPublish, false);
    assert.equal(session.hasHistory, false);
    assert.equal((await session.history()).reason, "capability-not-provided");
    const host = publishingHost();
    host.rights = {save: true, publish: false};
    const reader = new DocumentSession(host, {timers: clock()});
    await reader.load();
    assert.equal(reader.canPublish, false);
    assert.equal(reader.hasHistory, true);
});

// Larena 1.7.68: a language without a value must open as an editable empty
// page. The draft was made without id and profile, the Framework refused it
// as document_id_invalid and the editor opened read-only.
test("a language without a value starts from a valid empty page: editable, saved, drawn", async () => {
    const {default: Composition} = await import("../src/core/js/composition/index.mjs");
    const {EditorModel, emptyPortDocument} = await import("../src/smart/editor/js/model.mjs");
    const host = memoryHost();
    const session = new DocumentSession(host, {timers: clock()});
    await session.load();
    assert.equal(session.valueOf("en"), null);
    const draft = session.valueOf("en") ?? emptyPortDocument(session.element.target.ref, "en");
    assert.equal(draft.id, "page:1");
    assert.equal(draft.profile, "ui-layout");
    assert.equal(draft.locale, "en");
    assert.deepEqual(Composition.validate(draft).diagnostics, []);
    const drawn = await Composition.render(draft, {preview: true});
    assert.ok(drawn.html, JSON.stringify(drawn.diagnostics));
    const model = new EditorModel({document: draft});
    assert.equal(model.valid, true);
    assert.equal(model.readOnly, false);
    assert.equal(session.edit("en", model.doc), true);
    // Any ref becomes a valid id; nothing usable is "page".
    for (const [ref, id] of [["page:/about/team/", "page:-about-team"], ["/", "page"], ["", "page"], [undefined, "page"], ["Страница 1", "1"], ["x".repeat(300), "x".repeat(120)]]) {
        const made = emptyPortDocument(ref, "ru");
        assert.equal(made.id, id, String(ref));
        assert.deepEqual(Composition.validate(made).diagnostics, [], String(ref));
    }
});

test("flush saves what is pending now, without the delay, and says whether nothing is left unsaved (1.16.0 round 2)", async () => {
    // applied: saved at once, settled
    let host = memoryHost();
    let timers = clock();
    let session = new DocumentSession(host, {timers, key});
    await session.load();
    session.edit("ru", doc("два"));
    assert.equal(await session.flush(), true);
    assert.equal(host.store.revision, "2");
    assert.equal(session.pending, null);
    assert.deepEqual(timers.waiting, [], "the delayed save is not left behind");
    // a save already on its way is waited for
    session.edit("ru", doc("три"));
    const first = session.save();
    assert.equal(await session.flush(), true);
    await first;
    assert.deepEqual(host.store.values.ru, doc("три"));
    // conflict, refusal, unavailable: unsaved, the input kept
    for (const answer of ["conflict", "expired", "unavailable"]) {
        host = memoryHost();
        timers = clock();
        session = new DocumentSession(host, {timers, key});
        await session.load();
        if (answer === "conflict") host.store.revision = "9";
        else host.mode = answer;
        session.edit("ru", doc("мой"));
        assert.equal(await session.flush(), false, answer);
        assert.deepEqual(session.pending, {ru: doc("мой")}, `${answer}: the input is kept`);
        assert.notEqual(session.state, "ready");
    }
});

test("an unavailable storage is asked again now by flush and retry, not after its retry_after (1.16.3)", async () => {
    const host = memoryHost();
    const timers = clock();
    const session = new DocumentSession(host, {timers, key});
    await session.load();
    host.mode = "unavailable";
    session.edit("ru", doc("мой"));
    await timers.run();
    assert.equal(session.state, "unavailable");
    const saves = () => host.sent.filter((one) => one.intent === "document.save").length;
    const before = saves();
    // still unavailable: one more ask now, the input kept, the scheduled retry kept
    assert.equal(await session.flush(), false);
    assert.equal(saves(), before + 1, "flush asks the storage once more now");
    assert.equal(session.state, "unavailable");
    assert.deepEqual(session.pending, {ru: doc("мой")});
    assert.equal(timers.waiting.length, 1, "the host's retry stays scheduled");
    // back: flush saves at once
    host.mode = null;
    assert.equal(await session.flush(), true);
    assert.deepEqual(host.store.values.ru, doc("мой"));
    // retry() from unavailable saves now too
    host.mode = "unavailable";
    session.edit("ru", doc("ещё"));
    await timers.run();
    assert.equal(session.state, "unavailable");
    host.mode = null;
    await session.retry();
    assert.equal(session.state, "ready");
    assert.deepEqual(host.store.values.ru, doc("ещё"));
});

test("two flush() calls during one unavailable request ask no more: each decides by the answer it waited on (1.16.3 round 2)", async () => {
    const host = memoryHost();
    const timers = clock();
    const session = new DocumentSession(host, {timers, key});
    await session.load();
    // The storage answers unavailable, each answer held until released.
    const held = [];
    const send = host.send.bind(host);
    host.send = (intent, payload) => intent !== "document.save" ? send(intent, payload)
        : new Promise((resolve) => held.push(() => { host.sent.push({intent, payload}); resolve({answer: "unavailable", reason: "storage-unavailable", retry_after: 120}); }));
    session.edit("ru", doc("мой"));
    const first = session.save();
    assert.equal(held.length, 1, "one request on its way");
    const one = session.flush();
    const two = session.flush();
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(held.length, 1, "the flushes wait for it, they send nothing yet");
    held[0]();
    await first;
    // Settled within a few turns, or a flush has sent a request of its own and waits on it.
    const settled = await Promise.race([Promise.all([one, two]), new Promise((resolve) => setTimeout(() => resolve("waiting"), 50))]);
    assert.equal(held.length, 1, "no request after the unavailable answer they waited on");
    assert.deepEqual(settled, [false, false]);
    assert.equal(session.state, "unavailable");
    assert.deepEqual(session.pending, {ru: doc("мой")});
    // With nothing on its way, one flush asks once.
    const three = session.flush();
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(held.length, 2);
    held[1]();
    assert.equal(await three, false);
    assert.equal(held.length, 2);
});
