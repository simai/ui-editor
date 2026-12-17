// sf-editor's side of simai.document-port 1.1.0, origin levels (owner yes
// 2026-12-16, q-39185304b9; Framework msg-36c8ef02): a part of the page that
// comes from the section or the site is edited at that level, the rights and
// roles of every level are known before anything is opened, «replace for
// this page» is its own command, the warning names how many pages a change
// reaches, and a link to a level's own editor never leaves the host.
//
// The host is the Framework's reference host, which passes the port's
// 60-case kit (tests/support/document-port-reference.mjs reads it from
// ui-source at the accepted candidate). The editor's session is run in front
// of every case's state, and through the two-level flows the kit, driving
// one port, cannot.
import assert from "node:assert/strict";
import test from "node:test";
import {DocumentSession, SAFE_HREF, findArea, putArea} from "../src/smart/editor/js/document-port.mjs";
import {candidateMissing, referencePort} from "./support/document-port-reference.mjs";

const skip = candidateMissing();
const ref = skip ? null : await referencePort();

/** The reference host set up with a case's state, every intent the editor sends checked against the port's payload schema. */
async function hostFor(given) {
    const host = ref.memoryHost();
    await host.setup(structuredClone(given));
    const sent = [];
    const checks = new Map();
    const watch = (port) => ({
        id: "simai.document-port",
        capabilities: port === host ? given.capabilities : port.capabilities,
        async send(intent, payload) {
            if (!checks.has(intent)) checks.set(intent, ref.compile(ref.port.intents[intent].payload, `editor-${intent}`));
            const validate = checks.get(intent);
            assert.ok(validate(payload), `${intent}: ${JSON.stringify(validate.errors)}`);
            sent.push({intent, payload: structuredClone(payload)});
            const answer = await port.send(intent, payload);
            // A level's port is watched as well: the editor's writes there are checked alike.
            if (intent === "document.open-level" && answer.answer === "applied" && answer.data?.port) answer.data = {...answer.data, port: watch(answer.data.port)};
            return answer;
        },
    });
    return {port: watch(host), sent, host};
}

const stillTimers = {setTimeout: () => 0, clearTimeout() {}};
let keys = 0;
const session = (port) => new DocumentSession(port, {timers: stillTimers, key: () => `editor-${(keys += 1)}`});
const levelsCase = () => ref.cases.find(({id}) => id === "open-level-answers-the-origin-target-and-rights");
const text = (region) => region.slots.default[0].data.content[0].value;

test("the reference host passes all 60 cases of the 1.1.0 kit", {skip}, async () => {
    const report = await ref.runKit(ref.memoryHost(), {kit: ref.kit});
    assert.equal(ref.cases.length, 60);
    assert.deepEqual(report.results.filter((one) => !one.ok).map((one) => one.id), []);
    assert.equal(report.passed, 60);
});

test("in every case's state the editor loads, draws only safe links and at most five roles, and saves the page as shown", {skip}, async () => {
    const outcomes = [];
    for (const kase of ref.cases) {
        const {port, sent} = await hostFor(kase.given);
        const page = session(port);
        const loaded = await page.load();
        if (loaded.answer !== "applied") {
            // Only a fault the case puts on the host stops the load, and the session says it by name.
            assert.ok(kase.given.fault, `${kase.id}: load ${loaded.reason}`);
            assert.equal(page.state, "failed");
            assert.equal(page.reason, kase.given.fault);
            continue;
        }
        for (const parent of page.element.target?.parents ?? []) {
            const view = page.levelView(parent.ref);
            assert.ok(view.href === null || SAFE_HREF.test(view.href), `${kase.id}: ${view.href}`);
            assert.ok(view.changedBy.length <= 5, kase.id);
        }
        const language = page.languages.find((one) => page.canWrite(one) && page.shownOf(one));
        if (!language) continue;
        page.edit(language, page.shownOf(language));
        const saved = await page.save();
        const save = sent.find((one) => one.intent === "document.save");
        // A host with origin-levels hears replace on every save: nothing is copied into the page silently.
        assert.equal(Array.isArray(save.payload.replace), kase.given.capabilities.includes("origin-levels"), kase.id);
        outcomes.push(`${saved.answer}${saved.reason ? ` ${saved.reason}` : ""}`);
        if (saved.answer !== "applied") assert.ok(["too-large", "would-lose"].includes(saved.reason), `${kase.id}: ${saved.answer} ${saved.reason}`);
    }
    assert.ok(outcomes.filter((one) => one === "applied").length >= 40, outcomes.join(", "));
});

test("the parents' rights, roles and link are known before anything is opened", {skip}, async () => {
    const {port, sent} = await hostFor(levelsCase().given);
    const page = session(port);
    await page.load();
    assert.equal(page.originLevels, true);
    assert.deepEqual(page.levelView("section:/about/"), {level: "section", ref: "section:/about/", title: "About", rights: {save: true, publish: true}, changedBy: [], href: null});
    assert.deepEqual(page.levelView("site:s1"), {level: "site", ref: "site:s1", title: "Site", rights: {save: false, publish: false}, changedBy: ["Site administrator"], href: "/admin/site/layout/"});
    assert.deepEqual(sent.map((one) => one.intent), ["document.load"], "drawing the rights asks nothing");
});

test("a link that would leave the host, or more than five roles, is not drawn", () => {
    const parents = [{level: "site", ref: "site:1", rights: {save: false}, href: "/\\evil.example/x", changed_by: Array.from({length: 7}, (_, index) => ({label: `Role ${index}`})).concat([{label: 7}])},
        {level: "section", ref: "section:1", rights: {save: true}, href: "//evil.example/"}, {level: "section", ref: "section:2", rights: {}, href: "https://host.example/edit?x=1"}];
    const page = session({id: "simai.document-port", capabilities: ["levels", "origin-levels"], send: async () => ({answer: "applied", data: {}})});
    page.element = {target: {level: "page", ref: "page:1", parents}, revision: "1", languages: ["ru"], values: {}, rights: {save: true}};
    assert.equal(page.levelView("site:1").href, null);
    assert.deepEqual(page.levelView("site:1").changedBy, ["Role 0", "Role 1", "Role 2", "Role 3", "Role 4"]);
    assert.equal(page.levelView("section:1").href, null);
    assert.equal(page.levelView("section:2").href, "https://host.example/edit?x=1");
    assert.equal(page.levelView("section:2").rights.save, false);
    assert.equal(page.levelView("nowhere"), null);
});

test("the header from the site is edited at the site: the page keeps its revision and value, and shows it after a load", {skip}, async () => {
    const given = structuredClone(levelsCase().given);
    given.target.parents[1].rights = {save: true, publish: false};
    const {port, sent} = await hostFor(given);
    const page = session(port);
    await page.load();
    const opened = await page.openLevel("header");
    assert.equal(opened.answer, "applied");
    const site = opened.session;
    assert.deepEqual(site.opened.pages, 12, "the warning: the change reaches 12 pages");
    assert.equal(site.opened.target.ref, "site:s1");
    assert.equal((await site.load()).answer, "applied");
    // The editor puts the part as edited on the page into the level's own value.
    const shown = structuredClone(findArea(page.shownOf("ru"), "header"));
    shown.slots.default[0].data.content[0].value = "Новая шапка";
    assert.equal(site.edit("ru", putArea(site.valueOf("ru"), shown)), true);
    assert.equal((await site.save()).answer, "applied");
    const write = sent.filter((one) => one.intent === "document.save").at(-1).payload;
    assert.equal(write.expected_revision, "40");
    assert.equal(JSON.stringify(write).includes("simai:area"), false, "the mark is the host's, never stored");
    assert.equal(page.revision, "7");
    await page.load();
    assert.equal(page.revision, "7", "the page did not move");
    assert.equal(findArea(page.valueOf("ru"), "header"), null, "the page still inherits the header");
    assert.equal(text(findArea(page.shownOf("ru"), "header")), "Новая шапка");
    assert.equal(text(findArea(page.shownOf("en"), "header")), "Site header", "the other language kept its value");
});

test("a part this page stores is the same element: no second port", {skip}, async () => {
    const {port} = await hostFor(levelsCase().given);
    const page = session(port);
    await page.load();
    const opened = await page.openLevel("main");
    assert.equal(opened.same, true);
    assert.equal(opened.session, undefined);
});

test("refusals of open-level come back by name; a preset level falls back to its link", {skip}, async () => {
    for (const [id, area, reason] of [["open-level-of-a-preset-area-is-level-not-editable", null, "level-not-editable"], ["open-level-of-a-level-the-reader-cannot-read-is-access-denied", null, "access-denied"],
        ["open-level-of-an-unknown-area-is-not-found", null, "not-found"], ["open-level-without-the-capability-is-refused-by-name", "header", "capability-not-provided"]]) {
        const kase = ref.cases.find((one) => one.id === id);
        const {port} = await hostFor(kase.given);
        const page = session(port);
        await page.load();
        const answer = await page.openLevel(area ?? kase.when.payload.area);
        assert.deepEqual([answer.answer, answer.reason], ["refused", reason], id);
    }
    assert.deepEqual(await session({id: "simai.document-port", capabilities: ["levels", "origin-levels"], send: async () => ({answer: "applied", data: {}})}).openLevel("Header"), {answer: "refused", reason: "invalid"});
});

test("replace for this page copies the inherited part into the page in every language and names it", {skip}, async () => {
    const {port, sent} = await hostFor(levelsCase().given);
    const page = session(port);
    await page.load();
    assert.equal(page.canReplace("footer"), true);
    assert.equal(page.canReplace("main"), false, "the page's own part is not replaced");
    const shown = page.replaceArea("footer");
    assert.deepEqual(Object.keys(shown).sort(), ["en", "ru"]);
    assert.deepEqual(findArea(shown.ru, "footer").extensions["simai:area"], {origin: "page", origin_ref: "page:/about/team/", state: "replaced", locked: false});
    const saved = await page.save();
    assert.equal(saved.answer, "applied", JSON.stringify(saved));
    assert.deepEqual(sent.at(-1).payload.replace, ["footer"]);
    assert.ok(findArea(page.valueOf("ru"), "footer") && findArea(page.valueOf("en"), "footer"), "stored at the page in both languages");
    assert.equal(page.canReplace("footer"), false, "replaced once");
    // The next save names nothing: the footer is the page's own now.
    page.edit("ru", page.shownOf("ru"));
    assert.equal((await page.save()).answer, "applied");
    assert.deepEqual(sent.at(-1).payload.replace, []);
});

test("an edit of an inherited part carried into the page without replace is refused, and nothing is stored", {skip}, async () => {
    const {port} = await hostFor(levelsCase().given);
    const page = session(port);
    await page.load();
    // In both languages: the languages must carry the same areas, else it is a structure-mismatch first.
    for (const language of ["ru", "en"]) {
        const document = structuredClone(page.shownOf(language));
        findArea(document, "footer").extensions["simai:area"] = {origin: "page", state: "replaced", locked: false};
        page.edit(language, document);
    }
    const saved = await page.save();
    assert.deepEqual([saved.answer, saved.reason], ["refused", "would-lose"]);
    assert.equal(saved.data.diagnostics[0].code, "inherited-area-replaced-implicitly");
    assert.equal(page.revision, "7");
});

test("the site's rights false: the opened port refuses the write, the page keeps the input", {skip}, async () => {
    const {port} = await hostFor(levelsCase().given);
    const page = session(port);
    await page.load();
    assert.equal(page.levelView("site:s1").rights.save, false, "drawn as «changed at the site level» before opening");
    const opened = await page.openLevel("footer");
    const site = opened.session;
    await site.load();
    assert.equal(site.canWrite("ru"), false, "the level's own rights take no edit");
    assert.equal(site.edit("ru", site.valueOf("ru")), false);
});
