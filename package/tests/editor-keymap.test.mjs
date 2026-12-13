// sf-editor 1.10.0: the editor's keys in one table (owner decision
// 2026-12-10), read by the menus, the titles and the key handler.
import assert from "node:assert/strict";
import test from "node:test";
import {KEYMAP, pressed, pressedStep} from "../src/smart/editor/js/keymap.mjs";

const key = (key, held = {}) => ({key, code: "", metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...held});

test("the keymap reads a keydown as the handler always did", () => {
    assert.equal(pressed(key("z", {metaKey: true}), KEYMAP.undo), true);
    assert.equal(pressed(key("Z", {ctrlKey: true, shiftKey: true}), KEYMAP.redo), true);
    assert.equal(pressed(key("z", {metaKey: true}), KEYMAP.redo), false);
    assert.equal(pressed(key("z"), KEYMAP.undo), false);
    assert.equal(pressed(key("", {metaKey: true, code: "Backslash"}), KEYMAP.panels), true);
    assert.equal(pressed(key("Backspace"), KEYMAP.remove), true);
    assert.equal(pressed(key("Delete"), KEYMAP.removeOther), true);
    assert.equal(pressed(key("d", {ctrlKey: true}), KEYMAP.duplicate), true);
    assert.equal(pressedStep(key("ArrowUp", {altKey: true}), KEYMAP.up, KEYMAP.down), -1);
    assert.equal(pressedStep(key("ArrowDown", {altKey: true}), KEYMAP.up, KEYMAP.down), 1);
    assert.equal(pressedStep(key("ArrowDown"), KEYMAP.up, KEYMAP.down), 0);
    assert.equal(pressedStep(key("ArrowUp", {altKey: true}), KEYMAP.upTyping, KEYMAP.downTyping), 0);
    assert.equal(pressedStep(key("ArrowDown", {metaKey: true, shiftKey: true}), KEYMAP.stepUp, KEYMAP.stepDown), 1);
});

test("every key of the table is written once, in sf-kbd's notation", () => {
    const values = Object.values(KEYMAP);
    assert.equal(new Set(values).size, values.length);
    for (const value of values) assert.match(value, /^((mod|alt|shift)\+)*([a-z]|f[0-9]+|enter|up|down|backspace|delete|\\)$/u);
});
