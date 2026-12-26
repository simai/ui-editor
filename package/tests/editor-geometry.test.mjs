import {test} from "node:test";
import assert from "node:assert/strict";
import {drawnAxis, holdsPoint, sameLine} from "../src/smart/editor/js/geometry.mjs";

const rect = (left, top, width, height) => ({left, top, width, height, right: left + width, bottom: top + height});

test("cards side by side run inline, one under another as a block, whatever is declared", () => {
    assert.equal(drawnAxis([rect(0, 0, 100, 80), rect(120, 0, 100, 60), rect(240, 0, 100, 80)], "block"), "inline");
    assert.equal(drawnAxis([rect(0, 0, 300, 80), rect(0, 100, 300, 60)], "inline"), "block");
});

test("a wrapped grid of two by two is a row", () => {
    assert.equal(drawnAxis([rect(0, 0, 100, 80), rect(120, 0, 100, 80), rect(0, 100, 100, 80), rect(120, 100, 100, 80)], "block"), "inline");
});

test("right to left a row is still a row", () => {
    assert.equal(drawnAxis([rect(240, 0, 100, 80), rect(120, 0, 100, 80)], "block"), "inline");
});

test("one part, or parts not drawn, run as declared", () => {
    assert.equal(drawnAxis([rect(0, 0, 100, 80)], "inline"), "inline");
    assert.equal(drawnAxis([undefined, rect(0, 0, 0, 0), rect(0, 0, 100, 80)], "block"), "block");
    assert.equal(drawnAxis([], "block"), "block");
});

test("lines that only touch are not one line", () => {
    assert.equal(sameLine(rect(0, 0, 10, 20), rect(0, 20, 10, 20)), false);
    assert.equal(sameLine(rect(0, 0, 10, 20), rect(20, 4, 10, 20)), true);
});

test("a rect holds a point on its edge, not past it", () => {
    assert.equal(holdsPoint(rect(0, 0, 10, 10), 10, 10), true);
    assert.equal(holdsPoint(rect(0, 0, 10, 10), 10.5, 10), false);
});
