import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const words = (lang) => JSON.parse(readFileSync(new URL(`../src/smart/editor/lang/${lang}.json`, import.meta.url), "utf8")).runtime;
const index = readFileSync(new URL("../src/smart/editor/index.js", import.meta.url), "utf8");

// Words built from a reason or an operation at run time: a missing one shows
// its raw key to the person (desk round 2 of 1.13, B1).
const built = [
    ...["section", "site", "template", "layout", "part", "locked", "rights", "unknown"].map((reason) => `refused-${reason}`),
    ...["part", "section", "site", "locked", "template", "part-rights"].map((lock) => `lock-${lock}`),
    ...["banner", "navigation", "main", "complementary", "contentinfo"].flatMap((landmark) => [`part-${landmark}`, `part-edit-${landmark}`]),
    ...["site", "section", "page"].map((origin) => `part-from-${origin}`),
    ...["before", "after", "back", "forward"].flatMap((op) => [`item-${op}`, `item-${op}-block`, `item-${op}-inline`]),
    ...["rename", "kind", "duplicate", "remove"].map((op) => `item-${op}`),
];

for (const lang of ["ru", "en"]) {
    test(`${lang}: every word a refusal or a part action is built from is there`, () => {
        const book = words(lang);
        assert.deepEqual(built.filter((key) => typeof book[key] !== "string" || !book[key]), []);
    });
}

test("ru and en carry the same words", () => {
    assert.deepEqual(Object.keys(words("ru")).sort(), Object.keys(words("en")).sort());
});

test("a part action's name comes through itemOpWord, never a bare item-${op}", () => {
    const outside = index.replace(/\n    itemOpWord\(op, item\) \{[\s\S]*?\n    \}\n/u, "\n");
    assert.notEqual(outside, index, "itemOpWord is there");
    assert.doesNotMatch(outside, /sfWord\(`item-\$\{op\}`\)/u);
});
