import {test} from "node:test";
import assert from "node:assert/strict";
import {CARET_HOLD, caretBack, restOf} from "../src/smart/editor/js/caret.mjs";

const typing = (after) => ({phase: "typing", rest: {after}, until: 400});
const typed = (text, at) => ({phase: "typed", text, at, until: 400});
const seen = (text, at, more = {}) => ({now: 100, text, at, focused: true, ...more});

test("the next letter heard before its input event is not a redraw", () => {
    // Between beforeinput and input: «Ш» stood, «а» is in, the caret is after it.
    assert.equal(caretBack(typing(0), seen("Ша", 2)), null);
    // In the middle of a word, Backspace, Delete, a selection replaced.
    assert.equal(caretBack(typing(3), seen("Plxan", 3)), null);
    assert.equal(caretBack(typing(2), seen("Pan", 1)), null);
    assert.equal(caretBack(typing(0), seen("", 0)), null);
});

test("a caret a redraw threw away while a letter was put in comes back after the letter", () => {
    assert.equal(caretBack(typing(4), seen("let ab = 1", 0)), 6);
    assert.equal(caretBack(typing(0), seen("a", 0, {focused: false})), 1);
    assert.equal(caretBack(typing(0), seen("ab", "end")), 2);
});

test("a deletion forward leaves the caret where it stood, whatever the end of its range", () => {
    for (const type of ["deleteContentForward", "deleteWordForward"]) assert.deepEqual(restOf(type, 2, 9), {before: 2});
    assert.deepEqual(restOf("deleteContentBackward", 2, 9), {after: 9});
    assert.equal(caretBack({phase: "typing", rest: {before: 2}, until: 400}, seen("lxt a", 0)), 2);
});

test("a correction, a drop and an undo say no place for the caret", () => {
    for (const type of ["insertReplacementText", "insertFromDrop", "deleteByDrag", "historyUndo", "historyRedo"]) {
        assert.equal(restOf(type, 2, 3), null);
        assert.equal(caretBack({phase: "typing", rest: null, until: 400}, seen("words", 0)), null);
    }
    assert.equal(restOf("insertText", NaN, NaN), null);
    assert.deepEqual(restOf("insertCompositionText", 1, 2), {after: 2});
});

test("after the input a redraw of the same text gives the caret and the focus back", () => {
    assert.equal(caretBack(typed("let ab", 6), seen("let ab", 0)), 6);
    assert.equal(caretBack(typed("a", 1), seen("a", 0, {focused: false})), 1);
    // The highlighter trims what it draws.
    assert.equal(caretBack(typed("let ab\n", 6), seen("let ab", 0)), 6);
    assert.equal(caretBack(typed("let ab", 6), seen("let ab", 6)), null);
});

test("another text after the input is an input nobody announced, not a redraw", () => {
    assert.equal(caretBack(typed("Ш", 1), seen("Ша", 2)), null);
});

test("nothing is put back later than the hold", () => {
    assert.equal(CARET_HOLD, 400);
    assert.equal(caretBack(typed("ab", 2), seen("ab", 0, {now: 401})), null);
    assert.equal(caretBack(typing(0), seen("ab", 0, {now: 401})), null);
    assert.equal(caretBack(null, seen("ab", 0)), null);
});
