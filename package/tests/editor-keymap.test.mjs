// sf-editor 1.17.0: the editor's keys in one table (owner decision
// 2026-12-10), registered in SF.shortcuts and read by the menus and titles.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {ACTIONS, KEYMAP, partStep, pressed, pressedStep} from "../src/smart/editor/js/keymap.mjs";

const key = (key, held = {}) => ({key, code: "", metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...held});
const mac = /mac/iu.test(globalThis.navigator?.platform ?? "");
const MOD = mac ? {metaKey: true} : {ctrlKey: true};

test("the keymap reads a keydown by the Framework's rule", () => {
    assert.equal(pressed(key("z", MOD), KEYMAP.undo), true);
    assert.equal(pressed(key("Z", {...MOD, shiftKey: true}), KEYMAP.redo), true);
    assert.equal(pressed(key("y", MOD), KEYMAP.redo), true);
    assert.equal(pressed(key("Z", {...MOD, shiftKey: true}), KEYMAP.undo), false);
    assert.equal(pressed(key("z"), KEYMAP.undo), false);
    assert.equal(pressed(key("", {...MOD, code: "Backslash"}), KEYMAP.panels), true);
    assert.equal(pressed(key("Backspace"), KEYMAP.remove), true);
    assert.equal(pressed(key("Delete"), KEYMAP.remove), true);
    assert.equal(pressedStep(key("ArrowUp", {altKey: true}), KEYMAP.up, KEYMAP.down), -1);
    assert.equal(pressedStep(key("ArrowDown", {altKey: true}), KEYMAP.up, KEYMAP.down), 1);
    assert.equal(pressedStep(key("ArrowDown"), KEYMAP.up, KEYMAP.down), 0);
    assert.equal(pressedStep(key("ArrowDown", {...MOD, shiftKey: true}), KEYMAP.stepUp, KEYMAP.stepDown), 1);
});

test("a letter key is heard on a Russian layout, and by its print on QWERTZ", () => {
    assert.equal(pressed(key("я", {...MOD, code: "KeyZ"}), KEYMAP.undo), true);
    assert.equal(pressed(key("в", {...MOD, code: "KeyD"}), KEYMAP.duplicate), true);
    assert.equal(pressed(key("y", {...MOD, code: "KeyZ"}), KEYMAP.undo), false);
});

test("every combination names one action, and every action has its word", () => {
    const combinations = ACTIONS.flatMap(({keys}) => keys.split(" "));
    assert.equal(new Set(combinations).size, combinations.length);
    for (const value of combinations) assert.match(value, /^((mod|alt|shift)\+)*([a-z]|f[0-9]+|enter|up|down|left|right|backspace|delete|\\)$/u);
    const registered = new Set(combinations);
    for (const value of Object.values(KEYMAP)) for (const one of value.split(" ")) assert.ok(registered.has(one), one);
    for (const locale of ["en", "ru"]) {
        const words = JSON.parse(readFileSync(new URL(`../src/smart/editor/lang/${locale}.json`, import.meta.url), "utf8")).runtime;
        for (const {word} of ACTIONS) assert.ok(words[word], `${locale}: ${word}`);
        assert.ok(words["keys-group"]);
    }
});

test("1.17.2: in a row's title ← and → stay with the text; on the chosen part they move it", () => {
    for (const rtl of [false, true]) {
        for (const arrow of ["ArrowLeft", "ArrowRight"]) for (const shiftKey of [false, true]) {
            assert.equal(partStep(key(arrow, {altKey: true, shiftKey}), {axis: "inline", rtl, inText: true}), 0, `${arrow} rtl ${rtl} shift ${shiftKey}`);
        }
        assert.equal(partStep(key("ArrowLeft", {altKey: true}), {axis: "inline", rtl}), rtl ? 1 : -1);
        assert.equal(partStep(key("ArrowRight", {altKey: true}), {axis: "inline", rtl}), rtl ? -1 : 1);
        assert.equal(partStep(key("ArrowLeft", {altKey: true, shiftKey: true}), {axis: "inline", rtl}), 0);
        assert.equal(partStep(key("ArrowUp", {altKey: true}), {axis: "inline", rtl}), 0);
    }
    const combinations = ACTIONS.flatMap(({keys}) => keys.split(" "));
    assert.ok(!combinations.some((one) => /alt\+shift\+(left|right)|shift\+alt\+(left|right)/u.test(one)));
});

test("a column's parts move as a block does: Alt+↑ ↓ chosen, with Shift while typed in", () => {
    assert.equal(partStep(key("ArrowUp", {altKey: true}), {axis: "block"}), -1);
    assert.equal(partStep(key("ArrowDown", {altKey: true}), {axis: "block"}), 1);
    assert.equal(partStep(key("ArrowUp", {altKey: true}), {axis: "block", inText: true}), 0);
    assert.equal(partStep(key("ArrowDown", {altKey: true, shiftKey: true}), {axis: "block", inText: true}), 1);
    assert.equal(partStep(key("ArrowLeft", {altKey: true}), {axis: "block"}), 0);
});
