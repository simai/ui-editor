// The model of sf-editor: one Composition Document, the choice by depth, one
// undo history for typing and structure, the rights the host gave, and every
// change the editor makes (insert, move, split into columns, a parameter, a
// binding, a site block). No DOM here: the element draws what this holds and
// calls these methods, and the unit tests drive the same methods.
//
// The Document is composition-document v1, unchanged. Layout and text are one
// tree (page -> section -> columns -> area -> paragraph): text areas are
// `layout.area` nodes, the site template is the regions around the page's
// `main` region, a site block is a composed type (Part A, ui-source
// a0b7f2ec). The one thing the editor writes of its own is the variant a
// block was inserted from, in the node's extension `simai.composition:variant`, so
// the parameter panel can say a value came from the variant.
import Composition, {
    BUILTIN_EDITOR_MANIFESTS,
    BUILTIN_TYPE_MANIFESTS,
    COMPOSED_EXTENSION,
    DATA_EXTENSION,
    MODIFIERS_EXTENSION,
    UTILITY_BREAKPOINTS,
} from "./composition.mjs";
import {isBreakpointValue, isResponsive, valuesByBreakpoint} from "./composition.mjs";
import {isComposed, textFields} from "./composition.mjs";
import {inlineLength, normalizeInline, sliceInline} from "./composition.mjs";
import {childrenOf, clone, freshCopy, idMaker, insertAt, isPlainObject, locate, removeAt, same, slotList, walk} from "./tree.mjs";
import {FIELD_MARK, blankValue, columnBlank, columnValue, columnsOf, editList, editTable, fieldAtPath, inPlaceFields, kindOf, readColumns, readPath, shiftColumns, textValue, writePath} from "./fields.mjs";

/** The text boxes an empty last paragraph leaves on Enter, as a list. */
const TEXT_BOXES = Object.freeze(["content.quote", "content.alert", "content.details", "content.tab"]);

export const VARIANT_EXTENSION = "simai.composition:variant";
/** The three screens of the editor and the breakpoint each one edits (phone has no prefix). */
export const SCREENS = Object.freeze({phone: "xs", tablet: "md", desktop: "lg"});
/** Where a parameter's value comes from, each layer over the one before. */
export const ORIGINS = Object.freeze(["type", "theme", "variant", "block", "screen"]);
export const MAX_COLUMNS = 4;
/** The breakpoints the editor's screens edit, narrowest first. */
const EDITOR_BREAKPOINTS = Object.freeze(["xs", "md", "lg"]);
const UNDO_DEPTH = 200;
const TYPING_PAUSE = 800;
const DOCUMENT = {schema: "simai.composition.document", schema_version: 1};
// Not held to the check: the history returns to a Document the check already
// passed; the others start a mode, or (the builder's save) check the site block themselves.
const UNCHECKED = new Set(["undo", "redo", "startTyping", "startBuilder", "editTemplate", "setPart", "saveBuilder"]);
const HISTORY = new Set(["undo", "redo"]);
// What writes into one block's own content or settings, its id first: never
// into a foreign or unknown block (desk return R1, 1.8.0 round 1). Moving and
// deleting such a block stay open.
const OWN_WRITES = new Set(["convert", "setVariant", "editListField", "editTableField", "setField", "joinBack", "markdownShortcut", "resetParam", "setModifiers", "setParam", "setRuntime", "setSettings", "setSource", "setText", "splitText", "startTyping", "writeText"]);
// The changes that write a value into a block that is already there. They
// may not leave a value the block's own schema requires empty (G-31: a
// required field cleared). Every other change (a block inserted, moved,
// duplicated) may bring a block whose own values are not filled in yet: a
// picture from the catalogue is {src: ""} until a file is chosen, and the
// canvas draws its placeholder (G-24). Placement and structure are held for
// every change alike.
const VALUE_EDITS = new Set(["setField", "setParam", "resetParam", "setText", "writeText", "setModifiers", "setSettings", "setSource", "setRuntime"]);

/**
 * A problem of a block's own values (a path inside its data or props:
 * required, too short, an unsafe or empty address), as opposed to one of
 * structure (where a block stands, how many a slot holds, an unknown type).
 */
export const isValueProblem = (diagnostic) => /\.(?:data|props)(?:\.|\[|$)/u.test(String(diagnostic?.path ?? ""));
/**
 * The Document for the canvas when the render refused it only for values
 * (a picture placed from the catalogue with no file yet: its src is empty):
 * a copy where those values do not stop the drawing, so the block is drawn
 * as its placeholder and can be chosen and filled. An address the check
 * calls unsafe (an empty or partial src) becomes a media reference no host
 * knows, which the render draws as the block's placeholder (Composition
 * render option media, pair ui-4f5678e8c0ed); any other value is left out.
 * The stored Document keeps them; null when a diagnostic is not about a
 * value or names nothing found.
 */
export const UNFILLED_MEDIA = "media:unfilled";
export function withoutValueProblems(document, diagnostics) {
    if (!document?.root || !diagnostics?.length || !diagnostics.every(isValueProblem)) return null;
    const copy = JSON.parse(JSON.stringify(document));
    const addresses = new Set(diagnostics.filter((entry) => entry.code === "unsafe_url").map((entry) => String(entry.path)));
    let changed = 0;
    for (const path of new Set(diagnostics.map((entry) => String(entry.path)))) {
        let node = copy.root;
        const rest = path.replace(/^\$\.root/u, "");
        for (const match of rest.matchAll(/\.slots\.([\w-]+)\[(\d+)\]|\.(data|props)\.([\w-]+)/gu)) {
            if (match[3]) {
                const bag = node?.[match[3]];
                if (bag && Object.hasOwn(bag, match[4])) {
                    if (addresses.has(path)) bag[match[4]] = UNFILLED_MEDIA;
                    else delete bag[match[4]];
                    changed += 1;
                }
                break;
            }
            node = node?.slots?.[match[1]]?.[Number(match[2])];
            if (!node) break;
        }
    }
    return changed ? copy : null;
}
/**
 * The canvas copy of a Document the render refused, with each block a
 * diagnostic points into put aside (1.8.1, owner test 2026-12-10: a Formula
 * inserted without its source made the whole page read-only). The block
 * keeps its id and place and becomes a block of a type no registry holds,
 * which the render draws as the Framework's plate (options.unknown
 * "placeholder"); the rest of the page is drawn and stays editable. The
 * stored Document is not changed: the block is still there to fill, and
 * the page is not saved while it fails. Paths are the check's spellings:
 * $.root.slots.<slot>[<i>]..., a JSON Pointer /root/slots/<slot>/<i>/...,
 * alone or under /values/<language>, or node:<id>. Answers {document, ids},
 * or null when a diagnostic names no block below the page (then the page
 * itself is refused, as before).
 */
export const UNFINISHED_TYPE = "sf-editor.unfinished";
/** The required string values of a type's data, but the text typed on the canvas. */
const CANVAS_TEXT = new Set(["content", "summary", "title", "caption"]);
// An empty alt is a decorative picture: a value, not a gap.
const MAY_BE_EMPTY = new Set(["alt"]);
export function requiredTextKeys(manifest) {
    const schema = manifest?.data_schema;
    return (Array.isArray(schema?.required) ? schema.required : []).filter((key) => schema.properties?.[key]?.type === "string" && !CANVAS_TEXT.has(key) && !MAY_BE_EMPTY.has(key) && !(schema.properties[key].minLength > 0));
}
export function isolateInvalid(document, diagnostics) {
    if (!document?.root || !diagnostics?.length) return null;
    const copy = JSON.parse(JSON.stringify(document));
    const ids = new Set();
    for (const diagnostic of diagnostics) {
        const path = String(diagnostic?.path ?? "");
        let node = null;
        const own = /^node:([^.\s/]+)/u.exec(path);
        if (own) node = locate(copy.root, own[1])?.node ?? null;
        else {
            const steps = [...path.matchAll(/\.slots\.([\w-]+)\[(\d+)\]|\/slots\/([\w-]+)\/(\d+)/gu)];
            let at = copy.root;
            for (const step of steps) {
                const next = at?.slots?.[step[1] ?? step[3]]?.[Number(step[2] ?? step[4])];
                if (!next) break;
                at = next;
                node = next;
            }
        }
        if (!node || node === copy.root) return null;
        ids.add(node.id);
    }
    for (const id of ids) {
        const at = locate(copy.root, id);
        if (at?.parent) at.parent.slots[at.slot][at.index] = {id, type: UNFINISHED_TYPE};
    }
    return ids.size ? {document: copy, ids: [...ids]} : null;
}
const problemKey = (diagnostic) => `${diagnostic.code}${isValueProblem(diagnostic) ? "@value" : ""}`;

const text = (value) => (value ? [{type: "text", value}] : []);
const refused = (reason) => ({ok: false, reason});
/** Inline content as plain text (F5: rich to plain keeps the words, a line break becomes sep). */
function inlinePlain(content, sep = " ") {
    const walk = (list) => (Array.isArray(list) ? list : []).map((entry) => (entry?.type === "text" ? String(entry.value ?? "")
        : entry?.type === "break" ? sep : Array.isArray(entry?.children) ? walk(entry.children) : "")).join("");
    return walk(content);
}

/** Plain text as inline content: one run, a new line a line break. */
function plainInline(value) {
    return normalizeInline(String(value ?? "").split("\n").flatMap((line, index) => [...(index ? [{type: "break"}] : []), ...(line ? [{type: "text", value: line}] : [])]));
}

/**
 * How many collapsible white-space characters (space, tab, line feed; not a
 * no-break space) the content starts with (fromEnd: ends with). The browser
 * draws none of them at a block's edge, so a split drops them: the next
 * letter typed is never glued to a word the author sees apart.
 */
function edgeSpace(content, fromEnd = false) {
    let count = 0;
    const walk = (list) => {
        const entries = Array.isArray(list) ? [...list] : [];
        if (fromEnd) entries.reverse();
        for (const entry of entries) {
            if (entry?.type === "link" && Array.isArray(entry.children)) {
                if (!walk(entry.children)) return false;
                continue;
            }
            if (entry?.type !== "text") return false;
            const value = String(entry.value ?? "");
            const match = (fromEnd ? /[ \t\n\r\f]*$/u : /^[ \t\n\r\f]*/u).exec(value)[0].length;
            count += match;
            if (match < value.length) return false;
        }
        return true;
    };
    walk(content);
    return count;
}

const done = (extra = {}) => ({ok: true, ...extra});

/** The id an empty page starts with when nothing names it. */
const EMPTY_ID = "page";

/** An empty page: one section with one text area and one line to type in. */
export function emptyDocument(id = EMPTY_ID) {
    return {
        ...DOCUMENT, id, profile: "ui-layout",
        root: {id: "root", type: "layout.page", slots: {default: [
            {id: "s1", type: "layout.section", props: {width: "normal"}, slots: {default: [
                {id: "a1", type: "layout.area", slots: {default: [{id: "p1", type: "content.paragraph", data: {content: []}}]}},
            ]}},
        ]}},
    };
}

/** The blocks of a Document in order, by number and type. */
function blockList(node, list = []) {
    if (!node) return list;
    list.push(`${node.id} ${node.type}`);
    for (const children of Object.values(node.slots ?? {})) for (const child of children ?? []) blockList(child, list);
    return list;
}

/**
 * Whether a Document given to the editor is the page it already holds (the
 * host gives it back after a save) or another one. Another language is another
 * page: the languages of one page may share its target and its id (Larena), so
 * the storage's language says it where both are known, else the Document's
 * locale, a missing one being a language of its own. Then the storage's target
 * says it where both are known, else the Document's id; the id every empty page
 * starts with names none, so its blocks are compared.
 */
export function isSamePage(before, after, from = {}, to = {}) {
    if (!before || !after) return false;
    if (from.language && to.language ? from.language !== to.language : (before.locale ?? "") !== (after.locale ?? "")) return false;
    if (from.ref && to.ref) return from.ref === to.ref;
    if (!before.id || before.id !== after.id) return false;
    return before.id !== EMPTY_ID || blockList(before.root).join() === blockList(after.root).join();
}

/**
 * The page a document port's element starts from when it has no value in the
 * language being edited: the empty page, its id made from the element's
 * target ref (the Framework's document id rule: a letter or digit first,
 * then letters, digits and . _ : -, 120 at most), "page" when nothing is
 * left, and the language as its locale. A draft without id or profile is
 * refused as document_id_invalid and the editor would open read-only
 * (Larena 1.7.68: a new page could not be made).
 */
export function emptyPortDocument(ref, locale) {
    const id = String(ref ?? "")
        .replace(/[^a-zA-Z0-9._:-]+/gu, "-")
        .replace(/^[^a-zA-Z0-9]+/u, "")
        .slice(0, 120)
        .replace(/[-.:_]+$/u, "");
    return {...emptyDocument(id || EMPTY_ID), ...(locale ? {locale} : {})};
}

/**
 * The Document as it is saved: without the empty page's starter line once the
 * page holds anything else (Larena 1.7.69: an empty page's paragraph stayed
 * under what the author added and was published). The starter is untouched
 * while it is still exactly what emptyDocument made: paragraph p1 with no
 * inline content and nothing else, in area a1 with no parameters, in section
 * s1 whose only parameter is width "normal". The paragraph goes; then the
 * area if nothing else is in it, then the section if nothing else is in it.
 * A block the author changed stays, and so does every empty paragraph the
 * author made. The Document is not changed: a copy is answered, or the
 * Document itself when there is nothing to leave out.
 */
export function withoutStarter(document) {
    const root = document?.root;
    if (!isPlainObject(root)) return document;
    const at = locate(root, "p1");
    const area = at?.parent;
    const above = area ? locate(root, area.id)?.parent : null;
    const only = (node, keys) => Object.keys(node).every((key) => keys.includes(key));
    const untouchedLine = at && at.node.type === "content.paragraph" && only(at.node, ["id", "type", "data"])
        && isPlainObject(at.node.data) && Object.keys(at.node.data).length === 1 && Array.isArray(at.node.data.content) && at.node.data.content.length === 0;
    if (!untouchedLine || area?.id !== "a1" || area.type !== "layout.area" || at.slot !== "default") return document;
    // Something else on the page: any block that is not one of the starter's three.
    let other = false;
    walk(root, (node) => {
        if (node !== root && !["s1", "a1", "p1"].includes(node.id)) other = true;
        return !other;
    });
    if (!other) return document;
    const doc = clone(document);
    const line = locate(doc.root, "p1");
    removeAt(line.parent, line.slot, line.index);
    const starterArea = only(area, ["id", "type", "slots"]);
    const starterSection = above?.id === "s1" && above.type === "layout.section" && only(above, ["id", "type", "props", "slots"])
        && isPlainObject(above.props) && Object.keys(above.props).length === 1 && above.props.width === "normal";
    const emptied = (id) => {
        const found = locate(doc.root, id);
        return found?.parent && Object.values(found.node.slots ?? {}).every((list) => !list?.length) ? found : null;
    };
    const lastArea = starterArea ? emptied("a1") : null;
    if (lastArea) {
        removeAt(lastArea.parent, lastArea.slot, lastArea.index);
        const lastSection = starterSection ? emptied("s1") : null;
        if (lastSection) removeAt(lastSection.parent, lastSection.slot, lastSection.index);
    }
    return doc;
}

/**
 * The frame every page is built of: the editor makes and needs these, so they
 * stand whatever a host's printed types say.
 */
/** Layout a press on the page passes over to the content in it (S4). */
const PRESS_PASSES = new Set(["layout.page", "layout.regions", "layout.region", "layout.section", "layout.area", "layout.columns"]);

export const ALWAYS_PRINTED = Object.freeze(["layout.page", "layout.regions", "layout.region", "layout.section", "layout.area", "content.paragraph"]);
/** The levels a part can come from (simai.document-port 1.0.3 area marks). */
const LEVELS = new Set(["site", "section", "page"]);

/**
 * One part of the page (a Composition Region, layout.region) as the editor
 * sees it: its name, landmark and label, and where it comes from. A host
 * whose document port resolves levels marks each region under
 * extensions["simai:area"] ({origin, origin_ref, state, locked}); `kind` is
 * "page" (the page's content, the main landmark), "own" (another part this
 * page holds itself), "template" (no mark: the site template, changed with
 * the template right) or "inherited" (the section's or the site's).
 */
export function partOf(node) {
    const props = node?.props ?? {};
    const mark = node?.extensions?.["simai:area"];
    const marked = isPlainObject(mark) && LEVELS.has(mark.origin);
    const main = props.landmark === "main";
    const origin = marked ? mark.origin : null;
    const kind = marked
        ? (origin === "page" && mark.locked !== true ? (main ? "page" : "own") : "inherited")
        : (main ? "page" : "template");
    return {
        id: node?.id ?? "",
        name: typeof props.name === "string" ? props.name : "",
        landmark: typeof props.landmark === "string" ? props.landmark : "none",
        label: typeof props.label === "string" && props.label ? props.label : null,
        origin,
        originRef: marked && typeof mark.origin_ref === "string" ? mark.origin_ref : null,
        state: marked && typeof mark.state === "string" ? mark.state : null,
        locked: marked && mark.locked === true,
        kind,
    };
}

/** With printedStrict only the page's frame is printed unasked (ui-mail: a letter has no section, area or loose paragraph). */
export const STRICT_PRINTED = Object.freeze(["layout.page", "layout.regions", "layout.region"]);
/** The frame a place of which is the page's own, not a host block's text place. */
const FRAME_TYPES = new Set(["layout.page", "layout.regions", "layout.region", "layout.section", "layout.area", "layout.columns"]);
const PRINTED_ENTRY = /^[a-z][a-z0-9-]*(?:\.[a-z0-9-]+)*(?:\.\*)?$/u;

/**
 * The types a host's site prints (printedTypes): an array of type names
 * ("content.table") and families ("content.*"). Anything else, or no array,
 * is no filter (null): every registered type is offered, as before. Entries
 * that are not a type name or a family are left out.
 */
export function normalizePrinted(list) {
    if (!Array.isArray(list)) return null;
    const exact = new Set();
    const families = [];
    const dropped = [];
    for (const entry of list) {
        if (typeof entry !== "string" || !PRINTED_ENTRY.test(entry)) {
            dropped.push(entry);
            continue;
        }
        if (entry.endsWith(".*")) families.push(entry.slice(0, -1));
        else exact.add(entry);
    }
    return {exact, families, dropped};
}

/**
 * Tells the host, in the console, which entries of its printedTypes were left
 * out: a list of only such entries hides every type but the page's frame.
 */
function warnDropped(printed) {
    if (!printed?.dropped.length || typeof console === "undefined") return;
    const none = !printed.exact.size && !printed.families.length;
    console.warn(`sf-editor: printedTypes entries left out (not a type name or a family like "content.*"): ${JSON.stringify(printed.dropped)}${none ? "; nothing is left, so only the page's frame is offered" : ""}`);
}

/** The rights the host gave; nothing given is the full set (a designer). */
export function normalizeRights(rights) {
    const given = isPlainObject(rights) ? rights : {};
    return {
        layout: given.layout !== false,
        template: given.template !== false,
        builder: given.builder !== false && given.layout !== false,
        reasons: isPlainObject(given.reasons) ? {...given.reasons} : {},
    };
}

// The methods that change the Document (or start a change); a read-only model refuses them.
// Every one of them except those in UNCHECKED is held to the Document's check:
// a change after which the Document fails Composition.validate where it did
// not fail before is undone before anyone hears of it and refused as
// 'invalid' (a list item dragged out of its list, a required field cleared).
const MUTATORS = ["startPage", "convert", "setVariant", "addColumn", "dropBeside", "duplicate", "editListField", "editTableField", "setField", "insert", "insertBeside", "insertFromSlash", "insertNode", "joinBack", "markdownShortcut", "move", "moveBy", "redo", "remove", "resetParam", "saveBuilder", "setModifiers", "setParam", "setRuntime", "setSettings", "setSource", "setText", "splitColumns", "splitText", "startBuilder", "startTyping", "undo", "writeText", "editTemplate", "setPart"];

export class EditorModel {
    /**
     * options: {document, types, renderers, editorManifests, siteBlocks, rights, theme, now}
     * types are a host's type manifests; siteBlocks the site's composed types.
     */
    constructor(options = {}) {
        this.now = options.now ?? (() => Date.now());
        this.listeners = new Set();
        this.types = Array.isArray(options.types) ? options.types : [];
        this.siteBlocks = Array.isArray(options.siteBlocks) ? options.siteBlocks : [];
        this.renderers = isPlainObject(options.renderers) ? options.renderers : {};
        this.editorManifests = Array.isArray(options.editorManifests) ? options.editorManifests : [];
        this.rights = normalizeRights(options.rights);
        this.theme = isPlainObject(options.theme) ? options.theme : null;
        this.printed = normalizePrinted(options.printedTypes);
        this.printedStrict = options.printedStrict === true;
        warnDropped(this.printed);
        // The part being edited (a layout.region id); null: the page's content.
        this.partId = null;
        this.readOnly = options.readOnly === true;
        this.historyOpen = false;
        this.checking = false;
        this.held = null;
        // A reader without the right to write changes nothing: every method
        // that changes the Document answers false while readOnly is set, but
        // undo and redo while the history stays open (a page the render
        // refused can always be taken back). Every other change is checked.
        for (const name of MUTATORS) {
            const change = this[name];
            this[name] = (...args) => {
                if (this.readOnly && !(this.historyOpen && HISTORY.has(name))) return false;
                if (OWN_WRITES.has(name) && this.isForeign(args[0])) return false;
                if (this.checking) return change.apply(this, args);
                if (UNCHECKED.has(name)) {
                    // The check's count is read again after a change it did not see.
                    const result = change.apply(this, args);
                    this.known = null;
                    return result;
                }
                return this.checked(() => change.apply(this, args), {values: VALUE_EDITS.has(name)});
            };
        }
        this.buildRegistry();
        this.setDocument(options.document);
    }

    /**
     * Read-only on or off; {history: true} keeps undo and redo open while it
     * is on (the page is read-only because the render refused it, not
     * because the reader may not write).
     */
    setReadOnly(on, {history = false} = {}) {
        this.readOnly = on === true;
        this.historyOpen = this.readOnly && history === true;
        if (this.readOnly) {
            this.typing = null;
            this.partId = null;
        }
    }

    // ------------------------------------------------------------ setup

    buildRegistry() {
        // The newest version of each site block stands in the catalogue; a host
        // keeps older ones only while a Document names them.
        const latest = new Map();
        for (const manifest of this.siteBlocks) {
            const have = latest.get(manifest?.type);
            if (!have || compareVersions(manifest.version, have.version) > 0) latest.set(manifest.type, manifest);
        }
        const own = this.types.filter((manifest) => !latest.has(manifest?.type));
        try {
            this.registry = Composition.extendRegistry([...own, ...latest.values()], this.renderers);
        } catch {
            this.registry = Composition.extendRegistry([], this.renderers);
        }
        this.canvasRegistry = canvasRegistry(this.registry);
        this.drawnFallbacks();
    }

    setTypes({types, siteBlocks, renderers, editorManifests} = {}) {
        if (types !== undefined) this.types = Array.isArray(types) ? types : [];
        if (siteBlocks !== undefined) this.siteBlocks = Array.isArray(siteBlocks) ? siteBlocks : [];
        if (renderers !== undefined) this.renderers = isPlainObject(renderers) ? renderers : {};
        if (editorManifests !== undefined) this.editorManifests = Array.isArray(editorManifests) ? editorManifests : [];
        this.buildRegistry();
    }

    setRights(rights) {
        this.rights = normalizeRights(rights);
        if (!this.rights.template && this.currentPart()?.kind === "template") this.partId = null;
    }

    /** The types the host's site prints; null or no array: no filter. */
    setPrinted(list, strict = this.printedStrict) {
        this.printed = normalizePrinted(list);
        this.printedStrict = strict === true;
        warnDropped(this.printed);
    }

    /**
     * Whether the host's site prints a type, so the editor may make a block of
     * it: with no printedTypes every type; the page's frame always; a site
     * block (made for this site) always; else a listed type or family.
     */
    prints(type, place = null) {
        if (!this.printed) return true;
        if ((this.printedStrict ? STRICT_PRINTED : ALWAYS_PRINTED).includes(type)) return true;
        // Strict (printedStrict): a paragraph still goes in a host block's own
        // text place (a slot of a block that is not the page's frame).
        if (this.printedStrict && type === "content.paragraph" && place) {
            const parent = this.node(place.parent);
            if (parent && !FRAME_TYPES.has(parent.type) && this.accepts(parent.id, place.slot, type)) return true;
        }
        // A part (a list's item, a tabs block's tab) follows its parent: the
        // parent's slot names its type, and the parent is already there.
        if (place && this.slotNames(place.parent, place.slot, type)) return true;
        if (isComposed(this.manifestOf(type))) return true;
        return this.printed.exact.has(type) || this.printed.families.some((family) => String(type).startsWith(family));
    }

    /**
     * A block already on the page whose type the site does not print: it is
     * kept and saved as it is, edited, moved and deleted like any other, and
     * marked so the author knows the site will not show it.
     */
    unprinted(id) {
        const at = locate(this.doc.root, id);
        const node = at?.node;
        if (!node || !this.manifestOf(node.type)) return false;
        // A part is never marked by itself: it follows its parent.
        if (at.parent && this.slotNames(at.parent.id, at.slot, node.type)) return false;
        return !this.prints(node.type, at.parent ? {parent: at.parent.id, slot: at.slot} : null);
    }

    /** Whether a block's slot names a type among the few it takes: the parts of that block (list items, tabs). */
    slotNames(parentId, slot, type) {
        const parent = locate(this.doc.root, parentId)?.node;
        const types = parent ? this.manifestOf(parent.type)?.slots?.[slot]?.types : null;
        return Array.isArray(types) && types.includes(type);
    }

    setTheme(theme) {
        this.theme = isPlainObject(theme) ? theme : null;
    }

    /**
     * Another Document, or the same page given again. pageMark is the page's
     * own mark: what is begun for a page (an upload, a field of the panel)
     * keeps it, and is not written once the mark is another (1.17.2).
     */
    setDocument(document, {ref = "", language = "", same = false} = {}) {
        const before = this.doc;
        this.doc = document && isPlainObject(document.root) ? clone(document) : emptyDocument();
        const source = {ref: ref ? String(ref) : "", language: language ? String(language) : ""};
        if (!this.pageMark || !(same || isSamePage(before, this.doc, this.pageSource, source))) this.pageMark = {};
        if (!same) this.pageSource = source;
        this.next = idMaker(this.doc.root, "e");
        this.selected = null;
        this.typing = null;
        this.undoStack = [];
        this.redoStack = [];
        this.typingKey = "";
        this.typingUntil = 0;
    }

    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    changed(reason, extra = {}) {
        // While a change is checked its news waits: a refused change is never heard.
        if (this.held) {
            this.held.push([reason, extra]);
            return;
        }
        for (const listener of this.listeners) listener({reason, scope: this.templateEditing ? "template" : "page", part: this.currentPart()?.name ?? "", ...extra});
    }

    manifestOf(type) {
        return this.registry.types.get(type);
    }

    node(id) {
        return this.place(id)?.node ?? null;
    }

    /** Where a node stands; a drawn id of a site block's part stands for the instance. */
    place(id) {
        if (!id) return null;
        const own = locate(this.doc.root, id);
        if (own) return own;
        const at = String(id).indexOf(":");
        return at === -1 ? null : locate(this.doc.root, String(id).slice(0, at));
    }

    // ------------------------------------------------------------ template and rights

    /** The page's parts (Composition Regions) in reading order; none on a page without regions. */
    parts() {
        const out = [];
        walk(this.doc.root, (node) => {
            if (node.type === "layout.region") out.push(partOf(node));
        });
        return out;
    }

    /** The part being edited: the one chosen with setPart, else the page's content (main). */
    currentPart() {
        const parts = this.parts();
        return parts.find((part) => part.id === this.partId) ?? parts.find((part) => part.kind === "page") ?? null;
    }

    /** The part a node stands in (its nearest layout.region), or null (the frame, or a page without regions). */
    partAt(id) {
        const at = this.place(id);
        if (!at) return null;
        const region = [...at.ancestors, at.node].reverse().find((node) => node.type === "layout.region");
        return region ? partOf(region) : null;
    }

    /** Why a part cannot be edited here, or null: read-only, the section's or the site's, or no template right. */
    partRefusal(part) {
        if (!part) return "unknown";
        if (this.readOnly) return "read-only";
        // Port 1.1.0: a part from another level opens there when the reader may save it (openable, set by the editor).
        if (part.kind === "inherited") return this.openable?.(part) ? null : part.origin === "page" ? "locked" : part.origin;
        if (part.kind === "template" && !this.rights.template) return "rights";
        return null;
    }

    /** Whether the site template is being edited: the current part is one of the template's (no area marks). */
    get templateEditing() {
        return this.currentPart()?.kind === "template";
    }

    /**
     * Makes a part the one edited (owner decision 2026-12-15: the page is
     * edited one part at a time); the others are shown and locked. The page's
     * content is the part by default.
     */
    setPart(id) {
        const part = this.parts().find((entry) => entry.id === id);
        const refusal = this.partRefusal(part);
        if (refusal) return refused(refusal);
        this.finishTyping();
        this.partId = part.kind === "page" ? null : part.id;
        this.selected = null;
        this.typing = null;
        this.changed("part", {silent: true});
        return done();
    }

    /** 'template' (a region of the site template), 'frame' (the regions themselves) or 'page'. */
    scopeOf(id) {
        const at = this.place(id);
        if (!at) return "page";
        const chain = [...at.ancestors, at.node];
        const region = [...chain].reverse().find((node) => node.type === "layout.region");
        if (region) return region.props?.landmark === "main" ? "page" : "template";
        if (chain.some((node) => node.type === "layout.regions") || (this.hasRegions() && at.node === this.doc.root)) return "frame";
        return "page";
    }

    hasRegions() {
        let found = false;
        walk(this.doc.root, (node) => {
            if (node.type === "layout.regions") found = true;
            return !found;
        });
        return found;
    }

    /** Whether a node stands inside a text area (an author's place to write). */
    insideArea(id) {
        const at = this.place(id);
        if (!at) return false;
        if (this.doc.root.type === "content.document") return at.node !== this.doc.root;
        return at.ancestors.some((node) => node.type === "layout.area");
    }

    /**
     * Why a node cannot be changed, or null when it can: 'template' (the site
     * template's frame, the regions themselves, changed while a template part
     * is edited), 'part' (another part than the one edited: switch to it),
     * 'section' or 'site' (a part the page takes from its section or the site,
     * changed there), 'locked' (a part a level above holds), 'layout' (the
     * layout, which the person has no right to; an author writes only in text
     * areas).
     */
    lockOf(id) {
        if (this.readOnly) return "read-only";
        const part = this.partAt(id);
        const parted = this.partLock(part, id);
        if (parted) return parted;
        if (!this.rights.layout && !this.insideArea(id)) return "layout";
        return null;
    }

    /** The lock a part puts on what stands in it (or the frame on itself), or null. */
    partLock(part, id) {
        if (part) {
            if (part.kind === "inherited" && !this.openable?.(part)) return part.origin === "page" ? "locked" : part.origin;
            return part.id === this.currentPart()?.id ? null : "part";
        }
        if (this.scopeOf(id) === "frame" && !this.templateEditing) return "template";
        return null;
    }

    /** Why a place (a slot of a node) cannot take, lose or reorder children, or null. */
    placeLock(parentId) {
        const parent = this.node(parentId);
        if (!parent) return "unknown";
        if (this.readOnly) return "read-only";
        const parted = this.partLock(this.partAt(parentId), parentId);
        if (parted) return parted;
        if (!this.rights.layout && parent.type !== "layout.area" && !this.insideArea(parentId)) return "layout";
        return null;
    }

    /** «Edit template» as before: the first template part, or back to the page's content. */
    editTemplate(on) {
        if (on && !this.rights.template) return refused("rights");
        if (on) {
            const part = this.parts().find((entry) => entry.kind === "template");
            if (!part) return refused("unknown");
            return this.setPart(part.id);
        }
        this.finishTyping();
        this.partId = null;
        this.selected = null;
        this.typing = null;
        this.changed("part", {silent: true});
        return done();
    }

    // ------------------------------------------------------------ choice by depth

    isText(id) {
        const node = this.textNode(id);
        return Boolean(node && textFields(this.manifestOf(node.type)).length);
    }

    /**
     * Whether the id's drawn element is its text. Only a `content` field is
     * typed on the canvas: a table's caption, an alert's title or a details'
     * summary is a part of the drawn block, and a typing session over the
     * whole block would put an empty field in its place.
     */
    typesOnCanvas(id) {
        const node = this.textNode(id);
        return Boolean(node && textFields(this.manifestOf(node.type)).includes("content"));
    }

    /**
     * A block the editor shows but cannot edit (owner 2026-12-10): a type
     * this host did not register, or a preserved block of another editor
     * (content.foreign, a Docara directive). It is moved and deleted like any
     * block, never typed in, and kept as it is on save.
     */
    isForeign(id) {
        const node = locate(this.doc.root, id)?.node;
        return Boolean(node && (node.type === "content.foreign" || !this.manifestOf(node.type)));
    }

    /** The node a drawn id edits text of: a part of a site block is its tree node. */
    textNode(id) {
        const own = locate(this.doc.root, id)?.node;
        if (own) return own;
        const at = String(id).indexOf(":");
        if (at === -1) return null;
        const instance = locate(this.doc.root, String(id).slice(0, at))?.node;
        const manifest = instance && this.manifestOf(instance.type);
        if (!isComposed(manifest)) return null;
        let found = null;
        walk(manifest.composed.root, (node) => {
            if (node.id === String(id).slice(at + 1)) found = node;
        });
        return found;
    }

    select(id) {
        this.finishTyping();
        const at = id ? this.place(id) : null;
        this.selected = at ? at.node.id : null;
        this.typing = null;
        return done({id: this.selected});
    }

    /** Starts typing in a node's text field: {id, key}; the id may be a site block's part. */
    startTyping(id, key = null) {
        const node = this.textNode(id);
        const fields = node ? textFields(this.manifestOf(node.type)) : [];
        const field = key ?? fields[0];
        if (!field || !fields.includes(field)) return refused("not-text");
        const lock = this.lockOf(id);
        if (lock) return refused(lock);
        this.typing = {id, key: field};
        this.selected = this.place(id).node.id;
        return done();
    }

    finishTyping() {
        this.typingUntil = 0;
        this.typingKey = "";
    }

    /** The chain from the outermost block a person can choose down to the node. */
    pathOf(id) {
        const at = this.place(id);
        if (!at) return [];
        return [...at.ancestors, at.node].filter((node) => this.choosable(node));
    }

    choosable(node) {
        return node !== this.doc.root && !["layout.regions", "layout.region"].includes(node.type);
    }

    /**
     * The block a press on the page chooses (S4, owner 2026-12-11, as in
     * Figma): the outermost content block under the pointer first, then one
     * level deeper with each press inside the chosen one. Layout (the page,
     * sections, areas, columns, regions) is passed over: it is chosen only
     * where the press meets no content block. The caller puts the caret
     * when the press lands on the chosen block itself.
     */
    pressTarget(id) {
        const at = this.place(id);
        if (!at) return null;
        const line = [...at.ancestors, at.node].filter((node) => this.choosable(node) && !PRESS_PASSES.has(node.type));
        if (!line.length) return this.choosable(at.node) ? at.node.id : null;
        const chosen = line.findIndex((node) => node.id === this.selected);
        return (chosen >= 0 ? line[chosen + 1] ?? line[chosen] : line[0]).id;
    }

    /** Esc: one level up -- text to its block, a block to its container, up to the section. */
    up() {
        if (this.typing) {
            const id = this.place(this.typing.id).node.id;
            this.finishTyping();
            this.typing = null;
            this.selected = id;
            return done({id});
        }
        if (!this.selected) return refused("none");
        const path = this.pathOf(this.selected);
        const parent = path.at(-2) ?? null;
        this.selected = parent ? parent.id : null;
        return done({id: this.selected});
    }

    /** Enter: one level down -- into the first child, or into the text. */
    down() {
        if (!this.selected) {
            const first = this.firstChoosable(this.doc.root);
            if (!first) return refused("empty");
            this.selected = first.id;
            return done({id: first.id});
        }
        const node = this.node(this.selected);
        if (this.typesOnCanvas(node.id) && !isComposed(this.manifestOf(node.type))) {
            const started = this.startTyping(node.id);
            return started.ok ? done({id: node.id, typing: true}) : started;
        }
        if (isComposed(this.manifestOf(node.type))) return refused("closed");
        const child = this.firstChoosable(node);
        if (!child) return refused("leaf");
        this.selected = child.id;
        return done({id: child.id});
    }

    firstChoosable(node) {
        for (const child of childrenOf(node)) {
            if (this.choosable(child.node)) return child.node;
            const deeper = this.firstChoosable(child.node);
            if (deeper) return deeper;
        }
        return null;
    }

    lastChoosable(node) {
        for (const child of childrenOf(node).reverse()) {
            if (this.choosable(child.node)) return child.node;
            const deeper = this.lastChoosable(child.node);
            if (deeper) return deeper;
        }
        return null;
    }

    /**
     * ↑ ↓ on the canvas: the block before or after a block among its
     * siblings. A container a person cannot choose (a region of the site
     * template) is no wall: past its last block ↓ goes on to the next
     * region's first. Inside a block the arrows stay among its children (Esc
     * goes up). With nothing chosen, ↓ takes the first block a person can
     * work on and ↑ the last. Returns the id, or null when there is none.
     */
    neighbour(id, delta) {
        if (!id || !this.place(id)) return this.openEnd(delta);
        let at = locate(this.doc.root, this.place(id).node.id);
        while (at?.parent) {
            const list = at.parent.slots[at.slot];
            for (let index = at.index + delta; index >= 0 && index < list.length; index += delta) {
                const node = list[index];
                if (this.choosable(node)) return node.id;
                const inside = delta > 0 ? this.firstChoosable(node) : this.lastChoosable(node);
                if (inside) return inside.id;
            }
            if (this.choosable(at.parent)) return null;
            at = locate(this.doc.root, at.parent.id);
        }
        return null;
    }

    /** The first (or last) block a person can choose and change; a locked one when every block is locked. */
    openEnd(delta = 1) {
        // The outermost choosable blocks, in page order: ↑ starts at the last section, not inside it.
        const all = [];
        const visit = (node) => {
            if (this.choosable(node)) {
                all.push(node);
                return;
            }
            for (const list of Object.values(node?.slots ?? {})) for (const child of list) visit(child);
        };
        visit(this.doc.root);
        if (delta < 0) all.reverse();
        return (all.find((node) => !this.lockOf(node.id)) ?? all[0])?.id ?? null;
    }

    isColumnArea(id) {
        const at = locate(this.doc.root, id);
        return Boolean(at?.parent?.type === "layout.columns");
    }

    // ------------------------------------------------------------ the check

    /** The Document's problems by code: {code: count}. */
    problems() {
        if (!this.known || this.known.doc !== this.doc) {
            const counts = {};
            for (const entry of this.validate().diagnostics ?? []) counts[problemKey(entry)] = (counts[problemKey(entry)] ?? 0) + 1;
            this.known = {doc: this.doc, counts};
        }
        return this.known.counts;
    }

    /** Whether the Document passes Composition.validate now (the count the check keeps). */
    get valid() {
        return Object.keys(this.problems()).length === 0;
    }

    /**
     * The block a diagnostic's path names ($.root.slots.<slot>[i]... and,
     * for a value problem, .data.<key> or .props.<key> after it), with the
     * value's key: {node, key}.
     */
    atPath(path) {
        let node = this.doc.root;
        let key = null;
        const rest = String(path ?? "").replace(/^\$\.root/u, "");
        for (const match of rest.matchAll(/\.slots\.([\w-]+)\[(\d+)\]|\.(?:data|props)\.([\w-]+)/gu)) {
            if (match[3]) {
                key ??= match[3];
                break;
            }
            const next = node?.slots?.[match[1]]?.[Number(match[2])];
            if (!next) break;
            node = next;
        }
        return {node, key};
    }

    /**
     * The block a storage's diagnostic points at (owner 2026-12-10: a refused
     * save shows the block, not the product's text), or null. The port gives
     * path as a string; three spellings are read: the Framework check's
     * ($.root.slots.<slot>[i]...), a JSON Pointer into the Document, alone or
     * under /values/<language> (/root/slots/<slot>/<i>/...), and node:<id>.
     */
    blockAtPortPath(path) {
        const text = String(path ?? "");
        const named = /^node:(.+)$/u.exec(text);
        if (named) return this.node(named[1]) ? named[1] : null;
        let node = null;
        if (text.startsWith("$.root")) node = this.atPath(text).node;
        else {
            const steps = text.split("/").slice(1).map((step) => step.replace(/~1/gu, "/").replace(/~0/gu, "~"));
            const start = steps[0] === "values" ? 2 : 0;
            if (steps[start] !== "root") return null;
            node = this.doc.root;
            for (let i = start + 1; i + 2 <= steps.length && steps[i] === "slots"; i += 3) {
                const next = node?.slots?.[steps[i + 1]]?.[Number(steps[i + 2])];
                if (!next) break;
                node = next;
            }
        }
        return node && node !== this.doc.root ? node.id : null;
    }

    /** What the check finds now: Composition.validate's diagnostics (empty when valid). */
    diagnostics() {
        return this.valid ? [] : this.validate().diagnostics ?? [];
    }

    /**
     * Runs a change and keeps it only when the Document is no worse for it:
     * no problem code more often than before (values: false lets a new
     * block's own unfilled values through, see VALUE_EDITS) (a Document that came in with a
     * problem can still be edited around it). A worse change is taken back
     * whole (the Document, the choice, the history) and refused as
     * 'invalid' with the new problems; the listeners hear only kept changes.
     */
    checked(run, {values = true} = {}) {
        const before = {
            doc: JSON.stringify(this.doc), selected: this.selected, typing: this.typing ? {...this.typing} : null,
            undo: [...this.undoStack], redo: [...this.redoStack], typingKey: this.typingKey, typingUntil: this.typingUntil,
        };
        const known = this.problems();
        this.checking = true;
        this.held = [];
        let result;
        try {
            result = run();
        } finally {
            this.checking = false;
        }
        const held = this.held;
        this.held = null;
        if (JSON.stringify(this.doc) !== before.doc) {
            const found = this.validate().diagnostics ?? [];
            const counts = {};
            for (const entry of found) counts[problemKey(entry)] = (counts[problemKey(entry)] ?? 0) + 1;
            // A value problem counts against a value edit only; structure against every change.
            const worse = found.filter((entry) => (values || !isValueProblem(entry)) && (counts[problemKey(entry)] ?? 0) > (known[problemKey(entry)] ?? 0));
            if (worse.length) {
                this.doc = JSON.parse(before.doc);
                this.next = idMaker(this.doc.root, "e");
                this.selected = before.selected && this.place(before.selected) ? before.selected : null;
                this.typing = before.typing;
                this.undoStack = before.undo;
                this.redoStack = before.redo;
                this.typingKey = before.typingKey;
                this.typingUntil = before.typingUntil;
                this.known = {doc: this.doc, counts: known};
                return {ok: false, reason: "invalid", diagnostics: worse};
            }
            this.known = {doc: this.doc, counts};
        }
        for (const [reason, extra] of held) this.changed(reason, extra);
        return result;
    }

    /**
     * What a change would answer, without making it: run and taken back
     * whatever the answer, heard by nobody ({ok} or {ok: false, reason}). The drop line asks this before it
     * offers a place, so a place the check refuses is never shown.
     */
    wouldKeep(name, ...args) {
        if (this.readOnly || !MUTATORS.includes(name) || UNCHECKED.has(name)) return refused("read-only");
        const before = {
            doc: JSON.stringify(this.doc), selected: this.selected, typing: this.typing ? {...this.typing} : null,
            undo: [...this.undoStack], redo: [...this.redoStack], typingKey: this.typingKey, typingUntil: this.typingUntil,
            next: this.next, known: this.known,
        };
        const listeners = this.listeners;
        this.listeners = new Set();
        let result;
        try {
            result = this[name](...args);
        } finally {
            this.listeners = listeners;
            this.doc = JSON.parse(before.doc);
            this.next = before.next;
            this.selected = before.selected;
            this.typing = before.typing;
            this.undoStack = before.undo;
            this.redoStack = before.redo;
            this.typingKey = before.typingKey;
            this.typingUntil = before.typingUntil;
            this.known = before.known?.doc ? {...before.known, doc: this.doc} : null;
        }
        return result && typeof result === "object" ? result : refused("read-only");
    }

    // ------------------------------------------------------------ history

    snapshot() {
        return {doc: JSON.stringify(this.doc), selected: this.selected, typing: this.typing ? {...this.typing} : null};
    }

    /** Before a change of structure or a parameter: one step back. */
    remember() {
        this.undoStack.push(this.snapshot());
        if (this.undoStack.length > UNDO_DEPTH) this.undoStack.shift();
        this.redoStack = [];
        this.typingUntil = 0;
        this.typingKey = "";
    }

    /** Before typing: one step for a run of typing in one field, not one per letter. */
    rememberTyping(key) {
        const now = this.now();
        if (now > this.typingUntil || key !== this.typingKey) {
            this.undoStack.push(this.snapshot());
            if (this.undoStack.length > UNDO_DEPTH) this.undoStack.shift();
            this.redoStack = [];
        }
        this.typingKey = key;
        this.typingUntil = now + TYPING_PAUSE;
    }

    restore(from, to) {
        const step = from.pop();
        if (!step) return refused("empty");
        to.push(this.snapshot());
        this.typingUntil = 0;
        this.typingKey = "";
        this.doc = JSON.parse(step.doc);
        this.next = idMaker(this.doc.root, "e");
        this.selected = step.selected && this.place(step.selected) ? step.selected : null;
        this.typing = step.typing && this.place(step.typing.id) ? step.typing : null;
        this.changed("history");
        return done();
    }

    undo() {
        return this.restore(this.undoStack, this.redoStack);
    }

    redo() {
        return this.restore(this.redoStack, this.undoStack);
    }

    get canUndo() {
        return this.undoStack.length > 0;
    }

    get canRedo() {
        return this.redoStack.length > 0;
    }

    // ------------------------------------------------------------ fields edited in place (block standard)

    /** The in-place fields of a node's type, by key (its editor manifest's text, list and table fields). */
    inPlaceFields(id) {
        const node = locate(this.doc.root, id)?.node;
        return node ? inPlaceFields(this.editorManifest(node.type)) : new Map();
    }

    /** The field a drawn mark's path names in a node: {field, kind, key, ...} (see fields.mjs fieldAtPath), or null. */
    fieldAt(id, path) {
        return fieldAtPath(this.inPlaceFields(id), path);
    }

    /** The value at a path of a node's data. */
    valueAt(id, path) {
        return readPath(locate(this.doc.root, id)?.node?.data, path);
    }

    /**
     * Typing in a field edited in place: a text of the block, of a list item
     * or a table cell, by its marked path ("caption", "items.2.title",
     * "rows.1.0"). One undo step per run of typing, as setText.
     */
    setField(id, path, value) {
        if (this.lockOf(id)) return refused(this.lockOf(id));
        const at = this.fieldAt(id, path);
        const node = locate(this.doc.root, id)?.node;
        if (!at || !node) return refused("unknown");
        let next;
        if (at.kind === "cell") next = at.inline === "plain" ? String(value ?? "").replace(/\r?\n/gu, " ") : normalizeInline(Array.isArray(value) ? value : []);
        else if (at.kind === "text-run") next = at.field.constraints?.inline === "plain" ? textValue(at.field, value) : normalizeInline(Array.isArray(value) ? value : []);
        else return refused("unknown");
        if (same(next, readPath(node.data, path))) return done({same: true});
        this.rememberTyping(`${id}/${path}`);
        node.data = writePath(node.data, path, next);
        this.changed("typing");
        return done();
    }

    /** One edit of a table field (rows and columns), by the op of fields.mjs editTable. */
    editTableField(id, key, edit) {
        if (this.lockOf(id)) return refused(this.lockOf(id));
        const at = this.fieldAt(id, key);
        const node = locate(this.doc.root, id)?.node;
        if (!at || at.kind !== "table" || !node) return refused("unknown");
        const before = readPath(node.data, key);
        const result = editTable(at.field, before, edit);
        if (result.refused) return refused(`table-${result.refused}`);
        this.remember();
        node.data = writePath(node.data, key, result.rows);
        // A value per column follows its column (widths count the columns: table_widths_count).
        if (String(edit?.op).startsWith("column-") && isPlainObject(node.props)) {
            const count = Math.max(1, columnsOf(before));
            for (const field of this.columnFields(node.type)) {
                const plane = field.plane === "data" ? node.data : node.props;
                if (isPlainObject(plane) && Object.hasOwn(plane, field.target)) plane[field.target] = shiftColumns(plane[field.target], count, edit);
            }
        }
        this.changed("table");
        return done();
    }

    /** The fields of a type that hold a value per column of its table (each: "column": a table's align and widths). */
    columnFields(type) {
        const editor = this.editorManifest(type);
        return (Array.isArray(editor?.fields) ? editor.fields : []).filter((field) => isPlainObject(field) && field.each === "column" && field.visibility !== "hidden" && (field.plane === "props" || field.plane === "data"));
    }

    /**
     * A table's values per column, one entry per field: {key, field, values,
     * shown, set}. values holds what is stored (null where nothing is), shown
     * what each column stands for (the blank where nothing is stored).
     */
    columnValues(id) {
        const node = this.node(id);
        if (!node) return [];
        const table = [...inPlaceFields(this.editorManifest(node.type)).values()].find((field) => kindOf(field) === "table");
        if (!table) return [];
        const count = Math.max(1, columnsOf(readPath(node.data, table.key)));
        return this.columnFields(node.type).map((field) => {
            const plane = node[field.plane];
            const stored = isPlainObject(plane) ? plane[field.target] : undefined;
            const values = readColumns(stored, count);
            const blank = columnBlank(field, count);
            return {key: field.key, field, values, shown: values.map((value) => (value === null ? blank : value)), set: stored !== undefined, count};
        });
    }

    /**
     * The values per column the settings panel offers: a weight, as an
     * alignment (a choice) is set in the table bar. A content.table's widths
     * are left out (1.17.2): the screen does not draw them and no host is
     * known to apply them. What is stored stays, and follows its columns.
     */
    panelColumns(id) {
        const table = this.node(id)?.type === "content.table";
        return this.columnValues(id).filter((entry) => !Array.isArray(entry.field.choices) && !(table && entry.field.target === "widths"));
    }

    /**
     * One column's value: the others keep theirs, an unset one taking what it
     * stood for, so the array always counts the columns. One undo step.
     */
    setColumnValue(id, key, column, value) {
        const node = this.node(id);
        if (!node) return refused("unknown");
        const lock = this.lockOf(node.id);
        if (lock) return refused(lock);
        const entry = this.columnValues(node.id).find((item) => item.key === key);
        if (!entry || !Number.isInteger(column) || column < 0 || column >= entry.count) return refused("unknown");
        const wanted = columnValue(entry.field, value);
        if (wanted === null) return refused("invalid");
        const next = [...entry.shown];
        next[column] = wanted;
        if (entry.set && same(next, entry.values)) return done({same: true});
        this.remember();
        node[entry.field.plane] = {...(isPlainObject(node[entry.field.plane]) ? node[entry.field.plane] : {}), [entry.field.target]: next};
        this.changed("parameter", {id: node.id, key});
        return done();
    }

    /** All columns back to what the type gives (the value taken out). One undo step. */
    resetColumnValues(id, key) {
        const node = this.node(id);
        if (!node) return refused("unknown");
        const lock = this.lockOf(node.id);
        if (lock) return refused(lock);
        const entry = this.columnValues(node.id).find((item) => item.key === key);
        if (!entry || !entry.set) return refused("unknown");
        this.remember();
        const plane = {...node[entry.field.plane]};
        delete plane[entry.field.target];
        if (Object.keys(plane).length) node[entry.field.plane] = plane;
        else delete node[entry.field.plane];
        this.changed("parameter", {id: node.id, key});
        return done();
    }

    /** One edit of a list field (add, remove, move an item), by the op of fields.mjs editList. */
    editListField(id, key, edit) {
        if (this.lockOf(id)) return refused(this.lockOf(id));
        const at = this.fieldAt(id, key);
        const node = locate(this.doc.root, id)?.node;
        if (!at || at.kind !== "list" || !node) return refused("unknown");
        const result = editList(at.field, readPath(node.data, key), edit, () => this.next());
        if (result.refused) return refused(`list-${result.refused}`);
        this.remember();
        node.data = writePath(node.data, key, result.items);
        this.changed("list");
        return done({index: result.index});
    }

    // ------------------------------------------------------------ text

    /** The inline value of a text field; a site block's part reads the instance's text first. */
    textOf(id, key) {
        const at = String(id).indexOf(":");
        if (at !== -1 && !locate(this.doc.root, id)) {
            const instance = this.place(id)?.node;
            const own = instance?.data?.texts?.[`${String(id).slice(at + 1)}/${key}`];
            if (Array.isArray(own)) return own;
        }
        const node = this.textNode(id);
        const value = node?.data?.[key];
        return Array.isArray(value) ? value : [];
    }

    /** Typing: the field's new inline content. One undo step per run of typing. */
    setText(id, key, content) {
        if (this.lockOf(id)) return refused(this.lockOf(id));
        const value = normalizeInline(content);
        if (same(value, this.textOf(id, key))) return done({same: true});
        this.rememberTyping(`${id}/${key}`);
        this.writeText(id, key, value);
        this.changed("typing");
        return done();
    }

    writeText(id, key, value) {
        const own = locate(this.doc.root, id)?.node;
        if (own) {
            own.data ??= {};
            own.data[key] = value;
            return;
        }
        const at = String(id).indexOf(":");
        const instance = this.place(id).node;
        instance.data ??= {};
        instance.data.texts ??= {};
        instance.data.texts[`${String(id).slice(at + 1)}/${key}`] = value;
    }

    /**
     * Enter in a text block: the words after the caret go to a new block
     * after it (a new item in a list). Enter on an empty last item leaves the
     * list. Returns {ok, id} of the block the caret goes to.
     */
    splitText(id, offset) {
        const at = locate(this.doc.root, id);
        if (!at?.parent || this.lockOf(id)) return refused(this.lockOf(id) ?? "unknown");
        const node = at.node;
        const content = this.textOf(id, "content");
        if (node.type === "content.list-item" && !inlineLength(content) && at.index === at.parent.slots[at.slot].length - 1) {
            const list = locate(this.doc.root, at.parent.id);
            if (!list?.parent) return refused("unknown");
            this.remember();
            removeAt(at.parent, at.slot, at.index);
            const paragraph = {id: this.next(), type: "content.paragraph", data: {content: []}};
            if (!at.parent.slots[at.slot].length) removeAt(list.parent, list.slot, list.index);
            const stay = locate(this.doc.root, at.parent.id);
            if (stay) insertAt(stay.parent, stay.slot, stay.index + 1, paragraph);
            else insertAt(list.parent, list.slot, list.index, paragraph);
            this.typing = {id: paragraph.id, key: "content"};
            this.selected = paragraph.id;
            this.changed("split");
            return done({id: paragraph.id, offset: 0});
        }
        // Enter on an empty last paragraph of a quote, a note, a details' body
        // or a tab leaves it, as an empty last item leaves a list (owner remark 7,
        // 2026-12-12: all typed after a quote stayed in it). The paragraph
        // goes after the box; the box keeps what was typed before it.
        if (node.type === "content.paragraph" && !inlineLength(content) && at.index > 0
            && at.index === at.parent.slots[at.slot].length - 1 && TEXT_BOXES.includes(at.parent.type)) {
            // A tab's paragraph leaves the whole tabs: a tab holds only tabs beside it.
            let box = locate(this.doc.root, at.parent.id);
            if (box?.node.type === "content.tab") box = box.parent ? locate(this.doc.root, box.parent.id) : null;
            if (box?.parent && !this.lockOf(box.node.id) && this.accepts(box.parent.id, box.slot, node.type)) {
                this.remember();
                removeAt(at.parent, at.slot, at.index);
                insertAt(box.parent, box.slot, box.index + 1, node);
                this.typing = {id: node.id, key: "content"};
                this.selected = node.id;
                this.changed("split");
                return done({id: node.id, offset: 0});
            }
        }
        if (!["content.paragraph", "content.heading", "content.list-item"].includes(node.type)) return refused("not-text");
        this.remember();
        const cut = Math.min(offset, inlineLength(content));
        let before = sliceInline(content, 0, cut);
        let after = sliceInline(content, cut, inlineLength(content));
        // The white space at the cut is drawn by neither block: it goes.
        before = sliceInline(before, 0, inlineLength(before) - edgeSpace(before, true));
        after = sliceInline(after, edgeSpace(after), inlineLength(after));
        node.data = {...(node.data ?? {}), content: normalizeInline(before)};
        const type = node.type === "content.list-item" ? "content.list-item" : "content.paragraph";
        const fresh = {id: this.next(), type, data: {content: normalizeInline(after)}};
        insertAt(at.parent, at.slot, at.index + 1, fresh);
        this.typing = {id: fresh.id, key: "content"};
        this.selected = fresh.id;
        this.changed("split");
        return done({id: fresh.id, offset: 0});
    }

    /** Backspace at a text block's start: it joins the text block before it. */
    joinBack(id) {
        const at = locate(this.doc.root, id);
        if (!at?.parent || at.index === 0 || this.lockOf(id)) return refused(this.lockOf(id) ?? "first");
        const previous = at.parent.slots[at.slot][at.index - 1];
        const joinable = ["content.paragraph", "content.heading", "content.list-item"];
        if (!joinable.includes(previous.type) || !joinable.includes(at.node.type)) return refused("not-text");
        this.remember();
        const before = this.textOf(previous.id, "content");
        const offset = inlineLength(before);
        previous.data = {...(previous.data ?? {}), content: normalizeInline([...before, ...this.textOf(id, "content")])};
        removeAt(at.parent, at.slot, at.index);
        this.typing = {id: previous.id, key: "content"};
        this.selected = previous.id;
        this.changed("join");
        return done({id: previous.id, offset});
    }

    /**
     * Markdown at the start of a paragraph turns it into a block: `- ` or
     * `* ` a list, `1. ` a numbered list, `#`..`###` a heading, `> ` a quote.
     * One undo returns the paragraph. Returns {ok, id} or {ok: false}.
     */
    markdownShortcut(id) {
        const node = locate(this.doc.root, id)?.node;
        if (node?.type !== "content.paragraph") return refused("not-paragraph");
        const content = this.textOf(id, "content");
        const typed = content.filter((entry) => entry.type === "text").map((entry) => entry.value).join("").replace(/\u00a0/gu, " ");
        const rules = [
            [/^(#{1,3}) /u, (match) => ({type: "content.heading", data: {level: match[1].length}})],
            [/^[-*] /u, () => ({type: "content.list"})],
            [/^1[.)] /u, () => ({type: "content.list", props: {ordered: true}})],
            [/^> /u, () => ({type: "content.quote"})],
        ];
        for (const [pattern, make] of rules) {
            const match = pattern.exec(typed);
            if (!match) continue;
            const rest = sliceInline(content, match[0].length, inlineLength(content));
            const made = make(match);
            const at = locate(this.doc.root, id);
            if (!this.prints(made.type, {parent: at.parent.id, slot: at.slot})) return refused("not-printed");
            if (!this.accepts(at.parent.id, at.slot, made.type)) return refused("place");
            this.remember();
            let fresh;
            let caret;
            if (made.type === "content.heading") {
                fresh = {id, type: made.type, data: {level: made.data.level, content: normalizeInline(rest)}};
                caret = fresh.id;
            } else if (made.type === "content.list") {
                const item = {id: this.next(), type: "content.list-item", data: {content: normalizeInline(rest)}};
                fresh = {id, type: made.type, ...(made.props ? {props: made.props} : {}), slots: {items: [item]}};
                caret = item.id;
            } else {
                const line = {id: this.next(), type: "content.paragraph", data: {content: normalizeInline(rest)}};
                fresh = {id, type: made.type, slots: {default: [line]}};
                caret = line.id;
            }
            at.parent.slots[at.slot][at.index] = fresh;
            this.typing = {id: caret, key: "content"};
            this.selected = caret;
            this.changed("convert");
            return done({id: caret, offset: 0});
        }
        return refused("none");
    }

    /**
     * A page with nothing at all starts as the empty page does (S3 start
     * line): a section, its area and a paragraph to type in.
     */
    startPage() {
        const root = this.doc.root;
        if (root?.type !== "layout.page" || root.slots?.default?.length) return refused("place");
        if (this.placeLock(root.id)) return refused(this.placeLock(root.id));
        // Just a paragraph, where the line was (owner 2026-12-11, 1.11.0 round 3):
        // no section the author did not add, so nothing jumps and no frame appears.
        const line = {id: this.next(), type: "content.paragraph", data: {content: []}};
        if (!this.accepts(root.id, "default", line.type)) return refused("place");
        this.remember();
        root.slots = {...(root.slots ?? {}), default: [line]};
        this.selected = line.id;
        this.typing = this.typingTarget(line);
        this.changed("insert", {id: line.id});
        return done({id: line.id, typing: Boolean(this.typing)});
    }

    /**
     * What a block may become (block standard F5): the converts_to entries of
     * its editor manifest whose target is registered, printed and taken where
     * the block stands: [{type, entry, lost}], lost when content may go.
     */
    conversions(id) {
        const node = this.node(id);
        const entries = node ? this.editorManifest(node.type)?.converts_to : null;
        if (!Array.isArray(entries) || !entries.length || this.isForeign(id)) return [];
        const at = locate(this.doc.root, id);
        if (!at?.parent || this.placeLock(at.parent.id) || this.lockOf(id)) return [];
        const seen = new Set();
        return entries.filter((entry) => isPlainObject(entry) && typeof entry.type === "string" && entry.type !== node.type && !seen.has(entry.type)
            && seen.add(entry.type) && this.manifestOf(entry.type) && this.prints(entry.type, {parent: at.parent.id, slot: at.slot}) && this.accepts(at.parent.id, at.slot, entry.type))
            .map((entry) => ({type: entry.type, entry, lost: entry.content_lost === true}));
    }

    /**
     * A block becomes another by its converts_to entry (F5 rules): the same
     * id in the same place, mapped values copied (text onto text, text into
     * a place's first block, a place's first block's text into text, a
     * place's blocks into a place), every other target field as a new block
     * starts. One undo returns it. The editor asks first when content_lost.
     */
    convert(id, type) {
        const kind = this.conversions(id).find((entry) => entry.type === type);
        if (!kind) return refused("convert");
        const at = locate(this.doc.root, id);
        const source = at.node;
        const from = this.manifestOf(source.type);
        const to = this.manifestOf(type);
        const toFields = inPlaceFields(this.editorManifest(type));
        const made = this.blank(type);
        made.id = id;
        let caret = id;
        const planeOf = (manifest, key) => (manifest?.data_schema?.properties?.[key] ? "data" : manifest?.props_schema?.properties?.[key] ? "props" : null);
        const slotOf = (address) => (/^slot:/u.test(address) ? address.slice(5) : null);
        const read = (address) => {
            const slot = slotOf(address);
            if (slot) return {blocks: clone(source.slots?.[slot] ?? [])};
            const plane = planeOf(from, address);
            return plane ? {value: clone(source[plane]?.[address])} : null;
        };
        const firstText = (block) => {
            const key = block ? textFields(this.manifestOf(block.type))[0] : null;
            return key ? block.data?.[key] : undefined;
        };
        const asText = (value, plain, newline) => {
            if (plain) return typeof value === "string" ? value : inlinePlain(value, newline ? "\n" : " ");
            return typeof value === "string" ? plainInline(value) : normalizeInline(Array.isArray(value) ? value : []);
        };
        for (const [sourceAddress, targetAddress] of Object.entries(kind.entry.map ?? {})) {
            const got = read(sourceAddress);
            if (!got) continue;
            const slot = slotOf(targetAddress);
            if (slot) {
                const place = to?.slots?.[slot] ?? {};
                if (got.blocks) {
                    const types = Array.isArray(place.types) && place.types.length ? place.types : null;
                    const blocks = got.blocks.filter((block) => !types || types.includes(block.type));
                    made.slots = {...(made.slots ?? {}), [slot]: Number.isInteger(place.max) ? blocks.slice(0, place.max) : blocks};
                } else {
                    const blockType = Array.isArray(place.types) && place.types.length === 1 ? place.types[0] : "content.paragraph";
                    const block = this.blank(blockType);
                    const key = textFields(this.manifestOf(blockType))[0];
                    if (key) {
                        const field = inPlaceFields(this.editorManifest(blockType)).get(key);
                        const plain = field ? field.constraints?.inline === "plain" : typeof block.data?.[key] === "string";
                        block.data = {...(block.data ?? {}), [key]: asText(got.value, plain, field?.constraints?.enter === "newline")};
                    }
                    made.slots = {...(made.slots ?? {}), [slot]: [block]};
                }
                caret = made.slots[slot][0]?.id ?? id;
                continue;
            }
            const plane = planeOf(to, targetAddress);
            if (!plane) continue;
            const field = toFields.get(targetAddress);
            const isText = got.blocks || Array.isArray(got.value) || (typeof got.value === "string" && field);
            let value = got.blocks ? firstText(got.blocks[0]) ?? [] : got.value;
            if (value === undefined) continue;
            if (isText) value = asText(value, field ? field.constraints?.inline === "plain" : typeof made[plane]?.[targetAddress] === "string", field?.constraints?.enter === "newline");
            made[plane] = {...(made[plane] ?? {}), [targetAddress]: value};
        }
        const extensions = {...(source.extensions ?? {})};
        delete extensions[VARIANT_EXTENSION];
        if (Object.keys(extensions).length) made.extensions = extensions;
        this.remember();
        at.parent.slots[at.slot][at.index] = made;
        this.selected = id;
        this.typing = null;
        this.changed("convert", {id});
        return done({id, caret, lost: kind.lost});
    }

    // ------------------------------------------------------------ places and insert

    /** Whether a slot of a node accepts a type, by its declaration (Part A slotAccepts). */
    accepts(parentId, slot, type) {
        const parent = this.node(parentId);
        if (!parent) return false;
        const manifest = this.manifestOf(parent.type);
        if (!Composition.slotAccepts(this.registry, manifest, slot, type)) return false;
        const max = manifest.slots?.[slot]?.max;
        return !(Number.isInteger(max) && (parent.slots?.[slot]?.length ?? 0) >= max);
    }

    /** The place right after a block: {parent, slot, index}. */
    placeAfter(id) {
        const at = locate(this.doc.root, id);
        return at?.parent ? {parent: at.parent.id, slot: at.slot, index: at.index + 1} : null;
    }

    /** The place at the end of a node's first slot (or the named one). */
    placeInside(id, slot) {
        const node = this.node(id);
        const manifest = node && this.manifestOf(node.type);
        const name = slot ?? Object.keys(manifest?.slots ?? {})[0];
        if (!name) return null;
        return {parent: node.id, slot: name, index: node.slots?.[name]?.length ?? 0};
    }

    /**
     * The default place a new block goes when nothing more is said: after the
     * chosen block if its slot takes it, else inside it, else at the end of
     * the first text area (or the page) that takes it.
     */
    placeFor(type) {
        const candidates = [];
        const chosen = this.selected ? locate(this.doc.root, this.selected) : null;
        if (chosen?.parent) candidates.push(this.placeAfter(chosen.node.id));
        if (chosen) candidates.push(this.placeInside(chosen.node.id));
        walk(this.doc.root, (node) => {
            for (const slot of Object.keys(this.manifestOf(node.type)?.slots ?? {})) candidates.push({parent: node.id, slot, index: node.slots?.[slot]?.length ?? 0});
        });
        return candidates.find((place) => place && this.accepts(place.parent, place.slot, type) && !this.placeLock(place.parent)) ?? null;
    }

    /**
     * A new node from a catalogue choice: {type, variant?}. A variant brings
     * its props, data and children (ids renewed) and is remembered in the
     * node's extension so its values show as the variant's; a site block is
     * an instance (type and version); a type with nothing else gets what it
     * needs to be valid and a place to type.
     */
    make(choice) {
        const manifest = this.manifestOf(choice?.type);
        if (!manifest) return null;
        if (isComposed(manifest)) return Composition.composedInstance(manifest, this.next());
        if (choice.variant) {
            const node = Composition.instantiateVariant(manifest, choice.variant, {id: this.next(), makeId: () => this.next()});
            node.extensions = {...(node.extensions ?? {}), [VARIANT_EXTENSION]: {id: choice.variant}};
            return node;
        }
        return this.blank(choice.type, choice.options);
    }

    /** A node made for a picture or a check only: it takes no id of the page. */
    sample(choice) {
        const keep = this.next;
        let count = 0;
        this.next = () => `sample-${(count += 1)}`;
        try {
            return this.make(choice);
        } finally {
            this.next = keep;
        }
    }

    blank(type, options = {}) {
        const id = this.next();
        const paragraph = (content = []) => ({id: this.next(), type: "content.paragraph", data: {content}});
        switch (type) {
        case "content.paragraph": return {id, type, data: {content: options.content ?? []}};
        case "content.heading": return {id, type, data: {level: options.level ?? 2, content: []}};
        case "content.list": return {id, type, ...(options.ordered ? {props: {ordered: true}} : {}), slots: {items: [{id: this.next(), type: "content.list-item", data: {content: []}}]}};
        case "content.quote":
        case "content.alert":
        case "content.card": return {id, type, slots: {default: [paragraph()]}};
        case "content.details": return {id, type, props: {open: true}, data: {summary: []}, slots: {default: [paragraph()]}};
        case "content.figure": return {id, type, data: {src: "", alt: ""}};
        case "content.media": return {id, type, data: {src: "", alt: ""}, slots: {default: [paragraph()]}};
        case "content.file": return {id, type, data: {href: ""}};
        case "content.steps": return {id, type, slots: {steps: [{id: this.next(), type: "content.step", data: {title: []}, slots: {default: []}}]}};
        case "content.tabs": return {id, type, slots: {tabs: [{id: this.next(), type: "content.tab", data: {label: "1"}, slots: {default: [paragraph()]}}]}};
        case "content.grid": return {id, type, slots: {default: [paragraph(), paragraph()]}};
        case "layout.area": return {id, type, slots: {default: [paragraph()]}};
        case "layout.section": return {id, type, slots: {default: [{id: this.next(), type: "layout.area", slots: {default: [paragraph()]}}]}};
        case "layout.columns": return {id, type, props: {columns: {xs: 1, md: 2}}, slots: {columns: [this.blank("layout.area"), this.blank("layout.area")]}};
        default: {
            const manifest = this.manifestOf(type);
            const node = {id, type};
            // A required text value the type gives no default for starts empty
            // (1.8.1: a Formula came without its source and failed the check);
            // the panel has a field for it (requiredTextFields).
            for (const key of requiredTextKeys(manifest)) node.data = {...(node.data ?? {}), [key]: ""};
            // Fields edited in place start as their kind says (the block standard, E6):
            // a text empty, a table two by two within its limits; the editor names no type.
            for (const field of inPlaceFields(this.editorManifest(type)).values()) {
                if (!field.required && !(requiredTextKeys(manifest).includes(field.target))) {
                    if (kindOf(field) !== "table") continue;
                }
                node.data = {...(node.data ?? {}), [field.target]: blankValue(field)};
            }
            for (const [slot, rule] of Object.entries(manifest?.slots ?? {})) {
                if (!Number.isInteger(rule?.min) || rule.min < 1) continue;
                const fits = ["content.paragraph", "layout.area"].find((candidate) => Composition.slotAccepts(this.registry, manifest, slot, candidate));
                if (fits) node.slots = {...(node.slots ?? {}), [slot]: Array.from({length: rule.min}, () => this.blank(fits))};
            }
            return node;
        }
        }
    }

    /** Inserts a node at a place, refusing what the place does not take or the rights do not allow. */
    insertNode(node, place) {
        if (!node || !place) return refused("unknown");
        const lock = this.placeLock(place.parent);
        if (lock) return refused(lock);
        if (!this.accepts(place.parent, place.slot, node.type)) return refused("place");
        this.remember();
        this.next.reserve?.(node);
        insertAt(this.node(place.parent), place.slot, place.index, node);
        // A column added from its bar counts: the columns' number follows (in-place actions, 1.13.0).
        if (this.node(place.parent)?.type === "layout.columns") this.syncColumns(this.node(place.parent));
        this.selected = node.id;
        this.typing = null;
        const typing = this.typingTarget(node);
        if (typing) this.typing = typing;
        this.changed("insert", {id: node.id});
        return done({id: node.id, typing: Boolean(typing)});
    }

    /** Where the caret goes in a new block: its own text, else the first text inside. */
    typingTarget(node) {
        let found = null;
        walk(node, (current) => {
            if (found) return false;
            const fields = textFields(this.manifestOf(current.type));
            if (fields.length && fields[0] === "content" && !isComposed(this.manifestOf(current.type))) found = {id: current.id, key: "content"};
            return !found;
        });
        return found;
    }

    insert(choice, place = null) {
        if (!this.prints(choice?.type, place)) return refused("not-printed");
        const where = place ?? this.placeFor(choice?.type);
        if (!where) return refused("place");
        const node = this.make(choice);
        if (!node) return refused("unknown");
        return this.insertNode(node, where);
    }

    /**
     * / in text: the chosen block takes the place of the paragraph the slash
     * was typed in when that holds nothing else; otherwise it goes after it.
     */
    insertFromSlash(choice, paragraphId) {
        const at = locate(this.doc.root, paragraphId);
        if (!at?.parent) return refused("unknown");
        const words = this.textOf(paragraphId, "content").filter((entry) => entry.type === "text").map((entry) => entry.value).join("");
        if (!this.prints(choice?.type, {parent: at.parent.id, slot: at.slot})) return refused("not-printed");
        const only = /^\/\S*$/u.test(words.trim()) || !words.trim();
        if (!only) return this.insert(choice, {parent: at.parent.id, slot: at.slot, index: at.index + 1});
        const node = this.make(choice);
        if (!node) return refused("unknown");
        if (this.placeLock(at.parent.id)) return refused(this.placeLock(at.parent.id));
        if (!this.accepts(at.parent.id, at.slot, node.type) && node.type !== "content.paragraph") return refused("place");
        this.remember();
        at.parent.slots[at.slot][at.index] = node;
        this.selected = node.id;
        this.typing = this.typingTarget(node);
        this.changed("insert", {id: node.id});
        return done({id: node.id, typing: Boolean(this.typing)});
    }

    /**
     * A block's variants as the catalogue's second step (S3, owner
     * 2026-12-11): {list, current, open}. The catalogue inserts a type as its
     * first variant; the variant is chosen afterwards, while the block is
     * still as its variant made it (open); once the author changed it the
     * variant is only named, so nothing typed is ever thrown away.
     */
    variants(id) {
        const node = this.node(id);
        const list = node ? this.manifestOf(node.type)?.variants ?? [] : [];
        if (list.length < 2 || isComposed(this.manifestOf(node.type))) return {list: [], current: null, open: false};
        const current = this.variantOf(node);
        // An empty line is no change of the author's: the typed-in line an
        // inserted empty box gets (1.12.0, owner remark 7) keeps the variant open.
        const blank = (entry) => entry?.type === "content.paragraph" && !entry.props && !String(entry.data?.text ?? "").trim() && !(entry.data?.content ?? []).length;
        const slotsOf = (slots) => {
            const kept = Object.entries(slots).map(([name, list]) => [name, list.filter((item) => !blank(item))]).filter(([, list]) => list.length);
            return kept.length ? Object.fromEntries(kept) : undefined;
        };
        const shape = (value) => JSON.stringify(value, (key, entry) => (key === "id" || key === "extensions" ? undefined : key === "slots" && isPlainObject(entry) ? slotsOf(entry) : entry));
        const open = Boolean(current) && shape(node) === shape(this.sample({type: node.type, variant: current.id}));
        return {list, current, open};
    }

    /** The block becomes another of its type's variants, while it is open (variants). */
    setVariant(id, variantId) {
        const at = locate(this.doc.root, id);
        if (!at?.parent) return refused("unknown");
        const lock = this.placeLock(at.parent.id) ?? this.lockOf(id);
        if (lock) return refused(lock);
        const {list, open} = this.variants(id);
        if (!open || !list.some((variant) => variant.id === variantId)) return refused("variant");
        if (this.variantOf(at.node)?.id === variantId) return done({id});
        const node = this.make({type: at.node.type, variant: variantId});
        node.id = id;
        this.remember();
        at.parent.slots[at.slot][at.index] = node;
        this.selected = id;
        this.typing = null;
        this.changed("variant", {id});
        return done({id});
    }

    remove(id) {
        const at = locate(this.doc.root, id);
        if (!at?.parent) return refused("unknown");
        const lock = this.placeLock(at.parent.id) ?? this.lockOf(id);
        if (lock) return refused(lock);
        const min = this.manifestOf(at.parent.type)?.slots?.[at.slot]?.min ?? 0;
        if (at.parent.slots[at.slot].length <= min) return refused("required");
        this.remember();
        removeAt(at.parent, at.slot, at.index);
        if (at.parent.type === "layout.columns") this.syncColumns(at.parent);
        const list = at.parent.slots[at.slot];
        this.selected = (list[Math.min(at.index, list.length - 1)] ?? at.parent).id;
        if (this.selected === this.doc.root.id) this.selected = null;
        this.typing = null;
        this.changed("remove", {id});
        return done({id: this.selected});
    }

    duplicate(id) {
        const at = locate(this.doc.root, id);
        if (!at?.parent) return refused("unknown");
        const lock = this.placeLock(at.parent.id);
        if (lock) return refused(lock);
        if (!this.accepts(at.parent.id, at.slot, at.node.type)) return refused("place");
        if (!this.prints(at.node.type, {parent: at.parent.id, slot: at.slot})) return refused("not-printed");
        const copy = freshCopy(at.node, this.next);
        this.remember();
        insertAt(at.parent, at.slot, at.index + 1, copy);
        if (at.parent.type === "layout.columns") this.syncColumns(at.parent);
        this.selected = copy.id;
        this.typing = null;
        this.changed("duplicate", {id: copy.id});
        return done({id: copy.id});
    }

    /** Moves a block to a place (a drop line); the place is read before the block leaves. */
    move(id, place) {
        const at = locate(this.doc.root, id);
        if (!at?.parent || !place) return refused("unknown");
        const lock = this.placeLock(at.parent.id) ?? this.placeLock(place.parent);
        if (lock) return refused(lock);
        if (locate(at.node, place.parent)) return refused("inside-itself");
        const sameSlot = place.parent === at.parent.id && place.slot === at.slot;
        if (!sameSlot && !this.accepts(place.parent, place.slot, at.node.type)) return refused("place");
        const index = sameSlot && place.index > at.index ? place.index - 1 : place.index;
        if (sameSlot && index === at.index) return refused("same");
        const min = this.manifestOf(at.parent.type)?.slots?.[at.slot]?.min ?? 0;
        if (!sameSlot && at.parent.slots[at.slot].length <= min) return refused("required");
        this.remember();
        removeAt(at.parent, at.slot, at.index);
        insertAt(this.node(place.parent), place.slot, index, at.node);
        for (const parent of [at.parent, this.node(place.parent)]) if (parent?.type === "layout.columns") this.syncColumns(parent);
        this.selected = id;
        this.changed("move", {id});
        return done({id, index});
    }

    /**
     * The slots a block may go to (drop variant 2, owner 2026-12-04): every
     * slot, in reading order, that takes the type, is not locked, is not
     * inside the block that moves, and whose result the Document's check
     * keeps (asked once per slot, at its end). The moved block's own slot is
     * always one. movingId names the block that moves; a new block is asked
     * as the catalogue choice. [{parent, slot, size}]
     */
    slotsFor(type, {movingId = null, choice = null} = {}) {
        const from = movingId ? locate(this.doc.root, movingId) : null;
        if (movingId && !from?.parent) return [];
        const out = [];
        walk(this.doc.root, (node) => {
            // The moved block and everything in it are no place for it.
            if (movingId && node.id === movingId) return false;
            for (const slot of Object.keys(this.manifestOf(node.type)?.slots ?? {})) {
                const size = node.slots?.[slot]?.length ?? 0;
                const own = from?.parent?.id === node.id && from.slot === slot;
                if (this.placeLock(node.id)) continue;
                if (!own && !this.accepts(node.id, slot, type)) continue;
                if (!own) {
                    const place = {parent: node.id, slot, index: size};
                    const result = movingId ? this.wouldKeep("move", movingId, place) : this.wouldKeep("insert", choice ?? {type}, place);
                    if (!result.ok && result.reason !== "same") continue;
                }
                out.push({parent: node.id, slot, size});
            }
            return undefined;
        });
        return out;
    }

    /**
     * Every place a block may go to, in reading order: a slot's places
     * interleaved with what stands in it ({parent, slot, index}). ⌘/Ctrl+Shift+↑↓
     * walks it, so a block steps over containers that would not take it.
     */
    placesFor(type, options = {}) {
        const allowed = new Set(this.slotsFor(type, options).map((entry) => `${entry.parent}\u0000${entry.slot}`));
        const movingId = options.movingId ?? null;
        const out = [];
        const visit = (node) => {
            for (const slot of Object.keys(this.manifestOf(node.type)?.slots ?? {})) {
                const list = node.slots?.[slot] ?? [];
                const ok = allowed.has(`${node.id}\u0000${slot}`);
                for (let index = 0; index <= list.length; index += 1) {
                    if (ok) out.push({parent: node.id, slot, index});
                    if (index < list.length && list[index].id !== movingId) visit(list[index]);
                }
            }
        };
        visit(this.doc.root);
        return out;
    }

    /** The next place in reading order a block may go to, up (delta < 0) or down, or null. */
    stepPlace(id, delta) {
        const at = locate(this.doc.root, id);
        if (!at?.parent) return null;
        const list = this.placesFor(at.node.type, {movingId: id});
        const here = list.findIndex((place) => place.parent === at.parent.id && place.slot === at.slot && place.index === at.index);
        if (here < 0) return null;
        // here + 1 is the place right after the block itself: nothing moves there.
        return list[here + (delta < 0 ? -1 : 2)] ?? null;
    }

    /** Alt+↑↓ (and Alt+Shift+↑↓ while typing): one step among the siblings. */
    moveBy(id, delta) {
        const at = locate(this.doc.root, this.place(id)?.node.id);
        if (!at?.parent) return refused("unknown");
        const to = at.index + delta;
        if (to < 0 || to >= at.parent.slots[at.slot].length) return refused("edge");
        const typing = this.typing;
        const moved = this.move(at.node.id, {parent: at.parent.id, slot: at.slot, index: delta > 0 ? to + 1 : to});
        if (moved.ok && typing) this.typing = typing;
        return moved;
    }

    // ------------------------------------------------------------ parts of a block (in-place actions)

    /**
     * The collection a block is a part of, as its place declares it (core
     * runtime 1.89.0, the block standard's items and run; owner decision
     * 2026-12-12, option A of the in-place actions study): a tab of tabs, a
     * step, a list item, a column, a question of a run of details, a card of
     * a run of cards. Null for a block that is no part, or with an older core.
     * `can` says which actions stand now: an insert or a copy below the
     * place's max, a removal above its min, a move inside the collection.
     */
    itemOf(id) {
        const at = locate(this.doc.root, id);
        if (!at?.parent || typeof Composition.slotItems !== "function") return null;
        const parent = this.manifestOf(at.parent.type);
        const own = this.manifestOf(at.node.type);
        if (!parent || !own) return null;
        const list = at.parent.slots[at.slot] ?? [];
        let declared = Composition.slotItems(parent, at.slot);
        let ids = declared ? list.map((node) => node.id) : null;
        if (!declared && typeof Composition.typeRun === "function") {
            declared = Composition.typeRun(own, parent, at.slot);
            if (declared) {
                // A run: the neighbours of the same type around the block.
                let first = at.index;
                let last = at.index;
                while (first > 0 && list[first - 1].type === at.node.type) first -= 1;
                while (last < list.length - 1 && list[last + 1].type === at.node.type) last += 1;
                ids = list.slice(first, last + 1).map((node) => node.id);
            }
        }
        if (!declared || !ids) return null;
        const actions = new Set(declared.actions ?? []);
        // Columns stop at the editor's own four, as their menu does.
        const max = Math.min(Number.isFinite(declared.max) ? declared.max : Infinity, at.parent.type === "layout.columns" ? MAX_COLUMNS : Infinity);
        const min = Number.isFinite(declared.min) ? declared.min : 0;
        const locked = Boolean(this.placeLock(at.parent.id) ?? this.lockOf(id));
        const position = ids.indexOf(id);
        const room = list.length < max;
        return {
            id, type: at.node.type, parent: at.parent.id, slot: at.slot, index: at.index,
            axis: declared.axis ?? "block", titleField: declared.title_field ?? null, kindField: declared.kind_field ?? null,
            labelKey: declared.label_key ?? null, min, max, ids, position, count: ids.length, total: list.length,
            can: {
                before: !locked && actions.has("insert") && room,
                after: !locked && actions.has("insert") && room,
                back: !locked && actions.has("move") && position > 0,
                forward: !locked && actions.has("move") && position < ids.length - 1,
                duplicate: !locked && actions.has("duplicate") && room,
                rename: actions.has("rename") && Boolean(declared.title_field),
                kind: !locked && actions.has("kind") && Boolean(declared.kind_field),
                remove: !locked && actions.has("remove") && list.length > min,
            },
        };
    }

    /**
     * One action on a part, one undo step: «before» and «after» insert a new
     * part of its type, «back» and «forward» move it inside its collection,
     * «duplicate» and «remove» as for any block, «kind» sets its kind field.
     * A refusal names its reason: «full» at the place's max, «required» at
     * its min, «edge» at the collection's end.
     */
    itemAction(id, op, value) {
        const item = this.itemOf(id);
        if (!item) return refused("unknown");
        if (op === "before" || op === "after") {
            if (!item.can[op]) return refused(item.total >= item.max ? "full" : "place");
            // A name the part must have (a tab's) comes with it, the caller's word.
            const place = {parent: item.parent, slot: item.slot, index: item.index + (op === "after" ? 1 : 0)};
            if (!isPlainObject(value)) return this.insert({type: item.type}, place);
            if (!this.prints(item.type, place)) return refused("not-printed");
            const node = this.make({type: item.type});
            if (!node) return refused("unknown");
            node.data = {...(node.data ?? {}), ...value};
            return this.insertNode(node, place);
        }
        if (op === "back" || op === "forward") {
            if (!item.can[op]) return refused("edge");
            return this.moveBy(id, op === "back" ? -1 : 1);
        }
        if (op === "duplicate") return item.can.duplicate ? this.duplicate(id) : refused("full");
        if (op === "remove") return item.can.remove ? this.remove(id) : refused("required");
        if (op === "kind") return item.can.kind ? this.setParam(id, item.kindField, value) : refused("unknown");
        return refused("unknown");
    }

    // ------------------------------------------------------------ columns

    /**
     * Splits a block into columns: it goes into the left column (or the
     * right with side 'left' for the other), the other column is empty with a
     * place to type, or holds `other` (a side drop). New columns show one
     * column on the phone (columns {xs: 1, md: 2}). One undo step.
     */
    splitColumns(id, {side = "right", other = null} = {}) {
        const at = locate(this.doc.root, id);
        if (!at?.parent) return refused("unknown");
        const lock = this.placeLock(at.parent.id) ?? (this.rights.layout ? null : "layout");
        if (lock) return refused(lock);
        if (!this.prints("layout.columns")) return refused("not-printed");
        let target = at;
        let carried = [at.node];
        let rest = null;
        // A block inside a text area: the area is split around it.
        if (!this.accepts(at.parent.id, at.slot, "layout.columns") && at.parent.type === "layout.area") {
            const area = locate(this.doc.root, at.parent.id);
            if (!area?.parent || !this.accepts(area.parent.id, area.slot, "layout.columns")) return refused("place");
            target = area;
            const list = area.node.slots.default;
            rest = {before: list.slice(0, at.index), after: list.slice(at.index + 1)};
            carried = [at.node];
        } else if (!this.accepts(at.parent.id, at.slot, "layout.columns")) return refused("place");
        this.remember();
        const wrap = (node) => (node.type === "layout.area" ? node : {id: this.next(), type: "layout.area", slots: {default: [node]}});
        const own = rest ? {id: this.next(), type: "layout.area", slots: {default: carried}} : wrap(at.node);
        const fresh = other ? wrap(other) : this.blank("layout.area");
        if (other) this.next.reserve?.(other);
        const columns = {id: this.next(), type: "layout.columns", props: {columns: {xs: 1, md: 2}}, slots: {columns: side === "left" ? [fresh, own] : [own, fresh]}};
        const list = target.parent.slots[target.slot];
        if (rest) {
            const replaced = [];
            if (rest.before.length) replaced.push({...target.node, slots: {...target.node.slots, default: rest.before}});
            replaced.push(columns);
            if (rest.after.length) replaced.push({id: this.next(), type: "layout.area", ...(target.node.props ? {props: clone(target.node.props)} : {}), slots: {default: rest.after}});
            list.splice(target.index, 1, ...replaced);
        } else list.splice(target.index, 1, columns);
        this.selected = columns.id;
        this.typing = null;
        this.changed("columns", {id: columns.id});
        return done({id: columns.id});
    }

    /** Adds a column to a columns block, up to four; the phone keeps its own value. */
    addColumn(columnsId, index = null) {
        const node = this.node(columnsId);
        if (node?.type !== "layout.columns") return refused("unknown");
        const lock = this.placeLock(columnsId);
        if (lock) return refused(lock);
        const list = slotList(node, "columns");
        if (list.length >= MAX_COLUMNS) return refused("limit");
        this.remember();
        const area = this.blank("layout.area");
        list.splice(index ?? list.length, 0, area);
        this.syncColumns(node);
        this.selected = area.id;
        this.typing = this.typingTarget(area);
        this.changed("columns", {id: area.id});
        return done({id: area.id});
    }

    /**
     * A side drop: `dragId` stands beside `targetId`. Inside a column it adds
     * a column next to that one (up to four); elsewhere the two are split
     * into two columns.
     */
    dropBeside(dragId, targetId, side = "right") {
        if (dragId === targetId) return refused("same");
        const drag = locate(this.doc.root, dragId);
        const target = locate(this.doc.root, targetId);
        if (!drag?.parent || !target?.parent) return refused("unknown");
        if (locate(drag.node, targetId)) return refused("inside-itself");
        const lock = this.placeLock(drag.parent.id) ?? this.placeLock(target.parent.id) ?? (this.rights.layout ? null : "layout");
        if (lock) return refused(lock);
        const column = target.parent.type === "layout.area" ? locate(this.doc.root, target.parent.id) : null;
        if (column?.parent?.type === "layout.columns") {
            const columns = column.parent;
            if (columns.slots.columns.length >= MAX_COLUMNS) return refused("limit");
            this.remember();
            removeAt(drag.parent, drag.slot, drag.index);
            const area = drag.node.type === "layout.area" ? drag.node : {id: this.next(), type: "layout.area", slots: {default: [drag.node]}};
            const at = columns.slots.columns.findIndex((entry) => entry.id === column.node.id);
            columns.slots.columns.splice(side === "left" ? at : at + 1, 0, area);
            this.syncColumns(columns);
            this.selected = drag.node.id;
            this.changed("columns", {id: columns.id});
            return done({id: columns.id});
        }
        // Split: the dragged block leaves its place first, in the same step.
        const before = this.snapshot();
        const moved = removeAt(drag.parent, drag.slot, drag.index);
        const result = this.splitColumns(targetId, {side, other: moved});
        if (!result.ok) {
            this.doc = JSON.parse(before.doc);
            return result;
        }
        // splitColumns remembered the Document without the dragged block: the step back is to before the drag.
        this.undoStack[this.undoStack.length - 1] = before;
        return result;
    }

    /** Whether a type may stand beside a block in a column of its own (a side drop): a column is a text area. */
    standsBeside(type) {
        if (!type || ["layout.section", "layout.columns"].includes(type)) return false;
        // Side by side is columns: a site that does not print them has none.
        if (!this.prints("layout.columns")) return false;
        return Composition.slotAccepts(this.registry, this.manifestOf("layout.area"), "default", type);
    }

    /**
     * A new block from the catalogue dropped at a block's side (a library card
     * pulled to its edge): as a side drop, in one step -- inside a column it
     * stands in a new column beside that one (up to four), elsewhere the two
     * are split into two columns. Returns {ok, id} of the new block.
     */
    /**
     * The block a side drop stands beside: the block itself, or, for a block inside
     * another (a paragraph in a quote), the nearest outer block that stands in an
     * area or a place that takes columns. Containers and layout give none.
     */
    besideTarget(id) {
        let at = locate(this.doc.root, id);
        while (at?.parent) {
            if (/^layout\./u.test(at.node.type)) return null;
            if (at.parent.type === "layout.area" || this.accepts(at.parent.id, at.slot, "layout.columns")) return at.node.id;
            at = locate(this.doc.root, at.parent.id);
        }
        return null;
    }

    insertBeside(choice, targetId, side = "right") {
        targetId = this.besideTarget(targetId) ?? targetId;
        const target = locate(this.doc.root, targetId);
        if (!target?.parent) return refused("unknown");
        const lock = this.placeLock(target.parent.id) ?? (this.rights.layout ? null : "layout");
        if (lock) return refused(lock);
        if (!this.standsBeside(choice?.type)) return refused("place");
        if (!this.prints(choice?.type)) return refused("not-printed");
        const node = this.make(choice);
        if (!node) return refused("unknown");
        const column = target.parent.type === "layout.area" ? locate(this.doc.root, target.parent.id) : null;
        if (column?.parent?.type === "layout.columns") {
            const columns = column.parent;
            if (columns.slots.columns.length >= MAX_COLUMNS) return refused("limit");
            this.remember();
            const area = node.type === "layout.area" ? node : {id: this.next(), type: "layout.area", slots: {default: [node]}};
            const at = columns.slots.columns.findIndex((entry) => entry.id === column.node.id);
            columns.slots.columns.splice(side === "left" ? at : at + 1, 0, area);
            this.syncColumns(columns);
            this.selected = node.id;
            this.typing = this.typingTarget(node);
            this.changed("columns", {id: columns.id});
            return done({id: node.id, typing: Boolean(this.typing)});
        }
        const result = this.splitColumns(targetId, {side, other: node});
        if (!result.ok) return result;
        this.selected = node.id;
        this.typing = this.typingTarget(node);
        return done({id: node.id, columns: result.id, typing: Boolean(this.typing)});
    }

    /** The columns parameter follows the number of columns; the phone keeps its own value. */
    /**
     * «Колонки: 3» on two columns adds the third, a column to type in (the
     * 1.13.0 blocks study: it added an empty grid track nobody could reach);
     * fewer takes away only empty columns at the end, else the number stays
     * the columns'. The number chosen counts (a reset: the widest left).
     */
    fitColumns(node, chosen) {
        const value = Number.isFinite(Number(chosen)) && chosen !== null ? chosen : node.props?.columns;
        const numbers = (isBreakpointValue(value) ? Object.values(value) : [value]).map(Number).filter(Number.isFinite);
        if (!numbers.length) return;
        const wanted = Math.min(MAX_COLUMNS, Math.max(1, ...numbers));
        node.slots ??= {};
        const list = (node.slots.columns ??= []);
        while (list.length < wanted) {
            const area = this.blank("layout.area");
            if (!area) break;
            list.push(area);
        }
        const empty = (area) => (area.slots?.default ?? []).every((child) => child.type === "content.paragraph" && !inlineLength(child.data?.content ?? []));
        while (list.length > wanted && empty(list[list.length - 1])) list.pop();
        this.syncColumns(node);
    }

    syncColumns(node) {
        const count = node.slots?.columns?.length ?? 0;
        if (!count) return;
        node.props ??= {};
        const current = node.props.columns;
        if (isBreakpointValue(current)) {
            const wider = Object.keys(current).filter((key) => key !== "xs");
            if (wider.length) for (const key of wider) current[key] = count;
            else current.md = count;
            if (count === 1) node.props.columns = 1;
        } else node.props.columns = count === 1 ? 1 : {xs: 1, md: count};
    }

    // ------------------------------------------------------------ parameters

    /**
     * A block that draws a picture of its text (a formula, a diagram: an
     * in-place text with view "drawn") whose renderer this site does not
     * register is drawn on the canvas as its source, marked to be typed in
     * place (E3): it never stands as a plate nobody can edit. Only the
     * canvas: what the site prints (toHTML) is the host's renderer or
     * nothing, as before.
     */
    drawnFallbacks() {
        const own = this.canvasRegistry.renderers;
        const renderers = own instanceof Map ? new Map(own) : new Map(Object.entries(own ?? {}));
        let added = false;
        for (const [type, manifest] of this.canvasRegistry.types) {
            const name = manifest?.renderer?.kind === "registered" ? manifest.renderer.name : null;
            if (!name || renderers.has(name)) continue;
            const editor = this.editorManifest(type);
            const drawn = [...inPlaceFields(editor).values()].find((field) => field.constraints?.view === "drawn" && field.constraints?.inline === "plain");
            if (!drawn) continue;
            // Its caption (a diagram's title, a formula's label: panel text)
            // stands under the source, as the site shows it (the 1.13 blocks
            // study: the fallback dropped it).
            const caption = (editor?.fields ?? []).find((field) => field.plane === "props" && field.property?.type === "string" && !field.choices && field.visibility !== "hidden" && ["title", "label", "caption"].includes(field.key));
            renderers.set(name, ({node}) => {
                const words = caption ? String(node.props?.[caption.target ?? caption.key] ?? "").trim() : "";
                return `<div data-sf-composition-id="${escapeHtml(node.id)}" class="sf-editor-drawn" data-sf-editor-drawn="${escapeHtml(type)}"><pre ${FIELD_MARK}="${escapeHtml(drawn.key)}">${escapeHtml(String(node.data?.[drawn.target] ?? ""))}</pre>${words ? `<p class="sf-editor-drawn-caption">${escapeHtml(words)}</p>` : ""}</div>`;
            });
            added = true;
        }
        if (added) this.canvasRegistry = {...this.canvasRegistry, renderers};
    }

    /** The editor manifest of a node's type: a host's for the type, else the Framework's; with its parameter sets. */
    editorManifest(type) {
        const manifest = this.manifestOf(type);
        if (!manifest) return null;
        const identity = (entry) => entry?.type === manifest.type && entry?.type_version === manifest.version;
        let editor = this.editorManifests.find(identity) ?? BUILTIN_EDITOR_MANIFESTS.find(identity);
        if (!editor && Array.isArray(manifest.parameter_sets) && manifest.parameter_sets.length) {
            editor = {schema: "simai.composition.editor-manifest", schema_version: 1, type: manifest.type, type_version: manifest.version, fields: []};
        }
        return editor ? Composition.withParameterSetFields(editor, BUILTIN_TYPE_MANIFESTS.find(identity) ?? manifest) : null;
    }

    variantOf(node) {
        const id = node?.extensions?.[VARIANT_EXTENSION]?.id;
        return id ? (this.manifestOf(node.type)?.variants ?? []).find((variant) => variant.id === id) ?? null : null;
    }

    themeValue(type, key) {
        const defaults = this.theme?.defaults;
        if (!isPlainObject(defaults)) return undefined;
        if (isPlainObject(defaults[type]) && Object.hasOwn(defaults[type], key)) return defaults[type][key];
        if (isPlainObject(defaults["*"]) && Object.hasOwn(defaults["*"], key)) return defaults["*"][key];
        return undefined;
    }

    /**
     * The fields of a node's parameter form, at a screen (xs, md or lg): each
     * with its kind, value there, where the value comes from (type, theme,
     * variant, block, screen), the inherited value a reset returns to, and the
     * screens whose value differs. A site block's form is its exposed list.
     */
    fields(id, screen = "xs") {
        const node = this.node(id);
        const manifest = node && this.manifestOf(node.type);
        if (!manifest) return [];
        let projected;
        let editor;
        if (isComposed(manifest)) {
            const form = Composition.composedEditorFields(manifest, node, {registry: this.registry, editorManifests: this.editorManifests});
            projected = form.fields;
            editor = form.manifest;
        } else {
            editor = this.editorManifest(node.type);
            // A type with no editor manifest (raw HTML) still has its required text to fill (1.8.1).
            projected = editor ? Composition.projectEditorFields(editor, manifest, node).fields : [];
        }
        const properties = manifest.props_schema?.properties ?? {};
        return projected.filter((field) => field.visibility !== "hidden" && (field.plane === "props" || field.plane === "data"))
            .filter((field) => !(field.plane === "data" && ["content", "summary", "title", "caption"].includes(field.target)))
            // A field edited in place (a text, a list, a table: the block standard) is the block's own control, not the panel's.
            .filter((field) => !kindOf(field))
            // A value per column is edited with its table (columnValues), not as one value.
            .filter((field) => field.each === undefined)
            .map((field) => this.describeField(node, manifest, field, properties[field.target], screen))
            .concat(this.requiredTextFields(node, manifest, projected, screen));
    }

    /**
     * A required text value of the block's data that its editor manifest
     * gives no field for (a Formula's source, a diagram's source, raw HTML's
     * markup): a plain text field, so a block that needs it can always be
     * filled in the panel (1.8.1). Text typed on the canvas (content,
     * summary, title, caption) is not one of them.
     */
    requiredTextFields(node, manifest, projected, screen) {
        const covered = new Set(projected.filter((field) => field.plane === "data").map((field) => field.target));
        const schema = manifest.data_schema?.properties ?? {};
        return requiredTextKeys(manifest).filter((key) => !covered.has(key))
            .map((key) => this.describeField(node, manifest, {key, target: key, plane: "data", property: {type: "string", version: 1}, label_key: `field-${key}`, group: "basic", visibility: "visible"}, schema[key], screen));
    }

    describeField(node, manifest, field, schema, screen) {
        const kind = Array.isArray(field.choices) ? "choice" : field.property?.type === "boolean" ? "toggle" : field.property?.type === "integer" ? "integer" : "text";
        const responsive = field.plane === "props" && isResponsive(schema);
        // What the type draws without a value is its schema's default; the
        // editor field's default is only what the form offers first.
        // Since core.runtime 1.26.0 a type may print values unset
        // (parameter_defaults): that is the type's value here, per screen.
        const defaults = field.plane === "props" && isPlainObject(manifest?.parameter_defaults) ? manifest.parameter_defaults : {};
        const typeDefault = Object.hasOwn(defaults, field.target) ? atScreen(defaults[field.target], schema, responsive, screen) : schema && "default" in schema ? schema.default : undefined;
        const themed = field.plane === "props" ? this.themeValue(node.type, field.target) : undefined;
        const theme = themed === undefined ? undefined : atScreen(themed, schema, responsive, screen);
        const variant = this.variantOf(node);
        const variantValue = field.plane === "props" ? variant?.props?.[field.target] : variant?.data?.[field.target];
        const plane = node[field.plane];
        const own = isPlainObject(plane) && Object.hasOwn(plane, field.target) ? plane[field.target] : undefined;
        // What a reset returns to follows the origin chain the dot shows: a
        // block made from a variant goes back to the variant's value, then to
        // the theme's, then to the type's (1.2.0, the ui-editor host's G-21).
        const variantAt = variantValue === undefined ? undefined : atScreen(variantValue, schema, responsive, screen);
        const above = theme !== undefined ? theme : typeDefault;
        // `inherited` is what writing leaves unwritten (the theme's or the
        // type's); `resetTo` is what the reset shows it returns to.
        const inherited = above;
        const resetTo = own !== undefined && variantValue !== undefined && !same(own, variantValue) && variantAt !== undefined ? variantAt : above;
        let value = above !== undefined ? above : field.default;
        let origin = theme !== undefined ? "theme" : "type";
        if (own !== undefined) {
            if (responsive && isBreakpointValue(own)) {
                const order = UTILITY_BREAKPOINTS.slice(0, UTILITY_BREAKPOINTS.indexOf(screen) + 1);
                const decided = [...order].reverse().find((key) => key in own);
                if (decided) {
                    value = own[decided];
                    // The phone's value is the block's own unless other screens differ
                    // from it: then, seen on the phone, it is the phone's.
                    origin = decided !== "xs" || (screen === "xs" && Object.keys(own).length > 1) ? "screen" : "block";
                }
            } else {
                value = own;
                origin = "block";
            }
            if (variantValue !== undefined && same(own, variantValue)) origin = "variant";
        }
        const screens = responsive && isBreakpointValue(own) ? Object.keys(own).filter((key) => key !== "xs") : [];
        return {
            key: field.key,
            quick: field.quick === true,
            target: field.target,
            plane: field.plane,
            kind,
            // A media reference (an image source): a host with an upload may fill it
            // with a "media:<id>" reference (simai.document-port, E4).
            media: kind === "text" && (field.property?.format === "media" || (Array.isArray(field.capability_hints) && field.capability_hints.includes("composition.data.src"))),
            responsive,
            label_key: field.label_key,
            help_key: field.help_key,
            ...(Array.isArray(field.choices) ? {choices: field.choices} : {}),
            ...(kind === "integer" ? {min: field.constraints?.min ?? schema?.minimum ?? 0, max: field.constraints?.max ?? schema?.maximum ?? 100} : {}),
            value: value ?? null,
            origin,
            inherited: inherited ?? null,
            resetTo: resetTo ?? null,
            set: own !== undefined,
            screens,
            utility: describeUtility(schema),
            section: fieldSection(field, schema),
        };
    }

    /**
     * Sets a parameter at a screen. A responsive value is written per
     * breakpoint, and only where it changes (mobile first); a value equal to
     * what it inherits is not written at all.
     */
    /**
     * The data fields a block lacks given as a new one of its type starts
     * them (a picture the page brought with no alt gets an empty alt), one
     * undo step; the fields it has are kept (1.12.0).
     */
    completeStart(id) {
        const node = this.node(id);
        if (!node || this.lockOf(node.id)) return refused("unknown");
        const start = this.sample({type: node.type})?.data ?? {};
        const missing = Object.entries(start).filter(([key]) => node.data?.[key] === undefined);
        if (!missing.length) return done({same: true});
        this.remember();
        node.data = {...(node.data ?? {}), ...Object.fromEntries(missing.map(([key, value]) => [key, clone(value)]))};
        this.changed("parameter", {id: node.id, key: missing[0][0]});
        return done();
    }

    setParam(id, key, value, screen = "xs") {
        const node = this.node(id);
        if (!node) return refused("unknown");
        const lock = this.lockOf(node.id);
        if (lock) return refused(lock);
        const field = this.fields(node.id, screen).find((entry) => entry.key === key);
        if (!field) return refused("unknown");
        const coerced = coerce(field, value);
        if (coerced === null) return refused("invalid");
        const before = JSON.stringify(node);
        const next = clone(node);
        writeField(next, field, coerced.value, screen);
        if (JSON.stringify(next) === before) return done({same: true});
        this.remember();
        Object.assign(node, next);
        for (const plane of ["props", "data"]) if (!(plane in next)) delete node[plane];
        if (node.type === "layout.columns" && key === "columns") this.fitColumns(node, value);
        this.changed("parameter", {id: node.id, key});
        return done();
    }

    /**
     * «Reset to inherited», one step along the origin chain the dot shows: a
     * value set here on a block made from a variant goes back to the
     * variant's value (this screen's, when it differs by screen); the
     * variant's value, or one set on a block with no variant, is taken out,
     * so the theme's or the type's stands. The value of this screen (or the
     * block's own on the phone) is what is reset.
     */
    resetParam(id, key, screen = "xs") {
        const node = this.node(id);
        if (!node) return refused("unknown");
        const lock = this.lockOf(node.id);
        if (lock) return refused(lock);
        const field = this.fields(node.id, screen).find((entry) => entry.key === key);
        if (!field || !field.set) return refused("unknown");
        this.remember();
        const plane = node[field.plane];
        const own = plane[field.target];
        const variant = this.variantOf(node);
        const variantValue = field.plane === "props" ? variant?.props?.[field.target] : variant?.data?.[field.target];
        if (variantValue !== undefined && !same(own, variantValue)) {
            if (field.responsive && isBreakpointValue(own) && screen !== "xs") {
                // This screen goes back to the variant's value there.
                const wanted = isBreakpointValue(variantValue) ? variantValue[screen] : undefined;
                if (wanted === undefined) delete own[screen];
                else own[screen] = clone(wanted);
                if (same(own, variantValue) || (isBreakpointValue(variantValue) === false && Object.keys(own).length === 1 && same(own.xs, variantValue))) plane[field.target] = clone(variantValue);
            } else plane[field.target] = clone(variantValue);
            this.changed("parameter", {id: node.id, key});
            return done();
        }
        if (field.responsive && isBreakpointValue(own) && screen !== "xs") {
            delete own[screen];
            const left = Object.keys(own);
            if (!left.length) delete plane[field.target];
            else if (left.length === 1 && left[0] === "xs") plane[field.target] = own.xs;
        } else if (field.responsive && isBreakpointValue(own)) {
            delete own.xs;
            if (!Object.keys(own).length) delete plane[field.target];
        } else delete plane[field.target];
        if (!Object.keys(plane).length) delete node[field.plane];
        this.changed("parameter", {id: node.id, key});
        return done();
    }

    /** The block's own modifiers (the «Extra» field): Framework classes with a screen prefix. */
    modifiersOf(id) {
        const list = this.node(id)?.extensions?.[MODIFIERS_EXTENSION]?.utilities;
        return Array.isArray(list) ? [...list] : [];
    }

    setModifiers(id, classes, rules) {
        const node = this.node(id);
        if (!node) return refused("unknown");
        const lock = this.lockOf(node.id);
        if (lock) return refused(lock);
        // A site block's instance takes only its exposed parameters (G-42).
        if (isComposed(this.manifestOf(node.type))) return refused("closed");
        const list = [...new Set((Array.isArray(classes) ? classes : String(classes ?? "").split(/\s+/u)).map((value) => String(value).trim()).filter(Boolean))];
        const checked = Composition.checkModifiers(list, rules ? {rules} : {});
        if (same(list, this.modifiersOf(id))) return done({dropped: checked.dropped});
        this.remember();
        if (list.length) node.extensions = {...(node.extensions ?? {}), [MODIFIERS_EXTENSION]: {utilities: list}};
        else if (node.extensions) {
            delete node.extensions[MODIFIERS_EXTENSION];
            if (!Object.keys(node.extensions).length) delete node.extensions;
        }
        this.changed("modifiers", {id: node.id});
        return done({dropped: checked.dropped});
    }

    // ------------------------------------------------------------ data

    /** The data a block takes: its host bindings and runtime states, with what is set. */
    dataOf(id) {
        const node = this.node(id);
        const manifest = node && this.manifestOf(node.type);
        if (!manifest) return {bindings: [], runtime: []};
        const bindings = Object.entries(manifest.data_bindings ?? {}).map(([target, entry]) => {
            const binding = (node.bindings ?? []).find((item) => item.target === target && item.owner !== "section") ?? null;
            const settings = Composition.bindingSettings(node, target) ?? {};
            return {target, shapes: entry.shapes, shape: settings.shape ?? entry.shapes[0], empty_key: entry.empty_key, binding, settings};
        });
        const runtime = Object.entries(manifest.runtime?.accepts ?? {}).map(([target, entry]) => {
            const binding = (node.bindings ?? []).find((item) => item.target === target && item.owner === "section") ?? null;
            return {target, shape: entry.shape, binding, publishers: this.publishers(node.id, entry.shape)};
        });
        return {bindings, runtime, publishes: Object.keys(manifest.runtime?.publishes ?? {})};
    }

    /** The blocks of the same section that publish a state of a shape: [{id, type, state}]. */
    publishers(id, shape) {
        const at = locate(this.doc.root, id);
        if (!at) return [];
        const section = [...at.ancestors].reverse().find((node) => node.type === "layout.section") ?? this.doc.root;
        const out = [];
        walk(section, (node) => {
            if (node.id === id) return;
            for (const [state, entry] of Object.entries(this.manifestOf(node.type)?.runtime?.publishes ?? {})) {
                if (entry.shape === shape) out.push({id: node.id, type: node.type, state});
            }
        });
        return out;
    }

    /** Binds a target to a host source (ref), or takes the binding away (ref empty). */
    setSource(id, target, ref, {owner = "host", revision} = {}) {
        const node = this.node(id);
        if (!node) return refused("unknown");
        if (this.lockOf(id)) return refused(this.lockOf(id));
        if (!this.manifestOf(node.type)?.data_bindings?.[target]) return refused("unknown");
        this.remember();
        const others = (node.bindings ?? []).filter((item) => !(item.target === target && item.owner !== "section"));
        node.bindings = ref ? [...others, {owner, ref: String(ref), target, ...(revision ? {revision: String(revision)} : {})}] : others;
        if (!node.bindings.length) delete node.bindings;
        if (!ref) this.writeSettings(node, target, null);
        this.changed("data", {id, target});
        return done();
    }

    /** Changes what the host needs beside a binding: shape, preset, mapping, filter, sort, limit, page_param, params, empty_text. */
    setSettings(id, target, patch) {
        const node = this.node(id);
        if (!node) return refused("unknown");
        if (this.lockOf(id)) return refused(this.lockOf(id));
        if (!this.manifestOf(node.type)?.data_bindings?.[target]) return refused("unknown");
        const current = Composition.bindingSettings(node, target) ?? {};
        const next = {...current};
        for (const [key, value] of Object.entries(patch ?? {})) {
            if (value === undefined || value === null || value === "" || (isPlainObject(value) && !Object.keys(value).length)) delete next[key];
            else next[key] = value;
        }
        if (same(next, current)) return done({same: true});
        this.remember();
        this.writeSettings(node, target, next);
        this.changed("data", {id, target});
        return done();
    }

    writeSettings(node, target, settings) {
        const entry = {...(node.extensions?.[DATA_EXTENSION] ?? {})};
        if (settings && Object.keys(settings).length) entry[target] = settings;
        else delete entry[target];
        if (Object.keys(entry).length) node.extensions = {...(node.extensions ?? {}), [DATA_EXTENSION]: entry};
        else if (node.extensions) {
            delete node.extensions[DATA_EXTENSION];
            if (!Object.keys(node.extensions).length) delete node.extensions;
        }
    }

    /** A runtime link: the target follows a state another block of the section publishes (empty: no link). */
    setRuntime(id, target, publisherId, state) {
        const node = this.node(id);
        if (!node) return refused("unknown");
        if (this.lockOf(id)) return refused(this.lockOf(id));
        const accepts = this.manifestOf(node.type)?.runtime?.accepts?.[target];
        if (!accepts) return refused("unknown");
        if (publisherId && !this.publishers(id, accepts.shape).some((entry) => entry.id === publisherId && entry.state === state)) return refused("publisher");
        this.remember();
        const others = (node.bindings ?? []).filter((item) => !(item.target === target && item.owner === "section"));
        node.bindings = publisherId ? [...others, {owner: "section", ref: `${publisherId}#${state}`, target}] : others;
        if (!node.bindings.length) delete node.bindings;
        this.changed("data", {id, target});
        return done();
    }

    // ------------------------------------------------------------ site blocks

    /**
     * The block builder: a tree to compose (a copy of a block, an existing
     * site block's tree, or a new section), the parameters exposed to the
     * author, a name and a catalogue group. Returns a builder session the
     * element edits with a model of its own over the tree.
     */
    startBuilder({from = null, type = null} = {}) {
        if (!this.rights.builder) return refused("rights");
        if (type) {
            const manifest = this.manifestOf(type);
            if (!isComposed(manifest)) return refused("unknown");
            return done({builder: {
                type: manifest.type, version: manifest.version, editing: true,
                catalogue: clone(manifest.catalogue ?? {group: "marketing"}),
                root: clone(manifest.composed.root), exposed: clone(manifest.exposed ?? []),
                profiles: manifest.profiles, category: manifest.category,
            }});
        }
        const source = from ? this.node(from) : null;
        const root = source ? clone(source) : this.blank("layout.section");
        if (source && isComposed(this.manifestOf(source.type))) return this.startBuilder({type: source.type});
        return done({builder: {type: "", version: "1.0.0", editing: false, from: source?.id ?? null, catalogue: {group: "marketing"}, root, exposed: [], profiles: ["ui-layout"], category: "layout"}});
    }

    /**
     * Saves a builder session as a site block: defineComposedType makes the
     * type; a block it was made from becomes an instance; a changed site
     * block gets the next minor version and every instance in this Document
     * is moved to it (upgradeComposed), the author's texts and values kept.
     * Returns {ok, manifest, changes} or {ok: false, diagnostics}.
     */
    saveBuilder(builder, {name = "", locale = "en"} = {}) {
        if (!this.rights.builder) return refused("rights");
        const slug = String(builder.type || `site.${slugify(name) || "block"}`);
        let version = builder.version ?? "1.0.0";
        if (builder.editing) {
            const current = this.manifestOf(slug);
            const [major, minor] = (current?.version ?? version).split(".").map(Number);
            version = `${major}.${minor + 1}.0`;
        } else if (this.manifestOf(slug)) return {ok: false, reason: "taken", diagnostics: [{code: "composed_type_taken", path: "$.type", message: `${slug} is taken`}]};
        const labelKey = `${slug}.name`;
        const definition = {
            type: slug, version, profiles: builder.profiles ?? ["ui-layout"], category: builder.category ?? "layout",
            catalogue: {...(builder.catalogue ?? {}), group: builder.catalogue?.group ?? "marketing", label_key: builder.catalogue?.label_key ?? labelKey},
            root: builder.root, exposed: builder.exposed ?? [],
        };
        const made = Composition.defineComposedType(definition, this.registry);
        if (!made.manifest) return {ok: false, reason: "invalid", diagnostics: made.diagnostics};
        const words = name ? {[locale]: {[definition.catalogue.label_key]: name}} : {};
        this.remember();
        this.siteBlocks = [...this.siteBlocks.filter((entry) => !(entry.type === slug && entry.version === version)), made.manifest];
        this.buildRegistry();
        let changes = [];
        if (builder.editing) {
            const upgraded = Composition.upgradeComposed(this.doc, this.registry);
            this.doc = upgraded.document;
            changes = upgraded.changes;
        } else if (builder.from) {
            const at = locate(this.doc.root, builder.from);
            if (at?.parent && this.accepts(at.parent.id, at.slot, slug)) {
                const instance = Composition.composedInstance(made.manifest, this.next());
                at.parent.slots[at.slot][at.index] = instance;
                this.selected = instance.id;
            }
        }
        this.typing = null;
        this.changed("site-block", {type: slug, version});
        return {ok: true, manifest: made.manifest, words, changes};
    }

    /** The parameters a builder may expose: every field of every block of the tree, {path, target, key, label_key}. */
    exposable(builder) {
        const model = new EditorModel({document: {...DOCUMENT, id: "builder", profile: "ui-layout", root: builder.root}, types: this.types, siteBlocks: this.siteBlocks, renderers: this.renderers, editorManifests: this.editorManifests});
        const out = [];
        walk(builder.root, (node) => {
            for (const field of model.fields(node.id)) {
                if (field.plane !== "props" && field.kind === "text") continue;
                out.push({path: node.id, target: `${field.plane}.${field.target}`, key: field.target, label_key: field.label_key, type: node.type});
            }
        });
        return out;
    }

    // ------------------------------------------------------------ output

    toJSON() {
        return clone(this.doc);
    }

    /**
     * The Document as the canvas draws it at a screen: each responsive value
     * flattened to that screen's (so the canvas shows the screen whatever the
     * window is), the theme's defaults where the block sets nothing, and a
     * block hidden on that screen drawn faded instead of left out.
     */
    canvasDocument(screen = "lg") {
        const doc = clone(this.doc);
        const hidden = new Set();
        walk(doc.root, (node) => {
            const manifest = this.manifestOf(node.type);
            const properties = manifest?.props_schema?.properties ?? {};
            const defaults = isPlainObject(manifest?.parameter_defaults) ? manifest.parameter_defaults : {};
            for (const [key, schema] of Object.entries(properties)) {
                const theme = this.themeValue(node.type, key);
                const has = isPlainObject(node.props) && Object.hasOwn(node.props, key);
                // What the type prints unset (parameter_defaults) is drawn too:
                // flattened to this screen, as the block's own value is.
                const raw = has ? node.props[key] : theme !== undefined ? theme : defaults[key];
                if (raw === undefined) continue;
                const value = isResponsive(schema) && isBreakpointValue(raw) ? valuesByBreakpoint(raw, schema)[screen] : raw;
                node.props ??= {};
                if (value === undefined) delete node.props[key];
                else node.props[key] = value;
            }
            if (node.props?.hidden === true) {
                hidden.add(node.id);
                delete node.props.hidden;
            }
            if (node.props && !Object.keys(node.props).length) delete node.props;
        });
        return {document: doc, hidden};
    }

    /** The Document with the theme's defaults where blocks set nothing: what the site prints. */
    themedDocument() {
        const doc = clone(this.doc);
        if (!this.theme?.defaults) return doc;
        walk(doc.root, (node) => {
            for (const key of Object.keys(this.manifestOf(node.type)?.props_schema?.properties ?? {})) {
                const theme = this.themeValue(node.type, key);
                if (theme === undefined || (isPlainObject(node.props) && Object.hasOwn(node.props, key))) continue;
                node.props = {...(node.props ?? {}), [key]: clone(theme)};
            }
        });
        return doc;
    }

    /** The HTML a site prints: SIMAI Framework utilities, mobile first; unknown own modifiers left out. */
    async toHTML({resolveBinding, utilityRules} = {}) {
        const result = await Composition.render(this.themedDocument(), {
            registry: this.registry,
            ...(resolveBinding ? {resolveBinding} : {}),
            options: utilityRules ? {utilityRules} : {},
        });
        return {html: result.html, diagnostics: result.diagnostics, notices: result.notices ?? [], assets: result.assets};
    }

    /** Markdown for the text areas: [{id, markdown}], one per area (the page's text when it has none). */
    toMarkdown() {
        const areas = [];
        walk(this.doc.root, (node) => {
            if (node.type === "layout.area" || node.type === "content.document") {
                areas.push({id: node.id, markdown: blocksToMarkdown(node.slots?.default ?? [], this)});
                return false;
            }
            return true;
        });
        return areas;
    }

    validate() {
        // A block of a type this host does not know, or a preserved foreign
        // one, is kept and shown as a locked area (owner 2026-12-10): it is a
        // notice, not a refusal, so the page is still saved with it.
        const result = Composition.validate(this.doc, this.registry, {unknown: "placeholder"});
        // Required means filled for saving (owner, 1.8.1): a required text
        // value left empty (a Formula's source, raw HTML's markup, a code
        // block's code) keeps the block editable and the page drawn, but
        // the page is not saved, and the line names the block and the field,
        // as for a picture without its file.
        const empty = [];
        const visit = (node, path) => {
            if (!isPlainObject(node)) return;
            for (const key of requiredTextKeys(this.manifestOf(node.type))) {
                const value = node.data?.[key];
                if (typeof value === "string" && !value.trim()) empty.push({code: "required_empty", severity: "error", path: `${path}.data.${key}`, node: node.id, message: `${node.type} ${key} is empty`});
            }
            for (const [slot, list] of Object.entries(isPlainObject(node.slots) ? node.slots : {})) {
                if (Array.isArray(list)) list.forEach((child, index) => visit(child, `${path}.slots.${slot}[${index}]`));
            }
        };
        visit(this.doc?.root, "$.root");
        if (!empty.length) return result;
        return {...result, ok: false, valid: false, diagnostics: [...(result.diagnostics ?? []), ...empty]};
    }
}

// ------------------------------------------------------------ helpers

export function compareVersions(left = "0.0.0", right = "0.0.0") {
    const a = String(left).split(".").map(Number);
    const b = String(right).split(".").map(Number);
    for (let index = 0; index < 3; index += 1) if ((a[index] ?? 0) !== (b[index] ?? 0)) return (a[index] ?? 0) < (b[index] ?? 0) ? -1 : 1;
    return 0;
}

export function slugify(value) {
    return String(value ?? "").toLowerCase().normalize("NFKD")
        .replace(/[а-яё]/gu, (letter) => TRANSLIT[letter] ?? "")
        .replace(/[^a-z0-9]+/gu, "-").replace(/^-+|-+$/gu, "").slice(0, 40);
}

const TRANSLIT = {а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya"};

/**
 * The registry the canvas draws with. The canvas shows one screen in a
 * window of another width, so each block's values are flattened to that
 * screen (canvasDocument) and must print whatever they are: a responsive
 * utility parameter has no default here, so the phone's one column of a
 * split prints grid-col-1 even in a wide window. What a site prints (the
 * output) uses the Framework's registry as it is: since core.runtime 1.26.0
 * it prints the phone's value once a wider screen differs (G-36).
 */
function canvasRegistry(registry) {
    const types = new Map();
    for (const [type, manifest] of registry.types) {
        const properties = manifest?.props_schema?.properties;
        const keys = isPlainObject(properties) ? Object.keys(properties).filter((key) => isResponsive(properties[key]) && isPlainObject(properties[key]) && "default" in properties[key]) : [];
        if (!keys.length) {
            types.set(type, manifest);
            continue;
        }
        const own = {...properties};
        for (const key of keys) {
            const {default: _default, ...rest} = own[key];
            own[key] = rest;
        }
        types.set(type, {...manifest, props_schema: {...manifest.props_schema, properties: own}});
    }
    return {...registry, types};
}

/**
 * The heading a field stands under in the panel: content (what the block
 * says and is), layout (the Framework's layout utilities: width, space,
 * grid, alignment, background) or extra (visibility per screen and what
 * the editor manifest marks advanced).
 */
export function fieldSection(field, schema) {
    const set = /^sf\.composition\.set_([a-z_]+)\./u.exec(String(field.label_key ?? ""))?.[1];
    if (set === "visibility" || field.target === "hidden") return "extra";
    // A block's own content (its data: a heading's level) stays under Content
    // even when its manifest files it as advanced; advanced props go to More.
    if (field.plane === "data") return "content";
    if (field.group === "advanced") return "extra";
    if (field.plane === "props" && (set || schema?.["x-simai-utility"])) return "layout";
    return "content";
}

/** A value at a screen: a responsive value per breakpoint gives that screen's, anything else itself. */
function atScreen(value, schema, responsive, screen) {
    return responsive && isBreakpointValue(value) ? valuesByBreakpoint(value, schema)[screen] : value;
}

/** What a parameter is bound to in the Framework, for the line under its control: the utility it prints. */
function describeUtility(schema) {
    const declaration = Array.isArray(schema?.["x-simai-utility"]) ? schema["x-simai-utility"][0] : schema?.["x-simai-utility"];
    if (!isPlainObject(declaration)) return null;
    if (typeof declaration.class === "string") return declaration.class.replace("{value}", "*");
    if (isPlainObject(declaration.values)) return Object.values(declaration.values).filter(Boolean).join(" · ");
    return null;
}

/** A value as a field takes it: {value}, {value: undefined} for empty, or null when it cannot be one. */
export function coerce(field, value) {
    if (value === undefined || value === null || value === "") return {value: undefined};
    if (field.kind === "toggle") return {value: value === true || value === "true"};
    if (field.kind === "integer") {
        const number = Number(value);
        if (!Number.isInteger(number)) return null;
        return {value: Math.max(field.min ?? -Infinity, Math.min(field.max ?? Infinity, number))};
    }
    if (field.kind === "choice") {
        const found = field.choices.find((choice) => String(choice) === String(value));
        return found === undefined ? null : {value: found};
    }
    return {value: String(value)};
}

/** The value a breakpoint map gives at a breakpoint, mobile first; `inherited` below its first key. */
function valueAt(values, breakpoint, inherited) {
    const order = UTILITY_BREAKPOINTS.slice(0, UTILITY_BREAKPOINTS.indexOf(breakpoint) + 1);
    const decided = [...order].reverse().find((key) => key in values);
    return decided ? values[decided] : inherited;
}

/**
 * Writes a field's value into a node, at a screen, keeping only what differs
 * from what it inherits. A responsive value set for one screen is that
 * screen's only: the next wider screen the editor shows keeps what it showed,
 * and the narrowest value is stored whatever the type's default while a wider
 * screen differs from it (columns {xs: 2} set to 1 on the phone become
 * {xs: 1, md: 2}, not nothing).
 */
function writeField(node, field, value, screen) {
    const planeName = field.plane;
    node[planeName] ??= {};
    const plane = node[planeName];
    const inherited = field.inherited ?? undefined;
    if (!field.responsive) {
        if (value === undefined || (planeName === "props" && same(value, inherited))) delete plane[field.target];
        else plane[field.target] = value;
    } else {
        const current = plane[field.target];
        const before = isBreakpointValue(current) ? {...current} : current !== undefined ? {xs: current} : {};
        const values = {...before};
        const wider = EDITOR_BREAKPOINTS[EDITOR_BREAKPOINTS.indexOf(screen) + 1];
        if (wider && !(wider in values)) {
            const kept = valueAt(before, wider, inherited);
            if (kept !== undefined) values[wider] = kept;
        }
        if (value === undefined) delete values[screen];
        else values[screen] = value;
        // Mobile first: a wider value is kept only where it changes from the narrower one.
        let carried;
        let first = true;
        for (const breakpoint of UTILITY_BREAKPOINTS) {
            if (!(breakpoint in values)) continue;
            if (!first && same(values[breakpoint], carried)) delete values[breakpoint];
            else carried = values[breakpoint];
            first = false;
        }
        const keys = Object.keys(values);
        if (!keys.length || (keys.length === 1 && same(values[keys[0]], inherited))) delete plane[field.target];
        else if (keys.length === 1 && keys[0] === "xs") plane[field.target] = values.xs;
        else plane[field.target] = values;
    }
    if (!Object.keys(plane).length) delete node[planeName];
}

/** Why each class of the «Extra classes» was not taken, by reason: [{reason, classes}], each class by its name. */
export function refusedClasses(dropped) {
    const groups = new Map();
    for (const entry of Array.isArray(dropped) ? dropped : []) {
        const name = typeof entry === "string" ? entry : String(entry?.class ?? "");
        if (!name) continue;
        const reason = typeof entry === "string" ? "modifier_unknown" : String(entry?.reason ?? "modifier_unknown");
        groups.set(reason, [...(groups.get(reason) ?? []), name]);
    }
    return [...groups].map(([reason, classes]) => ({reason, classes}));
}

// ------------------------------------------------------------ Markdown

const escapeMarkdown = (value) => String(value).replace(/([\\`*_[\]<>])/gu, "\\$1");

export function inlineToMarkdown(content) {
    return (Array.isArray(content) ? content : []).map((entry) => {
        if (entry?.type === "text") {
            let value = (entry.marks ?? []).includes("code") ? `\`${String(entry.value).replace(/`/gu, "\\`")}\`` : escapeMarkdown(entry.value);
            if ((entry.marks ?? []).includes("em")) value = `*${value}*`;
            if ((entry.marks ?? []).includes("strong")) value = `**${value}**`;
            return value;
        }
        if (entry?.type === "link") return `[${inlineToMarkdown(entry.children)}](${String(entry.href).replace(/[()\s]/gu, encodeURIComponent)})`;
        if (entry?.type === "component") return escapeMarkdown(entry.props?.text ?? entry.props?.label ?? "");
        return "";
    }).join("");
}

function blocksToMarkdown(nodes, model, depth = 0) {
    return nodes.map((node) => blockToMarkdown(node, model, depth)).filter((value) => value !== "").join("\n\n");
}

function blockToMarkdown(node, model, depth) {
    const indent = "  ".repeat(depth);
    const words = (key = "content") => inlineToMarkdown(node.data?.[key]);
    const inner = (slot = "default") => blocksToMarkdown(node.slots?.[slot] ?? [], model, depth);
    switch (node.type) {
    case "content.paragraph": return words();
    case "content.heading": return `${"#".repeat(Math.min(6, Math.max(1, node.data?.level ?? 2)))} ${words()}`;
    case "content.list": {
        const start = node.props?.ordered ? (node.props?.start ?? 1) : null;
        return (node.slots?.items ?? []).map((item, index) => {
            const mark = start === null ? "-" : `${start + index}.`;
            const nested = item.slots?.default?.length ? `\n${blocksToMarkdown(item.slots.default, model, depth + 1).split("\n").map((line) => `${indent}  ${line}`).join("\n")}` : "";
            return `${indent}${mark} ${inlineToMarkdown(item.data?.content)}${nested}`;
        }).join("\n");
    }
    case "content.quote": return inner().split("\n").map((line) => `> ${line}`.trimEnd()).join("\n");
    case "content.alert": {
        const title = node.data?.title ? `**${inlineToMarkdown(node.data.title)}**\n` : "";
        return `${title}${inner()}`.split("\n").map((line) => `> ${line}`.trimEnd()).join("\n");
    }
    case "content.code": return `\`\`\`${node.props?.lang ?? ""}\n${node.data?.code ?? ""}\n\`\`\``;
    case "content.divider": return "---";
    case "content.figure": {
        const picture = node.data?.src ? `![${escapeMarkdown(node.data?.alt ?? "")}](${node.data.src})` : "";
        const caption = node.data?.caption ? `\n*${inlineToMarkdown(node.data.caption)}*` : "";
        return `${picture}${caption}`;
    }
    case "content.file": return node.data?.href ? `[${escapeMarkdown(node.data?.label ?? node.data.href)}](${node.data.href})` : "";
    case "content.table": {
        const rows = Array.isArray(node.data?.rows) ? node.data.rows : [];
        if (!rows.length) return "";
        const line = (row) => `| ${row.map((cell) => inlineToMarkdown(cell).replace(/\|/gu, "\\|")).join(" | ")} |`;
        return [line(rows[0]), `| ${rows[0].map(() => "---").join(" | ")} |`, ...rows.slice(1).map(line)].join("\n");
    }
    case "content.details": return `**${inlineToMarkdown(node.data?.summary)}**\n\n${inner()}`;
    case "content.math": return `$$\n${node.data?.source ?? ""}\n$$`;
    default: {
        const children = childrenOf(node).map((child) => child.node);
        return children.length ? blocksToMarkdown(children, model, depth) : "";
    }
    }
}

export {text};

/** Text for HTML: & < > " ' escaped. */
function escapeHtml(value) {
    return String(value).replace(/[&<>"']/gu, (char) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[char]);
}
