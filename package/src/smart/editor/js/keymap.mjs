// The editor's keys in one table (owner decision, 2026-12-10): the menus, the
// titles, the status line's words and the page's registry SF.shortcuts all
// read it, so a key is written once. The editor registers ACTIONS there
// (1.17.0) and the registry hears them; what stays in the editor's own handler
// is navigation (arrows, Enter, Escape, the menu key), as the Framework's
// standard has it (foundation-keyboard-shortcuts.md, rule 1).
//
// The notation is the Framework's (core shortcuts/keys.mjs): mod is ⌘ on a Mac
// and Ctrl elsewhere; keys joined with +; several combinations of one action
// separated by a space, the first one drawn.
import {matchesShortcut, parseShortcuts} from "../../../component/kbd/js/shortcut.js";

export const KEYMAP = Object.freeze({
    undo: "mod+z",
    redo: "shift+mod+z mod+y",
    panels: "mod+\\",
    up: "alt+up",
    down: "alt+down",
    upTyping: "alt+shift+up",
    downTyping: "alt+shift+down",
    stepUp: "shift+mod+up",
    stepDown: "shift+mod+down",
    duplicate: "mod+d",
    remove: "backspace delete",
    // A part of a block (in-place actions, 1.13.0): a new one after or before,
    // its name, and its place in a row of parts.
    itemAfter: "mod+enter",
    itemBefore: "shift+mod+enter",
    rename: "f2",
    left: "alt+left",
    right: "alt+right",
});

/** What the editor registers in SF.shortcuts: the action, its keys and the word that names it. */
export const ACTIONS = Object.freeze([
    {name: "undo", keys: KEYMAP.undo, word: "undo-label"},
    {name: "redo", keys: KEYMAP.redo, word: "redo-label"},
    {name: "panels", keys: KEYMAP.panels, word: "keys-panels"},
    {name: "up", keys: `${KEYMAP.up} ${KEYMAP.upTyping}`, word: "menu-up"},
    {name: "down", keys: `${KEYMAP.down} ${KEYMAP.downTyping}`, word: "menu-down"},
    {name: "left", keys: KEYMAP.left, word: "keys-item-left"},
    {name: "right", keys: KEYMAP.right, word: "keys-item-right"},
    {name: "step-up", keys: KEYMAP.stepUp, word: "keys-step-up"},
    {name: "step-down", keys: KEYMAP.stepDown, word: "keys-step-down"},
    // The browser's bookmark key: taken over while a block is chosen, as always.
    {name: "duplicate", keys: KEYMAP.duplicate, word: "menu-duplicate", overrides: "browser"},
    {name: "remove", keys: KEYMAP.remove, word: "menu-remove"},
    {name: "item-before", keys: KEYMAP.itemBefore, word: "item-before"},
    {name: "item-after", keys: KEYMAP.itemAfter, word: "item-after"},
    {name: "rename", keys: KEYMAP.rename, word: "item-rename"},
].map(Object.freeze));

/** Whether a keydown is one of the notation's combinations, read by the Framework's own rule. */
export function pressed(event, notation) {
    return parseShortcuts(notation).some((keys) => matchesShortcut(event, keys));
}

/**
 * A move of a part along its collection: -1 back, 1 forward, 0 for another
 * key. Alt+↑ ↓ for a column of parts, with Shift while a text has the caret,
 * as a typed block moves. Alt+← → for a row, turned over right to left, and
 * only on a chosen part: in a text ← and → with Alt belong to the text,
 * with Shift or without (a word on a Mac; 1.17.2).
 */
export function partStep(event, {axis, rtl = false, inText = false}) {
    if (axis !== "inline") return inText ? pressedStep(event, KEYMAP.upTyping, KEYMAP.downTyping) : pressedStep(event, KEYMAP.up, KEYMAP.down);
    if (inText) return 0;
    return rtl ? pressedStep(event, KEYMAP.right, KEYMAP.left) : pressedStep(event, KEYMAP.left, KEYMAP.right);
}

/** -1 for the up key of a pair, 1 for the down key, 0 for neither. */
export function pressedStep(event, up, down) {
    if (pressed(event, up)) return -1;
    return pressed(event, down) ? 1 : 0;
}
