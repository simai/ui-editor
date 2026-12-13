// The editor's keys in one table (owner decision, 2026-12-10): the menus, the
// titles, the status line's words and the key handler all read it, so a key
// is written once. When the Framework's SF.shortcuts registry lands, this
// table is registered there and the handler asks it instead.
//
// The notation is sf-kbd's (component kbd, shortcutView): mod is ⌘ on a Mac
// and Ctrl elsewhere; keys joined with +.

export const KEYMAP = Object.freeze({
    undo: "mod+z",
    redo: "shift+mod+z",
    redoOther: "mod+y",
    panels: "mod+\\",
    up: "alt+up",
    down: "alt+down",
    upTyping: "alt+shift+up",
    downTyping: "alt+shift+down",
    stepUp: "shift+mod+up",
    stepDown: "shift+mod+down",
    duplicate: "mod+d",
    remove: "backspace",
    removeOther: "delete",
    // A part of a block (in-place actions, 1.13.0): a new one after or before, its name.
    itemAfter: "mod+enter",
    itemBefore: "shift+mod+enter",
    rename: "f2",
});

const KEYS = {up: ["ArrowUp"], down: ["ArrowDown"], backspace: ["Backspace"], delete: ["Delete"], "\\": ["\\"]};
const CODES = {"\\": "Backslash"};

/**
 * Whether a keydown is the notation's key with its modifiers held. A modifier
 * the notation does not name is not checked, as the handler always did: the
 * handler asks the fuller combination first (redo before undo).
 */
export function pressed(event, notation) {
    const parts = notation.split("+");
    const key = notation.endsWith("+\\") || notation === "\\" ? "\\" : parts.at(-1);
    const held = new Set(notation === key ? [] : parts.slice(0, -1));
    if (held.has("mod") && !(event.metaKey || event.ctrlKey)) return false;
    if (held.has("alt") && !event.altKey) return false;
    if (held.has("shift") && !event.shiftKey) return false;
    const names = KEYS[key] ?? [key];
    return names.some((name) => name.toLowerCase() === String(event.key).toLowerCase()) || (CODES[key] !== undefined && event.code === CODES[key]);
}

/** -1 for the up key of a pair, 1 for the down key, 0 for neither. */
export function pressedStep(event, up, down) {
    if (pressed(event, up)) return -1;
    return pressed(event, down) ? 1 : 0;
}
