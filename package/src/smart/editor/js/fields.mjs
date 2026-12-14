// Fields edited in place (the block standard, core.runtime 1.81.0, E1 of the
// block standard plan). A block's editor manifest says what in it is edited
// on the canvas by kind -- a run of text, a list of items, a table -- and its
// renderer, drawn for editing, marks where each value stands
// (data-sf-composition-field, -item, -table, -slot). The editor reads only
// these: it never knows the block. Everything here is pure: paths, values,
// the table's and the list's edits, and their limits.

import Composition from "./composition.mjs";
import {isPlainObject} from "./tree.mjs";

export const FIELD_MARK = "data-sf-composition-field";
export const ITEM_MARK = "data-sf-composition-item";
export const TABLE_MARK = "data-sf-composition-table";
export const SLOT_MARK = "data-sf-composition-slot";

/** The in-place kind of an editor field: "text-run", "list", "table", or null (a panel field). */
export function kindOf(field) {
    if (typeof Composition.inPlaceKind === "function") return Composition.inPlaceKind(field);
    const type = field?.property?.type;
    return type === "text" ? "text-run" : type === "list" || type === "table" ? type : null;
}

/** The in-place fields of an editor manifest, by key. */
export function inPlaceFields(editor) {
    const out = new Map();
    for (const field of Array.isArray(editor?.fields) ? editor.fields : []) {
        if (field?.plane === "data" && kindOf(field)) out.set(field.key, field);
    }
    return out;
}

/** A path as its parts: "items.2.title" -> ["items", 2, "title"]. */
export function pathParts(path) {
    return String(path ?? "").split(".").filter(Boolean).map((part) => (/^\d+$/u.test(part) ? Number(part) : part));
}

/**
 * The field a path names, with where it is: {field, kind, key, item, index}.
 * "heading" is a field of the block; "items.2.title" a field of the list
 * item 2 of "items"; "rows" the table, "rows.1.0" one of its cells (kind
 * "cell"). null when the path names nothing the manifest declares.
 */
export function fieldAtPath(fields, path) {
    const [key, index, sub] = pathParts(path);
    const field = fields.get(String(key));
    if (!field) return null;
    const kind = kindOf(field);
    if (kind === "table") {
        if (index === undefined) return {field, kind, key: field.target};
        if (typeof index !== "number" || typeof sub !== "number") return null;
        return {field, kind: "cell", key: field.target, row: index, column: sub, inline: field.constraints?.cell?.inline ?? "rich"};
    }
    if (kind === "list") {
        if (index === undefined) return {field, kind, key: field.target};
        if (typeof index !== "number") return null;
        if (sub === undefined) return {field, kind: "item", key: field.target, index};
        const itemField = (field.item?.fields ?? []).find((entry) => entry.key === sub);
        if (!itemField) return null;
        const itemKind = kindOf(itemField);
        return {field: itemField, list: field, kind: itemKind, key: field.target, index, sub: String(sub)};
    }
    return index === undefined ? {field, kind, key: field.target} : null;
}

/** The value at a path of a node's data. */
export function readPath(data, path) {
    let value = data;
    for (const part of pathParts(path)) {
        if (value === null || typeof value !== "object") return undefined;
        value = value[part];
    }
    return value;
}

/** A copy of a node's data with the value at a path replaced (copies along the path only). */
export function writePath(data, path, value) {
    const parts = pathParts(path);
    const root = isPlainObject(data) ? {...data} : {};
    let here = root;
    for (let i = 0; i < parts.length - 1; i += 1) {
        const part = parts[i];
        const next = here[part];
        here[part] = Array.isArray(next) ? [...next] : isPlainObject(next) ? {...next} : typeof parts[i + 1] === "number" ? [] : {};
        here = here[part];
    }
    here[parts.at(-1)] = value;
    return root;
}

/** The empty value of a field (a text, a list, a table), by the Framework's rule. */
export function emptyValue(field) {
    if (typeof Composition.emptyFieldValue === "function") return Composition.emptyFieldValue(field);
    const kind = kindOf(field);
    if (kind === "table") return [[[]]];
    if (kind === "list") return [];
    return field?.constraints?.inline === "plain" ? "" : [];
}

/**
 * The value a new block's in-place field starts with: a table two by two
 * (within its limits: something to type in), anything else its empty value.
 */
export function blankValue(field) {
    if (kindOf(field) !== "table") return emptyValue(field);
    const {minRows, maxRows, minColumns, maxColumns} = tableLimits(field);
    const rows = Math.min(maxRows, Math.max(minRows, 2));
    const columns = Math.min(maxColumns, Math.max(minColumns, 2));
    return Array.from({length: rows}, () => Array.from({length: columns}, () => emptyCell(field)));
}

/** A text value as the field keeps it: a string for plain text (no line break unless Enter types one), inline content for rich. */
export function textValue(field, value) {
    const plain = field?.constraints?.inline === "plain";
    if (plain) {
        let text = typeof value === "string" ? value : "";
        if (field.constraints?.enter !== "newline") text = text.replace(/\r?\n/gu, " ");
        const max = field.constraints?.max_length;
        return Number.isInteger(max) && text.length > max ? text.slice(0, max) : text;
    }
    return Array.isArray(value) ? value : [];
}

// ------------------------------------------------------------ tables

/** How many columns a table's rows have (the widest row). */
export function columnsOf(rows) {
    return Array.isArray(rows) ? rows.reduce((most, row) => Math.max(most, Array.isArray(row) ? row.length : 0), 0) : 0;
}

/** The empty value of one cell. */
export function emptyCell(field) {
    return field?.constraints?.cell?.inline === "plain" ? "" : [];
}

/** The limits of a table field, with the Framework's floor of one row and one column. */
export function tableLimits(field) {
    const c = field?.constraints ?? {};
    return {
        minRows: Math.max(1, Number.isInteger(c.min_rows) ? c.min_rows : 1),
        maxRows: Number.isInteger(c.max_rows) ? c.max_rows : Infinity,
        minColumns: Math.max(1, Number.isInteger(c.min_columns) ? c.min_columns : 1),
        maxColumns: Number.isInteger(c.max_columns) ? c.max_columns : Infinity,
    };
}

/**
 * One edit of a table: {op: "row-before"|"row-after"|"row-remove"|
 * "column-before"|"column-after"|"column-remove", row, column}. Answers the
 * new rows, or {refused} when the table's limits say no (min_rows,
 * max_columns...). Every row keeps the same number of cells.
 */
export function editTable(field, rows, {op, row = 0, column = 0}) {
    const limits = tableLimits(field);
    const width = Math.max(1, columnsOf(rows));
    const grid = (Array.isArray(rows) && rows.length ? rows : [[]]).map((cells) => {
        const own = Array.isArray(cells) ? [...cells] : [];
        while (own.length < width) own.push(emptyCell(field));
        return own;
    });
    const blankRow = () => Array.from({length: width}, () => emptyCell(field));
    switch (op) {
        case "row-before":
        case "row-after": {
            if (grid.length >= limits.maxRows) return {refused: "max_rows"};
            grid.splice(Math.min(grid.length, Math.max(0, row + (op === "row-after" ? 1 : 0))), 0, blankRow());
            return {rows: grid};
        }
        case "row-remove": {
            if (grid.length <= limits.minRows) return {refused: "min_rows"};
            grid.splice(Math.min(grid.length - 1, Math.max(0, row)), 1);
            return {rows: grid};
        }
        case "column-before":
        case "column-after": {
            if (width >= limits.maxColumns) return {refused: "max_columns"};
            const at = Math.min(width, Math.max(0, column + (op === "column-after" ? 1 : 0)));
            return {rows: grid.map((cells) => [...cells.slice(0, at), emptyCell(field), ...cells.slice(at)])};
        }
        case "column-remove": {
            if (width <= limits.minColumns) return {refused: "min_columns"};
            const at = Math.min(width - 1, Math.max(0, column));
            return {rows: grid.map((cells) => cells.filter((_, index) => index !== at))};
        }
        default:
            return {refused: "unknown"};
    }
}

// ------------------------------------------------------------ a value per column

/**
 * A table's value per column (each: "column", core.runtime 1.88.0: a
 * table's align and widths). Stored as an array, one entry per column; a
 * scalar is that value for every column (core readTableColumns); unset is
 * none. Answers one entry per column, null where nothing is stored.
 */
export function readColumns(stored, count) {
    if (typeof stored === "string" || (typeof stored === "number" && Number.isFinite(stored))) return Array.from({length: count}, () => stored);
    const own = Array.isArray(stored) ? stored : [];
    return Array.from({length: count}, (_, index) => (own[index] === undefined ? null : own[index]));
}

/** What a column with no value stands for: a choice its default (else its first), a weight an equal share. */
export function columnBlank(field, count) {
    if (Array.isArray(field?.choices)) return field.default ?? field.choices[0];
    const min = Number.isInteger(field?.constraints?.min) ? field.constraints.min : 1;
    const max = Number.isInteger(field?.constraints?.max) ? field.constraints.max : 100;
    return Math.min(max, Math.max(min, Math.round(100 / Math.max(1, count))));
}

/** A value one column may take: a listed choice, or a whole number in the field's range; else null. */
export function columnValue(field, value) {
    if (Array.isArray(field?.choices)) return field.choices.includes(value) ? value : null;
    const number = typeof value === "number" ? value : typeof value === "string" && /^\s*\d+\s*$/u.test(value) ? Number(value) : NaN;
    if (!Number.isInteger(number)) return null;
    const min = Number.isInteger(field?.constraints?.min) ? field.constraints.min : -Infinity;
    const max = Number.isInteger(field?.constraints?.max) ? field.constraints.max : Infinity;
    return number >= min && number <= max ? number : null;
}

/**
 * The stored values after a column is added or removed (the table bar's
 * ops): a new column takes the value of the one it was added beside, a
 * removed one takes its value along, so there is still one per column.
 * Unset stays unset.
 */
export function shiftColumns(stored, count, {op, column = 0}) {
    if (stored === undefined || stored === null) return stored;
    const values = readColumns(stored, count);
    const at = Math.min(count - 1, Math.max(0, column));
    if (op === "column-remove") return values.filter((_, index) => index !== at);
    if (op === "column-before" || op === "column-after") {
        const into = Math.min(count, Math.max(0, column + (op === "column-after" ? 1 : 0)));
        return [...values.slice(0, into), values[at], ...values.slice(into)];
    }
    return stored;
}

// ------------------------------------------------------------ lists

/** A new item of a list field: its blank, else each item field empty; with an id when the items carry one. */
export function newItem(field, items, makeId) {
    const made = typeof Composition.emptyItem === "function" ? Composition.emptyItem(field) : structuredClone(field?.item?.blank ?? {});
    const item = isPlainObject(made) ? made : {};
    if (Array.isArray(items) && items.some((entry) => isPlainObject(entry) && typeof entry.id === "string")) item.id = makeId();
    return item;
}

/**
 * One edit of a list: {op: "add"|"remove"|"move", index, to}. "add" puts a
 * new item after index (-1: first). Answers {items, index} (the item the
 * caret goes to) or {refused} at the list's min or max.
 */
export function editList(field, items, {op, index = 0, to = 0}, makeId) {
    const list = Array.isArray(items) ? [...items] : [];
    const min = Number.isInteger(field?.constraints?.min) ? field.constraints.min : 0;
    const max = Number.isInteger(field?.constraints?.max) ? field.constraints.max : Infinity;
    if (op === "add") {
        if (list.length >= max) return {refused: "max"};
        const at = Math.min(list.length, Math.max(0, index + 1));
        list.splice(at, 0, newItem(field, list, makeId));
        return {items: list, index: at};
    }
    if (op === "remove") {
        if (list.length <= min) return {refused: "min"};
        if (index < 0 || index >= list.length) return {refused: "unknown"};
        list.splice(index, 1);
        return {items: list, index: Math.max(0, Math.min(index, list.length - 1))};
    }
    if (op === "move") {
        if (index < 0 || index >= list.length || to < 0 || to >= list.length) return {refused: "unknown"};
        const [item] = list.splice(index, 1);
        list.splice(to, 0, item);
        return {items: list, index: to};
    }
    return {refused: "unknown"};
}
