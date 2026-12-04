// editor-r1 E5: the ids of the editor's own dropdowns never repeat an id of a
// dropdown drawn on the page. sf-dropdown names its parts after its instance
// path (core/js/instance-path.js): an id, else a data-sf-role under the
// nearest custom element, else its index among the page's sf-dropdown without
// either. The page's form and the page panel each took index 1 when drawn
// (two id="sf-dropdown-1--trigger"); every sf-dropdown the editor draws now
// carries a role, so it leaves the index to the page's own.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {instancePath, partId} from "../src/core/js/instance-path.js";

const template = readFileSync(new URL("../src/smart/editor/js/templates/default.js", import.meta.url), "utf8");

test("E5: every sf-dropdown of the editor's template carries a data-sf-role", () => {
    const tags = [...template.matchAll(/<sf-dropdown\b([^\n]*)/gu)].map((match) => match[1]);
    assert.ok(tags.length >= 6, `found ${tags.length}`);
    for (const attributes of tags) assert.match(attributes, /data-sf-role=/u, attributes.trim().slice(0, 80));
    const fixed = tags.map((attributes) => /data-sf-role="([^"]+)"/u.exec(attributes)?.[1]).filter(Boolean);
    assert.equal(new Set(fixed).size, fixed.length, "the fixed roles are each used once");
});

/** A small page: elements with a tag, attributes and a parent, and a document that lists them in order. */
function pageOf() {
    const all = [];
    const doc = {querySelectorAll: (selector) => all.filter((one) => one.localName === selector)};
    const element = (localName, attributes = {}, parentNode = null) => {
        const one = {nodeType: 1, localName, parentNode, ownerDocument: doc, isConnected: true, id: attributes.id ?? "", getAttribute: (name) => attributes[name] ?? null};
        all.push(one);
        return one;
    };
    return element;
}

test("E5: the page's dropdown and the page panel's take different part ids", () => {
    const element = pageOf();
    const editor = element("sf-editor", {id: "page-editor"});
    const canvas = element("div", {}, editor);
    const formSelect = element("sf-dropdown", {}, canvas);
    const panelSelect = element("sf-dropdown", {"data-sf-role": "sf-editor-page-template"}, editor);
    const ids = [formSelect, panelSelect].map((one) => partId(instancePath(one, {kind: "sf-dropdown"}), "trigger"));
    assert.deepEqual(ids, ["sf-dropdown-1--trigger", "page-page-editor-sf-editor-page-template--trigger"]);
    assert.notEqual(ids[0], ids[1]);
});
