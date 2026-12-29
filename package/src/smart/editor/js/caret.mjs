// The caret of a field typed in place, when a page script draws the field's
// text again (the Framework's highlighter rewrites a code block on every
// change of its text). Two states of the field are told apart (1.17.1):
//
// - typing: beforeinput came, input did not yet. The text and the caret change
//   by the person's own hand. A page that listens to input before the editor
//   lets the watcher run in between, so it heard the letter itself, took it
//   for a redraw and put the caret back before it: «Шаг» became «Шга».
// - typed: input came. The text and the caret are known, and a caret that
//   moved while the text stayed was moved by a redraw.
//
// Plain functions over values, no DOM.

/** How long after the typing a redraw is still put right, ms. */
export const CARET_HOLD = 400;

// Inputs that leave the caret somewhere else than after what they put in: a
// word corrected behind the caret, a drop, undo and redo.
const ELSEWHERE = new Set(["insertReplacementText", "insertFromDrop", "deleteByDrag", "historyUndo", "historyRedo", "insertTranspose"]);

/**
 * The characters that stay after the caret once an input is done: those after
 * the range it replaces. null where the input does not say.
 */
export function tailOf(inputType, after) {
    return ELSEWHERE.has(inputType) || !Number.isFinite(after) ? null : after;
}

/**
 * Where the caret goes back to, or null to leave it alone.
 * state: {phase: "typing", tail, until} or {phase: "typed", at, text, until};
 * seen: {now, at, text, focused} -- the time, the caret (a number, or "end"
 * when the selection is not in the field), the field's text, and whether the
 * field still has the focus.
 */
export function caretBack(state, seen) {
    if (!state || seen.now > state.until) return null;
    if (state.phase === "typing") {
        // The person's own change: only a caret that is lost (thrown to the
        // start or out of the field) comes back, to where the input leaves it.
        if (state.tail === null) return null;
        const due = Math.max(0, seen.text.length - state.tail);
        const lost = !seen.focused || seen.at === "end" || (seen.at === 0 && due > 0);
        return lost ? due : null;
    }
    // Another text is not a redraw of what was typed: an input that no
    // beforeinput announced. The highlighter trims the text it draws.
    if (seen.text.trim() !== state.text.trim()) return null;
    return !seen.focused || seen.at !== state.at ? state.at : null;
}
