import {html, nothing} from "lit";
import {repeat} from "lit/directives/repeat.js";
import "./default.css";
import {groupWordKey} from "../catalogue.mjs";
import {shortcutView} from "../../../../component/kbd/js/shortcut";
import {KEYMAP} from "../keymap.mjs";

// The editor's frame: the bar (screens, undo, the template, output), the
// library and the structure on the left, the page in the middle with what
// only editing draws over it (the hover and chosen frames, the gutter with
// + and the grip, the drop line), the parameter and data panel on the right,
// and the path of the chosen block under the page.
//
// 1.1.0 (visual parity with the accepted prototype, 2026-11-04): one bar row
// (undo and redo, the screens in the centre, help, output and the theme as
// icon buttons, the host's own controls in the slots start and actions);
// the library as sections with icons and counts that open in place; the
// page as a sheet on a quiet background; a frame and a floating bar over
// the chosen block; the parameter panel with the block's icon, name and
// section, tabs Parameters / JSON / HTML, fields under Content, Layout and
// More, each with where its value comes from and its Framework binding. The page itself is drawn
// by the Framework's renderers into .sf-editor-page (index.js redraw), so
// Lit leaves that element's children alone; so it does the status line's,
// which index.js say() writes.
//
// Landmarks: the bar is in a region of its own, the panels are asides and the
// path a nav. The canvas is a named region when the page brings no landmarks;
// a page with its own (banner, main, contentinfo) keeps them top level, and
// the canvas is then an unnamed group that says its role. Every control is a Framework
// part: sf-button, sf-button-icon, sf-segmented, sf-tabs, sf-input,
// Every sf-dropdown of the editor's own carries a data-sf-role: its part ids
// (the trigger's, the list's) are then the editor's role path, never the
// document index a dropdown drawn on the page also counts (E5: two
// sf-dropdown-1--trigger, the page's form and the page panel).
// sf-dropdown, sf-switch, sf-tree, sf-menu-context, sf-modal, sf-skeleton,
// sf-icon.
/**
 * A key combination in a title, in this platform's marks (rule C04): the
 * Framework's sf-kbd helper reads the notation -- mod+z is ⌘Z on a Mac and
 * Ctrl+Z elsewhere, joined with + where the platform joins keys.
 */
export function keysText(value, last) {
    const {keys, join} = shortcutView(value);
    const texts = keys.map((key) => key.text);
    // A pair of arrows reads as one key: alt+up with "↑↓" is ⌥↑↓ or Alt+↑↓.
    if (last !== undefined && texts.length) texts[texts.length - 1] = last;
    return texts.join(join ? "+" : "");
}

/** The keys the editor's words name, in this platform's marks. */
export function keyWords() {
    return {
        alt: keysText(KEYMAP.up, "").replace(/\+$/u, ""),
        altShift: keysText(KEYMAP.upTyping, "").replace(/\+$/u, ""),
        undo: keysText(KEYMAP.undo),
        move: keysText(KEYMAP.up, "↑↓"),
        moveTyping: keysText(KEYMAP.upTyping, "↑↓"),
        remove: keysText(KEYMAP.remove),
        panels: keysText(KEYMAP.panels),
    };
}

/** The word for each reason a class of «Extra classes» is not taken. */
const REFUSED = {
    modifier_unknown: "modifiers-unknown",
    modifier_invalid: "modifiers-invalid",
    modifier_rules_unavailable: "modifiers-unchecked",
    modifier_limit: "modifiers-limit",
};

export function renderEditorTemplate(component) {
    const view = component.view();
    const w = (key, vars) => component.sfWord(key, vars ? {vars} : undefined);
    const stop = (event) => {
        if (event.target !== event.currentTarget) event.stopPropagation();
    };
    const layout = view.layout;
    const classes = ["sf-editor", `sf-editor--${layout}`, component.getRootClass?.() ?? "", component.builder ? "sf-editor--builder" : "", view.model.templateEditing ? "sf-editor--template" : "", view.readOnly ? "sf-editor--readonly" : "",
        layout === "wide" && component.closedPanels?.left ? "sf-editor--left-closed" : "",
        layout === "wide" && component.closedPanels?.right ? "sf-editor--right-closed" : ""].filter(Boolean).join(" ");
    const wide = layout === "wide";
    return html`
        <div class=${classes} @input=${stop} @change=${stop}>
            <div class="sf-editor-top" role="region" aria-label=${component.label || w("label")}>
                ${bar(component, view, w)}
                ${component.builder ? builderBar(component, w) : nothing}
                <p id="sf-editor-help" class="sf-editor-visually-hidden">${w("help-text", keyWords())}</p>
                <div class="sf-editor-live" role="status" aria-live="polite"></div>
            </div>
            <div class="sf-editor-body">
                ${wide && !component.closedPanels?.left ? left(component, view, w) : nothing}
                <div class="sf-editor-stage">
                    ${view.save?.conflict ? conflictBar(component, view, w) : nothing}
                    ${view.refused ? refusedBar(view, w) : nothing}
                    <div class="sf-editor-canvas" tabindex="0" role=${view.landmarks ? "group" : "region"} aria-roledescription=${w("canvas-role")}
                         aria-label=${view.landmarks ? nothing : component.label || w("label")} aria-describedby="sf-editor-help">
                        <div class="sf-editor-frame" data-screen=${component.screenName}>
                            <div class="sf-editor-page"></div>
                        </div>
                        <div class="sf-editor-hover" hidden aria-hidden="true"></div>
                        <div class="sf-editor-chosen" hidden aria-hidden="true"></div>
                        <div class="sf-editor-allowed" aria-hidden="true"></div>
                        <div class="sf-editor-drop" hidden aria-hidden="true"></div>
                        <div class="sf-editor-gutter" role="region" aria-label=${w("gutter-label")} hidden>
                            <sf-button-icon class="sf-editor-plus" size="1/3" appearance="ghost" scheme="on-surface-variant" icon="add"
                                            aria-label=${w("plus-label")} title=${w("plus-label")}
                                            @click=${(event) => component.onPlus(event)}></sf-button-icon>
                            <sf-button-icon class="sf-editor-grip" size="1/3" appearance="ghost" scheme="on-surface-variant" icon="drag_indicator"
                                            aria-label=${w("grip-label")} title=${w("grip-label")} aria-haspopup="menu"
                                            @pointerdown=${(event) => component.onGripDown(event)}
                                            @keydown=${(event) => component.onGripKey(event)}></sf-button-icon>
                        </div>
                        ${toolbar(component, view, w)}
                        ${tableBar(component, w)}
                        ${layout === "phone" ? html`<div class="sf-editor-itembar" hidden></div>` : itemBar(component, w)}
                        ${layout === "phone" ? nothing : itemAppend(component, w)}
                    </div>
                    ${pathBar(component, view, w)}
                    ${layout === "phone" && component.itemFocus() ? itemBar(component, w, {docked: true})
                        : layout === "phone" && view.selected && !view.readOnly && !component.builder && !view.model.typing ? phoneActions(component, view, w) : nothing}
                </div>
                ${wide && !component.closedPanels?.right ? right(component, view, w) : nothing}
            </div>
            ${wide ? nothing : panelDrawers(component, view, w)}
            ${moveDrawer(component, view, w)}
            <div class="sf-editor-drop-hint" role="presentation" hidden></div>
            ${view.pop ? popover(component, view, w) : nothing}
            ${component.helpOpen ? helpPop(component, w) : nothing}
            ${component.lockNote ? html`<div class="sf-editor-lock-note" role="status"
                    style=${`inset-block-start:${component.lockNote.y + 12}px;inset-inline-start:${component.lockNote.x}px`}>
                <sf-icon icon="lock" size="1/3"></sf-icon><span>${component.lockNote.text}</span></div>` : nothing}
            <sf-menu-context class="sf-editor-menu" size="1/2" popup @sf-menu-context-select=${(event) => component.onMenuSelect(event)}></sf-menu-context>
            <sf-editor-inline></sf-editor-inline>
            ${component.outputView ? outputModal(component, w) : nothing}
        </div>
    `;
}

/** Opens or closes a side panel on a wide screen; ⌘\ or Ctrl+\ does both (1.8.1). */
function panelToggle(component, side, w) {
    const closed = component.closedPanels?.[side] === true;
    const label = w(closed ? `panel-open-${side}` : `panel-close-${side}`);
    return html`<sf-button-icon class="sf-editor-panel-toggle" data-side=${side} size="1/2" appearance="ghost" scheme="on-surface-variant"
                    icon=${`${side}_panel_${closed ? "open" : "close"}`} aria-label=${label} title=${`${label} (${keysText(KEYMAP.panels)})`}
                    aria-pressed=${closed ? "false" : "true"}
                    @click=${() => component.togglePanels(side)}></sf-button-icon>`;
}

/** A host's own controls in a slot of the bar (the page list toggle, the language switch): one row, not two. */
function slotted(component, name) {
    return component.hasSlotContent?.(name) ? html`<div class="sf-editor-slot" data-slot=${name}>${component.getSlotContent(name)}</div>` : nothing;
}

function bar(component, view, w) {
    const model = view.model;
    const theme = component.main.theme;
    const themeName = theme?.label ?? theme?.name ?? "";
    return html`
        <div class="sf-editor-bar" role="toolbar" aria-label=${w("bar-label")}>
            <div class="sf-editor-bar-start">
                ${slotted(component, "start")}
                ${view.layout === "wide" ? panelToggle(component, "left", w) : nothing}
                ${view.layout === "tablet" && !view.readOnly ? html`<sf-button-icon class="sf-editor-panel-open" data-panel="left" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="add_box"
                                aria-label=${w("left-blocks")} title=${w("left-blocks")} aria-haspopup="dialog"
                                @click=${() => component.openPanel("left")}></sf-button-icon>` : nothing}
                ${view.heading ? html`<span class="sf-editor-title"><strong class="sf-editor-title-name">${view.heading}</strong>${view.caption ? html`<span class="sf-editor-title-caption">${view.caption}</span>` : nothing}</span>` : nothing}
                ${view.readOnly ? html`<span class="sf-editor-readonly-mark"><sf-icon icon="visibility" size="1/3" aria-hidden="true"></sf-icon><span>${w("read-only")}</span></span>` : nothing}
                ${view.readOnly && !view.historyOpen ? nothing : html`
                <sf-button-icon size="1/2" appearance="ghost" scheme="on-surface-variant" icon="undo" aria-label=${w("undo-label")} title=${`${w("undo-label")} (${keysText(KEYMAP.undo)})`}
                                ?disabled=${!model.canUndo} @click=${() => component.history("undo")}></sf-button-icon>
                <sf-button-icon class="sf-editor-redo" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="redo" aria-label=${w("redo-label")} title=${`${w("redo-label")} (${keysText(KEYMAP.redo)})`}
                                ?disabled=${!model.canRedo} @click=${() => component.history("redo")}></sf-button-icon>`}
                ${partSwitch(component, view, w)}
            </div>
            <sf-segmented class="sf-editor-screens" size="1/2" appearance="track" plate="raised" aria-label=${w("screen-label")}
                             .items=${view.screens} .value=${component.screenName}
                             @change=${(event) => {
                                 event.stopPropagation();
                                 component.setScreen(event.detail?.value ?? event.currentTarget.value);
                             }}></sf-segmented>
            <div class="sf-editor-bar-end">
                ${view.layout === "tablet" ? html`<sf-button-icon class="sf-editor-panel-open" data-panel="right" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="tune"
                                aria-label=${w("right-label")} title=${w("right-label")} aria-haspopup="dialog"
                                @click=${() => component.openPanel("right")}></sf-button-icon>` : nothing}
                ${slotted(component, "actions")}
                ${view.layout === "wide" ? panelToggle(component, "right", w) : nothing}
                <sf-button-icon class="sf-editor-help-open" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="help"
                                aria-label=${w("help-label")} title=${w("help-label")} aria-haspopup="dialog" aria-expanded=${component.helpOpen ? "true" : "false"}
                                @click=${(event) => component.toggleHelp(event)}></sf-button-icon>
                <sf-button-icon class="sf-editor-output-open" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="data_object"
                                aria-label=${w("output-open")} title=${w("output-open")} aria-haspopup="dialog"
                                @click=${() => component.openOutput("json")}></sf-button-icon>
                ${themeName ? html`<sf-button-icon class="sf-editor-theme-open" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="palette"
                                aria-label=${w("theme-label", {name: themeName})} title=${`${w("theme-label", {name: themeName})}. ${w("theme-read-only")}`}
                                @click=${() => component.showTheme()}></sf-button-icon>` : nothing}
                <sf-button-icon class="sf-editor-bar-more" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="more_vert"
                                aria-label=${w("menu-more")} title=${w("menu-more")} aria-haspopup="menu"
                                @click=${(event) => component.openBarMenu(event.currentTarget)}></sf-button-icon>
            </div>
        </div>
    `;
}

// ------------------------------------------------------------ below 72rem (phone variant 3, owner 2026-12-04)

/** The types a phone adds below the chosen block: the short list of the study's variant 3. */
export const PHONE_TYPES = Object.freeze(["content.paragraph", "content.heading", "content.figure", "content.list", "element.button"]);

/**
 * Below 72rem the library with the structure and the parameter panel are
 * sf-drawer panels (C157): Blocks from the start edge, Parameters from the
 * end; on a phone (below 44rem) Parameters is the sheet at the bottom, and
 * «+» opens the short list of blocks a phone adds (C157 (5)). Each drawer
 * holds one element the editor draws into, so the drawer can carry it to
 * the end of the page and the editor keeps drawing it there.
 */
function panelDrawers(component, view, w) {
    const phone = view.layout === "phone";
    const adding = phone && component.panelMode === "add";
    return html`
        <sf-drawer class="sf-editor-drawer" data-sf-editor-drawer="left" placement=${adding ? "bottom" : "inline-start"} size="1"
                   heading=${adding ? w("plus-label") : w("left-label")}
                   @sf-drawer-closed=${() => component.panelClosed("left")}>
            <div class="sf-editor-sheet">${component.panel === "left" ? (adding ? phoneAdd(component, view, w) : left(component, view, w)) : nothing}</div>
        </sf-drawer>
        <sf-drawer class="sf-editor-drawer" data-sf-editor-drawer="right" placement=${phone ? "bottom" : "inline-end"} size="1"
                   heading=${w("right-label")}
                   @sf-drawer-closed=${() => component.panelClosed("right")}>
            <div class="sf-editor-sheet">${component.panel === "right" ? html`${right(component, view, w)}${phone ? phoneLayoutNote(component, view, w) : nothing}` : nothing}</div>
        </sf-drawer>
    `;
}

/** On a phone, a block whose columns, widths or template are the layout's says where they are changed. */
function phoneLayoutNote(component, view, w) {
    const type = view.selected?.type ?? "";
    return ["layout.columns", "layout.grid", "content.grid", "form.form", "layout.section"].includes(type)
        ? html`<p class="sf-editor-note sf-editor-wide-note">${w("phone-layout-note")}</p>` : nothing;
}

/** The short list a phone adds below the chosen block, and where the rest is added. */
function phoneAdd(component, view, w) {
    const items = component.phoneItems();
    return html`
        <div class="sf-editor-phone-add">
            ${items.map((item) => html`<sf-button size="1/2" appearance="ghost" scheme="on-surface" icon-start=${item.icon} text=${item.typeLabel}
                    data-type=${item.type} @click=${() => component.phoneInsert(item)}></sf-button>`)}
            <p class="sf-editor-note">${w("phone-add-note")}</p>
        </div>
    `;
}

/**
 * The chosen block's actions at the bottom of a phone's screen (C170 (4)):
 * up, down, add below, hide on the phone, parameters, delete. While typing,
 * the formatting strip over the keyboard has the bottom (study M6, C172 (3)).
 * Hide on the phone is a toggle: one name, aria-pressed says it is on, and
 * the Framework draws the pressed look of a ghost on-surface button (C211,
 * C309, C393).
 */
function phoneActions(component, view, w) {
    const node = view.selected;
    const at = view.position;
    const hide = component.phoneHide(node.id);
    return html`
        <nav class="sf-editor-actions" aria-label=${w("actions-label")}>
            <sf-button-icon size="1" appearance="ghost" scheme="on-surface" icon="arrow_upward" aria-label=${w("menu-up")} title=${w("menu-up")} data-act="up"
                            ?disabled=${!at || at.first} @click=${() => component.moveBy(node.id, -1)}></sf-button-icon>
            <sf-button-icon size="1" appearance="ghost" scheme="on-surface" icon="arrow_downward" aria-label=${w("menu-down")} title=${w("menu-down")} data-act="down"
                            ?disabled=${!at || at.last} @click=${() => component.moveBy(node.id, 1)}></sf-button-icon>
            <sf-button-icon size="1" appearance="ghost" scheme="on-surface" icon="add" aria-label=${w("plus-label")} title=${w("plus-label")} data-act="add" aria-haspopup="dialog"
                            @click=${() => component.openPanel("left", "add")}></sf-button-icon>
            <sf-button-icon size="1" appearance="ghost" scheme="on-surface" icon="visibility_off"
                            aria-label=${w("hide-phone")} title=${hide.field ? w("hide-phone") : w("hide-phone-none")}
                            aria-pressed=${hide.on ? "true" : "false"} data-act="hide"
                            ?disabled=${!hide.field} @click=${() => component.togglePhoneHide(node.id)}></sf-button-icon>
            <sf-button-icon size="1" appearance="ghost" scheme="on-surface" icon="tune" aria-label=${w("right-label")} title=${w("right-label")} data-act="params" aria-haspopup="dialog"
                            @click=${() => component.openPanel("right")}></sf-button-icon>
            <sf-button-icon size="1" appearance="ghost" scheme="on-surface" icon="delete" aria-label=${w("menu-remove")} title=${w("menu-remove")} data-act="delete"
                            @click=${() => component.run(component.model.remove(node.id), "removed-text")}></sf-button-icon>
        </nav>
    `;
}

/**
 * «Move to…» (drop variant 2, owner 2026-12-04): for the keyboard and a
 * touch screen, the places that take the block and only those, each to its
 * end; the place it stands in is marked.
 */
function moveDrawer(component, view, w) {
    const moving = component.moveTo;
    return html`
        <sf-drawer class="sf-editor-drawer" data-sf-editor-drawer="move" placement="inline-end" size="1" heading=${w("move-to")}
                   @sf-drawer-closed=${() => component.panelClosed("move")}>
            <div class="sf-editor-sheet">${moving ? html`
                <div class="sf-editor-moves">
                    ${moving.places.map((place) => html`<sf-button size="1/2" appearance=${place.current ? "tonal" : "ghost"} scheme=${place.current ? "primary" : "on-surface"}
                            icon-start=${place.current ? "check" : ""} text=${w("move-to-end", {place: place.name})} aria-current=${place.current ? "true" : "false"}
                            @click=${() => component.moveInto(moving.id, place)}></sf-button>`)}
                    <p class="sf-editor-note">${w("move-to-note", {type: component.typeLabel(moving.type)})}</p>
                </div>` : nothing}</div>
        </sf-drawer>
    `;
}

function helpPop(component, w) {
    return html`
        <div class="sf-editor-help-pop" role="dialog" aria-label=${w("help-label")} style=${`inset-block-start:${component.helpOpen.y}px;inset-inline-end:${component.helpOpen.x}px`}>
            <h2 class="sf-editor-help-title">${w("help-title")}</h2>
            <ol class="sf-editor-help-list">
                ${["help-1", "help-2", "help-3"].map((key) => html`<li>${w(key)}</li>`)}
                <li>${w("help-4", keyWords())}</li>
            </ol>
        </div>
    `;
}

function builderBar(component, w) {
    const builder = component.builder;
    return html`
        <div class="sf-editor-builder-bar" role="region" aria-label=${w("builder-label")}>
            <sf-icon icon="dashboard_customize" size="1/3"></sf-icon>
            <strong>${w(builder.editing ? "builder-editing" : "builder-new")}</strong>
            <sf-input size="1/2" label=${w("builder-name")} .value=${builder.name ?? ""} ?readonly=${builder.editing}
                      @input=${(event) => {
                          event.stopPropagation();
                          builder.name = String(event.currentTarget.value ?? "");
                          component.refresh();
                      }}></sf-input>
            <sf-dropdown size="1/2" data-sf-role="sf-editor-builder-group" label=${w("builder-group")} .options=${component.builderGroups().map((id) => ({value: id, text: component.word(groupWordKey(id))}))}
                         .value=${builder.catalogue?.group ?? "marketing"}
                         @change=${(event) => {
                             event.stopPropagation();
                             const value = event.detail?.value ?? event.currentTarget.value;
                             builder.catalogue = {...(builder.catalogue ?? {}), group: String(Array.isArray(value) ? value[0] : value)};
                         }}></sf-dropdown>
            <span class="sf-editor-builder-note">${w("builder-note", {count: String(builder.exposed.length)})}</span>
            ${builder.diagnostics?.length ? html`<span class="sf-editor-error" role="alert">${w("builder-invalid")}: ${builder.diagnostics.map((entry) => entry.message ?? entry.code).join("; ")}</span>` : nothing}
            <span class="sf-editor-spacer"></span>
            <sf-button size="1/2" appearance="ghost" scheme="on-surface" text=${w("cancel")} @click=${() => component.closeBuilder()}></sf-button>
            <sf-button size="1/2" scheme="primary" icon-start="save" text=${w(builder.editing ? "builder-save-everywhere" : "builder-save")}
                       ?disabled=${!builder.editing && !String(builder.name ?? "").trim()} @click=${() => component.saveBuilder()}></sf-button>
        </div>
    `;
}

// ------------------------------------------------------------ the left panel

function left(component, view, w) {
    // A reader sees the structure only: the library inserts, and nothing is inserted.
    if (view.readOnly) {
        return html`
            <aside class="sf-editor-left" aria-label=${w("left-label")}>
                <h2 class="sf-editor-heading sf-editor-left-title">${w("left-structure")}</h2>
                <div class="sf-editor-left-body"><div class="sf-editor-left-list scrollbar-thin scrollbar-flush scrollbar-square">${structure(component, view, w)}</div></div>
            </aside>
        `;
    }
    const tabs = [{id: "blocks", label: w("left-blocks")}, {id: "structure", label: w("left-structure")}];
    return html`
        <aside class="sf-editor-left" aria-label=${w("left-label")}>
            <h2 class="sf-editor-visually-hidden">${w("left-label")}</h2>
            <sf-tabs type="underline" size="1/2" .items=${tabs} active-index=${component.leftTab === "structure" ? 1 : 0}
                     @sf-tabs-change=${(event) => {
                         event.stopPropagation();
                         component.leftTab = event.detail?.selected === "structure" ? "structure" : "blocks";
                         component.refresh();
                     }}></sf-tabs>
            <div class="sf-editor-left-body">
                ${component.leftTab === "structure" ? html`<div class="sf-editor-left-list scrollbar-thin scrollbar-flush scrollbar-square">${structure(component, view, w)}</div>` : library(component, view, w)}
            </div>
        </aside>
    `;
}

const heading = (icon, text, id = undefined) => html`<h3 class="sf-editor-heading" id=${id ?? nothing}><sf-icon icon=${icon} size="1/3" aria-hidden="true"></sf-icon><span>${text}</span></h3>`;

/**
 * The library: a search; Favourites and Recent; the sections, each with its
 * icon, word and count, opening in place with «Back»; a type with variants
 * shows them as cards with a picture drawn from each variant's tree. A
 * search lists what it found under the section each belongs to.
 */
function library(component, view, w) {
    const lib = view.library;
    const searching = Boolean(component.libraryQuery);
    const open = !searching && lib.section ? lib.sections.find((section) => section.id === lib.section) : null;
    return html`
        <sf-input class="sf-editor-search" size="1/2" appearance="filled" input-type="search" icon-start="search" placeholder=${w("search-placeholder")}
                  aria-label=${w("search-placeholder")} .value=${component.libraryQuery}
                  @input=${(event) => {
                      event.stopPropagation();
                      component.libraryQuery = String(event.currentTarget.value ?? "");
                      component.refresh();
                  }}></sf-input>
        <div class="sf-editor-left-list scrollbar-thin scrollbar-flush scrollbar-square">
        ${searching ? html`
            <div class="sf-editor-found" role="region" aria-label=${w("search-results")}>
                ${lib.found.length ? lib.found.map((section) => html`
                    <section class="sf-editor-group" aria-labelledby=${`sf-editor-h-found-${section.id}`}>
                        ${heading(section.icon, component.word(section.labelKey), `sf-editor-h-found-${section.id}`)}
                        ${rows(component, section.types.flatMap((type) => type.items), w, {note: (item) => (item.variant ? item.typeLabel : "")})}
                    </section>`) : html`<p class="sf-editor-quiet">${w("nothing-found")}</p>`}
            </div>` : open ? html`
            <section class="sf-editor-group sf-editor-open-section" aria-labelledby="sf-editor-h-open">
                <div class="sf-editor-back">
                    <sf-button size="1/2" appearance="ghost" scheme="on-surface" icon-start="arrow_back" text-position="start" text=${component.word(open.labelKey)}
                               aria-label=${`${w("back")}: ${component.word(open.labelKey)}`}
                               @click=${() => component.openSection("")}></sf-button>
                </div>
                <h3 id="sf-editor-h-open" class="sf-editor-visually-hidden">${component.word(open.labelKey)}</h3>
                ${open.types.map((type) => typeEntry(component, type, w, type.items[0]?.group !== open.id ? w("from-section", {name: component.word(groupWordKey(type.items[0].group))}) : ""))}
            </section>` : html`
            <section class="sf-editor-group" aria-labelledby="sf-editor-h-favourites">${heading("star", w("favourites"), "sf-editor-h-favourites")}${lib.favourites.length ? rows(component, lib.favourites, w) : html`<p class="sf-editor-hint sf-editor-empty-list">${w("favourites-empty")}</p>`}</section>
            ${lib.recent.length ? html`<section class="sf-editor-group" aria-labelledby="sf-editor-h-recent">${heading("history", w("recent"), "sf-editor-h-recent")}${rows(component, lib.recent, w)}</section>` : nothing}
            ${component.main.rights.builder && !component.builder ? html`
                <sf-button class="sf-editor-make" size="1/3" appearance="ghost" scheme="on-surface-variant" icon-start="add"
                           text=${w("builder-start")} @click=${() => component.openBuilder({from: null})}></sf-button>` : nothing}
            <section class="sf-editor-group" aria-labelledby="sf-editor-h-sections">
                ${heading("category", w("sections"), "sf-editor-h-sections")}
                ${lib.sections.length ? html`<ul class="sf-editor-sections" role="list">${lib.sections.map((section) => html`
                    <li class="sf-editor-section-row" data-section=${section.id} @click=${(event) => {
                        if (event.target.closest?.("sf-button")) return;
                        component.openSection(section.id);
                    }}>
                        <sf-icon icon=${section.icon} size="1/2" aria-hidden="true"></sf-icon>
                        <sf-button class="sf-editor-section-name" size="1/2" appearance="ghost" scheme="on-surface" text-position="start" overflow="truncate" text=${component.word(section.labelKey)}
                                   aria-label=${w("section-open", {name: component.word(section.labelKey), count: String(section.count)})}
                                   @click=${() => component.openSection(section.id)}></sf-button>
                        <span class="sf-editor-count" aria-hidden="true">${section.count}</span>
                        <sf-icon class="sf-editor-chevron" icon="chevron_right" size="1/2" aria-hidden="true"></sf-icon>
                    </li>`)}</ul>` : html`<p class="sf-editor-quiet">${w("nothing-fits")}</p>`}
            </section>
        `}
        <p class="sf-editor-hint sf-editor-library-hint">${w("item-drag-hint")}</p>
        </div>
    `;
}

/** A type in an open section: one row (S3: the variant is chosen after the insert). */
function typeEntry(component, type, w, from = "") {
    return rows(component, type.items, w, from ? {note: () => from} : {note: () => ""});
}

/** Library rows: the type's icon, its name (a press inserts it), a note, the star. */
function rows(component, list, w, {note = (item) => (item.variant ? item.typeLabel : ""), favourite = true} = {}) {
    return html`<ul class="sf-editor-items" role="list">${repeat(list, (item) => `${item.type}#${item.variant ?? ""}`, (item) => {
        const key = `${item.type}${item.variant ? `#${item.variant}` : ""}`;
        const starred = component.favourites.includes(key);
        const said = [note(item), item.site ? w("site-block") : ""].filter(Boolean).join(" · ");
        return html`
            <li class="sf-editor-item" data-item=${key} title=${w("item-drag-hint")}
                @pointerdown=${(event) => {
                    if (event.target.closest?.("sf-button-icon")) return;
                    component.onLibraryDown(event, item);
                }}>
                <sf-icon class="sf-editor-item-icon" icon=${item.icon ?? "widgets"} size="1/2" aria-hidden="true"></sf-icon>
                <span class="sf-editor-item-text">
                    <sf-button class="sf-editor-item-name" size="1/2" appearance="ghost" scheme="on-surface" text-position="start" overflow="truncate" text=${item.label}
                               @click=${(event) => {
                                   if (event.detail === 0) component.insertChoice({type: item.type, ...(item.variant ? {variant: item.variant} : {})}, null, item);
                               }}></sf-button>
                    ${said ? html`<span class="sf-editor-item-note">${said}</span>` : nothing}
                </span>
                ${favourite
                    // The Framework's plain toggle as it is (owner, B5 variant A):
                    // no plate, the star filled in --sf-primary while on; one
                    // stable name, the state said by aria-pressed.
                    ? html`<sf-button-icon class="sf-editor-star" size="1/3" appearance="plain" scheme="on-surface-variant" icon="star"
                                pressed=${starred ? "" : "false"}
                                aria-label=${w("favourite", {name: item.label})}
                                @click=${() => component.favourite(item)}></sf-button-icon>`
                    : nothing}
            </li>`;
    })}</ul>`;
}

/**
 * A variant's picture from its own tree (skeletonOf): Framework skeleton
 * bars and boxes; a section draws its background and width, a grid its
 * columns, a button an accent pill (outlined when it is), an icon a dot, a
 * spacer a gap.
 */
function skeleton(shapes) {
    const draw = (shape) => {
        switch (shape.kind) {
        case "heading": return html`<sf-skeleton kind="text" size="1/2" width=${shape.level <= 1 ? "75%" : shape.level === 2 ? "60%" : "45%"} height=${shape.level <= 2 ? "8px" : "6px"} animation="none"></sf-skeleton>`;
        case "text": return html`<sf-skeleton kind="text" size="1/3" width="90%" height="4px" animation="none"></sf-skeleton>`;
        case "list": return html`<div class="sf-editor-shape-stack">${(shape.children.length ? shape.children : [{kind: "text"}, {kind: "text"}]).slice(0, 3).map(draw)}</div>`;
        case "picture": return html`<sf-skeleton kind="rounded" width="100%" height="20px" animation="none" class="sf-editor-shape-accent"></sf-skeleton>`;
        case "line": return html`<span class="sf-editor-shape-line"></span>`;
        case "button": return html`<span class="sf-editor-shape-button" data-look=${shape.look ?? "fill"}><span class="sf-editor-shape-pill"></span>${shape.icon ? html`<span class="sf-editor-shape-dot"></span>` : nothing}</span>`;
        case "dot": return html`<span class="sf-editor-shape-dot sf-editor-shape-dot--large"></span>`;
        case "badge": return html`<span class="sf-editor-shape-pill sf-editor-shape-pill--short"></span>`;
        case "gap": return html`<span class="sf-editor-shape-gap"></span>`;
        case "field": return html`<span class="sf-editor-shape-field" ?data-tall=${shape.tall}></span>`;
        case "cell": return html`<span class="sf-editor-shape-cell"></span>`;
        case "card": return html`<div class="sf-editor-shape-card"><sf-skeleton kind="rounded" width="100%" height="12px" animation="none" class="sf-editor-shape-accent"></sf-skeleton><sf-skeleton kind="text" width="80%" height="4px" animation="none"></sf-skeleton></div>`;
        case "row": return html`<div class="sf-editor-shape-row" style=${`--sf-editor-shape-columns:${Math.max(1, shape.columns)}`}>${shape.children.slice(0, 4).map(draw)}</div>`;
        case "stack": return html`<div class="sf-editor-shape-stack">${shape.children.slice(0, 5).map(draw)}</div>`;
        case "section": return html`<div class="sf-editor-shape-section" data-background=${shape.background} data-width=${shape.width}><div class="sf-editor-shape-box">${shape.children.slice(0, 4).map(draw)}</div></div>`;
        default: return html`<sf-skeleton kind="rounded" width="100%" height="14px" animation="none"></sf-skeleton>`;
        }
    };
    return shapes.map(draw);
}

function structure(component, view, w) {
    if (!view.tree.length) return html`<p class="sf-editor-quiet">${w("structure-empty")}</p>`;
    // The Framework tree (C102): one Tab stop, the arrows, Space chooses.
    // A press chooses the block; a branch keeps whether it was closed.
    return html`<sf-tree class="sf-editor-tree" size="1/2" selection="one" aria-label=${w("left-structure")}
                         .items=${component.treeItems(view)} .selected=${view.model.selected ?? ""}
                         @sf-tree-select=${(event) => component.onTreeSelect(event)}
                         @sf-tree-toggle=${(event) => component.onTreeToggle(event)}></sf-tree>
        `;
}

// ------------------------------------------------------------ the floating bar over the chosen block

/** The chosen block's bar: where it stands (the last three steps of its path), the grip, up, down, duplicate, more. */
function toolbar(component, view, w) {
    // S4 frame a (owner 2026-12-11): the chosen block's frame carries its
    // buttons -- + and the grip on its start (the gutter), the gear on its
    // end. The gear alone stands here; the grip's menu holds the actions,
    // and where the block stands is told by the status line only (S4 c).
    // One state with + and the grip: the chosen block or the one typed in (remark 2).
    const id = component.chromeBlock();
    const node = id ? {id} : null;
    // The gear yields while a part's own bar stands (one chrome at a time,
    // 1.13.0): the part's actions are there, the block's settings in the panel.
    const show = node && !view.lock && !component.drag && !component.itemFocus();
    // A block with nothing to set keeps its gear in place, off, and says why (remark 10).
    const none = show && !component.hasSettings(node.id);
    const title = none ? w("gear-none", {block: component.typeLabel(component.model.node(node.id)?.type)}) : w("gear-label");
    return html`
        <div class="sf-editor-toolbar" role="region" aria-label=${w("toolbar-label")} ?hidden=${!show}>
            ${show ? html`<sf-button-icon class="sf-editor-gear" size="1/3" appearance="ghost" scheme="on-surface-variant" icon="settings" ?disabled=${none} focusable-disabled
                                          aria-label=${title} title=${title} aria-expanded=${component.quickFor === node.id ? "true" : "false"}
                                          @click=${() => component.onGear(node.id)}></sf-button-icon>` : nothing}
            ${show && component.quickFor === node.id ? quickFields(component, view, w) : nothing}
        </div>
    `;
}

/**
 * The gear's quick fields (S3, owner 2026-12-11; block standard F5): the
 * block's 3-5 main fields beside it, the rest in the panel; the fields the
 * editor manifest marks quick: true (component.quickFields).
 */
function quickFields(component, view, w) {
    const fields = component.quickFields(view);
    return html`
        <div class="sf-editor-quick" role="dialog" aria-label=${w("quick-label")} data-sf-density="compact"
             @keydown=${(event) => {
                 if (event.key !== "Escape") return;
                 event.stopPropagation();
                 component.closeQuick(true);
             }}>
            ${fields.map((field) => fieldRow(component, field, w, {compact: true}))}
            <sf-button class="sf-editor-quick-all" size="1/2" appearance="ghost" scheme="primary" text-position="start" text=${w("quick-all")}
                       @click=${() => {
                           component.closeQuick(false);
                           component.showSettings();
                       }}></sf-button>
        </div>
    `;
}

/**
 * The bar of the table whose cell has the caret (the block standard: a
 * table edited in place): rows above and below, columns before and after,
 * the row or the column removed. The table's limits refuse in the status line.
 */
function tableBar(component, w) {
    const focus = component.fieldFocus;
    const parts = focus ? focus.path.split(".") : [];
    const cell = parts.length === 3 && component.model.fieldAt(focus.id, focus.path)?.kind === "cell";
    if (!cell) return html`<div class="sf-editor-tablebar" hidden></div>`;
    const [key, row, column] = [parts[0], Number(parts[1]), Number(parts[2])];
    const act = (op) => (event) => {
        event.preventDefault();
        component.tableAction(focus.id, key, op, row, column);
    };
    const keep = (event) => event.preventDefault();
    const button = (op, icon) => html`<sf-button-icon size="1/3" appearance="ghost" scheme="on-surface-variant" icon=${icon}
        aria-label=${w(`table-${op}`)} title=${w(`table-${op}`)} @pointerdown=${keep} @mousedown=${keep} @click=${act(op)}></sf-button-icon>`;
    return html`
        <div class="sf-editor-tablebar" role="toolbar" aria-label=${w("table-label")} @keydown=${(event) => component.onTableBarKey(event)}>
            ${button("row-before", "add_row_above")}
            ${button("row-after", "add_row_below")}
            ${button("column-before", "add_column_left")}
            ${button("column-after", "add_column_right")}
            <span class="sf-editor-tablebar-sep" aria-hidden="true"></span>
            ${button("row-remove", "delete_sweep")}
            ${button("column-remove", "remove_selection")}
            ${alignGroup(component, focus.id, column, w, keep)}
        </div>`;
}

/**
 * The caret's column alignment in the table bar (a value per column,
 * core.runtime 1.88.0): start, centre, end as one choice among three, so an
 * icon-only sf-segmented like the screen switch (owner decision C211: a choice
 * of one among several is sf-segmented, pressed only for a toggle). Each
 * segment is named by the side it stands for as the reader sees it (start is
 * the right edge right to left). A press keeps the caret in its cell.
 */
function alignGroup(component, id, column, w, keep) {
    const entry = component.columnForm(id).find((item) => item.choice && item.field.target === "align");
    if (!entry || column >= entry.count) return nothing;
    const side = (value) => (value === "center" ? "center" : (value === "start") !== component.isRtl ? "left" : "right");
    const items = entry.field.choices.map((value) => ({value, label: w(`table-align-${side(value)}`), icon: `format_align_${side(value)}`, "icon-only": true}));
    return html`
        <span class="sf-editor-tablebar-sep" aria-hidden="true"></span>
        <sf-segmented class="sf-editor-tablebar-align" size="1/3" appearance="track" aria-label=${w("table-align-label")}
                      .items=${items} .value=${entry.shown[column]}
                      @pointerdown=${keep} @mousedown=${keep}
                      @change=${(event) => {
                          event.stopPropagation();
                          const value = event.detail?.value ?? event.currentTarget.value;
                          if (value) component.tableAlign(id, entry.key, column, value);
                      }}></sf-segmented>`;
}

/**
 * The part's own bar (owner decision 2026-12-12, in-place actions option A):
 * the table bar's look over a tab, a step, a list item, a column, a question
 * or a card, its actions as the place declares them (core.runtime 1.89.0).
 * Four groups: insert, move, name and kind with a copy, removal. An action
 * that does not stand now stays seen, off, its title saying why.
 */
function itemBar(component, w, {docked = false} = {}) {
    const item = component.itemFocus();
    if (!item) return html`<div class="sf-editor-itembar" hidden></div>`;
    const noun = component.itemNoun(item);
    const keep = (event) => event.preventDefault();
    const axis = item.axis === "inline" ? (component.isRtl ? {back: "arrow_forward", forward: "arrow_back"} : {back: "arrow_back", forward: "arrow_forward"}) : {back: "arrow_upward", forward: "arrow_downward"};
    const icons = {before: item.axis === "inline" ? "add_column_left" : "add_row_above", after: item.axis === "inline" ? "add_column_right" : "add_row_below",
        ...axis, rename: "edit", kind: "label", duplicate: "content_copy", remove: "delete"};
    const word = (op) => component.itemOpWord(op, item);
    const why = (op) => (op === "remove" ? w("item-why-min", {item: noun}) : op === "back" || op === "forward" ? w("item-why-edge") : w("item-why-max", {item: noun}));
    const button = (op) => {
        const off = !item.can[op];
        const label = `${word(op)}${component.itemKeyHint(op, item)}`;
        return html`<sf-button-icon size=${docked ? "1" : "1/3"} appearance="ghost" scheme=${op === "remove" ? "error" : "on-surface-variant"} icon=${icons[op]} ?disabled=${off} focusable-disabled
            data-item-op=${op} aria-label=${off ? `${word(op)}: ${why(op)}` : label} title=${off ? `${word(op)}: ${why(op)}` : label}
            @pointerdown=${keep} @mousedown=${keep} @click=${(event) => (op === "kind" ? component.openKindMenu(item.id, event.currentTarget) : component.onItem(op))}></sf-button-icon>`;
    };
    const has = (op) => item.can[op] !== undefined && (op !== "rename" || item.titleField) && (op !== "kind" || item.kindField);
    const group = (ops) => ops.filter(has).map(button);
    const sep = html`<span class="sf-editor-tablebar-sep" aria-hidden="true"></span>`;
    const name = w("item-bar-label", {item: noun, at: String(item.position + 1), of: String(item.count)});
    return html`
        <div class=${docked ? "sf-editor-itembar sf-editor-itembar--docked" : "sf-editor-itembar"} role="toolbar" aria-label=${name} data-axis=${item.axis} data-for=${item.id}
             @keydown=${(event) => component.onItemBarKey(event)}>
            ${group(["before", "after"])}${sep}
            ${group(["back", "forward"])}${sep}
            ${group(["rename", "kind", "duplicate"])}${sep}
            ${group(["remove"])}
        </div>`;
}

/**
 * The trailing + after a collection's last part (1.13.0, the coordinator's
 * order of 2026-12-14): a new part at the end, as «add after» on the last
 * one; drawn while a part of the collection is chosen or typed in, off at
 * the place's max with its title saying why.
 */
function itemAppend(component, w) {
    const item = component.itemFocus();
    if (!item || item.can.after === undefined) return html`<div class="sf-editor-item-append" hidden></div>`;
    const noun = component.itemNoun(item);
    const last = component.model.itemOf(item.ids.at(-1)) ?? item;
    const off = !last.can.after;
    const label = off ? `${w("item-append", {item: noun})}: ${w("item-why-max", {item: noun})}` : w("item-append", {item: noun});
    return html`
        <div class="sf-editor-item-append" data-for=${item.ids.at(-1)} data-axis=${item.axis}>
            <sf-button-icon size="1/3" appearance="outline" scheme="on-surface-variant" icon="add" ?disabled=${off} focusable-disabled aria-label=${label} title=${label}
                            @pointerdown=${(event) => event.preventDefault()} @mousedown=${(event) => event.preventDefault()}
                            @click=${() => component.onItem("after", undefined, item.ids.at(-1))}></sf-button-icon>
        </div>`;
}

// ------------------------------------------------------------ the path

function pathBar(component, view, w) {
    // Below the wide layout a notice takes the status line while it stands
    // (desk R1, round 2): the path is not drawn then, so the notice is seen.
    // Hidden by the stylesheet it was not: sf-button writes display: contents
    // on its own host.
    const crumbs = !(component.noticeShown && component.layout !== "wide");
    return html`
        <nav class="sf-editor-path" aria-label=${w("path-label")}>
            ${crumbs ? html`<sf-button size="1/3" appearance="ghost" scheme="on-surface-variant" text=${w("path-page")} @click=${() => component.choose(null)}></sf-button>` : nothing}
            ${!crumbs ? nothing : view.path.filter((node) => view.model.choosable(node)).map((node) => html`
                <sf-icon icon="chevron_right" size="1/3" class="sf-editor-path-sep" aria-hidden="true"></sf-icon>
                <sf-button size="1/3" appearance="ghost" scheme="on-surface-variant" class=${node.id === view.model.selected ? "sf-editor-path-here" : ""}
                           text=${component.typeLabel(node.type)} aria-current=${node.id === view.model.selected ? "true" : "false"}
                           @click=${() => component.choose(node.id)}></sf-button>`)}
            <span class="sf-editor-spacer"></span>
            ${view.invalid ? html`<span class="sf-editor-save" data-state="invalid">${view.invalid}</span>` : nothing}
            ${view.save ? html`<span class="sf-editor-save" data-state=${view.save.state}>${view.save.text}</span>
                ${view.save.retry ? html`<sf-button size="1/3" appearance="ghost" scheme="primary" text=${w("save-retry")} @click=${() => component.retrySave()}></sf-button>` : nothing}` : nothing}
            ${component.noticeShown
                ? html`<span class="sf-editor-notice" data-tone=${component.noticeShown.tone || nothing} aria-hidden="true">${component.noticeShown.text}</span>`
                : html`<span class="sf-editor-keys" data-tip=${component.gutterTip ? "gutter" : nothing}>${component.gutterTip ? w("gutter-hint") : w(view.model.typing ? "keys-typing" : view.selected ? "keys-chosen" : "keys-page", keyWords())}</span>`}
        </nav>
    `;
}

/**
 * The page was changed elsewhere since it was loaded: the person's version is
 * kept unsaved, and they choose to write it over the stored one or take the
 * stored one (simai.document-port conflict stale-revision).
 */
function conflictBar(component, view, w) {
    return html`
        <div class="sf-editor-conflict" role="alert">
            <sf-icon icon="sync_problem" size="1/2" aria-hidden="true"></sf-icon>
            <p class="sf-editor-conflict-text">${w(view.save.reason === "idempotency-conflict" ? "conflict-repeat" : "conflict-text")}</p>
            <sf-button size="1/3" appearance="tonal" scheme="primary" text=${w("conflict-keep")} @click=${() => component.keepMine()}></sf-button>
            <sf-button size="1/3" appearance="ghost" scheme="on-surface-variant" text=${w("conflict-take")} @click=${() => component.takeTheirs()}></sf-button>
        </div>
    `;
}

/**
 * The bar over a page the Framework's render refused: it drew nothing, so the
 * editor says why (the first diagnostic, its code and where) and the page is
 * open read-only until a valid Document comes.
 */
function refusedBar(view, w) {
    const {code = "", path = ""} = view.refused;
    return html`
        <div class="sf-editor-conflict sf-editor-refused" role="alert">
            <sf-icon icon="error" size="1/2" aria-hidden="true"></sf-icon>
            <p class="sf-editor-conflict-text">${w("render-refused", {code, path})}</p>
        </div>
    `;
}

// ------------------------------------------------------------ the right panel

/** The panel's head: the block's (or the page's) icon, its name and the section it belongs to. */
/**
 * The part switch (owner decision 2026-12-15): the page is edited one part
 * (Composition Region) at a time. The bar names the part being edited; its
 * menu lists the parts in reading order, those that cannot be edited here
 * off with the reason. Only a page with two parts or more has it; a phone
 * shows it while a part other than the page's content is edited.
 */
function partSwitch(component, view, w) {
    const main = component.main;
    if (component.builder || view.readOnly || component.model !== main) return nothing;
    const parts = main.parts();
    if (parts.length < 2) return nothing;
    const current = main.currentPart();
    const away = current && current.kind !== "page";
    // Nothing to switch to (an author without the template right): no switch.
    // With origin levels (port 1.1.0) the switch stays: its menu says where each part changes and who, and offers «replace for this page».
    if (!away && !parts.some((part) => part.id !== current?.id && (!main.partRefusal(part) || component.partLevel(part) || component.canReplacePart(part)))) return nothing;
    if (view.layout === "phone" && !away) return nothing;
    const name = component.partName(current);
    // A part edited at its level says how many pages the change reaches (port 1.1.0 reach).
    const pages = away && component.levelPart?.id === current.id ? component.levelPart.pages : null;
    const badge = away ? (pages > 1 ? w("part-reach-badge", {count: pages}) : component.partOrigin(current) || (current.kind === "template" ? w("part-badge-template") : "")) : "";
    return html`<sf-button class="sf-editor-part-switch" size="1/3" appearance=${away ? "tonal" : "ghost"} scheme=${away ? "primary" : "on-surface-variant"}
                    icon-end="expand_more" text=${w("part-switch", {part: name})} aria-haspopup="menu" title=${w("part-switch-help")}
                    @click=${(event) => component.openPartsMenu(event.currentTarget)}></sf-button>
        ${badge ? html`<span class="sf-editor-badge">${badge}</span>` : nothing}`;
}

function panelHead(icon, title, sub) {
    return html`
        <div class="sf-editor-panel-head">
            <span class="sf-editor-panel-icon" aria-hidden="true"><sf-icon icon=${icon} size="1/2"></sf-icon></span>
            <div class="sf-editor-panel-names">
                <h2 class="sf-editor-panel-title">${title}</h2>
                ${sub ? html`<p class="sf-editor-panel-sub">${sub}</p>` : nothing}
            </div>
        </div>
    `;
}

function right(component, view, w) {
    if (!view.selected && !component.builder && (view.page || view.port?.publish || view.port?.history || component.hasSlotContent?.("page"))) return pagePanel(component, view, w);
    if (!view.selected) {
        const theme = component.main.theme;
        return html`
            <aside class="sf-editor-right" aria-label=${w("right-label")}>
                ${panelHead(component.builder ? "dashboard_customize" : "article", w(component.builder ? "builder-label" : "page-title"), "")}
                <p class="sf-editor-empty-state"><sf-icon icon="arrow_selector_tool" size="1/3" aria-hidden="true"></sf-icon><span>${w("nothing-chosen")}</span></p>
                <dl class="sf-editor-facts">
                    ${theme ? html`
                        <div><dt>${w("theme-title")}</dt><dd><span>${theme.label ?? theme.name ?? ""}</span><span class="sf-editor-hint">${w("theme-read-only")}</span>
                            ${theme.settings_url ? html`<a class="sf-editor-link" href=${theme.settings_url} target="_top">${w("theme-settings")}</a>` : nothing}</dd></div>` : nothing}
                    ${view.hasTemplate && !component.builder ? html`
                        <div><dt>${w("template-title")}</dt><dd class="sf-editor-hint">${w(component.main.rights.template ? "template-help" : "template-no-rights")}</dd></div>` : nothing}
                </dl>
            </aside>`;
    }
    // A foreign or unknown block has no fields here: nothing may write into it.
    if (component.model.isForeign(view.selected.id)) {
        return html`
            <aside class="sf-editor-right" aria-label=${w("right-label")}>
                ${panelHead("lock", w("lock-mark-foreign"), view.selected.type)}
                <p class="sf-editor-note">${w("foreign-note")}</p>
            </aside>`;
    }
    const tabs = [
        {id: "parameters", label: w("tab-parameters")},
        ...(view.hasData ? [{id: "data", label: w("tab-data")}] : []),
        ...(component.developerMode ? [{id: "json", label: w("tab-json")}, {id: "html", label: w("tab-html")}] : []),
    ];
    const tab = tabs.some((entry) => entry.id === component.rightTab) ? component.rightTab : "parameters";
    // A block the site does not print: said above its fields (printedTypes).
    const unprinted = component.model.unprinted(view.selected.id) ? html`<p class="sf-editor-note">${w("unprinted-note")}</p>` : nothing;
    // Every block is just «Блок» (owner decision 2026-12-15: no kinds named here);
    // a block from the section or the site still says so until the part switch.
    const kind = w("kind-block");
    const lockedPart = ["part", "section", "site", "locked"].includes(view.lock) ? component.model.partAt(view.selected.id) : null;
    const locked = lockedPart ? [component.partName(lockedPart), component.partOrigin(lockedPart)].filter(Boolean).join(" · ") : view.lock ? w("locked") : "";
    const sub = [kind, view.sectionLabel, locked].filter(Boolean).join(" · ");
    return html`
        <aside class="sf-editor-right" aria-label=${w("right-label")}>
            ${component.model.conversions(view.selected.id).length ? panelHead(view.typeIcon, html`<sf-button class="sf-editor-convert" size="1/2" appearance="ghost" scheme="on-surface" icon-end="expand_more"
                    text=${component.typeLabel(view.selected.type)} aria-haspopup="menu" title=${w("menu-convert")}
                    @click=${(event) => component.openConvertMenu(view.selected.id, event.currentTarget)}></sf-button>`, sub)
                : panelHead(view.typeIcon, component.typeLabel(view.selected.type), sub)}
            ${unprinted}
            <sf-tabs class="sf-editor-right-tabs" type="underline" size="1/2" .items=${tabs} active-index=${Math.max(0, tabs.findIndex((entry) => entry.id === tab))}
                     @sf-tabs-change=${(event) => {
                         event.stopPropagation();
                         component.setRightTab(String(event.detail?.selected ?? "parameters"));
                     }}></sf-tabs>
            ${tab === "json" ? codeView(component, view, "json", w) : tab === "html" ? codeView(component, view, "html", w) : view.lock ? html`
                <p class="sf-editor-locked-note" role="note"><sf-icon icon="lock" size="1/3"></sf-icon>${lockedPart ? component.partLockText(lockedPart, view.lock) : component.lockText(view.lock)}</p>
                ${view.lock === "template" && component.main.rights.template ? html`<sf-button size="1/2" appearance="outline" scheme="on-surface" text=${w("template-edit")}
                        @click=${() => component.toggleTemplate(true)}></sf-button>` : nothing}
                ${view.lock === "part" && lockedPart && !component.main.partRefusal(lockedPart) ? html`<sf-button size="1/2" appearance="outline" scheme="on-surface" text=${component.partEditText(lockedPart)}
                        @click=${() => component.switchPart(lockedPart.id)}></sf-button>` : nothing}
                ${lockedPart && component.canReplacePart(lockedPart) ? html`<sf-button size="1/2" appearance="ghost" scheme="on-surface" text=${w("part-replace")}
                        title=${w("part-replace-help")} @click=${() => component.replacePart(lockedPart.id)}></sf-button>` : nothing}
                ${lockedPart && component.partLevelHref(lockedPart) ? html`<a class="sf-editor-link" href=${component.partLevelHref(lockedPart)} target="_top">${w("part-level-link")}</a>` : nothing}` : tab === "data" ? dataPanel(component, view, w) : parameters(component, view, w)}
        </aside>
    `;
}

/**
 * Nothing chosen, and the host gave the page's settings (page-settings) or
 * markup in the slot page (1.2.0, the prototype's page panel): name and
 * address, the site template, the theme with the way to its settings,
 * publishing and history. The editor keeps none of it; every change and press
 * goes out as page-change or page-action and the host sets page-settings again.
 */
function pagePanel(component, view, w) {
    const page = view.page ?? {};
    const theme = page.theme ?? component.main.theme;
    const template = page.template;
    const options = Array.isArray(template?.options) ? template.options.map((option) => ({value: String(option.value), text: String(option.text ?? option.label ?? option.value)})) : [];
    const change = (key) => (event) => {
        event.stopPropagation();
        const value = event.detail?.value ?? event.currentTarget.value ?? "";
        component.sfEmit("page-change", {key, value: String(Array.isArray(value) ? value[0] ?? "" : value)});
    };
    // Publish and History go to the storage when it answers them (owner
    // 2026-12-10); otherwise the host hears page-action as before.
    const action = (name) => () => component.pageAction(name);
    const port = view.port ?? {};
    const history = page.history ?? (port.history ? {} : null);
    const publish = page.publish ?? (port.publish ? {} : null);
    return html`
        <aside class="sf-editor-right" aria-label=${w("right-label")}>
            ${panelHead("article", page.name || w("page-title"), page.status ?? "")}
            <div class="sf-editor-page">
                ${"name" in page ? html`<sf-input class="sf-editor-page-field" data-key="name" label=${w("page-name")} .value=${String(page.name ?? "")}
                        @change=${change("name")}></sf-input>` : nothing}
                ${"address" in page ? html`<sf-input class="sf-editor-page-field" data-key="address" label=${w("page-address")} .value=${String(page.address ?? "")}
                        @change=${change("address")}></sf-input>` : nothing}
                ${template ? html`
                    <div class="sf-editor-page-field" data-key="template">
                        ${options.length ? html`<sf-dropdown data-sf-role="sf-editor-page-template" label=${w("template-title")} .options=${options} .value=${String(template.value ?? "")}
                                @change=${change("template")}></sf-dropdown>` : html`
                            <span class="sf-editor-page-label">${w("template-title")}</span><span class="sf-editor-page-value">${template.label ?? template.value ?? ""}</span>`}
                        <span class="sf-editor-hint">${template.note ?? w(component.main.rights.template ? "template-help" : "template-no-rights")}</span>
                    </div>` : nothing}
                ${theme ? html`
                    <div class="sf-editor-page-field" data-key="theme">
                        <span class="sf-editor-page-label">${w("page-theme")}</span>
                        <div class="sf-editor-page-row">
                            <span class="sf-editor-page-value">${theme.label ?? theme.name ?? ""}</span>
                            ${theme.settings_url ? html`<a class="sf-editor-page-link" href=${theme.settings_url} target="_top">${w("theme-settings")}<sf-icon icon="open_in_new" size="1/2" aria-hidden="true"></sf-icon></a>` : nothing}
                        </div>
                        <span class="sf-editor-hint">${w("theme-read-only")}</span>
                    </div>` : nothing}
                ${publish || history ? html`
                    <div class="sf-editor-page-field" data-key="publish">
                        <span class="sf-editor-page-label">${w("page-publishing")}</span>
                        <div class="sf-editor-page-row">
                            ${publish ? html`<sf-button scheme="primary" text=${publish.label ?? w("page-publish")}
                                    ?disabled=${Boolean(publish.disabled) || port.busy === "publish"} @click=${action("publish")}></sf-button>` : nothing}
                            ${history ? html`<sf-button appearance="outline" scheme="on-surface" icon-start="history"
                                    text=${history.label ?? (Number.isFinite(history.count) ? w("page-history", {count: String(history.count)}) : w("page-history-plain"))}
                                    ?disabled=${port.busy === "history"} @click=${action("history")}></sf-button>` : nothing}
                        </div>
                        ${port.publish ? html`<span class="sf-editor-hint" data-role="published">${port.published
                            ? w("port-live", {at: component.portTime(port.published.at)})
                            : w("port-not-published")}</span>` : nothing}
                        ${port.note ? html`<span class="sf-editor-hint" data-role="port-note" data-tone=${port.tone || nothing} role="status">${port.note}</span>` : nothing}
                        ${publish?.note ? html`<span class="sf-editor-hint">${publish.note}</span>` : nothing}
                    </div>` : nothing}
                ${port.list ? portHistory(component, port, w) : nothing}
                ${slotted(component, "page")}
                <p class="sf-editor-card"><sf-icon icon="arrow_selector_tool" size="1/2" aria-hidden="true"></sf-icon><span>${w("page-hint")}</span></p>
            </div>
        </aside>`;
}

/**
 * The storage's history in the page panel (owner 2026-12-10): drafts, newest
 * first, each but the current one taken back with Restore; publications, the
 * live one marked, an earlier one published again. Nothing is kept here: the
 * list is the port's last answer.
 */
function portHistory(component, port, w) {
    const list = port.list;
    const current = component.documentSession?.revision;
    const live = port.published?.id;
    const who = (entry) => entry.author ? ` · ${entry.author}` : "";
    return html`
        <section class="sf-editor-page-field sf-editor-port-history" data-key="history" aria-labelledby="sf-editor-h-port-history">
            <div class="sf-editor-page-row">
                <span class="sf-editor-page-label" id="sf-editor-h-port-history">${w("port-history-title")}</span>
                <sf-button-icon icon="close" size="1/2" appearance="ghost" label=${w("port-history-close")}
                    @click=${() => component.closePortHistory()}></sf-button-icon>
            </div>
            <span class="sf-editor-hint">${w("port-history-drafts")}</span>
            ${list.drafts.length ? html`<ul class="sf-editor-port-list">${list.drafts.map((entry) => html`
                <li>
                    <span>${component.portTime(entry.at)}${who(entry)}${entry.revision === current ? html` · <strong>${w("port-current")}</strong>` : nothing}</span>
                    ${entry.revision !== current && port.settled !== false ? html`<sf-button size="1/2" appearance="outline" scheme="on-surface" text=${w("port-restore")}
                        ?disabled=${Boolean(port.busy)} @click=${() => component.restoreThroughPort(entry.revision)}></sf-button>` : nothing}
                </li>`)}</ul>` : html`<span class="sf-editor-hint">${w("port-history-empty")}</span>`}
            ${list.more.drafts ? html`<sf-button size="1/2" appearance="ghost" text=${w("port-history-more")} @click=${() => component.openPortHistory({more: true})}></sf-button>` : nothing}
            ${port.publish || list.publications.length ? html`
                <span class="sf-editor-hint">${w("port-history-publications")}</span>
                ${list.publications.length ? html`<ul class="sf-editor-port-list">${list.publications.map((entry) => html`
                    <li>
                        <span>${component.portTime(entry.at)}${who(entry)}${entry.id === live ? html` · <strong>${w("port-on-site")}</strong>` : entry.state === "scheduled" ? ` · ${w("port-scheduled")}` : nothing}</span>
                        ${entry.id !== live && entry.state !== "scheduled" && port.publish ? html`<sf-button size="1/2" appearance="outline" scheme="on-surface" text=${w("port-republish")}
                            ?disabled=${Boolean(port.busy)} @click=${() => component.rollbackThroughPort(entry.id)}></sf-button>` : nothing}
                    </li>`)}</ul>` : html`<span class="sf-editor-hint">${w("port-not-published")}</span>`}` : nothing}
        </section>`;
}

/** The chosen block as the Document holds it (JSON) or as the site prints it (HTML). */
function codeView(component, view, format, w) {
    const text = component.codeOf(view.selected.id, format);
    return html`
        <pre class="sf-editor-code" tabindex="0" aria-label=${w(`tab-${format}`)}>${text ?? "…"}</pre>
        <p class="sf-editor-hint">${w(`${format}-note`)}</p>
    `;
}

const SECTIONS = ["content", "layout", "extra"];

function parameters(component, view, w) {
    const bySection = Object.fromEntries(SECTIONS.map((id) => [id, view.form.filter((field) => field.section === id)]));
    // A site block's instance shows its author the exposed parameters only
    // (1.2.0, the ui-editor host's G-42): no own classes, nothing else.
    const instance = Boolean(view.typeManifest?.composed);
    const modifiers = component.main.rights.layout && !instance && component.developerMode;
    const variants = component.model.variants(view.selected.id);
    // The catalogue's second step (S3): the variant, chosen after the insert.
    const variantRow = variants.list.length ? html`
        <section class="sf-editor-group sf-editor-fields sf-editor-variant-pick" data-sf-density="compact" aria-labelledby="sf-editor-h-variant">
            <h3 class="sf-editor-heading" id="sf-editor-h-variant">${w("variant-title")}</h3>
            ${variants.open ? html`
                <div class="sf-editor-variant-list" role="radiogroup" aria-labelledby="sf-editor-h-variant">
                    ${variants.list.map((variant) => html`
                        <sf-button size="1/2" appearance=${variants.current?.id === variant.id ? "tonal" : "ghost"} scheme=${variants.current?.id === variant.id ? "primary" : "on-surface"}
                                   text-position="start" role="radio" aria-checked=${variants.current?.id === variant.id ? "true" : "false"} data-variant=${variant.id}
                                   text=${component.word(variant.label_key)} @click=${() => component.chooseVariant(view.selected.id, variant.id)}></sf-button>`)}
                </div>` : html`
                <p class="sf-editor-hint">${variants.current ? w("variant-fixed", {name: component.word(variants.current.label_key)}) : w("variant-none")}</p>`}
        </section>` : nothing;
    // A table's weight per column is set here; its alignment in the table bar (core.runtime 1.88.0).
    const weights = (view.columns ?? []).filter((entry) => !entry.choice);
    if (!view.form.length && !weights.length && !modifiers) return html`${variantRow}<p class="sf-editor-hint">${w("no-parameters")}</p>`;
    const sets = [...new Set(view.form.map((field) => /^sf\.composition\.set_([a-z_]+)\./u.exec(String(field.label_key ?? ""))?.[1]).filter(Boolean))];
    return html`
        ${component.developerMode ? html`<p class="sf-editor-card sf-editor-sets"><sf-icon icon="link" size="1/2" aria-hidden="true"></sf-icon><span>${sets.length
            ? w("sets-note", {sets: sets.map((set) => w(`set-${set.replace(/_/gu, "-")}`)).join(" · ")})
            : w("sets-none")}</span></p>` : nothing}
        ${variantRow}
        ${SECTIONS.map((id) => (bySection[id].length || (id === "content" && weights.length) || (id === "extra" && modifiers)) ? html`
            <section class="sf-editor-group sf-editor-fields" data-sf-density="compact" aria-labelledby=${`sf-editor-h-${id}`}>
                <h3 class="sf-editor-heading" id=${`sf-editor-h-${id}`}>${w(`section-${id}`)}</h3>
                ${bySection[id].map((field) => fieldRow(component, field, w))}
                ${id === "content" ? weights.map((entry) => columnsRow(component, entry, w)) : nothing}
                ${id === "extra" && modifiers ? modifiersRow(component, view, w) : nothing}
            </section>` : nothing)}
        ${view.form.some((field) => field.responsive) ? html`<p class="sf-editor-card"><sf-icon icon="devices" size="1/2" aria-hidden="true"></sf-icon><span>${w("screens-note", {screen: w(`screen-${component.screenName}`)})}</span></p>` : nothing}
        <p class="sf-editor-card sf-editor-origins" aria-label=${w("origins-label")}>${w("origins-note")}</p>
    `;
}

/**
 * A table's weight per column (its widths): one number per column, in the
 * order the columns stand. Empty while nothing is set, each showing the
 * equal share it stands for; a number set fills the others with what they
 * stood for, so there is one per column. Reset takes them all out.
 */
function columnsRow(component, entry, w) {
    const set = entry.set;
    return html`
        <div class="sf-editor-field sf-editor-columns-field" id=${`sf-editor-field-${entry.key}`} data-key=${entry.key} data-origin=${set ? "block" : "type"} role="group" aria-label=${entry.label}>
            <div class="sf-editor-field-head">
                <span class="sf-editor-field-label">${entry.label}</span>
                <span class="sf-editor-origin" data-origin=${set ? "block" : "type"} data-own=${set ? "true" : "false"} title=${w(`origin-${set ? "block" : "type"}-help`)}><span class="sf-editor-origin-dot" aria-hidden="true"></span>${w(`origin-${set ? "block" : "type"}`)}</span>
                ${set ? html`<sf-button class="sf-editor-reset" size="1/2" appearance="ghost" scheme="on-surface-variant" text=${w("reset")}
                        aria-label=${w("reset-field", {name: entry.label})} @click=${() => component.onColumnReset(entry.blockId, entry.key)}></sf-button>` : nothing}
            </div>
            <div class="sf-editor-columns-values">
                ${entry.values.map((value, column) => html`
                    <span class="sf-editor-columns-name" aria-hidden="true">${w("column-number", {column: String(column + 1)})}</span>
                    <sf-input class="sf-editor-control" size="1/2" inputmode="numeric"
                              aria-label=${w("column-value", {name: entry.label, column: String(column + 1)})}
                              placeholder=${String(entry.shown[column])} .value=${value === null ? "" : String(value)}
                              @change=${(event) => {
                                  event.stopPropagation();
                                  const element = event.currentTarget;
                                  const typed = String(event.detail?.value ?? element.value ?? "").trim();
                                  if (typed && component.isDrawnFor(entry)) component.onColumnValue(entry.blockId, entry.key, column, typed, element);
                              }}></sf-input>`)}
            </div>
            ${entry.help ? html`<span class="sf-editor-hint">${entry.help}</span>`
                : entry.min !== undefined || entry.max !== undefined ? html`<span class="sf-editor-hint">${w("range-hint", {min: String(entry.min ?? ""), max: String(entry.max ?? "")})}</span>` : nothing}
        </div>
    `;
}

function modifiersRow(component, view, w) {
    return html`
        <div class="sf-editor-modifiers-row">
            <div class="sf-editor-field-head"><span class="sf-editor-field-label">${w("modifiers-label")}</span></div>
            <sf-input class="sf-editor-modifiers" aria-label=${w("modifiers-label")} placeholder=${w("modifiers-placeholder")} .value=${view.modifiers}
                      @change=${(event) => component.onModifiers(event)}></sf-input>
            <span class="sf-editor-hint">${w("modifiers-hint")}</span>
            ${component.dropped?.id === view.selected.id ? component.dropped.groups.map((group) => html`<p class="sf-editor-error" role="alert">${w(REFUSED[group.reason] ?? "modifiers-dropped", {classes: group.classes.join(" ")})}</p>`) : nothing}
        </div>
    `;
}

/** A short choice draws as a segmented switch, as the prototype does; a long one as a list. */
const segmented = (field) => field.choiceLabels.length >= 2 && field.choiceLabels.length <= 3 && field.choiceLabels.every((choice) => String(choice.text).length <= 12);

/** A whole number of at most six steps (a heading's level) draws as a segmented switch too. */
const steps = (field) => (field.kind === "integer" && Number.isInteger(field.min) && Number.isInteger(field.max) && field.max > field.min && field.max - field.min <= 5
    ? Array.from({length: field.max - field.min + 1}, (_, index) => ({value: String(field.min + index), label: field.target === "level" ? `H${field.min + index}` : String(field.min + index)}))
    : null);

const ALIGN_ICONS = {start: "format_align_left", center: "format_align_center", end: "format_align_right"};

/** The light segmented look of the prototype: a quiet track, the chosen segment a raised surface, not a primary fill. */
const segmentedSwitch = (field, items, value, component, extra = nothing) => html`
    <div class="sf-editor-control sf-editor-switch-row">
        <sf-segmented class="sf-editor-segmented" appearance="track" plate="raised" full-width aria-label=${field.label}
                         .items=${items} .value=${String(value)}
                         @change=${(event) => component.onField(event, field)}></sf-segmented>
        ${extra}
    </div>`;

function fieldRow(component, field, w, {compact = false} = {}) {
    const id = `sf-editor-field-${field.key}`;
    const builder = component.builder;
    const exposed = builder?.exposed?.some((entry) => entry.path === component.model.selected && entry.target === `${field.plane}.${field.target}`);
    const value = field.value === undefined || field.value === null ? "" : field.value;
    let control;
    if (field.kind === "toggle") {
        control = segmentedSwitch(field, [{value: "false", label: w("no")}, {value: "true", label: w("yes")}], (field.shown ? !field.value : field.value) ? "true" : "false", component);
    } else if (steps(field) && compact) {
        // The gear's narrow sheet: every step in one list, H1-H6 (a switch of
        // three folded into a list of three and hid the rest, 1.12.x remark 6).
        control = html`<sf-dropdown class="sf-editor-control" data-sf-role=${`sf-editor-field-${field.key}`} aria-label=${field.label} .options=${steps(field).map((item) => ({value: item.value, text: item.label}))} .value=${String(value)}
                                    @change=${(event) => component.onField(event, field)}></sf-dropdown>`;
    } else if (steps(field)) {
        // The first three steps as a switch, the rest behind «More» (a heading: H1–H3, then H4–H6).
        const all = steps(field);
        const shown = all.slice(0, 3);
        const rest = all.slice(3);
        const inRest = rest.some((item) => item.value === String(value));
        // «More» is a compact button with the editor's menu, not a field: a field's
        // label and chevron took the room the track needs to stay a track (it folds
        // into a dropdown when its labels do not fit, sf-segmented 1.6.0). The chosen
        // deeper step is the button's text, so the level stays in sight.
        const chosen = rest.find((item) => item.value === String(value));
        const label = w("more-steps", {name: field.label});
        const open = (event) => component.openStepsMenu(field, rest, event.currentTarget);
        control = segmentedSwitch(field, shown, inRest ? "" : value, component, !rest.length ? nothing : chosen
            ? html`<sf-button class="sf-editor-more-steps" appearance="tonal" text=${chosen.label} aria-label=${`${label}: ${chosen.label}`} title=${label} aria-haspopup="menu" @click=${open}></sf-button>`
            : html`<sf-button-icon class="sf-editor-more-steps" appearance="ghost" scheme="on-surface-variant" icon="more_horiz" aria-label=${label} title=${w("more")} aria-haspopup="menu" @click=${open}></sf-button-icon>`);
    } else if (field.choiceLabels.length && segmented(field)) {
        // Alignment draws as the prototype's three icons; the words stay their names.
        const icon = field.target === "align" ? ALIGN_ICONS : null;
        control = segmentedSwitch(field, field.choiceLabels.map((choice) => (icon?.[choice.value]
            ? {value: choice.value, label: choice.text, icon: icon[choice.value], "icon-only": true}
            : {value: choice.value, label: choice.text})), value, component);
    } else if (field.choiceLabels.length) {
        control = html`<sf-dropdown class="sf-editor-control" data-sf-role=${`sf-editor-field-${field.key}`} aria-label=${field.label} .options=${field.choiceLabels} .value=${String(value)}
                                    @change=${(event) => component.onField(event, field)}></sf-dropdown>`;
    } else {
        const numeric = field.kind === "number" || field.kind === "integer";
        control = html`<sf-input class="sf-editor-control" aria-label=${field.label} inputmode=${numeric ? "numeric" : ""} .value=${String(value)}
                                 @change=${(event) => component.onField(event, field)}></sf-input>`;
        if (field.media && component.mediaHost && !component.isReadOnly) control = uploadRow(component, field, control, w);
    }
    const own = field.origin === "block" || field.origin === "screen";
    return html`
        <div class="sf-editor-field" id=${id} data-key=${field.key} data-origin=${field.origin}>
            <div class="sf-editor-field-head">
                <span class="sf-editor-field-label">${field.label}</span>
                ${field.responsive ? html`<sf-icon class="sf-editor-field-screen" icon=${SCREEN_ICON[component.screenName]} size="1/2" title=${w("per-screen")} aria-label=${w("per-screen")}></sf-icon>` : nothing}
                <span class="sf-editor-origin" data-origin=${field.origin} data-own=${own ? "true" : "false"} title=${w(`origin-${field.origin}-help`)}><span class="sf-editor-origin-dot" aria-hidden="true"></span>${field.originLabel}</span>
                ${field.set ? html`<sf-button class="sf-editor-reset" size="1/2" appearance="ghost" scheme="on-surface-variant" text=${w("reset")}
                        aria-label=${w("reset-field", {name: field.label})} @click=${() => component.onReset(field)}></sf-button>` : nothing}
            </div>
            ${control}
            ${(field.min !== undefined || field.max !== undefined) && !steps(field) ? html`<span class="sf-editor-hint">${w("range-hint", {min: String(field.min ?? ""), max: String(field.max ?? "")})}</span>` : nothing}
            ${field.responsive && field.screens.length ? html`<span class="sf-editor-hint">${w("set-for", {screens: field.screensLabel})}</span>` : nothing}
            ${field.utility && component.developerMode ? html`<code class="sf-editor-utility" title=${w("utility-help")}>${w("binding", {classes: field.utility})}</code>` : nothing}
            ${builder ? html`<sf-switch class="sf-editor-expose" label=${w("expose")} .checked=${Boolean(exposed)}
                    @change=${(event) => {
                        event.stopPropagation();
                        component.toggleExposed(component.model.selected, field, Boolean(event.currentTarget.checked));
                    }}></sf-switch>` : nothing}
        </div>
    `;
}

/** A media field with the host's upload: the reference's field and a button that picks a file for it. */
function uploadRow(component, field, control, w) {
    const pick = (event) => event.currentTarget.parentElement.querySelector("input[type=file]")?.click();
    const chosen = (event) => {
        // The file field's own change never reaches the host as the editor's.
        event.stopPropagation();
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (file) component.uploadInto(field, file);
    };
    const busy = component.isUploading(field);
    return html`
        <div class="sf-editor-upload">
            ${control}
            <sf-button-icon size="1/2" appearance="ghost" scheme="on-surface-variant" icon="upload" aria-label=${w("upload-label", {name: field.label})} title=${w("upload")}
                            ?disabled=${busy} @click=${pick}></sf-button-icon>
            ${field.value && field.value !== "media:unfilled" ? html`<sf-button-icon class="sf-editor-media-clear" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="close"
                            aria-label=${w("media-clear-label", {name: field.label})} title=${w("media-clear")}
                            ?disabled=${busy} @click=${() => component.clearMedia(field)}></sf-button-icon>` : nothing}
            <input type="file" accept=${field.key === "src" ? "image/*" : nothing} hidden @change=${chosen}>
        </div>
    `;
}

const SCREEN_ICON = {desktop: "desktop_windows", tablet: "tablet_mac", phone: "smartphone"};

function dataPanel(component, view, w) {
    const id = view.selected.id;
    const state = component.dataState.get(id) ?? "auto";
    const port = component.sourcePort();
    return html`
        ${!port ? html`<p class="sf-editor-quiet">${w("data-no-port")}</p>` : nothing}
        ${view.data.bindings.map((entry) => {
            const sources = component.answer(`sources:${entry.shape}`, (p) => p.sources(entry.shape)) ?? [];
            const ref = entry.binding?.ref ?? "";
            const source = sources.find((item) => item.id === ref);
            const fields = ref ? component.answer(`fields:${ref}`, (p) => p.fields(ref)) ?? [] : [];
            const shapeFields = component.shapeFields(entry.shape);
            return html`
                <section class="sf-editor-group sf-editor-data-group" data-sf-density="compact" aria-label=${entry.target}>
                    <h3>${w("data-binding", {target: component.word(entry.target)})}</h3>
                    <sf-dropdown data-sf-role=${`sf-editor-source-${entry.target}`} label=${w("data-source")} placeholder=${w("data-none")} ?disabled=${!port}
                                 .options=${[{value: "", text: w("data-none")}, ...sources.map((item) => ({value: item.id, text: item.label}))]} .value=${ref}
                                 @change=${(event) => component.onSource(event, entry)}></sf-dropdown>
                    ${source?.presets?.length ? html`<sf-dropdown data-sf-role=${`sf-editor-preset-${entry.target}`} label=${w("data-preset")}
                                 .options=${[{value: "", text: w("data-own-mapping")}, ...source.presets.map((preset) => ({value: preset.id, text: preset.label ?? preset.id}))]}
                                 .value=${entry.settings.preset ?? ""}
                                 @change=${(event) => component.onSetting(event, entry, "preset")}></sf-dropdown>` : nothing}
                    ${ref && !entry.settings.preset ? html`<div class="sf-editor-mapping">
                        <h4>${w("data-mapping")}</h4>
                        ${shapeFields.map((field) => html`<sf-dropdown data-sf-role=${`sf-editor-map-${entry.target}-${field}`} label=${field}
                                 .options=${[{value: "", text: w("data-none")}, ...fields.map((item) => ({value: item.key, text: item.label}))]}
                                 .value=${entry.settings.mapping?.[field] ?? ""}
                                 @change=${(event) => component.onMapping(event, entry, field)}></sf-dropdown>`)}
                    </div>` : nothing}
                    ${ref && component.listShape(entry.shape) ? html`<sf-input label=${w("data-limit")} inputmode="numeric" .value=${String(entry.settings.limit ?? "")}
                            @change=${(event) => component.onSetting(event, entry, "limit", (value) => (value === "" ? undefined : Math.max(1, Math.min(500, Number.parseInt(value, 10) || 1))))}></sf-input>` : nothing}
                    <sf-input label=${w("data-empty-text")} placeholder=${entry.empty_key ? component.word(entry.empty_key) : ""} .value=${entry.settings.empty_text ?? ""}
                              @change=${(event) => component.onSetting(event, entry, "empty_text", (value) => String(value ?? "").slice(0, 500))}></sf-input>
                </section>`;
        })}
        ${view.data.runtime.map((entry) => html`
            <section class="sf-editor-group sf-editor-data-group" data-sf-density="compact">
                <h3>${w("data-runtime", {target: component.word(entry.target)})}</h3>
                <sf-dropdown data-sf-role=${`sf-editor-follows-${entry.target}`} label=${w("data-follows")}
                             .options=${[{value: "", text: w("data-none")}, ...entry.publishers.map((item) => ({value: `${item.id}#${item.state}`, text: `${component.typeLabel(item.type)} · ${item.state}`}))]}
                             .value=${entry.binding?.ref ?? ""}
                             @change=${(event) => component.onRuntime(event, entry)}></sf-dropdown>
                ${entry.publishers.length ? nothing : html`<p class="sf-editor-quiet">${w("data-no-publishers")}</p>`}
            </section>`)}
        ${view.data.bindings.length ? html`
            <section class="sf-editor-group sf-editor-data-group" data-sf-density="compact">
                <h3>${w("data-states")}</h3>
                <sf-segmented size="1/2" appearance="track" plate="raised" .items=${view.states} .value=${state}
                                 aria-label=${w("data-states")} @change=${(event) => component.onState(event)}></sf-segmented>
                <p class="sf-editor-quiet">${w("data-states-help")}</p>
            </section>` : nothing}
    `;
}

// ------------------------------------------------------------ the catalogue popover

function popover(component, view, w) {
    const pop = view.pop;
    const list = pop.items;
    // The one list of sections (1.2.0): the sections with their icons and
    // counts, a section opened in place with «Back», or what a search found,
    // each block naming its section.
    const listing = component.popQuery ? "found" : pop.section ? "section" : "sections";
    const open = listing === "section" ? pop.sections.find((section) => section.id === pop.section) : null;
    const openName = open ? component.word(open.labelKey) : "";
    const option = (index, attributes, content) => html`
        <li role="option" id=${`sf-editor-pop-${index}`} aria-selected=${index === component.popActive ? "true" : "false"}
            class=${index === component.popActive ? "is-active" : ""} data-item=${attributes.item ?? nothing} data-section=${attributes.section ?? nothing}
            @pointerenter=${() => {
                if (component.popActive === index) return;
                component.popActive = index;
                component.refresh();
            }}
            @mousedown=${(event) => event.preventDefault()}
            @click=${attributes.click}>${content}</li>`;
    return html`
        <div class="sf-editor-pop" role="dialog" aria-label=${w(pop.mode === "slash" ? "slash-label" : "catalogue-label")} data-listing=${listing} data-section=${pop.section || ""}
             style=${`inset-block-start:${pop.y}px;inset-inline-start:${pop.x}px${pop.height ? `;max-block-size:${pop.height}px` : ""}`}>
            ${pop.mode === "slash" ? html`<p class="sf-editor-quiet">${component.popQuery ? w("slash-filter", {query: component.popQuery}) : w("slash-hint")}</p>` : html`
                <sf-input size="1/2" appearance="filled" input-type="search" icon-start="search" placeholder=${w("search-placeholder")} aria-label=${w("search-placeholder")}
                          .value=${component.popQuery}
                          @input=${(event) => {
                              event.stopPropagation();
                              component.popQuery = String(event.currentTarget.value ?? "");
                              component.popActive = 0;
                              component.refresh();
                          }}></sf-input>`}
            ${open ? html`
                <div class="sf-editor-back sf-editor-pop-back">
                    <sf-button size="1/2" appearance="ghost" scheme="on-surface" icon-start="arrow_back" text-position="start" text=${openName}
                               aria-label=${`${w("back")}: ${openName}`} @mousedown=${(event) => event.preventDefault()}
                               @click=${() => component.openPopSection("")}></sf-button>
                </div>` : nothing}
            <ul id="sf-editor-pop-list" class="sf-editor-pop-list" role="listbox" tabindex="0" aria-label=${open ? openName : w("catalogue-label")}>
                ${listing === "sections" ? (pop.sections.length ? pop.sections.map((section, index) => option(index, {section: section.id, click: () => component.openPopSection(section.id)}, html`
                    <sf-icon class="sf-editor-option-icon" icon=${section.icon} size="1/2" aria-hidden="true"></sf-icon>
                    <span class="sf-editor-option-name" data-label=${component.word(section.labelKey)}>${component.word(section.labelKey)}</span>
                    <span class="sf-editor-count" aria-label=${w("section-count", {count: String(section.count)})}>${section.count}</span>
                    <sf-icon class="sf-editor-chevron" icon="chevron_right" size="1/2" aria-hidden="true"></sf-icon>`))
                    : html`<li class="sf-editor-quiet" role="presentation">${w("nothing-fits")}</li>`)
                : list.length ? list.map((item, index) => {
                    // In an open section every block names it; one that stands
                    // there from another section says which (also_in).
                    const from = open && item.group !== open.id ? w("from-section", {name: component.word(groupWordKey(item.group))}) : "";
                    return option(index, {item: `${item.type}${item.variant ? `#${item.variant}` : ""}`, click: () => component.chooseItem(item)}, html`
                        <sf-icon class="sf-editor-option-icon" icon=${item.icon} size="1/2" aria-hidden="true"></sf-icon>
                        <span class="sf-editor-option-text">
                            <span class="sf-editor-option-name" data-label=${item.label}>${item.label}</span>
                            ${item.variant || from ? html`<span class="sf-editor-option-sub">${[item.variant ? item.typeLabel : "", from].filter(Boolean).join(" · ")}</span>` : nothing}
                        </span>
                        <span class="sf-editor-quiet sf-editor-option-note">${open ? openName : component.word(groupWordKey(item.group))}</span>`);
                }) : html`<li class="sf-editor-quiet" role="presentation">${w(component.popQuery ? "nothing-found" : "nothing-fits")}</li>`}
            </ul>
        </div>
    `;
}

function outputModal(component, w) {
    const tabs = ["json", "html", "markdown"].map((id) => ({id, label: w(`output-${id}`)}));
    const index = Math.max(0, ["json", "html", "markdown"].indexOf(component.outputView.format));
    return html`
        <sf-modal class="sf-editor-output" heading=${w("output-title")} width="min(960px, 92vw)"
                  @sf-modal-closed=${() => {
                      component.outputView = null;
                      component.refresh();
                  }}>
            <div slot="content" class="sf-editor-output-body">
                <sf-tabs type="underline" size="1/2" .items=${tabs} active-index=${index}
                         @sf-tabs-change=${(event) => {
                             event.stopPropagation();
                             component.openOutput(String(event.detail?.selected ?? "json"));
                         }}></sf-tabs>
                <pre class="sf-editor-output-text" tabindex="0" aria-label=${w(`output-${component.outputView.format}`)}>${component.outputView.text ?? ""}</pre>
            </div>
        </sf-modal>
    `;
}
