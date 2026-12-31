// sf-editor: the one block editor (owner's decision of 2026-11-03, ui-control
// control/ui-editor/UNIFIED-BLOCK-EDITOR.md; Part B of ONE-EDITOR-ASSIGNMENT).
// Layout and text are one Composition Document and one editor: there are no
// modes, only depth. A click on text types; a click beside it chooses the
// block; Esc goes up a level and Enter down. One catalogue serves the + between
// blocks, / in text and the library on the left; one parameter panel shows
// where each value comes from (type, theme, variant, block, screen); one undo
// history holds typing and structure. Rights come from the host: the editor
// shows what follows from them (locked parts dimmed with a lock and a reason)
// and has no role switch. The theme is the host's and is only read. The site
// template and the block builder are separate, explicit edits.
//
// Built on the Part A contracts of SIMAI Framework (ui-source a0b7f2ec): the
// catalogue and variants, layout parameters as utilities, parameter sets,
// composed site blocks, named places and data from the host's source port.
// The model (js/model.mjs) holds the Document and every change; this element
// draws it with the Framework's own renderers and its own Smart components.
import SfBaseElement from "../../core/js/smart-base";
import {elementFromManifest} from "../../core/js/element-manifest";
import Composition, {EDITOR_FIELD_WORDS, EDITOR_WORDS_OWNER} from "./js/composition.mjs";
import {CATALOGUE_GROUPS, catalogueEntry} from "./js/composition.mjs";
import {isComposed} from "./js/composition.mjs";
import {CARET_HOLD, caretBack, restOf} from "./js/caret.mjs";
import {inlineLength, readInlineDom, renderInlineDom, startInlineEdit, textOffset} from "./js/composition.mjs";
import {localeText, pageLocale} from "../../core/js/page-language.js";
import {roving} from "../../core/js/roving.js";
import {EditorModel, MAX_COLUMNS, ORIGINS, SCREENS, UNFILLED_MEDIA, emptyPortDocument, isolateInvalid, isValueProblem, refusedClasses, withoutStarter, withoutValueProblems} from "./js/model.mjs";
import {catalogueAt, groupIcon, groupWordKey, itemKey, pick, pushRecent, searchItems, sectionForPlace, sectionsOf, skeletonOf, toggleFavourite, typeWordKey} from "./js/catalogue.mjs";
import {drawnAxis, holdsPoint} from "./js/geometry.mjs";
import {isPlainObject, locate, walk} from "./js/tree.mjs";
import {FIELD_MARK, TABLE_MARK} from "./js/fields.mjs";
import {breakpointQuery} from "../../core/js/breakpoints.js";
import {closeLayer, openLayer} from "../../core/js/layer-stack.js";
import {PHONE_TYPES, keysText, renderEditorTemplate} from "./js/templates/default.js";
import {DocumentSession, findArea, isDocumentPort, putArea} from "./js/document-port.mjs";
import {ACTIONS, KEYMAP, partStep, pressed, pressedStep} from "./js/keymap.mjs";
import manifest from "./component.json";
import en from "./lang/en.json";
import ru from "./lang/ru.json";

// The editor's own panels and bars: the page's keys are not heard there.
const KEY_PANELS = ".sf-editor-left, .sf-editor-right, .sf-editor-bar, .sf-editor-pop, sf-modal, .sf-editor-menu, .sf-editor-toolbar, .sf-editor-help-pop, .sf-editor-itembar, .sf-editor-item-append, .sf-editor-tablebar";
const applied = (value) => (value === undefined ? {outcome: "applied"} : {outcome: "applied", value});
const refused = (reason) => ({outcome: "refused", reason});
const ID = "data-sf-composition-id";
// A part's control drawn outside the part (core.runtime 1.89.0): a tab's button.
const HANDLE = "data-sf-composition-handle";

/**
 * The box an element is drawn in. A Framework button's host (sf-button,
 * sf-button-icon) is display: contents and has no box of its own, so its
 * rectangle is 0 at the window's top-left: the box is its button's (G-37).
 */
function boxOf(element) {
    if (!element?.getBoundingClientRect) return null;
    const own = element.getBoundingClientRect();
    if (own.width || own.height) return own;
    const inner = element.querySelector?.(":scope > button, button") ?? element.firstElementChild;
    return inner && inner !== element ? boxOf(inner) : own;
}
// The blocks a / line goes on below: they take no text of their own.
const LINE_BLOCKS = Object.freeze(["content.divider", "layout.spacer"]);
const INLINE_EVENTS = ["sf-editor-inline-input", "sf-editor-inline-change", "sf-editor-inline-cancel", "sf-inline-editor-input", "sf-inline-editor-change", "sf-inline-editor-cancel", "sf-inline-edit-input", "sf-inline-edit-commit", "sf-inline-edit-cancel"];
const TEXT_TAGS = new Set(["content.paragraph", "content.heading", "content.list-item"]);
/** The landmarks a part is named by when it has no label (Composition Regions). */
const PART_LANDMARKS = new Set(["banner", "navigation", "main", "complementary", "contentinfo"]);
/** The locks a part puts on itself: its chip names the part. */
const PART_LOCKS = new Set(["part", "section", "site", "locked"]);
/** The gear's quick fields (block standard F5): at most five. */
const QUICK_MAX = 5;
/** The icons of «Convert to…» (S3). */
// The part of a block's width a drop near its side counts as a side drop.
const SIDE_ZONE = 0.18;
// The top and bottom share of a block where a drop goes between blocks even
// at its side (owner 2026-12-12).
const SIDE_BAND = 0.3;
// How long the pointer is held at a block's side before the drop offers to
// stand beside it (two columns), ms (owner 2026-12-12).
const SIDE_HOLD = 500;
const DRAG_THRESHOLD = 4;
// How long the status line stands in sight (the phone prototype's 2.4 s; a refusal longer).
const NOTICE_MS = 2400;
const NOTICE_ERROR_MS = 6000;
const SCREEN_ORDER = ["desktop", "tablet", "phone"];
const SCREEN_ICONS = {desktop: "desktop_windows", tablet: "tablet_mac", phone: "smartphone"};
const STATES = ["auto", "empty", "error", "loading"];

const EditorElement = elementFromManifest(manifest, {
    base: SfBaseElement,
    lang: {en, ru},
    source: "en",
    actions: {
        select({id} = {}) {
            if (id && !this.model.place(String(id))) return refused("unknown");
            this.choose(id ? String(id) : null);
            return applied();
        },
        edit({id} = {}) {
            const node = id ? this.model.textNode(String(id)) : null;
            if (!node) return refused("unknown");
            const started = this.model.startTyping(String(id));
            if (!started.ok) return refused(started.reason);
            this.refresh();
            this.afterDraw(() => this.activate(String(id), "end"));
            return applied();
        },
        insert({type, variant, after} = {}) {
            const choice = {type: String(type ?? ""), ...(variant ? {variant: String(variant)} : {})};
            if (!this.model.manifestOf(choice.type)) return refused("unknown");
            const place = after ? this.model.placeAfter(String(after)) : null;
            if (after && !place) return refused("unknown");
            const result = this.insertChoice(choice, place);
            return result.ok ? applied({id: result.id}) : refused(result.reason);
        },
        undo() {
            return this.history("undo");
        },
        redo() {
            return this.history("redo");
        },
        "set-parameter"({id, key, value, screen} = {}) {
            const breakpoint = SCREENS[screen] ?? SCREENS[this.screenName];
            const result = this.model.setParam(String(id ?? ""), String(key ?? ""), value, breakpoint);
            if (!result.ok) return refused(result.reason);
            this.redraw();
            return applied();
        },
        "edit-template"({on} = {}) {
            const result = this.toggleTemplate(on !== false);
            return result.ok ? applied() : refused(result.reason);
        },
        "edit-part"({part} = {}) {
            const found = this.main.parts().find((entry) => entry.id === part || entry.name === part);
            const result = this.switchPart(found?.id ?? "");
            return result.ok ? applied() : refused(result.reason);
        },
        "build-block"({id, type} = {}) {
            const result = this.openBuilder({from: id ? String(id) : null, type: type ? String(type) : null});
            return result.ok ? applied() : refused(result.reason);
        },
        async output({format} = {}) {
            const value = await this.outputOf(String(format ?? "json"));
            return value === null ? refused("unknown") : applied(value);
        },
    },
});

class SfEditor extends EditorElement {
    constructor() {
        super();
        for (const name of ["document", "types", "editorManifests", "siteBlocks", "printedTypes", "printedStrict", "words", "rights", "theme", "renderers", "pageSettings", "media"]) {
            if (Object.prototype.hasOwnProperty.call(this, name)) {
                const early = this[name];
                delete this[name];
                this[name] = early;
            }
        }
        this.model = new EditorModel();
        this.main = this.model;
        // Port 1.1.0: a part from the section or the site is edited there when the reader may.
        this.main.openable = (part) => this.partOpenable(part);
        this.levelPart = null;
        this.levelRefused = new Map();
        this.builder = null;
        this.adopted = undefined;
        this.sent = "";
        this.session = null;
        this.sessionId = "";
        this.hoverId = "";
        this.gutterId = "";
        this.drag = null;
        this.pop = null;
        this.popQuery = "";
        this.popActive = 0;
        this.libraryQuery = "";
        this.leftTab = "blocks";
        this.rightTab = "parameters";
        this.lockNote = null;
        this.outputView = null;
        this.notice = "";
        this.dataState = new Map();
        this.dataCache = new Map();
        this.recent = [];
        this.favourites = [];
        this.drawToken = 0;
        this.pendingAfterDraw = [];
        this.fieldInputs = 0;
        this.listening = null;
        this.seen = {};
        this.pageLandmarks = false;
        this.dropped = null;
        this.librarySection = "";
        this.helpOpen = null;
        this.codeCache = new Map();
        this.hintSeen = false;
        this.documentSession = null;
        this.documentLanguage = "";
        this.uploads = new Set();
        // The panel that slides in below 72rem (owner decision 2026-12-04, phone variant 3):
        // "" closed, "left" (Blocks, or on a phone the short «add below» list or the structure), "right" (Parameters), "move" (Move to…).
        this.panel = "";
        this.panelMode = "";
        this.moveTo = null;
        this.layoutQueries = null;
        this.noticeTimer = 0;
    }

    // ------------------------------------------------------------ inputs

    get screenName() {
        return SCREENS[this.screen] ? this.screen : "desktop";
    }

    get breakpoint() {
        return SCREENS[this.screenName];
    }

    /**
     * The editor's layout by the window (owner decision 2026-12-04, variant 3
     * of control/studies/2026-12-04-editor-on-tablet-and-phone): «wide» from
     * 72rem keeps the three columns; «tablet» from 44rem draws the page the
     * whole width and slides Blocks and Parameters in as sf-drawer (C157);
     * «phone» below it edits the content only (text, pictures, order,
     * hiding, simple blocks), and columns, the template and the block
     * builder say they are for a tablet or a computer.
     */
    /**
     * Developer mode (owner 2026-12-11, 1.11.0 round 3): the editor's
     * technical parts -- a field's Framework classes, the parameter sets
     * card, the classes field, the JSON and HTML tabs -- show only with the
     * developer attribute (or property); an author never sees them.
     */
    get developerMode() {
        return this.developer === true || this.hasAttribute("developer");
    }

    get layout() {
        const media = globalThis.matchMedia;
        // The Framework's ladder (core/js/breakpoints.js): wide from xl (72rem,
        // owner 2026-12-10, was 75rem), tablet from md (44rem, was 48rem).
        if (!this.layoutQueries && typeof media === "function") this.layoutQueries = {wide: media(breakpointQuery("xl")), tablet: media(breakpointQuery("md"))};
        const queries = this.layoutQueries;
        if (!queries) return "wide";
        if (queries.wide.matches) return "wide";
        return queries.tablet.matches ? "tablet" : "phone";
    }

    get locale() {
        return pageLocale(this) || "en";
    }

    /** Takes what the host set: a new Document (not the one this editor sent), types, rights, theme. */
    adopt() {
        const seen = this.seen;
        const types = this.types;
        const siteBlocks = this.siteBlocks;
        const renderers = this.renderers;
        const editorManifests = this.editorManifests;
        let redraw = false;
        if (types !== seen.types || siteBlocks !== seen.siteBlocks || renderers !== seen.renderers || editorManifests !== seen.editorManifests) {
            Object.assign(seen, {types, siteBlocks, renderers, editorManifests});
            this.main.setTypes({types, siteBlocks, renderers, editorManifests});
            redraw = true;
        }
        // The types the site prints: the catalogue and every way to make a block follow them.
        if (this.printedTypes !== seen.printedTypes || this.printedStrict !== seen.printedStrict) {
            seen.printedTypes = this.printedTypes;
            seen.printedStrict = this.printedStrict;
            this.main.setPrinted(this.printedTypes, this.printedStrict === true);
            if (this.builder) this.model.setPrinted?.(this.printedTypes, this.printedStrict === true);
            redraw = true;
        }
        if (this.rights !== seen.rights) {
            seen.rights = this.rights;
            this.main.setRights(this.rights);
            redraw = true;
        }
        if (this.theme !== seen.theme) {
            seen.theme = this.theme;
            this.main.setTheme(this.theme);
            redraw = true;
        }
        const given = this.document;
        if (given !== this.adopted) {
            this.adopted = given;
            if (!(given && this.sent && JSON.stringify(given) === this.sent)) {
                this.finishSession(false);
                this.main.setDocument(given);
                this.builder = null;
                this.model = this.main;
                redraw = true;
            }
        }
        if (this.screen !== seen.screen) {
            seen.screen = this.screen;
            redraw = true;
        }
        if (this.applyReadOnly()) redraw = true;
        if (redraw) this.redraw();
    }

    /** Puts the model in or out of read-only when isReadOnly changed; true when it did. */
    applyReadOnly() {
        const seen = this.seen;
        const readOnly = this.isReadOnly;
        // A page read-only only because the render refused it keeps its
        // history: the step that broke it can always be taken back.
        const history = readOnly && !this.writeRefused;
        const state = readOnly ? (history ? "history" : "closed") : "open";
        if (state === seen.readOnly) return false;
        seen.readOnly = state;
        this.finishSession(false);
        this.main.setReadOnly(readOnly, {history});
        return true;
    }

    // ------------------------------------------------------------ words

    /** A word: the editor's own, a host block's (words), the Framework's field words, else the key. */
    word(key, vars) {
        if (!key) return "";
        const locale = this.locale;
        const host = isPlainObject(this.words) ? this.words : {};
        const hosted = host[locale]?.[key] ?? host[locale.split("-")[0]]?.[key] ?? host.en?.[key];
        if (hosted !== undefined) return format(hosted, vars);
        const site = this.builderWords?.[locale]?.[key];
        if (site !== undefined) return site;
        // The Framework's words (sf.composition.*) are not the editor's own:
        // asked there first, so the editor's dictionary does not warn of them.
        // While the Framework's editor pack is on its way (the Loader fetches
        // lang/<locale>/editor.json) its word is not missing: the name stands
        // in and the pack's arrival draws the editor again. The editor's own
        // dictionary has no sf.* word, so it is not asked (it warned «the key
        // is shown» on Larena's stand, 11-27).
        if (String(key).startsWith("sf.")) {
            const framework = localeText(EDITOR_FIELD_WORDS, key, locale, EDITOR_WORDS_OWNER);
            return framework !== key ? framework : humanize(key);
        }
        const own = this.sfWord(key, vars ? {vars} : undefined);
        if (own !== key) return own;
        const field = localeText(EDITOR_FIELD_WORDS, key, locale, EDITOR_WORDS_OWNER);
        if (field !== key) return field;
        return humanize(key);
    }

    /** A word in every language there is: the editor's own, the host's, the Framework's field words. */
    wordsOf(key) {
        const host = isPlainObject(this.words) ? this.words : {};
        const site = isPlainObject(this.builderWords) ? this.builderWords : {};
        const own = [en, ru].map((dictionary) => dictionary.runtime?.[key]);
        const hosted = [...Object.values(host), ...Object.values(site)].map((dictionary) => dictionary?.[key]);
        const field = ["en", "ru"].map((locale) => EDITOR_FIELD_WORDS[locale]?.[key]);
        return [...own, ...hosted, ...field].filter((value) => typeof value === "string");
    }

    typeLabel(type) {
        const manifest = this.model.manifestOf(type);
        const key = manifest?.catalogue?.label_key ?? typeWordKey(type);
        // A type this host did not register, or another editor's block, may
        // have no word anywhere: its own name stands in, and that is no word
        // of the editor's lost, so nothing warns (1.17.2).
        if ((!manifest || type === "content.foreign") && !this.wordsOf(key).length) return humanize(key);
        return this.word(key);
    }

    // ------------------------------------------------------------ lifecycle

    onConnected() {
        super.onConnected?.();
        this.readPreferences();
        this.readPanels();
        this.listen();
    }

    onDisconnected() {
        this.finishSession(false);
        this.listening?.abort();
        this.listening = null;
        this.unregisterShortcuts();
        this.toolbarObserver?.disconnect();
        this.toolbarObserver = null;
        this.fieldCaretWatch?.disconnect();
        this.fieldCaretWatch = null;
        this.pageObserver?.disconnect();
        this.pageObserver = null;
        cancelAnimationFrame(this.pageFrame);
        this.watchedToolbar = null;
        for (const key of Object.values(this.layerKeys ?? {})) if (key) closeLayer(key, {restoreFocus: false});
        this.layerKeys = null;
        this.quickAnchor?.handle.stop();
        this.quickAnchor = null;
        super.onDisconnected?.();
    }

    afterUpdate(...rest) {
        super.afterUpdate?.(...rest);
        if (this.main.listeners.size === 0) this.main.subscribe((event) => this.onModelChange(event));
        this.adopt();
    }

    afterRender(...rest) {
        super.afterRender?.(...rest);
        // The first render made the page's element: the Document is drawn into it.
        if (this.pageElement && !this.drawToken) this.redraw();
        else this.placeOverlays();
        this.registerShortcuts();
        this.wireSearch();
        this.watchToolbar();
        this.watchPage();
        this.watchKeys();
        this.anchorQuick();
        // After the render: the root class (sf-editor--template) already says the mode the event names.
        this.noteMode();
        this.syncLayers();
    }

    /**
     * The gear's quick fields float with the Framework's anchored positioning
     * (core Position: Floating UI flip and shift against the viewport): under
     * the gear at its end, turned over or moved in where the window ends, drawn
     * fixed over the page, so they never widen it (owner 2026-12-12, 1.12.x
     * remark 5). Bound to each drawn panel, stopped when it goes.
     */
    anchorQuick() {
        const panel = this.querySelector(".sf-editor-quick");
        if (panel === (this.quickAnchor?.panel ?? null)) return;
        this.quickAnchor?.handle.stop();
        this.quickAnchor = null;
        const gear = this.querySelector(".sf-editor-gear > *");
        const anchor = globalThis.SF?.Position?.anchor;
        if (!panel || !gear || typeof anchor !== "function") return;
        this.quickAnchor = {panel, handle: anchor(gear, panel, {side: "block-end", align: "end"})};
    }

    /**
     * The editor's own surfaces above the page -- the catalogue at a place,
     * help, the drop hint and the lock note -- stand in the Framework's one
     * layer stack (core/js/layer-stack.js, standard smart-component §19) as
     * surfaces while they are open (1.9.0, optimizer audit item 4): their
     * height comes from the stack, in opening order with every other
     * window, menu or drawer of the page, not from numbers of their own.
     * Escape and presses outside stay the editor's: the stack only orders.
     */
    syncLayers() {
        for (const selector of [".sf-editor-pop", ".sf-editor-help-pop", ".sf-editor-lock-note"]) {
            const surface = this.querySelector(selector);
            const key = this.layerKeys?.[selector];
            if (surface && key?.surface === surface) continue;
            if (key) closeLayer(key, {restoreFocus: false});
            this.layerKeys = {...this.layerKeys, [selector]: null};
            if (!surface) continue;
            const owner = {surface};
            this.layerKeys[selector] = owner;
            openLayer(owner, {kind: "surface", root: () => surface, place: ({zIndex}) => {
                surface.style.zIndex = String(zIndex);
            }});
        }
    }

    /**
     * The bar and the chosen block's tool row are toolbars of the WAI-ARIA
     * pattern (defect TL-4 of the toolbar study): each is one Tab stop that
     * comes back to the button left, ← → walk its buttons (reversed right to
     * left), Home and End go to the ends, and the walk wraps; ↓ on a menu
     * button opens its menu. Core's roving helper (core/js/roving.js, owner
     * decision C184) holds the keys; a host's own controls in the bar's slots
     * and the screen switch (sf-segmented, its own arrows) stay their own
     * stops. Each row is bound again when it is drawn anew.
     */
    watchKeys() {
        const rows = [
            ["barKeys", ".sf-editor-bar", ":scope > .sf-editor-bar-start > sf-button-icon, :scope > .sf-editor-bar-start > sf-button, :scope > .sf-editor-bar-end > sf-button-icon, :scope > .sf-editor-bar-end > sf-button"],
            ["toolbarKeys", ".sf-editor-toolbar", "sf-button, sf-button-icon"],
            ["itemKeys", ".sf-editor-itembar:not([hidden])", "sf-button-icon"],
            // The table bar's buttons; its alignment (sf-segmented) is a stop of its own.
            ["tableKeys", ".sf-editor-tablebar:not([hidden])", ":scope > sf-button-icon"],
        ];
        for (const [field, selector, items] of rows) {
            const row = this.querySelector(selector);
            if (row === (this[field]?.row ?? null)) continue;
            this[field]?.keys.destroy();
            // Only a drawn control's own button: a host not started yet would take the
            // tab stop itself and keep it (an aria-expanded on a focusable host, axe
            // aria-allowed-attr); the row is refreshed when the button is drawn.
            const drawn = () => [...row.querySelectorAll(items)].map((host) => host.querySelector(":scope > button, :scope > a[href]")).filter(Boolean);
            this[field] = row ? {row, keys: roving(row, {items: drawn})} : null;
        }
    }

    /** sf-input names its own input only: the catalogue's search is a combobox over the list, said on the native input. */
    wireSearch() {
        const input = this.querySelector(".sf-editor-pop sf-input input");
        if (!input) {
            // The search draws its input on its own update: wire it then.
            const host = this.querySelector(".sf-editor-pop sf-input");
            if (host && !host.sfEditorWired) {
                host.sfEditorWired = true;
                Promise.resolve(host.updateComplete).then(() => requestAnimationFrame(() => this.wireSearch()));
            }
            return;
        }
        const count = this.querySelectorAll(".sf-editor-pop [role=\"option\"]").length;
        input.setAttribute("role", "combobox");
        input.setAttribute("aria-controls", "sf-editor-pop-list");
        input.setAttribute("aria-expanded", "true");
        input.setAttribute("aria-autocomplete", "list");
        if (count) input.setAttribute("aria-activedescendant", `sf-editor-pop-${Math.min(this.popActive, count - 1)}`);
        else input.removeAttribute("aria-activedescendant");
    }

    /** The host learns of every change: the whole Document, the reason, and whether it was the page or the template. */
    onModelChange(event) {
        if (event.silent) return;
        // What is saved leaves out the empty page's untouched starter line once
        // the page holds anything else (1.7.3); the canvas keeps it to type in.
        this.sent = JSON.stringify(withoutStarter(this.main.doc));
        // valid: whether the Document passes the Framework's check; a host keeps nothing that does not.
        const valid = this.main.valid;
        this.sfEmit("change", {document: JSON.parse(this.sent), reason: event.reason, scope: event.scope, part: event.part ?? "", valid, ...(valid ? {} : {invalid: this.invalidReason})});
        // With a document port the page's language is saved as a draft; the
        // template belongs to the site level, which this port does not write.
        // A Document that fails the check is never written as a draft.
        // A part opened at its level (port 1.1.0) is saved there, into that level's own value;
        // the page's value does not change.
        const level = this.levelPart;
        if (level && this.model === this.main && this.main.currentPart()?.id === level.id) {
            if (!valid) return;
            const value = level.session.valueOf(this.documentLanguage);
            const region = findArea(JSON.parse(this.sent), level.name);
            const next = value && region ? putArea(value, region) : null;
            if (next) level.session.edit(this.documentLanguage, next);
            return;
        }
        if (valid && this.documentSession && this.model === this.main && event.scope !== "template") this.documentSession.edit(this.documentLanguage, JSON.parse(this.sent));
    }

    /**
     * mode-change {mode, part} (1.16.0, ui-mail's order msg-94766deb): the
     * host hears when the site template becomes the part edited, or the page
     * again, without reading the editor's markup. Only on a change; the
     * editor starts in page. Heard after the render that draws the mode,
     * so the root class agrees when a listener reads it (desk note, round 2).
     */
    noteMode() {
        const mode = this.main.templateEditing ? "template" : "page";
        if (mode === (this.lastMode ?? "page")) return;
        this.lastMode = mode;
        this.sfEmit("mode-change", {mode, part: this.main.currentPart()?.name ?? ""});
    }

    /**
     * The side panels a person closed on a wide screen (1.8.1, owner test
     * 2026-12-10): kept for this browser under sf-editor/panels, whatever the
     * page, so the working area stays as wide as they left it.
     */
    readPanels() {
        const stored = globalThis.SF?.Preferences?.read?.("sf-editor/panels");
        this.closedPanels = {left: stored?.left === true, right: stored?.right === true};
    }

    /** Opens or closes a side panel (left, right, or both when side is omitted: closes both if either is open). */
    togglePanels(side) {
        const closed = this.closedPanels ?? {left: false, right: false};
        const next = side ? {...closed, [side]: !closed[side]} : (closed.left && closed.right ? {left: false, right: false} : {left: true, right: true});
        this.closedPanels = next;
        globalThis.SF?.Preferences?.write?.("sf-editor/panels", next);
        this.refresh();
        this.afterDraw(() => this.placeOverlays?.());
        this.say(this.sfWord(next.left && next.right ? "panels-closed" : !next.left && !next.right ? "panels-open" : side && next[side] ? "panel-closed" : "panel-open"));
    }

    readPreferences() {
        const key = this.preferencesKey ? `sf-editor/${this.preferencesKey}` : "";
        const stored = key ? globalThis.SF?.Preferences?.read?.(key) : null;
        if (isPlainObject(stored)) {
            this.recent = Array.isArray(stored.recent) ? stored.recent.map(String) : [];
            this.favourites = Array.isArray(stored.favourites) ? stored.favourites.map(String) : [];
            this.hintSeen = stored.hint_seen === true;
        }
    }

    writePreferences() {
        const key = this.preferencesKey ? `sf-editor/${this.preferencesKey}` : "";
        if (key) globalThis.SF?.Preferences?.write?.(key, {recent: this.recent, favourites: this.favourites, ...(this.hintSeen ? {hint_seen: true} : {})});
    }

    refresh() {
        this.requestComponentUpdate("state");
    }

    afterDraw(callback) {
        this.pendingAfterDraw.push(callback);
    }

    // ------------------------------------------------------------ the canvas

    get pageElement() {
        return this.querySelector(".sf-editor-page");
    }

    get canvasElement() {
        return this.querySelector(".sf-editor-canvas");
    }

    blockElement(id) {
        return id ? this.pageElement?.querySelector(`[${ID}="${cssEscape(id)}"]`) ?? null : null;
    }

    /** Draws the page again: the Framework's renderers over the Document as the chosen screen shows it. */
    async redraw() {
        const page = this.pageElement;
        this.refresh();
        if (!page) return;
        const token = ++this.drawToken;
        const drawn = this.model.pageMark;
        this.codeCache.clear();
        const typing = this.model.typing ? {...this.model.typing, at: this.session ? this.caretOffset() : "end"} : null;
        // A field typed in place keeps its caret across the draw.
        this.pendingField ??= this.fieldCaret();
        const inputs = this.fieldInputs;
        this.finishSession(false);
        const canvas = this.model.canvasDocument(this.breakpoint);
        const hidden = canvas.hidden;
        const document = canvas.document;
        let result;
        let unfinished = this.unfinished ?? [];
        let unpreviewed = this.unpreviewed ?? [];
        try {
            // The canvas stands inside the editor's own page, which has its own
            // main landmark: the Document's layout.page and a main region are
            // drawn embedded, as <div data-sf-composition-landmark="main">
            // (Composition render options.embedded, SIMAI Framework pair
            // ui-0c23f6a0af12, ui-source #60). A pair before it ignores the
            // option. The HTML a site prints (toHTML) keeps the landmarks.
            const draw = (doc) => Composition.render(doc, {
                registry: this.model.canvasRegistry,
                preview: true,
                // A block of an unknown type, or a preserved foreign one, is drawn
                // as the Framework's plate (render options.unknown, G-32) and the
                // rest of the page with it.
                // Drawn for editing (the block standard, core.runtime 1.81.0):
                // the renderers mark the fields typed in place, the list items,
                // the tables and the places; a core before it ignores the option.
                options: {embedded: true, unknown: "placeholder", editing: true, editorManifests: this.model.editorManifests},
                // A media reference (media:<id>) is drawn from the host's
                // address for it (Composition render option media, pair
                // ui-4f5678e8c0ed); one the host does not know is drawn as the
                // block's placeholder, the page all the same.
                media: (ref) => this.mediaUrl(ref),
                resolveBinding: (binding, context) => this.previewBinding(binding, context),
            });
            result = await draw(document);
            // Refused only for values not filled yet (a picture with no file):
            // the canvas draws a copy without them, the block as its
            // placeholder, so it can be chosen and filled. The page stays
            // invalid and Save stays off with the reason; nothing turns read-only.
            const lenient = !result.html ? withoutValueProblems(document, result.diagnostics) : null;
            if (lenient) {
                const again = await draw(lenient);
                if (again.html) result = again;
            }
            // Still refused: each block the check points into is put aside as an
            // unfinished plate, the rest of the page drawn and editable (1.8.1).
            // A few rounds, since a block put aside can let the check reach the next.
            unfinished = [];
            let current = lenient ?? document;
            for (let round = 0; !result.html && round < 5; round += 1) {
                const isolated = isolateInvalid(current, result.diagnostics);
                if (!isolated) break;
                unfinished.push(...isolated.ids);
                current = isolated.document;
                const again = await draw(current);
                if (again.html) {
                    // The page is drawn; the diagnostics that put blocks aside are kept for the save line.
                    result = {...again, diagnostics: [...(again.diagnostics ?? [])]};
                    break;
                }
                result = again;
            }
            // Drawn, but a block the render could not draw (a diagram with no
            // renderer on this site) left out: it stands as a plate too, so it
            // can still be chosen, moved and removed.
            const missing = result.html ? (result.diagnostics ?? []).filter((entry) => entry.code === "renderer_unavailable" && entry.node && !result.html.includes(`data-sf-composition-id="${entry.node}"`)) : [];
            const aside = missing.length ? isolateInvalid(current, missing.map((entry) => ({...entry, path: `node:${entry.node}`}))) : null;
            unpreviewed = [];
            if (aside) {
                const again = await draw(aside.document);
                if (again.html) {
                    result = again;
                    unpreviewed = aside.ids;
                }
            }
        } catch (error) {
            result = {html: "", diagnostics: [{code: "render_failed", message: String(error?.message ?? error)}]};
        }
        if (token !== this.drawToken || !page.isConnected) return;
        // A letter came into a field while the page was being drawn: this
        // drawing has the text before it, so the page is drawn once more
        // (1.17.2, a host that sets its renderers while a person types).
        if (this.fieldInputs !== inputs) {
            this.pendingField = null;
            return this.redraw();
        }
        // Kept only by the draw that lands: a later draw overtaken here would
        // otherwise clear the plates the landing one put aside (1.12.0).
        this.unfinished = unfinished;
        this.unpreviewed = unpreviewed;
        page.innerHTML = result.html;
        this.drawnMark = drawn;
        page.dataset.sfEditorDrawn = "true";
        for (const [name, value] of Object.entries(isPlainObject(this.model.theme?.attributes) ? this.model.theme.attributes : {})) {
            if (/^(?:data-[a-z0-9-]+|class|lang|dir)$/u.test(name)) page.setAttribute(name, String(value));
        }
        this.diagnostics = result.diagnostics ?? [];
        // A Document the render refuses draws nothing at all: the editor names
        // the refusal and keeps the page read-only, so nothing typed on an
        // empty canvas is saved over the stored page.
        const refused = !result.html && this.diagnostics.length ? this.diagnostics[0] : null;
        const wasRefused = Boolean(this.renderRefused);
        this.renderRefused = refused;
        if (Boolean(refused) !== wasRefused) {
            this.applyReadOnly();
            this.refresh();
        }
        // A page with its own main landmark keeps its landmarks top level: the canvas around it is then no region.
        // Drawn embedded, that main is <div data-sf-composition-landmark="main">: the page still has one.
        const landmarks = Boolean(page.querySelector('main, [role="main"], [data-sf-composition-landmark="main"]'));
        if (landmarks !== this.pageLandmarks) {
            this.pageLandmarks = landmarks;
            this.refresh();
        }
        this.decorate(hidden);
        this.placeMarks();
        this.wireFields();
        // A field drawn inside an element that draws itself a moment later
        // (a button's words in sf-button's text slot, core.runtime 1.89.0)
        // is made typeable once it stands.
        for (const name of new Set([...page.querySelectorAll(":not(:defined)")].map((element) => element.localName))) {
            customElements.whenDefined(name).then(() => requestAnimationFrame(() => this.pageElement === page && this.wireFields()));
        }
        requestAnimationFrame(() => this.pageElement === page && this.wireFields());
        this.placeOverlays();
        if (this.pendingField) {
            const {id, path, at} = this.pendingField;
            this.pendingField = null;
            // The page's scripts draw the new field once more (the Framework's
            // highlighter moves a code block's <pre> into its frame), and a
            // moved field loses the focus to the page: it is held as after a letter.
            if (this.focusField(id, path, at)) {
                const element = this.ownerDocument.activeElement?.closest?.("[data-sf-editor-field]");
                if (element) {
                    this.fieldTyped = {phase: "typed", element, at: this.fieldCaret()?.at ?? at, text: element.textContent, until: performance.now() + CARET_HOLD};
                    this.watchFieldCaret();
                }
            }
        }
        if (typing && this.model.typing && typing.id === this.model.typing.id) this.activate(typing.id, typing.at);
        else if (this.model.typing) this.activate(this.model.typing.id, "end");
        const waiting = this.pendingAfterDraw.splice(0);
        for (const callback of waiting) callback();
    }

    /**
     * A dimmed part's chip never lies over the part's text (1.17.2): where
     * its corner is taken (a phone, a one-line menu) the chip stands under
     * the text, at the same end, and the part is that much taller while the
     * page is edited. Measured again when the canvas changes its width.
     */
    placeMarks() {
        for (const mark of this.pageElement?.querySelectorAll(".sf-editor-locked > .sf-editor-lock-mark") ?? []) {
            const part = mark.parentElement;
            if (!PART_LOCKS.has(part.dataset.sfEditorLock)) continue;
            if (mark.dataset.sfEditorUnder !== undefined) {
                part.style.paddingBlockEnd = mark.dataset.sfEditorUnder;
                delete mark.dataset.sfEditorUnder;
            }
            const rect = mark.getBoundingClientRect();
            if (!rect.width || !this.textRects(rect).length) continue;
            const own = part.style.paddingBlockEnd;
            const padding = getComputedStyle(part).paddingBlockEnd;
            mark.dataset.sfEditorUnder = own;
            part.style.paddingBlockEnd = `calc(${padding} + ${mark.offsetHeight}px + var(--sf-space-1\\/3))`;
        }
    }

    /** What only editing needs on the drawn page: locks, faded hidden blocks, empty places, placeholders. */
    decorate(hidden) {
        const page = this.pageElement;
        this.spaceFlush(page);
        for (const element of page.querySelectorAll(`[${ID}]`)) {
            const id = element.getAttribute(ID);
            const at = this.model.place(id);
            if (!at) continue;
            element.classList.add("sf-editor-node");
            // A locked part is dimmed with a lock once, at its outermost element; the
            // frame of a page with a template (the regions) and a container that
            // holds an open place (an author's text area) only say why on a press.
            const lock = this.model.lockOf(id);
            // Read only locks every part: nothing is dimmed, the bar says it once.
            if (lock && lock !== "read-only") {
                element.dataset.sfEditorLock = lock;
                // Inactive for this person: said so, and its dimmed text is not
                // held to the contrast of what can be changed (WCAG 1.4.3).
                element.setAttribute("aria-disabled", "true");
                const marked = element.parentElement?.closest(".sf-editor-locked");
                const open = [...element.querySelectorAll(`[${ID}]`)].some((inner) => !this.model.lockOf(inner.getAttribute(ID)));
                if (this.model.scopeOf(id) !== "frame" && !open && marked?.dataset.sfEditorLock !== lock) {
                    element.classList.add("sf-editor-locked");
                    // A chip in the part's corner: a span (an sf-icon's own
                    // display would put it on a line of its own), the lock and
                    // the word for why.
                    const mark = this.ownerDocument.createElement("span");
                    mark.className = "sf-editor-lock-mark";
                    mark.setAttribute("aria-hidden", "true");
                    const icon = this.ownerDocument.createElement("sf-icon");
                    icon.setAttribute("icon", "lock");
                    icon.setAttribute("size", "1/3");
                    const words = this.ownerDocument.createElement("span");
                    // A part says its name (and where it comes from), not a lock word.
                    const part = PART_LOCKS.has(lock) ? this.model.partAt(id) : null;
                    if (part?.id === id) {
                        icon.setAttribute("icon", lock === "part" ? "edit" : "lock");
                        words.textContent = [this.partName(part), this.partOrigin(part)].filter(Boolean).join(" · ");
                    } else words.textContent = this.sfWord(`lock-mark-${lock}`);
                    mark.append(icon, words);
                    element.append(mark);
                }
            }
            // Another editor's block: a plate with a lock and the word for why;
            // it is chosen, moved and deleted, never edited here.
            if (!lock && this.model.isForeign(id) && !element.querySelector(":scope > .sf-editor-lock-mark")) {
                element.dataset.sfEditorForeign = "";
                element.title = this.sfWord("foreign-note");
                const mark = this.ownerDocument.createElement("span");
                mark.className = "sf-editor-lock-mark";
                mark.setAttribute("aria-hidden", "true");
                const icon = this.ownerDocument.createElement("sf-icon");
                icon.setAttribute("icon", "lock");
                icon.setAttribute("size", "1/3");
                const words = this.ownerDocument.createElement("span");
                words.textContent = this.sfWord("lock-mark-foreign");
                mark.append(icon, words);
                element.append(mark);
            }
            // A block put aside because it fails the check: the plate says it is not filled yet.
            const unpreviewed = this.unpreviewed?.includes(id);
            const putAside = Boolean((unpreviewed || this.unfinished?.includes(id)) && !element.querySelector(":scope > .sf-editor-lock-mark"));
            if (putAside) {
                element.dataset.sfEditorUnfinished = "";
                element.title = this.sfWord(unpreviewed ? "unpreviewed-note" : "unfinished-note");
                // The plate names the block, not the stand-in type it is drawn as.
                const real = locate(this.model.doc.root, id)?.node;
                if (real) element.textContent = this.typeLabel(real.type);
                const mark = this.ownerDocument.createElement("span");
                mark.className = "sf-editor-lock-mark";
                mark.setAttribute("aria-hidden", "true");
                const icon = this.ownerDocument.createElement("sf-icon");
                icon.setAttribute("icon", unpreviewed ? "visibility_off" : "edit");
                icon.setAttribute("size", "1/3");
                const words = this.ownerDocument.createElement("span");
                words.textContent = this.sfWord(unpreviewed ? "mark-unpreviewed" : "mark-unfinished");
                mark.append(icon, words);
                element.append(mark);
            }
            // A block the site does not print (printedTypes): kept and marked, the plate says why.
            // A put-aside block keeps both chips, this one under the other.
            if (!lock && this.model.unprinted(id) && (putAside || !element.querySelector(":scope > .sf-editor-lock-mark"))) {
                element.dataset.sfEditorUnprinted = "";
                element.title = putAside ? `${element.title} ${this.sfWord("unprinted-note")}` : this.sfWord("unprinted-note");
                const mark = this.ownerDocument.createElement("span");
                mark.className = putAside ? "sf-editor-lock-mark sf-editor-lock-mark-second" : "sf-editor-lock-mark";
                mark.setAttribute("aria-hidden", "true");
                const icon = this.ownerDocument.createElement("sf-icon");
                icon.setAttribute("icon", "visibility_off");
                icon.setAttribute("size", "1/3");
                const words = this.ownerDocument.createElement("span");
                words.textContent = this.sfWord("mark-unprinted");
                mark.append(icon, words);
                element.append(mark);
            }
            if (this.offending?.includes(id)) element.classList.add("sf-editor-offending");
            if (!lock && !this.model.isForeign(id)) this.markEmptyMedia(element, id);
            if (hidden.has(id)) {
                element.classList.add("sf-editor-hidden-here");
                element.dataset.sfEditorHidden = this.sfWord("hidden-here");
            }
            const node = this.model.textNode(id);
            if (node && TEXT_TAGS.has(node.type) && !element.textContent.trim()) {
                element.dataset.placeholder = this.sfWord(node.type === "content.heading" ? "heading-placeholder" : "text-placeholder");
                // S3 (owner 2026-12-11): an empty line not typed in says how to
                // start; a press gives the caret at once, a paragraph whose
                // type changes later through conversion.
                if (node.type === "content.paragraph") element.dataset.placeholderStart = this.sfWord("start-line");
            }
            // A table's caption, empty, is named: it is no row (owner 2026-12-12).
            for (const caption of element.querySelectorAll(":scope > table > caption")) caption.dataset.placeholder = this.sfWord("caption-placeholder");
            if (id.includes(":")) element.classList.add("sf-editor-part");
            const own = locate(this.model.doc.root, id)?.node;
            if (own && !lock) this.drawEmptyPlaces(own, element);
        }
        // Last, once every empty place stands: a block that still draws nothing.
        for (const element of page.querySelectorAll(`[${ID}]`)) {
            const id = element.getAttribute(ID);
            if (id === this.model.doc.root.id || this.model.lockOf(id) || element.hasAttribute("data-sf-editor-unfinished")) continue;
            this.markBlank(element, id);
        }
    }

    /**
     * The empty places of a block: an empty text area or region, and an empty
     * named place that declares its prompt (empty_key), such as a split
     * hero's picture. Each says what it takes and is its own +; it stands in
     * the renderer's element for that place (data-sf-composition-slot) when
     * there is one, else at the end of the block.
     */
    drawEmptyPlaces(node, element) {
        const manifest = this.model.manifestOf(node.type);
        if (!manifest || isComposed(manifest) || this.model.placeLock(node.id)) return;
        for (const [slot, rule] of Object.entries(manifest.slots ?? {})) {
            if (node.slots?.[slot]?.length) continue;
            // A place that takes nothing (the block standard's accepts: "none") is never offered.
            if (rule?.accepts === "none") continue;
            // An empty page (nothing at all) starts as the empty page's own line (S3).
            const page = node.type === "layout.page" && slot === "default" && node.id === this.model.doc.root.id;
            const container = page || (["layout.area", "layout.region"].includes(node.type) && slot === "default");
            const marked = [...element.querySelectorAll(`[data-sf-composition-slot="${cssEscape(slot)}"]`)]
                .find((candidate) => candidate.closest(`[${ID}]`) === element);
            // Nested places (E4): a place the renderer marks where it stands is offered there, empty_key or not.
            if (!container && !rule?.empty_key && !marked) continue;
            // A text block's optional place (a list item's nested blocks) is
            // not offered: what goes inside a text is added from the text, and
            // a place under every item made a list three times as tall and
            // took the press that chooses it (desk return R2, 1.10.0).
            if (!container && !rule?.empty_key && !(Number(rule?.min) > 0) && this.model.typesOnCanvas(node.id)) continue;
            const holder = marked ?? element;
            const place = this.ownerDocument.createElement("div");
            place.className = "sf-editor-empty";
            place.dataset.sfEditorEmpty = node.id;
            place.dataset.sfEditorSlot = slot;
            const words = this.ownerDocument.createElement("span");
            if (container && !rule?.empty_key && (page || this.model.accepts(node.id, slot, "content.paragraph"))) {
                // An empty section or column: the plain start line (S3).
                place.dataset.sfEditorStart = page ? "page" : "";
                words.textContent = this.sfWord("start-line");
                place.append(words);
            } else {
                const plus = this.ownerDocument.createElement("sf-icon");
                plus.setAttribute("icon", "add");
                plus.setAttribute("size", "1/2");
                plus.setAttribute("aria-hidden", "true");
                words.textContent = this.word(rule?.empty_key ?? "empty-place");
                place.append(plus, words);
            }
            holder.append(place);
        }
    }

    /** Preview data for a binding: the host's source port, or demo data of its shape; a state the person chose to look at wins. */
    async previewBinding(binding, {node, shape, settings} = {}) {
        const state = this.dataState.get(node?.id);
        if (state === "loading") return undefined;
        if (state === "error") throw new Error(this.sfWord("state-error-text"));
        if (state === "empty") return Composition.DATA_SHAPES[shape]?.list ? {[Composition.DATA_SHAPES[shape].list]: []} : null;
        const port = this.sourcePort();
        if (port && binding?.ref) {
            try {
                return await port.resolveBinding(binding, {shape, settings});
            } catch {
                return Composition.demoData(shape);
            }
        }
        return Composition.demoData(shape);
    }

    sourcePort() {
        const port = this.sfPort;
        if (!port || ["sources", "fields", "preview"].some((name) => typeof port[name] !== "function")) return null;
        if (this.wrappedPort?.from !== port) this.wrappedPort = {from: port, port: Composition.createSourcePort(port)};
        return this.wrappedPort.port;
    }

    onPortConnected() {
        this.dataCache.clear();
        this.redraw();
    }

    /**
     * connect-port {port}: a simai.document-port (1.0.2) is the storage of the
     * page and is kept beside the source port; any other port is the
     * Framework's base action as before (the Composition source port).
     */
    connectPort(params) {
        const port = params && typeof params === "object" && params.port && typeof params.port === "object" ? params.port : params;
        if (isDocumentPort(port)) return this.connectDocumentPort(port);
        return super.connectPort(params);
    }

    connectDocumentPort(port) {
        this.dropLevel();
        this.levelRefused = new Map();
        this.documentSession?.close();
        const session = new DocumentSession(port);
        this.documentSession = session;
        this.portView = null;
        session.subscribe((event) => {
            if (this.documentSession === session) this.onDocumentSession(event);
        });
        session.load();
        return applied();
    }

    /** The document port's port, or null. */
    get documentPort() {
        return this.documentSession?.port ?? null;
    }

    /** Read-only: the readonly setting, or a port that does not let this reader write the language. */
    get isReadOnly() {
        return this.writeRefused || Boolean(this.renderRefused);
    }

    /** The reader may not write: the readonly setting, or a port that does not let this reader write the language. */
    get writeRefused() {
        if (this.readonly === true || this.hasAttribute("readonly")) return true;
        const session = this.documentSession;
        if (session?.element && !session.canWrite(this.documentLanguage)) return true;
        return false;
    }

    /** Whether the Document passes the Framework's check: a host saves nothing while it does not. */
    get valid() {
        return this.main.valid && !this.renderRefused;
    }

    /**
     * Why the page cannot be saved now, in plain words, or "" when it can:
     * the first problem the check finds. A value not filled in names the
     * block and the field (a picture without its file); anything else
     * names the check's code. A host puts it on its Save button.
     */
    get invalidReason() {
        const first = this.main.diagnostics()[0];
        if (!first) return this.renderRefused ? this.sfWord("invalid-reason", {vars: {code: this.renderRefused.code ?? ""}}) : "";
        if (isValueProblem(first)) {
            const {node, key} = this.main.atPath(first.path);
            const field = node && key ? this.main.fields(node.id).find((entry) => entry.target === key || entry.key === key) : null;
            const block = node ? this.typeLabel(node.type) : "";
            // A field with no name in the panel (code, a formula's source,
            // typed in place) is the block's own text: «the block is empty»,
            // never its data key (owner remark 7, 2026-12-12).
            if (!field) return this.sfWord("invalid-reason-empty", {vars: {block}});
            return this.sfWord("invalid-reason-value", {vars: {block, field: this.word(field.label_key)}});
        }
        return this.sfWord("invalid-reason", {vars: {code: first.code}});
    }

    /**
     * The plain words for a refused change: a part that lives only in its
     * own block (a list item, a tab, a step) names that block; any other
     * refusal its reason word.
     */
    refusalText(result) {
        const parent = (result?.diagnostics ?? []).find((entry) => entry.code === "content_parent_invalid");
        if (parent) {
            const type = /\b([a-z]+\.[a-z-]+)\s*$/u.exec(String(parent.message ?? ""))?.[1];
            return this.sfWord("refused-item-parent", {vars: {parent: type ? this.typeLabel(type) : ""}});
        }
        return this.sfWord(`refused-${result?.reason}`);
    }

    /** The page's language when the element has it, else the main language (the first). */
    pickLanguage(languages) {
        const page = String(this.locale || "").toLowerCase();
        return languages.find((tag) => tag.toLowerCase() === page)
            ?? languages.find((tag) => tag.toLowerCase().split("-")[0] === page.split("-")[0])
            ?? languages[0] ?? page;
    }

    onDocumentSession({type, session}) {
        if (type === "loaded" || type === "taken") {
            if (type === "loaded") this.documentLanguage = this.pickLanguage(session.languages);
            // A language without a value starts from the empty page, a valid one.
            const value = session.shownOf(this.documentLanguage) ?? emptyPortDocument(session.element?.target?.ref, this.documentLanguage);
            this.finishSession(false);
            this.main.setDocument(value, {ref: session.element?.target?.ref, language: this.documentLanguage});
            this.builder = null;
            this.model = this.main;
            this.sent = JSON.stringify(this.main.doc);
            this.adopted = this.document;
            this.seen.readOnly = undefined;
            this.adopt();
            this.redraw();
            if (type === "taken" && !this.restoring) this.say(this.sfWord("save-taken"));
            return;
        }
        this.markRefusal(session);
        // An open history follows each saved draft.
        if (session.state === "ready" && this.portView?.list && !this.portView.busy && session.revision !== this.portView.listedAt) {
            this.portView = {...this.portView, listedAt: session.revision};
            this.openPortHistory();
        }
        this.requestComponentUpdate?.("state");
    }

    /**
     * A refused save shows the block the storage points at (owner
     * 2026-12-10): it is outlined, chosen and brought into view, and the
     * save line names it. The storage's own text (message) is never shown.
     */
    markRefusal(session) {
        const before = (this.offending ?? []).join(" ");
        this.offending = [];
        if (session.state === "refused") {
            const language = String(this.documentLanguage ?? "").toLowerCase();
            for (const entry of session.refusal?.data?.diagnostics ?? []) {
                if (entry?.language && String(entry.language).toLowerCase() !== language) continue;
                const id = this.main.blockAtPortPath(entry?.path);
                if (id && !this.offending.includes(id)) this.offending.push(id);
            }
        }
        if (this.offending.join(" ") === before) return;
        // While text is being typed the outline changes in place: no redraw,
        // no choice, so the caret and the typing stay (desk return R2).
        if (this.session) {
            for (const id of new Set([...before.split(" ").filter(Boolean), ...this.offending])) {
                this.blockElement(id)?.classList.toggle("sf-editor-offending", this.offending.includes(id));
            }
            return;
        }
        this.redraw();
        const first = this.offending[0];
        if (!first || this.model !== this.main) return;
        this.choose(first);
        this.afterDraw(() => this.blockElement(first)?.scrollIntoView?.({block: "nearest", inline: "nearest"}));
    }

    /** A storage reason in plain words; a code of the host's own is one general word. */
    reasonText(reason) {
        const key = `reason-${reason}`;
        // Asked by the dictionary first: a host's own code is no lost word (1.17.2).
        return this.sfWord([en, ru].some((dictionary) => dictionary.runtime?.[key]) ? key : "reason-other");
    }

    /**
     * Publish and History (owner 2026-12-10): pressed in the page panel. A
     * port that announces publish or history gets its own intents from the
     * editor and the answer is shown in the panel; otherwise the host hears
     * page-action as before (a host never gets both).
     */
    pageAction(name) {
        const session = this.documentSession;
        if (name === "publish" && session?.canPublish) return this.publishThroughPort();
        if (name === "history" && session?.hasHistory) {
            this.setPortState({note: "", tone: ""});
            return this.openPortHistory();
        }
        this.sfEmit("page-action", {action: name});
        return null;
    }

    /** Where the panel's publish and history stand: {busy, note, tone, list}. */
    get portState() {
        return this.portView ?? {busy: "", note: "", tone: "", list: null};
    }

    setPortState(next) {
        this.portView = {...this.portState, ...next};
        this.requestComponentUpdate?.("state");
    }

    /** The answer of a port action in plain words, or "" when it was applied. */
    portAnswerText(answer, deniedKey) {
        if (answer?.answer === "applied") return "";
        const reason = answer?.reason ?? "";
        if (reason === "access-denied") return this.sfWord("port-failed", {vars: {reason: this.sfWord(deniedKey)}});
        return this.sfWord("port-failed", {vars: {reason: this.reasonText(reason || "storage-unavailable")}});
    }

    async publishThroughPort() {
        const session = this.documentSession;
        if (!session || this.portState.busy) return null;
        this.setPortState({busy: "publish", note: "", tone: ""});
        // What is typed is saved first: only a stored revision is published.
        if (session.pending && !session.flight) await session.save();
        // Another page was opened meanwhile: its panel says nothing of this one.
        if (this.documentSession !== session) return null;
        if (!session.settled) {
            this.setPortState({busy: "", note: this.sfWord("port-unsaved"), tone: "error"});
            return null;
        }
        const answer = await session.publish();
        if (this.documentSession !== session) return answer;
        const failed = this.portAnswerText(answer, "reason-publish-denied");
        this.setPortState({busy: "", note: failed || this.sfWord("port-published"), tone: failed ? "error" : ""});
        this.say(failed || this.sfWord("port-published"), {tone: failed ? "error" : ""});
        if (!failed && this.portState.list) await this.openPortHistory();
        return answer;
    }

    async openPortHistory({more = false} = {}) {
        const session = this.documentSession;
        if (!session) return null;
        const list = this.portState.list;
        // The word of the action before (published, restored) stays in sight.
        this.setPortState({busy: "history"});
        const before = more && list?.drafts?.length ? list.drafts[list.drafts.length - 1].revision : undefined;
        const beforePublication = more && list?.publications?.length ? list.publications[list.publications.length - 1].id : undefined;
        const answer = await session.history({before, beforePublication});
        if (this.documentSession !== session) return answer;
        const failed = this.portAnswerText(answer, "reason-access-denied");
        if (failed) {
            this.setPortState({busy: "", note: failed, tone: "error"});
            return answer;
        }
        const data = answer.data ?? {};
        const drafts = Array.isArray(data.drafts) ? data.drafts : [];
        const publications = Array.isArray(data.publications) ? data.publications : [];
        this.setPortState({busy: "", listedAt: session.revision, list: {
            drafts: more && list ? [...list.drafts, ...drafts] : drafts,
            publications: more && list ? [...list.publications, ...publications] : publications,
            more: {drafts: Boolean(data.more?.drafts), publications: Boolean(data.more?.publications)},
        }});
        return answer;
    }

    closePortHistory() {
        this.setPortState({list: null, note: "", tone: ""});
    }

    async restoreThroughPort(revision) {
        const session = this.documentSession;
        if (!session || this.portState.busy) return null;
        this.setPortState({busy: `restore:${revision}`, note: "", tone: ""});
        if (session.pending && !session.flight) await session.save();
        if (this.documentSession !== session) return null;
        this.restoring = true;
        const answer = await session.restore(revision);
        this.restoring = false;
        if (this.documentSession !== session) return answer;
        const failed = session.settled || answer.answer !== "refused" ? this.portAnswerText(answer, "reason-access-denied") : this.sfWord("port-unsaved");
        const done = this.sfWord("port-restored", {vars: {at: this.portTime(this.portState.list?.drafts?.find((entry) => entry.revision === revision)?.at)}});
        this.setPortState({busy: "", note: failed || done, tone: failed ? "error" : ""});
        this.say(failed || done, {tone: failed ? "error" : ""});
        if (!failed) await this.openPortHistory();
        return answer;
    }

    async rollbackThroughPort(publication) {
        const session = this.documentSession;
        if (!session || this.portState.busy) return null;
        this.setPortState({busy: `rollback:${publication}`, note: "", tone: ""});
        const answer = await session.rollback(publication);
        if (this.documentSession !== session) return answer;
        const failed = this.portAnswerText(answer, "reason-publish-denied");
        this.setPortState({busy: "", note: failed || this.sfWord("port-republished"), tone: failed ? "error" : ""});
        this.say(failed || this.sfWord("port-republished"), {tone: failed ? "error" : ""});
        if (!failed) await this.openPortHistory();
        return answer;
    }

    /** A port time (ISO) in the page's language, short. */
    portTime(at) {
        const date = at ? new Date(at) : null;
        if (!date || Number.isNaN(date.getTime())) return "";
        try {
            return new Intl.DateTimeFormat(this.documentLanguage || undefined, {dateStyle: "medium", timeStyle: "short"}).format(date);
        } catch {
            return date.toISOString();
        }
    }

    /** What the save line says, or null without a document port. */
    saveStatus() {
        // While a part is edited at its level, the line speaks of that level's saves.
        const session = this.levelPart?.session ?? this.documentSession;
        if (!session) return null;
        const reason = session.reason;
        const key = {
            idle: "save-loading", loading: "save-loading", ready: "save-saved", pending: "save-pending", saving: "save-saving",
            conflict: "save-conflict", unavailable: "save-unavailable", failed: "save-load-failed",
        }[session.state] ?? (reason === "session-expired" ? "save-expired" : "save-refused");
        const reasonWord = reason ? this.reasonText(reason) : "";
        const block = key === "save-refused" && this.offending?.length ? this.main.node(this.offending[0]) : null;
        return {
            state: session.state,
            reason,
            text: block ? this.sfWord("save-refused-block", {vars: {reason: reasonWord, block: this.typeLabel(block.type)}}) : this.sfWord(key, {vars: {reason: reasonWord}}),
            // «Сохранить ещё раз» after a refusal, and when the storage is unavailable (1.16.3):
            // the person need not wait out the host's retry_after.
            retry: ["refused", "unavailable"].includes(session.state) && Boolean(session.pending),
            readOnly: this.isReadOnly,
            conflict: session.state === "conflict",
        };
    }

    // The save line's buttons act on the session it speaks of: the part's
    // level while a part is edited there (port 1.1.0), else the page.
    keepMine() {
        return (this.levelPart?.session ?? this.documentSession)?.keepMine();
    }

    takeTheirs() {
        const level = this.levelPart;
        if (!level) return this.documentSession?.takeTheirs();
        if (!level.session.takeTheirs()) return false;
        // The part shows what its level holds now; the rest of the page stays.
        const value = level.session.valueOf(this.documentLanguage);
        const from = value ? findArea(value, level.name) : null;
        const shown = structuredClone(this.main.doc);
        const into = findArea(shown, level.name);
        if (from && into) {
            into.props = structuredClone(from.props ?? {});
            into.slots = structuredClone(from.slots ?? {});
            this.finishSession(false);
            this.main.setDocument(shown, {same: true});
            this.main.setPart(level.id);
            this.sent = JSON.stringify(this.main.doc);
            this.redraw();
        }
        this.say(this.sfWord("save-taken"));
        return true;
    }

    retrySave() {
        return (this.levelPart?.session ?? this.documentSession)?.retry();
    }

    /** The host's upload, beside the port: {upload(file) -> Promise<answer>, url(ref) -> address}, or null. */
    get mediaHost() {
        const media = this.media;
        return media && typeof media === "object" && typeof media.upload === "function" ? media : null;
    }

    /** The address a media reference is drawn from on the canvas: the host's url(ref), else none. */
    mediaUrl(ref) {
        if (typeof ref !== "string" || !ref.startsWith("media:")) return null;
        try {
            const url = this.media?.url?.(ref);
            return typeof url === "string" && url ? url : null;
        } catch {
            return null;
        }
    }

    /**
     * An empty picture says what to do (owner 2026-12-11, 1.12.0 remark 5):
     * drop a file on it or press to choose one, through the host's upload;
     * with no upload, a press opens the block's settings for its address.
     */
    markEmptyMedia(element, id) {
        // A picture the page brought with no address is put aside as an
        // unfinished plate: the plate itself offers the file (1.12.0).
        const aside = element.hasAttribute("data-sf-editor-unfinished") && this.formOf(id).some((entry) => entry.media && entry.key === "src");
        const figure = aside ? element : [...element.querySelectorAll('[data-sf-media-unresolved="media:unfilled"]'), ...(element.matches('[data-sf-media-unresolved="media:unfilled"]') ? [element] : [])]
            .find((candidate) => candidate.closest(`[${ID}]`) === element);
        if (!figure || figure.querySelector(":scope > .sf-editor-media-empty")) return;
        // No field declared to take media (a file link's address is a plain
        // link in its manifest): the plate still hides the renderer's
        // reference and a press opens the settings.
        const field = this.formOf(id).find((entry) => entry.media) ?? null;
        const upload = Boolean(field && this.mediaHost) && !this.isReadOnly;
        // A picture takes an image; a file link takes any file and is a line,
        // so its plate stands in its words instead of over a frame.
        const image = field?.key === "src";
        if (!image) figure.dataset.sfEditorMediaLine = "";
        const plate = this.ownerDocument.createElement(image ? "div" : "span");
        plate.className = "sf-editor-media-empty";
        plate.dataset.sfEditorMedia = id;
        plate.dataset.sfEditorMediaField = field?.key ?? "";
        const icon = this.ownerDocument.createElement("sf-icon");
        icon.setAttribute("icon", image ? "add_photo_alternate" : "upload_file");
        icon.setAttribute("size", image ? "1" : "1/2");
        icon.setAttribute("aria-hidden", "true");
        const words = this.ownerDocument.createElement("span");
        words.textContent = this.sfWord(`${image ? "media" : "file"}-empty-${upload ? "drop" : "address"}`);
        plate.append(icon, words);
        if (upload) {
            plate.addEventListener("dragover", (event) => {
                if (![...(event.dataTransfer?.types ?? [])].includes("Files")) return;
                event.preventDefault();
                plate.dataset.over = "";
            });
            plate.addEventListener("dragleave", () => delete plate.dataset.over);
            plate.addEventListener("drop", (event) => {
                const file = [...(event.dataTransfer?.files ?? [])].find((entry) => !image || /^image\//u.test(entry.type));
                if (!file) return;
                event.preventDefault();
                delete plate.dataset.over;
                this.choose(id);
                this.uploadInto(field, file, id);
            });
        }
        figure.append(plate);
    }

    /**
     * A block that draws nothing (an empty HTML block, an empty container)
     * would be a line no one sees: it says its name and how to fill it
     * (1.12.0 usability pass). A divider is a line on purpose.
     */
    markBlank(element, id) {
        if (element.tagName === "HR" || element.querySelector("hr, img, svg, video, iframe, input, textarea, select, button, .sf-editor-empty")) return;
        // A Framework part draws itself after the page (a form's fields): not blank.
        if ([...element.querySelectorAll("*")].some((part) => part.localName.includes("-") && part.localName !== "sf-icon")) return;
        if (element.textContent.trim() || element.offsetHeight >= 8) return;
        // A field typed in place is where it is filled: not «fill in the settings».
        if (element.matches("[data-sf-composition-field]") || element.querySelector("[data-sf-composition-field]")) return;
        const type = this.model.node(id)?.type;
        if (!type) return;
        const slots = Object.keys(this.model.manifestOf(type)?.slots ?? {}).length > 0;
        element.dataset.sfEditorBlank = this.sfWord(slots ? "blank-slots" : "blank-fields", {vars: {type: this.typeLabel(type)}});
    }

    /** A press on an empty picture: the file picker through the host's upload, else the block's settings. */
    pickMedia(id, key) {
        this.choose(id);
        const field = this.formOf(id).find((entry) => entry.key === key);
        if (!field || !this.mediaHost || this.isReadOnly) return this.showSettings();
        const input = this.ownerDocument.createElement("input");
        input.type = "file";
        if (key === "src") input.accept = "image/*";
        input.hidden = true;
        // Never inside the editor: its own change event would reach the host
        // as if it were the editor's (the Document changed).
        input.addEventListener("change", (event) => {
            event.stopPropagation();
            const file = input.files?.[0];
            if (file) this.uploadInto(field, file, id);
        });
        input.click();
    }

    /**
     * A file or a picture taken out of its block, the block kept (owner
     * 2026-12-12, study «clearing content»): the field goes back to empty,
     * the block shows its empty plate offering a new file; one undo step.
     */
    clearMedia(field, id = this.model.selected) {
        if (!id || this.isReadOnly) return;
        // Its address back to «not filled», as a new block's: an empty one
        // the block's check refuses (1.12.0).
        const result = this.model.setParam(id, field.key, UNFILLED_MEDIA, this.breakpoint);
        this.say(this.sfWord(result?.ok === false ? `refused-${result.reason}` : "media-cleared"));
        this.redraw();
    }

    /** Whether a file is on its way into this field. */
    isUploading(field) {
        return [...this.uploads].some((run) => run.key === field.key && run.id === (field.blockId ?? this.model.selected) && run.mark === this.model.pageMark);
    }

    /**
     * Uploads a chosen file through the host and puts its media reference into
     * the field it was chosen for: on its own page and screen. When another
     * page stands by the time the host answers, nothing is written or said.
     */
    async uploadInto(field, file, id = field.blockId ?? this.model.selected) {
        const media = this.mediaHost;
        if (!media || !file || !id || this.isReadOnly || !this.isDrawnFor(field)) return;
        const model = this.model;
        const screen = this.breakpoint;
        const run = {key: field.key, id, mark: model.pageMark};
        this.uploads.add(run);
        this.say(this.sfWord("upload-busy"));
        this.refresh();
        let answer;
        try {
            answer = await media.upload(file);
        } catch {
            answer = {answer: "unavailable", reason: "storage-unavailable"};
        }
        this.uploads.delete(run);
        if (model.pageMark !== run.mark || (model !== this.model && model !== this.main)) {
            this.refresh();
            return;
        }
        const ref = answer?.answer === "applied" ? answer.data?.ref : null;
        if (typeof ref === "string" && ref) {
            // A picture the page brought without its other fields (no alt)
            // gets them as a new one starts, so the chosen file is drawn at
            // once; the person fills them after (1.12.0).
            model.completeStart(id);
            const result = model.setParam(id, field.key, ref, screen);
            this.say(this.sfWord(result?.ok === false ? `refused-${result.reason}` : "upload-done"));
        } else {
            const reason = answer?.reason ? this.reasonText(answer.reason) : "";
            this.say(this.sfWord("upload-failed", {vars: {reason}}));
        }
        this.redraw();
    }

    // ------------------------------------------------------------ overlays

    /** The frame and gutter of the hovered block, the frame of the chosen one, placed over the drawn page. */
    placeOverlays() {
        const canvas = this.canvasElement;
        if (!canvas) return;
        const box = canvas.getBoundingClientRect();
        const place = (element, target, pad = 0) => {
            if (!element) return;
            if (!target) {
                element.hidden = true;
                return;
            }
            const rect = target.getBoundingClientRect();
            element.hidden = false;
            Object.assign(element.style, {
                insetBlockStart: `${rect.top - box.top + canvas.scrollTop - pad}px`,
                insetInlineStart: `${(this.isRtl ? box.right - rect.right : rect.left - box.left) + canvas.scrollLeft - pad}px`,
                inlineSize: `${rect.width + pad * 2}px`,
                blockSize: `${rect.height + pad * 2}px`,
            });
        };
        // Typing in a block, or in a field of it (a table's cell), its frame
        // goes: the field's own focus ring says where the person is, as for a
        // paragraph (owner 2026-12-12, 1.12.x remark 1).
        const chosen = this.model.typing || this.fieldFocus ? null : this.blockElement(this.model.selected);
        place(this.querySelector(".sf-editor-chosen"), chosen, 2);
        // The chosen block is marked on the page: what shows only while it
        // is chosen (a table's empty caption) reads it.
        const marked = this.blockElement(this.model.selected);
        for (const element of this.pageElement?.querySelectorAll("[data-sf-editor-chosen]") ?? []) if (element !== marked) delete element.dataset.sfEditorChosen;
        if (marked && !marked.hasAttribute("data-sf-editor-chosen")) marked.dataset.sfEditorChosen = "";
        // The chosen block itself is watched too: its parts (a button) draw
        // after it, and a parameter changes its size where the page keeps its
        // own (owner B11).
        if (this.pageObserver && chosen !== this.watchedChosen) {
            if (this.watchedChosen) this.pageObserver.unobserve(this.watchedChosen);
            this.watchedChosen = chosen;
            if (chosen) this.pageObserver.observe(chosen);
        }
        // Measured while its parts were still drawing (no height yet): placed
        // again in the next frames until it has one, at most twenty.
        cancelAnimationFrame(this.emptyFrame);
        if (chosen && !chosen.getBoundingClientRect().height && (this.emptyTries = (this.emptyTries ?? 0) + 1) <= 20) {
            this.emptyFrame = requestAnimationFrame(() => {
                if (!this.drag) {
                    this.placeOverlays();
                    if (this.canvasElement) this.placeToolbar(this.blockElement(this.chromeBlock()), this.canvasElement, this.canvasElement.getBoundingClientRect());
                }
            });
        } else if (chosen?.getBoundingClientRect().height) this.emptyTries = 0;
        const hover = this.hoverId && this.hoverId !== this.model.selected ? this.blockElement(this.hoverId) : null;
        place(this.querySelector(".sf-editor-hover"), hover, 2);
        const gutter = this.querySelector(".sf-editor-gutter");
        // S4 frame a (owner 2026-12-11): + and the grip stand at the frame of
        // the chosen block, or of the block being typed in; nowhere else.
        if (!this.drag) this.gutterId = this.frameGutter();
        // The grip stays where it was pressed while it is held.
        const gutterTarget = this.blockElement(this.gutterId);
        if (gutter) {
            if (!gutterTarget) gutter.hidden = true;
            else {
                const rect = gutterTarget.getBoundingClientRect();
                gutter.hidden = false;
                // The gap is the gutter's end margin (a space token). Beside the
                // block's start as before; where the canvas has no room there
                // (a narrow window, a phone) above or below the block, in the
                // gap between blocks -- never over the page's text (1.9.0).
                gutter.style.blockSize = "";
                gutter.removeAttribute("data-sf-editor-stack");
                const width = gutter.offsetWidth;
                const height = gutter.offsetHeight;
                const spot = this.gutterSpot(gutterTarget, box);
                gutter.hidden = !spot;
                // Where it stands: placed at once, no glide (desk R3); the
                // floating bar keeps off this box.
                this.gutterBox = spot ? this.spotRect(spot, spot.size ?? {width, height}) : null;
                gutter.toggleAttribute("data-sf-editor-stack", Boolean(spot?.stack));
                gutter.style.setProperty("--sf-editor-stack-step", `${height}px`);
                if (spot) Object.assign(gutter.style, {
                    insetBlockStart: `${(spot.rail ? spot.rail.level : spot.top) - box.top + canvas.scrollTop}px`,
                    insetInlineStart: `${(this.isRtl ? box.right - spot.left - (spot.size?.width ?? width) : spot.left - box.left) + canvas.scrollLeft}px`,
                    blockSize: spot?.rail ? `${spot.rail.size}px` : "",
                });
                if (spot?.rail) gutter.dataset.sfEditorRail = "";
                else delete gutter.dataset.sfEditorRail;
            }
        }
        this.placeToolbar(this.blockElement(this.chromeBlock()), canvas, box);
        this.placeTableBar(canvas, box);
        this.placeItemBar(canvas, box);
        this.placeItemAppend(canvas, box);
        this.placeHint(gutter, gutterTarget, canvas, box);
    }

    /**
     * The chosen block's floating bar: above the block at its end edge, as
     * the prototype has it; below the block when there is no room above (the
     * first block of the page). Hidden while typing or dragging.
     */
    placeToolbar(chosen, canvas, box, retry = 0) {
        const bar = this.querySelector(".sf-editor-toolbar");
        if (!bar || !canvas || !box) return;
        // While the catalogue is open it is the task at hand: the bar steps aside.
        if (!chosen || this.drag || bar.hidden) {
            bar.style.visibility = "hidden";
            return;
        }
        // S4 frame a (owner 2026-12-11): the gear stands beside the block's
        // end at its first line; where there is no room there, above the
        // block at its end, then below it -- never over text (0 of 64 in the
        // S4 study). The gap is a space token.
        const rect = chosen.getBoundingClientRect();
        bar.style.blockSize = "";
        delete bar.dataset.sfEditorRail;
        const height = bar.offsetHeight;
        const width = bar.offsetWidth;
        const gap = this.space("--sf-space-1\\/4");
        const end = this.isRtl ? rect.left : rect.right - width;
        const beside = this.isRtl ? rect.left - width - gap : rect.right + gap;
        // Level with the block's first line, as + and the grip (owner
        // 2026-12-12); on a tall block it sticks to the canvas top while the
        // block passes (a rail, CSS sticky: no jerk on scroll).
        const rail = this.railOf(chosen, bar.querySelector(".sf-editor-gear")?.offsetHeight || height, height, box);
        const top = rail.shown;
        const gutter = this.querySelector(".sf-editor-gutter");
        const avoid = gutter && !gutter.hidden && this.gutterBox ? [this.gutterBox] : [];
        // A text as wide as the canvas (a site header's name) has no room
        // beside it: the gear stands at its end on the same line, where that
        // end is free of text, still level with + and the grip (1.17.2).
        const ownLine = TEXT_TAGS.has(this.model.node(chosen.getAttribute(ID))?.type) && this.firstLineMiddle(chosen) !== null;
        const candidates = [
            {left: beside, top, side: "beside", rail},
            ...(ownLine ? [{left: end, top, side: "line", rail}] : []),
            {left: end, top: rect.top - height - gap, side: "above"},
            {left: end, top: rect.bottom + gap, side: "below"},
        ];
        const size = {width, height};
        const spot = this.freeSpot(candidates, size, box, avoid) ?? this.leastCovered(candidates, size, box, avoid);
        Object.assign(bar.style, {
            visibility: "visible",
            insetBlockStart: `${(spot.rail ? spot.rail.level : spot.top) - box.top + canvas.scrollTop}px`,
            insetInlineStart: `${(this.isRtl ? box.right - spot.left - size.width : spot.left - box.left) + canvas.scrollLeft}px`,
            blockSize: spot.rail ? `${spot.rail.size}px` : "",
        });
        if (spot.rail) bar.dataset.sfEditorRail = "";
        bar.dataset.side = spot.side;
        // The bar's buttons draw after it, and the page can still settle under
        // it (a block leaving typing, a plate's chip): its width can dip and
        // come back within one frame, which the size watcher never reports, and
        // text can move under it. Checked in the next frame and a moment later:
        // placed again when its width changed or it now covers text, at most
        // twice, so a place with no free side never loops.
        // On a rail the bar is as tall as the block: its gear is what shows.
        const shown = () => (bar.dataset.sfEditorRail !== undefined ? bar.querySelector(".sf-editor-gear > *") ?? bar : bar);
        const used = bar.offsetWidth;
        const usedHeight = shown().offsetHeight;
        const check = () => {
            if (!bar.isConnected || bar.style.visibility !== "visible" || retry >= 2) return;
            // The margin column grows when its buttons draw: placed again when it
            // now ends under the canvas edge (desk return R3, 1.9.0 round 2).
            const now = shown().getBoundingClientRect();
            const edge = canvas.getBoundingClientRect();
            const out = now.bottom > edge.bottom + 0.5 || now.top < edge.top - 0.5;
            if (bar.offsetWidth !== used || shown().offsetHeight !== usedHeight || out || (spot.side !== "inside" && this.textRects(now).length)) {
                this.placeToolbar(this.blockElement(this.chromeBlock()), canvas, canvas.getBoundingClientRect(), retry + 1);
            }
        };
        cancelAnimationFrame(this.toolbarFrame);
        clearTimeout(this.toolbarTimer);
        this.toolbarFrame = requestAnimationFrame(check);
        this.toolbarTimer = setTimeout(check, 100);
    }

    /**
     * The block the person works on, which carries the block's buttons: the
     * chosen one, or the one typed in (a field of it edited, a table's cell
     * included). One state for +, the grip and the gear: they show, hide and
     * move together (owner 2026-12-12, 1.12.x remark 2).
     */
    chromeBlock() {
        const typing = this.model.typing?.id;
        const id = typing ? this.model.place(String(typing).split(":")[0])?.node.id : this.model.selected;
        return id && this.blockElement(id) ? id : "";
    }

    /** The block whose frame carries + and the grip: the chrome block, where its place is not locked (nothing to insert or move there). */
    frameGutter() {
        const id = this.chromeBlock();
        return id && !this.model.placeLock(this.model.place(id)?.parent?.id ?? "") ? id : "";
    }


    /** Where a block's gutter can stand: beside its start, else above or below it, never over text; null when nowhere. */
    /**
     * The middle of a block's first line (owner 2026-12-12): of its first
     * text, or of an empty field's first line; null where a picture, a
     * media plate or no text comes first (then the buttons stand at its top).
     */
    firstLineMiddle(target) {
        const doc = this.ownerDocument;
        // An icon's ligature, a hidden part and the lock mark are not text.
        const skip = {acceptNode: (node) => (node.nodeType === Node.ELEMENT_NODE && node.matches("sf-icon, .sf-icon, [hidden], .sf-editor-lock-mark") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)};
        const walker = doc.createTreeWalker(target, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, skip);
        const range = doc.createRange();
        // The topmost line drawn, not the first in the markup: a table's
        // caption comes first and stands under it. The first forty lines.
        let best = null;
        let seen = 0;
        const take = (top, middle) => {
            seen += 1;
            if (!best || top < best.top - 0.5) best = {top, middle};
        };
        for (let node = walker.nextNode(); node && seen < 40; node = walker.nextNode()) {
            if (node.nodeType === Node.ELEMENT_NODE) {
                if (node.matches("img, video, iframe, canvas, picture, object, embed, .sf-editor-media-empty")) {
                    const r = node.getBoundingClientRect();
                    if (r.height > 0) take(r.top, null);
                    continue;
                }
                if (node.matches("[data-sf-editor-field]") && !node.textContent.trim()) {
                    const r = node.getBoundingClientRect();
                    if (!r.height) continue;
                    const style = getComputedStyle(node);
                    const line = Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.5;
                    const top = r.top + (Number.parseFloat(style.borderTopWidth) || 0) + (Number.parseFloat(style.paddingTop) || 0);
                    take(top, top + line / 2);
                }
                continue;
            }
            if (!node.textContent.trim()) continue;
            range.selectNodeContents(node);
            const first = [...range.getClientRects()].find((rect) => rect.width > 0 && rect.height > 0);
            if (first) take(first.top, (first.top + first.bottom) / 2);
        }
        return best?.middle ?? null;
    }

    /**
     * Where a button group of a height stands beside a block: level with the
     * block's first line; on a block taller than the canvas shows, a rail as
     * tall as the rest of the block, along which the buttons stick to the
     * canvas top (CSS sticky, owner 2026-12-12: a mechanism the browser
     * keeps, no jerk on scroll). shown is where it is seen now.
     */
    railOf(target, button, height, box) {
        const rect = target.getBoundingClientRect();
        const middle = this.firstLineMiddle(target);
        const level = middle === null ? rect.top : middle - button / 2;
        const gap = this.space("--sf-space-1\\/4");
        const size = Math.max(height, rect.bottom - level);
        const shown = Math.min(Math.max(level, box.top + gap), level + size - height);
        return {level, size, shown};
    }

    gutterSpot(target, box) {
        const gutter = this.querySelector(".sf-editor-gutter");
        if (!gutter || !target) return null;
        const rect = target.getBoundingClientRect();
        const gap = Number.parseFloat(getComputedStyle(gutter).marginInlineEnd) || 0;
        const width = gutter.offsetWidth;
        const height = gutter.firstElementChild?.offsetHeight || gutter.offsetHeight;
        const startX = this.isRtl ? rect.right : rect.left - width;
        const atStart = this.isRtl ? rect.right + gap : rect.left - width - gap;
        // Beside the block, level with its first line, as the gear on its
        // end: one level for all three buttons (owner 2026-12-12: icons are
        // text-sized, so an icon and the first line share one line). On a
        // tall block they stick to the canvas top while the block passes.
        const rail = this.railOf(target, height, height, box);
        const level = rail.shown;
        const gear = this.querySelector(".sf-editor-gear")?.offsetWidth || width / 2;
        const atEnd = this.isRtl ? rect.left - gap - gear - gap - width : rect.right + gap + gear + gap;
        // Never into a block standing beside this one (the next column): its
        // gutter there would cover the column before it, and a pointer on its
        // way to the second column would take the first's (owner B3).
        const beside = [];
        for (const other of this.pageElement?.querySelectorAll(`[${ID}]`) ?? []) {
            if (other === target || other.contains(target) || target.contains(other)) continue;
            const r = other.getBoundingClientRect();
            if (!r.width || r.bottom <= rect.top || r.top >= rect.bottom) continue;
            if (r.right <= rect.left + 0.5 || r.left >= rect.right - 0.5) beside.push(r);
        }
        // No room at its start (a column beside another): at its end, after
        // the gear, on the same line; else in the narrow gap at its start,
        // one under the other, + on the first line (owner 2026-12-12) --
        // above or below only where none of these has room.
        const button = gutter.querySelector(".sf-icon-button")?.offsetWidth || width / 2;
        const inner = Number.parseFloat(getComputedStyle(gutter).columnGap) || 0;
        const stackSize = {width: button, height: height * 2 + inner};
        const stackRail = this.railOf(target, height, stackSize.height, box);
        return this.freeSpot([
            {left: atStart, top: level, rail},
            {left: atEnd, top: level, rail},
            {left: this.isRtl ? rect.right + gap : rect.left - button - gap, top: stackRail.shown, rail: stackRail, stack: true, size: stackSize},
            {left: startX + (this.isRtl ? -width : width), top: rect.top - height - gap},
            {left: startX + (this.isRtl ? -width : width), top: rect.bottom + gap},
        ], {width, height}, box, beside);
    }

    /**
     * Two blocks one under the other in a text flow with no space between (a
     * button and its copy in a note): the editor parts them by a space token,
     * so a copy never reads as laid over the block it came from and each one's
     * frame stays its own (owner B13, 1.9.0 round 2). The page's own flow
     * spacing for such blocks is the Framework's.
     */
    spaceFlush(page) {
        for (const element of page.querySelectorAll("[data-sf-editor-flush]")) delete element.dataset.sfEditorFlush;
        for (const element of page.querySelectorAll(`[${ID}]`)) {
            const before = element.previousElementSibling;
            if (!before?.hasAttribute(ID) || element.parentElement === page) continue;
            const flow = getComputedStyle(element.parentElement).display;
            if (flow !== "block" && flow !== "flow-root") continue;
            const a = getComputedStyle(before);
            const b = getComputedStyle(element);
            if (![a.display, b.display].every((d) => d === "block" || d === "flex" || d === "grid" || d === "flow-root") || a.position === "absolute" || b.position === "absolute") continue;
            if (Number.parseFloat(a.marginBlockEnd) || Number.parseFloat(b.marginBlockStart)) continue;
            element.dataset.sfEditorFlush = "";
        }
    }

    /** A length of a Framework token, in pixels, read once per name. */
    space(name) {
        this.spaces ??= new Map();
        if (!this.spaces.has(name)) {
            const probe = this.ownerDocument.createElement("div");
            probe.style.cssText = `position:absolute;visibility:hidden;inline-size:var(${name})`;
            this.append(probe);
            this.spaces.set(name, probe.getBoundingClientRect().width || 0);
            probe.remove();
        }
        return this.spaces.get(name);
    }

    /**
     * The boxes of the drawn page's text lines meeting a band of the window,
     * in window coordinates: what a control over the page must not cover.
     */
    textRects(band) {
        const page = this.pageElement;
        if (!page) return [];
        const out = [];
        const meets = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const walker = this.ownerDocument.createTreeWalker(page, NodeFilter.SHOW_TEXT);
        const range = this.ownerDocument.createRange();
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (!node.textContent.trim() || !node.parentElement || node.parentElement.closest(".sf-editor-lock-mark")) continue;
            if (!meets(node.parentElement.getBoundingClientRect(), band)) continue;
            range.selectNodeContents(node);
            for (const rect of range.getClientRects()) if (rect.width > 0 && meets(rect, band)) out.push(rect);
        }
        return out;
    }

    /** The first candidate box inside the canvas that covers no text and none of the boxes to avoid, or null. */
    freeSpot(candidates, size, box, avoid) {
        for (const candidate of candidates) {
            const rect = this.spotRect(candidate, candidate.size ?? size);
            if (rect.left < box.left || rect.right > box.right || rect.top < box.top || rect.bottom > box.bottom) continue;
            if (avoid.some((other) => rect.left < other.right && other.left < rect.right && rect.top < other.bottom && other.top < rect.bottom)) continue;
            if (this.textRects(rect).length) continue;
            return candidate;
        }
        return null;
    }

    /** No free side: the candidate inside the canvas that covers the least text (the first one when none fits). */
    leastCovered(candidates, size, box, avoid) {
        let best = null;
        for (const candidate of candidates) {
            const rect = this.spotRect(candidate, size);
            if (rect.left < box.left || rect.right > box.right) continue;
            const covered = this.textRects(rect).reduce((sum, text) => sum + (Math.min(text.right, rect.right) - Math.max(text.left, rect.left)) * (Math.min(text.bottom, rect.bottom) - Math.max(text.top, rect.top)), 0)
                + (avoid.some((other) => rect.left < other.right && other.left < rect.right && rect.top < other.bottom && other.top < rect.bottom) ? 1e6 : 0);
            if (!best || covered < best.covered) best = {candidate, covered};
        }
        return best?.candidate ?? candidates[0];
    }

    spotRect({left, top}, {width, height}) {
        return {left, top, right: left + width, bottom: top + height};
    }

    /**
     * The chosen block's frame, the bar and the gutter follow the page: a
     * part that draws after the page (a button, a copy), a parameter that
     * changes a block's size, a device switch or any other change of the
     * canvas's width places them again in the next frame (owner B11, B13,
     * C16, 1.9.0 round 2).
     */
    watchPage() {
        const canvas = this.canvasElement;
        const page = this.pageElement;
        if (!canvas || !page || typeof ResizeObserver !== "function") return;
        if (this.watchedCanvas === canvas && this.watchedPage === page) return;
        this.pageObserver?.disconnect();
        this.watchedChosen = null;
        this.watchedCanvas = canvas;
        this.watchedPage = page;
        this.pageObserver = new ResizeObserver(() => {
            cancelAnimationFrame(this.pageFrame);
            this.pageFrame = requestAnimationFrame(() => {
                if (this.drag || !this.canvasElement) return;
                this.placeMarks();
                this.placeOverlays();
                const box = this.canvasElement.getBoundingClientRect();
                this.placeToolbar(this.blockElement(this.chromeBlock()), this.canvasElement, box);
            });
        });
        this.pageObserver.observe(canvas);
        this.pageObserver.observe(page);
    }

    /** The floating bar's parts draw their buttons after it: it is placed again when its size changes. */
    watchToolbar() {
        const bar = this.querySelector(".sf-editor-toolbar");
        if (!bar || bar === this.watchedToolbar || typeof ResizeObserver !== "function") return;
        this.toolbarObserver?.disconnect();
        this.watchedToolbar = bar;
        // Placed in the next frame, as the page's observer does: placing the bar
        // inside the callback can change its size in the same frame, which
        // WebKit reports as a ResizeObserver loop (a page error).
        this.toolbarObserver = new ResizeObserver(() => {
            cancelAnimationFrame(this.toolbarFrame);
            this.toolbarFrame = requestAnimationFrame(() => {
                const canvas = this.canvasElement;
                const box = canvas?.getBoundingClientRect();
                this.placeToolbar(this.blockElement(this.chromeBlock()), canvas, box);
                const gutter = this.querySelector(".sf-editor-gutter");
                if (canvas && box) this.placeHint(gutter, this.blockElement(this.gutterId), canvas, box);
            });
        });
        this.toolbarObserver.observe(bar);
    }

    /**
     * The first-use hint, until the person first uses the grip or +: in the
     * status line under the canvas, in place of the keys (S2 option A,
     * owner 2026-12-10), never a box over the page that could cover its text.
     */
    placeHint(gutter, target) {
        const show = Boolean(!this.hintSeen && gutter && !gutter.hidden && target && !this.drag);
        if (show === Boolean(this.gutterTip)) return;
        this.gutterTip = show;
        this.refresh();
    }

    /** The grip or + was used: the first-use hint is not shown again. */
    hintUsed() {
        if (this.hintSeen) return;
        this.hintSeen = true;
        this.writePreferences();
        if (this.gutterTip) {
            this.gutterTip = false;
            this.refresh();
        }
    }

    get isRtl() {
        return getComputedStyle(this).direction === "rtl";
    }

    /** The block a page element stands for: the nearest drawn node a person can choose (a site block's part is its instance). */
    blockAt(target) {
        let element = target?.closest?.(`[${ID}]`);
        while (element && this.pageElement?.contains(element)) {
            const id = element.getAttribute(ID);
            const at = this.model.place(id);
            if (at && this.model.choosable(at.node)) return {element: this.blockElement(at.node.id) ?? element, id: at.node.id};
            element = element.parentElement?.closest(`[${ID}]`);
        }
        return null;
    }

    onPointerMove(event) {
        if (this.drag) return;
        this.pointerAt = {x: event.clientX, y: event.clientY};
        if (!this.pageElement?.contains(event.target) && !event.target.closest?.(".sf-editor-gutter")) return;
        if (event.target.closest?.(".sf-editor-gutter")) return;
        const block = this.blockAt(event.target);
        const id = block?.id ?? "";
        if (id === this.hoverId) return;
        // S4 frame a: hover draws only the block's outline; + and the grip
        // stay at the chosen block's frame.
        this.hoverId = id;
        this.placeOverlays();
    }


    // ------------------------------------------------------------ pressing on the page

    onPagePointerDown(event) {
        if (event.button !== 0 || !this.pageElement?.contains(event.target)) return;
        const presses = this.pressCount(event);
        const media = event.target.closest?.("[data-sf-editor-media]");
        if (media) {
            event.preventDefault();
            this.pickMedia(media.dataset.sfEditorMedia, media.dataset.sfEditorMediaField);
            return;
        }
        const empty = event.target.closest?.("[data-sf-editor-empty]");
        if (empty) {
            event.preventDefault();
            const place = this.model.placeInside(empty.dataset.sfEditorEmpty, empty.dataset.sfEditorSlot || undefined);
            const pressed = empty.dataset.sfEditorStart === undefined ? null : this.canvasRect(empty);
            // An empty section or column: a press gives a paragraph at once
            // (S3 start line); a named place (a picture) offers its catalogue.
            if (empty.dataset.sfEditorStart === "page") this.run(this.model.startPage(), "inserted-text");
            else if (empty.dataset.sfEditorStart !== undefined) this.insertChoice({type: "content.paragraph"}, place);
            else this.openCatalogue(empty, place, "plus");
            const line = pressed && this.model.typing?.id;
            this.startLine = line ? {id: line, rect: pressed} : null;
            return;
        }
        // S4 (owner 2026-12-11, as in Figma): the first press chooses the
        // outermost content block, each next press goes one level deeper; a
        // press on the chosen block, on the one being typed in, or a double
        // press puts the caret at once.
        // An empty line has nothing to choose: a press on it types (S3 start line).
        const direct = (id) => presses > 1 || id === this.model.selected || (TEXT_TAGS.has(this.model.textNode(id)?.type) && !this.blockElement(id)?.textContent.trim());
        // A part's control drawn outside the part (a tab's button): the
        // press chooses that part at once, its bar shows (in-place actions:
        // the person looks at the tab, not at the tabs); the tabs runtime
        // shows its panel on the click. A press on the chosen one types.
        const handle = event.target.closest?.(`[${HANDLE}]`);
        const handled = handle && this.pageElement?.contains(handle) ? handle.getAttribute(HANDLE) : "";
        if (handled && this.model.node(handled) && !this.model.lockOf(handled)) {
            if (handled !== this.model.selected) {
                event.preventDefault();
                this.choose(handled);
                this.canvasElement?.focus({preventScroll: true});
                return;
            }
            // The chosen part's control pressed beside its name: the caret goes in the name.
            if (!event.target.closest?.("[data-sf-editor-field]")) {
                const title = this.model.itemOf(handled)?.titleField;
                if (title) {
                    event.preventDefault();
                    this.focusField(handled, title, "end");
                }
                return;
            }
        }
        // A field typed in place (a table cell, code, a list item's text): on
        // its chosen block the browser puts the caret and focus keeps it.
        const field = event.target.closest?.("[data-sf-editor-field]");
        if (field) {
            const owner = field.dataset.sfEditorOwner;
            if (direct(owner) || this.fieldFocus?.id === owner) return;
            event.preventDefault();
            this.choose(this.model.pressTarget(owner) ?? owner);
            this.canvasElement?.focus({preventScroll: true});
            return;
        }
        const raw = event.target.closest?.(`[${ID}]`);
        if (!raw) {
            this.choose(null);
            return;
        }
        const rawId = raw.getAttribute(ID);
        const lock = this.model.lockOf(rawId);
        const textNode = this.model.textNode(rawId);
        if (event.target.closest?.("a") && !(event.metaKey || event.ctrlKey)) event.preventDefault();
        // A press on another part that can be edited makes it the one edited.
        if (lock === "part") {
            const part = this.model.partAt(rawId);
            if (this.model === this.main && part && !this.main.partRefusal(part)) {
                event.preventDefault();
                const block = this.blockAt(raw);
                this.switchPart(part.id);
                this.afterDraw(() => this.choose(block?.id && !this.model.lockOf(block.id) ? block.id : null));
                this.canvasElement?.focus({preventScroll: true});
                return;
            }
        }
        if (lock) {
            event.preventDefault();
            const block = this.blockAt(raw);
            this.choose(block?.id ?? null);
            // The keys go to the canvas, where a refused ⌫ is said, not to the
            // browser (WebKit's ⌫ on the body goes back in history).
            this.canvasElement?.focus({preventScroll: true});
            this.showLock(lock, event);
            return;
        }
        this.lockNote = null;
        const press = this.blockAt(raw);
        const inText = textNode && TEXT_TAGS.has(textNode.type) && (raw === event.target || raw.contains(event.target)) && !event.target.closest?.(".sf-editor-empty");
        if (inText && this.textElement(rawId) === this.sessionElement) return;
        if (press && !direct(press.id)) {
            event.preventDefault();
            this.choose(this.model.pressTarget(press.id) ?? press.id);
            this.canvasElement?.focus({preventScroll: true});
            return;
        }
        if (inText) {
            const at = caretAt(this.ownerDocument, this.textElement(rawId) ?? raw, event.clientX, event.clientY);
            const started = this.model.startTyping(rawId);
            if (started.ok) {
                this.activate(rawId, at);
                this.holdCaret(at);
                this.announce(rawId);
                return;
            }
        }
        event.preventDefault();
        const block = press;
        // A site block's instance is closed: its texts are typed in place.
        // A press on the chosen instance away from its texts types in the
        // nearest one (G-40); the first press only chooses it.
        if (block && block.id === this.model.selected && this.typeInInstance(block.id, {x: event.clientX, y: event.clientY})) return;
        this.choose(block?.id ?? null);
        this.canvasElement?.focus({preventScroll: true});
    }

    /** An element's rect in the canvas's content, which a scroll does not move. */
    canvasRect(element) {
        const canvas = this.canvasElement;
        const box = canvas.getBoundingClientRect();
        const rect = element.getBoundingClientRect();
        const x = canvas.scrollLeft - box.left;
        const y = canvas.scrollTop - box.top;
        return {left: rect.left + x, right: rect.right + x, top: rect.top + y, bottom: rect.bottom + y};
    }

    /**
     * A press where the start line was, while the paragraph it gave is still
     * empty, is a press on that paragraph (1.17.2). The line is lower than
     * the start line it took the place of, so the second press of a double
     * one landed beside it, chose the page and took the caret away: what was
     * typed next was lost. True when the press is answered here.
     */
    pressStartLine(event) {
        const start = this.startLine;
        if (!start || event.button !== 0) return false;
        const canvas = this.canvasElement;
        const node = this.model.textNode(start.id);
        if (!canvas?.contains(event.target) || !node || this.model.readOnly || this.model.textOf(start.id, "content").length) {
            this.startLine = null;
            return false;
        }
        const box = canvas.getBoundingClientRect();
        if (!holdsPoint(start.rect, event.clientX - box.left + canvas.scrollLeft, event.clientY - box.top + canvas.scrollTop)) return false;
        // A press on the editor's own buttons, on the line itself or on another block is theirs.
        const over = event.target.closest?.(`[${ID}]`);
        const line = this.blockElement(start.id);
        if (event.target.closest?.("button, .sf-editor-gutter, .sf-editor-toolbar, .sf-editor-itembar, .sf-editor-tablebar, .sf-editor-empty")) return false;
        if (line && over && !over.contains(line)) return false;
        if (line?.contains(event.target)) return false;
        event.preventDefault();
        // Not drawn yet: the draw puts the caret in it (run).
        if (!line || (this.model.typing?.id === start.id && this.sessionId === start.id && this.session)) return true;
        if (this.model.startTyping(start.id).ok) this.activate(start.id, "end");
        return true;
    }

    /**
     * How many presses in a row this one is, as the browser counts them. A
     * pointerdown's detail is 0 in Blink and Gecko (only WebKit counts
     * there), so a double press is finished by the dblclick, which every
     * engine counts (onPageDoublePress; the desk's E1 on 1.12.0).
     */
    pressCount(event) {
        return Math.max(event.detail || 0, 1);
    }

    /**
     * A double press puts the caret at once (S4), where the second press of
     * the two did not already (Blink and Gecko: the press chose one level
     * deeper). Two single presses stay two: only the browser's dblclick,
     * not a timer of the editor's, makes a double press.
     */
    onPageDoublePress(event) {
        if (this.pressStartLine(event)) return;
        if (event.button !== 0 || !this.pageElement?.contains(event.target) || this.model.readOnly) return;
        const active = this.ownerDocument.activeElement;
        const field = event.target.closest?.("[data-sf-editor-field]");
        if (field) {
            if (active === field || field.contains(active)) return;
            const owner = field.dataset.sfEditorOwner;
            if (owner && owner !== this.model.selected) this.choose(owner);
            field.focus({preventScroll: true});
            setCaret(field, caretAt(this.ownerDocument, field, event.clientX, event.clientY));
            return;
        }
        if (active?.isContentEditable && this.pageElement.contains(active) && (active === event.target || active.contains(event.target))) return;
        this.onPagePointerDown({
            button: 0, detail: 2, target: event.target, clientX: event.clientX, clientY: event.clientY,
            metaKey: event.metaKey, ctrlKey: event.ctrlKey, shiftKey: event.shiftKey, altKey: event.altKey,
            preventDefault: () => event.preventDefault(),
        });
    }

    /** The drawn text parts of a site block's instance: the elements of its composed texts. */
    instanceTexts(id) {
        const node = this.model.node(id);
        if (!node || !isComposed(this.model.manifestOf(node.type))) return [];
        const element = this.blockElement(id);
        if (!element) return [];
        return [...element.querySelectorAll(`[${ID}^="${cssEscape(id)}:"]`)]
            .filter((part) => TEXT_TAGS.has(this.model.textNode(part.getAttribute(ID))?.type));
    }

    /**
     * Types in a text of a site block's instance (G-40): the one nearest a
     * point, at the point when it is on the text and at its end otherwise;
     * with no point, the first. The text is kept in the instance's
     * data.texts, through drawing again and undo. False when it has none.
     */
    typeInInstance(id, point = null) {
        const parts = this.instanceTexts(id);
        if (!parts.length) return false;
        let part = parts[0];
        let on = false;
        if (point) {
            let best = Infinity;
            for (const candidate of parts) {
                const box = candidate.getBoundingClientRect();
                const dx = Math.max(box.left - point.x, 0, point.x - box.right);
                const dy = Math.max(box.top - point.y, 0, point.y - box.bottom);
                const distance = Math.hypot(dx, dy);
                if (distance < best) {
                    best = distance;
                    part = candidate;
                    on = distance === 0;
                }
            }
        }
        const partId = part.getAttribute(ID);
        if (!this.model.startTyping(partId).ok) return false;
        this.activate(partId, on ? caretAt(this.ownerDocument, part, point.x, point.y) : "end");
        this.announce(partId);
        return true;
    }

    showLock(lock, event) {
        this.lockNote = {lock, x: event.clientX, y: event.clientY, text: this.lockText(lock)};
        this.refresh();
    }

    lockText(lock) {
        const reason = this.model.rights.reasons?.[lock];
        if (reason) return String(reason);
        return this.sfWord(`lock-${lock}`);
    }

    /** Chooses a block (or none): the frame, the panel, the path; the host hears it. */
    choose(id) {
        this.finishSession(false);
        this.model.select(id);
        // The chosen block's gutter stands beside it, so its grip and + are
        // reached without a hover (the Structure tab, the arrows).
        const chosen = this.model.selected;
        if (chosen && this.blockElement(chosen) && !this.model.placeLock(this.model.place(chosen)?.parent?.id ?? "")) this.gutterId = chosen;
        this.closeCatalogue();
        this.lockNote = id && this.model.lockOf(id) ? this.lockNote : null;
        this.announce(this.model.selected);
        this.refresh();
        this.placeOverlays();
    }

    /** The host hears which block is chosen (select {ids}), once per change. */
    announce(id) {
        if (this.lastSelect === (id ?? "")) return;
        this.lastSelect = id ?? "";
        this.sfEmit("select", {ids: id ? [id] : []});
    }

    // ------------------------------------------------------------ fields typed in place (block standard, E1-E3)

    /** The element a block's own text is typed in: its marked content field when it draws one, else the block. */
    textElement(id) {
        const block = this.blockElement(id);
        if (!block) return null;
        const own = [...block.querySelectorAll(`[${FIELD_MARK}="content"]`)].find((element) => element.closest(`[${ID}]`) === block);
        return own ?? block;
    }

    /**
     * Makes the drawn page's marked fields typeable (the block standard):
     * each text a renderer marks (data-sf-composition-field) and each cell of
     * a marked table, in a block that is not locked, foreign or read-only.
     * The editor knows only the kinds: plain text (Enter types a new line
     * when the field says so: code, a formula's source), inline content, a
     * table's cells. A block's main text ("content" of a paragraph, a
     * heading, a list item) keeps the typing session it always had.
     */
    wireFields() {
        const page = this.pageElement;
        if (!page || this.model.readOnly || this.renderRefused) return;
        // A field inside a part's control drawn outside the part (a tab's
        // name in its button, core.runtime 1.89.0) belongs to that part.
        const ownerOf = (element) => {
            const block = element.closest(`[${ID}]`);
            const handle = element.closest(`[${HANDLE}]`);
            if (handle && (!block || block.contains(handle))) return handle.getAttribute(HANDLE) ?? "";
            return block?.getAttribute(ID) ?? "";
        };
        const usable = (id) => id && this.model.place(id) && !this.model.lockOf(id) && !this.model.isForeign(id) && !this.unfinished?.includes(id) && !this.unpreviewed?.includes(id);
        const wire = (element, id, path, plain, label) => {
            element.contentEditable = plain ? "plaintext-only" : "true";
            element.dataset.sfEditorField = path;
            element.dataset.sfEditorOwner = id;
            element.setAttribute("role", "textbox");
            if (label) element.setAttribute("aria-label", label);
            element.spellcheck = !plain;
        };
        for (const element of page.querySelectorAll(`[${FIELD_MARK}]`)) {
            const id = ownerOf(element);
            const path = element.getAttribute(FIELD_MARK);
            if (!usable(id)) continue;
            const at = this.model.fieldAt(id, path);
            if (!at || at.kind !== "text-run") continue;
            // The block's own text keeps its typing session (Enter splits, Markdown shortcuts, the inline toolbar).
            if (path === "content" && this.model.typesOnCanvas(id)) continue;
            // A drawn text (a formula) is typed where the canvas shows its source: the editor's
            // own drawing of it when the site has no renderer; beside the host's drawing otherwise.
            if (at.field.constraints?.view === "drawn" && !element.closest("[data-sf-editor-drawn]")) continue;
            const plain = at.field.constraints?.inline === "plain";
            wire(element, id, path, plain, this.fieldLabel(id, at.field));
            if (plain && at.field.constraints?.enter === "newline") element.setAttribute("aria-multiline", "true");
        }
        for (const table of page.querySelectorAll(`[${TABLE_MARK}]`)) {
            const id = ownerOf(table);
            const key = table.getAttribute(TABLE_MARK);
            if (!usable(id) || this.model.fieldAt(id, key)?.kind !== "table" || !table.rows) continue;
            const plain = this.model.fieldAt(id, key).field.constraints?.cell?.inline === "plain";
            [...table.rows].forEach((row, r) => [...row.cells].forEach((cell, c) => {
                wire(cell, id, `${key}.${r}.${c}`, plain, this.sfWord("table-cell", {vars: {row: r + 1, column: c + 1}}));
            }));
        }
    }

    /** The words of an in-place field: its label from the Framework's or the host's words, else the key. */
    fieldLabel(id, field) {
        const node = this.model.node(id);
        const type = node ? this.typeLabel(node.type) : "";
        const own = field.label_key ? this.word(field.label_key) : "";
        const word = own && own !== field.label_key ? own : field.key;
        return type ? `${type}: ${word}` : word;
    }

    /**
     * Keeps the caret of the field being typed in where the typing left it
     * when a page script draws the field's text again after the change (the
     * Framework's highlighter rewrites a code block on every change of its
     * text). The watcher is made after the page's own, so it hears their
     * rewrite in the same turn and puts the caret back before the next key.
     * The person's own typing is never taken for a redraw (js/caret.mjs).
     */
    watchFieldCaret() {
        if (this.fieldCaretWatch || !this.pageElement) return;
        const View = this.ownerDocument.defaultView;
        this.fieldCaretWatch = new View.MutationObserver(() => {
            const typed = this.fieldTyped;
            if (!typed?.element?.isConnected) return;
            const active = this.ownerDocument.activeElement;
            // The highlighter's first pass over a code block that was empty
            // moves its <pre> into its own frame, and the field loses the
            // focus to the page (desk return R3): it gets it back, caret kept.
            const focused = Boolean(active) && active !== this.ownerDocument.body;
            if (focused && active.closest?.("[data-sf-editor-field]") !== typed.element) return;
            const at = caretBack(typed, {now: performance.now(), at: this.fieldCaret()?.at ?? "end", text: typed.element.textContent, focused});
            if (at === null) return;
            if (!focused) typed.element.focus({preventScroll: true});
            setCaret(typed.element, at);
        });
        this.fieldCaretWatch.observe(this.pageElement, {childList: true, subtree: true, characterData: true});
    }

    /**
     * An input is about to change a field's text (beforeinput, or the editor's
     * own insertText, which has none): until its input event comes, the change
     * is the person's. range is what the input replaces.
     */
    beginFieldTyping(element, inputType, range) {
        let before = NaN;
        let after = NaN;
        if (range && element.contains(range.startContainer) && element.contains(range.endContainer)) {
            const beside = this.ownerDocument.createRange();
            beside.selectNodeContents(element);
            beside.setEnd(range.startContainer, range.startOffset);
            before = beside.toString().length;
            beside.selectNodeContents(element);
            beside.setStart(range.endContainer, range.endOffset);
            after = beside.toString().length;
        }
        this.fieldTyped = {phase: "typing", element, rest: restOf(inputType, before, after), until: performance.now() + CARET_HOLD};
        this.watchFieldCaret();
    }

    /** The field the caret is in, and where: {id, path, at}, or null. */
    fieldCaret() {
        const active = this.ownerDocument.activeElement?.closest?.("[data-sf-editor-field]");
        if (!active || !this.pageElement?.contains(active)) return null;
        const selection = this.ownerDocument.getSelection();
        let at = "end";
        if (selection?.rangeCount && active.contains(selection.anchorNode)) {
            const range = selection.getRangeAt(0);
            at = textOffset(active, range.startContainer, range.startOffset);
        }
        return {id: active.dataset.sfEditorOwner, path: active.dataset.sfEditorField, at};
    }

    /** Puts the caret in a field typed in place, by its block and path. */
    focusField(id, path, at = "end") {
        const element = [...(this.pageElement?.querySelectorAll("[data-sf-editor-field]") ?? [])].find((entry) => entry.dataset.sfEditorOwner === id && entry.dataset.sfEditorField === path);
        if (!element) return false;
        element.focus({preventScroll: true});
        setCaret(element, at);
        return true;
    }

    /**
     * The caret in a block's first field typed in place; false when it draws
     * none. A table's first cell comes before its caption (owner remark 7,
     * 2026-12-12: what was typed after /таблица went into the caption).
     */
    focusFirstField(id) {
        const own = [...(this.pageElement?.querySelectorAll("[data-sf-editor-field]") ?? [])].filter((entry) => entry.dataset.sfEditorOwner === id);
        const element = own.find((entry) => /\.\d+\.\d+$/u.test(entry.dataset.sfEditorField)) ?? own[0];
        if (!element) return false;
        element.focus({preventScroll: true});
        setCaret(element, "end");
        this.choosePlaceholder(element);
        return true;
    }

    // ------------------------------------------------------------ parts of a block (in-place actions, 1.13.0)

    /**
     * The part the item bar acts on: the chosen block, or the one whose
     * field or text has the caret, when its place declares it a part (a tab,
     * a step, a list item, a column, a question, a card). None while a table
     * cell is typed in: the table has its own bar.
     */
    itemFocus() {
        if (this.model.readOnly || this.isReadOnly || this.builder || this.drag) return null;
        const focus = this.fieldFocus;
        if (focus && this.model.fieldAt(focus.id, focus.path)?.kind === "cell") return null;
        const id = focus?.id ?? this.model.typing?.id ?? this.model.selected;
        const item = id ? this.model.itemOf(id) : null;
        return item && {...item, axis: this.itemAxis(item)};
    }

    /** What stands for a part on the page: its control drawn outside it (a tab's button), else its block. */
    itemElement(id) {
        return (id && this.pageElement?.querySelector(`[${HANDLE}="${cssEscape(id)}"]`)) || (id ? this.blockElement(id) : null);
    }

    /** The way a collection runs as it is drawn now (1.17.2): cards in a row move left and right, the same cards on a phone up and down. */
    itemAxis(item) {
        return drawnAxis(item.ids.map((id) => this.itemElement(id)?.getBoundingClientRect()), item.axis);
    }

    /** A part's word: the place's own (Вкладка, Шаг), else its block's name. */
    itemNoun(item) {
        const own = item.labelKey ? this.word(item.labelKey) : "";
        return own && own !== item.labelKey ? own : this.typeLabel(item.type);
    }

    /** The key of an action, after its name in the button's title: a row's parts move with Alt+← →, which are the text's while it has the caret, so they are not named then. */
    itemKeyHint(op, item = null) {
        const inline = item?.axis === "inline";
        const back = inline ? (this.isRtl ? KEYMAP.right : KEYMAP.left) : KEYMAP.up;
        const forward = inline ? (this.isRtl ? KEYMAP.left : KEYMAP.right) : KEYMAP.down;
        if (inline && (op === "back" || op === "forward") && (this.fieldFocus || this.model.typing)) return "";
        const key = {before: KEYMAP.itemBefore, after: KEYMAP.itemAfter, back, forward, rename: KEYMAP.rename, duplicate: KEYMAP.duplicate, remove: KEYMAP.remove}[op];
        return key ? ` (${keysText(key)})` : "";
    }

    /** Alt+arrows along a part's collection (partStep in keymap.mjs): -1 back, 1 forward, 0 for another key. */
    itemStep(event, item) {
        const target = event.target;
        const inText = Boolean(target?.isContentEditable || target?.closest?.("input, textarea"));
        return partStep(event, {axis: item.axis, rtl: this.isRtl, inText});
    }

    /** An item action's name: an add or a move names its axis («Левее», «Добавить ниже»), a side as the reader sees it; the rest are plain. */
    itemOpWord(op, item) {
        const axial = op === "before" || op === "after" || op === "back" || op === "forward";
        if (!axial) return this.sfWord(`item-${op}`);
        const inline = item?.axis === "inline";
        // «Левее» and «Правее» name a side: right to left, back is to the right.
        const side = inline && this.isRtl && (op === "back" || op === "forward") ? (op === "back" ? "forward" : "back") : op;
        return this.sfWord(`item-${side}-${inline ? "inline" : "block"}`);
    }

    /** Shift+F10 or the menu key: the focus on the part's bar, its first action that stands. */
    focusItemBar() {
        const bar = this.querySelector(".sf-editor-itembar:not([hidden])");
        const buttons = bar ? [...bar.querySelectorAll("sf-button-icon")].map((host) => host.querySelector(":scope > button")).filter(Boolean) : [];
        const first = buttons.find((button) => !button.disabled && button.getAttribute("aria-disabled") !== "true") ?? buttons[0];
        if (!first) return false;
        first.focus({preventScroll: true});
        return true;
    }

    /**
     * Shift+F10 or the menu key in a table cell: the focus on the table bar's
     * first button (a keyboard route to the bar, desk note on 1.15.0 round 2).
     * Where the caret stood is kept for Escape.
     */
    focusTableBar(cell) {
        const bar = this.querySelector(".sf-editor-tablebar:not([hidden])");
        const first = bar?.querySelector(":scope > sf-button-icon > button");
        if (!first || !this.fieldFocus) return false;
        const selection = globalThis.getSelection?.();
        // The caret, or a selected range with its direction, as offsets in the
        // cell's text, not nodes (desk returns on 1.16.1): an alignment change
        // redraws the cell and its nodes go.
        const inCell = selection?.rangeCount && cell.contains(selection.anchorNode) && cell.contains(selection.focusNode);
        const at = inCell ? textOffset(cell, selection.anchorNode, selection.anchorOffset) : null;
        const to = inCell ? textOffset(cell, selection.focusNode, selection.focusOffset) : null;
        // At a boundary of two runs (plain, bold) one offset is two places: the
        // side each end sat on is kept too, so a letter typed after Escape takes
        // the format it would have taken without the bar (desk return on 1.16.5).
        const sides = inCell ? [leansForward(selection.anchorNode, selection.anchorOffset), leansForward(selection.focusNode, selection.focusOffset)] : null;
        this.tableReturn = {...this.fieldFocus, at, to, sides};
        first.focus({preventScroll: true});
        return true;
    }

    /** Escape in the table bar: back in the cell, the caret where it stood. */
    onTableBarKey(event) {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        const back = this.tableReturn ?? this.fieldFocus;
        const cell = back ? [...(this.pageElement?.querySelectorAll("[data-sf-editor-field]") ?? [])].find((entry) => entry.dataset.sfEditorOwner === back.id && entry.dataset.sfEditorField === back.path) : null;
        this.tableReturn = null;
        if (!cell) return;
        cell.focus({preventScroll: true});
        if (back.at === null || back.at === undefined) return;
        if (back.sides) setTextSelection(cell, back.at, back.to ?? back.at, back.sides);
        else if (back.to === null || back.to === undefined || back.to === back.at) setCaret(cell, back.at);
        else setTextSelection(cell, back.at, back.to);
    }

    /** Escape in the part's bar: the part stays chosen and the focus goes back on the canvas. */
    onItemBarKey(event) {
        if (event.key !== "Escape") return;
        const item = this.itemFocus();
        event.preventDefault();
        event.stopPropagation();
        if (item && this.model.selected !== item.id) this.choose(item.id);
        this.canvasElement?.focus({preventScroll: true});
    }

    /** One action of the item bar or its keys, one undo step, said in the status line; `at`, another part of the same collection (the trailing +). */
    onItem(op, value, at = null) {
        const focus = this.itemFocus();
        const item = at && focus ? this.model.itemOf(at) : focus;
        if (!item) return;
        const noun = this.itemNoun(item);
        if (op === "rename") {
            this.finishSession(false);
            if (!this.focusName(item.id, item.titleField)) {
                this.choose(item.id);
                this.afterDraw(() => this.focusName(item.id, item.titleField));
            }
            return;
        }
        this.finishSession(false);
        this.fieldTyped = null;
        this.fieldFocus = null;
        // A plain name the part must have (a tab's: 1 to 120 letters) comes
        // filled, «Вкладка 3», and chosen, so what is typed next replaces it.
        if ((op === "before" || op === "after") && item.titleField && value === undefined) {
            const title = this.model.fieldAt(item.id, item.titleField)?.field;
            const plain = title?.constraints?.inline === "plain";
            if (plain && (title.constraints.required || title.constraints.min_length > 0)) value = {[item.titleField]: `${this.itemNoun(item)} ${item.count + 1}`};
        }
        const result = this.model.itemAction(item.id, op, value);
        if (!result.ok) {
            const why = result.reason === "required" ? "item-why-min" : result.reason === "edge" ? "item-why-edge" : "item-why-max";
            this.say(`${this.itemOpWord(op, item)}: ${this.sfWord(why, {vars: {item: noun}})}`, {tone: "error"});
            return;
        }
        this.redraw();
        // A new part: its name typed at once when it has one, else its first text.
        const made = op === "before" || op === "after" || op === "duplicate" ? (result.id ?? this.model.selected) : null;
        if (made && item.titleField && op !== "duplicate") this.afterDraw(() => this.focusName(made, item.titleField) || (this.model.typing && this.activate(this.model.typing.id, "end")));
        else if (this.model.typing) {
            const typed = this.model.typing.id;
            this.afterDraw(() => this.activate(this.model.typing?.id ?? typed, "end"));
        } else this.afterDraw(() => {
            this.choose(this.model.selected);
            if (!this.contains(this.ownerDocument.activeElement)) this.canvasElement?.focus({preventScroll: true});
        });
        this.say(this.sfWord(`item-done-${op}`, {vars: {item: noun}}));
    }

    /**
     * A field showing the page's word for it, not a value (a button with no
     * words yet: «Кнопка», marked data-sf-composition-placeholder) has that
     * word chosen, so the first key replaces it and nothing is stored until
     * then. Choosing it, not emptying it, keeps WebKit's first letter (the
     * desk's caveat on core.runtime 1.89.0).
     */
    choosePlaceholder(element) {
        const word = element?.getAttribute?.("data-sf-composition-placeholder");
        if (word === null || word === undefined || element.textContent !== word) return false;
        const selection = this.ownerDocument.getSelection();
        if (!selection) return false;
        const range = this.ownerDocument.createRange();
        range.selectNodeContents(element);
        selection.removeAllRanges();
        selection.addRange(range);
        return true;
    }

    /** The caret in a part's name, its words chosen: what is typed replaces them. */
    focusName(id, path) {
        if (!this.focusField(id, path, "end")) return false;
        const element = this.ownerDocument.activeElement;
        const selection = this.ownerDocument.getSelection();
        if (element?.textContent && selection) {
            const range = this.ownerDocument.createRange();
            range.selectNodeContents(element);
            selection.removeAllRanges();
            selection.addRange(range);
        }
        return true;
    }

    /** The kind of a part (a step: plain, done, current) from a menu under the bar's button. */
    openKindMenu(id, anchor) {
        const menu = this.querySelector(".sf-editor-menu");
        const item = this.model.itemOf(id);
        const field = item?.kindField ? this.formOf(id).find((entry) => entry.key === item.kindField) : null;
        if (!menu || !field?.choiceLabels?.length) return;
        const now = String(field.value ?? field.choiceLabels[0]?.value ?? "");
        menu.entries = field.choiceLabels.map((choice) => ({id: `item-kind:${choice.value}`, text: choice.text, icon: String(choice.value) === now ? "check" : "radio_button_unchecked"}));
        this.openMenuAt(menu, id, anchor);
    }

    /** The item bar over its part (a tab's bar over its button), never over the page's text. */
    placeItemBar(canvas, box, retry = 0) {
        const bar = this.querySelector(".sf-editor-itembar");
        if (!bar || bar.hidden) return;
        const target = this.itemElement(bar.dataset.for);
        // The page was drawn or resized after the bar: a row became a column, its names follow.
        const axis = this.itemFocus()?.axis;
        if (axis && axis !== bar.dataset.axis) this.refresh();
        if (!target || !canvas || !box) {
            bar.style.visibility = "hidden";
            return;
        }
        if (!bar.offsetWidth) {
            bar.style.visibility = "hidden";
            if (retry < 3) requestAnimationFrame(() => this.placeItemBar(this.canvasElement, this.canvasElement?.getBoundingClientRect(), retry + 1));
            return;
        }
        const rect = target.getBoundingClientRect();
        const width = bar.offsetWidth;
        const height = bar.offsetHeight;
        const gap = this.space("--sf-space-1\\/2");
        const end = this.isRtl ? rect.left : rect.right - width;
        const start = this.isRtl ? rect.right - width : rect.left;
        const candidates = [
            {left: start, top: rect.top - height - gap, side: "above"},
            {left: end, top: rect.top - height - gap, side: "above"},
            {left: start, top: rect.bottom + gap, side: "below"},
            {left: end, top: rect.bottom + gap, side: "below"},
        ];
        if (rect.top < box.top) candidates.unshift({left: start, top: box.top + gap, side: "inside"});
        const avoid = [this.querySelector(".sf-editor-tablebar:not([hidden])"), this.querySelector(".sf-editor-toolbar")].filter((entry) => entry?.offsetWidth).map((entry) => entry.getBoundingClientRect());
        const chosen = this.freeSpot(candidates, {width, height}, box, avoid) ?? this.leastCovered(candidates, {width, height}, box, avoid);
        const spot = {
            ...chosen,
            top: Math.min(Math.max(chosen.top, box.top + gap), box.bottom - height - gap),
            left: Math.min(Math.max(chosen.left, box.left + gap), box.right - width - gap),
        };
        Object.assign(bar.style, {
            visibility: "visible",
            insetBlockStart: `${spot.top - box.top + canvas.scrollTop}px`,
            insetInlineStart: `${(this.isRtl ? box.right - spot.left - width : spot.left - box.left) + canvas.scrollLeft}px`,
        });
        bar.dataset.side = spot.side;
    }

    /** The trailing + just after the collection's last part: beside it in a row, under it in a column. */
    placeItemAppend(canvas, box) {
        const plus = this.querySelector(".sf-editor-canvas > .sf-editor-item-append");
        if (!plus || plus.hidden) return;
        const target = this.itemElement(plus.dataset.for);
        if (!target || !canvas || !box || !plus.offsetWidth) {
            plus.style.visibility = "hidden";
            return;
        }
        const rect = target.getBoundingClientRect();
        const width = plus.offsetWidth;
        const height = plus.offsetHeight;
        const gap = this.space("--sf-space-1\\/4");
        const inline = plus.dataset.axis === "inline";
        const beside = this.isRtl ? rect.left - gap - width : rect.right + gap;
        let left = inline ? beside : (this.isRtl ? rect.right - width : rect.left);
        let top = inline ? rect.top + (rect.height - height) / 2 : rect.bottom + gap;
        // A row that reaches the canvas edge leaves no room beside its last
        // part: + stands under it at its end, else over it, never on it (1.17.2).
        if (inline && (left < box.left || left + width > box.right)) {
            left = this.isRtl ? rect.left : rect.right - width;
            const spots = [{left, top: rect.bottom + gap}, {left, top: rect.top - height - gap}];
            const avoid = [".sf-editor-itembar", ".sf-editor-toolbar"].map((name) => this.querySelector(`.sf-editor-canvas > ${name}`)).filter((bar) => bar?.offsetWidth && bar.style.visibility !== "hidden").map((bar) => bar.getBoundingClientRect());
            top = (this.freeSpot(spots, {width, height}, box, avoid) ?? spots[0]).top;
        }
        left = Math.min(Math.max(left, box.left), box.right - width);
        top = Math.min(Math.max(top, box.top), box.bottom - height);
        Object.assign(plus.style, {
            visibility: "visible",
            insetBlockStart: `${top - box.top + canvas.scrollTop}px`,
            insetInlineStart: `${(this.isRtl ? box.right - left - width : left - box.left) + canvas.scrollLeft}px`,
        });
    }

    /** What is typed in a field goes into the Document at its path (one undo step per run of typing). */
    onFieldInput(element) {
        // The page before stands until the next one is drawn: what is typed in it is not the next one's.
        if (this.drawnMark !== this.model.pageMark) return;
        this.fieldInputs += 1;
        const id = element.dataset.sfEditorOwner;
        const path = element.dataset.sfEditorField;
        const plain = element.contentEditable === "plaintext-only";
        const value = plain ? element.innerText.replace(/\n$/u, "") : readInlineDom(element);
        const written = this.model.setField(id, path, value);
        if (written?.reason === "invalid") this.say(this.sfWord("refused-invalid"), {tone: "error"});
        else if (written?.ok === false && written.reason) this.say(this.sfWord(`refused-${written.reason}`), {tone: "error"});
        this.refresh();
    }

    /** A field takes the caret: its block is the chosen one; a table cell brings the table's bar. */
    onFieldFocus(element) {
        const id = element.dataset.sfEditorOwner;
        const path = element.dataset.sfEditorField;
        this.finishSession(false);
        this.fieldFocus = {id, path};
        if (this.model.selected !== id) {
            this.model.select(id);
            this.announce(id);
        }
        this.refresh();
        this.placeOverlays();
    }

    /**
     * Keys in a field typed in place. Enter: a new line where the field says
     * so (code, a formula), else the next field (in a table the cell below,
     * a new row under the last). Tab in a table: the next cell, a new row
     * after the last; in code a tab. Escape leaves the field, the block
     * chosen. Everything else is the field's own typing.
     */
    onFieldKey(event) {
        const element = event.target.closest("[data-sf-editor-field]");
        const id = element.dataset.sfEditorOwner;
        const path = element.dataset.sfEditorField;
        const at = this.model.fieldAt(id, path);
        const key = event.key;
        const insert = (text) => {
            event.preventDefault();
            const selection = this.ownerDocument.getSelection();
            this.beginFieldTyping(element, "insertText", selection?.rangeCount ? selection.getRangeAt(0) : null);
            this.ownerDocument.execCommand("insertText", false, text);
        };
        // A question's name is typed in its <summary>: a space there opens or
        // closes the question instead of typing (in-place actions, 1.13.0).
        if (key === " " && !event.metaKey && !event.ctrlKey && element.closest("summary")) return insert(" ");
        if (key === "Escape") {
            event.preventDefault();
            this.fieldTyped = null;
            element.blur();
            this.fieldFocus = null;
            this.choose(id);
            this.canvasElement?.focus({preventScroll: true});
            return;
        }
        if (at?.kind === "cell") {
            const [tableKey, row, column] = path.split(".");
            const r = Number(row);
            const c = Number(column);
            const rows = this.model.valueAt(id, tableKey) ?? [];
            const width = Math.max(1, ...rows.map((cells) => cells.length));
            if (key === "Tab") {
                event.preventDefault();
                let nr = r;
                let nc = c + (event.shiftKey ? -1 : 1);
                if (nc >= width) [nr, nc] = [r + 1, 0];
                if (nc < 0) [nr, nc] = [r - 1, width - 1];
                if (nr < 0) return;
                if (nr >= rows.length) {
                    this.tableAction(id, tableKey, "row-after", rows.length - 1, 0, `${tableKey}.${nr}.0`);
                    return;
                }
                this.focusField(id, `${tableKey}.${nr}.${nc}`, "end");
                return;
            }
            if (key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                if (r + 1 >= rows.length) this.tableAction(id, tableKey, "row-after", r, c, `${tableKey}.${r + 1}.${c}`);
                else this.focusField(id, `${tableKey}.${r + 1}.${c}`, "end");
                return;
            }
            if (key === "Enter") return insert(" ");
            // The arrows between cells as between blocks (owner 2026-12-12):
            // ← at a cell's start and → at its end to the cell before or
            // after (the row before or after at the edge); ↑ on its first
            // line and ↓ on its last to the cell above or below; out of the
            // first or last row to the block before or after the table.
            if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key) && !event.shiftKey && !event.altKey && !event.metaKey && !event.ctrlKey) {
                const selection = this.ownerDocument.getSelection();
                if (!selection?.rangeCount || !selection.isCollapsed) return;
                const range = selection.getRangeAt(0);
                const back = key === "ArrowUp" || key === "ArrowLeft";
                let nr = r;
                let nc = c;
                if (key === "ArrowLeft" || key === "ArrowRight") {
                    const before = range.cloneRange();
                    before.selectNodeContents(element);
                    before.setEnd(range.startContainer, range.startOffset);
                    const offset = before.toString().length;
                    if (back ? offset !== 0 : offset < element.textContent.length) return;
                    nc = c + (back ? -1 : 1);
                    if (nc >= width) [nr, nc] = [r + 1, 0];
                    if (nc < 0) [nr, nc] = [r - 1, width - 1];
                } else {
                    if (element.textContent && !this.caretOnEdgeLine(element, range, back)) return;
                    nr = r + (back ? -1 : 1);
                }
                event.preventDefault();
                event.stopPropagation();
                if (nr < 0 || nr >= rows.length) {
                    const caret = range.getClientRects()[0] ?? null;
                    if (!this.goNeighbour(id, key, caret ? caret.left : null) && key === "ArrowDown") this.paragraphAfter(id, element);
                    return;
                }
                this.focusField(id, `${tableKey}.${nr}.${nc}`, back && (key === "ArrowLeft") ? "end" : key === "ArrowRight" ? 0 : "end");
                return;
            }
            return;
        }
        if (at?.kind !== "text-run") return;
        const newline = at.field.constraints?.enter === "newline";
        if (key === "Enter") {
            if (newline) return insert("\n");
            event.preventDefault();
            const fields = [...this.pageElement.querySelectorAll("[data-sf-editor-field]")].filter((entry) => entry.dataset.sfEditorOwner === id);
            const next = fields[fields.indexOf(element) + 1];
            if (next) {
                next.focus({preventScroll: true});
                setCaret(next, "end");
            }
            return;
        }
        if (key === "Tab" && newline && !event.shiftKey) return insert("\t");
        // ↑ on a field's first line, ↓ on its last: out to the block before
        // or after, as from a paragraph; ↓ out of the page's last block adds
        // a paragraph after it (owner remark 7, 2026-12-12: no key led out of
        // a code block at the page's end).
        if ((key === "ArrowUp" || key === "ArrowDown") && !event.shiftKey && !event.altKey && !event.metaKey && !event.ctrlKey) {
            const selection = this.ownerDocument.getSelection();
            if (!selection?.rangeCount || !selection.isCollapsed) return;
            const range = selection.getRangeAt(0);
            const back = key === "ArrowUp";
            if (element.textContent && !this.caretOnEdgeLine(element, range, back)) return;
            event.preventDefault();
            const caret = range.getClientRects()[0] ?? null;
            if (this.goNeighbour(id, key, caret ? caret.left : null) || back) return;
            this.paragraphAfter(id, element);
        }
    }

    /** Whether a block's first panel field is its own required words (a button's text), not a file or a link. */
    namedInPanel(id) {
        const first = this.model.fields(id)?.[0];
        if (!first || first.plane !== "data" || first.kind !== "text" || first.media || !first.quick || first.set) return false;
        return !["src", "href", "action_href", "url"].includes(first.key);
    }

    /** The first empty slot inside a block, depth first, that takes a paragraph; null when none. */
    firstEmptyPlace(id, depth = 0) {
        const node = this.model.node(id);
        if (!node || depth > 4 || this.model.lockOf(id)) return null;
        for (const slot of Object.keys(this.model.manifestOf(node.type)?.slots ?? {})) {
            const children = node.slots?.[slot] ?? [];
            if (!children.length) {
                if (this.model.accepts(id, slot, "content.paragraph")) return {parent: id, slot, index: 0};
                continue;
            }
            const deeper = this.firstEmptyPlace(children[0].id, depth + 1);
            if (deeper) return deeper;
        }
        return null;
    }

    /** ↓ out of the page's last block: a paragraph after it, typed in. */
    paragraphAfter(id, element) {
        const place = this.model.place(id);
        if (!place?.parent) return;
        // The field is left on purpose: the watch that gives a redrawn code
        // block its focus back must not take it from the new line (desk
        // round 1, R2: Firefox and WebKit lost the typing after code).
        this.fieldTyped = null;
        element.blur();
        this.fieldFocus = null;
        this.insertChoice({type: "content.paragraph"}, {parent: place.parent.id, slot: place.slot, index: place.index + 1});
    }

    /**
     * One edit of a table from its bar or the keys: rows above or below,
     * columns before or after, a row or a column removed. The table's limits
     * say no with a reason in the status line; the caret goes back to a cell.
     */
    tableAction(id, key, op, row, column, focus = null) {
        const result = this.model.editTableField(id, key, {op, row, column});
        if (!result?.ok) {
            this.say(this.sfWord(`refused-${result?.reason ?? "unknown"}`), {tone: "error"});
            return;
        }
        const rows = this.model.valueAt(id, key) ?? [];
        const width = Math.max(1, ...rows.map((cells) => cells.length));
        const r = Math.min(rows.length - 1, op === "row-before" ? row : op === "row-after" ? row + 1 : row);
        const c = Math.min(width - 1, op === "column-before" ? column : op === "column-after" ? column + 1 : column);
        this.pendingField = {id, path: focus ?? `${key}.${Math.max(0, r)}.${Math.max(0, c)}`, at: "end"};
        this.say(this.sfWord(`table-done-${op}`));
        this.redraw();
    }

    /** The caret's column aligned from the table bar: the caret stays in its cell. */
    tableAlign(id, key, column, value) {
        const result = this.onColumnValue(id, key, column, value);
        if (result.ok && !result.same) this.say(this.sfWord("table-done-align"));
    }

    /** The table bar above the table whose cell has the caret: never over the page's text (S2's rule). */
    placeTableBar(canvas, box, retry = 0) {
        const bar = this.querySelector(".sf-editor-tablebar");
        if (!bar) return;
        const focus = this.fieldFocus;
        const cell = focus ? [...(this.pageElement?.querySelectorAll("[data-sf-editor-field]") ?? [])].find((entry) => entry.dataset.sfEditorOwner === focus.id && entry.dataset.sfEditorField === focus.path) : null;
        const table = cell?.closest(`[${TABLE_MARK}]`);
        if (!table || !canvas || !box) {
            bar.style.visibility = "hidden";
            return;
        }
        if (!bar.offsetWidth) {
            // Drawn this frame: measured in the next.
            bar.style.visibility = "hidden";
            if (retry < 3) requestAnimationFrame(() => this.placeTableBar(this.canvasElement, this.canvasElement?.getBoundingClientRect(), retry + 1));
            return;
        }
        const rect = table.getBoundingClientRect();
        const width = bar.offsetWidth;
        const height = bar.offsetHeight;
        const gap = this.space("--sf-space-1\\/2");
        const frame = this.querySelector(".sf-editor-frame")?.getBoundingClientRect() ?? box;
        const end = this.isRtl ? rect.left : rect.right - width;
        const start = this.isRtl ? rect.right - width : rect.left;
        const candidates = [
            {left: end, top: rect.top - height - gap, side: "above"},
            {left: start, top: rect.top - height - gap, side: "above"},
            {left: end, top: rect.bottom + gap, side: "below"},
            {left: start, top: rect.bottom + gap, side: "below"},
            {left: this.isRtl ? frame.left - width - gap : frame.right + gap, top: Math.max(rect.top, box.top + gap), side: "beside"},
        ];
        if (rect.top < box.top) candidates.unshift({left: end, top: box.top + gap, side: "inside"});
        // Last: just inside the canvas's top or bottom edge, over the table's end.
        candidates.push({left: end, top: box.top + gap, side: "inside"}, {left: end, top: box.bottom - height - gap, side: "inside"});
        const chosen = this.freeSpot(candidates, {width, height}, box, []) ?? this.leastCovered(candidates, {width, height}, box, []);
        // Never out of the canvas, whichever spot won.
        const spot = {
            ...chosen,
            top: Math.min(Math.max(chosen.top, box.top + gap), box.bottom - height - gap),
            left: Math.min(Math.max(chosen.left, box.left + gap), box.right - width - gap),
        };
        Object.assign(bar.style, {
            visibility: "visible",
            insetBlockStart: `${spot.top - box.top + canvas.scrollTop}px`,
            insetInlineStart: `${(this.isRtl ? box.right - spot.left - width : spot.left - box.left) + canvas.scrollLeft}px`,
        });
        bar.dataset.side = spot.side;
    }

    // ------------------------------------------------------------ typing

    /** Starts typing in a drawn text element through sf-editor-inline, at an offset or "end". */
    activate(id, at = "end") {
        const element = this.textElement(id);
        if (!element || !this.model.typesOnCanvas(id)) return;
        if (this.sessionElement === element && this.session) {
            setCaret(element, at);
            return;
        }
        this.finishSession(false);
        const content = this.model.textOf(id, "content");
        const carrier = this.querySelector("sf-editor-inline");
        const options = {content, nodeId: id, label: this.typeLabel(this.model.textNode(id)?.type), links: true, toolbar: "selection"};
        try {
            this.session = typeof carrier?.edit === "function" ? carrier.edit(element, options) : startInlineEdit(element, options);
        } catch {
            return;
        }
        this.sessionElement = element;
        this.sessionId = id;
        // A heading being typed stays a heading: the textbox role the inline
        // session gives is not one a heading may take (its editable state says
        // enough); the session puts the attributes back when it ends.
        if (/^H[1-6]$/u.test(element.tagName)) {
            element.removeAttribute("role");
            element.removeAttribute("aria-multiline");
        }
        element.focus({preventScroll: true});
        setCaret(element, at);
        this.model.startTyping(id);
        this.gutterId = this.model.place(id)?.node.id ?? "";
        this.refresh();
        this.placeOverlays();
    }

    /**
     * The caret a press put stays in the text it started: WebKit's own
     * selection for the press runs after pointerdown and can land in another
     * element (a dimmed part's mark), leaving the session with no caret, so
     * what is typed went nowhere. When the press ends, a caret outside the
     * text is put back where the press landed; a selection made inside it is
     * kept. A press on a marked word (bold, a link) removes the pressed node
     * from the page, as the session draws the text anew: WebKit then gives the
     * focus to the page's body and the session ends; the typing starts again (1.17.2).
     */
    holdCaret(at) {
        const element = this.sessionElement;
        const id = this.sessionId;
        if (!element) return;
        const doc = this.ownerDocument;
        const put = () => {
            if (!this.session && element.isConnected && doc.activeElement === doc.body && this.model.selected === this.model.place(id)?.node.id) {
                this.activate(id, at);
                return;
            }
            if (this.sessionElement !== element || !element.isConnected) return;
            const selection = doc.getSelection();
            if (selection?.rangeCount && element.contains(selection.anchorNode)) return;
            setCaret(element, at);
        };
        doc.addEventListener("pointerup", () => setTimeout(put), {once: true, capture: true});
    }

    /** Ends the typing session; the text is already in the Document. */
    finishSession(redrawText = true) {
        const session = this.session;
        const element = this.sessionElement;
        const id = this.sessionId;
        this.session = null;
        this.sessionElement = null;
        this.sessionId = "";
        if (!session) return;
        try {
            session.commit();
        } catch {
            // the element left the page with its session
        }
        // The inline session puts the element's first DOM back when it commits
        // and leaves the saved text to its host. The session is already
        // forgotten here, so the listener of its commit does not draw it: the
        // text is drawn from the model in every case (a caller that redraws
        // the whole canvas next only does it twice).
        const content = element?.isConnected ? this.model.textOf(id, "content") : null;
        if (content) element.replaceChildren(renderInlineDom(element.ownerDocument, content));
    }

    caretOffset() {
        const element = this.sessionElement;
        const selection = this.ownerDocument.getSelection();
        if (!element || !selection?.rangeCount || !element.contains(selection.anchorNode)) return "end";
        const range = selection.getRangeAt(0);
        return textOffset(element, range.startContainer, range.startOffset);
    }

    onInlineInput(event) {
        event.stopPropagation();
        const element = event.target;
        if (element !== this.sessionElement) return;
        const id = this.sessionId;
        const content = event.detail?.content ?? readInlineDom(element);
        const written = this.model.setText(id, "content", content);
        // Text the check refuses is not kept; the line says so and the
        // text is drawn from the model again when typing ends.
        if (written?.reason === "invalid") this.say(this.sfWord("refused-invalid"), {tone: "error"});
        this.refresh();
        const node = this.model.textNode(id);
        if (node?.type === "content.paragraph" && !id.includes(":")) {
            const made = this.model.markdownShortcut(id);
            if (made.ok) {
                this.redraw();
                this.afterDraw(() => this.activate(made.id, 0));
                return;
            }
            // The shortcut's type is not printed: the line stays text, the status line says why.
            // Said once while the line still starts with it, not on every key.
            if (made.reason === "not-printed" && this.refusedShortcut !== id) this.say(this.sfWord("refused-not-printed"));
            this.refusedShortcut = made.reason === "not-printed" ? id : "";
            this.watchSlash(id, element);
        }
        this.placeOverlays();
    }

    /** / in an empty line opens the catalogue on the Text tab, filtered by what follows the slash. */
    watchSlash(id, element) {
        const words = this.model.textOf(id, "content").filter((entry) => entry.type === "text").map((entry) => entry.value).join("");
        // A name of two words is typed whole («/пустое место», 1.13.0 remark
        // 11): the words may hold spaces; a space that leaves nothing found
        // closes the list, so a slash in running text stays text.
        const match = /^\/(\S[^\n]{0,60})?$/u.exec(words);
        if (!match) {
            if (this.pop?.mode === "slash") this.closeCatalogue();
            return;
        }
        const at = locate(this.model.doc.root, id);
        if (!at?.parent) return;
        const query = match[1] ?? "";
        if (/\s/u.test(query) && this.pop?.mode === "slash") {
            const before = this.popQuery;
            this.popQuery = query;
            const found = this.popItems().length;
            this.popQuery = before;
            if (!found) {
                this.closeCatalogue();
                return;
            }
        }
        if (/\s/u.test(query) && this.pop?.mode !== "slash") return;
        if (this.pop?.mode !== "slash") this.openCatalogue(element, {parent: at.parent.id, slot: at.slot, index: at.index + 1}, "slash", id);
        this.popQuery = query;
        this.popActive = 0;
        this.refresh();
    }

    // ------------------------------------------------------------ keys

    onKeydown(event) {
        if (event.defaultPrevented || event.isComposing) return;
        const key = event.key;
        if (this.pop && this.onCatalogueKey(event)) return;
        if (this.helpOpen && key === "Escape") {
            event.preventDefault();
            this.helpOpen = null;
            this.refresh();
            this.querySelector(".sf-editor-help-open button")?.focus();
            return;
        }
        // The gear's quick fields close on Escape wherever the focus is (S3).
        if (this.quickFor && key === "Escape") {
            event.preventDefault();
            this.closeQuick(true);
            return;
        }
        if (this.hearShortcut(event)) return;
        if (event.target.closest?.(KEY_PANELS)) return;
        // A table cell: Shift+F10 or the menu key goes into the table's bar.
        const cell = event.target.closest?.("[data-sf-editor-field]");
        if (cell && (key === "ContextMenu" || (event.shiftKey && key === "F10")) && this.focusTableBar(cell)) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        // A chosen or typed-in part (a tab, a step, a column): Shift+F10 or the
        // menu key goes into its bar.
        const part = this.itemFocus();
        if (part && (key === "ContextMenu" || (event.shiftKey && key === "F10")) && this.focusItemBar()) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        if (event.target.closest?.("[data-sf-editor-field]")) return this.onFieldKey(event);
        if (this.session) return this.onTypingKey(event);
        const id = this.model.selected;
        if (key === "Escape") {
            event.preventDefault();
            if (this.lockNote) this.lockNote = null;
            this.model.up();
            this.choose(this.model.selected);
            return;
        }
        if (!id) {
            if (key === "Enter") {
                event.preventDefault();
                this.model.down();
                this.choose(this.model.selected);
            } else if (key === "ArrowDown" || key === "ArrowUp") {
                event.preventDefault();
                this.chooseNeighbour(null, key === "ArrowUp" ? -1 : 1);
            }
            return;
        }
        if (key === "Enter") {
            event.preventDefault();
            const result = this.model.down();
            if (result.typing) {
                this.activate(result.id, "end");
                return;
            }
            // Enter on a site block's instance goes into its first text (G-40).
            if (result.reason === "closed" && this.typeInInstance(id)) return;
            // Enter on a block typed in its fields (a table, code, a list)
            // puts the caret in its first field, as Enter on a paragraph
            // puts it in the text (S4: a table follows the paragraph's rule).
            if (!result.ok && this.focusFirstField(id)) return;
            // Enter on an empty box (a section after its variant was chosen)
            // goes down into a line typed in its first empty place (1.13.0,
            // remark 12: the landing built by hand had no way in).
            const inside = !result.ok ? this.firstEmptyPlace(id) : null;
            if (inside) return void this.insertChoice({type: "content.paragraph"}, inside);
            this.choose(this.model.selected);
            return;
        }
        if (key === "ArrowUp" || key === "ArrowDown") {
            event.preventDefault();
            this.chooseNeighbour(id, key === "ArrowUp" ? -1 : 1);
            return;
        }
    }

    /** The editor's actions in the page's one registry (SF.shortcuts), named in the editor's language. */
    registerShortcuts() {
        const registry = globalThis.SF?.shortcuts;
        const named = `${this.sfWord("keys-group")} ${this.sfWord("undo-label")}`;
        if (!registry || !this.listening || this.shortcutsNamed === named) return;
        this.shortcutsNamed = named;
        // The same id on the same element registered again moves the entry.
        this.shortcutStops = ACTIONS.map(({name, keys, word, overrides}) => registry.register(`editor.${name}`, keys, (event) => this.runShortcut(name, event), {
            scope: "component",
            element: this,
            label: this.sfWord(word),
            group: this.sfWord("keys-group"),
            when: (event) => this.takesShortcut(name, event),
            overrides,
            repeat: true,
        }));
    }

    unregisterShortcuts() {
        for (const stop of this.shortcutStops ?? []) stop();
        this.shortcutStops = null;
        this.shortcutsNamed = "";
    }

    /**
     * The registry listens on the document, after everything inside the page:
     * text being typed would take undo first. So a key of the editor's is
     * handed to the registry on its way in; it still decides who runs, and
     * the document's listener then finds the key taken.
     */
    hearShortcut(event) {
        const registry = globalThis.SF?.shortcuts;
        const own = ACTIONS.some(({name, keys}) => pressed(event, keys) && this.takesShortcut(name, event));
        if (!own || !registry?.handle(event)) return false;
        event.stopPropagation();
        return true;
    }

    /** Whether an action's key is the editor's where the focus is; false leaves the key to the page. */
    takesShortcut(name, event) {
        // Called without a key (SF.shortcuts.run): by what is chosen alone.
        const target = event?.target;
        const panel = target?.closest?.(KEY_PANELS);
        if (name === "undo" || name === "redo") {
            // The chosen block's own bar (the gear, +, the grip) is no field: undo works there.
            return !panel || Boolean(target.closest(".sf-editor-toolbar, .sf-editor-tablebar") && !target.closest("input, textarea, select, [contenteditable]"));
        }
        // Both side panels closed or opened: a wide screen; elsewhere they are drawers.
        if (name === "panels") return this.layout === "wide";
        if (panel) return false;
        const id = this.model.selected;
        const part = this.itemFocus();
        // Alt+arrows move a part along its collection, in a column with Shift while its text has the caret.
        if (part && event && this.itemStep(event, part)) return true;
        if (name === "left" || name === "right") return false;
        if (target?.closest?.("[data-sf-editor-field]")) return false;
        if (this.session) return (name === "up" || name === "down") && Boolean(event?.shiftKey);
        if (!id) return false;
        if (name === "item-before" || name === "item-after") return Boolean(this.model.itemOf(id));
        if (name === "rename") return Boolean(this.model.itemOf(id)?.can.rename);
        return true;
    }

    runShortcut(name, event) {
        const id = this.session ? this.sessionId : this.model.selected;
        const part = event ? this.itemFocus() : null;
        const along = part ? this.itemStep(event, part) : 0;
        if (along) this.onItem(along < 0 ? "back" : "forward");
        else if (name === "undo" || name === "redo") this.history(name);
        else if (name === "panels") this.togglePanels();
        else if (name === "up" || name === "down") this.moveBy(id, name === "up" ? -1 : 1);
        else if (name === "step-up" || name === "step-down") this.stepMove(id, name === "step-up" ? -1 : 1);
        else if (name === "duplicate") this.run(this.model.duplicate(id), "duplicated-text");
        else if (name === "remove") this.run(this.model.remove(id), "removed-text");
        else if (name === "item-before" || name === "item-after") this.onItem(name.slice("item-".length));
        else if (name === "rename") this.onItem("rename");
        else return false;
        return true;
    }

    /** ↑ ↓: the block before or after (the first one when nothing is chosen), brought into view. */
    chooseNeighbour(id, delta) {
        const next = this.model.neighbour(id, delta);
        if (!next) return;
        this.choose(next);
        this.blockElement(next)?.scrollIntoView?.({block: "nearest", inline: "nearest"});
    }

    onTypingKey(event) {
        const key = event.key;
        const id = this.sessionId;
        if (key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            this.finishSession();
            this.model.up();
            this.choose(this.model.selected);
            this.canvasElement?.focus({preventScroll: true});
            return;
        }
        if (id.includes(":")) {
            if (key === "Enter") {
                event.preventDefault();
                event.stopPropagation();
            }
            return;
        }
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key) && !event.shiftKey && !event.altKey && !event.metaKey && !event.ctrlKey
            && this.crossBlock(id, key)) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        if (key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            event.stopPropagation();
            const offset = this.caretOffset();
            const result = this.model.splitText(id, offset === "end" ? Infinity : offset);
            if (result.ok) {
                this.redraw();
                this.afterDraw(() => this.activate(result.id, 0));
            }
            return;
        }
        if (key === "Backspace" && this.caretOffset() === 0 && this.ownerDocument.getSelection()?.isCollapsed) {
            const result = this.model.joinBack(id);
            if (result.ok) {
                event.preventDefault();
                event.stopPropagation();
                this.redraw();
                this.afterDraw(() => this.activate(result.id, result.offset));
            }
        }
    }

    /**
     * The arrows across blocks while typing (owner 2026-12-11, 1.12.0): ↑ on
     * a text's first line and ↓ on its last go to the text block before or
     * after, the caret at the same horizontal place; ← at a text's start and
     * → at its end go to that block's end or start. A block with no text on
     * the way is chosen. Returns whether the key was taken.
     */
    crossBlock(id, key) {
        const element = this.sessionElement;
        const selection = this.ownerDocument.getSelection();
        if (!element || !selection?.rangeCount || !selection.isCollapsed) return false;
        const back = key === "ArrowUp" || key === "ArrowLeft";
        if (key === "ArrowLeft" || key === "ArrowRight") {
            const offset = this.caretOffset();
            const length = inlineLength(this.model.textOf(id, "content"));
            if (back ? offset !== 0 : offset !== "end" && offset < length) return false;
        } else if (!this.caretOnEdgeLine(element, selection.getRangeAt(0), back)) return false;
        const caret = selection.getRangeAt(0).getClientRects()[0] ?? null;
        return this.goNeighbour(id, key, caret ? caret.left : null);
    }

    /** The arrow's way out of a block to the one before or after it in reading order: typed in at the caret's place, or chosen. */
    goNeighbour(id, key, x) {
        const back = key === "ArrowUp" || key === "ArrowLeft";
        const order = this.readingOrder();
        const at = order.indexOf(id);
        const target = at === -1 ? null : order[at + (back ? -1 : 1)];
        if (!target) return false;
        if (this.fieldFocus) {
            this.fieldTyped = null;
            this.ownerDocument.activeElement?.blur?.();
            this.fieldFocus = null;
        }
        // Into a table: its first cell, or its last one going back (owner
        // 2026-12-12: the arrows pass through a table as through text).
        const cells = [...(this.pageElement?.querySelectorAll("[data-sf-editor-field]") ?? [])]
            .filter((entry) => entry.dataset.sfEditorOwner === target && /\.\d+\.\d+$/u.test(entry.dataset.sfEditorField));
        if (cells.length) {
            this.finishSession();
            this.choose(target);
            return this.focusField(target, cells[back ? cells.length - 1 : 0].dataset.sfEditorField, back ? "end" : 0);
        }
        if (this.model.typesOnCanvas(target) && this.textElement(target)) {
            this.activate(target, back ? "end" : 0);
            if (x !== null && (key === "ArrowUp" || key === "ArrowDown")) this.caretAtX(this.textElement(target), x, back);
            this.textElement(target)?.scrollIntoView?.({block: "nearest", inline: "nearest"});
            return true;
        }
        this.finishSession();
        this.choose(target);
        this.canvasElement?.focus({preventScroll: true});
        this.blockElement(target)?.scrollIntoView?.({block: "nearest", inline: "nearest"});
        return true;
    }

    /** Whether a collapsed caret stands on its text's first line (top) or last line (else). */
    caretOnEdgeLine(element, range, top) {
        const caret = range.getClientRects()[0];
        const all = this.ownerDocument.createRange();
        all.selectNodeContents(element);
        const lines = all.getClientRects();
        if (!caret || !lines.length) return top ? this.caretOffset() === 0 : true;
        const height = Number.parseFloat(getComputedStyle(element).lineHeight) || caret.height || 16;
        return top ? caret.top < lines[0].top + height / 2 : caret.bottom > lines[lines.length - 1].bottom - height / 2;
    }

    /** The caret at x on a text's last line (last) or first line. */
    caretAtX(element, x, last) {
        if (!element) return;
        const all = this.ownerDocument.createRange();
        all.selectNodeContents(element);
        const lines = all.getClientRects();
        if (!lines.length) return;
        const line = last ? lines[lines.length - 1] : lines[0];
        const box = element.getBoundingClientRect();
        const left = Math.min(Math.max(x, box.left + 1), box.right - 1);
        const y = line.top + line.height / 2;
        const document = this.ownerDocument;
        let range = null;
        if (typeof document.caretPositionFromPoint === "function") {
            const position = document.caretPositionFromPoint(left, y);
            if (position) {
                range = document.createRange();
                range.setStart(position.offsetNode, position.offset);
            }
        } else if (typeof document.caretRangeFromPoint === "function") range = document.caretRangeFromPoint(left, y);
        if (!range || !element.contains(range.startContainer)) return;
        range.collapse(true);
        const selection = document.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
    }

    /** The blocks the arrows step through, in reading order: content blocks with text, and content blocks with no blocks inside; none locked. */
    readingOrder() {
        const order = [];
        const visit = (node) => {
            const inside = Object.values(node.slots ?? {}).flat().filter(Boolean);
            const content = node !== this.model.doc.root && !String(node.type).startsWith("layout.");
            if (content && !this.model.lockOf(node.id) && (!inside.length || this.model.typesOnCanvas(node.id))) order.push(node.id);
            inside.forEach(visit);
        };
        visit(this.model.doc.root);
        return order;
    }

    history(direction) {
        this.finishSession(false);
        const result = direction === "redo" ? this.model.redo() : this.model.undo();
        if (!result.ok) return refused(result.reason);
        this.closeCatalogue();
        this.redraw();
        // After every history step the frame, the floating bar and the gutter
        // are placed again once the page has its new layout (the next frame
        // after the draw): a frame left at the old place once crossed the text.
        this.afterDraw(() => requestAnimationFrame(() => this.placeOverlays()));
        this.say(this.sfWord(direction === "redo" ? "redone-text" : "undone-text"));
        return applied();
    }

    moveBy(id, delta) {
        const typing = Boolean(this.session);
        const result = this.model.moveBy(id, delta);
        if (!result.ok) {
            // A part at its block's edge (the first list item and Alt+↑) stays in its block: said so.
            const at = this.model.place(id);
            const part = at?.node && ["content.list-item", "content.tab", "content.step"].includes(at.node.type);
            if (result.reason === "edge" && part) this.say(this.sfWord("refused-item-parent", {vars: {parent: this.typeLabel(at.parent.type)}}), {tone: "error"});
            else if (result) this.say(this.refusalText(result), {tone: "error"});
            return;
        }
        this.redraw();
        if (typing) this.afterDraw(() => this.activate(this.model.typing?.id ?? id, "end"));
        this.say(this.sfWord("moved-text"));
    }

    run(result, said) {
        if (!result.ok) {
            this.say(this.refusalText(result), {tone: "error"});
            return result;
        }
        this.redraw();
        const typed = this.model.typing?.id;
        if (typed) this.afterDraw(() => this.activate(this.model.typing?.id ?? typed, "end"));
        if (said) this.say(this.sfWord(said));
        return result;
    }

    /**
     * Says what happened in the status line. The line has no part of the
     * template inside it: its text is written here only, so a render never
     * meets nodes it did not make (writing into a template part broke every
     * later render, G-27).
     */
    say(text, {tone = ""} = {}) {
        // While the page cannot be saved, every word in the line says why too.
        const reason = this.main && !this.main.valid ? this.invalidReason : "";
        if (reason && text && !text.includes(reason)) text = `${text} ${reason}`;
        this.notice = text;
        const live = this.querySelector(".sf-editor-live");
        if (!live) return;
        live.textContent = text;
        // Drop variant 2 (owner 2026-12-04): the line is seen, not only heard. It
        // stands in the status line a moment (the phone prototype's 2.4 s), a
        // refusal or a reason the page cannot be saved longer; the text stays
        // in the live region for a reader.
        const error = tone === "error" || Boolean(reason && text);
        live.dataset.tone = error ? "error" : "";
        clearTimeout(this.noticeTimer);
        if (!text) {
            if (this.noticeShown) {
                this.noticeShown = null;
                this.refresh();
            }
            return;
        }
        // Seen in the status line under the canvas, never as a box over the
        // page's text (desk return R2, 1.9.0 round 2); the live region above
        // stays for a screen reader only.
        this.noticeShown = {text, tone: error ? "error" : ""};
        this.refresh();
        this.noticeTimer = setTimeout(() => {
            this.noticeShown = null;
            this.refresh();
        }, error ? NOTICE_ERROR_MS : NOTICE_MS);
    }

    // ------------------------------------------------------------ the catalogue

    catalogue(place) {
        return catalogueAt(this.model, place, {word: (key) => this.word(key), groups: CATALOGUE_GROUPS});
    }

    /** Opens the catalogue at a place: the + between blocks, / in text. */
    openCatalogue(anchor, place, mode, slashId = "") {
        // The + is an sf-button-icon, whose host is display: contents and has
        // no box: the catalogue stands by the button it draws (G-37).
        const rect = boxOf(anchor) ?? {left: 0, right: 0, bottom: 0, top: 0};
        // The one list of sections (1.2.0): between blocks the + opens on the
        // sections, in a text flow and for / on Text, when the place takes some;
        // a place that takes one section only (a named place of media) opens it.
        const wanted = sectionForPlace(this.model, place, mode);
        const fitting = sectionsOf(this.catalogue(place).items);
        const section = wanted && fitting.some((entry) => entry.id === wanted) ? wanted : fitting.length === 1 ? fitting[0].id : "";
        this.pop = {mode, place, slashId, x: rect.left, y: rect.bottom + 4, above: rect.top - 4, section};
        this.popQuery = "";
        this.popActive = 0;
        this.refresh();
        requestAnimationFrame(() => {
            this.keepPopInView();
            if (mode !== "slash") this.querySelector(".sf-editor-pop input, .sf-editor-pop sf-input")?.focus?.();
        });
    }

    /** The catalogue stays inside the window: moved left at the end edge, above its anchor at the bottom. */
    keepPopInView() {
        const element = this.querySelector(".sf-editor-pop");
        const view = this.ownerDocument.defaultView;
        if (!element || !this.pop || !view) return;
        const box = element.getBoundingClientRect();
        const margin = 8;
        let {x, y} = this.pop;
        let height = this.pop.height ?? null;
        if (x + box.width > view.innerWidth - margin) x = Math.max(margin, view.innerWidth - margin - box.width);
        // Below the + when it fits, else above it; when neither fits, the
        // larger room, the list capped to it and scrolled: every option can
        // be reached (G-41).
        const below = view.innerHeight - margin - this.pop.y;
        const above = this.pop.above - margin;
        if (box.height <= below) y = this.pop.y;
        else if (box.height <= above) y = this.pop.above - box.height;
        else if (below >= above) {
            y = this.pop.y;
            height = Math.floor(below);
        } else {
            height = Math.floor(above);
            y = this.pop.above - height;
        }
        if (x === this.pop.x && y === this.pop.y && height === (this.pop.height ?? null)) return;
        this.pop = {...this.pop, x, y, ...(height ? {height} : {})};
        this.refresh();
    }

    closeCatalogue() {
        if (!this.pop) return;
        this.pop = null;
        this.refresh();
    }

    /** The sections the catalogue's place takes, as the library lists them. */
    popSections() {
        return this.pop ? sectionsOf(this.catalogue(this.pop.place).items) : [];
    }

    /**
     * What the catalogue lists: with a search, what it found in every
     * section, each block once under its own section, Text first; in an open
     * section, its blocks (a type there from another section too); else
     * nothing, the list of sections stands.
     */
    popItems() {
        if (!this.pop) return [];
        const at = this.catalogue(this.pop.place);
        if (this.popQuery) {
            const found = searchItems(at.items, this.popQuery, {word: (key) => this.word(key), words: (key) => this.wordsOf(key)});
            return sectionsOf(found, {own: true}).flatMap((section) => section.types.flatMap((type) => type.items));
        }
        if (!this.pop.section) return [];
        return sectionsOf(at.items).find((section) => section.id === this.pop.section)?.types.flatMap((type) => type.items) ?? [];
    }

    /** The options the keys move over: the sections, or the blocks. */
    popOptions() {
        if (!this.pop) return [];
        if (this.popQuery || this.pop.section) return this.popItems();
        return this.popSections().map((section) => ({section: section.id}));
    }

    /** Opens a section of the catalogue in place («» goes back to the sections). */
    openPopSection(id) {
        if (!this.pop) return;
        this.pop = {...this.pop, section: id};
        this.popActive = 0;
        this.refresh();
        requestAnimationFrame(() => {
            this.keepPopInView();
            if (this.pop?.mode !== "slash") this.querySelector(".sf-editor-pop sf-input input")?.focus();
        });
    }

    onCatalogueKey(event) {
        const items = this.popOptions();
        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            this.closeCatalogue();
            return true;
        }
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            event.stopPropagation();
            this.popActive = (this.popActive + (event.key === "ArrowDown" ? 1 : -1) + items.length) % Math.max(1, items.length);
            this.refresh();
            return true;
        }
        if (event.key === "Enter" && items[this.popActive]) {
            event.preventDefault();
            event.stopPropagation();
            const option = items[this.popActive];
            if (option.section) this.openPopSection(option.section);
            else this.chooseItem(option);
            return true;
        }
        // Back to the sections: ← or Backspace in an empty search (the + only:
        // with / those keys edit the text).
        if (this.pop.mode !== "slash" && this.pop.section && !this.popQuery && (event.key === "ArrowLeft" || event.key === "Backspace")) {
            event.preventDefault();
            event.stopPropagation();
            this.openPopSection("");
            return true;
        }
        if (this.pop.mode !== "slash" && !this.popQuery && !this.pop.section && event.key === "ArrowRight" && items[this.popActive]?.section) {
            event.preventDefault();
            event.stopPropagation();
            this.openPopSection(items[this.popActive].section);
            return true;
        }
        return false;
    }

    chooseItem(item) {
        const pop = this.pop;
        this.closeCatalogue();
        const choice = {type: item.type, ...(item.variant ? {variant: item.variant} : {})};
        if (pop?.mode === "slash") {
            this.finishSession(false);
            const result = this.model.insertFromSlash(choice, pop.slashId);
            this.remember(item);
            const named = this.nameFirst(result);
            const done = this.run(result, "inserted-text");
            if (named) this.afterDraw(() => this.focusName(named.id, named.title));
            else if (result.ok) this.typeInInserted({line: true});
            return done;
        }
        return this.insertChoice(choice, pop?.place ?? null, item);
    }

    insertChoice(choice, place, item = null) {
        this.finishSession(false);
        const result = this.model.insert(choice, place);
        if (result.ok) this.remember(item ?? choice);
        const named = this.nameFirst(result);
        const done = this.run(result, "inserted-text");
        if (named) this.afterDraw(() => this.focusName(named.id, named.title));
        else if (result.ok) this.typeInInserted();
        return done;
    }

    /**
     * A new block that is, or opens with, a named part (steps, a question, a
     * card; in-place actions 1.13.0) starts in that part's name: what is
     * typed next titles it, its body comes after. Chosen before the insert
     * is drawn, so no typing session starts in its body. False with none.
     */
    nameFirst(result) {
        const node = result?.ok ? this.model.node(this.model.selected) : null;
        if (!node) return false;
        const first = (entry) => Object.values(entry.slots ?? {}).find((list) => list.length)?.[0] ?? null;
        const part = [node, first(node)].find((entry) => entry && this.model.itemOf(entry.id)?.titleField);
        const title = part ? this.model.itemOf(part.id).titleField : null;
        // A tab comes named («1»): its body is typed first, as before.
        if (!part || title === "label") return false;
        this.model.finishTyping();
        this.model.typing = null;
        this.model.selected = part.id;
        return {id: part.id, title};
    }

    /**
     * After an insert, a block with no typing session of its own (code, a
     * formula, a step's title) gets the caret in its first field typed in
     * place, so what is typed next goes in it (owner remark 7, 2026-12-12:
     * the text typed after /код was lost). A block with no such field keeps
     * the keys on the canvas: the catalogue's item that had the focus is
     * gone (1.12.0 usability pass).
     */
    typeInInserted({line = false} = {}) {
        if (this.model.typing) return;
        const id = this.model.selected;
        this.afterDraw(() => requestAnimationFrame(() => {
            if (this.model.typing || this.model.selected !== id || this.session) return;
            this.wireFields();
            if (id && this.focusFirstField(id)) return;
            // An empty box (a section, columns, a card) gets a line in its
            // first empty place that takes text, typed in (owner remark 7,
            // 2026-12-12: what was typed after /секция was lost).
            const inside = id ? this.firstEmptyPlace(id) : null;
            if (inside) return void this.insertChoice({type: "content.paragraph"}, inside);
            // A block whose text is a panel field (a button's words) opens its
            // quick fields with the caret in that field: what is typed next
            // names it (owner remark 7, 2026-12-12: /кнопка lost the words).
            if (id && this.namedInPanel(id)) return void this.onGear(id);
            // A line typed with / goes on below a divider or a gap: the next
            // line is typed in, as after any text (owner remark 7).
            if (line && LINE_BLOCKS.includes(this.model.node(id)?.type)) {
                const place = this.model.place(id);
                if (place?.parent) return void this.insertChoice({type: "content.paragraph"}, {parent: place.parent.id, slot: place.slot, index: place.index + 1});
            }
            if (!this.contains(this.ownerDocument.activeElement)) this.canvasElement?.focus({preventScroll: true});
        }));
    }

    /**
     * Whether the gear has anything to open (owner remark 10, 1.13.0): a
     * field of the panel, a variant to choose, or own classes in developer
     * mode, as the panel's «no parameters» hint asks. With none the gear
     * stands with + and the grip, off, its title saying why.
     */
    hasSettings(id) {
        const node = this.model.node(id);
        if (!node) return false;
        if (!this.model.isForeign(id) && this.formOf(id).some((field) => field.visibility !== "hidden")) return true;
        if (this.model.variants(id).list.length) return true;
        return Boolean(this.model.rights?.layout && !this.model.manifestOf(node.type)?.composed && this.developerMode);
    }

    /** The gear (S3): its quick fields beside the block; with none, the panel. */
    onGear(id) {
        if (!this.hasSettings(id)) return;
        if (this.quickFor === id) return this.closeQuick(true);
        // The gear shows while typing too (one state with + and the grip): its
        // press leaves the typing and chooses the block whose fields it opens.
        if (this.model.typing || this.fieldFocus || this.model.selected !== id) this.choose(id);
        const fields = this.quickFields({selected: this.model.node(id), form: this.model.isForeign(id) ? [] : this.formOf(id)});
        // On a phone the gear row is not drawn (C170 (4)): the block's fields
        // open in the settings drawer, its first field holding the caret, as
        // the empty picture's press does (desk round 1, R3: /кнопка lost the words).
        if (!fields.length || this.layout === "phone") return this.showSettings();
        this.quickFor = id;
        this.refresh();
        // The quick fields are the template's, not the page's: focused once
        // the template has drawn, never held for the next page draw (that
        // put the focus on the gear at a later delete, 1.12.0 usability pass).
        requestAnimationFrame(() => this.querySelector(".sf-editor-quick :is(input, textarea, select, button, [tabindex])")?.focus({preventScroll: true}));
    }

    closeQuick(focusGear) {
        if (!this.quickFor) return;
        this.quickFor = null;
        this.refresh();
        if (focusGear) requestAnimationFrame(() => this.querySelector(".sf-editor-gear button")?.focus({preventScroll: true}));
    }

    /**
     * The gear's fields (block standard F5): those the editor manifest marks
     * quick, at most five; a site block's first five exposed parameters.
     * Hidden fields are skipped; none, and the gear opens the panel.
     */
    quickFields(view) {
        const form = (view.form ?? []).filter((field) => field.visibility !== "hidden");
        const site = isComposed(this.model.manifestOf(view.selected?.type));
        return (site ? form : form.filter((field) => field.quick === true)).slice(0, QUICK_MAX);
    }

    /** The catalogue's second step: the chosen block becomes another variant of its type (S3). */
    chooseVariant(id, variantId) {
        this.finishSession(false);
        return this.run(this.model.setVariant(id, variantId), "variant-changed");
    }

    remember(item) {
        this.recent = pushRecent(this.recent, itemKey(item));
        this.writePreferences();
    }

    favourite(item) {
        this.favourites = toggleFavourite(this.favourites, itemKey(item));
        this.writePreferences();
        this.refresh();
    }

    // ------------------------------------------------------------ the gutter, the grip and drag

    /** The grip from the keyboard: Enter or Space opens its menu; Alt+arrows move. */
    onGripKey(event, id = this.gutterId) {
        if (!id) return;
        // ↓ opens the grip's menu as a menu button's (the tool row's arrows
        // are core's roving keys), and so do the menu key and Shift+F10 (C164 (2)).
        const opens = event.key === "Enter" || event.key === " " || (event.key === "ArrowDown" && !event.altKey && !event.shiftKey)
            || event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");
        if (opens) {
            event.preventDefault();
            event.stopPropagation();
            this.hintUsed();
            this.openGripMenu(id, event.currentTarget);
        } else if (pressedStep(event, KEYMAP.stepUp, KEYMAP.stepDown)) {
            event.preventDefault();
            event.stopPropagation();
            this.stepMove(id, event.key === "ArrowUp" ? -1 : 1);
        } else if (pressedStep(event, KEYMAP.up, KEYMAP.down)) {
            event.preventDefault();
            event.stopPropagation();
            this.moveBy(id, event.key === "ArrowUp" ? -1 : 1);
        }
    }


    onPlus(event) {
        this.hintUsed();
        const id = this.gutterId;
        const place = id ? this.model.placeAfter(id) : null;
        this.openCatalogue(event.currentTarget, place, "plus");
    }

    /** The grip: a press chooses the block and opens its menu; a pull moves it with drop lines. */
    onGripDown(event) {
        if (event.button !== 0 || !this.gutterId) return;
        this.hintUsed();
        this.startDrag(event, {kind: "move", id: this.gutterId});
    }

    onLibraryDown(event, item) {
        if (event.button !== 0) return;
        this.startDrag(event, {kind: "new", item});
    }

    startDrag(event, what) {
        const start = {x: event.clientX, y: event.clientY};
        const doc = this.ownerDocument;
        const pointer = event.pointerId;
        let moving = false;
        const controller = new AbortController();
        const signal = {signal: controller.signal};
        const move = (next) => {
            if (!moving && Math.hypot(next.clientX - start.x, next.clientY - start.y) < DRAG_THRESHOLD) return;
            if (!moving) {
                moving = true;
                this.drag = {...what, target: null};
                this.finishSession(false);
                this.classList.add("sf-editor-dragging");
                // Drop variant 2 (owner 2026-12-04): every place that takes the block is outlined from the start.
                this.drag.allowed = this.allowedSlots(this.drag);
                this.placeOverlays();
            }
            next.preventDefault();
            this.drag.refusal = null;
            this.drag.target = this.dropTarget(next.clientX, next.clientY);
            this.drag.point = {x: next.clientX, y: next.clientY};
            this.placeDropLine();
        };
        const end = (last) => {
            controller.abort();
            this.classList.remove("sf-editor-dragging", "sf-editor-refused");
            const drag = this.drag;
            this.drag = null;
            this.placeDropLine();
            if (!moving) {
                if (what.kind === "move") this.openGripMenu(what.id, event.target);
                else this.keysOnCanvas(this.insertChoice({type: what.item.type, ...(what.item.variant ? {variant: what.item.variant} : {})}, null, what.item));
                return;
            }
            if (last.type === "pointercancel" || !drag?.target) {
                this.placeOverlays();
                // Let go where no place takes the block: the line says why nothing moved.
                const why = last.type === "pointercancel" ? "" : this.dropRefusal(drag, last.clientX, last.clientY);
                if (why) this.say(why, {tone: "error"});
                return;
            }
            this.dropOn(drag, drag.target);
        };
        doc.addEventListener("pointermove", move, signal);
        doc.addEventListener("pointerup", end, signal);
        doc.addEventListener("pointercancel", end, signal);
        // A drag the browser lost (a window switch): the next move with no button clears it.
        doc.addEventListener("pointermove", (next) => {
            if (moving && next.buttons === 0 && next.pointerId === pointer) end(next);
        }, signal);
    }

    /**
     * Where a drop at a point lands: beside a block (its side), before or
     * after it in the nearest slot that takes the dragged type, or inside an
     * empty place. {place} or {beside: {id, side}}, with the line to draw.
     */
    /** The block of a container nearest a point in the container's gaps, by height, in its column; null when it has none there. */
    nearestChild(block, x, y) {
        let best = null;
        for (const element of block.element.querySelectorAll(`[${ID}]`)) {
            const child = this.blockAt(element);
            if (!child || child.id === block.id || this.blockAt(child.element.parentElement)?.id !== block.id) continue;
            if (this.drag?.kind === "move" && child.id === this.drag.id) continue;
            const r = child.element.getBoundingClientRect();
            if (!r.height) continue;
            // In its column first; the start inset beside them (where the
            // grip is held) counts as the column of the nearest by height.
            const off = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
            const distance = (y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0) + off * 4;
            if (!best || distance < best.distance) best = {child, distance};
        }
        return best?.child ?? null;
    }

    dropTarget(x, y) {
        const doc = this.ownerDocument;
        const under = doc.elementFromPoint(x, y);
        if (!under || !this.pageElement?.contains(under)) return null;
        const type = this.drag.kind === "move" ? this.model.node(this.drag.id)?.type : this.drag.item.type;
        if (!type) return null;
        const empty = under.closest("[data-sf-editor-empty]");
        if (empty) {
            const place = this.model.placeInside(empty.dataset.sfEditorEmpty, empty.dataset.sfEditorSlot || undefined);
            if (place && this.model.accepts(place.parent, place.slot, type) && !this.model.placeLock(place.parent) && this.dropKept({place})) return {place, rect: empty.getBoundingClientRect(), edge: "inside"};
        }
        let block = this.blockAt(under);
        let held = false;
        // In the gap between two blocks of a section (its own margin or
        // padding) the point is on the section: the drop goes between the
        // block above and below it there, not after the whole section
        // (owner 2026-12-12).
        if (block) block = this.nearestChild(block, x, y) ?? block;
        while (block) {
            const at = locate(this.model.doc.root, block.id);
            if (!at?.parent) return null;
            if (this.drag.kind === "move" && (block.id === this.drag.id || locate(this.model.node(this.drag.id), block.id))) {
                block = this.blockAt(block.element.parentElement);
                continue;
            }
            const rect = block.element.getBoundingClientRect();
            const ratio = (x - rect.left) / Math.max(1, rect.width);
            // Beside (two columns) only on an explicit side target: the
            // block's outer edge band at its middle height. Near its top or
            // bottom the drop goes between blocks, the default (owner
            // 2026-12-12: a paragraph dragged by its grip, the pointer at
            // the start, offered columns instead of a place under another).
            const middle = (y - rect.top) / Math.max(1, rect.height);
            const sideways = this.model.rights.layout && middle > SIDE_BAND && middle < 1 - SIDE_BAND && (ratio < SIDE_ZONE || ratio > 1 - SIDE_ZONE) && rect.width > 160 && !["layout.section", "layout.columns"].includes(at.node.type);
            // A block inside another (a paragraph in a quote) gives its side to the outer block.
            const besideId = sideways ? this.model.besideTarget(block.id) ?? block.id : null;
            const beside = besideId && besideId !== block.id ? this.blockElement(besideId) : block.element;
            const outer = beside?.getBoundingClientRect();
            const outerRatio = outer ? (x - outer.left) / Math.max(1, outer.width) : 0.5;
            const besideAt = besideId ? locate(this.model.doc.root, besideId) : null;
            if (besideAt && (outerRatio < SIDE_ZONE || outerRatio > 1 - SIDE_ZONE) && this.model.standsBeside(type) && (this.drag.kind === "move" ? !locate(this.model.node(besideId), this.drag.id) : true) && !this.model.placeLock(besideAt.parent.id)) {
                const left = outerRatio < SIDE_ZONE;
                const beside = {id: besideId, side: (left !== this.isRtl) ? "left" : "right"};
                // Beside is an explicit target: the pointer held at the side
                // a moment (SIDE_HOLD). Passing by, as a block dragged by its
                // grip down the start edge does, it goes between blocks
                // (owner 2026-12-12).
                const key = `${beside.id}:${beside.side}`;
                const now = Date.now();
                if (this.drag.sideKey !== key) {
                    this.drag.sideKey = key;
                    this.drag.sideSince = now;
                    clearTimeout(this.drag.sideTimer);
                    const drag = this.drag;
                    drag.sideTimer = setTimeout(() => {
                        if (this.drag !== drag || !drag.point || drag.sideKey !== key) return;
                        drag.target = this.dropTarget(drag.point.x, drag.point.y);
                        this.placeDropLine();
                    }, SIDE_HOLD + 20);
                } else if (now - this.drag.sideSince >= SIDE_HOLD && this.dropKept({beside})) return {beside, rect: outer, edge: left ? "start" : "end"};
                held = true;
            }
            if (!held && this.drag.sideKey) {
                clearTimeout(this.drag.sideTimer);
                this.drag.sideKey = null;
            }
            held = false;
            const after = y > rect.top + rect.height / 2;
            const place = {parent: at.parent.id, slot: at.slot, index: at.index + (after ? 1 : 0)};
            if (this.model.accepts(place.parent, place.slot, type) || (this.drag.kind === "move" && this.model.place(this.drag.id)?.parent?.id === place.parent)) {
                if (!this.model.placeLock(place.parent) && this.dropKept({place})) return {place, rect, edge: after ? "after" : "before"};
            }
            block = this.blockAt(block.element.parentElement);
        }
        return null;
    }

    /**
     * Whether a drop there would be kept: the model makes it and takes it
     * back (wouldKeep), so a place whose result the Document's check refuses
     * (a list item outside its list) is never offered. Asked once per place
     * and drag. A drop on the block's own place is offered and changes nothing.
     */
    dropKept(target) {
        const drag = this.drag;
        if (!drag) return false;
        drag.kept ??= new Map();
        const key = JSON.stringify(target);
        let result = drag.kept.get(key);
        if (!result) {
            if (drag.kind === "move") {
                result = target.beside ? this.model.wouldKeep("dropBeside", drag.id, target.beside.id, target.beside.side) : this.model.wouldKeep("move", drag.id, target.place);
            } else {
                const choice = {type: drag.item.type, ...(drag.item.variant ? {variant: drag.item.variant} : {})};
                result = target.beside ? this.model.wouldKeep("insertBeside", choice, target.beside.id, target.beside.side) : this.model.wouldKeep("insert", choice, target.place);
            }
            drag.kept.set(key, result);
        }
        const kept = Boolean(result.ok || result.reason === "same");
        // The last place refused under the pointer, asked again or cached: said if the drop lands there (no line, nothing moves).
        if (!kept && result.reason !== "read-only") drag.refusal = result;
        return kept;
    }

    /**
     * The slots that take the dragged block (drop variant 2): the model's
     * answer, with the element each is drawn in: the slot's own holder in
     * its block, else the block, else the page for the page's own slot.
     */
    allowedSlots(drag) {
        const type = drag.kind === "move" ? this.model.node(drag.id)?.type : drag.item?.type;
        if (!type || this.isReadOnly) return [];
        const choice = drag.kind === "move" ? null : {type, ...(drag.item.variant ? {variant: drag.item.variant} : {})};
        const slots = this.model.slotsFor(type, drag.kind === "move" ? {movingId: drag.id} : {choice});
        const out = [];
        const seen = new Set();
        for (const entry of slots) {
            const block = this.blockElement(entry.parent);
            const holder = block ? [...block.querySelectorAll(`[data-sf-composition-slot="${cssEscape(entry.slot)}"]`)].find((candidate) => candidate.closest(`[${ID}]`) === block) ?? block : entry.parent === this.model.doc.root.id ? this.pageElement : null;
            if (!holder || seen.has(holder)) continue;
            seen.add(holder);
            out.push({...entry, element: holder});
        }
        return out;
    }

    /** Why a drop at a point is refused, or "" when the point is not on the page. */
    dropRefusal(drag, x, y) {
        if (!drag) return "";
        const under = this.ownerDocument.elementFromPoint(x, y);
        if (!under || !this.pageElement?.contains(under)) return "";
        return drag.refusal ? this.refusalText(drag.refusal) : this.sfWord("refused-place");
    }

    /** The outlines of the places that take the dragged block, and the reason at the pointer over one that does not. */
    placeAllowed() {
        const layer = this.querySelector(".sf-editor-allowed");
        const hint = this.querySelector(".sf-editor-drop-hint");
        const canvas = this.canvasElement;
        const drag = this.drag;
        if (layer) {
            if (!drag?.allowed?.length || !canvas) layer.replaceChildren();
            else {
                const box = canvas.getBoundingClientRect();
                const doc = this.ownerDocument;
                const boxes = drag.allowed.map((entry) => {
                    const rect = entry.element.getBoundingClientRect();
                    const outline = doc.createElement("div");
                    outline.className = "sf-editor-allowed-place";
                    Object.assign(outline.style, {
                        insetBlockStart: `${rect.top - box.top + canvas.scrollTop}px`,
                        insetInlineStart: `${(this.isRtl ? box.right - rect.right : rect.left - box.left) + canvas.scrollLeft}px`,
                        inlineSize: `${rect.width}px`,
                        blockSize: `${rect.height}px`,
                    });
                    return outline;
                });
                layer.replaceChildren(...boxes);
            }
        }
        const why = drag && !drag.target && drag.point ? this.dropRefusal(drag, drag.point.x, drag.point.y) : "";
        this.classList.toggle("sf-editor-refused", Boolean(why));
        if (!hint) return;
        if (!why) {
            hint.hidden = true;
            return;
        }
        hint.textContent = why;
        hint.hidden = false;
        // Beside the pointer, under it, as the prototype; kept inside the window.
        const width = hint.offsetWidth;
        const view = this.ownerDocument.documentElement.clientWidth;
        Object.assign(hint.style, {
            top: `${drag.point.y + 24}px`,
            left: `${Math.max(8, Math.min(drag.point.x + 12, view - width - 8))}px`,
        });
    }

    placeDropLine() {
        this.placeAllowed();
        const line = this.querySelector(".sf-editor-drop");
        const canvas = this.canvasElement;
        if (!line || !canvas) return;
        const target = this.drag?.target;
        if (!target) {
            line.hidden = true;
            return;
        }
        const box = canvas.getBoundingClientRect();
        const rect = target.rect;
        line.hidden = false;
        line.dataset.edge = target.edge;
        const top = rect.top - box.top + canvas.scrollTop;
        const left = rect.left - box.left + canvas.scrollLeft;
        if (target.edge === "start" || target.edge === "end") {
            Object.assign(line.style, {top: `${top}px`, left: `${target.edge === "start" ? left - 2 : left + rect.width - 1}px`, width: "3px", height: `${rect.height}px`});
        } else if (target.edge === "inside") {
            Object.assign(line.style, {top: `${top}px`, left: `${left}px`, width: `${rect.width}px`, height: `${rect.height}px`});
        } else {
            Object.assign(line.style, {top: `${(target.edge === "after" ? top + rect.height : top) - 1}px`, left: `${left}px`, width: `${rect.width}px`, height: "3px"});
        }
    }

    dropOn(drag, target) {
        if (drag.kind === "move") {
            const result = target.beside ? this.model.dropBeside(drag.id, target.beside.id, target.beside.side) : this.model.move(drag.id, target.place);
            // Let go on its own place: nothing to say.
            if (result.reason === "same") {
                this.placeOverlays();
                return;
            }
            this.run(result, "moved-text");
            return;
        }
        const choice = {type: drag.item.type, ...(drag.item.variant ? {variant: drag.item.variant} : {})};
        if (target.beside) {
            this.finishSession(false);
            const result = this.model.insertBeside(choice, target.beside.id, target.beside.side);
            if (result.ok) this.remember(drag.item);
            this.keysOnCanvas(this.run(result, "columns-text"));
            return;
        }
        this.keysOnCanvas(this.insertChoice(choice, target.place, drag.item));
    }

    /**
     * A block pressed or dragged in from the library: the press left focus in
     * the library and its redraw dropped it to the body, where the editor
     * hears no keys. The keys (mod+z first) act on the canvas, as after a
     * grip menu action; a new text being typed keeps its own focus.
     */
    keysOnCanvas(result) {
        if (!result?.ok) return;
        this.afterDraw(() => {
            if (!this.session) this.canvasElement?.focus({preventScroll: true});
        });
    }

    // ------------------------------------------------------------ moving to a place (drop variant 2)

    /** ⌘/Ctrl+Shift+↑↓: the block goes to the next place up or down that takes it, over containers that do not. */
    stepMove(id, delta) {
        const node = this.model.node(id);
        if (!node) return;
        const place = this.model.stepPlace(id, delta);
        if (!place) {
            this.say(this.sfWord(delta < 0 ? "move-none-up" : "move-none-down", {vars: {type: this.typeLabel(node.type)}}), {tone: "error"});
            return;
        }
        const from = this.model.place(id)?.parent?.id;
        const typing = Boolean(this.session);
        this.finishSession(false);
        const result = this.model.move(id, place);
        if (!result.ok) {
            this.say(this.refusalText(result), {tone: "error"});
            return;
        }
        this.redraw();
        this.afterDraw(() => {
            if (typing) this.activate(id, "end");
            this.blockElement(id)?.scrollIntoView?.({block: "nearest", inline: "nearest"});
            requestAnimationFrame(() => this.placeOverlays());
        });
        this.say(place.parent === from ? this.sfWord("moved-text") : this.sfWord("moved-into", {vars: {place: this.placeName(place.parent)}}));
    }

    /** A place's name for a person: the page, or the block's name with its first words. */
    placeName(id) {
        if (!id || id === this.model.doc.root.id) return this.sfWord("path-page");
        const node = this.model.node(id);
        if (!node) return "";
        let words = excerptOf(node);
        if (!words) walk(node, (inner) => {
            if (words || inner === node) return words ? false : undefined;
            words = excerptOf(inner);
            return words ? false : undefined;
        });
        return words ? `${this.typeLabel(node.type)} «${words}»` : this.typeLabel(node.type);
    }

    /** «Move to…»: the drawer lists the places that take the block, only those (each to its end). */
    openMoveTo(id) {
        const node = this.model.node(id);
        const at = this.model.place(id);
        if (!node || !at?.parent) return;
        const places = this.model.slotsFor(node.type, {movingId: id}).map((entry) => ({
            ...entry,
            name: this.placeName(entry.parent),
            current: entry.parent === at.parent.id && entry.slot === at.slot,
        }));
        this.moveTo = {id, type: node.type, places};
        this.openPanel("move");
    }

    moveInto(id, place) {
        this.closePanel();
        this.moveTo = null;
        const result = this.model.move(id, {parent: place.parent, slot: place.slot, index: place.size});
        if (!result.ok) {
            // Its own place, already the last: nothing to move.
            this.say(result.reason === "same" ? this.sfWord("refused-same") : this.refusalText(result), {tone: result.reason === "same" ? "" : "error"});
            return;
        }
        this.redraw();
        this.afterDraw(() => {
            this.blockElement(id)?.scrollIntoView?.({block: "nearest", inline: "nearest"});
            this.canvasElement?.focus({preventScroll: true});
            requestAnimationFrame(() => this.placeOverlays());
        });
        this.say(this.sfWord("moved-into", {vars: {place: place.name}}));
    }

    // ------------------------------------------------------------ panels below 72rem (phone variant 3)

    /** The drawer of a panel: left (Blocks; on a phone the add list or the structure), right (Parameters), move. */
    drawerOf(name) {
        return this.querySelector(`sf-drawer[data-sf-editor-drawer="${name}"]`);
    }

    async openPanel(name, mode = "") {
        if (this.panel && this.panel !== name) this.closePanel();
        this.panel = name;
        this.panelMode = mode;
        if (name === "left" && mode === "structure") this.leftTab = "structure";
        else if (name === "left" && !mode) this.leftTab = "blocks";
        this.refresh();
        const drawer = await this.defined(() => this.drawerOf(name), "sf-drawer", "open");
        if (!drawer || this.panel !== name) return;
        // The drawer takes its placement from the render: opened after it.
        requestAnimationFrame(() => {
            if (this.panel === name) drawer.open();
        });
    }

    closePanel() {
        const name = this.panel;
        this.panel = "";
        this.panelMode = "";
        if (name) {
            const drawer = this.drawerOf(name);
            if (drawer?.openState) drawer.close?.({reason: "api"});
        }
    }

    /** A drawer closed by its ×, Escape, the scrim or a swipe: the editor forgets it was open. */
    panelClosed(name) {
        if (this.panel !== name) return;
        this.panel = "";
        this.panelMode = "";
        if (name === "move") this.moveTo = null;
        this.refresh();
    }

    /** The blocks a phone adds below the chosen block (the short list), each type once. */
    phoneItems() {
        const place = this.model.selected ? this.model.placeAfter(this.model.selected) : null;
        const items = catalogueAt(this.model, place, {word: (key) => this.word(key), groups: CATALOGUE_GROUPS}).items;
        return PHONE_TYPES.map((type) => items.find((item) => item.type === type)).filter(Boolean);
    }

    phoneInsert(item) {
        const place = this.model.selected ? this.model.placeAfter(this.model.selected) : null;
        this.closePanel();
        const choice = {type: item.type, ...(item.variant ? {variant: item.variant} : {})};
        this.keysOnCanvas(this.insertChoice(choice, place && this.model.accepts(place.parent, place.slot, item.type) ? place : null, item));
    }

    /** Whether a block can be hidden on the phone (its visibility field) and is. */
    phoneHide(id) {
        const field = id ? this.model.fields(id, SCREENS.phone).find((entry) => entry.key === "hidden" || entry.target === "hidden") : null;
        return {field, on: field ? field.value === true : false};
    }

    togglePhoneHide(id) {
        const {field, on} = this.phoneHide(id);
        if (!field) {
            this.say(this.sfWord("hide-phone-none"), {tone: "error"});
            return;
        }
        // Set for the phone only: the wider screens keep their own value.
        const result = this.model.setParam(id, field.key, !on, SCREENS.phone);
        if (!result.ok) {
            this.say(this.refusalText(result), {tone: "error"});
            return;
        }
        this.redraw();
        this.say(this.sfWord(on ? "shown-phone-text" : "hidden-phone-text"));
    }

    // ------------------------------------------------------------ the grip menu

    openGripMenu(id, anchor) {
        this.choose(id);
        const menu = this.querySelector(".sf-editor-menu");
        if (!menu) return;
        const node = this.model.node(id);
        const at = locate(this.model.doc.root, id);
        const columns = node?.type === "layout.columns";
        // On a phone the layout is a tablet's or a computer's (variant 3): seen, off, and said why.
        const phone = this.layout === "phone";
        const wideOnly = phone ? {disabled: true, caption: this.sfWord("wide-only")} : {};
        const entries = [
            {id: "up", text: this.sfWord("menu-up"), icon: "arrow_upward", shortcut: KEYMAP.up, disabled: !at || at.index === 0},
            {id: "down", text: this.sfWord("menu-down"), icon: "arrow_downward", shortcut: KEYMAP.down, disabled: !at?.parent || at.index >= at.parent.slots[at.slot].length - 1},
            {id: "move-to", text: this.sfWord("move-to"), icon: "move_down", shortcut: KEYMAP.stepDown, disabled: !at?.parent},
            {id: "duplicate", text: this.sfWord("menu-duplicate"), icon: "content_copy", shortcut: KEYMAP.duplicate},
            ...(this.model.conversions(id).length ? [{id: "convert-to", text: this.sfWord("menu-convert"), icon: "swap_horiz"}] : []),
            ...(this.model.rights.layout ? [{id: "columns", text: this.sfWord(columns ? "menu-add-column" : "menu-columns"), icon: "view_column", disabled: phone || (columns && node.slots?.columns?.length >= MAX_COLUMNS), ...wideOnly}] : []),
            ...(this.model.rights.builder && !this.builder ? [{id: "build", text: this.sfWord(isComposed(this.model.manifestOf(node?.type)) ? "menu-change-block" : "menu-make-block"), icon: "dashboard_customize", ...wideOnly}] : []),
            {id: "remove", text: this.sfWord("menu-remove"), icon: "delete", danger: true, shortcut: KEYMAP.remove},
        ];
        menu.entries = entries;
        menu.dataset.for = id;
        // sf-button-icon's host is display: contents: the menu stands by its button.
        const button = anchor?.closest?.("sf-button-icon")?.querySelector(":scope > button, button") ?? anchor;
        menu.openFor?.(button, {side: "block-end", align: "start"});
    }

    /**
     * «Convert to…» (block standard F5): the grip's menu and the block's name
     * in the panel open the targets the block's converts_to declares; one
     * that may lose content says so and asks first.
     */
    openConvertMenu(id, anchor) {
        const menu = this.querySelector(".sf-editor-menu");
        const kinds = this.model.conversions(id);
        if (!menu || !kinds.length) return;
        menu.entries = kinds.map((kind) => {
            const manifest = this.model.manifestOf(kind.type);
            return {id: `convert:${kind.type}`, text: this.typeLabel(kind.type) + (kind.lost ? ` · ${this.sfWord("convert-lossy")}` : ""),
                icon: (manifest ? catalogueEntry(manifest)?.icon : null) ?? "text_fields"};
        });
        this.openMenuAt(menu, id, anchor);
    }

    /** The second step of a conversion that may lose content: say what goes and ask. */
    askConvert(id, type, anchor) {
        const menu = this.querySelector(".sf-editor-menu");
        const kind = this.model.conversions(id).find((entry) => entry.type === type);
        if (!menu || !kind) return;
        const fields = this.model.editorManifest(this.model.node(id)?.type)?.fields ?? [];
        // A loss is named by the editor's own word for it, else the field's label; a
        // loss with neither is "other fields", never the bare key (desk 1.11.0 R1).
        const losses = [...new Set((kind.entry.losses ?? []).map((loss) => {
            const own = this.sfWord(`convert-loss-${loss}`);
            if (own !== `convert-loss-${loss}`) return own;
            const field = fields.find((entry) => entry?.key === loss || entry?.target === loss);
            return field?.label_key ? this.word(field.label_key) : this.sfWord("convert-loss-other");
        }))];
        menu.entries = [
            {id: `convert-yes:${type}`, text: this.sfWord("convert-confirm", {vars: {type: this.typeLabel(type), losses: losses.join(", ")}}), icon: "warning"},
            {id: "convert-no", text: this.sfWord("cancel"), icon: "close"},
        ];
        this.openMenuAt(menu, id, anchor);
    }

    openMenuAt(menu, id, anchor) {
        menu.dataset.for = id;
        this.convertAnchor = anchor;
        const button = anchor?.closest?.("sf-button-icon, sf-button")?.querySelector(":scope > button, button") ?? anchor;
        menu.openFor?.(button, {side: "block-end", align: "start"});
    }

    convert(id, type, confirmed = false) {
        const kind = this.model.conversions(id).find((entry) => entry.type === type);
        if (kind?.lost && !confirmed) {
            const anchor = this.convertAnchor?.isConnected ? this.convertAnchor : this.querySelector(".sf-editor-grip");
            queueMicrotask(() => this.askConvert(id, type, anchor));
            return {ok: false, reason: "ask"};
        }
        this.finishSession(false);
        const result = this.run(this.model.convert(id, type), "converted-text");
        if (result.ok) this.afterDraw(() => this.choose(id));
        return result;
    }

    /**
     * «More» in the bar below 72rem (one row, phone variant 3): help, the
     * output and the theme, which stand in the bar as buttons of their own on
     * a wider one, and the template; on a phone also redo and the structure.
     */
    openBarMenu(anchor) {
        const menu = this.querySelector(".sf-editor-menu");
        if (!menu) return;
        const theme = this.main.theme;
        const themeName = theme?.label ?? theme?.name ?? "";
        // Below 72rem (variant 3) the template is here; on a phone also redo and
        // the structure, and the template and the block builder are seen, off,
        // and say they are a tablet's or a computer's.
        const phone = this.layout === "phone";
        const wideOnly = {disabled: true, caption: this.sfWord("wide-only")};
        const template = this.main.hasRegions() && this.main.rights.template && !this.builder && !this.isReadOnly;
        const builder = phone && this.model.rights.builder && !this.builder && !this.isReadOnly;
        const editing = this.model.templateEditing;
        const own = [
            ...(phone && !(this.isReadOnly && !this.main.historyOpen) ? [{id: "bar:redo", text: this.sfWord("redo-label"), icon: "redo", shortcut: KEYMAP.redo, disabled: !this.model.canRedo}] : []),
            ...(phone ? [{id: "bar:structure", text: this.sfWord("menu-structure"), icon: "account_tree"}] : []),
            ...(template && !editing ? [{id: "bar:template", text: this.sfWord("template-edit"), icon: "web", ...(phone ? wideOnly : {})}] : []),
            ...(builder ? [{id: "bar:builder", text: this.sfWord("menu-builder"), icon: "dashboard_customize", ...wideOnly}] : []),
        ];
        menu.entries = [
            ...own,
            ...(own.length ? [{type: "separator"}] : []),
            {id: "bar:help", text: this.sfWord("help-label"), icon: "help"},
            {id: "bar:output", text: this.sfWord("output-open"), icon: "data_object"},
            ...(themeName ? [{id: "bar:theme", text: this.sfWord("theme-label", {vars: {name: themeName}}), icon: "palette"}] : []),
        ];
        menu.dataset.for = "bar";
        this.barMenuAnchor = anchor;
        const button = anchor?.closest?.("sf-button-icon")?.querySelector(":scope > button, button") ?? anchor;
        menu.openFor?.(button, {side: "block-end", align: "end"});
    }

    /** The deeper steps of a field (a heading's H4–H6) in the editor's menu, under their button. */
    openStepsMenu(field, steps, anchor) {
        const menu = this.querySelector(".sf-editor-menu");
        if (!menu) return;
        const current = String(field.value ?? "");
        menu.entries = steps.map((step) => ({id: `step:${step.value}`, text: step.label, current: step.value === current}));
        menu.dataset.for = this.model.selected ?? "";
        this.stepsField = field;
        const button = anchor?.querySelector?.(":scope > button, button") ?? anchor;
        menu.openFor?.(button, {side: "block-end", align: "end"});
    }

    onMenuSelect(event) {
        event.stopPropagation();
        const menu = event.currentTarget;
        const id = menu.dataset.for;
        const action = event.detail?.entry?.id ?? event.detail?.id;
        if (typeof action === "string" && action.startsWith("bar:")) {
            const anchor = this.barMenuAnchor;
            queueMicrotask(() => {
                if (action === "bar:redo") this.history("redo");
                else if (action === "bar:structure") this.openPanel("left", "structure");
                else if (action === "bar:template") this.toggleTemplate(true);
                else if (action === "bar:help") this.helpAt(anchor);
                else if (action === "bar:output") this.openOutput("json");
                else if (action === "bar:theme") this.showTheme();
            });
            return;
        }
        if (typeof action === "string" && action.startsWith("replace:")) {
            queueMicrotask(() => {
                this.replacePart(action.slice("replace:".length));
                this.canvasElement?.focus({preventScroll: true});
            });
            return;
        }
        if (typeof action === "string" && action.startsWith("part:")) {
            queueMicrotask(() => {
                this.switchPart(action.slice("part:".length));
                this.canvasElement?.focus({preventScroll: true});
            });
            return;
        }
        if (typeof action === "string" && action.startsWith("item-kind:")) {
            queueMicrotask(() => {
                this.canvasElement?.focus({preventScroll: true});
                this.onItem("kind", action.slice("item-kind:".length));
            });
            return;
        }
        if (typeof action === "string" && (action.startsWith("convert:") || action.startsWith("convert-yes:"))) {
            const confirmed = action.startsWith("convert-yes:");
            queueMicrotask(() => {
                if (confirmed) this.canvasElement?.focus({preventScroll: true});
                this.convert(id, action.slice(action.indexOf(":") + 1), confirmed);
            });
            return;
        }
        if (action === "convert-no") {
            queueMicrotask(() => this.canvasElement?.focus({preventScroll: true}));
            return;
        }
        if (action === "convert-to") {
            const anchor = this.querySelector(".sf-editor-grip") ?? this.querySelector(".sf-editor-gear");
            queueMicrotask(() => this.openConvertMenu(id, anchor));
            return;
        }
        if (typeof action === "string" && action.startsWith("step:")) {
            const field = this.stepsField;
            this.stepsField = null;
            if (!field || id !== this.model.selected) return;
            const result = this.model.setParam(id, field.key, action.slice(5), this.breakpoint);
            if (!result.ok) this.say(this.sfWord(`refused-${result.reason}`), {tone: "error"});
            this.redraw();
            return;
        }
        queueMicrotask(() => {
            // The menu closes: the keys (mod+z first) act where a person works, on the canvas.
            if (action !== "build") this.canvasElement?.focus({preventScroll: true});
            if (action === "up" || action === "down") this.moveBy(id, action === "up" ? -1 : 1);
            else if (action === "move-to") this.openMoveTo(id);
            else if (action === "duplicate") this.run(this.model.duplicate(id), "duplicated-text");
            else if (action === "remove") this.run(this.model.remove(id), "removed-text");
            else if (action === "columns") {
                const node = this.model.node(id);
                this.run(node?.type === "layout.columns" ? this.model.addColumn(id) : this.model.splitColumns(id), "columns-text");
            } else if (action === "build") this.openBuilder({from: id});
        });
    }

    // ------------------------------------------------------------ template, builder, output

    toggleTemplate(on) {
        this.finishSession(false);
        const result = this.main.editTemplate(on);
        if (result.ok) {
            this.lockNote = null;
            this.redraw();
            this.say(this.partSaid());
        }
        return result;
    }

    /** A part's name: its label, else the word for its landmark, else its name (Composition Regions). */
    partName(part) {
        if (!part) return "";
        if (part.label) return part.label;
        return PART_LANDMARKS.has(part.landmark) ? this.sfWord(`part-${part.landmark}`) : part.name;
    }

    /** «Изменить шапку»: the button that makes a part the one edited. */
    partEditText(part) {
        if (!part.label && PART_LANDMARKS.has(part.landmark)) return this.sfWord(`part-edit-${part.landmark}`);
        return this.sfWord("part-edit", {vars: {part: this.partName(part)}});
    }

    /** Where a part comes from, said beside its name (only when the host's port marks it). */
    partOrigin(part) {
        return part?.origin ? this.sfWord(`part-from-${part.origin}`) : "";
    }

    /** What the live region says when a part becomes the one edited. */
    partSaid() {
        const part = this.main.currentPart();
        return this.sfWord("part-on-text", {vars: {part: this.partName(part)}});
    }

    /**
     * Makes a part the one edited (owner decision 2026-12-15): the others
     * stay drawn, dimmed and locked; the panel and the bar follow.
     */
    switchPart(id) {
        const part = this.main.parts().find((entry) => entry.id === id);
        // A part from another level the reader may save opens there first (port 1.1.0).
        if (part?.kind === "inherited" && this.partOpenable(part) && this.levelPart?.id !== part.id) return {ok: true, pending: this.openPart(part)};
        const level = this.levelPart;
        // Leaving a part edited at its level waits for its save's answer: a
        // conflict, a refusal or an unavailable storage keeps it open.
        if (level && level.id !== id && !level.session.settled) {
            this.finishSession(false);
            return {ok: true, pending: this.leaveLevel(id)};
        }
        this.finishSession(false);
        const result = this.main.setPart(id);
        if (result.ok) {
            this.lockNote = null;
            if (level && level.id !== id) this.closeLevel();
            this.redraw();
            this.say(this.partSaid());
        }
        return result;
    }

    // ------------------------------------------------------------ parts at their level (port 1.1.0)

    /** The parent level a part comes from, as the page's port lets it be drawn, or null. */
    partLevel(part) {
        const session = this.documentSession;
        if (!session?.originLevels || part?.kind !== "inherited" || !part.originRef) return null;
        return session.levelView(part.originRef);
    }

    /** Whether a part from another level is edited there: the host opens levels, the reader may save that one, and it did not refuse. */
    partOpenable(part) {
        if (part && this.levelPart?.id === part.id) return true;
        return Boolean(this.partLevel(part)?.rights.save) && !this.levelRefused.has(part.name);
    }

    /** Why a part from another level is not edited here, in words: where it changes and who changes it. */
    partLockText(part, lock) {
        const level = this.partLevel(part);
        if (!level) return this.lockText(lock);
        const refused = this.levelRefused.get(part.name);
        const where = this.sfWord(`part-level-${part.origin === "section" ? "section" : "site"}`, {vars: {part: this.partName(part)}});
        const why = refused ? this.sfWord("part-open-refused", {vars: {part: this.partName(part), reason: this.reasonText(refused)}}) : "";
        const who = level.changedBy.length ? this.sfWord("part-changed-by", {vars: {roles: level.changedBy.join(", ")}}) : "";
        return [why || where, who].filter(Boolean).join(" ");
    }

    /** The same, short, under the part's name in the parts menu: where it changes, and who. */
    partMenuCaption(part) {
        const level = this.partLevel(part);
        const refused = this.levelRefused.get(part.name);
        const where = refused ? this.reasonText(refused) : this.sfWord(`part-level-${part.origin === "section" ? "section" : "site"}-short`);
        return [where, ...(level?.changedBy ?? [])].filter(Boolean).join(" · ");
    }

    /** The host's own editor of the level a part comes from: only a link that stays on the host, only when it is not edited here. */
    partLevelHref(part) {
        if (this.partOpenable(part)) return null;
        return this.partLevel(part)?.href ?? null;
    }

    /** Whether «replace for this page» is offered for a part: inherited, not locked, every language of the page writable. */
    canReplacePart(part) {
        if (!part || part.kind !== "inherited" || this.isReadOnly || this.model !== this.main) return false;
        return Boolean(this.documentSession?.canReplace(part.name));
    }

    /**
     * Opens a part at its level: the page saves what it holds, the host is
     * asked for the level (document.open-level), its port is loaded, and the
     * part becomes the one edited; the person hears how many pages the
     * change reaches. Nothing is written by opening.
     */
    async openPart(part) {
        const page = this.documentSession;
        const word = this.partName(part);
        this.finishSession(false);
        if (page.pending && !page.flight) await page.save();
        this.say(this.sfWord("part-opening", {vars: {part: word}}));
        const opened = await page.openLevel(part.name);
        const refuse = (reason) => {
            this.levelRefused.set(part.name, reason);
            this.redraw();
            this.say(this.sfWord("part-open-refused", {vars: {part: word, reason: this.reasonText(reason)}}));
            return {ok: false, reason};
        };
        if (this.documentSession !== page) return {ok: false, reason: "unknown"};
        if (opened.answer !== "applied") return opened.answer === "refused" && opened.reason !== "session-expired" ? refuse(opened.reason ?? "") : this.sayRefused(word, opened.reason);
        if (opened.same) return this.switchPart(part.id);
        const level = opened.session;
        const loaded = await level.load();
        const value = level.valueOf(this.documentLanguage);
        if (loaded.answer !== "applied" || !value || !findArea(value, part.name)) {
            level.close();
            return loaded.answer === "applied" ? refuse("not-found") : this.sayRefused(word, loaded.reason);
        }
        if (this.documentSession !== page) {
            level.close();
            return {ok: false, reason: "unknown"};
        }
        if (!(await this.closeLevel())) {
            level.close();
            return {ok: false, reason: "unsaved"};
        }
        this.levelPart = {id: part.id, name: part.name, word, session: level, revision: level.revision, pages: level.opened?.pages ?? null};
        level.subscribe(() => {
            if (this.levelPart?.session === level) this.requestComponentUpdate?.("state");
        });
        this.finishSession(false);
        const result = this.main.setPart(part.id);
        if (result.ok) {
            this.lockNote = null;
            this.redraw();
            const pages = this.levelPart.pages;
            this.say([this.partSaid(), pages > 1 ? this.sfWord("part-reach", {vars: {count: pages}}) : ""].filter(Boolean).join(" "));
        }
        return result;
    }

    sayRefused(word, reason) {
        this.say(this.sfWord("part-open-refused", {vars: {part: word, reason: this.reasonText(reason ?? "")}}));
        return {ok: false, reason: reason ?? ""};
    }

    /** Saves the part edited at its level now and goes to the part asked for only when nothing is left unsaved. */
    async leaveLevel(id) {
        const level = this.levelPart;
        const saved = level ? await level.session.flush() : true;
        if (this.levelPart !== level) return {ok: false, reason: "unknown"};
        if (!saved) {
            this.say(this.sfWord("part-unsaved", {vars: {part: level.word}}));
            this.requestComponentUpdate?.("state");
            return {ok: false, reason: "unsaved"};
        }
        return this.switchPart(id);
    }

    /**
     * Leaves the part edited at its level: what it holds is saved, and the
     * page is loaded again to show it. Whether it was left: a save that does
     * not go through keeps the part open, its edit and the line's buttons.
     */
    async closeLevel() {
        const open = this.levelPart;
        if (!open) return true;
        const level = open.session;
        if (!(await level.flush())) {
            if (this.levelPart === open) {
                this.say(this.sfWord("part-unsaved", {vars: {part: open.word}}));
                this.requestComponentUpdate?.("state");
            }
            return false;
        }
        if (this.levelPart !== open) return true;
        this.levelPart = null;
        const moved = level.revision !== open.revision;
        level.close();
        // The level's save does not move the page's revision: a load draws the page with it (port 1.1.0).
        if (moved && !this.levelPart) await this.documentSession?.load();
        return true;
    }

    /** Drops a level session without saving (another port is connected). */
    dropLevel() {
        this.levelPart?.session.close();
        this.levelPart = null;
    }

    /**
     * «Replace for this page», its own command: the inherited part is copied
     * into this page's value in every language, saved naming it, and becomes
     * this page's own part, the one edited.
     */
    async replacePart(id) {
        let part = this.main.parts().find((entry) => entry.id === id);
        if (!this.canReplacePart(part)) return {ok: false, reason: "unknown"};
        this.finishSession(false);
        // The part open at its level is left first: what it holds is saved there, and the page drawn again.
        if (this.levelPart) {
            if (!(await this.closeLevel())) return {ok: false, reason: "unsaved"};
            part = this.main.parts().find((entry) => entry.name === part.name);
            if (!this.canReplacePart(part)) return {ok: false, reason: "unknown"};
        }
        const shown = this.documentSession.replaceArea(part.name);
        const value = shown?.[this.documentLanguage];
        if (!value) return {ok: false, reason: "unknown"};
        this.main.setDocument(value, {same: true});
        this.sent = JSON.stringify(this.main.doc);
        const replaced = this.main.parts().find((entry) => entry.name === part.name);
        if (replaced) this.main.setPart(replaced.id);
        this.lockNote = null;
        this.redraw();
        this.say(this.sfWord("part-replaced", {vars: {part: this.partName(part)}}));
        return {ok: true};
    }

    /** The parts in the editor's menu under the bar's part switch. */
    openPartsMenu(anchor) {
        const menu = this.querySelector(".sf-editor-menu");
        if (!menu) return;
        const current = this.main.currentPart();
        menu.entries = this.main.parts().flatMap((part) => {
            const refusal = this.main.partRefusal(part);
            const origin = this.partOrigin(part);
            const caption = refusal ? (this.partLevel(part) ? this.partMenuCaption(part) : this.lockText(refusal === "rights" ? "part-rights" : refusal)) : origin;
            const entry = {id: `part:${part.id}`, text: this.partName(part), current: part.id === current?.id, ...(refusal ? {disabled: true} : {}), ...(caption ? {caption} : {})};
            // «Replace for this page» is its own command, never what an edit does (port 1.1.0).
            return this.canReplacePart(part) ? [entry, {id: `replace:${part.id}`, text: this.sfWord("part-replace"), caption: this.sfWord("part-replace-caption", {vars: {part: this.partName(part)}})}] : [entry];
        });
        menu.dataset.for = "parts";
        const button = anchor?.querySelector?.(":scope > button, button") ?? anchor;
        menu.openFor?.(button, {side: "block-end", align: "start"});
    }

    openBuilder({from = null, type = null} = {}) {
        this.finishSession(false);
        const started = this.main.startBuilder({from, type});
        if (!started.ok) return started;
        const builder = started.builder;
        const doc = {schema: "simai.composition.document", schema_version: 1, id: "builder", profile: "ui-layout", locale: this.main.doc.locale, root: {id: "builder-root", type: "layout.page", slots: {default: [builder.root]}}};
        this.builder = {...builder, name: type ? this.typeLabel(type) : "", diagnostics: []};
        this.model = new EditorModel({document: doc, types: this.main.types, siteBlocks: this.main.siteBlocks, renderers: this.main.renderers, editorManifests: this.main.editorManifests, theme: this.main.theme, printedTypes: this.printedTypes, printedStrict: this.printedStrict === true});
        this.model.select(builder.root.id);
        this.redraw();
        return {ok: true};
    }

    closeBuilder() {
        this.builder = null;
        this.model = this.main;
        this.redraw();
    }

    async saveBuilder() {
        const session = this.builder;
        if (!session) return;
        const root = this.model.doc.root.slots.default[0];
        const result = this.main.saveBuilder({...session, root, exposed: session.exposed.filter((entry) => locate(root, entry.path))}, {name: session.name, locale: this.locale});
        if (!result.ok) {
            this.builder = {...session, diagnostics: result.diagnostics ?? [{code: result.reason}]};
            this.refresh();
            return;
        }
        this.builderWords = mergeWords(this.builderWords, result.words);
        const detail = {manifest: result.manifest, words: result.words, changes: result.changes};
        this.sfEmit("block-save", detail);
        try {
            await this.sfPort?.saveBlock?.(result.manifest, result.words);
        } catch {
            this.say(this.sfWord("block-not-kept-text"));
        }
        this.builder = null;
        this.model = this.main;
        this.redraw();
        this.say(this.sfWord("block-saved-text"));
    }

    toggleExposed(path, field, on) {
        if (!this.builder) return;
        const target = `${field.plane}.${field.target}`;
        const others = this.builder.exposed.filter((entry) => !(entry.path === path && entry.target === target));
        let key = field.target;
        const taken = new Set(others.map((entry) => entry.key));
        for (let index = 2; taken.has(key); index += 1) key = `${field.target}_${index}`;
        this.builder.exposed = on ? [...others, {key, path, target}] : others;
        this.refresh();
    }

    async outputOf(format) {
        if (format === "json") return JSON.stringify(withoutStarter(this.main.toJSON()), null, 2);
        if (format === "markdown") return this.main.toMarkdown().map((area) => area.markdown).join("\n\n---\n\n");
        if (format === "html") {
            const port = this.sourcePort();
            const result = await this.main.toHTML({resolveBinding: port ? port.resolveBinding : undefined});
            return prettyHtml(result.html);
        }
        return null;
    }

    /**
     * The output dialog: drawn, then opened. sf-modal is fetched on the first
     * press (a lazy part), so its open() is waited for: the first press opens
     * the dialog (G-28). A tab switch only changes the text.
     */
    async openOutput(format = "json") {
        const shown = Boolean(this.outputView);
        this.outputView = {format, text: await this.outputOf(format)};
        this.refresh();
        await this.updateComplete?.catch?.(() => {});
        if (shown) return;
        const modal = await this.defined(() => this.querySelector(".sf-editor-output"), "sf-modal", "open");
        if (!modal || !this.outputView) return;
        await modal.updateComplete?.catch?.(() => {});
        await new Promise((resolve) => requestAnimationFrame(resolve));
        if (this.outputView) modal.open();
    }

    /** An element of a lazy part once its definition has come: it, or null after a few seconds. */
    async defined(find, tag, method) {
        const ready = () => {
            const element = find();
            return element && typeof element[method] === "function" ? element : null;
        };
        if (ready()) return ready();
        const registry = this.ownerDocument.defaultView?.customElements ?? globalThis.customElements;
        await Promise.race([registry?.whenDefined?.(tag), new Promise((resolve) => setTimeout(resolve, 5000))]).catch(() => {});
        // An element made before its definition is upgraded with it.
        const element = find();
        if (element && typeof element[method] !== "function") registry?.upgrade?.(element);
        return ready();
    }

    // ------------------------------------------------------------ the panels

    /** The parameter form of the chosen block at the screen being edited. */
    formOf(id) {
        // The Document keeps `hidden`; the panel asks the positive question,
        // «show on this screen», with the value turned over (yes = not hidden).
        return this.model.fields(id, this.breakpoint).map((field) => ({
            ...field,
            // The block the field was drawn for: a value committed as the
            // field loses the focus to a press on another block goes to its
            // own block, not to the one the press chose (1.13.0, remark 12).
            blockId: id,
            // And the page it was drawn for: Chrome says a field's last change
            // as it is taken away, when the next page may already stand (1.17.2).
            pageMark: this.model.pageMark,
            ...(field.target === "hidden" && field.kind === "toggle" ? {shown: true} : {}),
            label: field.target === "hidden" && field.kind === "toggle" ? this.sfWord("show-on-screen") : this.word(field.label_key),
            originLabel: this.sfWord(`origin-${field.origin}`),
            choiceLabels: (field.choices ?? []).map((choice) => ({value: String(choice), text: this.choiceWord(field, choice)})),
            screensLabel: field.screens.map((key) => this.sfWord(`screen-${Object.keys(SCREENS).find((name) => SCREENS[name] === key) ?? key}`)).join(", "),
        }));
    }

    /** A table's values per column, with their words: an alignment is set in the table bar (core.runtime 1.88.0), a weight in the panel (panelColumns). */
    columnForm(id, entries = this.model.columnValues(id)) {
        return entries.map((entry) => ({
            ...entry,
            blockId: id,
            pageMark: this.model.pageMark,
            label: this.word(entry.field.label_key),
            help: entry.field.help_key ? this.word(entry.field.help_key) : "",
            choice: Array.isArray(entry.field.choices),
            min: entry.field.constraints?.min,
            max: entry.field.constraints?.max,
        }));
    }

    /** One column's value from the panel or the table bar; a refused one is said and the field shows the kept value. */
    onColumnValue(id, key, column, value, element = null) {
        const result = this.model.setColumnValue(id, key, column, value);
        if (!result.ok) {
            const entry = this.model.columnValues(id).find((item) => item.key === key);
            const label = entry ? this.word(entry.field.label_key) : key;
            this.say(result.reason === "invalid" ? this.sfWord("refused-invalid-field", {vars: {field: label}}) : this.sfWord(`refused-${result.reason}`), {tone: "error"});
            const kept = entry?.values[column];
            this.afterDraw(() => {
                if (element?.isConnected && "value" in element) element.value = kept === null || kept === undefined ? "" : String(kept);
            });
        }
        this.redraw();
        return result;
    }

    onColumnReset(id, key) {
        this.model.resetColumnValues(id, key);
        this.redraw();
    }

    choiceWord(field, choice) {
        const key = `${field.label_key}.${choice}`;
        const said = this.word(key);
        return said === humanize(key) ? String(choice) : said;
    }

    /** Whether a panel's field was drawn for the page that stands now: blocks are numbered alike in every page. */
    isDrawnFor(field) {
        return !field.pageMark || field.pageMark === this.model.pageMark;
    }

    onField(event, field) {
        event.stopPropagation();
        if (!this.isDrawnFor(field)) return;
        const id = field.blockId ?? this.model.selected;
        if (!this.model.node(id)) return;
        const element = event.currentTarget;
        let value = event.detail?.value ?? element.value;
        if (Array.isArray(value)) value = value[0];
        if (field.kind === "toggle") value = value === true || value === "true" || (typeof value !== "string" && Boolean(event.detail?.checked ?? element.checked));
        if (field.shown) value = !value;
        if (Array.isArray(value)) value = value[0];
        const result = this.model.setParam(id, field.key, value, this.breakpoint);
        if (!result.ok) {
            // A value the check refuses names its field, and the control shows
            // the kept value again: the redraw alone leaves what was typed,
            // since the value it draws did not change.
            this.say(result.reason === "invalid" ? this.sfWord("refused-invalid-field", {vars: {field: field.label}}) : this.sfWord(`refused-${result.reason}`), {tone: "error"});
            const kept = field.value === undefined || field.value === null ? "" : field.value;
            this.afterDraw(() => {
                if (element.isConnected && field.kind !== "toggle" && "value" in element) element.value = String(kept);
            });
        }
        this.redraw();
    }

    onReset(field) {
        this.model.resetParam(field.blockId ?? this.model.selected, field.key, this.breakpoint);
        this.redraw();
    }

    onModifiers(event) {
        event.stopPropagation();
        const value = event.detail?.value ?? event.currentTarget.value ?? "";
        const result = this.model.setModifiers(this.model.selected, String(value));
        this.dropped = {id: this.model.selected, groups: refusedClasses(result.dropped)};
        this.redraw();
    }

    setScreen(name) {
        if (!SCREENS[name]) return;
        this.screen = name;
    }

    /**
     * The chosen block's full settings (the gear's «Все настройки», owner
     * 2026-12-11 round 3): on a wide screen the docked right panel, opened if
     * closed, on its Parameters tab; elsewhere the right drawer.
     */
    showSettings() {
        this.rightTab = "parameters";
        if (this.layout !== "wide") return this.openPanel("right");
        if (this.closedPanels?.right) this.togglePanels("right");
        else this.refresh();
        this.afterDraw(() => {
            const panel = this.querySelector(".sf-editor-right");
            panel?.scrollIntoView?.({block: "nearest"});
            panel?.querySelector(":is(input, textarea, select, button, [tabindex]):not([disabled])")?.focus({preventScroll: true});
        });
    }

    setRightTab(tab) {
        this.rightTab = tab;
        this.refresh();
    }

    /**
     * The chosen block as code: its node in the Document (JSON), or as the
     * site prints it (HTML: the whole page printed, the block's element cut
     * out of it). Worked out once per drawing; null while it is printed.
     */
    codeOf(id, format) {
        const key = `${format}:${id}`;
        if (this.codeCache.has(key)) return this.codeCache.get(key);
        if (format === "json") {
            const node = locate(this.model.toJSON?.().root ?? this.model.doc.root, id)?.node ?? this.model.node(id);
            const text = JSON.stringify(node ?? null, null, 2);
            this.codeCache.set(key, text);
            return text;
        }
        this.codeCache.set(key, null);
        const port = this.sourcePort();
        Promise.resolve(this.model.toHTML({resolveBinding: port ? port.resolveBinding : undefined})).then((result) => {
            const parsed = new DOMParser().parseFromString(`<body>${result?.html ?? ""}</body>`, "text/html");
            const element = parsed.body.querySelector(`[${ID}="${cssEscape(id)}"]`);
            return element ? prettyHtml(element.outerHTML) : this.sfWord("html-none");
        }, () => this.sfWord("html-none")).then((text) => {
            this.codeCache.set(key, text);
            this.refresh();
        });
        return null;
    }

    /** The help popover under its button in the bar. */
    toggleHelp(event) {
        this.helpAt(event.currentTarget);
    }

    /** Opens the help under an element of the bar (its own button, or «More» on a phone), or closes it. */
    helpAt(anchor) {
        if (this.helpOpen) {
            this.helpOpen = null;
            this.refresh();
            return;
        }
        const rect = boxOf(anchor) ?? {bottom: 0, right: 0};
        const view = this.ownerDocument.defaultView;
        this.helpOpen = {y: rect.bottom + 4, x: Math.max(8, (view?.innerWidth ?? rect.right) - rect.right)};
        this.refresh();
    }

    /** The theme button: the site's theme settings when the host gave them, else the page panel that names the theme. */
    showTheme() {
        const url = this.main.theme?.settings_url;
        if (url) {
            this.ownerDocument.defaultView?.open(url, "_top");
            return;
        }
        this.choose(null);
    }

    /** Opens a library section in place («» closes it, back to the list of sections). */
    openSection(id) {
        this.librarySection = id;
        this.refresh();
        requestAnimationFrame(() => this.querySelector(id ? ".sf-editor-back button" : `.sf-editor-section-row[data-section] sf-button button`)?.focus({preventScroll: true}));
    }

    /** The groups a site block may be filed under: the Framework's, in its order. */
    builderGroups() {
        return [...CATALOGUE_GROUPS];
    }

    // ------------------------------------------------------------ data

    /**
     * What the host's source port answered to a question, for drawing: the
     * answer once it came, null until then (the question is asked once and
     * the panel is drawn again when it is answered). The port's answers are
     * checked by createSourcePort; one it refuses reads as nothing.
     */
    answer(key, ask) {
        const port = this.sourcePort();
        if (!port) return null;
        const known = this.dataCache.get(key);
        if (known) return known.value;
        const entry = {value: null};
        this.dataCache.set(key, entry);
        Promise.resolve().then(() => ask(port)).then((value) => {
            entry.value = Array.isArray(value) ? value : [];
        }, () => {
            entry.value = [];
        }).then(() => this.refresh());
        return null;
    }

    /** The fields of a data shape a mapping names: a list shape's item fields, else its own. */
    shapeFields(shape) {
        const entry = Composition.DATA_SHAPES[shape];
        if (!entry) return [];
        const schema = entry.list ? entry.schema?.properties?.[entry.list]?.items : entry.schema;
        return Object.keys(schema?.properties ?? {});
    }

    listShape(shape) {
        return Boolean(Composition.DATA_SHAPES[shape]?.list);
    }

    onSource(event, entry) {
        event.stopPropagation();
        const ref = String(event.detail?.value ?? event.currentTarget.value ?? "");
        this.model.setSource(this.model.selected, entry.target, Array.isArray(ref) ? ref[0] : ref);
        this.redraw();
    }

    onSetting(event, entry, key, transform = (value) => value) {
        event.stopPropagation();
        let value = event.detail?.value ?? event.currentTarget.value;
        if (Array.isArray(value)) value = value[0];
        this.model.setSettings(this.model.selected, entry.target, {[key]: transform(value)});
        this.redraw();
    }

    onMapping(event, entry, field) {
        event.stopPropagation();
        let value = event.detail?.value ?? event.currentTarget.value;
        if (Array.isArray(value)) value = value[0];
        const mapping = {...(entry.settings.mapping ?? {})};
        if (value) mapping[field] = String(value);
        else delete mapping[field];
        this.model.setSettings(this.model.selected, entry.target, {mapping});
        this.redraw();
    }

    onRuntime(event, entry) {
        event.stopPropagation();
        let value = event.detail?.value ?? event.currentTarget.value;
        if (Array.isArray(value)) value = value[0];
        const [id, state] = String(value ?? "").split("#");
        this.model.setRuntime(this.model.selected, entry.target, id || null, state);
        this.redraw();
    }

    onState(event) {
        event.stopPropagation();
        let value = event.detail?.value ?? event.currentTarget.value;
        if (Array.isArray(value)) value = value[0];
        if (!value || value === "auto") this.dataState.delete(this.model.selected);
        else this.dataState.set(this.model.selected, String(value));
        this.redraw();
    }

    // ------------------------------------------------------------ events

    listen() {
        if (this.listening) return;
        this.listening = new AbortController();
        const signal = {signal: this.listening.signal};
        this.addEventListener("keydown", (event) => this.onKeydown(event), {...signal, capture: true});
        this.addEventListener("pointerdown", (event) => {
            if (this.pop && !event.target.closest?.(".sf-editor-pop")) this.closeCatalogue();
            if (this.pressStartLine(event)) return;
            if (this.pageElement?.contains(event.target)) this.onPagePointerDown(event);
        }, signal);
        this.addEventListener("dblclick", (event) => this.onPageDoublePress(event), signal);
        this.addEventListener("pointermove", (event) => this.onPointerMove(event), {...signal, passive: true});
        this.addEventListener("pointerleave", () => {
            if (this.drag) return;
            this.hoverId = "";
            this.placeOverlays();
        }, signal);
        for (const name of INLINE_EVENTS) {
            this.addEventListener(name, (event) => {
                event.stopPropagation();
                if (name === "sf-editor-inline-input") this.onInlineInput(event);
                if (name === "sf-editor-inline-change" && event.target === this.sessionElement) {
                    const element = this.sessionElement;
                    const id = this.sessionId;
                    this.session = null;
                    this.sessionElement = null;
                    this.sessionId = "";
                    queueMicrotask(() => {
                        if (element?.isConnected) element.replaceChildren(renderInlineDom(element.ownerDocument, this.model.textOf(id, "content")));
                        if (this.model.typing?.id === id) this.model.typing = null;
                        this.refresh();
                    });
                }
            }, signal);
        }
        this.addEventListener("click", (event) => {
            if (this.pageElement?.contains(event.target) && event.target.closest?.("a")) event.preventDefault();
        }, {...signal, capture: true});
        // Fields typed in place (the block standard): what is typed goes into the Document by path.
        this.addEventListener("input", (event) => {
            const element = event.target.closest?.("[data-sf-editor-field]");
            if (!element || !this.pageElement?.contains(element)) return;
            // Where the caret is after the typing: a page script may draw the
            // field's text again (the Framework's highlighter redraws a code
            // block on every change of its text), and the caret comes back
            // here (desk return R1, 1.10.0).
            this.fieldTyped = {phase: "typed", element, at: this.fieldCaret()?.at ?? "end", text: element.textContent, until: performance.now() + CARET_HOLD};
            this.watchFieldCaret();
            this.onFieldInput(element);
        }, {...signal, capture: true});
        this.addEventListener("beforeinput", (event) => {
            const element = event.target.closest?.("[data-sf-editor-field]");
            if (!element || !this.pageElement?.contains(element)) return;
            // A placeholder word is replaced by the first key wherever the caret stood in it.
            const placeholder = element.hasAttribute("data-sf-composition-placeholder");
            if (placeholder) this.choosePlaceholder(element);
            const selection = this.ownerDocument.getSelection();
            const chosen = selection?.rangeCount ? selection.getRangeAt(0) : null;
            this.beginFieldTyping(element, event.inputType, placeholder ? chosen : event.getTargetRanges?.()[0] ?? chosen);
        }, {...signal, capture: true});
        // An input method that announces no beforeinput: its text is the person's too.
        this.addEventListener("compositionupdate", (event) => {
            const typed = this.fieldTyped;
            if (typed?.phase === "typed" && typed.element.contains(event.target)) this.fieldTyped = null;
        }, {...signal, capture: true});
        this.addEventListener("focusin", (event) => {
            const element = event.target.closest?.("[data-sf-editor-field]");
            if (element && this.pageElement?.contains(element)) this.onFieldFocus(element);
        }, signal);
        // Out of the table bar to anywhere but the bar or a field: the cell is left.
        this.addEventListener("focusout", (event) => {
            if (!event.target.closest?.(".sf-editor-tablebar") || !this.fieldFocus) return;
            const next = event.relatedTarget;
            if (!next || next.closest?.(".sf-editor-tablebar") || next.closest?.("[data-sf-editor-field]")) return;
            this.fieldFocus = null;
            this.tableReturn = null;
            this.refresh();
            this.placeOverlays();
        }, signal);
        this.addEventListener("focusout", (event) => {
            const element = event.target.closest?.("[data-sf-editor-field]");
            if (!element || !this.pageElement?.contains(element)) return;
            const next = event.relatedTarget;
            // Into the table's own bar, or into another field: the place stays.
            if (next?.closest?.(".sf-editor-tablebar") || next?.closest?.("[data-sf-editor-field]")) return;
            this.fieldFocus = null;
            this.refresh();
            this.placeOverlays();
        }, signal);
        // A form drawn on the page (form.form, 1.2.0) is never sent from the
        // editor: its submit button chooses the block, as any element does.
        this.addEventListener("submit", (event) => {
            if (this.pageElement?.contains(event.target)) event.preventDefault();
        }, {...signal, capture: true});
        const relayout = () => requestAnimationFrame(() => {
            this.placeOverlays();
            this.placeDropLine();
        });
        globalThis.addEventListener("resize", relayout, signal);
        // No position written while the canvas scrolls (owner 2026-12-12,
        // Framework study sticky-scroll): the frames, + and the grip and the
        // gear ride the scroll in the canvas, and stick by CSS; they are
        // placed again once the scroll ends. A drag's line follows at once.
        let scrollEnd = 0;
        this.addEventListener("scroll", () => {
            if (this.drag) requestAnimationFrame(() => this.placeDropLine());
            clearTimeout(scrollEnd);
            scrollEnd = setTimeout(relayout, 120);
        }, {...signal, capture: true, passive: true});
        if (this.layout && this.layoutQueries) {
            let was = this.layout;
            const changed = () => {
                if (this.layout === was) return;
                was = this.layout;
                // A panel open at one layout is a column or another drawer at the next.
                this.closePanel();
                this.refresh();
                this.afterDraw(() => requestAnimationFrame(() => this.placeOverlays()));
            };
            this.layoutQueries.wide.addEventListener?.("change", changed, signal);
            this.layoutQueries.tablet.addEventListener?.("change", changed, signal);
        }
    }

    // ------------------------------------------------------------ drawing

    templateContext() {
        return {component: this, rootClass: this.getRootClass?.() ?? ""};
    }

    template() {
        return renderEditorTemplate(this);
    }

    /** Everything the template draws, worked out once per render. */
    view() {
        const model = this.model;
        const selected = model.selected ? model.node(model.selected) : null;
        const lock = selected ? model.lockOf(selected.id) : null;
        // The gear's quick fields close when another block is chosen.
        if (this.quickFor && this.quickFor !== selected?.id) this.quickFor = null;
        const typeManifest = selected ? model.manifestOf(selected.type) : null;
        const data = selected && !lock ? model.dataOf(selected.id) : {bindings: [], runtime: []};
        const libraryAt = this.catalogue(null);
        const libraryItems = this.libraryQuery ? searchItems(libraryAt.items, this.libraryQuery, {word: (key) => this.word(key), words: (key) => this.wordsOf(key)}) : libraryAt.items;
        const sections = sectionsOf(libraryAt.items);
        const section = sections.some((entry) => entry.id === this.librarySection) ? this.librarySection : "";
        const entry = typeManifest ? catalogueEntry(typeManifest) : null;
        const manifestGroup = entry?.group;
        const at = selected ? locate(model.doc.root, selected.id) : null;
        return {
            model,
            selected,
            lock,
            typeManifest,
            data,
            hasData: data.bindings.length > 0 || data.runtime.length > 0,
            path: selected ? model.pathOf(selected.id) : [],
            form: selected && !lock ? this.formOf(selected.id) : [],
            columns: selected && !lock ? this.columnForm(selected.id, this.model.panelColumns(selected.id)) : [],
            modifiers: selected ? model.modifiersOf(selected.id).join(" ") : "",
            library: {
                sections,
                section,
                found: this.libraryQuery ? sectionsOf(libraryItems, {own: true}) : [],
                favourites: pick(libraryAt.items, this.favourites),
                recent: pick(libraryAt.items, this.recent),
            },
            typeIcon: selected ? entry?.icon ?? (manifestGroup ? groupIcon(manifestGroup) : "widgets") : "",
            sectionLabel: manifestGroup ? this.word(groupWordKey(manifestGroup)) : "",
            position: at?.parent ? {first: at.index === 0, last: at.index >= at.parent.slots[at.slot].length - 1} : null,
            pop: this.pop ? {...this.pop, items: this.popItems(), sections: this.popSections()} : null,
            screens: SCREEN_ORDER.map((name) => ({value: name, label: this.sfWord(`screen-${name}`), icon: SCREEN_ICONS[name], "icon-only": true})),
            states: STATES.map((value) => ({value, label: this.sfWord(`state-${value}`)})),
            origins: ORIGINS,
            hasTemplate: this.main.parts().some((part) => part.kind === "template"),
            heading: this.getAttribute("heading") || "",
            caption: this.getAttribute("caption") || "",
            page: this.pageSettings && typeof this.pageSettings === "object" && !Array.isArray(this.pageSettings) ? this.pageSettings : null,
            // Publish and History the storage answers (owner 2026-12-10).
            port: this.documentSession?.element ? {
                publish: this.documentSession.canPublish,
                history: this.documentSession.hasHistory,
                published: this.documentSession.published,
                settled: this.documentSession.settled,
                ...this.portState,
            } : null,
            landmarks: Boolean(this.pageLandmarks),
            save: this.saveStatus(),
            readOnly: this.isReadOnly,
            historyOpen: this.isReadOnly && this.main.historyOpen,
            refused: this.renderRefused ?? null,
            tree: this.treeOf(model.doc.root, 0),
            layout: this.layout,
            // Why the page cannot be saved, in sight under the page while it holds (drop variant 2: Save off with a reason).
            invalid: !this.renderRefused && !this.main.valid ? this.invalidReason : "",
        };
    }

    /** The structure as sf-tree entries: a block's name and its words, its children, a lock where it is locked. */
    treeItems(view) {
        const closed = this.treeClosed ?? new Set();
        const selected = view.model.selected;
        const root = {children: []};
        const parents = [root];
        for (const row of view.tree) {
            const entry = {
                id: row.id, label: row.excerpt ? `${row.label} · ${row.excerpt}` : row.label,
                selected: row.id === selected, children: [],
                // A locked block says so by its icon; the rest draw no icon, as before.
                ...(row.lock ? {"open-icon": "lock", "closed-icon": "lock"} : {icon: false}),
            };
            parents.length = row.depth + 1;
            (parents[row.depth] ?? root).children.push(entry);
            parents[row.depth + 1] = entry;
        }
        const finish = (entry) => {
            for (const child of entry.children) finish(child);
            if (entry !== root) {
                if (entry.children.length) entry.open = !closed.has(entry.id);
                else delete entry.children;
            }
        };
        finish(root);
        return root.children;
    }

    onTreeSelect(event) {
        event.stopPropagation();
        const id = event.detail?.id;
        if (id && id !== this.model.selected) this.choose(id);
    }

    onTreeToggle(event) {
        event.stopPropagation();
        const {id, open} = event.detail ?? {};
        if (!id) return;
        this.treeClosed ??= new Set();
        if (open) this.treeClosed.delete(id);
        else this.treeClosed.add(id);
    }

    treeOf(node, depth) {
        const rows = [];
        const visit = (current, level) => {
            const choosable = this.model.choosable(current);
            if (choosable) rows.push({id: current.id, type: current.type, label: this.typeLabel(current.type), depth: level, lock: this.model.lockOf(current.id), excerpt: excerptOf(current)});
            for (const list of Object.values(current.slots ?? {})) for (const child of list) visit(child, choosable ? level + 1 : level);
        };
        visit(node, depth);
        return rows;
    }

    skeleton(item) {
        return skeletonOf(this.model, item);
    }
}

// ------------------------------------------------------------ helpers

function format(text, vars) {
    return vars ? String(text).replace(/\{(\w+)\}/gu, (_, key) => String(vars[key] ?? "")) : String(text);
}

function humanize(key) {
    const last = String(key).replace(/^type-[a-z]+-/u, "").split(/[.]/u).pop().replace(/[_-]+/gu, " ");
    return last.charAt(0).toUpperCase() + last.slice(1);
}

function mergeWords(into = {}, add = {}) {
    const out = {...into};
    for (const [locale, words] of Object.entries(add ?? {})) out[locale] = {...(out[locale] ?? {}), ...words};
    return out;
}

function cssEscape(value) {
    return globalThis.CSS?.escape ? globalThis.CSS.escape(value) : String(value).replace(/["\\]/gu, "\\$&");
}

function excerptOf(node) {
    const content = node.data?.content ?? node.data?.title ?? node.data?.summary;
    if (!Array.isArray(content)) return "";
    return content.map((entry) => entry.value ?? (entry.children ?? []).map((child) => child.value).join("")).join("").slice(0, 40);
}

/** Where a press lands in a text element, as an offset of the inline model. */
function caretAt(doc, element, x, y) {
    const point = doc.caretPositionFromPoint?.(x, y);
    const range = point ? {node: point.offsetNode, offset: point.offset} : (() => {
        const legacy = doc.caretRangeFromPoint?.(x, y);
        return legacy ? {node: legacy.startContainer, offset: legacy.startOffset} : null;
    })();
    return range && element.contains(range.node) ? textOffset(element, range.node, range.offset) : "end";
}

/**
 * The text node and offset at a text offset of element (the walk setCaret makes); the end when past it.
 * At a boundary between two text nodes the point stays at the end of the earlier one, unless forward
 * asks for the start of the later one.
 */
function textPoint(element, at, forward = false) {
    let left = Number(at) || 0;
    const walker = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let last = null;
    while (walker.nextNode()) {
        last = walker.currentNode;
        const length = last.textContent.length;
        if (left < length || (left === length && !forward)) return {node: last, offset: left};
        left -= length;
    }
    return last ? {node: last, offset: last.textContent.length} : {node: element, offset: element.childNodes.length};
}

/**
 * Whether a DOM point at a run boundary sits at the start of the later run (true) or at the end of the
 * earlier one (false): the start of a text node, or a place before a child of an element, leans forward.
 */
function leansForward(node, offset) {
    if (!node) return false;
    if (node.nodeType === Node.TEXT_NODE) return offset === 0;
    return offset < node.childNodes.length;
}

/**
 * A selection from the text offset anchor to focus in element, its direction kept. sides, when given,
 * says for anchor and focus on which side of a run boundary each sat (leansForward); without it the
 * lower end of a range takes the later run and the upper end the earlier one.
 */
function setTextSelection(element, anchor, focus, sides = null) {
    const selection = element.ownerDocument.getSelection();
    if (!selection) return;
    const range = Number(anchor) !== Number(focus);
    const [anchorForward, focusForward] = sides
        ?? [range && Number(anchor) < Number(focus), range && Number(focus) < Number(anchor)];
    const from = textPoint(element, anchor, anchorForward);
    const to = textPoint(element, focus, focusForward);
    selection.setBaseAndExtent(from.node, from.offset, to.node, to.offset);
}

function setCaret(element, at) {
    const doc = element.ownerDocument;
    const selection = doc.getSelection();
    if (!selection) return;
    const range = doc.createRange();
    if (at === "end" || at === Infinity) {
        range.selectNodeContents(element);
        range.collapse(false);
    } else {
        let left = Number(at) || 0;
        const walker = doc.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        let placed = false;
        while (walker.nextNode()) {
            const length = walker.currentNode.textContent.length;
            if (left <= length) {
                range.setStart(walker.currentNode, left);
                placed = true;
                break;
            }
            left -= length;
        }
        if (!placed) {
            range.selectNodeContents(element);
            range.collapse(false);
        }
        range.collapse(true);
    }
    selection.removeAllRanges();
    selection.addRange(range);
}

const VOID = new Set(["img", "br", "hr", "input", "source", "meta", "link"]);
/** The HTML output, one element per line, for reading. */
function prettyHtml(markup) {
    const out = [];
    let depth = 0;
    for (const token of String(markup).split(/(<[^>]+>)/u).filter((part) => part.trim())) {
        if (token.startsWith("</")) {
            depth = Math.max(0, depth - 1);
            out.push(`${"  ".repeat(depth)}${token}`);
        } else if (token.startsWith("<")) {
            out.push(`${"  ".repeat(depth)}${token}`);
            const tag = /^<([a-z0-9-]+)/iu.exec(token)?.[1]?.toLowerCase();
            if (tag && !VOID.has(tag) && !token.endsWith("/>")) depth += 1;
        } else out.push(`${"  ".repeat(depth)}${token.trim()}`);
    }
    return out.join("\n");
}

SfEditor.define("sf-editor");
