/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "151a293c8c90"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ariaKeyShortcuts: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.ariaKeyShortcuts),
/* harmony export */   formatShortcut: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.formatShortcut),
/* harmony export */   isApplePlatform: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.isApplePlatform),
/* harmony export */   isCharacterShortcut: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.isCharacterShortcut),
/* harmony export */   isCommandShortcut: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.isCommandShortcut),
/* harmony export */   isEditableTarget: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.isEditableTarget),
/* harmony export */   isNotation: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.isNotation),
/* harmony export */   matchesShortcut: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.matchesShortcut),
/* harmony export */   parseShortcut: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.parseShortcut),
/* harmony export */   parseShortcuts: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.parseShortcuts),
/* harmony export */   resolveKeys: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.resolveKeys),
/* harmony export */   shortcutCaps: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.shortcutCaps),
/* harmony export */   shortcutId: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.shortcutId),
/* harmony export */   shortcutView: () => (/* reexport safe */ _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.shortcutView)
/* harmony export */ });
/* harmony import */ var _core_js_shortcuts_keys_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("1277f1ac8cba");
// A key combination as a `shortcut` setting writes it: the one notation, its
// parser, its formatter and its matching live in core since core.runtime
// 1.82.0 (core/js/shortcuts/keys.mjs, beside the page's registry
// SF.shortcuts). This module keeps the names every host imports (sf-button,
// sf-input, sf-search, sf-tooltip, sf-menu-context, the tooltip component and
// the kbd route) and gives core's own functions: there is one table of key
// glyphs and one reading of a combination in the Framework.


/***/ },

/***/ "1373e294ec38"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BREAKPOINTS: () => (/* binding */ BREAKPOINTS),
/* harmony export */   breakpointMedia: () => (/* binding */ breakpointMedia),
/* harmony export */   breakpointQuery: () => (/* binding */ breakpointQuery),
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__),
/* harmony export */   matchesBreakpoint: () => (/* binding */ matchesBreakpoint)
/* harmony export */ });
// The Framework's breakpoints for scripts (reuse audit 2026-11-02, finding 6).
// The sheets switch at the steps of core/scss/vars/_sf_var__breakpoint.scss;
// a component that also decides in script (sf-contents, sf-site-header,
// sf-search) had copied the steps by hand, word for word, and nine such
// constants (48rem, 60rem, 1023px, 1024) had drifted apart elsewhere, so one
// admin screen switched at two points. The same values here, and
// tests/breakpoint-ladder.contract.test.mjs holds the two files equal.

/** The ladder: each name is the width it starts at, in rem as the sheets write it. */
const BREAKPOINTS = Object.freeze({
  xs: '0rem',
  sm: '32rem',
  // g6, 512px
  md: '44rem',
  // h1, 704px
  lg: '60rem',
  // h5, 960px
  xl: '72rem',
  // h8, 1152px
  xxl: '80rem' // i0, 1280px

}); // The step under a threshold, as the sheets' media-breakpoint-down writes it:
// one pixel less, in rem (_mix__breakpoint.scss breakpoint-max).

const PIXEL_REM = 1 / 16;
/**
 * The media query of a breakpoint: from its width up, or with `below: true`
 * the widths under it -- the two sides the sheets switch on. An unknown name
 * is null, so a typo is not a query that always matches.
 *
 *   breakpointQuery('md')                  (min-width: 44rem)
 *   breakpointQuery('md', {below: true})   (max-width: 43.9375rem)
 */

function breakpointQuery(name, {
  below = false
} = {}) {
  if (!Object.hasOwn(BREAKPOINTS, name)) return null;
  const rem = Number.parseFloat(BREAKPOINTS[name]);
  if (below) return rem > 0 ? `(max-width: ${rem - PIXEL_REM}rem)` : 'not all';
  return `(min-width: ${rem}rem)`;
}
/** The page's MediaQueryList for a breakpoint, to read and to follow; null without matchMedia or for an unknown name. */

function breakpointMedia(name, {
  below = false,
  view = globalThis
} = {}) {
  const query = breakpointQuery(name, {
    below
  });
  return query && typeof view?.matchMedia === 'function' ? view.matchMedia(query) : null;
}
/** Whether the page is at least as wide as the breakpoint now (or under it, with `below`). */

function matchesBreakpoint(name, options = {}) {
  return breakpointMedia(name, options)?.matches === true;
}
const Breakpoints = Object.freeze({
  ladder: BREAKPOINTS,
  query: breakpointQuery,
  media: breakpointMedia,
  matches: matchesBreakpoint
}); // Core publishes the helper; component bundles that carry their own copy reuse
// an already published one instead of replacing it.

if (typeof globalThis !== 'undefined') {
  globalThis.SF = globalThis.SF || {};
  if (!globalThis.SF.breakpoints) globalThis.SF.breakpoints = Breakpoints;
}

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Breakpoints);

/***/ },

/***/ "557c99eb8f3a"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__),
/* harmony export */   focusTarget: () => (/* binding */ focusTarget),
/* harmony export */   roving: () => (/* binding */ roving)
/* harmony export */ });
// One Tab stop for a row of controls, and the arrows between them (owner
// decision C184 (1)-(3), 2026-11-14; study control/research/2026-11-14-
// toolbar-menu-open.md, K-02). A toolbar is not a component of its own
// (C155 (8): no sf-toolbar): it is ordinary sf-button-icon groups, 4 apart
// inside a group and a separator between groups (C144), and this helper gives
// them the keyboard of the WAI-ARIA toolbar pattern:
//
// - the row is one Tab stop; Tab comes back to the control the person left
//   (memory, C184 (3)), or to the first one (memory: false);
// - the arrows of the row's orientation move between the controls, in the
//   row's direction (right-to-left reverses ← and →), Home and End go to the
//   ends, and the walk wraps;
// - a control that cannot be used now (aria-disabled) stays in the walk,
//   dimmed by its component, with its reason as a tooltip (C184 (2), as
//   C164 (4) does for a menu row); disabled: 'skip' leaves it out. A control
//   with the native disabled attribute cannot take the focus and is skipped;
// - a control inside «Ещё» (the C155 row engine marks the part that left the
//   row with .out or [hidden]) is not in the walk;
// - ↓ (↑) on a menu button of a horizontal row opens its menu, as the
//   pattern's menu button does.
//
// It is also the list's keyboard (C184 (5)): a list is one Tab stop and ↑ ↓
// move between its rows (orientation 'vertical').
//
// roving(container, options) -> {refresh, set, current, items, destroy}.
// The look stays with the components; this module holds no state of its own
// outside the controller it returns, so every bundle may carry its own copy.
const NATIVE_FOCUSABLE = 'button, a[href], input, select, textarea, [tabindex], [contenteditable=""], [contenteditable="true"]';
const OUT = '.out, [hidden], [data-sf-out], [inert]'; // The element that takes the focus for an item: the item itself when it can
// (a <button>, a row with a tabindex), else the control inside it -- an
// sf-button-icon host draws a <button> and is display: contents.

function focusTarget(item) {
  if (!item) return null;
  if (item.matches?.(NATIVE_FOCUSABLE)) return item;
  return item.querySelector?.('button, a[href], [role="button"], [tabindex]') ?? item;
}

const isUnavailable = target => target.getAttribute?.('aria-disabled') === 'true';

const isDisabled = target => Boolean(target.disabled) || target.matches?.(':disabled');

function roving(container, {
  items: itemsOf = 'button',
  orientation = 'horizontal',
  wrap = true,
  disabled = 'focusable',
  memory = true,
  out = OUT,
  onMove = null,
  observe = true
} = {}) {
  let current = null; // Every item of the row, in order, as the targets that take the focus.

  const all = () => {
    const found = typeof itemsOf === 'function' ? itemsOf() : [...container.querySelectorAll(itemsOf)];
    const targets = [];

    for (const item of found) {
      const target = focusTarget(item);
      if (!target || !container.contains(target) || targets.includes(target)) continue; // Out of the row: a part inside it that left (into «Ещё») or is
      // hidden. The row itself being hidden for now does not count.

      const away = target.closest(out);
      if (away && away !== container && container.contains(away)) continue;
      targets.push(target);
    }

    return targets;
  }; // The items the walk stops on.


  const items = () => all().filter(target => !isDisabled(target) && (disabled === 'focusable' || !isUnavailable(target)));

  function set(element) {
    const target = focusTarget(element);
    const every = all();
    if (!target || !every.includes(target)) return;
    current = target;

    for (const other of every) {
      const next = other === target ? '0' : '-1';
      if (other.getAttribute('tabindex') !== next) other.setAttribute('tabindex', next);
    }
  } // After a drawing or a change of the row: the one Tab stop is the item
  // remembered, or the first one when it is gone (or the row forgets).


  function refresh() {
    const list = items();

    if (!list.length) {
      // Nothing to stop on: no item keeps a stop either (a disabled field's
      // toolbar is not a Tab stop).
      for (const other of all()) if (other.getAttribute('tabindex') !== '-1') other.setAttribute('tabindex', '-1');

      current = null;
      return;
    }

    set(current && list.includes(current) ? current : list[0]);
  }

  const vertical = orientation === 'vertical';
  const both = orientation === 'both';

  function onKeydown(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const list = items();
    const target = list.find(one => one === event.target || one.contains(event.target));
    if (!target) return; // A field inside an item (a link's address) keeps its own keys.

    if (event.target !== target && event.target.matches?.('input, textarea, select, [contenteditable="true"], [contenteditable=""]')) return;
    const rtl = getComputedStyle(container).direction === 'rtl';
    const forward = vertical ? ['ArrowDown'] : both ? ['ArrowDown', rtl ? 'ArrowLeft' : 'ArrowRight'] : [rtl ? 'ArrowLeft' : 'ArrowRight'];
    const back = vertical ? ['ArrowUp'] : both ? ['ArrowUp', rtl ? 'ArrowRight' : 'ArrowLeft'] : [rtl ? 'ArrowRight' : 'ArrowLeft'];
    const at = list.indexOf(target);
    let next = null;

    if (!vertical && !both && (event.key === 'ArrowDown' || event.key === 'ArrowUp') && target.getAttribute('aria-haspopup') === 'menu' && !isUnavailable(target)) {
      event.preventDefault();
      target.click();
      return;
    }

    if (forward.includes(event.key)) next = at + 1 < list.length ? list[at + 1] : wrap ? list[0] : null;else if (back.includes(event.key)) next = at > 0 ? list[at - 1] : wrap ? list[list.length - 1] : null;else if (event.key === 'Home') next = list[0];else if (event.key === 'End') next = list[list.length - 1];else return;
    event.preventDefault();
    if (!next || next === target) return;
    set(next);
    next.focus();
    onMove?.(next, event.key);
  }

  function onFocusIn(event) {
    const target = all().find(one => one === event.target);
    if (!target || target === current) return;
    set(target);
    onMove?.(target, 'focus');
  }

  function onFocusOut(event) {
    if (memory || container.contains(event.relatedTarget)) return;
    const list = items();
    if (list.length) set(list[0]);
  }

  container.addEventListener('keydown', onKeydown);
  container.addEventListener('focusin', onFocusIn);
  container.addEventListener('focusout', onFocusOut); // Items drawn later -- a host that draws its <button> on its own schedule
  // (sf-button-icon), a row added -- join the walk with tabindex -1 at once:
  // the row stays one Tab stop whatever draws when.

  let queued = false;
  const watcher = observe && typeof MutationObserver === 'function' ? new MutationObserver(() => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      refresh();
    });
  }) : null;
  watcher?.observe(container, {
    childList: true,
    subtree: true
  });
  refresh();
  return {
    refresh,
    set,
    items,

    get current() {
      return current;
    },

    destroy() {
      watcher?.disconnect();
      container.removeEventListener('keydown', onKeydown);
      container.removeEventListener('focusin', onFocusIn);
      container.removeEventListener('focusout', onFocusOut);
    }

  };
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (roving);

/***/ },

/***/ "4ddf32352097"
(module, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(module, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _core_js_smart_base__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("deb1a4d61565");
/* harmony import */ var _core_js_element_manifest__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("5b7d7695b41b");
/* harmony import */ var _js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("25f3c56d5d87");
/* harmony import */ var _js_caret_mjs__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("6e7df62253e7");
/* harmony import */ var _core_js_page_language_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("43090d1c8307");
/* harmony import */ var _core_js_roving_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("557c99eb8f3a");
/* harmony import */ var _js_model_mjs__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__("50d340b22253");
/* harmony import */ var _js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__("8d9331f1f24f");
/* harmony import */ var _js_geometry_mjs__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__("1d47cbaedcb1");
/* harmony import */ var _js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__("c584913fd94f");
/* harmony import */ var _js_fields_mjs__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__("ff12be3a2885");
/* harmony import */ var _core_js_breakpoints_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__("1373e294ec38");
/* harmony import */ var _core_js_layer_stack_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__("18003344cff0");
/* harmony import */ var _js_templates_default_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__("d62589d9772e");
/* harmony import */ var _js_document_port_mjs__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__("455cebeb1238");
/* harmony import */ var _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__("2b7dd43de806");
/* harmony import */ var _component_json__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__("b1c5d4f6dddd");
/* harmony import */ var _lang_en_json__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__("5bf8f84cf5a8");
/* harmony import */ var _lang_ru_json__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__("362a712abf5e");
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_core_js_smart_base__WEBPACK_IMPORTED_MODULE_0__, _core_js_element_manifest__WEBPACK_IMPORTED_MODULE_1__, _core_js_page_language_js__WEBPACK_IMPORTED_MODULE_4__, _core_js_layer_stack_js__WEBPACK_IMPORTED_MODULE_12__, _js_templates_default_js__WEBPACK_IMPORTED_MODULE_13__]);
([_core_js_smart_base__WEBPACK_IMPORTED_MODULE_0__, _core_js_element_manifest__WEBPACK_IMPORTED_MODULE_1__, _core_js_page_language_js__WEBPACK_IMPORTED_MODULE_4__, _core_js_layer_stack_js__WEBPACK_IMPORTED_MODULE_12__, _js_templates_default_js__WEBPACK_IMPORTED_MODULE_13__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
/* harmony import */ var _core_js_smart_base__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_core_js_smart_base__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _core_js_element_manifest__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_core_js_element_manifest__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _core_js_page_language_js__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_core_js_page_language_js__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _core_js_layer_stack_js__WEBPACK_IMPORTED_MODULE_12___default = /*#__PURE__*/__webpack_require__.n(_core_js_layer_stack_js__WEBPACK_IMPORTED_MODULE_12__);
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





















 // The editor's own panels and bars: the page's keys are not heard there.

const KEY_PANELS = ".sf-editor-left, .sf-editor-right, .sf-editor-bar, .sf-editor-pop, sf-modal, .sf-editor-menu, .sf-editor-toolbar, .sf-editor-help-pop, .sf-editor-itembar, .sf-editor-item-append, .sf-editor-tablebar";

const applied = value => value === undefined ? {
  outcome: "applied"
} : {
  outcome: "applied",
  value
};

const refused = reason => ({
  outcome: "refused",
  reason
});

const ID = "data-sf-composition-id"; // A part's control drawn outside the part (core.runtime 1.89.0): a tab's button.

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
} // The blocks a / line goes on below: they take no text of their own.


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

const SIDE_ZONE = 0.18; // The top and bottom share of a block where a drop goes between blocks even
// at its side (owner 2026-12-12).

const SIDE_BAND = 0.3; // How long the pointer is held at a block's side before the drop offers to
// stand beside it (two columns), ms (owner 2026-12-12).

const SIDE_HOLD = 500;
const DRAG_THRESHOLD = 4; // How long the status line stands in sight (the phone prototype's 2.4 s; a refusal longer).

const NOTICE_MS = 2400;
const NOTICE_ERROR_MS = 6000;
const SCREEN_ORDER = ["desktop", "tablet", "phone"];
const SCREEN_ICONS = {
  desktop: "desktop_windows",
  tablet: "tablet_mac",
  phone: "smartphone"
};
const STATES = ["auto", "empty", "error", "loading"];
const EditorElement = (0,_core_js_element_manifest__WEBPACK_IMPORTED_MODULE_1__.elementFromManifest)(_component_json__WEBPACK_IMPORTED_MODULE_16__, {
  base: (_core_js_smart_base__WEBPACK_IMPORTED_MODULE_0___default()),
  lang: {
    en: _lang_en_json__WEBPACK_IMPORTED_MODULE_17__,
    ru: _lang_ru_json__WEBPACK_IMPORTED_MODULE_18__
  },
  source: "en",
  actions: {
    select({
      id
    } = {}) {
      if (id && !this.model.place(String(id))) return refused("unknown");
      this.choose(id ? String(id) : null);
      return applied();
    },

    edit({
      id
    } = {}) {
      const node = id ? this.model.textNode(String(id)) : null;
      if (!node) return refused("unknown");
      const started = this.model.startTyping(String(id));
      if (!started.ok) return refused(started.reason);
      this.refresh();
      this.afterDraw(() => this.activate(String(id), "end"));
      return applied();
    },

    insert({
      type,
      variant,
      after
    } = {}) {
      const choice = {
        type: String(type ?? ""),
        ...(variant ? {
          variant: String(variant)
        } : {})
      };
      if (!this.model.manifestOf(choice.type)) return refused("unknown");
      const place = after ? this.model.placeAfter(String(after)) : null;
      if (after && !place) return refused("unknown");
      const result = this.insertChoice(choice, place);
      return result.ok ? applied({
        id: result.id
      }) : refused(result.reason);
    },

    undo() {
      return this.history("undo");
    },

    redo() {
      return this.history("redo");
    },

    "set-parameter"({
      id,
      key,
      value,
      screen
    } = {}) {
      const breakpoint = _js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.SCREENS[screen] ?? _js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.SCREENS[this.screenName];
      const result = this.model.setParam(String(id ?? ""), String(key ?? ""), value, breakpoint);
      if (!result.ok) return refused(result.reason);
      this.redraw();
      return applied();
    },

    "edit-template"({
      on
    } = {}) {
      const result = this.toggleTemplate(on !== false);
      return result.ok ? applied() : refused(result.reason);
    },

    "edit-part"({
      part
    } = {}) {
      const found = this.main.parts().find(entry => entry.id === part || entry.name === part);
      const result = this.switchPart(found?.id ?? "");
      return result.ok ? applied() : refused(result.reason);
    },

    "build-block"({
      id,
      type
    } = {}) {
      const result = this.openBuilder({
        from: id ? String(id) : null,
        type: type ? String(type) : null
      });
      return result.ok ? applied() : refused(result.reason);
    },

    async output({
      format
    } = {}) {
      const value = await this.outputOf(String(format ?? "json"));
      return value === null ? refused("unknown") : applied(value);
    }

  }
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

    this.model = new _js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.EditorModel();
    this.main = this.model; // Port 1.1.0: a part from the section or the site is edited there when the reader may.

    this.main.openable = part => this.partOpenable(part);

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
    this.uploads = new Set(); // The panel that slides in below 72rem (owner decision 2026-12-04, phone variant 3):
    // "" closed, "left" (Blocks, or on a phone the short «add below» list or the structure), "right" (Parameters), "move" (Move to…).

    this.panel = "";
    this.panelMode = "";
    this.moveTo = null;
    this.layoutQueries = null;
    this.noticeTimer = 0;
  } // ------------------------------------------------------------ inputs


  get screenName() {
    return _js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.SCREENS[this.screen] ? this.screen : "desktop";
  }

  get breakpoint() {
    return _js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.SCREENS[this.screenName];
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
    const media = globalThis.matchMedia; // The Framework's ladder (core/js/breakpoints.js): wide from xl (72rem,
    // owner 2026-12-10, was 75rem), tablet from md (44rem, was 48rem).

    if (!this.layoutQueries && typeof media === "function") this.layoutQueries = {
      wide: media((0,_core_js_breakpoints_js__WEBPACK_IMPORTED_MODULE_11__.breakpointQuery)("xl")),
      tablet: media((0,_core_js_breakpoints_js__WEBPACK_IMPORTED_MODULE_11__.breakpointQuery)("md"))
    };
    const queries = this.layoutQueries;
    if (!queries) return "wide";
    if (queries.wide.matches) return "wide";
    return queries.tablet.matches ? "tablet" : "phone";
  }

  get locale() {
    return (0,_core_js_page_language_js__WEBPACK_IMPORTED_MODULE_4__.pageLocale)(this) || "en";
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
      Object.assign(seen, {
        types,
        siteBlocks,
        renderers,
        editorManifests
      });
      this.main.setTypes({
        types,
        siteBlocks,
        renderers,
        editorManifests
      });
      redraw = true;
    } // The types the site prints: the catalogue and every way to make a block follow them.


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
    const readOnly = this.isReadOnly; // A page read-only only because the render refused it keeps its
    // history: the step that broke it can always be taken back.

    const history = readOnly && !this.writeRefused;
    const state = readOnly ? history ? "history" : "closed" : "open";
    if (state === seen.readOnly) return false;
    seen.readOnly = state;
    this.finishSession(false);
    this.main.setReadOnly(readOnly, {
      history
    });
    return true;
  } // ------------------------------------------------------------ words

  /** A word: the editor's own, a host block's (words), the Framework's field words, else the key. */


  word(key, vars) {
    if (!key) return "";
    const locale = this.locale;
    const host = (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.isPlainObject)(this.words) ? this.words : {};
    const hosted = host[locale]?.[key] ?? host[locale.split("-")[0]]?.[key] ?? host.en?.[key];
    if (hosted !== undefined) return format(hosted, vars);
    const site = this.builderWords?.[locale]?.[key];
    if (site !== undefined) return site; // The Framework's words (sf.composition.*) are not the editor's own:
    // asked there first, so the editor's dictionary does not warn of them.
    // While the Framework's editor pack is on its way (the Loader fetches
    // lang/<locale>/editor.json) its word is not missing: the name stands
    // in and the pack's arrival draws the editor again. The editor's own
    // dictionary has no sf.* word, so it is not asked (it warned «the key
    // is shown» on Larena's stand, 11-27).

    if (String(key).startsWith("sf.")) {
      const framework = (0,_core_js_page_language_js__WEBPACK_IMPORTED_MODULE_4__.localeText)(_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.EDITOR_FIELD_WORDS, key, locale, _js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.EDITOR_WORDS_OWNER);
      return framework !== key ? framework : humanize(key);
    }

    const own = this.sfWord(key, vars ? {
      vars
    } : undefined);
    if (own !== key) return own;
    const field = (0,_core_js_page_language_js__WEBPACK_IMPORTED_MODULE_4__.localeText)(_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.EDITOR_FIELD_WORDS, key, locale, _js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.EDITOR_WORDS_OWNER);
    if (field !== key) return field;
    return humanize(key);
  }
  /** A word in every language there is: the editor's own, the host's, the Framework's field words. */


  wordsOf(key) {
    const host = (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.isPlainObject)(this.words) ? this.words : {};
    const site = (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.isPlainObject)(this.builderWords) ? this.builderWords : {};
    const own = [_lang_en_json__WEBPACK_IMPORTED_MODULE_17__, _lang_ru_json__WEBPACK_IMPORTED_MODULE_18__].map(dictionary => dictionary.runtime?.[key]);
    const hosted = [...Object.values(host), ...Object.values(site)].map(dictionary => dictionary?.[key]);
    const field = ["en", "ru"].map(locale => _js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.EDITOR_FIELD_WORDS[locale]?.[key]);
    return [...own, ...hosted, ...field].filter(value => typeof value === "string");
  }

  typeLabel(type) {
    const manifest = this.model.manifestOf(type);
    const key = manifest?.catalogue?.label_key ?? (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.typeWordKey)(type); // A type this host did not register, or another editor's block, may
    // have no word anywhere: its own name stands in, and that is no word
    // of the editor's lost, so nothing warns (1.17.2).

    if ((!manifest || type === "content.foreign") && !this.wordsOf(key).length) return humanize(key);
    return this.word(key);
  } // ------------------------------------------------------------ lifecycle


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

    for (const key of Object.values(this.layerKeys ?? {})) if (key) (0,_core_js_layer_stack_js__WEBPACK_IMPORTED_MODULE_12__.closeLayer)(key, {
      restoreFocus: false
    });

    this.layerKeys = null;
    this.quickAnchor?.handle.stop();
    this.quickAnchor = null;
    super.onDisconnected?.();
  }

  afterUpdate(...rest) {
    super.afterUpdate?.(...rest);
    if (this.main.listeners.size === 0) this.main.subscribe(event => this.onModelChange(event));
    this.adopt();
  }

  afterRender(...rest) {
    super.afterRender?.(...rest); // The first render made the page's element: the Document is drawn into it.

    if (this.pageElement && !this.drawToken) this.redraw();else this.placeOverlays();
    this.registerShortcuts();
    this.wireSearch();
    this.watchToolbar();
    this.watchPage();
    this.watchKeys();
    this.anchorQuick(); // After the render: the root class (sf-editor--template) already says the mode the event names.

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
    this.quickAnchor = {
      panel,
      handle: anchor(gear, panel, {
        side: "block-end",
        align: "end"
      })
    };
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
      if (key) (0,_core_js_layer_stack_js__WEBPACK_IMPORTED_MODULE_12__.closeLayer)(key, {
        restoreFocus: false
      });
      this.layerKeys = { ...this.layerKeys,
        [selector]: null
      };
      if (!surface) continue;
      const owner = {
        surface
      };
      this.layerKeys[selector] = owner;
      (0,_core_js_layer_stack_js__WEBPACK_IMPORTED_MODULE_12__.openLayer)(owner, {
        kind: "surface",
        root: () => surface,
        place: ({
          zIndex
        }) => {
          surface.style.zIndex = String(zIndex);
        }
      });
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
    const rows = [["barKeys", ".sf-editor-bar", ":scope > .sf-editor-bar-start > sf-button-icon, :scope > .sf-editor-bar-start > sf-button, :scope > .sf-editor-bar-end > sf-button-icon, :scope > .sf-editor-bar-end > sf-button"], ["toolbarKeys", ".sf-editor-toolbar", "sf-button, sf-button-icon"], ["itemKeys", ".sf-editor-itembar:not([hidden])", "sf-button-icon"], // The table bar's buttons; its alignment (sf-segmented) is a stop of its own.
    ["tableKeys", ".sf-editor-tablebar:not([hidden])", ":scope > sf-button-icon"]];

    for (const [field, selector, items] of rows) {
      const row = this.querySelector(selector);
      if (row === (this[field]?.row ?? null)) continue;
      this[field]?.keys.destroy(); // Only a drawn control's own button: a host not started yet would take the
      // tab stop itself and keep it (an aria-expanded on a focusable host, axe
      // aria-allowed-attr); the row is refreshed when the button is drawn.

      const drawn = () => [...row.querySelectorAll(items)].map(host => host.querySelector(":scope > button, :scope > a[href]")).filter(Boolean);

      this[field] = row ? {
        row,
        keys: (0,_core_js_roving_js__WEBPACK_IMPORTED_MODULE_5__.roving)(row, {
          items: drawn
        })
      } : null;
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
    if (count) input.setAttribute("aria-activedescendant", `sf-editor-pop-${Math.min(this.popActive, count - 1)}`);else input.removeAttribute("aria-activedescendant");
  }
  /** The host learns of every change: the whole Document, the reason, and whether it was the page or the template. */


  onModelChange(event) {
    if (event.silent) return; // What is saved leaves out the empty page's untouched starter line once
    // the page holds anything else (1.7.3); the canvas keeps it to type in.

    this.sent = JSON.stringify((0,_js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.withoutStarter)(this.main.doc)); // valid: whether the Document passes the Framework's check; a host keeps nothing that does not.

    const valid = this.main.valid;
    this.sfEmit("change", {
      document: JSON.parse(this.sent),
      reason: event.reason,
      scope: event.scope,
      part: event.part ?? "",
      valid,
      ...(valid ? {} : {
        invalid: this.invalidReason
      })
    }); // With a document port the page's language is saved as a draft; the
    // template belongs to the site level, which this port does not write.
    // A Document that fails the check is never written as a draft.
    // A part opened at its level (port 1.1.0) is saved there, into that level's own value;
    // the page's value does not change.

    const level = this.levelPart;

    if (level && this.model === this.main && this.main.currentPart()?.id === level.id) {
      if (!valid) return;
      const value = level.session.valueOf(this.documentLanguage);
      const region = (0,_js_document_port_mjs__WEBPACK_IMPORTED_MODULE_14__.findArea)(JSON.parse(this.sent), level.name);
      const next = value && region ? (0,_js_document_port_mjs__WEBPACK_IMPORTED_MODULE_14__.putArea)(value, region) : null;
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
    this.sfEmit("mode-change", {
      mode,
      part: this.main.currentPart()?.name ?? ""
    });
  }
  /**
   * The side panels a person closed on a wide screen (1.8.1, owner test
   * 2026-12-10): kept for this browser under sf-editor/panels, whatever the
   * page, so the working area stays as wide as they left it.
   */


  readPanels() {
    const stored = globalThis.SF?.Preferences?.read?.("sf-editor/panels");
    this.closedPanels = {
      left: stored?.left === true,
      right: stored?.right === true
    };
  }
  /** Opens or closes a side panel (left, right, or both when side is omitted: closes both if either is open). */


  togglePanels(side) {
    const closed = this.closedPanels ?? {
      left: false,
      right: false
    };
    const next = side ? { ...closed,
      [side]: !closed[side]
    } : closed.left && closed.right ? {
      left: false,
      right: false
    } : {
      left: true,
      right: true
    };
    this.closedPanels = next;
    globalThis.SF?.Preferences?.write?.("sf-editor/panels", next);
    this.refresh();
    this.afterDraw(() => this.placeOverlays?.());
    this.say(this.sfWord(next.left && next.right ? "panels-closed" : !next.left && !next.right ? "panels-open" : side && next[side] ? "panel-closed" : "panel-open"));
  }

  readPreferences() {
    const key = this.preferencesKey ? `sf-editor/${this.preferencesKey}` : "";
    const stored = key ? globalThis.SF?.Preferences?.read?.(key) : null;

    if ((0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.isPlainObject)(stored)) {
      this.recent = Array.isArray(stored.recent) ? stored.recent.map(String) : [];
      this.favourites = Array.isArray(stored.favourites) ? stored.favourites.map(String) : [];
      this.hintSeen = stored.hint_seen === true;
    }
  }

  writePreferences() {
    const key = this.preferencesKey ? `sf-editor/${this.preferencesKey}` : "";
    if (key) globalThis.SF?.Preferences?.write?.(key, {
      recent: this.recent,
      favourites: this.favourites,
      ...(this.hintSeen ? {
        hint_seen: true
      } : {})
    });
  }

  refresh() {
    this.requestComponentUpdate("state");
  }

  afterDraw(callback) {
    this.pendingAfterDraw.push(callback);
  } // ------------------------------------------------------------ the canvas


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
    const typing = this.model.typing ? { ...this.model.typing,
      at: this.session ? this.caretOffset() : "end"
    } : null; // A field typed in place keeps its caret across the draw.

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
      const draw = doc => _js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__["default"].render(doc, {
        registry: this.model.canvasRegistry,
        preview: true,
        // A block of an unknown type, or a preserved foreign one, is drawn
        // as the Framework's plate (render options.unknown, G-32) and the
        // rest of the page with it.
        // Drawn for editing (the block standard, core.runtime 1.81.0):
        // the renderers mark the fields typed in place, the list items,
        // the tables and the places; a core before it ignores the option.
        options: {
          embedded: true,
          unknown: "placeholder",
          editing: true,
          editorManifests: this.model.editorManifests
        },
        // A media reference (media:<id>) is drawn from the host's
        // address for it (Composition render option media, pair
        // ui-4f5678e8c0ed); one the host does not know is drawn as the
        // block's placeholder, the page all the same.
        media: ref => this.mediaUrl(ref),
        resolveBinding: (binding, context) => this.previewBinding(binding, context)
      });

      result = await draw(document); // Refused only for values not filled yet (a picture with no file):
      // the canvas draws a copy without them, the block as its
      // placeholder, so it can be chosen and filled. The page stays
      // invalid and Save stays off with the reason; nothing turns read-only.

      const lenient = !result.html ? (0,_js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.withoutValueProblems)(document, result.diagnostics) : null;

      if (lenient) {
        const again = await draw(lenient);
        if (again.html) result = again;
      } // Still refused: each block the check points into is put aside as an
      // unfinished plate, the rest of the page drawn and editable (1.8.1).
      // A few rounds, since a block put aside can let the check reach the next.


      unfinished = [];
      let current = lenient ?? document;

      for (let round = 0; !result.html && round < 5; round += 1) {
        const isolated = (0,_js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.isolateInvalid)(current, result.diagnostics);
        if (!isolated) break;
        unfinished.push(...isolated.ids);
        current = isolated.document;
        const again = await draw(current);

        if (again.html) {
          // The page is drawn; the diagnostics that put blocks aside are kept for the save line.
          result = { ...again,
            diagnostics: [...(again.diagnostics ?? [])]
          };
          break;
        }

        result = again;
      } // Drawn, but a block the render could not draw (a diagram with no
      // renderer on this site) left out: it stands as a plate too, so it
      // can still be chosen, moved and removed.


      const missing = result.html ? (result.diagnostics ?? []).filter(entry => entry.code === "renderer_unavailable" && entry.node && !result.html.includes(`data-sf-composition-id="${entry.node}"`)) : [];
      const aside = missing.length ? (0,_js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.isolateInvalid)(current, missing.map(entry => ({ ...entry,
        path: `node:${entry.node}`
      }))) : null;
      unpreviewed = [];

      if (aside) {
        const again = await draw(aside.document);

        if (again.html) {
          result = again;
          unpreviewed = aside.ids;
        }
      }
    } catch (error) {
      result = {
        html: "",
        diagnostics: [{
          code: "render_failed",
          message: String(error?.message ?? error)
        }]
      };
    }

    if (token !== this.drawToken || !page.isConnected) return; // A letter came into a field while the page was being drawn: this
    // drawing has the text before it, so the page is drawn once more
    // (1.17.2, a host that sets its renderers while a person types).

    if (this.fieldInputs !== inputs) {
      this.pendingField = null;
      return this.redraw();
    } // Kept only by the draw that lands: a later draw overtaken here would
    // otherwise clear the plates the landing one put aside (1.12.0).


    this.unfinished = unfinished;
    this.unpreviewed = unpreviewed;
    page.innerHTML = result.html;
    this.drawnMark = drawn;
    page.dataset.sfEditorDrawn = "true";

    for (const [name, value] of Object.entries((0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.isPlainObject)(this.model.theme?.attributes) ? this.model.theme.attributes : {})) {
      if (/^(?:data-[a-z0-9-]+|class|lang|dir)$/u.test(name)) page.setAttribute(name, String(value));
    }

    this.diagnostics = result.diagnostics ?? []; // A Document the render refuses draws nothing at all: the editor names
    // the refusal and keeps the page read-only, so nothing typed on an
    // empty canvas is saved over the stored page.

    const refused = !result.html && this.diagnostics.length ? this.diagnostics[0] : null;
    const wasRefused = Boolean(this.renderRefused);
    this.renderRefused = refused;

    if (Boolean(refused) !== wasRefused) {
      this.applyReadOnly();
      this.refresh();
    } // A page with its own main landmark keeps its landmarks top level: the canvas around it is then no region.
    // Drawn embedded, that main is <div data-sf-composition-landmark="main">: the page still has one.


    const landmarks = Boolean(page.querySelector('main, [role="main"], [data-sf-composition-landmark="main"]'));

    if (landmarks !== this.pageLandmarks) {
      this.pageLandmarks = landmarks;
      this.refresh();
    }

    this.decorate(hidden);
    this.placeMarks();
    this.wireFields(); // A field drawn inside an element that draws itself a moment later
    // (a button's words in sf-button's text slot, core.runtime 1.89.0)
    // is made typeable once it stands.

    for (const name of new Set([...page.querySelectorAll(":not(:defined)")].map(element => element.localName))) {
      customElements.whenDefined(name).then(() => requestAnimationFrame(() => this.pageElement === page && this.wireFields()));
    }

    requestAnimationFrame(() => this.pageElement === page && this.wireFields());
    this.placeOverlays();

    if (this.pendingField) {
      const {
        id,
        path,
        at
      } = this.pendingField;
      this.pendingField = null; // The page's scripts draw the new field once more (the Framework's
      // highlighter moves a code block's <pre> into its frame), and a
      // moved field loses the focus to the page: it is held as after a letter.

      if (this.focusField(id, path, at)) {
        const element = this.ownerDocument.activeElement?.closest?.("[data-sf-editor-field]");

        if (element) {
          this.fieldTyped = {
            phase: "typed",
            element,
            at: this.fieldCaret()?.at ?? at,
            text: element.textContent,
            until: performance.now() + _js_caret_mjs__WEBPACK_IMPORTED_MODULE_3__.CARET_HOLD
          };
          this.watchFieldCaret();
        }
      }
    }

    if (typing && this.model.typing && typing.id === this.model.typing.id) this.activate(typing.id, typing.at);else if (this.model.typing) this.activate(this.model.typing.id, "end");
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
      element.classList.add("sf-editor-node"); // A locked part is dimmed with a lock once, at its outermost element; the
      // frame of a page with a template (the regions) and a container that
      // holds an open place (an author's text area) only say why on a press.

      const lock = this.model.lockOf(id); // Read only locks every part: nothing is dimmed, the bar says it once.

      if (lock && lock !== "read-only") {
        element.dataset.sfEditorLock = lock; // Inactive for this person: said so, and its dimmed text is not
        // held to the contrast of what can be changed (WCAG 1.4.3).

        element.setAttribute("aria-disabled", "true");
        const marked = element.parentElement?.closest(".sf-editor-locked");
        const open = [...element.querySelectorAll(`[${ID}]`)].some(inner => !this.model.lockOf(inner.getAttribute(ID)));

        if (this.model.scopeOf(id) !== "frame" && !open && marked?.dataset.sfEditorLock !== lock) {
          element.classList.add("sf-editor-locked"); // A chip in the part's corner: a span (an sf-icon's own
          // display would put it on a line of its own), the lock and
          // the word for why.

          const mark = this.ownerDocument.createElement("span");
          mark.className = "sf-editor-lock-mark";
          mark.setAttribute("aria-hidden", "true");
          const icon = this.ownerDocument.createElement("sf-icon");
          icon.setAttribute("icon", "lock");
          icon.setAttribute("size", "1/3");
          const words = this.ownerDocument.createElement("span"); // A part says its name (and where it comes from), not a lock word.

          const part = PART_LOCKS.has(lock) ? this.model.partAt(id) : null;

          if (part?.id === id) {
            icon.setAttribute("icon", lock === "part" ? "edit" : "lock");
            words.textContent = [this.partName(part), this.partOrigin(part)].filter(Boolean).join(" · ");
          } else words.textContent = this.sfWord(`lock-mark-${lock}`);

          mark.append(icon, words);
          element.append(mark);
        }
      } // Another editor's block: a plate with a lock and the word for why;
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
      } // A block put aside because it fails the check: the plate says it is not filled yet.


      const unpreviewed = this.unpreviewed?.includes(id);
      const putAside = Boolean((unpreviewed || this.unfinished?.includes(id)) && !element.querySelector(":scope > .sf-editor-lock-mark"));

      if (putAside) {
        element.dataset.sfEditorUnfinished = "";
        element.title = this.sfWord(unpreviewed ? "unpreviewed-note" : "unfinished-note"); // The plate names the block, not the stand-in type it is drawn as.

        const real = (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.locate)(this.model.doc.root, id)?.node;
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
      } // A block the site does not print (printedTypes): kept and marked, the plate says why.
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
        element.dataset.placeholder = this.sfWord(node.type === "content.heading" ? "heading-placeholder" : "text-placeholder"); // S3 (owner 2026-12-11): an empty line not typed in says how to
        // start; a press gives the caret at once, a paragraph whose
        // type changes later through conversion.

        if (node.type === "content.paragraph") element.dataset.placeholderStart = this.sfWord("start-line");
      } // A table's caption, empty, is named: it is no row (owner 2026-12-12).


      for (const caption of element.querySelectorAll(":scope > table > caption")) caption.dataset.placeholder = this.sfWord("caption-placeholder");

      if (id.includes(":")) element.classList.add("sf-editor-part");
      const own = (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.locate)(this.model.doc.root, id)?.node;
      if (own && !lock) this.drawEmptyPlaces(own, element);
    } // Last, once every empty place stands: a block that still draws nothing.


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
    if (!manifest || (0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.isComposed)(manifest) || this.model.placeLock(node.id)) return;

    for (const [slot, rule] of Object.entries(manifest.slots ?? {})) {
      if (node.slots?.[slot]?.length) continue; // A place that takes nothing (the block standard's accepts: "none") is never offered.

      if (rule?.accepts === "none") continue; // An empty page (nothing at all) starts as the empty page's own line (S3).

      const page = node.type === "layout.page" && slot === "default" && node.id === this.model.doc.root.id;
      const container = page || ["layout.area", "layout.region"].includes(node.type) && slot === "default";
      const marked = [...element.querySelectorAll(`[data-sf-composition-slot="${cssEscape(slot)}"]`)].find(candidate => candidate.closest(`[${ID}]`) === element); // Nested places (E4): a place the renderer marks where it stands is offered there, empty_key or not.

      if (!container && !rule?.empty_key && !marked) continue; // A text block's optional place (a list item's nested blocks) is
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


  async previewBinding(binding, {
    node,
    shape,
    settings
  } = {}) {
    const state = this.dataState.get(node?.id);
    if (state === "loading") return undefined;
    if (state === "error") throw new Error(this.sfWord("state-error-text"));
    if (state === "empty") return _js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__["default"].DATA_SHAPES[shape]?.list ? {
      [_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__["default"].DATA_SHAPES[shape].list]: []
    } : null;
    const port = this.sourcePort();

    if (port && binding?.ref) {
      try {
        return await port.resolveBinding(binding, {
          shape,
          settings
        });
      } catch {
        return _js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__["default"].demoData(shape);
      }
    }

    return _js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__["default"].demoData(shape);
  }

  sourcePort() {
    const port = this.sfPort;
    if (!port || ["sources", "fields", "preview"].some(name => typeof port[name] !== "function")) return null;
    if (this.wrappedPort?.from !== port) this.wrappedPort = {
      from: port,
      port: _js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__["default"].createSourcePort(port)
    };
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
    if ((0,_js_document_port_mjs__WEBPACK_IMPORTED_MODULE_14__.isDocumentPort)(port)) return this.connectDocumentPort(port);
    return super.connectPort(params);
  }

  connectDocumentPort(port) {
    this.dropLevel();
    this.levelRefused = new Map();
    this.documentSession?.close();
    const session = new _js_document_port_mjs__WEBPACK_IMPORTED_MODULE_14__.DocumentSession(port);
    this.documentSession = session;
    this.portView = null;
    session.subscribe(event => {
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
    if (!first) return this.renderRefused ? this.sfWord("invalid-reason", {
      vars: {
        code: this.renderRefused.code ?? ""
      }
    }) : "";

    if ((0,_js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.isValueProblem)(first)) {
      const {
        node,
        key
      } = this.main.atPath(first.path);
      const field = node && key ? this.main.fields(node.id).find(entry => entry.target === key || entry.key === key) : null;
      const block = node ? this.typeLabel(node.type) : ""; // A field with no name in the panel (code, a formula's source,
      // typed in place) is the block's own text: «the block is empty»,
      // never its data key (owner remark 7, 2026-12-12).

      if (!field) return this.sfWord("invalid-reason-empty", {
        vars: {
          block
        }
      });
      return this.sfWord("invalid-reason-value", {
        vars: {
          block,
          field: this.word(field.label_key)
        }
      });
    }

    return this.sfWord("invalid-reason", {
      vars: {
        code: first.code
      }
    });
  }
  /**
   * The plain words for a refused change: a part that lives only in its
   * own block (a list item, a tab, a step) names that block; any other
   * refusal its reason word.
   */


  refusalText(result) {
    const parent = (result?.diagnostics ?? []).find(entry => entry.code === "content_parent_invalid");

    if (parent) {
      const type = /\b([a-z]+\.[a-z-]+)\s*$/u.exec(String(parent.message ?? ""))?.[1];
      return this.sfWord("refused-item-parent", {
        vars: {
          parent: type ? this.typeLabel(type) : ""
        }
      });
    }

    return this.sfWord(`refused-${result?.reason}`);
  }
  /** The page's language when the element has it, else the main language (the first). */


  pickLanguage(languages) {
    const page = String(this.locale || "").toLowerCase();
    return languages.find(tag => tag.toLowerCase() === page) ?? languages.find(tag => tag.toLowerCase().split("-")[0] === page.split("-")[0]) ?? languages[0] ?? page;
  }

  onDocumentSession({
    type,
    session
  }) {
    if (type === "loaded" || type === "taken") {
      if (type === "loaded") this.documentLanguage = this.pickLanguage(session.languages); // A language without a value starts from the empty page, a valid one.

      const value = session.shownOf(this.documentLanguage) ?? (0,_js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.emptyPortDocument)(session.element?.target?.ref, this.documentLanguage);
      this.finishSession(false);
      this.main.setDocument(value, {
        ref: session.element?.target?.ref,
        language: this.documentLanguage
      });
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

    this.markRefusal(session); // An open history follows each saved draft.

    if (session.state === "ready" && this.portView?.list && !this.portView.busy && session.revision !== this.portView.listedAt) {
      this.portView = { ...this.portView,
        listedAt: session.revision
      };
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

    if (this.offending.join(" ") === before) return; // While text is being typed the outline changes in place: no redraw,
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
    this.afterDraw(() => this.blockElement(first)?.scrollIntoView?.({
      block: "nearest",
      inline: "nearest"
    }));
  }
  /** A storage reason in plain words; a code of the host's own is one general word. */


  reasonText(reason) {
    const key = `reason-${reason}`; // Asked by the dictionary first: a host's own code is no lost word (1.17.2).

    return this.sfWord([_lang_en_json__WEBPACK_IMPORTED_MODULE_17__, _lang_ru_json__WEBPACK_IMPORTED_MODULE_18__].some(dictionary => dictionary.runtime?.[key]) ? key : "reason-other");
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
      this.setPortState({
        note: "",
        tone: ""
      });
      return this.openPortHistory();
    }

    this.sfEmit("page-action", {
      action: name
    });
    return null;
  }
  /** Where the panel's publish and history stand: {busy, note, tone, list}. */


  get portState() {
    return this.portView ?? {
      busy: "",
      note: "",
      tone: "",
      list: null
    };
  }

  setPortState(next) {
    this.portView = { ...this.portState,
      ...next
    };
    this.requestComponentUpdate?.("state");
  }
  /** The answer of a port action in plain words, or "" when it was applied. */


  portAnswerText(answer, deniedKey) {
    if (answer?.answer === "applied") return "";
    const reason = answer?.reason ?? "";
    if (reason === "access-denied") return this.sfWord("port-failed", {
      vars: {
        reason: this.sfWord(deniedKey)
      }
    });
    return this.sfWord("port-failed", {
      vars: {
        reason: this.reasonText(reason || "storage-unavailable")
      }
    });
  }

  async publishThroughPort() {
    const session = this.documentSession;
    if (!session || this.portState.busy) return null;
    this.setPortState({
      busy: "publish",
      note: "",
      tone: ""
    }); // What is typed is saved first: only a stored revision is published.

    if (session.pending && !session.flight) await session.save(); // Another page was opened meanwhile: its panel says nothing of this one.

    if (this.documentSession !== session) return null;

    if (!session.settled) {
      this.setPortState({
        busy: "",
        note: this.sfWord("port-unsaved"),
        tone: "error"
      });
      return null;
    }

    const answer = await session.publish();
    if (this.documentSession !== session) return answer;
    const failed = this.portAnswerText(answer, "reason-publish-denied");
    this.setPortState({
      busy: "",
      note: failed || this.sfWord("port-published"),
      tone: failed ? "error" : ""
    });
    this.say(failed || this.sfWord("port-published"), {
      tone: failed ? "error" : ""
    });
    if (!failed && this.portState.list) await this.openPortHistory();
    return answer;
  }

  async openPortHistory({
    more = false
  } = {}) {
    const session = this.documentSession;
    if (!session) return null;
    const list = this.portState.list; // The word of the action before (published, restored) stays in sight.

    this.setPortState({
      busy: "history"
    });
    const before = more && list?.drafts?.length ? list.drafts[list.drafts.length - 1].revision : undefined;
    const beforePublication = more && list?.publications?.length ? list.publications[list.publications.length - 1].id : undefined;
    const answer = await session.history({
      before,
      beforePublication
    });
    if (this.documentSession !== session) return answer;
    const failed = this.portAnswerText(answer, "reason-access-denied");

    if (failed) {
      this.setPortState({
        busy: "",
        note: failed,
        tone: "error"
      });
      return answer;
    }

    const data = answer.data ?? {};
    const drafts = Array.isArray(data.drafts) ? data.drafts : [];
    const publications = Array.isArray(data.publications) ? data.publications : [];
    this.setPortState({
      busy: "",
      listedAt: session.revision,
      list: {
        drafts: more && list ? [...list.drafts, ...drafts] : drafts,
        publications: more && list ? [...list.publications, ...publications] : publications,
        more: {
          drafts: Boolean(data.more?.drafts),
          publications: Boolean(data.more?.publications)
        }
      }
    });
    return answer;
  }

  closePortHistory() {
    this.setPortState({
      list: null,
      note: "",
      tone: ""
    });
  }

  async restoreThroughPort(revision) {
    const session = this.documentSession;
    if (!session || this.portState.busy) return null;
    this.setPortState({
      busy: `restore:${revision}`,
      note: "",
      tone: ""
    });
    if (session.pending && !session.flight) await session.save();
    if (this.documentSession !== session) return null;
    this.restoring = true;
    const answer = await session.restore(revision);
    this.restoring = false;
    if (this.documentSession !== session) return answer;
    const failed = session.settled || answer.answer !== "refused" ? this.portAnswerText(answer, "reason-access-denied") : this.sfWord("port-unsaved");
    const done = this.sfWord("port-restored", {
      vars: {
        at: this.portTime(this.portState.list?.drafts?.find(entry => entry.revision === revision)?.at)
      }
    });
    this.setPortState({
      busy: "",
      note: failed || done,
      tone: failed ? "error" : ""
    });
    this.say(failed || done, {
      tone: failed ? "error" : ""
    });
    if (!failed) await this.openPortHistory();
    return answer;
  }

  async rollbackThroughPort(publication) {
    const session = this.documentSession;
    if (!session || this.portState.busy) return null;
    this.setPortState({
      busy: `rollback:${publication}`,
      note: "",
      tone: ""
    });
    const answer = await session.rollback(publication);
    if (this.documentSession !== session) return answer;
    const failed = this.portAnswerText(answer, "reason-publish-denied");
    this.setPortState({
      busy: "",
      note: failed || this.sfWord("port-republished"),
      tone: failed ? "error" : ""
    });
    this.say(failed || this.sfWord("port-republished"), {
      tone: failed ? "error" : ""
    });
    if (!failed) await this.openPortHistory();
    return answer;
  }
  /** A port time (ISO) in the page's language, short. */


  portTime(at) {
    const date = at ? new Date(at) : null;
    if (!date || Number.isNaN(date.getTime())) return "";

    try {
      return new Intl.DateTimeFormat(this.documentLanguage || undefined, {
        dateStyle: "medium",
        timeStyle: "short"
      }).format(date);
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
      idle: "save-loading",
      loading: "save-loading",
      ready: "save-saved",
      pending: "save-pending",
      saving: "save-saving",
      conflict: "save-conflict",
      unavailable: "save-unavailable",
      failed: "save-load-failed"
    }[session.state] ?? (reason === "session-expired" ? "save-expired" : "save-refused");
    const reasonWord = reason ? this.reasonText(reason) : "";
    const block = key === "save-refused" && this.offending?.length ? this.main.node(this.offending[0]) : null;
    return {
      state: session.state,
      reason,
      text: block ? this.sfWord("save-refused-block", {
        vars: {
          reason: reasonWord,
          block: this.typeLabel(block.type)
        }
      }) : this.sfWord(key, {
        vars: {
          reason: reasonWord
        }
      }),
      // «Сохранить ещё раз» after a refusal, and when the storage is unavailable (1.16.3):
      // the person need not wait out the host's retry_after.
      retry: ["refused", "unavailable"].includes(session.state) && Boolean(session.pending),
      readOnly: this.isReadOnly,
      conflict: session.state === "conflict"
    };
  } // The save line's buttons act on the session it speaks of: the part's
  // level while a part is edited there (port 1.1.0), else the page.


  keepMine() {
    return (this.levelPart?.session ?? this.documentSession)?.keepMine();
  }

  takeTheirs() {
    const level = this.levelPart;
    if (!level) return this.documentSession?.takeTheirs();
    if (!level.session.takeTheirs()) return false; // The part shows what its level holds now; the rest of the page stays.

    const value = level.session.valueOf(this.documentLanguage);
    const from = value ? (0,_js_document_port_mjs__WEBPACK_IMPORTED_MODULE_14__.findArea)(value, level.name) : null;
    const shown = structuredClone(this.main.doc);
    const into = (0,_js_document_port_mjs__WEBPACK_IMPORTED_MODULE_14__.findArea)(shown, level.name);

    if (from && into) {
      into.props = structuredClone(from.props ?? {});
      into.slots = structuredClone(from.slots ?? {});
      this.finishSession(false);
      this.main.setDocument(shown, {
        same: true
      });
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
    const aside = element.hasAttribute("data-sf-editor-unfinished") && this.formOf(id).some(entry => entry.media && entry.key === "src");
    const figure = aside ? element : [...element.querySelectorAll('[data-sf-media-unresolved="media:unfilled"]'), ...(element.matches('[data-sf-media-unresolved="media:unfilled"]') ? [element] : [])].find(candidate => candidate.closest(`[${ID}]`) === element);
    if (!figure || figure.querySelector(":scope > .sf-editor-media-empty")) return; // No field declared to take media (a file link's address is a plain
    // link in its manifest): the plate still hides the renderer's
    // reference and a press opens the settings.

    const field = this.formOf(id).find(entry => entry.media) ?? null;
    const upload = Boolean(field && this.mediaHost) && !this.isReadOnly; // A picture takes an image; a file link takes any file and is a line,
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
      plate.addEventListener("dragover", event => {
        if (![...(event.dataTransfer?.types ?? [])].includes("Files")) return;
        event.preventDefault();
        plate.dataset.over = "";
      });
      plate.addEventListener("dragleave", () => delete plate.dataset.over);
      plate.addEventListener("drop", event => {
        const file = [...(event.dataTransfer?.files ?? [])].find(entry => !image || /^image\//u.test(entry.type));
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
    if (element.tagName === "HR" || element.querySelector("hr, img, svg, video, iframe, input, textarea, select, button, .sf-editor-empty")) return; // A Framework part draws itself after the page (a form's fields): not blank.

    if ([...element.querySelectorAll("*")].some(part => part.localName.includes("-") && part.localName !== "sf-icon")) return;
    if (element.textContent.trim() || element.offsetHeight >= 8) return; // A field typed in place is where it is filled: not «fill in the settings».

    if (element.matches("[data-sf-composition-field]") || element.querySelector("[data-sf-composition-field]")) return;
    const type = this.model.node(id)?.type;
    if (!type) return;
    const slots = Object.keys(this.model.manifestOf(type)?.slots ?? {}).length > 0;
    element.dataset.sfEditorBlank = this.sfWord(slots ? "blank-slots" : "blank-fields", {
      vars: {
        type: this.typeLabel(type)
      }
    });
  }
  /** A press on an empty picture: the file picker through the host's upload, else the block's settings. */


  pickMedia(id, key) {
    this.choose(id);
    const field = this.formOf(id).find(entry => entry.key === key);
    if (!field || !this.mediaHost || this.isReadOnly) return this.showSettings();
    const input = this.ownerDocument.createElement("input");
    input.type = "file";
    if (key === "src") input.accept = "image/*";
    input.hidden = true; // Never inside the editor: its own change event would reach the host
    // as if it were the editor's (the Document changed).

    input.addEventListener("change", event => {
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
    if (!id || this.isReadOnly) return; // Its address back to «not filled», as a new block's: an empty one
    // the block's check refuses (1.12.0).

    const result = this.model.setParam(id, field.key, _js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.UNFILLED_MEDIA, this.breakpoint);
    this.say(this.sfWord(result?.ok === false ? `refused-${result.reason}` : "media-cleared"));
    this.redraw();
  }
  /** Whether a file is on its way into this field. */


  isUploading(field) {
    return [...this.uploads].some(run => run.key === field.key && run.id === (field.blockId ?? this.model.selected) && run.mark === this.model.pageMark);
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
    const run = {
      key: field.key,
      id,
      mark: model.pageMark
    };
    this.uploads.add(run);
    this.say(this.sfWord("upload-busy"));
    this.refresh();
    let answer;

    try {
      answer = await media.upload(file);
    } catch {
      answer = {
        answer: "unavailable",
        reason: "storage-unavailable"
      };
    }

    this.uploads.delete(run);

    if (model.pageMark !== run.mark || model !== this.model && model !== this.main) {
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
      this.say(this.sfWord("upload-failed", {
        vars: {
          reason
        }
      }));
    }

    this.redraw();
  } // ------------------------------------------------------------ overlays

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
        blockSize: `${rect.height + pad * 2}px`
      });
    }; // Typing in a block, or in a field of it (a table's cell), its frame
    // goes: the field's own focus ring says where the person is, as for a
    // paragraph (owner 2026-12-12, 1.12.x remark 1).


    const chosen = this.model.typing || this.fieldFocus ? null : this.blockElement(this.model.selected);
    place(this.querySelector(".sf-editor-chosen"), chosen, 2); // The chosen block is marked on the page: what shows only while it
    // is chosen (a table's empty caption) reads it.

    const marked = this.blockElement(this.model.selected);

    for (const element of this.pageElement?.querySelectorAll("[data-sf-editor-chosen]") ?? []) if (element !== marked) delete element.dataset.sfEditorChosen;

    if (marked && !marked.hasAttribute("data-sf-editor-chosen")) marked.dataset.sfEditorChosen = ""; // The chosen block itself is watched too: its parts (a button) draw
    // after it, and a parameter changes its size where the page keeps its
    // own (owner B11).

    if (this.pageObserver && chosen !== this.watchedChosen) {
      if (this.watchedChosen) this.pageObserver.unobserve(this.watchedChosen);
      this.watchedChosen = chosen;
      if (chosen) this.pageObserver.observe(chosen);
    } // Measured while its parts were still drawing (no height yet): placed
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
    const gutter = this.querySelector(".sf-editor-gutter"); // S4 frame a (owner 2026-12-11): + and the grip stand at the frame of
    // the chosen block, or of the block being typed in; nowhere else.

    if (!this.drag) this.gutterId = this.frameGutter(); // The grip stays where it was pressed while it is held.

    const gutterTarget = this.blockElement(this.gutterId);

    if (gutter) {
      if (!gutterTarget) gutter.hidden = true;else {
        const rect = gutterTarget.getBoundingClientRect();
        gutter.hidden = false; // The gap is the gutter's end margin (a space token). Beside the
        // block's start as before; where the canvas has no room there
        // (a narrow window, a phone) above or below the block, in the
        // gap between blocks -- never over the page's text (1.9.0).

        gutter.style.blockSize = "";
        gutter.removeAttribute("data-sf-editor-stack");
        const width = gutter.offsetWidth;
        const height = gutter.offsetHeight;
        const spot = this.gutterSpot(gutterTarget, box);
        gutter.hidden = !spot; // Where it stands: placed at once, no glide (desk R3); the
        // floating bar keeps off this box.

        this.gutterBox = spot ? this.spotRect(spot, spot.size ?? {
          width,
          height
        }) : null;
        gutter.toggleAttribute("data-sf-editor-stack", Boolean(spot?.stack));
        gutter.style.setProperty("--sf-editor-stack-step", `${height}px`);
        if (spot) Object.assign(gutter.style, {
          insetBlockStart: `${(spot.rail ? spot.rail.level : spot.top) - box.top + canvas.scrollTop}px`,
          insetInlineStart: `${(this.isRtl ? box.right - spot.left - (spot.size?.width ?? width) : spot.left - box.left) + canvas.scrollLeft}px`,
          blockSize: spot?.rail ? `${spot.rail.size}px` : ""
        });
        if (spot?.rail) gutter.dataset.sfEditorRail = "";else delete gutter.dataset.sfEditorRail;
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
    if (!bar || !canvas || !box) return; // While the catalogue is open it is the task at hand: the bar steps aside.

    if (!chosen || this.drag || bar.hidden) {
      bar.style.visibility = "hidden";
      return;
    } // S4 frame a (owner 2026-12-11): the gear stands beside the block's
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
    const beside = this.isRtl ? rect.left - width - gap : rect.right + gap; // Level with the block's first line, as + and the grip (owner
    // 2026-12-12); on a tall block it sticks to the canvas top while the
    // block passes (a rail, CSS sticky: no jerk on scroll).

    const rail = this.railOf(chosen, bar.querySelector(".sf-editor-gear")?.offsetHeight || height, height, box);
    const top = rail.shown;
    const gutter = this.querySelector(".sf-editor-gutter");
    const avoid = gutter && !gutter.hidden && this.gutterBox ? [this.gutterBox] : [];
    const candidates = [{
      left: beside,
      top,
      side: "beside",
      rail
    }, // Not on the text's own line at its end: a second press there, to go on writing, took the gear (1.17.2).
    {
      left: end,
      top: rect.top - height - gap,
      side: "above"
    }, {
      left: end,
      top: rect.bottom + gap,
      side: "below"
    }];
    const size = {
      width,
      height
    };
    const spot = this.freeSpot(candidates, size, box, avoid) ?? this.leastCovered(candidates, size, box, avoid);
    Object.assign(bar.style, {
      visibility: "visible",
      insetBlockStart: `${(spot.rail ? spot.rail.level : spot.top) - box.top + canvas.scrollTop}px`,
      insetInlineStart: `${(this.isRtl ? box.right - spot.left - size.width : spot.left - box.left) + canvas.scrollLeft}px`,
      blockSize: spot.rail ? `${spot.rail.size}px` : ""
    });
    if (spot.rail) bar.dataset.sfEditorRail = "";
    bar.dataset.side = spot.side; // The bar's buttons draw after it, and the page can still settle under
    // it (a block leaving typing, a plate's chip): its width can dip and
    // come back within one frame, which the size watcher never reports, and
    // text can move under it. Checked in the next frame and a moment later:
    // placed again when its width changed or it now covers text, at most
    // twice, so a place with no free side never loops.
    // On a rail the bar is as tall as the block: its gear is what shows.

    const shown = () => bar.dataset.sfEditorRail !== undefined ? bar.querySelector(".sf-editor-gear > *") ?? bar : bar;

    const used = bar.offsetWidth;
    const usedHeight = shown().offsetHeight;

    const check = () => {
      if (!bar.isConnected || bar.style.visibility !== "visible" || retry >= 2) return; // The margin column grows when its buttons draw: placed again when it
      // now ends under the canvas edge (desk return R3, 1.9.0 round 2).

      const now = shown().getBoundingClientRect();
      const edge = canvas.getBoundingClientRect();
      const out = now.bottom > edge.bottom + 0.5 || now.top < edge.top - 0.5;

      if (bar.offsetWidth !== used || shown().offsetHeight !== usedHeight || out || spot.side !== "inside" && this.textRects(now).length) {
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
    const doc = this.ownerDocument; // An icon's ligature, a hidden part and the lock mark are not text.

    const skip = {
      acceptNode: node => node.nodeType === Node.ELEMENT_NODE && node.matches("sf-icon, .sf-icon, [hidden], .sf-editor-lock-mark") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    };
    const walker = doc.createTreeWalker(target, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, skip);
    const range = doc.createRange(); // The topmost line drawn, not the first in the markup: a table's
    // caption comes first and stands under it. The first forty lines.

    let best = null;
    let seen = 0;

    const take = (top, middle) => {
      seen += 1;
      if (!best || top < best.top - 0.5) best = {
        top,
        middle
      };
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
      const first = [...range.getClientRects()].find(rect => rect.width > 0 && rect.height > 0);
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
    return {
      level,
      size,
      shown
    };
  }

  gutterSpot(target, box) {
    const gutter = this.querySelector(".sf-editor-gutter");
    if (!gutter || !target) return null;
    const rect = target.getBoundingClientRect();
    const gap = Number.parseFloat(getComputedStyle(gutter).marginInlineEnd) || 0;
    const width = gutter.offsetWidth;
    const height = gutter.firstElementChild?.offsetHeight || gutter.offsetHeight;
    const startX = this.isRtl ? rect.right : rect.left - width;
    const atStart = this.isRtl ? rect.right + gap : rect.left - width - gap; // Beside the block, level with its first line, as the gear on its
    // end: one level for all three buttons (owner 2026-12-12: icons are
    // text-sized, so an icon and the first line share one line). On a
    // tall block they stick to the canvas top while the block passes.

    const rail = this.railOf(target, height, height, box);
    const level = rail.shown;
    const gear = this.querySelector(".sf-editor-gear")?.offsetWidth || width / 2;
    const atEnd = this.isRtl ? rect.left - gap - gear - gap - width : rect.right + gap + gear + gap; // Never into a block standing beside this one (the next column): its
    // gutter there would cover the column before it, and a pointer on its
    // way to the second column would take the first's (owner B3).

    const beside = [];

    for (const other of this.pageElement?.querySelectorAll(`[${ID}]`) ?? []) {
      if (other === target || other.contains(target) || target.contains(other)) continue;
      const r = other.getBoundingClientRect();
      if (!r.width || r.bottom <= rect.top || r.top >= rect.bottom) continue;
      if (r.right <= rect.left + 0.5 || r.left >= rect.right - 0.5) beside.push(r);
    } // No room at its start (a column beside another): at its end, after
    // the gear, on the same line; else in the narrow gap at its start,
    // one under the other, + on the first line (owner 2026-12-12) --
    // above or below only where none of these has room.


    const button = gutter.querySelector(".sf-icon-button")?.offsetWidth || width / 2;
    const inner = Number.parseFloat(getComputedStyle(gutter).columnGap) || 0;
    const stackSize = {
      width: button,
      height: height * 2 + inner
    };
    const stackRail = this.railOf(target, height, stackSize.height, box);
    return this.freeSpot([{
      left: atStart,
      top: level,
      rail
    }, {
      left: atEnd,
      top: level,
      rail
    }, {
      left: this.isRtl ? rect.right + gap : rect.left - button - gap,
      top: stackRail.shown,
      rail: stackRail,
      stack: true,
      size: stackSize
    }, {
      left: startX + (this.isRtl ? -width : width),
      top: rect.top - height - gap
    }, {
      left: startX + (this.isRtl ? -width : width),
      top: rect.bottom + gap
    }], {
      width,
      height
    }, box, beside);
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
      if (![a.display, b.display].every(d => d === "block" || d === "flex" || d === "grid" || d === "flow-root") || a.position === "absolute" || b.position === "absolute") continue;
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
      if (avoid.some(other => rect.left < other.right && other.left < rect.right && rect.top < other.bottom && other.top < rect.bottom)) continue;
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
      const covered = this.textRects(rect).reduce((sum, text) => sum + (Math.min(text.right, rect.right) - Math.max(text.left, rect.left)) * (Math.min(text.bottom, rect.bottom) - Math.max(text.top, rect.top)), 0) + (avoid.some(other => rect.left < other.right && other.left < rect.right && rect.top < other.bottom && other.top < rect.bottom) ? 1e6 : 0);
      if (!best || covered < best.covered) best = {
        candidate,
        covered
      };
    }

    return best?.candidate ?? candidates[0];
  }

  spotRect({
    left,
    top
  }, {
    width,
    height
  }) {
    return {
      left,
      top,
      right: left + width,
      bottom: top + height
    };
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
    this.watchedToolbar = bar; // Placed in the next frame, as the page's observer does: placing the bar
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
      if (at && this.model.choosable(at.node)) return {
        element: this.blockElement(at.node.id) ?? element,
        id: at.node.id
      };
      element = element.parentElement?.closest(`[${ID}]`);
    }

    return null;
  }

  onPointerMove(event) {
    if (this.drag) return;
    this.pointerAt = {
      x: event.clientX,
      y: event.clientY
    };
    if (!this.pageElement?.contains(event.target) && !event.target.closest?.(".sf-editor-gutter")) return;
    if (event.target.closest?.(".sf-editor-gutter")) return;
    const block = this.blockAt(event.target);
    const id = block?.id ?? "";
    if (id === this.hoverId) return; // S4 frame a: hover draws only the block's outline; + and the grip
    // stay at the chosen block's frame.

    this.hoverId = id;
    this.placeOverlays();
  } // ------------------------------------------------------------ pressing on the page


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
      const pressed = empty.dataset.sfEditorStart === undefined ? null : this.canvasRect(empty); // An empty section or column: a press gives a paragraph at once
      // (S3 start line); a named place (a picture) offers its catalogue.

      if (empty.dataset.sfEditorStart === "page") this.run(this.model.startPage(), "inserted-text");else if (empty.dataset.sfEditorStart !== undefined) this.insertChoice({
        type: "content.paragraph"
      }, place);else this.openCatalogue(empty, place, "plus");
      const line = pressed && this.model.typing?.id;
      this.startLine = line ? {
        id: line,
        rect: pressed
      } : null;
      return;
    } // S4 (owner 2026-12-11, as in Figma): the first press chooses the
    // outermost content block, each next press goes one level deeper; a
    // press on the chosen block, on the one being typed in, or a double
    // press puts the caret at once.
    // An empty line has nothing to choose: a press on it types (S3 start line).


    const direct = id => presses > 1 || id === this.model.selected || TEXT_TAGS.has(this.model.textNode(id)?.type) && !this.blockElement(id)?.textContent.trim(); // A part's control drawn outside the part (a tab's button): the
    // press chooses that part at once, its bar shows (in-place actions:
    // the person looks at the tab, not at the tabs); the tabs runtime
    // shows its panel on the click. A press on the chosen one types.


    const handle = event.target.closest?.(`[${HANDLE}]`);
    const handled = handle && this.pageElement?.contains(handle) ? handle.getAttribute(HANDLE) : "";

    if (handled && this.model.node(handled) && !this.model.lockOf(handled)) {
      if (handled !== this.model.selected) {
        event.preventDefault();
        this.choose(handled);
        this.canvasElement?.focus({
          preventScroll: true
        });
        return;
      } // The chosen part's control pressed beside its name: the caret goes in the name.


      if (!event.target.closest?.("[data-sf-editor-field]")) {
        const title = this.model.itemOf(handled)?.titleField;

        if (title) {
          event.preventDefault();
          this.focusField(handled, title, "end");
        }

        return;
      }
    } // A field typed in place (a table cell, code, a list item's text): on
    // its chosen block the browser puts the caret and focus keeps it.


    const field = event.target.closest?.("[data-sf-editor-field]");

    if (field) {
      const owner = field.dataset.sfEditorOwner;
      if (direct(owner) || this.fieldFocus?.id === owner) return;
      event.preventDefault();
      this.choose(this.model.pressTarget(owner) ?? owner);
      this.canvasElement?.focus({
        preventScroll: true
      });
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
    if (event.target.closest?.("a") && !(event.metaKey || event.ctrlKey)) event.preventDefault(); // A press on another part that can be edited makes it the one edited.

    if (lock === "part") {
      const part = this.model.partAt(rawId);

      if (this.model === this.main && part && !this.main.partRefusal(part)) {
        event.preventDefault();
        const block = this.blockAt(raw);
        this.switchPart(part.id);
        this.afterDraw(() => this.choose(block?.id && !this.model.lockOf(block.id) ? block.id : null));
        this.canvasElement?.focus({
          preventScroll: true
        });
        return;
      }
    }

    if (lock) {
      event.preventDefault();
      const block = this.blockAt(raw);
      this.choose(block?.id ?? null); // The keys go to the canvas, where a refused ⌫ is said, not to the
      // browser (WebKit's ⌫ on the body goes back in history).

      this.canvasElement?.focus({
        preventScroll: true
      });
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
      this.canvasElement?.focus({
        preventScroll: true
      });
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
    const block = press; // A site block's instance is closed: its texts are typed in place.
    // A press on the chosen instance away from its texts types in the
    // nearest one (G-40); the first press only chooses it.

    if (block && block.id === this.model.selected && this.typeInInstance(block.id, {
      x: event.clientX,
      y: event.clientY
    })) return;
    this.choose(block?.id ?? null);
    this.canvasElement?.focus({
      preventScroll: true
    });
  }
  /** An element's rect in the canvas's content, which a scroll does not move. */


  canvasRect(element) {
    const canvas = this.canvasElement;
    const box = canvas.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    const x = canvas.scrollLeft - box.left;
    const y = canvas.scrollTop - box.top;
    return {
      left: rect.left + x,
      right: rect.right + x,
      top: rect.top + y,
      bottom: rect.bottom + y
    };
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
    if (!(0,_js_geometry_mjs__WEBPACK_IMPORTED_MODULE_8__.holdsPoint)(start.rect, event.clientX - box.left + canvas.scrollLeft, event.clientY - box.top + canvas.scrollTop)) return false; // A press on the editor's own buttons, on the line itself or on another block is theirs.

    const over = event.target.closest?.(`[${ID}]`);
    const line = this.blockElement(start.id);
    if (event.target.closest?.("button, .sf-editor-gutter, .sf-editor-toolbar, .sf-editor-itembar, .sf-editor-tablebar, .sf-editor-empty")) return false;
    if (line && over && !over.contains(line)) return false;
    if (line?.contains(event.target)) return false;
    event.preventDefault(); // Not drawn yet: the draw puts the caret in it (run).

    if (!line || this.model.typing?.id === start.id && this.sessionId === start.id && this.session) return true;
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
      field.focus({
        preventScroll: true
      });
      setCaret(field, caretAt(this.ownerDocument, field, event.clientX, event.clientY));
      return;
    }

    if (active?.isContentEditable && this.pageElement.contains(active) && (active === event.target || active.contains(event.target))) return;
    this.onPagePointerDown({
      button: 0,
      detail: 2,
      target: event.target,
      clientX: event.clientX,
      clientY: event.clientY,
      metaKey: event.metaKey,
      ctrlKey: event.ctrlKey,
      shiftKey: event.shiftKey,
      altKey: event.altKey,
      preventDefault: () => event.preventDefault()
    });
  }
  /** The drawn text parts of a site block's instance: the elements of its composed texts. */


  instanceTexts(id) {
    const node = this.model.node(id);
    if (!node || !(0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.isComposed)(this.model.manifestOf(node.type))) return [];
    const element = this.blockElement(id);
    if (!element) return [];
    return [...element.querySelectorAll(`[${ID}^="${cssEscape(id)}:"]`)].filter(part => TEXT_TAGS.has(this.model.textNode(part.getAttribute(ID))?.type));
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
    this.lockNote = {
      lock,
      x: event.clientX,
      y: event.clientY,
      text: this.lockText(lock)
    };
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
    this.model.select(id); // The chosen block's gutter stands beside it, so its grip and + are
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
    this.sfEmit("select", {
      ids: id ? [id] : []
    });
  } // ------------------------------------------------------------ fields typed in place (block standard, E1-E3)

  /** The element a block's own text is typed in: its marked content field when it draws one, else the block. */


  textElement(id) {
    const block = this.blockElement(id);
    if (!block) return null;
    const own = [...block.querySelectorAll(`[${_js_fields_mjs__WEBPACK_IMPORTED_MODULE_10__.FIELD_MARK}="content"]`)].find(element => element.closest(`[${ID}]`) === block);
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
    if (!page || this.model.readOnly || this.renderRefused) return; // A field inside a part's control drawn outside the part (a tab's
    // name in its button, core.runtime 1.89.0) belongs to that part.

    const ownerOf = element => {
      const block = element.closest(`[${ID}]`);
      const handle = element.closest(`[${HANDLE}]`);
      if (handle && (!block || block.contains(handle))) return handle.getAttribute(HANDLE) ?? "";
      return block?.getAttribute(ID) ?? "";
    };

    const usable = id => id && this.model.place(id) && !this.model.lockOf(id) && !this.model.isForeign(id) && !this.unfinished?.includes(id) && !this.unpreviewed?.includes(id);

    const wire = (element, id, path, plain, label) => {
      element.contentEditable = plain ? "plaintext-only" : "true";
      element.dataset.sfEditorField = path;
      element.dataset.sfEditorOwner = id;
      element.setAttribute("role", "textbox");
      if (label) element.setAttribute("aria-label", label);
      element.spellcheck = !plain;
    };

    for (const element of page.querySelectorAll(`[${_js_fields_mjs__WEBPACK_IMPORTED_MODULE_10__.FIELD_MARK}]`)) {
      const id = ownerOf(element);
      const path = element.getAttribute(_js_fields_mjs__WEBPACK_IMPORTED_MODULE_10__.FIELD_MARK);
      if (!usable(id)) continue;
      const at = this.model.fieldAt(id, path);
      if (!at || at.kind !== "text-run") continue; // The block's own text keeps its typing session (Enter splits, Markdown shortcuts, the inline toolbar).

      if (path === "content" && this.model.typesOnCanvas(id)) continue; // A drawn text (a formula) is typed where the canvas shows its source: the editor's
      // own drawing of it when the site has no renderer; beside the host's drawing otherwise.

      if (at.field.constraints?.view === "drawn" && !element.closest("[data-sf-editor-drawn]")) continue;
      const plain = at.field.constraints?.inline === "plain";
      wire(element, id, path, plain, this.fieldLabel(id, at.field));
      if (plain && at.field.constraints?.enter === "newline") element.setAttribute("aria-multiline", "true");
    }

    for (const table of page.querySelectorAll(`[${_js_fields_mjs__WEBPACK_IMPORTED_MODULE_10__.TABLE_MARK}]`)) {
      const id = ownerOf(table);
      const key = table.getAttribute(_js_fields_mjs__WEBPACK_IMPORTED_MODULE_10__.TABLE_MARK);
      if (!usable(id) || this.model.fieldAt(id, key)?.kind !== "table" || !table.rows) continue;
      const plain = this.model.fieldAt(id, key).field.constraints?.cell?.inline === "plain";
      [...table.rows].forEach((row, r) => [...row.cells].forEach((cell, c) => {
        wire(cell, id, `${key}.${r}.${c}`, plain, this.sfWord("table-cell", {
          vars: {
            row: r + 1,
            column: c + 1
          }
        }));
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
      const active = this.ownerDocument.activeElement; // The highlighter's first pass over a code block that was empty
      // moves its <pre> into its own frame, and the field loses the
      // focus to the page (desk return R3): it gets it back, caret kept.

      const focused = Boolean(active) && active !== this.ownerDocument.body;
      if (focused && active.closest?.("[data-sf-editor-field]") !== typed.element) return;
      const at = (0,_js_caret_mjs__WEBPACK_IMPORTED_MODULE_3__.caretBack)(typed, {
        now: performance.now(),
        at: this.fieldCaret()?.at ?? "end",
        text: typed.element.textContent,
        focused
      });
      if (at === null) return;
      if (!focused) typed.element.focus({
        preventScroll: true
      });
      setCaret(typed.element, at);
    });
    this.fieldCaretWatch.observe(this.pageElement, {
      childList: true,
      subtree: true,
      characterData: true
    });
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

    this.fieldTyped = {
      phase: "typing",
      element,
      rest: (0,_js_caret_mjs__WEBPACK_IMPORTED_MODULE_3__.restOf)(inputType, before, after),
      until: performance.now() + _js_caret_mjs__WEBPACK_IMPORTED_MODULE_3__.CARET_HOLD
    };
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
      at = (0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.textOffset)(active, range.startContainer, range.startOffset);
    }

    return {
      id: active.dataset.sfEditorOwner,
      path: active.dataset.sfEditorField,
      at
    };
  }
  /** Puts the caret in a field typed in place, by its block and path. */


  focusField(id, path, at = "end") {
    const element = [...(this.pageElement?.querySelectorAll("[data-sf-editor-field]") ?? [])].find(entry => entry.dataset.sfEditorOwner === id && entry.dataset.sfEditorField === path);
    if (!element) return false;
    element.focus({
      preventScroll: true
    });
    setCaret(element, at);
    return true;
  }
  /**
   * The caret in a block's first field typed in place; false when it draws
   * none. A table's first cell comes before its caption (owner remark 7,
   * 2026-12-12: what was typed after /таблица went into the caption).
   */


  focusFirstField(id) {
    const own = [...(this.pageElement?.querySelectorAll("[data-sf-editor-field]") ?? [])].filter(entry => entry.dataset.sfEditorOwner === id);
    const element = own.find(entry => /\.\d+\.\d+$/u.test(entry.dataset.sfEditorField)) ?? own[0];
    if (!element) return false;
    element.focus({
      preventScroll: true
    });
    setCaret(element, "end");
    this.choosePlaceholder(element);
    return true;
  } // ------------------------------------------------------------ parts of a block (in-place actions, 1.13.0)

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
    return item && { ...item,
      axis: this.itemAxis(item)
    };
  }
  /** What stands for a part on the page: its control drawn outside it (a tab's button), else its block. */


  itemElement(id) {
    return id && this.pageElement?.querySelector(`[${HANDLE}="${cssEscape(id)}"]`) || (id ? this.blockElement(id) : null);
  }
  /** The way a collection runs as it is drawn now (1.17.2): cards in a row move left and right, the same cards on a phone up and down. */


  itemAxis(item) {
    return (0,_js_geometry_mjs__WEBPACK_IMPORTED_MODULE_8__.drawnAxis)(item.ids.map(id => this.itemElement(id)?.getBoundingClientRect()), item.axis);
  }
  /** A part's word: the place's own (Вкладка, Шаг), else its block's name. */


  itemNoun(item) {
    const own = item.labelKey ? this.word(item.labelKey) : "";
    return own && own !== item.labelKey ? own : this.typeLabel(item.type);
  }
  /** The key of an action, after its name in the button's title: a row's parts move with Alt+← →, which are the text's while it has the caret, so they are not named then. */


  itemKeyHint(op, item = null) {
    const inline = item?.axis === "inline";
    const back = inline ? this.isRtl ? _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.right : _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.left : _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.up;
    const forward = inline ? this.isRtl ? _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.left : _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.right : _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.down;
    if (inline && (op === "back" || op === "forward") && (this.fieldFocus || this.model.typing)) return "";
    const key = {
      before: _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.itemBefore,
      after: _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.itemAfter,
      back,
      forward,
      rename: _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.rename,
      duplicate: _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.duplicate,
      remove: _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.remove
    }[op];
    return key ? ` (${(0,_js_templates_default_js__WEBPACK_IMPORTED_MODULE_13__.keysText)(key)})` : "";
  }
  /** Alt+arrows along a part's collection (partStep in keymap.mjs): -1 back, 1 forward, 0 for another key. */


  itemStep(event, item) {
    const target = event.target;
    const inText = Boolean(target?.isContentEditable || target?.closest?.("input, textarea"));
    return (0,_js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.partStep)(event, {
      axis: item.axis,
      rtl: this.isRtl,
      inText
    });
  }
  /** An item action's name: an add or a move names its axis («Левее», «Добавить ниже»), a side as the reader sees it; the rest are plain. */


  itemOpWord(op, item) {
    const axial = op === "before" || op === "after" || op === "back" || op === "forward";
    if (!axial) return this.sfWord(`item-${op}`);
    const inline = item?.axis === "inline"; // «Левее» and «Правее» name a side: right to left, back is to the right.

    const side = inline && this.isRtl && (op === "back" || op === "forward") ? op === "back" ? "forward" : "back" : op;
    return this.sfWord(`item-${side}-${inline ? "inline" : "block"}`);
  }
  /** Shift+F10 or the menu key: the focus on the part's bar, its first action that stands. */


  focusItemBar() {
    const bar = this.querySelector(".sf-editor-itembar:not([hidden])");
    const buttons = bar ? [...bar.querySelectorAll("sf-button-icon")].map(host => host.querySelector(":scope > button")).filter(Boolean) : [];
    const first = buttons.find(button => !button.disabled && button.getAttribute("aria-disabled") !== "true") ?? buttons[0];
    if (!first) return false;
    first.focus({
      preventScroll: true
    });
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
    const selection = globalThis.getSelection?.(); // The caret, or a selected range with its direction, as offsets in the
    // cell's text, not nodes (desk returns on 1.16.1): an alignment change
    // redraws the cell and its nodes go.

    const inCell = selection?.rangeCount && cell.contains(selection.anchorNode) && cell.contains(selection.focusNode);
    const at = inCell ? (0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.textOffset)(cell, selection.anchorNode, selection.anchorOffset) : null;
    const to = inCell ? (0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.textOffset)(cell, selection.focusNode, selection.focusOffset) : null; // At a boundary of two runs (plain, bold) one offset is two places: the
    // side each end sat on is kept too, so a letter typed after Escape takes
    // the format it would have taken without the bar (desk return on 1.16.5).

    const sides = inCell ? [leansForward(selection.anchorNode, selection.anchorOffset), leansForward(selection.focusNode, selection.focusOffset)] : null;
    this.tableReturn = { ...this.fieldFocus,
      at,
      to,
      sides
    };
    first.focus({
      preventScroll: true
    });
    return true;
  }
  /** Escape in the table bar: back in the cell, the caret where it stood. */


  onTableBarKey(event) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    const back = this.tableReturn ?? this.fieldFocus;
    const cell = back ? [...(this.pageElement?.querySelectorAll("[data-sf-editor-field]") ?? [])].find(entry => entry.dataset.sfEditorOwner === back.id && entry.dataset.sfEditorField === back.path) : null;
    this.tableReturn = null;
    if (!cell) return;
    cell.focus({
      preventScroll: true
    });
    if (back.at === null || back.at === undefined) return;
    if (back.sides) setTextSelection(cell, back.at, back.to ?? back.at, back.sides);else if (back.to === null || back.to === undefined || back.to === back.at) setCaret(cell, back.at);else setTextSelection(cell, back.at, back.to);
  }
  /** Escape in the part's bar: the part stays chosen and the focus goes back on the canvas. */


  onItemBarKey(event) {
    if (event.key !== "Escape") return;
    const item = this.itemFocus();
    event.preventDefault();
    event.stopPropagation();
    if (item && this.model.selected !== item.id) this.choose(item.id);
    this.canvasElement?.focus({
      preventScroll: true
    });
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
    this.fieldFocus = null; // A plain name the part must have (a tab's: 1 to 120 letters) comes
    // filled, «Вкладка 3», and chosen, so what is typed next replaces it.

    if ((op === "before" || op === "after") && item.titleField && value === undefined) {
      const title = this.model.fieldAt(item.id, item.titleField)?.field;
      const plain = title?.constraints?.inline === "plain";
      if (plain && (title.constraints.required || title.constraints.min_length > 0)) value = {
        [item.titleField]: `${this.itemNoun(item)} ${item.count + 1}`
      };
    }

    const result = this.model.itemAction(item.id, op, value);

    if (!result.ok) {
      const why = result.reason === "required" ? "item-why-min" : result.reason === "edge" ? "item-why-edge" : "item-why-max";
      this.say(`${this.itemOpWord(op, item)}: ${this.sfWord(why, {
        vars: {
          item: noun
        }
      })}`, {
        tone: "error"
      });
      return;
    }

    this.redraw(); // A new part: its name typed at once when it has one, else its first text.

    const made = op === "before" || op === "after" || op === "duplicate" ? result.id ?? this.model.selected : null;
    if (made && item.titleField && op !== "duplicate") this.afterDraw(() => this.focusName(made, item.titleField) || this.model.typing && this.activate(this.model.typing.id, "end"));else if (this.model.typing) {
      const typed = this.model.typing.id;
      this.afterDraw(() => this.activate(this.model.typing?.id ?? typed, "end"));
    } else this.afterDraw(() => {
      this.choose(this.model.selected);
      if (!this.contains(this.ownerDocument.activeElement)) this.canvasElement?.focus({
        preventScroll: true
      });
    });
    this.say(this.sfWord(`item-done-${op}`, {
      vars: {
        item: noun
      }
    }));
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
    const field = item?.kindField ? this.formOf(id).find(entry => entry.key === item.kindField) : null;
    if (!menu || !field?.choiceLabels?.length) return;
    const now = String(field.value ?? field.choiceLabels[0]?.value ?? "");
    menu.entries = field.choiceLabels.map(choice => ({
      id: `item-kind:${choice.value}`,
      text: choice.text,
      icon: String(choice.value) === now ? "check" : "radio_button_unchecked"
    }));
    this.openMenuAt(menu, id, anchor);
  }
  /** The item bar over its part (a tab's bar over its button), never over the page's text. */


  placeItemBar(canvas, box, retry = 0) {
    const bar = this.querySelector(".sf-editor-itembar");
    if (!bar || bar.hidden) return;
    const target = this.itemElement(bar.dataset.for); // The page was drawn or resized after the bar: a row became a column, its names follow.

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
    const candidates = [{
      left: start,
      top: rect.top - height - gap,
      side: "above"
    }, {
      left: end,
      top: rect.top - height - gap,
      side: "above"
    }, {
      left: start,
      top: rect.bottom + gap,
      side: "below"
    }, {
      left: end,
      top: rect.bottom + gap,
      side: "below"
    }];
    if (rect.top < box.top) candidates.unshift({
      left: start,
      top: box.top + gap,
      side: "inside"
    });
    const avoid = [this.querySelector(".sf-editor-tablebar:not([hidden])"), this.querySelector(".sf-editor-toolbar")].filter(entry => entry?.offsetWidth).map(entry => entry.getBoundingClientRect());
    const chosen = this.freeSpot(candidates, {
      width,
      height
    }, box, avoid) ?? this.leastCovered(candidates, {
      width,
      height
    }, box, avoid);
    const spot = { ...chosen,
      top: Math.min(Math.max(chosen.top, box.top + gap), box.bottom - height - gap),
      left: Math.min(Math.max(chosen.left, box.left + gap), box.right - width - gap)
    };
    Object.assign(bar.style, {
      visibility: "visible",
      insetBlockStart: `${spot.top - box.top + canvas.scrollTop}px`,
      insetInlineStart: `${(this.isRtl ? box.right - spot.left - width : spot.left - box.left) + canvas.scrollLeft}px`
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
    let left = inline ? beside : this.isRtl ? rect.right - width : rect.left;
    let top = inline ? rect.top + (rect.height - height) / 2 : rect.bottom + gap; // A row that reaches the canvas edge leaves no room beside its last
    // part: + stands under it at its end, else over it, never on it (1.17.2).

    if (inline && (left < box.left || left + width > box.right)) {
      left = this.isRtl ? rect.left : rect.right - width;
      const spots = [{
        left,
        top: rect.bottom + gap
      }, {
        left,
        top: rect.top - height - gap
      }];
      const avoid = [".sf-editor-itembar", ".sf-editor-toolbar"].map(name => this.querySelector(`.sf-editor-canvas > ${name}`)).filter(bar => bar?.offsetWidth && bar.style.visibility !== "hidden").map(bar => bar.getBoundingClientRect());
      top = (this.freeSpot(spots, {
        width,
        height
      }, box, avoid) ?? spots[0]).top;
    }

    left = Math.min(Math.max(left, box.left), box.right - width);
    top = Math.min(Math.max(top, box.top), box.bottom - height);
    Object.assign(plus.style, {
      visibility: "visible",
      insetBlockStart: `${top - box.top + canvas.scrollTop}px`,
      insetInlineStart: `${(this.isRtl ? box.right - left - width : left - box.left) + canvas.scrollLeft}px`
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
    const value = plain ? element.innerText.replace(/\n$/u, "") : (0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.readInlineDom)(element);
    const written = this.model.setField(id, path, value);
    if (written?.reason === "invalid") this.say(this.sfWord("refused-invalid"), {
      tone: "error"
    });else if (written?.ok === false && written.reason) this.say(this.sfWord(`refused-${written.reason}`), {
      tone: "error"
    });
    this.refresh();
  }
  /** A field takes the caret: its block is the chosen one; a table cell brings the table's bar. */


  onFieldFocus(element) {
    const id = element.dataset.sfEditorOwner;
    const path = element.dataset.sfEditorField;
    this.finishSession(false);
    this.fieldFocus = {
      id,
      path
    };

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

    const insert = text => {
      event.preventDefault();
      const selection = this.ownerDocument.getSelection();
      this.beginFieldTyping(element, "insertText", selection?.rangeCount ? selection.getRangeAt(0) : null);
      this.ownerDocument.execCommand("insertText", false, text);
    }; // A question's name is typed in its <summary>: a space there opens or
    // closes the question instead of typing (in-place actions, 1.13.0).


    if (key === " " && !event.metaKey && !event.ctrlKey && element.closest("summary")) return insert(" ");

    if (key === "Escape") {
      event.preventDefault();
      this.fieldTyped = null;
      element.blur();
      this.fieldFocus = null;
      this.choose(id);
      this.canvasElement?.focus({
        preventScroll: true
      });
      return;
    }

    if (at?.kind === "cell") {
      const [tableKey, row, column] = path.split(".");
      const r = Number(row);
      const c = Number(column);
      const rows = this.model.valueAt(id, tableKey) ?? [];
      const width = Math.max(1, ...rows.map(cells => cells.length));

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
        if (r + 1 >= rows.length) this.tableAction(id, tableKey, "row-after", r, c, `${tableKey}.${r + 1}.${c}`);else this.focusField(id, `${tableKey}.${r + 1}.${c}`, "end");
        return;
      }

      if (key === "Enter") return insert(" "); // The arrows between cells as between blocks (owner 2026-12-12):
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

        this.focusField(id, `${tableKey}.${nr}.${nc}`, back && key === "ArrowLeft" ? "end" : key === "ArrowRight" ? 0 : "end");
        return;
      }

      return;
    }

    if (at?.kind !== "text-run") return;
    const newline = at.field.constraints?.enter === "newline";

    if (key === "Enter") {
      if (newline) return insert("\n");
      event.preventDefault();
      const fields = [...this.pageElement.querySelectorAll("[data-sf-editor-field]")].filter(entry => entry.dataset.sfEditorOwner === id);
      const next = fields[fields.indexOf(element) + 1];

      if (next) {
        next.focus({
          preventScroll: true
        });
        setCaret(next, "end");
      }

      return;
    }

    if (key === "Tab" && newline && !event.shiftKey) return insert("\t"); // ↑ on a field's first line, ↓ on its last: out to the block before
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
        if (this.model.accepts(id, slot, "content.paragraph")) return {
          parent: id,
          slot,
          index: 0
        };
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
    if (!place?.parent) return; // The field is left on purpose: the watch that gives a redrawn code
    // block its focus back must not take it from the new line (desk
    // round 1, R2: Firefox and WebKit lost the typing after code).

    this.fieldTyped = null;
    element.blur();
    this.fieldFocus = null;
    this.insertChoice({
      type: "content.paragraph"
    }, {
      parent: place.parent.id,
      slot: place.slot,
      index: place.index + 1
    });
  }
  /**
   * One edit of a table from its bar or the keys: rows above or below,
   * columns before or after, a row or a column removed. The table's limits
   * say no with a reason in the status line; the caret goes back to a cell.
   */


  tableAction(id, key, op, row, column, focus = null) {
    const result = this.model.editTableField(id, key, {
      op,
      row,
      column
    });

    if (!result?.ok) {
      this.say(this.sfWord(`refused-${result?.reason ?? "unknown"}`), {
        tone: "error"
      });
      return;
    }

    const rows = this.model.valueAt(id, key) ?? [];
    const width = Math.max(1, ...rows.map(cells => cells.length));
    const r = Math.min(rows.length - 1, op === "row-before" ? row : op === "row-after" ? row + 1 : row);
    const c = Math.min(width - 1, op === "column-before" ? column : op === "column-after" ? column + 1 : column);
    this.pendingField = {
      id,
      path: focus ?? `${key}.${Math.max(0, r)}.${Math.max(0, c)}`,
      at: "end"
    };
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
    const cell = focus ? [...(this.pageElement?.querySelectorAll("[data-sf-editor-field]") ?? [])].find(entry => entry.dataset.sfEditorOwner === focus.id && entry.dataset.sfEditorField === focus.path) : null;
    const table = cell?.closest(`[${_js_fields_mjs__WEBPACK_IMPORTED_MODULE_10__.TABLE_MARK}]`);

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
    const candidates = [{
      left: end,
      top: rect.top - height - gap,
      side: "above"
    }, {
      left: start,
      top: rect.top - height - gap,
      side: "above"
    }, {
      left: end,
      top: rect.bottom + gap,
      side: "below"
    }, {
      left: start,
      top: rect.bottom + gap,
      side: "below"
    }, {
      left: this.isRtl ? frame.left - width - gap : frame.right + gap,
      top: Math.max(rect.top, box.top + gap),
      side: "beside"
    }];
    if (rect.top < box.top) candidates.unshift({
      left: end,
      top: box.top + gap,
      side: "inside"
    }); // Last: just inside the canvas's top or bottom edge, over the table's end.

    candidates.push({
      left: end,
      top: box.top + gap,
      side: "inside"
    }, {
      left: end,
      top: box.bottom - height - gap,
      side: "inside"
    });
    const chosen = this.freeSpot(candidates, {
      width,
      height
    }, box, []) ?? this.leastCovered(candidates, {
      width,
      height
    }, box, []); // Never out of the canvas, whichever spot won.

    const spot = { ...chosen,
      top: Math.min(Math.max(chosen.top, box.top + gap), box.bottom - height - gap),
      left: Math.min(Math.max(chosen.left, box.left + gap), box.right - width - gap)
    };
    Object.assign(bar.style, {
      visibility: "visible",
      insetBlockStart: `${spot.top - box.top + canvas.scrollTop}px`,
      insetInlineStart: `${(this.isRtl ? box.right - spot.left - width : spot.left - box.left) + canvas.scrollLeft}px`
    });
    bar.dataset.side = spot.side;
  } // ------------------------------------------------------------ typing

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
    const options = {
      content,
      nodeId: id,
      label: this.typeLabel(this.model.textNode(id)?.type),
      links: true,
      toolbar: "selection"
    };

    try {
      this.session = typeof carrier?.edit === "function" ? carrier.edit(element, options) : (0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.startInlineEdit)(element, options);
    } catch {
      return;
    }

    this.sessionElement = element;
    this.sessionId = id; // A heading being typed stays a heading: the textbox role the inline
    // session gives is not one a heading may take (its editable state says
    // enough); the session puts the attributes back when it ends.

    if (/^H[1-6]$/u.test(element.tagName)) {
      element.removeAttribute("role");
      element.removeAttribute("aria-multiline");
    }

    element.focus({
      preventScroll: true
    });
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

    doc.addEventListener("pointerup", () => setTimeout(put), {
      once: true,
      capture: true
    });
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
    } catch {// the element left the page with its session
    } // The inline session puts the element's first DOM back when it commits
    // and leaves the saved text to its host. The session is already
    // forgotten here, so the listener of its commit does not draw it: the
    // text is drawn from the model in every case (a caller that redraws
    // the whole canvas next only does it twice).


    const content = element?.isConnected ? this.model.textOf(id, "content") : null;
    if (content) element.replaceChildren((0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.renderInlineDom)(element.ownerDocument, content));
  }

  caretOffset() {
    const element = this.sessionElement;
    const selection = this.ownerDocument.getSelection();
    if (!element || !selection?.rangeCount || !element.contains(selection.anchorNode)) return "end";
    const range = selection.getRangeAt(0);
    return (0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.textOffset)(element, range.startContainer, range.startOffset);
  }

  onInlineInput(event) {
    event.stopPropagation();
    const element = event.target;
    if (element !== this.sessionElement) return;
    const id = this.sessionId;
    const content = event.detail?.content ?? (0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.readInlineDom)(element);
    const written = this.model.setText(id, "content", content); // Text the check refuses is not kept; the line says so and the
    // text is drawn from the model again when typing ends.

    if (written?.reason === "invalid") this.say(this.sfWord("refused-invalid"), {
      tone: "error"
    });
    this.refresh();
    const node = this.model.textNode(id);

    if (node?.type === "content.paragraph" && !id.includes(":")) {
      const made = this.model.markdownShortcut(id);

      if (made.ok) {
        this.redraw();
        this.afterDraw(() => this.activate(made.id, 0));
        return;
      } // The shortcut's type is not printed: the line stays text, the status line says why.
      // Said once while the line still starts with it, not on every key.


      if (made.reason === "not-printed" && this.refusedShortcut !== id) this.say(this.sfWord("refused-not-printed"));
      this.refusedShortcut = made.reason === "not-printed" ? id : "";
      this.watchSlash(id, element);
    }

    this.placeOverlays();
  }
  /** / in an empty line opens the catalogue on the Text tab, filtered by what follows the slash. */


  watchSlash(id, element) {
    const words = this.model.textOf(id, "content").filter(entry => entry.type === "text").map(entry => entry.value).join(""); // A name of two words is typed whole («/пустое место», 1.13.0 remark
    // 11): the words may hold spaces; a space that leaves nothing found
    // closes the list, so a slash in running text stays text.

    const match = /^\/(\S[^\n]{0,60})?$/u.exec(words);

    if (!match) {
      if (this.pop?.mode === "slash") this.closeCatalogue();
      return;
    }

    const at = (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.locate)(this.model.doc.root, id);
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
    if (this.pop?.mode !== "slash") this.openCatalogue(element, {
      parent: at.parent.id,
      slot: at.slot,
      index: at.index + 1
    }, "slash", id);
    this.popQuery = query;
    this.popActive = 0;
    this.refresh();
  } // ------------------------------------------------------------ keys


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
    } // The gear's quick fields close on Escape wherever the focus is (S3).


    if (this.quickFor && key === "Escape") {
      event.preventDefault();
      this.closeQuick(true);
      return;
    }

    if (this.hearShortcut(event)) return;
    if (event.target.closest?.(KEY_PANELS)) return; // A table cell: Shift+F10 or the menu key goes into the table's bar.

    const cell = event.target.closest?.("[data-sf-editor-field]");

    if (cell && (key === "ContextMenu" || event.shiftKey && key === "F10") && this.focusTableBar(cell)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    } // A chosen or typed-in part (a tab, a step, a column): Shift+F10 or the
    // menu key goes into its bar.


    const part = this.itemFocus();

    if (part && (key === "ContextMenu" || event.shiftKey && key === "F10") && this.focusItemBar()) {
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
      } // Enter on a site block's instance goes into its first text (G-40).


      if (result.reason === "closed" && this.typeInInstance(id)) return; // Enter on a block typed in its fields (a table, code, a list)
      // puts the caret in its first field, as Enter on a paragraph
      // puts it in the text (S4: a table follows the paragraph's rule).

      if (!result.ok && this.focusFirstField(id)) return; // Enter on an empty box (a section after its variant was chosen)
      // goes down into a line typed in its first empty place (1.13.0,
      // remark 12: the landing built by hand had no way in).

      const inside = !result.ok ? this.firstEmptyPlace(id) : null;
      if (inside) return void this.insertChoice({
        type: "content.paragraph"
      }, inside);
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
    this.shortcutsNamed = named; // The same id on the same element registered again moves the entry.

    this.shortcutStops = _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.ACTIONS.map(({
      name,
      keys,
      word,
      overrides
    }) => registry.register(`editor.${name}`, keys, event => this.runShortcut(name, event), {
      scope: "component",
      element: this,
      label: this.sfWord(word),
      group: this.sfWord("keys-group"),
      when: event => this.takesShortcut(name, event),
      overrides,
      repeat: true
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
    const own = _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.ACTIONS.some(({
      name,
      keys
    }) => (0,_js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.pressed)(event, keys) && this.takesShortcut(name, event));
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
    } // Both side panels closed or opened: a wide screen; elsewhere they are drawers.


    if (name === "panels") return this.layout === "wide";
    if (panel) return false;
    const id = this.model.selected;
    const part = this.itemFocus(); // Alt+arrows move a part along its collection, in a column with Shift while its text has the caret.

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
    if (along) this.onItem(along < 0 ? "back" : "forward");else if (name === "undo" || name === "redo") this.history(name);else if (name === "panels") this.togglePanels();else if (name === "up" || name === "down") this.moveBy(id, name === "up" ? -1 : 1);else if (name === "step-up" || name === "step-down") this.stepMove(id, name === "step-up" ? -1 : 1);else if (name === "duplicate") this.run(this.model.duplicate(id), "duplicated-text");else if (name === "remove") this.run(this.model.remove(id), "removed-text");else if (name === "item-before" || name === "item-after") this.onItem(name.slice("item-".length));else if (name === "rename") this.onItem("rename");else return false;
    return true;
  }
  /** ↑ ↓: the block before or after (the first one when nothing is chosen), brought into view. */


  chooseNeighbour(id, delta) {
    const next = this.model.neighbour(id, delta);
    if (!next) return;
    this.choose(next);
    this.blockElement(next)?.scrollIntoView?.({
      block: "nearest",
      inline: "nearest"
    });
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
      this.canvasElement?.focus({
        preventScroll: true
      });
      return;
    }

    if (id.includes(":")) {
      if (key === "Enter") {
        event.preventDefault();
        event.stopPropagation();
      }

      return;
    }

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key) && !event.shiftKey && !event.altKey && !event.metaKey && !event.ctrlKey && this.crossBlock(id, key)) {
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
      const length = (0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.inlineLength)(this.model.textOf(id, "content"));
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
    } // Into a table: its first cell, or its last one going back (owner
    // 2026-12-12: the arrows pass through a table as through text).


    const cells = [...(this.pageElement?.querySelectorAll("[data-sf-editor-field]") ?? [])].filter(entry => entry.dataset.sfEditorOwner === target && /\.\d+\.\d+$/u.test(entry.dataset.sfEditorField));

    if (cells.length) {
      this.finishSession();
      this.choose(target);
      return this.focusField(target, cells[back ? cells.length - 1 : 0].dataset.sfEditorField, back ? "end" : 0);
    }

    if (this.model.typesOnCanvas(target) && this.textElement(target)) {
      this.activate(target, back ? "end" : 0);
      if (x !== null && (key === "ArrowUp" || key === "ArrowDown")) this.caretAtX(this.textElement(target), x, back);
      this.textElement(target)?.scrollIntoView?.({
        block: "nearest",
        inline: "nearest"
      });
      return true;
    }

    this.finishSession();
    this.choose(target);
    this.canvasElement?.focus({
      preventScroll: true
    });
    this.blockElement(target)?.scrollIntoView?.({
      block: "nearest",
      inline: "nearest"
    });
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

    const visit = node => {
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
    this.redraw(); // After every history step the frame, the floating bar and the gutter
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
      if (result.reason === "edge" && part) this.say(this.sfWord("refused-item-parent", {
        vars: {
          parent: this.typeLabel(at.parent.type)
        }
      }), {
        tone: "error"
      });else if (result) this.say(this.refusalText(result), {
        tone: "error"
      });
      return;
    }

    this.redraw();
    if (typing) this.afterDraw(() => this.activate(this.model.typing?.id ?? id, "end"));
    this.say(this.sfWord("moved-text"));
  }

  run(result, said) {
    if (!result.ok) {
      this.say(this.refusalText(result), {
        tone: "error"
      });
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


  say(text, {
    tone = ""
  } = {}) {
    // While the page cannot be saved, every word in the line says why too.
    const reason = this.main && !this.main.valid ? this.invalidReason : "";
    if (reason && text && !text.includes(reason)) text = `${text} ${reason}`;
    this.notice = text;
    const live = this.querySelector(".sf-editor-live");
    if (!live) return;
    live.textContent = text; // Drop variant 2 (owner 2026-12-04): the line is seen, not only heard. It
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
    } // Seen in the status line under the canvas, never as a box over the
    // page's text (desk return R2, 1.9.0 round 2); the live region above
    // stays for a screen reader only.


    this.noticeShown = {
      text,
      tone: error ? "error" : ""
    };
    this.refresh();
    this.noticeTimer = setTimeout(() => {
      this.noticeShown = null;
      this.refresh();
    }, error ? NOTICE_ERROR_MS : NOTICE_MS);
  } // ------------------------------------------------------------ the catalogue


  catalogue(place) {
    return (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.catalogueAt)(this.model, place, {
      word: key => this.word(key),
      groups: _js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.CATALOGUE_GROUPS
    });
  }
  /** Opens the catalogue at a place: the + between blocks, / in text. */


  openCatalogue(anchor, place, mode, slashId = "") {
    // The + is an sf-button-icon, whose host is display: contents and has
    // no box: the catalogue stands by the button it draws (G-37).
    const rect = boxOf(anchor) ?? {
      left: 0,
      right: 0,
      bottom: 0,
      top: 0
    }; // The one list of sections (1.2.0): between blocks the + opens on the
    // sections, in a text flow and for / on Text, when the place takes some;
    // a place that takes one section only (a named place of media) opens it.

    const wanted = (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.sectionForPlace)(this.model, place, mode);
    const fitting = (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.sectionsOf)(this.catalogue(place).items);
    const section = wanted && fitting.some(entry => entry.id === wanted) ? wanted : fitting.length === 1 ? fitting[0].id : "";
    this.pop = {
      mode,
      place,
      slashId,
      x: rect.left,
      y: rect.bottom + 4,
      above: rect.top - 4,
      section
    };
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
    let {
      x,
      y
    } = this.pop;
    let height = this.pop.height ?? null;
    if (x + box.width > view.innerWidth - margin) x = Math.max(margin, view.innerWidth - margin - box.width); // Below the + when it fits, else above it; when neither fits, the
    // larger room, the list capped to it and scrolled: every option can
    // be reached (G-41).

    const below = view.innerHeight - margin - this.pop.y;
    const above = this.pop.above - margin;
    if (box.height <= below) y = this.pop.y;else if (box.height <= above) y = this.pop.above - box.height;else if (below >= above) {
      y = this.pop.y;
      height = Math.floor(below);
    } else {
      height = Math.floor(above);
      y = this.pop.above - height;
    }
    if (x === this.pop.x && y === this.pop.y && height === (this.pop.height ?? null)) return;
    this.pop = { ...this.pop,
      x,
      y,
      ...(height ? {
        height
      } : {})
    };
    this.refresh();
  }

  closeCatalogue() {
    if (!this.pop) return;
    this.pop = null;
    this.refresh();
  }
  /** The sections the catalogue's place takes, as the library lists them. */


  popSections() {
    return this.pop ? (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.sectionsOf)(this.catalogue(this.pop.place).items) : [];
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
      const found = (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.searchItems)(at.items, this.popQuery, {
        word: key => this.word(key),
        words: key => this.wordsOf(key)
      });
      return (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.sectionsOf)(found, {
        own: true
      }).flatMap(section => section.types.flatMap(type => type.items));
    }

    if (!this.pop.section) return [];
    return (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.sectionsOf)(at.items).find(section => section.id === this.pop.section)?.types.flatMap(type => type.items) ?? [];
  }
  /** The options the keys move over: the sections, or the blocks. */


  popOptions() {
    if (!this.pop) return [];
    if (this.popQuery || this.pop.section) return this.popItems();
    return this.popSections().map(section => ({
      section: section.id
    }));
  }
  /** Opens a section of the catalogue in place («» goes back to the sections). */


  openPopSection(id) {
    if (!this.pop) return;
    this.pop = { ...this.pop,
      section: id
    };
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
      if (option.section) this.openPopSection(option.section);else this.chooseItem(option);
      return true;
    } // Back to the sections: ← or Backspace in an empty search (the + only:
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
    const choice = {
      type: item.type,
      ...(item.variant ? {
        variant: item.variant
      } : {})
    };

    if (pop?.mode === "slash") {
      this.finishSession(false);
      const result = this.model.insertFromSlash(choice, pop.slashId);
      this.remember(item);
      const named = this.nameFirst(result);
      const done = this.run(result, "inserted-text");
      if (named) this.afterDraw(() => this.focusName(named.id, named.title));else if (result.ok) this.typeInInserted({
        line: true
      });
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
    if (named) this.afterDraw(() => this.focusName(named.id, named.title));else if (result.ok) this.typeInInserted();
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

    const first = entry => Object.values(entry.slots ?? {}).find(list => list.length)?.[0] ?? null;

    const part = [node, first(node)].find(entry => entry && this.model.itemOf(entry.id)?.titleField);
    const title = part ? this.model.itemOf(part.id).titleField : null; // A tab comes named («1»): its body is typed first, as before.

    if (!part || title === "label") return false;
    this.model.finishTyping();
    this.model.typing = null;
    this.model.selected = part.id;
    return {
      id: part.id,
      title
    };
  }
  /**
   * After an insert, a block with no typing session of its own (code, a
   * formula, a step's title) gets the caret in its first field typed in
   * place, so what is typed next goes in it (owner remark 7, 2026-12-12:
   * the text typed after /код was lost). A block with no such field keeps
   * the keys on the canvas: the catalogue's item that had the focus is
   * gone (1.12.0 usability pass).
   */


  typeInInserted({
    line = false
  } = {}) {
    if (this.model.typing) return;
    const id = this.model.selected;
    this.afterDraw(() => requestAnimationFrame(() => {
      if (this.model.typing || this.model.selected !== id || this.session) return;
      this.wireFields();
      if (id && this.focusFirstField(id)) return; // An empty box (a section, columns, a card) gets a line in its
      // first empty place that takes text, typed in (owner remark 7,
      // 2026-12-12: what was typed after /секция was lost).

      const inside = id ? this.firstEmptyPlace(id) : null;
      if (inside) return void this.insertChoice({
        type: "content.paragraph"
      }, inside); // A block whose text is a panel field (a button's words) opens its
      // quick fields with the caret in that field: what is typed next
      // names it (owner remark 7, 2026-12-12: /кнопка lost the words).

      if (id && this.namedInPanel(id)) return void this.onGear(id); // A line typed with / goes on below a divider or a gap: the next
      // line is typed in, as after any text (owner remark 7).

      if (line && LINE_BLOCKS.includes(this.model.node(id)?.type)) {
        const place = this.model.place(id);
        if (place?.parent) return void this.insertChoice({
          type: "content.paragraph"
        }, {
          parent: place.parent.id,
          slot: place.slot,
          index: place.index + 1
        });
      }

      if (!this.contains(this.ownerDocument.activeElement)) this.canvasElement?.focus({
        preventScroll: true
      });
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
    if (!this.model.isForeign(id) && this.formOf(id).some(field => field.visibility !== "hidden")) return true;
    if (this.model.variants(id).list.length) return true;
    return Boolean(this.model.rights?.layout && !this.model.manifestOf(node.type)?.composed && this.developerMode);
  }
  /** The gear (S3): its quick fields beside the block; with none, the panel. */


  onGear(id) {
    if (!this.hasSettings(id)) return;
    if (this.quickFor === id) return this.closeQuick(true); // The gear shows while typing too (one state with + and the grip): its
    // press leaves the typing and chooses the block whose fields it opens.

    if (this.model.typing || this.fieldFocus || this.model.selected !== id) this.choose(id);
    const fields = this.quickFields({
      selected: this.model.node(id),
      form: this.model.isForeign(id) ? [] : this.formOf(id)
    }); // On a phone the gear row is not drawn (C170 (4)): the block's fields
    // open in the settings drawer, its first field holding the caret, as
    // the empty picture's press does (desk round 1, R3: /кнопка lost the words).

    if (!fields.length || this.layout === "phone") return this.showSettings();
    this.quickFor = id;
    this.refresh(); // The quick fields are the template's, not the page's: focused once
    // the template has drawn, never held for the next page draw (that
    // put the focus on the gear at a later delete, 1.12.0 usability pass).

    requestAnimationFrame(() => this.querySelector(".sf-editor-quick :is(input, textarea, select, button, [tabindex])")?.focus({
      preventScroll: true
    }));
  }

  closeQuick(focusGear) {
    if (!this.quickFor) return;
    this.quickFor = null;
    this.refresh();
    if (focusGear) requestAnimationFrame(() => this.querySelector(".sf-editor-gear button")?.focus({
      preventScroll: true
    }));
  }
  /**
   * The gear's fields (block standard F5): those the editor manifest marks
   * quick, at most five; a site block's first five exposed parameters.
   * Hidden fields are skipped; none, and the gear opens the panel.
   */


  quickFields(view) {
    const form = (view.form ?? []).filter(field => field.visibility !== "hidden");
    const site = (0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.isComposed)(this.model.manifestOf(view.selected?.type));
    return (site ? form : form.filter(field => field.quick === true)).slice(0, QUICK_MAX);
  }
  /** The catalogue's second step: the chosen block becomes another variant of its type (S3). */


  chooseVariant(id, variantId) {
    this.finishSession(false);
    return this.run(this.model.setVariant(id, variantId), "variant-changed");
  }

  remember(item) {
    this.recent = (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.pushRecent)(this.recent, (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.itemKey)(item));
    this.writePreferences();
  }

  favourite(item) {
    this.favourites = (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.toggleFavourite)(this.favourites, (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.itemKey)(item));
    this.writePreferences();
    this.refresh();
  } // ------------------------------------------------------------ the gutter, the grip and drag

  /** The grip from the keyboard: Enter or Space opens its menu; Alt+arrows move. */


  onGripKey(event, id = this.gutterId) {
    if (!id) return; // ↓ opens the grip's menu as a menu button's (the tool row's arrows
    // are core's roving keys), and so do the menu key and Shift+F10 (C164 (2)).

    const opens = event.key === "Enter" || event.key === " " || event.key === "ArrowDown" && !event.altKey && !event.shiftKey || event.key === "ContextMenu" || event.shiftKey && event.key === "F10";

    if (opens) {
      event.preventDefault();
      event.stopPropagation();
      this.hintUsed();
      this.openGripMenu(id, event.currentTarget);
    } else if ((0,_js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.pressedStep)(event, _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.stepUp, _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.stepDown)) {
      event.preventDefault();
      event.stopPropagation();
      this.stepMove(id, event.key === "ArrowUp" ? -1 : 1);
    } else if ((0,_js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.pressedStep)(event, _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.up, _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.down)) {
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
    this.startDrag(event, {
      kind: "move",
      id: this.gutterId
    });
  }

  onLibraryDown(event, item) {
    if (event.button !== 0) return;
    this.startDrag(event, {
      kind: "new",
      item
    });
  }

  startDrag(event, what) {
    const start = {
      x: event.clientX,
      y: event.clientY
    };
    const doc = this.ownerDocument;
    const pointer = event.pointerId;
    let moving = false;
    const controller = new AbortController();
    const signal = {
      signal: controller.signal
    };

    const move = next => {
      if (!moving && Math.hypot(next.clientX - start.x, next.clientY - start.y) < DRAG_THRESHOLD) return;

      if (!moving) {
        moving = true;
        this.drag = { ...what,
          target: null
        };
        this.finishSession(false);
        this.classList.add("sf-editor-dragging"); // Drop variant 2 (owner 2026-12-04): every place that takes the block is outlined from the start.

        this.drag.allowed = this.allowedSlots(this.drag);
        this.placeOverlays();
      }

      next.preventDefault();
      this.drag.refusal = null;
      this.drag.target = this.dropTarget(next.clientX, next.clientY);
      this.drag.point = {
        x: next.clientX,
        y: next.clientY
      };
      this.placeDropLine();
    };

    const end = last => {
      controller.abort();
      this.classList.remove("sf-editor-dragging", "sf-editor-refused");
      const drag = this.drag;
      this.drag = null;
      this.placeDropLine();

      if (!moving) {
        if (what.kind === "move") this.openGripMenu(what.id, event.target);else this.keysOnCanvas(this.insertChoice({
          type: what.item.type,
          ...(what.item.variant ? {
            variant: what.item.variant
          } : {})
        }, null, what.item));
        return;
      }

      if (last.type === "pointercancel" || !drag?.target) {
        this.placeOverlays(); // Let go where no place takes the block: the line says why nothing moved.

        const why = last.type === "pointercancel" ? "" : this.dropRefusal(drag, last.clientX, last.clientY);
        if (why) this.say(why, {
          tone: "error"
        });
        return;
      }

      this.dropOn(drag, drag.target);
    };

    doc.addEventListener("pointermove", move, signal);
    doc.addEventListener("pointerup", end, signal);
    doc.addEventListener("pointercancel", end, signal); // A drag the browser lost (a window switch): the next move with no button clears it.

    doc.addEventListener("pointermove", next => {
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
      if (!r.height) continue; // In its column first; the start inset beside them (where the
      // grip is held) counts as the column of the nearest by height.

      const off = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      const distance = (y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0) + off * 4;
      if (!best || distance < best.distance) best = {
        child,
        distance
      };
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
      if (place && this.model.accepts(place.parent, place.slot, type) && !this.model.placeLock(place.parent) && this.dropKept({
        place
      })) return {
        place,
        rect: empty.getBoundingClientRect(),
        edge: "inside"
      };
    }

    let block = this.blockAt(under);
    let held = false; // In the gap between two blocks of a section (its own margin or
    // padding) the point is on the section: the drop goes between the
    // block above and below it there, not after the whole section
    // (owner 2026-12-12).

    if (block) block = this.nearestChild(block, x, y) ?? block;

    while (block) {
      const at = (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.locate)(this.model.doc.root, block.id);
      if (!at?.parent) return null;

      if (this.drag.kind === "move" && (block.id === this.drag.id || (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.locate)(this.model.node(this.drag.id), block.id))) {
        block = this.blockAt(block.element.parentElement);
        continue;
      }

      const rect = block.element.getBoundingClientRect();
      const ratio = (x - rect.left) / Math.max(1, rect.width); // Beside (two columns) only on an explicit side target: the
      // block's outer edge band at its middle height. Near its top or
      // bottom the drop goes between blocks, the default (owner
      // 2026-12-12: a paragraph dragged by its grip, the pointer at
      // the start, offered columns instead of a place under another).

      const middle = (y - rect.top) / Math.max(1, rect.height);
      const sideways = this.model.rights.layout && middle > SIDE_BAND && middle < 1 - SIDE_BAND && (ratio < SIDE_ZONE || ratio > 1 - SIDE_ZONE) && rect.width > 160 && !["layout.section", "layout.columns"].includes(at.node.type); // A block inside another (a paragraph in a quote) gives its side to the outer block.

      const besideId = sideways ? this.model.besideTarget(block.id) ?? block.id : null;
      const beside = besideId && besideId !== block.id ? this.blockElement(besideId) : block.element;
      const outer = beside?.getBoundingClientRect();
      const outerRatio = outer ? (x - outer.left) / Math.max(1, outer.width) : 0.5;
      const besideAt = besideId ? (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.locate)(this.model.doc.root, besideId) : null;

      if (besideAt && (outerRatio < SIDE_ZONE || outerRatio > 1 - SIDE_ZONE) && this.model.standsBeside(type) && (this.drag.kind === "move" ? !(0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.locate)(this.model.node(besideId), this.drag.id) : true) && !this.model.placeLock(besideAt.parent.id)) {
        const left = outerRatio < SIDE_ZONE;
        const beside = {
          id: besideId,
          side: left !== this.isRtl ? "left" : "right"
        }; // Beside is an explicit target: the pointer held at the side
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
        } else if (now - this.drag.sideSince >= SIDE_HOLD && this.dropKept({
          beside
        })) return {
          beside,
          rect: outer,
          edge: left ? "start" : "end"
        };

        held = true;
      }

      if (!held && this.drag.sideKey) {
        clearTimeout(this.drag.sideTimer);
        this.drag.sideKey = null;
      }

      held = false;
      const after = y > rect.top + rect.height / 2;
      const place = {
        parent: at.parent.id,
        slot: at.slot,
        index: at.index + (after ? 1 : 0)
      };

      if (this.model.accepts(place.parent, place.slot, type) || this.drag.kind === "move" && this.model.place(this.drag.id)?.parent?.id === place.parent) {
        if (!this.model.placeLock(place.parent) && this.dropKept({
          place
        })) return {
          place,
          rect,
          edge: after ? "after" : "before"
        };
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
        const choice = {
          type: drag.item.type,
          ...(drag.item.variant ? {
            variant: drag.item.variant
          } : {})
        };
        result = target.beside ? this.model.wouldKeep("insertBeside", choice, target.beside.id, target.beside.side) : this.model.wouldKeep("insert", choice, target.place);
      }

      drag.kept.set(key, result);
    }

    const kept = Boolean(result.ok || result.reason === "same"); // The last place refused under the pointer, asked again or cached: said if the drop lands there (no line, nothing moves).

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
    const choice = drag.kind === "move" ? null : {
      type,
      ...(drag.item.variant ? {
        variant: drag.item.variant
      } : {})
    };
    const slots = this.model.slotsFor(type, drag.kind === "move" ? {
      movingId: drag.id
    } : {
      choice
    });
    const out = [];
    const seen = new Set();

    for (const entry of slots) {
      const block = this.blockElement(entry.parent);
      const holder = block ? [...block.querySelectorAll(`[data-sf-composition-slot="${cssEscape(entry.slot)}"]`)].find(candidate => candidate.closest(`[${ID}]`) === block) ?? block : entry.parent === this.model.doc.root.id ? this.pageElement : null;
      if (!holder || seen.has(holder)) continue;
      seen.add(holder);
      out.push({ ...entry,
        element: holder
      });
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
      if (!drag?.allowed?.length || !canvas) layer.replaceChildren();else {
        const box = canvas.getBoundingClientRect();
        const doc = this.ownerDocument;
        const boxes = drag.allowed.map(entry => {
          const rect = entry.element.getBoundingClientRect();
          const outline = doc.createElement("div");
          outline.className = "sf-editor-allowed-place";
          Object.assign(outline.style, {
            insetBlockStart: `${rect.top - box.top + canvas.scrollTop}px`,
            insetInlineStart: `${(this.isRtl ? box.right - rect.right : rect.left - box.left) + canvas.scrollLeft}px`,
            inlineSize: `${rect.width}px`,
            blockSize: `${rect.height}px`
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
    hint.hidden = false; // Beside the pointer, under it, as the prototype; kept inside the window.

    const width = hint.offsetWidth;
    const view = this.ownerDocument.documentElement.clientWidth;
    Object.assign(hint.style, {
      top: `${drag.point.y + 24}px`,
      left: `${Math.max(8, Math.min(drag.point.x + 12, view - width - 8))}px`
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
      Object.assign(line.style, {
        top: `${top}px`,
        left: `${target.edge === "start" ? left - 2 : left + rect.width - 1}px`,
        width: "3px",
        height: `${rect.height}px`
      });
    } else if (target.edge === "inside") {
      Object.assign(line.style, {
        top: `${top}px`,
        left: `${left}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`
      });
    } else {
      Object.assign(line.style, {
        top: `${(target.edge === "after" ? top + rect.height : top) - 1}px`,
        left: `${left}px`,
        width: `${rect.width}px`,
        height: "3px"
      });
    }
  }

  dropOn(drag, target) {
    if (drag.kind === "move") {
      const result = target.beside ? this.model.dropBeside(drag.id, target.beside.id, target.beside.side) : this.model.move(drag.id, target.place); // Let go on its own place: nothing to say.

      if (result.reason === "same") {
        this.placeOverlays();
        return;
      }

      this.run(result, "moved-text");
      return;
    }

    const choice = {
      type: drag.item.type,
      ...(drag.item.variant ? {
        variant: drag.item.variant
      } : {})
    };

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
      if (!this.session) this.canvasElement?.focus({
        preventScroll: true
      });
    });
  } // ------------------------------------------------------------ moving to a place (drop variant 2)

  /** ⌘/Ctrl+Shift+↑↓: the block goes to the next place up or down that takes it, over containers that do not. */


  stepMove(id, delta) {
    const node = this.model.node(id);
    if (!node) return;
    const place = this.model.stepPlace(id, delta);

    if (!place) {
      this.say(this.sfWord(delta < 0 ? "move-none-up" : "move-none-down", {
        vars: {
          type: this.typeLabel(node.type)
        }
      }), {
        tone: "error"
      });
      return;
    }

    const from = this.model.place(id)?.parent?.id;
    const typing = Boolean(this.session);
    this.finishSession(false);
    const result = this.model.move(id, place);

    if (!result.ok) {
      this.say(this.refusalText(result), {
        tone: "error"
      });
      return;
    }

    this.redraw();
    this.afterDraw(() => {
      if (typing) this.activate(id, "end");
      this.blockElement(id)?.scrollIntoView?.({
        block: "nearest",
        inline: "nearest"
      });
      requestAnimationFrame(() => this.placeOverlays());
    });
    this.say(place.parent === from ? this.sfWord("moved-text") : this.sfWord("moved-into", {
      vars: {
        place: this.placeName(place.parent)
      }
    }));
  }
  /** A place's name for a person: the page, or the block's name with its first words. */


  placeName(id) {
    if (!id || id === this.model.doc.root.id) return this.sfWord("path-page");
    const node = this.model.node(id);
    if (!node) return "";
    let words = excerptOf(node);
    if (!words) (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.walk)(node, inner => {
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
    const places = this.model.slotsFor(node.type, {
      movingId: id
    }).map(entry => ({ ...entry,
      name: this.placeName(entry.parent),
      current: entry.parent === at.parent.id && entry.slot === at.slot
    }));
    this.moveTo = {
      id,
      type: node.type,
      places
    };
    this.openPanel("move");
  }

  moveInto(id, place) {
    this.closePanel();
    this.moveTo = null;
    const result = this.model.move(id, {
      parent: place.parent,
      slot: place.slot,
      index: place.size
    });

    if (!result.ok) {
      // Its own place, already the last: nothing to move.
      this.say(result.reason === "same" ? this.sfWord("refused-same") : this.refusalText(result), {
        tone: result.reason === "same" ? "" : "error"
      });
      return;
    }

    this.redraw();
    this.afterDraw(() => {
      this.blockElement(id)?.scrollIntoView?.({
        block: "nearest",
        inline: "nearest"
      });
      this.canvasElement?.focus({
        preventScroll: true
      });
      requestAnimationFrame(() => this.placeOverlays());
    });
    this.say(this.sfWord("moved-into", {
      vars: {
        place: place.name
      }
    }));
  } // ------------------------------------------------------------ panels below 72rem (phone variant 3)

  /** The drawer of a panel: left (Blocks; on a phone the add list or the structure), right (Parameters), move. */


  drawerOf(name) {
    return this.querySelector(`sf-drawer[data-sf-editor-drawer="${name}"]`);
  }

  async openPanel(name, mode = "") {
    if (this.panel && this.panel !== name) this.closePanel();
    this.panel = name;
    this.panelMode = mode;
    if (name === "left" && mode === "structure") this.leftTab = "structure";else if (name === "left" && !mode) this.leftTab = "blocks";
    this.refresh();
    const drawer = await this.defined(() => this.drawerOf(name), "sf-drawer", "open");
    if (!drawer || this.panel !== name) return; // The drawer takes its placement from the render: opened after it.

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
      if (drawer?.openState) drawer.close?.({
        reason: "api"
      });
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
    const items = (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.catalogueAt)(this.model, place, {
      word: key => this.word(key),
      groups: _js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.CATALOGUE_GROUPS
    }).items;
    return _js_templates_default_js__WEBPACK_IMPORTED_MODULE_13__.PHONE_TYPES.map(type => items.find(item => item.type === type)).filter(Boolean);
  }

  phoneInsert(item) {
    const place = this.model.selected ? this.model.placeAfter(this.model.selected) : null;
    this.closePanel();
    const choice = {
      type: item.type,
      ...(item.variant ? {
        variant: item.variant
      } : {})
    };
    this.keysOnCanvas(this.insertChoice(choice, place && this.model.accepts(place.parent, place.slot, item.type) ? place : null, item));
  }
  /** Whether a block can be hidden on the phone (its visibility field) and is. */


  phoneHide(id) {
    const field = id ? this.model.fields(id, _js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.SCREENS.phone).find(entry => entry.key === "hidden" || entry.target === "hidden") : null;
    return {
      field,
      on: field ? field.value === true : false
    };
  }

  togglePhoneHide(id) {
    const {
      field,
      on
    } = this.phoneHide(id);

    if (!field) {
      this.say(this.sfWord("hide-phone-none"), {
        tone: "error"
      });
      return;
    } // Set for the phone only: the wider screens keep their own value.


    const result = this.model.setParam(id, field.key, !on, _js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.SCREENS.phone);

    if (!result.ok) {
      this.say(this.refusalText(result), {
        tone: "error"
      });
      return;
    }

    this.redraw();
    this.say(this.sfWord(on ? "shown-phone-text" : "hidden-phone-text"));
  } // ------------------------------------------------------------ the grip menu


  openGripMenu(id, anchor) {
    this.choose(id);
    const menu = this.querySelector(".sf-editor-menu");
    if (!menu) return;
    const node = this.model.node(id);
    const at = (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.locate)(this.model.doc.root, id);
    const columns = node?.type === "layout.columns"; // On a phone the layout is a tablet's or a computer's (variant 3): seen, off, and said why.

    const phone = this.layout === "phone";
    const wideOnly = phone ? {
      disabled: true,
      caption: this.sfWord("wide-only")
    } : {};
    const entries = [{
      id: "up",
      text: this.sfWord("menu-up"),
      icon: "arrow_upward",
      shortcut: _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.up,
      disabled: !at || at.index === 0
    }, {
      id: "down",
      text: this.sfWord("menu-down"),
      icon: "arrow_downward",
      shortcut: _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.down,
      disabled: !at?.parent || at.index >= at.parent.slots[at.slot].length - 1
    }, {
      id: "move-to",
      text: this.sfWord("move-to"),
      icon: "move_down",
      shortcut: _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.stepDown,
      disabled: !at?.parent
    }, {
      id: "duplicate",
      text: this.sfWord("menu-duplicate"),
      icon: "content_copy",
      shortcut: _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.duplicate
    }, ...(this.model.conversions(id).length ? [{
      id: "convert-to",
      text: this.sfWord("menu-convert"),
      icon: "swap_horiz"
    }] : []), ...(this.model.rights.layout ? [{
      id: "columns",
      text: this.sfWord(columns ? "menu-add-column" : "menu-columns"),
      icon: "view_column",
      disabled: phone || columns && node.slots?.columns?.length >= _js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.MAX_COLUMNS,
      ...wideOnly
    }] : []), ...(this.model.rights.builder && !this.builder ? [{
      id: "build",
      text: this.sfWord((0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.isComposed)(this.model.manifestOf(node?.type)) ? "menu-change-block" : "menu-make-block"),
      icon: "dashboard_customize",
      ...wideOnly
    }] : []), {
      id: "remove",
      text: this.sfWord("menu-remove"),
      icon: "delete",
      danger: true,
      shortcut: _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.remove
    }];
    menu.entries = entries;
    menu.dataset.for = id; // sf-button-icon's host is display: contents: the menu stands by its button.

    const button = anchor?.closest?.("sf-button-icon")?.querySelector(":scope > button, button") ?? anchor;
    menu.openFor?.(button, {
      side: "block-end",
      align: "start"
    });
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
    menu.entries = kinds.map(kind => {
      const manifest = this.model.manifestOf(kind.type);
      return {
        id: `convert:${kind.type}`,
        text: this.typeLabel(kind.type) + (kind.lost ? ` · ${this.sfWord("convert-lossy")}` : ""),
        icon: (manifest ? (0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.catalogueEntry)(manifest)?.icon : null) ?? "text_fields"
      };
    });
    this.openMenuAt(menu, id, anchor);
  }
  /** The second step of a conversion that may lose content: say what goes and ask. */


  askConvert(id, type, anchor) {
    const menu = this.querySelector(".sf-editor-menu");
    const kind = this.model.conversions(id).find(entry => entry.type === type);
    if (!menu || !kind) return;
    const fields = this.model.editorManifest(this.model.node(id)?.type)?.fields ?? []; // A loss is named by the editor's own word for it, else the field's label; a
    // loss with neither is "other fields", never the bare key (desk 1.11.0 R1).

    const losses = [...new Set((kind.entry.losses ?? []).map(loss => {
      const own = this.sfWord(`convert-loss-${loss}`);
      if (own !== `convert-loss-${loss}`) return own;
      const field = fields.find(entry => entry?.key === loss || entry?.target === loss);
      return field?.label_key ? this.word(field.label_key) : this.sfWord("convert-loss-other");
    }))];
    menu.entries = [{
      id: `convert-yes:${type}`,
      text: this.sfWord("convert-confirm", {
        vars: {
          type: this.typeLabel(type),
          losses: losses.join(", ")
        }
      }),
      icon: "warning"
    }, {
      id: "convert-no",
      text: this.sfWord("cancel"),
      icon: "close"
    }];
    this.openMenuAt(menu, id, anchor);
  }

  openMenuAt(menu, id, anchor) {
    menu.dataset.for = id;
    this.convertAnchor = anchor;
    const button = anchor?.closest?.("sf-button-icon, sf-button")?.querySelector(":scope > button, button") ?? anchor;
    menu.openFor?.(button, {
      side: "block-end",
      align: "start"
    });
  }

  convert(id, type, confirmed = false) {
    const kind = this.model.conversions(id).find(entry => entry.type === type);

    if (kind?.lost && !confirmed) {
      const anchor = this.convertAnchor?.isConnected ? this.convertAnchor : this.querySelector(".sf-editor-grip");
      queueMicrotask(() => this.askConvert(id, type, anchor));
      return {
        ok: false,
        reason: "ask"
      };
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
    const themeName = theme?.label ?? theme?.name ?? ""; // Below 72rem (variant 3) the template is here; on a phone also redo and
    // the structure, and the template and the block builder are seen, off,
    // and say they are a tablet's or a computer's.

    const phone = this.layout === "phone";
    const wideOnly = {
      disabled: true,
      caption: this.sfWord("wide-only")
    };
    const template = this.main.hasRegions() && this.main.rights.template && !this.builder && !this.isReadOnly;
    const builder = phone && this.model.rights.builder && !this.builder && !this.isReadOnly;
    const editing = this.model.templateEditing;
    const own = [...(phone && !(this.isReadOnly && !this.main.historyOpen) ? [{
      id: "bar:redo",
      text: this.sfWord("redo-label"),
      icon: "redo",
      shortcut: _js_keymap_mjs__WEBPACK_IMPORTED_MODULE_15__.KEYMAP.redo,
      disabled: !this.model.canRedo
    }] : []), ...(phone ? [{
      id: "bar:structure",
      text: this.sfWord("menu-structure"),
      icon: "account_tree"
    }] : []), ...(template && !editing ? [{
      id: "bar:template",
      text: this.sfWord("template-edit"),
      icon: "web",
      ...(phone ? wideOnly : {})
    }] : []), ...(builder ? [{
      id: "bar:builder",
      text: this.sfWord("menu-builder"),
      icon: "dashboard_customize",
      ...wideOnly
    }] : [])];
    menu.entries = [...own, ...(own.length ? [{
      type: "separator"
    }] : []), {
      id: "bar:help",
      text: this.sfWord("help-label"),
      icon: "help"
    }, {
      id: "bar:output",
      text: this.sfWord("output-open"),
      icon: "data_object"
    }, ...(themeName ? [{
      id: "bar:theme",
      text: this.sfWord("theme-label", {
        vars: {
          name: themeName
        }
      }),
      icon: "palette"
    }] : [])];
    menu.dataset.for = "bar";
    this.barMenuAnchor = anchor;
    const button = anchor?.closest?.("sf-button-icon")?.querySelector(":scope > button, button") ?? anchor;
    menu.openFor?.(button, {
      side: "block-end",
      align: "end"
    });
  }
  /** The deeper steps of a field (a heading's H4–H6) in the editor's menu, under their button. */


  openStepsMenu(field, steps, anchor) {
    const menu = this.querySelector(".sf-editor-menu");
    if (!menu) return;
    const current = String(field.value ?? "");
    menu.entries = steps.map(step => ({
      id: `step:${step.value}`,
      text: step.label,
      current: step.value === current
    }));
    menu.dataset.for = this.model.selected ?? "";
    this.stepsField = field;
    const button = anchor?.querySelector?.(":scope > button, button") ?? anchor;
    menu.openFor?.(button, {
      side: "block-end",
      align: "end"
    });
  }

  onMenuSelect(event) {
    event.stopPropagation();
    const menu = event.currentTarget;
    const id = menu.dataset.for;
    const action = event.detail?.entry?.id ?? event.detail?.id;

    if (typeof action === "string" && action.startsWith("bar:")) {
      const anchor = this.barMenuAnchor;
      queueMicrotask(() => {
        if (action === "bar:redo") this.history("redo");else if (action === "bar:structure") this.openPanel("left", "structure");else if (action === "bar:template") this.toggleTemplate(true);else if (action === "bar:help") this.helpAt(anchor);else if (action === "bar:output") this.openOutput("json");else if (action === "bar:theme") this.showTheme();
      });
      return;
    }

    if (typeof action === "string" && action.startsWith("replace:")) {
      queueMicrotask(() => {
        this.replacePart(action.slice("replace:".length));
        this.canvasElement?.focus({
          preventScroll: true
        });
      });
      return;
    }

    if (typeof action === "string" && action.startsWith("part:")) {
      queueMicrotask(() => {
        this.switchPart(action.slice("part:".length));
        this.canvasElement?.focus({
          preventScroll: true
        });
      });
      return;
    }

    if (typeof action === "string" && action.startsWith("item-kind:")) {
      queueMicrotask(() => {
        this.canvasElement?.focus({
          preventScroll: true
        });
        this.onItem("kind", action.slice("item-kind:".length));
      });
      return;
    }

    if (typeof action === "string" && (action.startsWith("convert:") || action.startsWith("convert-yes:"))) {
      const confirmed = action.startsWith("convert-yes:");
      queueMicrotask(() => {
        if (confirmed) this.canvasElement?.focus({
          preventScroll: true
        });
        this.convert(id, action.slice(action.indexOf(":") + 1), confirmed);
      });
      return;
    }

    if (action === "convert-no") {
      queueMicrotask(() => this.canvasElement?.focus({
        preventScroll: true
      }));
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
      if (!result.ok) this.say(this.sfWord(`refused-${result.reason}`), {
        tone: "error"
      });
      this.redraw();
      return;
    }

    queueMicrotask(() => {
      // The menu closes: the keys (mod+z first) act where a person works, on the canvas.
      if (action !== "build") this.canvasElement?.focus({
        preventScroll: true
      });
      if (action === "up" || action === "down") this.moveBy(id, action === "up" ? -1 : 1);else if (action === "move-to") this.openMoveTo(id);else if (action === "duplicate") this.run(this.model.duplicate(id), "duplicated-text");else if (action === "remove") this.run(this.model.remove(id), "removed-text");else if (action === "columns") {
        const node = this.model.node(id);
        this.run(node?.type === "layout.columns" ? this.model.addColumn(id) : this.model.splitColumns(id), "columns-text");
      } else if (action === "build") this.openBuilder({
        from: id
      });
    });
  } // ------------------------------------------------------------ template, builder, output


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
    return this.sfWord("part-edit", {
      vars: {
        part: this.partName(part)
      }
    });
  }
  /** Where a part comes from, said beside its name (only when the host's port marks it). */


  partOrigin(part) {
    return part?.origin ? this.sfWord(`part-from-${part.origin}`) : "";
  }
  /** What the live region says when a part becomes the one edited. */


  partSaid() {
    const part = this.main.currentPart();
    return this.sfWord("part-on-text", {
      vars: {
        part: this.partName(part)
      }
    });
  }
  /**
   * Makes a part the one edited (owner decision 2026-12-15): the others
   * stay drawn, dimmed and locked; the panel and the bar follow.
   */


  switchPart(id) {
    const part = this.main.parts().find(entry => entry.id === id); // A part from another level the reader may save opens there first (port 1.1.0).

    if (part?.kind === "inherited" && this.partOpenable(part) && this.levelPart?.id !== part.id) return {
      ok: true,
      pending: this.openPart(part)
    };
    const level = this.levelPart; // Leaving a part edited at its level waits for its save's answer: a
    // conflict, a refusal or an unavailable storage keeps it open.

    if (level && level.id !== id && !level.session.settled) {
      this.finishSession(false);
      return {
        ok: true,
        pending: this.leaveLevel(id)
      };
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
  } // ------------------------------------------------------------ parts at their level (port 1.1.0)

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
    const where = this.sfWord(`part-level-${part.origin === "section" ? "section" : "site"}`, {
      vars: {
        part: this.partName(part)
      }
    });
    const why = refused ? this.sfWord("part-open-refused", {
      vars: {
        part: this.partName(part),
        reason: this.reasonText(refused)
      }
    }) : "";
    const who = level.changedBy.length ? this.sfWord("part-changed-by", {
      vars: {
        roles: level.changedBy.join(", ")
      }
    }) : "";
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
    this.say(this.sfWord("part-opening", {
      vars: {
        part: word
      }
    }));
    const opened = await page.openLevel(part.name);

    const refuse = reason => {
      this.levelRefused.set(part.name, reason);
      this.redraw();
      this.say(this.sfWord("part-open-refused", {
        vars: {
          part: word,
          reason: this.reasonText(reason)
        }
      }));
      return {
        ok: false,
        reason
      };
    };

    if (this.documentSession !== page) return {
      ok: false,
      reason: "unknown"
    };
    if (opened.answer !== "applied") return opened.answer === "refused" && opened.reason !== "session-expired" ? refuse(opened.reason ?? "") : this.sayRefused(word, opened.reason);
    if (opened.same) return this.switchPart(part.id);
    const level = opened.session;
    const loaded = await level.load();
    const value = level.valueOf(this.documentLanguage);

    if (loaded.answer !== "applied" || !value || !(0,_js_document_port_mjs__WEBPACK_IMPORTED_MODULE_14__.findArea)(value, part.name)) {
      level.close();
      return loaded.answer === "applied" ? refuse("not-found") : this.sayRefused(word, loaded.reason);
    }

    if (this.documentSession !== page) {
      level.close();
      return {
        ok: false,
        reason: "unknown"
      };
    }

    if (!(await this.closeLevel())) {
      level.close();
      return {
        ok: false,
        reason: "unsaved"
      };
    }

    this.levelPart = {
      id: part.id,
      name: part.name,
      word,
      session: level,
      revision: level.revision,
      pages: level.opened?.pages ?? null
    };
    level.subscribe(() => {
      if (this.levelPart?.session === level) this.requestComponentUpdate?.("state");
    });
    this.finishSession(false);
    const result = this.main.setPart(part.id);

    if (result.ok) {
      this.lockNote = null;
      this.redraw();
      const pages = this.levelPart.pages;
      this.say([this.partSaid(), pages > 1 ? this.sfWord("part-reach", {
        vars: {
          count: pages
        }
      }) : ""].filter(Boolean).join(" "));
    }

    return result;
  }

  sayRefused(word, reason) {
    this.say(this.sfWord("part-open-refused", {
      vars: {
        part: word,
        reason: this.reasonText(reason ?? "")
      }
    }));
    return {
      ok: false,
      reason: reason ?? ""
    };
  }
  /** Saves the part edited at its level now and goes to the part asked for only when nothing is left unsaved. */


  async leaveLevel(id) {
    const level = this.levelPart;
    const saved = level ? await level.session.flush() : true;
    if (this.levelPart !== level) return {
      ok: false,
      reason: "unknown"
    };

    if (!saved) {
      this.say(this.sfWord("part-unsaved", {
        vars: {
          part: level.word
        }
      }));
      this.requestComponentUpdate?.("state");
      return {
        ok: false,
        reason: "unsaved"
      };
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
        this.say(this.sfWord("part-unsaved", {
          vars: {
            part: open.word
          }
        }));
        this.requestComponentUpdate?.("state");
      }

      return false;
    }

    if (this.levelPart !== open) return true;
    this.levelPart = null;
    const moved = level.revision !== open.revision;
    level.close(); // The level's save does not move the page's revision: a load draws the page with it (port 1.1.0).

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
    let part = this.main.parts().find(entry => entry.id === id);
    if (!this.canReplacePart(part)) return {
      ok: false,
      reason: "unknown"
    };
    this.finishSession(false); // The part open at its level is left first: what it holds is saved there, and the page drawn again.

    if (this.levelPart) {
      if (!(await this.closeLevel())) return {
        ok: false,
        reason: "unsaved"
      };
      part = this.main.parts().find(entry => entry.name === part.name);
      if (!this.canReplacePart(part)) return {
        ok: false,
        reason: "unknown"
      };
    }

    const shown = this.documentSession.replaceArea(part.name);
    const value = shown?.[this.documentLanguage];
    if (!value) return {
      ok: false,
      reason: "unknown"
    };
    this.main.setDocument(value, {
      same: true
    });
    this.sent = JSON.stringify(this.main.doc);
    const replaced = this.main.parts().find(entry => entry.name === part.name);
    if (replaced) this.main.setPart(replaced.id);
    this.lockNote = null;
    this.redraw();
    this.say(this.sfWord("part-replaced", {
      vars: {
        part: this.partName(part)
      }
    }));
    return {
      ok: true
    };
  }
  /** The parts in the editor's menu under the bar's part switch. */


  openPartsMenu(anchor) {
    const menu = this.querySelector(".sf-editor-menu");
    if (!menu) return;
    const current = this.main.currentPart();
    menu.entries = this.main.parts().flatMap(part => {
      const refusal = this.main.partRefusal(part);
      const origin = this.partOrigin(part);
      const caption = refusal ? this.partLevel(part) ? this.partMenuCaption(part) : this.lockText(refusal === "rights" ? "part-rights" : refusal) : origin;
      const entry = {
        id: `part:${part.id}`,
        text: this.partName(part),
        current: part.id === current?.id,
        ...(refusal ? {
          disabled: true
        } : {}),
        ...(caption ? {
          caption
        } : {})
      }; // «Replace for this page» is its own command, never what an edit does (port 1.1.0).

      return this.canReplacePart(part) ? [entry, {
        id: `replace:${part.id}`,
        text: this.sfWord("part-replace"),
        caption: this.sfWord("part-replace-caption", {
          vars: {
            part: this.partName(part)
          }
        })
      }] : [entry];
    });
    menu.dataset.for = "parts";
    const button = anchor?.querySelector?.(":scope > button, button") ?? anchor;
    menu.openFor?.(button, {
      side: "block-end",
      align: "start"
    });
  }

  openBuilder({
    from = null,
    type = null
  } = {}) {
    this.finishSession(false);
    const started = this.main.startBuilder({
      from,
      type
    });
    if (!started.ok) return started;
    const builder = started.builder;
    const doc = {
      schema: "simai.composition.document",
      schema_version: 1,
      id: "builder",
      profile: "ui-layout",
      locale: this.main.doc.locale,
      root: {
        id: "builder-root",
        type: "layout.page",
        slots: {
          default: [builder.root]
        }
      }
    };
    this.builder = { ...builder,
      name: type ? this.typeLabel(type) : "",
      diagnostics: []
    };
    this.model = new _js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.EditorModel({
      document: doc,
      types: this.main.types,
      siteBlocks: this.main.siteBlocks,
      renderers: this.main.renderers,
      editorManifests: this.main.editorManifests,
      theme: this.main.theme,
      printedTypes: this.printedTypes,
      printedStrict: this.printedStrict === true
    });
    this.model.select(builder.root.id);
    this.redraw();
    return {
      ok: true
    };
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
    const result = this.main.saveBuilder({ ...session,
      root,
      exposed: session.exposed.filter(entry => (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.locate)(root, entry.path))
    }, {
      name: session.name,
      locale: this.locale
    });

    if (!result.ok) {
      this.builder = { ...session,
        diagnostics: result.diagnostics ?? [{
          code: result.reason
        }]
      };
      this.refresh();
      return;
    }

    this.builderWords = mergeWords(this.builderWords, result.words);
    const detail = {
      manifest: result.manifest,
      words: result.words,
      changes: result.changes
    };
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
    const others = this.builder.exposed.filter(entry => !(entry.path === path && entry.target === target));
    let key = field.target;
    const taken = new Set(others.map(entry => entry.key));

    for (let index = 2; taken.has(key); index += 1) key = `${field.target}_${index}`;

    this.builder.exposed = on ? [...others, {
      key,
      path,
      target
    }] : others;
    this.refresh();
  }

  async outputOf(format) {
    if (format === "json") return JSON.stringify((0,_js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.withoutStarter)(this.main.toJSON()), null, 2);
    if (format === "markdown") return this.main.toMarkdown().map(area => area.markdown).join("\n\n---\n\n");

    if (format === "html") {
      const port = this.sourcePort();
      const result = await this.main.toHTML({
        resolveBinding: port ? port.resolveBinding : undefined
      });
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
    this.outputView = {
      format,
      text: await this.outputOf(format)
    };
    this.refresh();
    await this.updateComplete?.catch?.(() => {});
    if (shown) return;
    const modal = await this.defined(() => this.querySelector(".sf-editor-output"), "sf-modal", "open");
    if (!modal || !this.outputView) return;
    await modal.updateComplete?.catch?.(() => {});
    await new Promise(resolve => requestAnimationFrame(resolve));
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
    await Promise.race([registry?.whenDefined?.(tag), new Promise(resolve => setTimeout(resolve, 5000))]).catch(() => {}); // An element made before its definition is upgraded with it.

    const element = find();
    if (element && typeof element[method] !== "function") registry?.upgrade?.(element);
    return ready();
  } // ------------------------------------------------------------ the panels

  /** The parameter form of the chosen block at the screen being edited. */


  formOf(id) {
    // The Document keeps `hidden`; the panel asks the positive question,
    // «show on this screen», with the value turned over (yes = not hidden).
    return this.model.fields(id, this.breakpoint).map(field => ({ ...field,
      // The block the field was drawn for: a value committed as the
      // field loses the focus to a press on another block goes to its
      // own block, not to the one the press chose (1.13.0, remark 12).
      blockId: id,
      // And the page it was drawn for: Chrome says a field's last change
      // as it is taken away, when the next page may already stand (1.17.2).
      pageMark: this.model.pageMark,
      ...(field.target === "hidden" && field.kind === "toggle" ? {
        shown: true
      } : {}),
      label: field.target === "hidden" && field.kind === "toggle" ? this.sfWord("show-on-screen") : this.word(field.label_key),
      originLabel: this.sfWord(`origin-${field.origin}`),
      choiceLabels: (field.choices ?? []).map(choice => ({
        value: String(choice),
        text: this.choiceWord(field, choice)
      })),
      screensLabel: field.screens.map(key => this.sfWord(`screen-${Object.keys(_js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.SCREENS).find(name => _js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.SCREENS[name] === key) ?? key}`)).join(", ")
    }));
  }
  /** A table's values per column, with their words: an alignment is set in the table bar (core.runtime 1.88.0), a weight in the panel (panelColumns). */


  columnForm(id, entries = this.model.columnValues(id)) {
    return entries.map(entry => ({ ...entry,
      blockId: id,
      pageMark: this.model.pageMark,
      label: this.word(entry.field.label_key),
      help: entry.field.help_key ? this.word(entry.field.help_key) : "",
      choice: Array.isArray(entry.field.choices),
      min: entry.field.constraints?.min,
      max: entry.field.constraints?.max
    }));
  }
  /** One column's value from the panel or the table bar; a refused one is said and the field shows the kept value. */


  onColumnValue(id, key, column, value, element = null) {
    const result = this.model.setColumnValue(id, key, column, value);

    if (!result.ok) {
      const entry = this.model.columnValues(id).find(item => item.key === key);
      const label = entry ? this.word(entry.field.label_key) : key;
      this.say(result.reason === "invalid" ? this.sfWord("refused-invalid-field", {
        vars: {
          field: label
        }
      }) : this.sfWord(`refused-${result.reason}`), {
        tone: "error"
      });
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
    if (field.kind === "toggle") value = value === true || value === "true" || typeof value !== "string" && Boolean(event.detail?.checked ?? element.checked);
    if (field.shown) value = !value;
    if (Array.isArray(value)) value = value[0];
    const result = this.model.setParam(id, field.key, value, this.breakpoint);

    if (!result.ok) {
      // A value the check refuses names its field, and the control shows
      // the kept value again: the redraw alone leaves what was typed,
      // since the value it draws did not change.
      this.say(result.reason === "invalid" ? this.sfWord("refused-invalid-field", {
        vars: {
          field: field.label
        }
      }) : this.sfWord(`refused-${result.reason}`), {
        tone: "error"
      });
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
    this.dropped = {
      id: this.model.selected,
      groups: (0,_js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.refusedClasses)(result.dropped)
    };
    this.redraw();
  }

  setScreen(name) {
    if (!_js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.SCREENS[name]) return;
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
    if (this.closedPanels?.right) this.togglePanels("right");else this.refresh();
    this.afterDraw(() => {
      const panel = this.querySelector(".sf-editor-right");
      panel?.scrollIntoView?.({
        block: "nearest"
      });
      panel?.querySelector(":is(input, textarea, select, button, [tabindex]):not([disabled])")?.focus({
        preventScroll: true
      });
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
      const node = (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.locate)(this.model.toJSON?.().root ?? this.model.doc.root, id)?.node ?? this.model.node(id);
      const text = JSON.stringify(node ?? null, null, 2);
      this.codeCache.set(key, text);
      return text;
    }

    this.codeCache.set(key, null);
    const port = this.sourcePort();
    Promise.resolve(this.model.toHTML({
      resolveBinding: port ? port.resolveBinding : undefined
    })).then(result => {
      const parsed = new DOMParser().parseFromString(`<body>${result?.html ?? ""}</body>`, "text/html");
      const element = parsed.body.querySelector(`[${ID}="${cssEscape(id)}"]`);
      return element ? prettyHtml(element.outerHTML) : this.sfWord("html-none");
    }, () => this.sfWord("html-none")).then(text => {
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

    const rect = boxOf(anchor) ?? {
      bottom: 0,
      right: 0
    };
    const view = this.ownerDocument.defaultView;
    this.helpOpen = {
      y: rect.bottom + 4,
      x: Math.max(8, (view?.innerWidth ?? rect.right) - rect.right)
    };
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
    requestAnimationFrame(() => this.querySelector(id ? ".sf-editor-back button" : `.sf-editor-section-row[data-section] sf-button button`)?.focus({
      preventScroll: true
    }));
  }
  /** The groups a site block may be filed under: the Framework's, in its order. */


  builderGroups() {
    return [..._js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.CATALOGUE_GROUPS];
  } // ------------------------------------------------------------ data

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
    const entry = {
      value: null
    };
    this.dataCache.set(key, entry);
    Promise.resolve().then(() => ask(port)).then(value => {
      entry.value = Array.isArray(value) ? value : [];
    }, () => {
      entry.value = [];
    }).then(() => this.refresh());
    return null;
  }
  /** The fields of a data shape a mapping names: a list shape's item fields, else its own. */


  shapeFields(shape) {
    const entry = _js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__["default"].DATA_SHAPES[shape];
    if (!entry) return [];
    const schema = entry.list ? entry.schema?.properties?.[entry.list]?.items : entry.schema;
    return Object.keys(schema?.properties ?? {});
  }

  listShape(shape) {
    return Boolean(_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__["default"].DATA_SHAPES[shape]?.list);
  }

  onSource(event, entry) {
    event.stopPropagation();
    const ref = String(event.detail?.value ?? event.currentTarget.value ?? "");
    this.model.setSource(this.model.selected, entry.target, Array.isArray(ref) ? ref[0] : ref);
    this.redraw();
  }

  onSetting(event, entry, key, transform = value => value) {
    event.stopPropagation();
    let value = event.detail?.value ?? event.currentTarget.value;
    if (Array.isArray(value)) value = value[0];
    this.model.setSettings(this.model.selected, entry.target, {
      [key]: transform(value)
    });
    this.redraw();
  }

  onMapping(event, entry, field) {
    event.stopPropagation();
    let value = event.detail?.value ?? event.currentTarget.value;
    if (Array.isArray(value)) value = value[0];
    const mapping = { ...(entry.settings.mapping ?? {})
    };
    if (value) mapping[field] = String(value);else delete mapping[field];
    this.model.setSettings(this.model.selected, entry.target, {
      mapping
    });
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
    if (!value || value === "auto") this.dataState.delete(this.model.selected);else this.dataState.set(this.model.selected, String(value));
    this.redraw();
  } // ------------------------------------------------------------ events


  listen() {
    if (this.listening) return;
    this.listening = new AbortController();
    const signal = {
      signal: this.listening.signal
    };
    this.addEventListener("keydown", event => this.onKeydown(event), { ...signal,
      capture: true
    });
    this.addEventListener("pointerdown", event => {
      if (this.pop && !event.target.closest?.(".sf-editor-pop")) this.closeCatalogue();
      if (this.pressStartLine(event)) return;
      if (this.pageElement?.contains(event.target)) this.onPagePointerDown(event);
    }, signal);
    this.addEventListener("dblclick", event => this.onPageDoublePress(event), signal);
    this.addEventListener("pointermove", event => this.onPointerMove(event), { ...signal,
      passive: true
    });
    this.addEventListener("pointerleave", () => {
      if (this.drag) return;
      this.hoverId = "";
      this.placeOverlays();
    }, signal);

    for (const name of INLINE_EVENTS) {
      this.addEventListener(name, event => {
        event.stopPropagation();
        if (name === "sf-editor-inline-input") this.onInlineInput(event);

        if (name === "sf-editor-inline-change" && event.target === this.sessionElement) {
          const element = this.sessionElement;
          const id = this.sessionId;
          this.session = null;
          this.sessionElement = null;
          this.sessionId = "";
          queueMicrotask(() => {
            if (element?.isConnected) element.replaceChildren((0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.renderInlineDom)(element.ownerDocument, this.model.textOf(id, "content")));
            if (this.model.typing?.id === id) this.model.typing = null;
            this.refresh();
          });
        }
      }, signal);
    }

    this.addEventListener("click", event => {
      if (this.pageElement?.contains(event.target) && event.target.closest?.("a")) event.preventDefault();
    }, { ...signal,
      capture: true
    }); // Fields typed in place (the block standard): what is typed goes into the Document by path.

    this.addEventListener("input", event => {
      const element = event.target.closest?.("[data-sf-editor-field]");
      if (!element || !this.pageElement?.contains(element)) return; // Where the caret is after the typing: a page script may draw the
      // field's text again (the Framework's highlighter redraws a code
      // block on every change of its text), and the caret comes back
      // here (desk return R1, 1.10.0).

      this.fieldTyped = {
        phase: "typed",
        element,
        at: this.fieldCaret()?.at ?? "end",
        text: element.textContent,
        until: performance.now() + _js_caret_mjs__WEBPACK_IMPORTED_MODULE_3__.CARET_HOLD
      };
      this.watchFieldCaret();
      this.onFieldInput(element);
    }, { ...signal,
      capture: true
    });
    this.addEventListener("beforeinput", event => {
      const element = event.target.closest?.("[data-sf-editor-field]");
      if (!element || !this.pageElement?.contains(element)) return; // A placeholder word is replaced by the first key wherever the caret stood in it.

      const placeholder = element.hasAttribute("data-sf-composition-placeholder");
      if (placeholder) this.choosePlaceholder(element);
      const selection = this.ownerDocument.getSelection();
      const chosen = selection?.rangeCount ? selection.getRangeAt(0) : null;
      this.beginFieldTyping(element, event.inputType, placeholder ? chosen : event.getTargetRanges?.()[0] ?? chosen);
    }, { ...signal,
      capture: true
    }); // An input method that announces no beforeinput: its text is the person's too.

    this.addEventListener("compositionupdate", event => {
      const typed = this.fieldTyped;
      if (typed?.phase === "typed" && typed.element.contains(event.target)) this.fieldTyped = null;
    }, { ...signal,
      capture: true
    });
    this.addEventListener("focusin", event => {
      const element = event.target.closest?.("[data-sf-editor-field]");
      if (element && this.pageElement?.contains(element)) this.onFieldFocus(element);
    }, signal); // Out of the table bar to anywhere but the bar or a field: the cell is left.

    this.addEventListener("focusout", event => {
      if (!event.target.closest?.(".sf-editor-tablebar") || !this.fieldFocus) return;
      const next = event.relatedTarget;
      if (!next || next.closest?.(".sf-editor-tablebar") || next.closest?.("[data-sf-editor-field]")) return;
      this.fieldFocus = null;
      this.tableReturn = null;
      this.refresh();
      this.placeOverlays();
    }, signal);
    this.addEventListener("focusout", event => {
      const element = event.target.closest?.("[data-sf-editor-field]");
      if (!element || !this.pageElement?.contains(element)) return;
      const next = event.relatedTarget; // Into the table's own bar, or into another field: the place stays.

      if (next?.closest?.(".sf-editor-tablebar") || next?.closest?.("[data-sf-editor-field]")) return;
      this.fieldFocus = null;
      this.refresh();
      this.placeOverlays();
    }, signal); // A form drawn on the page (form.form, 1.2.0) is never sent from the
    // editor: its submit button chooses the block, as any element does.

    this.addEventListener("submit", event => {
      if (this.pageElement?.contains(event.target)) event.preventDefault();
    }, { ...signal,
      capture: true
    });

    const relayout = () => requestAnimationFrame(() => {
      this.placeOverlays();
      this.placeDropLine();
    });

    globalThis.addEventListener("resize", relayout, signal); // No position written while the canvas scrolls (owner 2026-12-12,
    // Framework study sticky-scroll): the frames, + and the grip and the
    // gear ride the scroll in the canvas, and stick by CSS; they are
    // placed again once the scroll ends. A drag's line follows at once.

    let scrollEnd = 0;
    this.addEventListener("scroll", () => {
      if (this.drag) requestAnimationFrame(() => this.placeDropLine());
      clearTimeout(scrollEnd);
      scrollEnd = setTimeout(relayout, 120);
    }, { ...signal,
      capture: true,
      passive: true
    });

    if (this.layout && this.layoutQueries) {
      let was = this.layout;

      const changed = () => {
        if (this.layout === was) return;
        was = this.layout; // A panel open at one layout is a column or another drawer at the next.

        this.closePanel();
        this.refresh();
        this.afterDraw(() => requestAnimationFrame(() => this.placeOverlays()));
      };

      this.layoutQueries.wide.addEventListener?.("change", changed, signal);
      this.layoutQueries.tablet.addEventListener?.("change", changed, signal);
    }
  } // ------------------------------------------------------------ drawing


  templateContext() {
    return {
      component: this,
      rootClass: this.getRootClass?.() ?? ""
    };
  }

  template() {
    return (0,_js_templates_default_js__WEBPACK_IMPORTED_MODULE_13__.renderEditorTemplate)(this);
  }
  /** Everything the template draws, worked out once per render. */


  view() {
    const model = this.model;
    const selected = model.selected ? model.node(model.selected) : null;
    const lock = selected ? model.lockOf(selected.id) : null; // The gear's quick fields close when another block is chosen.

    if (this.quickFor && this.quickFor !== selected?.id) this.quickFor = null;
    const typeManifest = selected ? model.manifestOf(selected.type) : null;
    const data = selected && !lock ? model.dataOf(selected.id) : {
      bindings: [],
      runtime: []
    };
    const libraryAt = this.catalogue(null);
    const libraryItems = this.libraryQuery ? (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.searchItems)(libraryAt.items, this.libraryQuery, {
      word: key => this.word(key),
      words: key => this.wordsOf(key)
    }) : libraryAt.items;
    const sections = (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.sectionsOf)(libraryAt.items);
    const section = sections.some(entry => entry.id === this.librarySection) ? this.librarySection : "";
    const entry = typeManifest ? (0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.catalogueEntry)(typeManifest) : null;
    const manifestGroup = entry?.group;
    const at = selected ? (0,_js_tree_mjs__WEBPACK_IMPORTED_MODULE_9__.locate)(model.doc.root, selected.id) : null;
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
        found: this.libraryQuery ? (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.sectionsOf)(libraryItems, {
          own: true
        }) : [],
        favourites: (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.pick)(libraryAt.items, this.favourites),
        recent: (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.pick)(libraryAt.items, this.recent)
      },
      typeIcon: selected ? entry?.icon ?? (manifestGroup ? (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.groupIcon)(manifestGroup) : "widgets") : "",
      sectionLabel: manifestGroup ? this.word((0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.groupWordKey)(manifestGroup)) : "",
      position: at?.parent ? {
        first: at.index === 0,
        last: at.index >= at.parent.slots[at.slot].length - 1
      } : null,
      pop: this.pop ? { ...this.pop,
        items: this.popItems(),
        sections: this.popSections()
      } : null,
      screens: SCREEN_ORDER.map(name => ({
        value: name,
        label: this.sfWord(`screen-${name}`),
        icon: SCREEN_ICONS[name],
        "icon-only": true
      })),
      states: STATES.map(value => ({
        value,
        label: this.sfWord(`state-${value}`)
      })),
      origins: _js_model_mjs__WEBPACK_IMPORTED_MODULE_6__.ORIGINS,
      hasTemplate: this.main.parts().some(part => part.kind === "template"),
      heading: this.getAttribute("heading") || "",
      caption: this.getAttribute("caption") || "",
      page: this.pageSettings && typeof this.pageSettings === "object" && !Array.isArray(this.pageSettings) ? this.pageSettings : null,
      // Publish and History the storage answers (owner 2026-12-10).
      port: this.documentSession?.element ? {
        publish: this.documentSession.canPublish,
        history: this.documentSession.hasHistory,
        published: this.documentSession.published,
        settled: this.documentSession.settled,
        ...this.portState
      } : null,
      landmarks: Boolean(this.pageLandmarks),
      save: this.saveStatus(),
      readOnly: this.isReadOnly,
      historyOpen: this.isReadOnly && this.main.historyOpen,
      refused: this.renderRefused ?? null,
      tree: this.treeOf(model.doc.root, 0),
      layout: this.layout,
      // Why the page cannot be saved, in sight under the page while it holds (drop variant 2: Save off with a reason).
      invalid: !this.renderRefused && !this.main.valid ? this.invalidReason : ""
    };
  }
  /** The structure as sf-tree entries: a block's name and its words, its children, a lock where it is locked. */


  treeItems(view) {
    const closed = this.treeClosed ?? new Set();
    const selected = view.model.selected;
    const root = {
      children: []
    };
    const parents = [root];

    for (const row of view.tree) {
      const entry = {
        id: row.id,
        label: row.excerpt ? `${row.label} · ${row.excerpt}` : row.label,
        selected: row.id === selected,
        children: [],
        // A locked block says so by its icon; the rest draw no icon, as before.
        ...(row.lock ? {
          "open-icon": "lock",
          "closed-icon": "lock"
        } : {
          icon: false
        })
      };
      parents.length = row.depth + 1;
      (parents[row.depth] ?? root).children.push(entry);
      parents[row.depth + 1] = entry;
    }

    const finish = entry => {
      for (const child of entry.children) finish(child);

      if (entry !== root) {
        if (entry.children.length) entry.open = !closed.has(entry.id);else delete entry.children;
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
    const {
      id,
      open
    } = event.detail ?? {};
    if (!id) return;
    this.treeClosed ??= new Set();
    if (open) this.treeClosed.delete(id);else this.treeClosed.add(id);
  }

  treeOf(node, depth) {
    const rows = [];

    const visit = (current, level) => {
      const choosable = this.model.choosable(current);
      if (choosable) rows.push({
        id: current.id,
        type: current.type,
        label: this.typeLabel(current.type),
        depth: level,
        lock: this.model.lockOf(current.id),
        excerpt: excerptOf(current)
      });

      for (const list of Object.values(current.slots ?? {})) for (const child of list) visit(child, choosable ? level + 1 : level);
    };

    visit(node, depth);
    return rows;
  }

  skeleton(item) {
    return (0,_js_catalogue_mjs__WEBPACK_IMPORTED_MODULE_7__.skeletonOf)(this.model, item);
  }

} // ------------------------------------------------------------ helpers


function format(text, vars) {
  return vars ? String(text).replace(/\{(\w+)\}/gu, (_, key) => String(vars[key] ?? "")) : String(text);
}

function humanize(key) {
  const last = String(key).replace(/^type-[a-z]+-/u, "").split(/[.]/u).pop().replace(/[_-]+/gu, " ");
  return last.charAt(0).toUpperCase() + last.slice(1);
}

function mergeWords(into = {}, add = {}) {
  const out = { ...into
  };

  for (const [locale, words] of Object.entries(add ?? {})) out[locale] = { ...(out[locale] ?? {}),
    ...words
  };

  return out;
}

function cssEscape(value) {
  return globalThis.CSS?.escape ? globalThis.CSS.escape(value) : String(value).replace(/["\\]/gu, "\\$&");
}

function excerptOf(node) {
  const content = node.data?.content ?? node.data?.title ?? node.data?.summary;
  if (!Array.isArray(content)) return "";
  return content.map(entry => entry.value ?? (entry.children ?? []).map(child => child.value).join("")).join("").slice(0, 40);
}
/** Where a press lands in a text element, as an offset of the inline model. */


function caretAt(doc, element, x, y) {
  const point = doc.caretPositionFromPoint?.(x, y);
  const range = point ? {
    node: point.offsetNode,
    offset: point.offset
  } : (() => {
    const legacy = doc.caretRangeFromPoint?.(x, y);
    return legacy ? {
      node: legacy.startContainer,
      offset: legacy.startOffset
    } : null;
  })();
  return range && element.contains(range.node) ? (0,_js_composition_mjs__WEBPACK_IMPORTED_MODULE_2__.textOffset)(element, range.node, range.offset) : "end";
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
    if (left < length || left === length && !forward) return {
      node: last,
      offset: left
    };
    left -= length;
  }

  return last ? {
    node: last,
    offset: last.textContent.length
  } : {
    node: element,
    offset: element.childNodes.length
  };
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
  const [anchorForward, focusForward] = sides ?? [range && Number(anchor) < Number(focus), range && Number(focus) < Number(anchor)];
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

  for (const token of String(markup).split(/(<[^>]+>)/u).filter(part => part.trim())) {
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
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ "d62589d9772e"
(module, __webpack_exports__, __webpack_require__) {

__webpack_require__.a(module, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   PHONE_TYPES: () => (/* binding */ PHONE_TYPES),
/* harmony export */   keyWords: () => (/* binding */ keyWords),
/* harmony export */   keysText: () => (/* binding */ keysText),
/* harmony export */   renderEditorTemplate: () => (/* binding */ renderEditorTemplate)
/* harmony export */ });
/* harmony import */ var lit__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("2a080a730149");
/* harmony import */ var lit_directives_repeat_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("efa66f8927d1");
/* harmony import */ var _default_css__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("87cfda6b7364");
/* harmony import */ var _catalogue_mjs__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("8d9331f1f24f");
/* harmony import */ var _component_kbd_js_shortcut__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("151a293c8c90");
/* harmony import */ var _keymap_mjs__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("2b7dd43de806");
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([lit__WEBPACK_IMPORTED_MODULE_0__, lit_directives_repeat_js__WEBPACK_IMPORTED_MODULE_1__]);
([lit__WEBPACK_IMPORTED_MODULE_0__, lit_directives_repeat_js__WEBPACK_IMPORTED_MODULE_1__] = __webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__);
/* harmony import */ var lit__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(lit__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var lit_directives_repeat_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(lit_directives_repeat_js__WEBPACK_IMPORTED_MODULE_1__);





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

function keysText(value, last) {
  const {
    keys,
    join
  } = (0,_component_kbd_js_shortcut__WEBPACK_IMPORTED_MODULE_4__.shortcutView)(value);
  const texts = keys.map(key => key.text); // A pair of arrows reads as one key: alt+up with "↑↓" is ⌥↑↓ or Alt+↑↓.

  if (last !== undefined && texts.length) texts[texts.length - 1] = last;
  return texts.join(join ? "+" : "");
}
/** The keys the editor's words name, in this platform's marks. */

function keyWords() {
  return {
    alt: keysText(_keymap_mjs__WEBPACK_IMPORTED_MODULE_5__.KEYMAP.up, "").replace(/\+$/u, ""),
    altShift: keysText(_keymap_mjs__WEBPACK_IMPORTED_MODULE_5__.KEYMAP.upTyping, "").replace(/\+$/u, ""),
    undo: keysText(_keymap_mjs__WEBPACK_IMPORTED_MODULE_5__.KEYMAP.undo),
    move: keysText(_keymap_mjs__WEBPACK_IMPORTED_MODULE_5__.KEYMAP.up, "↑↓"),
    moveTyping: keysText(_keymap_mjs__WEBPACK_IMPORTED_MODULE_5__.KEYMAP.upTyping, "↑↓"),
    remove: keysText(_keymap_mjs__WEBPACK_IMPORTED_MODULE_5__.KEYMAP.remove),
    panels: keysText(_keymap_mjs__WEBPACK_IMPORTED_MODULE_5__.KEYMAP.panels)
  };
}
/** The word for each reason a class of «Extra classes» is not taken. */

const REFUSED = {
  modifier_unknown: "modifiers-unknown",
  modifier_invalid: "modifiers-invalid",
  modifier_rules_unavailable: "modifiers-unchecked",
  modifier_limit: "modifiers-limit"
};
function renderEditorTemplate(component) {
  const view = component.view();

  const w = (key, vars) => component.sfWord(key, vars ? {
    vars
  } : undefined);

  const stop = event => {
    if (event.target !== event.currentTarget) event.stopPropagation();
  };

  const layout = view.layout;
  const classes = ["sf-editor", `sf-editor--${layout}`, component.getRootClass?.() ?? "", component.builder ? "sf-editor--builder" : "", view.model.templateEditing ? "sf-editor--template" : "", view.readOnly ? "sf-editor--readonly" : "", layout === "wide" && component.closedPanels?.left ? "sf-editor--left-closed" : "", layout === "wide" && component.closedPanels?.right ? "sf-editor--right-closed" : ""].filter(Boolean).join(" ");
  const wide = layout === "wide";
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class=${classes} @input=${stop} @change=${stop}>
            <div class="sf-editor-top" role="region" aria-label=${component.label || w("label")}>
                ${bar(component, view, w)}
                ${component.builder ? builderBar(component, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                <p id="sf-editor-help" class="sf-editor-visually-hidden">${w("help-text", keyWords())}</p>
                <div class="sf-editor-live" role="status" aria-live="polite"></div>
            </div>
            <div class="sf-editor-body">
                ${wide && !component.closedPanels?.left ? left(component, view, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                <div class="sf-editor-stage">
                    ${view.save?.conflict ? conflictBar(component, view, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                    ${view.refused ? refusedBar(view, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                    <div class="sf-editor-canvas" tabindex="0" role=${view.landmarks ? "group" : "region"} aria-roledescription=${w("canvas-role")}
                         aria-label=${view.landmarks ? lit__WEBPACK_IMPORTED_MODULE_0__.nothing : component.label || w("label")} aria-describedby="sf-editor-help">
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
                                            @click=${event => component.onPlus(event)}></sf-button-icon>
                            <sf-button-icon class="sf-editor-grip" size="1/3" appearance="ghost" scheme="on-surface-variant" icon="drag_indicator"
                                            aria-label=${w("grip-label")} title=${w("grip-label")} aria-haspopup="menu"
                                            @pointerdown=${event => component.onGripDown(event)}
                                            @keydown=${event => component.onGripKey(event)}></sf-button-icon>
                        </div>
                        ${toolbar(component, view, w)}
                        ${tableBar(component, w)}
                        ${layout === "phone" ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-editor-itembar" hidden></div>` : itemBar(component, w)}
                        ${layout === "phone" ? lit__WEBPACK_IMPORTED_MODULE_0__.nothing : itemAppend(component, w)}
                    </div>
                    ${pathBar(component, view, w)}
                    ${layout === "phone" && component.itemFocus() ? itemBar(component, w, {
    docked: true
  }) : layout === "phone" && view.selected && !view.readOnly && !component.builder && !view.model.typing ? phoneActions(component, view, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                </div>
                ${wide && !component.closedPanels?.right ? right(component, view, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            </div>
            ${wide ? lit__WEBPACK_IMPORTED_MODULE_0__.nothing : panelDrawers(component, view, w)}
            ${moveDrawer(component, view, w)}
            <div class="sf-editor-drop-hint" role="presentation" hidden></div>
            ${view.pop ? popover(component, view, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            ${component.helpOpen ? helpPop(component, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            ${component.lockNote ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-editor-lock-note" role="status"
                    style=${`inset-block-start:${component.lockNote.y + 12}px;inset-inline-start:${component.lockNote.x}px`}>
                <sf-icon icon="lock" size="1/3"></sf-icon><span>${component.lockNote.text}</span></div>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            <sf-menu-context class="sf-editor-menu" size="1/2" popup @sf-menu-context-select=${event => component.onMenuSelect(event)}></sf-menu-context>
            <sf-editor-inline></sf-editor-inline>
            ${component.outputView ? outputModal(component, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
        </div>
    `;
}
/** Opens or closes a side panel on a wide screen; ⌘\ or Ctrl+\ does both (1.8.1). */

function panelToggle(component, side, w) {
  const closed = component.closedPanels?.[side] === true;
  const label = w(closed ? `panel-open-${side}` : `panel-close-${side}`);
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button-icon class="sf-editor-panel-toggle" data-side=${side} size="1/2" appearance="ghost" scheme="on-surface-variant"
                    icon=${`${side}_panel_${closed ? "open" : "close"}`} aria-label=${label} title=${`${label} (${keysText(_keymap_mjs__WEBPACK_IMPORTED_MODULE_5__.KEYMAP.panels)})`}
                    aria-pressed=${closed ? "false" : "true"}
                    @click=${() => component.togglePanels(side)}></sf-button-icon>`;
}
/** A host's own controls in a slot of the bar (the page list toggle, the language switch): one row, not two. */


function slotted(component, name) {
  return component.hasSlotContent?.(name) ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-editor-slot" data-slot=${name}>${component.getSlotContent(name)}</div>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing;
}

function bar(component, view, w) {
  const model = view.model;
  const theme = component.main.theme;
  const themeName = theme?.label ?? theme?.name ?? "";
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-bar" role="toolbar" aria-label=${w("bar-label")}>
            <div class="sf-editor-bar-start">
                ${slotted(component, "start")}
                ${view.layout === "wide" ? panelToggle(component, "left", w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${view.layout === "tablet" && !view.readOnly ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button-icon class="sf-editor-panel-open" data-panel="left" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="add_box"
                                aria-label=${w("left-blocks")} title=${w("left-blocks")} aria-haspopup="dialog"
                                @click=${() => component.openPanel("left")}></sf-button-icon>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${view.heading ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-title"><strong class="sf-editor-title-name">${view.heading}</strong>${view.caption ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-title-caption">${view.caption}</span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}</span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${view.readOnly ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-readonly-mark"><sf-icon icon="visibility" size="1/3" aria-hidden="true"></sf-icon><span>${w("read-only")}</span></span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${view.readOnly && !view.historyOpen ? lit__WEBPACK_IMPORTED_MODULE_0__.nothing : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                <sf-button-icon size="1/2" appearance="ghost" scheme="on-surface-variant" icon="undo" aria-label=${w("undo-label")} title=${`${w("undo-label")} (${keysText(_keymap_mjs__WEBPACK_IMPORTED_MODULE_5__.KEYMAP.undo)})`}
                                ?disabled=${!model.canUndo} @click=${() => component.history("undo")}></sf-button-icon>
                <sf-button-icon class="sf-editor-redo" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="redo" aria-label=${w("redo-label")} title=${`${w("redo-label")} (${keysText(_keymap_mjs__WEBPACK_IMPORTED_MODULE_5__.KEYMAP.redo)})`}
                                ?disabled=${!model.canRedo} @click=${() => component.history("redo")}></sf-button-icon>`}
                ${partSwitch(component, view, w)}
            </div>
            <sf-segmented class="sf-editor-screens" size="1/2" appearance="track" plate="raised" aria-label=${w("screen-label")}
                             .items=${view.screens} .value=${component.screenName}
                             @change=${event => {
    event.stopPropagation();
    component.setScreen(event.detail?.value ?? event.currentTarget.value);
  }}></sf-segmented>
            <div class="sf-editor-bar-end">
                ${view.layout === "tablet" ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button-icon class="sf-editor-panel-open" data-panel="right" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="tune"
                                aria-label=${w("right-label")} title=${w("right-label")} aria-haspopup="dialog"
                                @click=${() => component.openPanel("right")}></sf-button-icon>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${slotted(component, "actions")}
                ${view.layout === "wide" ? panelToggle(component, "right", w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                <sf-button-icon class="sf-editor-help-open" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="help"
                                aria-label=${w("help-label")} title=${w("help-label")} aria-haspopup="dialog" aria-expanded=${component.helpOpen ? "true" : "false"}
                                @click=${event => component.toggleHelp(event)}></sf-button-icon>
                <sf-button-icon class="sf-editor-output-open" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="data_object"
                                aria-label=${w("output-open")} title=${w("output-open")} aria-haspopup="dialog"
                                @click=${() => component.openOutput("json")}></sf-button-icon>
                ${themeName ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button-icon class="sf-editor-theme-open" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="palette"
                                aria-label=${w("theme-label", {
    name: themeName
  })} title=${`${w("theme-label", {
    name: themeName
  })}. ${w("theme-read-only")}`}
                                @click=${() => component.showTheme()}></sf-button-icon>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                <sf-button-icon class="sf-editor-bar-more" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="more_vert"
                                aria-label=${w("menu-more")} title=${w("menu-more")} aria-haspopup="menu"
                                @click=${event => component.openBarMenu(event.currentTarget)}></sf-button-icon>
            </div>
        </div>
    `;
} // ------------------------------------------------------------ below 72rem (phone variant 3, owner 2026-12-04)

/** The types a phone adds below the chosen block: the short list of the study's variant 3. */


const PHONE_TYPES = Object.freeze(["content.paragraph", "content.heading", "content.figure", "content.list", "element.button"]);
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
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <sf-drawer class="sf-editor-drawer" data-sf-editor-drawer="left" placement=${adding ? "bottom" : "inline-start"} size="1"
                   heading=${adding ? w("plus-label") : w("left-label")}
                   @sf-drawer-closed=${() => component.panelClosed("left")}>
            <div class="sf-editor-sheet">${component.panel === "left" ? adding ? phoneAdd(component, view, w) : left(component, view, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}</div>
        </sf-drawer>
        <sf-drawer class="sf-editor-drawer" data-sf-editor-drawer="right" placement=${phone ? "bottom" : "inline-end"} size="1"
                   heading=${w("right-label")}
                   @sf-drawer-closed=${() => component.panelClosed("right")}>
            <div class="sf-editor-sheet">${component.panel === "right" ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`${right(component, view, w)}${phone ? phoneLayoutNote(component, view, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}</div>
        </sf-drawer>
    `;
}
/** On a phone, a block whose columns, widths or template are the layout's says where they are changed. */


function phoneLayoutNote(component, view, w) {
  const type = view.selected?.type ?? "";
  return ["layout.columns", "layout.grid", "content.grid", "form.form", "layout.section"].includes(type) ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-editor-note sf-editor-wide-note">${w("phone-layout-note")}</p>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing;
}
/** The short list a phone adds below the chosen block, and where the rest is added. */


function phoneAdd(component, view, w) {
  const items = component.phoneItems();
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-phone-add">
            ${items.map(item => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button size="1/2" appearance="ghost" scheme="on-surface" icon-start=${item.icon} text=${item.typeLabel}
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
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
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
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <sf-drawer class="sf-editor-drawer" data-sf-editor-drawer="move" placement="inline-end" size="1" heading=${w("move-to")}
                   @sf-drawer-closed=${() => component.panelClosed("move")}>
            <div class="sf-editor-sheet">${moving ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                <div class="sf-editor-moves">
                    ${moving.places.map(place => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button size="1/2" appearance=${place.current ? "tonal" : "ghost"} scheme=${place.current ? "primary" : "on-surface"}
                            icon-start=${place.current ? "check" : ""} text=${w("move-to-end", {
    place: place.name
  })} aria-current=${place.current ? "true" : "false"}
                            @click=${() => component.moveInto(moving.id, place)}></sf-button>`)}
                    <p class="sf-editor-note">${w("move-to-note", {
    type: component.typeLabel(moving.type)
  })}</p>
                </div>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}</div>
        </sf-drawer>
    `;
}

function helpPop(component, w) {
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-help-pop" role="dialog" aria-label=${w("help-label")} style=${`inset-block-start:${component.helpOpen.y}px;inset-inline-end:${component.helpOpen.x}px`}>
            <h2 class="sf-editor-help-title">${w("help-title")}</h2>
            <ol class="sf-editor-help-list">
                ${["help-1", "help-2", "help-3"].map(key => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<li>${w(key)}</li>`)}
                <li>${w("help-4", keyWords())}</li>
            </ol>
        </div>
    `;
}

function builderBar(component, w) {
  const builder = component.builder;
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-builder-bar" role="region" aria-label=${w("builder-label")}>
            <sf-icon icon="dashboard_customize" size="1/3"></sf-icon>
            <strong>${w(builder.editing ? "builder-editing" : "builder-new")}</strong>
            <sf-input size="1/2" label=${w("builder-name")} .value=${builder.name ?? ""} ?readonly=${builder.editing}
                      @input=${event => {
    event.stopPropagation();
    builder.name = String(event.currentTarget.value ?? "");
    component.refresh();
  }}></sf-input>
            <sf-dropdown size="1/2" data-sf-role="sf-editor-builder-group" label=${w("builder-group")} .options=${component.builderGroups().map(id => ({
    value: id,
    text: component.word((0,_catalogue_mjs__WEBPACK_IMPORTED_MODULE_3__.groupWordKey)(id))
  }))}
                         .value=${builder.catalogue?.group ?? "marketing"}
                         @change=${event => {
    event.stopPropagation();
    const value = event.detail?.value ?? event.currentTarget.value;
    builder.catalogue = { ...(builder.catalogue ?? {}),
      group: String(Array.isArray(value) ? value[0] : value)
    };
  }}></sf-dropdown>
            <span class="sf-editor-builder-note">${w("builder-note", {
    count: String(builder.exposed.length)
  })}</span>
            ${builder.diagnostics?.length ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-error" role="alert">${w("builder-invalid")}: ${builder.diagnostics.map(entry => entry.message ?? entry.code).join("; ")}</span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            <span class="sf-editor-spacer"></span>
            <sf-button size="1/2" appearance="ghost" scheme="on-surface" text=${w("cancel")} @click=${() => component.closeBuilder()}></sf-button>
            <sf-button size="1/2" scheme="primary" icon-start="save" text=${w(builder.editing ? "builder-save-everywhere" : "builder-save")}
                       ?disabled=${!builder.editing && !String(builder.name ?? "").trim()} @click=${() => component.saveBuilder()}></sf-button>
        </div>
    `;
} // ------------------------------------------------------------ the left panel


function left(component, view, w) {
  // A reader sees the structure only: the library inserts, and nothing is inserted.
  if (view.readOnly) {
    return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
            <aside class="sf-editor-left" aria-label=${w("left-label")}>
                <h2 class="sf-editor-heading sf-editor-left-title">${w("left-structure")}</h2>
                <div class="sf-editor-left-body"><div class="sf-editor-left-list scrollbar-thin scrollbar-flush scrollbar-square">${structure(component, view, w)}</div></div>
            </aside>
        `;
  }

  const tabs = [{
    id: "blocks",
    label: w("left-blocks")
  }, {
    id: "structure",
    label: w("left-structure")
  }];
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <aside class="sf-editor-left" aria-label=${w("left-label")}>
            <h2 class="sf-editor-visually-hidden">${w("left-label")}</h2>
            <sf-tabs type="underline" size="1/2" .items=${tabs} active-index=${component.leftTab === "structure" ? 1 : 0}
                     @sf-tabs-change=${event => {
    event.stopPropagation();
    component.leftTab = event.detail?.selected === "structure" ? "structure" : "blocks";
    component.refresh();
  }}></sf-tabs>
            <div class="sf-editor-left-body">
                ${component.leftTab === "structure" ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-editor-left-list scrollbar-thin scrollbar-flush scrollbar-square">${structure(component, view, w)}</div>` : library(component, view, w)}
            </div>
        </aside>
    `;
}

const heading = (icon, text, id = undefined) => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<h3 class="sf-editor-heading" id=${id ?? lit__WEBPACK_IMPORTED_MODULE_0__.nothing}><sf-icon icon=${icon} size="1/3" aria-hidden="true"></sf-icon><span>${text}</span></h3>`;
/**
 * The library: a search; Favourites and Recent; the sections, each with its
 * icon, word and count, opening in place with «Back»; a type with variants
 * shows them as cards with a picture drawn from each variant's tree. A
 * search lists what it found under the section each belongs to.
 */


function library(component, view, w) {
  const lib = view.library;
  const searching = Boolean(component.libraryQuery);
  const open = !searching && lib.section ? lib.sections.find(section => section.id === lib.section) : null;
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <sf-input class="sf-editor-search" size="1/2" appearance="filled" input-type="search" icon-start="search" placeholder=${w("search-placeholder")}
                  aria-label=${w("search-placeholder")} .value=${component.libraryQuery}
                  @input=${event => {
    event.stopPropagation();
    component.libraryQuery = String(event.currentTarget.value ?? "");
    component.refresh();
  }}></sf-input>
        <div class="sf-editor-left-list scrollbar-thin scrollbar-flush scrollbar-square">
        ${searching ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
            <div class="sf-editor-found" role="region" aria-label=${w("search-results")}>
                ${lib.found.length ? lib.found.map(section => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                    <section class="sf-editor-group" aria-labelledby=${`sf-editor-h-found-${section.id}`}>
                        ${heading(section.icon, component.word(section.labelKey), `sf-editor-h-found-${section.id}`)}
                        ${rows(component, section.types.flatMap(type => type.items), w, {
    note: item => item.variant ? item.typeLabel : ""
  })}
                    </section>`) : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-editor-quiet">${w("nothing-found")}</p>`}
            </div>` : open ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
            <section class="sf-editor-group sf-editor-open-section" aria-labelledby="sf-editor-h-open">
                <div class="sf-editor-back">
                    <sf-button size="1/2" appearance="ghost" scheme="on-surface" icon-start="arrow_back" text-position="start" text=${component.word(open.labelKey)}
                               aria-label=${`${w("back")}: ${component.word(open.labelKey)}`}
                               @click=${() => component.openSection("")}></sf-button>
                </div>
                <h3 id="sf-editor-h-open" class="sf-editor-visually-hidden">${component.word(open.labelKey)}</h3>
                ${open.types.map(type => typeEntry(component, type, w, type.items[0]?.group !== open.id ? w("from-section", {
    name: component.word((0,_catalogue_mjs__WEBPACK_IMPORTED_MODULE_3__.groupWordKey)(type.items[0].group))
  }) : ""))}
            </section>` : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
            <section class="sf-editor-group" aria-labelledby="sf-editor-h-favourites">${heading("star", w("favourites"), "sf-editor-h-favourites")}${lib.favourites.length ? rows(component, lib.favourites, w) : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-editor-hint sf-editor-empty-list">${w("favourites-empty")}</p>`}</section>
            ${lib.recent.length ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<section class="sf-editor-group" aria-labelledby="sf-editor-h-recent">${heading("history", w("recent"), "sf-editor-h-recent")}${rows(component, lib.recent, w)}</section>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            ${component.main.rights.builder && !component.builder ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                <sf-button class="sf-editor-make" size="1/3" appearance="ghost" scheme="on-surface-variant" icon-start="add"
                           text=${w("builder-start")} @click=${() => component.openBuilder({
    from: null
  })}></sf-button>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            <section class="sf-editor-group" aria-labelledby="sf-editor-h-sections">
                ${heading("category", w("sections"), "sf-editor-h-sections")}
                ${lib.sections.length ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<ul class="sf-editor-sections" role="list">${lib.sections.map(section => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                    <li class="sf-editor-section-row" data-section=${section.id} @click=${event => {
    if (event.target.closest?.("sf-button")) return;
    component.openSection(section.id);
  }}>
                        <sf-icon icon=${section.icon} size="1/2" aria-hidden="true"></sf-icon>
                        <sf-button class="sf-editor-section-name" size="1/2" appearance="ghost" scheme="on-surface" text-position="start" overflow="truncate" text=${component.word(section.labelKey)}
                                   aria-label=${w("section-open", {
    name: component.word(section.labelKey),
    count: String(section.count)
  })}
                                   @click=${() => component.openSection(section.id)}></sf-button>
                        <span class="sf-editor-count" aria-hidden="true">${section.count}</span>
                        <sf-icon class="sf-editor-chevron" icon="chevron_right" size="1/2" aria-hidden="true"></sf-icon>
                    </li>`)}</ul>` : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-editor-quiet">${w("nothing-fits")}</p>`}
            </section>
        `}
        <p class="sf-editor-hint sf-editor-library-hint">${w("item-drag-hint")}</p>
        </div>
    `;
}
/** A type in an open section: one row (S3: the variant is chosen after the insert). */


function typeEntry(component, type, w, from = "") {
  return rows(component, type.items, w, from ? {
    note: () => from
  } : {
    note: () => ""
  });
}
/** Library rows: the type's icon, its name (a press inserts it), a note, the star. */


function rows(component, list, w, {
  note = item => item.variant ? item.typeLabel : "",
  favourite = true
} = {}) {
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<ul class="sf-editor-items" role="list">${(0,lit_directives_repeat_js__WEBPACK_IMPORTED_MODULE_1__.repeat)(list, item => `${item.type}#${item.variant ?? ""}`, item => {
    const key = `${item.type}${item.variant ? `#${item.variant}` : ""}`;
    const starred = component.favourites.includes(key);
    const said = [note(item), item.site ? w("site-block") : ""].filter(Boolean).join(" · ");
    return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
            <li class="sf-editor-item" data-item=${key} title=${w("item-drag-hint")}
                @pointerdown=${event => {
      if (event.target.closest?.("sf-button-icon")) return;
      component.onLibraryDown(event, item);
    }}>
                <sf-icon class="sf-editor-item-icon" icon=${item.icon ?? "widgets"} size="1/2" aria-hidden="true"></sf-icon>
                <span class="sf-editor-item-text">
                    <sf-button class="sf-editor-item-name" size="1/2" appearance="ghost" scheme="on-surface" text-position="start" overflow="truncate" text=${item.label}
                               @click=${event => {
      if (event.detail === 0) component.insertChoice({
        type: item.type,
        ...(item.variant ? {
          variant: item.variant
        } : {})
      }, null, item);
    }}></sf-button>
                    ${said ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-item-note">${said}</span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                </span>
                ${favourite // The Framework's plain toggle as it is (owner, B5 variant A):
    // no plate, the star filled in --sf-primary while on; one
    // stable name, the state said by aria-pressed.
    ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button-icon class="sf-editor-star" size="1/3" appearance="plain" scheme="on-surface-variant" icon="star"
                                pressed=${starred ? "" : "false"}
                                aria-label=${w("favourite", {
      name: item.label
    })}
                                @click=${() => component.favourite(item)}></sf-button-icon>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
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
  const draw = shape => {
    switch (shape.kind) {
      case "heading":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-skeleton kind="text" size="1/2" width=${shape.level <= 1 ? "75%" : shape.level === 2 ? "60%" : "45%"} height=${shape.level <= 2 ? "8px" : "6px"} animation="none"></sf-skeleton>`;

      case "text":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-skeleton kind="text" size="1/3" width="90%" height="4px" animation="none"></sf-skeleton>`;

      case "list":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-editor-shape-stack">${(shape.children.length ? shape.children : [{
          kind: "text"
        }, {
          kind: "text"
        }]).slice(0, 3).map(draw)}</div>`;

      case "picture":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-skeleton kind="rounded" width="100%" height="20px" animation="none" class="sf-editor-shape-accent"></sf-skeleton>`;

      case "line":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-shape-line"></span>`;

      case "button":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-shape-button" data-look=${shape.look ?? "fill"}><span class="sf-editor-shape-pill"></span>${shape.icon ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-shape-dot"></span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}</span>`;

      case "dot":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-shape-dot sf-editor-shape-dot--large"></span>`;

      case "badge":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-shape-pill sf-editor-shape-pill--short"></span>`;

      case "gap":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-shape-gap"></span>`;

      case "field":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-shape-field" ?data-tall=${shape.tall}></span>`;

      case "cell":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-shape-cell"></span>`;

      case "card":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-editor-shape-card"><sf-skeleton kind="rounded" width="100%" height="12px" animation="none" class="sf-editor-shape-accent"></sf-skeleton><sf-skeleton kind="text" width="80%" height="4px" animation="none"></sf-skeleton></div>`;

      case "row":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-editor-shape-row" style=${`--sf-editor-shape-columns:${Math.max(1, shape.columns)}`}>${shape.children.slice(0, 4).map(draw)}</div>`;

      case "stack":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-editor-shape-stack">${shape.children.slice(0, 5).map(draw)}</div>`;

      case "section":
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-editor-shape-section" data-background=${shape.background} data-width=${shape.width}><div class="sf-editor-shape-box">${shape.children.slice(0, 4).map(draw)}</div></div>`;

      default:
        return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-skeleton kind="rounded" width="100%" height="14px" animation="none"></sf-skeleton>`;
    }
  };

  return shapes.map(draw);
}

function structure(component, view, w) {
  if (!view.tree.length) return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-editor-quiet">${w("structure-empty")}</p>`; // The Framework tree (C102): one Tab stop, the arrows, Space chooses.
  // A press chooses the block; a branch keeps whether it was closed.

  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-tree class="sf-editor-tree" size="1/2" selection="one" aria-label=${w("left-structure")}
                         .items=${component.treeItems(view)} .selected=${view.model.selected ?? ""}
                         @sf-tree-select=${event => component.onTreeSelect(event)}
                         @sf-tree-toggle=${event => component.onTreeToggle(event)}></sf-tree>
        `;
} // ------------------------------------------------------------ the floating bar over the chosen block

/** The chosen block's bar: where it stands (the last three steps of its path), the grip, up, down, duplicate, more. */


function toolbar(component, view, w) {
  // S4 frame a (owner 2026-12-11): the chosen block's frame carries its
  // buttons -- + and the grip on its start (the gutter), the gear on its
  // end. The gear alone stands here; the grip's menu holds the actions,
  // and where the block stands is told by the status line only (S4 c).
  // One state with + and the grip: the chosen block or the one typed in (remark 2).
  const id = component.chromeBlock();
  const node = id ? {
    id
  } : null; // The gear yields while a part's own bar stands (one chrome at a time,
  // 1.13.0): the part's actions are there, the block's settings in the panel.

  const show = node && !view.lock && !component.drag && !component.itemFocus(); // A block with nothing to set keeps its gear in place, off, and says why (remark 10).

  const none = show && !component.hasSettings(node.id);
  const title = none ? w("gear-none", {
    block: component.typeLabel(component.model.node(node.id)?.type)
  }) : w("gear-label");
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-toolbar" role="region" aria-label=${w("toolbar-label")} ?hidden=${!show}>
            ${show ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button-icon class="sf-editor-gear" size="1/3" appearance="ghost" scheme="on-surface-variant" icon="settings" ?disabled=${none} focusable-disabled
                                          aria-label=${title} title=${title} aria-expanded=${component.quickFor === node.id ? "true" : "false"}
                                          @click=${() => component.onGear(node.id)}></sf-button-icon>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            ${show && component.quickFor === node.id ? quickFields(component, view, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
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
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-quick" role="dialog" aria-label=${w("quick-label")} data-sf-density="compact"
             @keydown=${event => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    component.closeQuick(true);
  }}>
            ${fields.map(field => fieldRow(component, field, w, {
    compact: true
  }))}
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
  if (!cell) return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-editor-tablebar" hidden></div>`;
  const [key, row, column] = [parts[0], Number(parts[1]), Number(parts[2])];

  const act = op => event => {
    event.preventDefault();
    component.tableAction(focus.id, key, op, row, column);
  };

  const keep = event => event.preventDefault();

  const button = (op, icon) => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button-icon size="1/3" appearance="ghost" scheme="on-surface-variant" icon=${icon}
        aria-label=${w(`table-${op}`)} title=${w(`table-${op}`)} @pointerdown=${keep} @mousedown=${keep} @click=${act(op)}></sf-button-icon>`;

  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-tablebar" role="toolbar" aria-label=${w("table-label")} @keydown=${event => component.onTableBarKey(event)}>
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
  const entry = component.columnForm(id).find(item => item.choice && item.field.target === "align");
  if (!entry || column >= entry.count) return lit__WEBPACK_IMPORTED_MODULE_0__.nothing;

  const side = value => value === "center" ? "center" : value === "start" !== component.isRtl ? "left" : "right";

  const items = entry.field.choices.map(value => ({
    value,
    label: w(`table-align-${side(value)}`),
    icon: `format_align_${side(value)}`,
    "icon-only": true
  }));
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <span class="sf-editor-tablebar-sep" aria-hidden="true"></span>
        <sf-segmented class="sf-editor-tablebar-align" size="1/3" appearance="track" aria-label=${w("table-align-label")}
                      .items=${items} .value=${entry.shown[column]}
                      @pointerdown=${keep} @mousedown=${keep}
                      @change=${event => {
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


function itemBar(component, w, {
  docked = false
} = {}) {
  const item = component.itemFocus();
  if (!item) return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-editor-itembar" hidden></div>`;
  const noun = component.itemNoun(item);

  const keep = event => event.preventDefault();

  const axis = item.axis === "inline" ? component.isRtl ? {
    back: "arrow_forward",
    forward: "arrow_back"
  } : {
    back: "arrow_back",
    forward: "arrow_forward"
  } : {
    back: "arrow_upward",
    forward: "arrow_downward"
  };
  const icons = {
    before: item.axis === "inline" ? "add_column_left" : "add_row_above",
    after: item.axis === "inline" ? "add_column_right" : "add_row_below",
    ...axis,
    rename: "edit",
    kind: "label",
    duplicate: "content_copy",
    remove: "delete"
  };

  const word = op => component.itemOpWord(op, item);

  const why = op => op === "remove" ? w("item-why-min", {
    item: noun
  }) : op === "back" || op === "forward" ? w("item-why-edge") : w("item-why-max", {
    item: noun
  });

  const button = op => {
    const off = !item.can[op];
    const label = `${word(op)}${component.itemKeyHint(op, item)}`;
    return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button-icon size=${docked ? "1" : "1/3"} appearance="ghost" scheme=${op === "remove" ? "error" : "on-surface-variant"} icon=${icons[op]} ?disabled=${off} focusable-disabled
            data-item-op=${op} aria-label=${off ? `${word(op)}: ${why(op)}` : label} title=${off ? `${word(op)}: ${why(op)}` : label}
            @pointerdown=${keep} @mousedown=${keep} @click=${event => op === "kind" ? component.openKindMenu(item.id, event.currentTarget) : component.onItem(op)}></sf-button-icon>`;
  };

  const has = op => item.can[op] !== undefined && (op !== "rename" || item.titleField) && (op !== "kind" || item.kindField);

  const group = ops => ops.filter(has).map(button);

  const sep = (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-tablebar-sep" aria-hidden="true"></span>`;
  const name = w("item-bar-label", {
    item: noun,
    at: String(item.position + 1),
    of: String(item.count)
  });
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class=${docked ? "sf-editor-itembar sf-editor-itembar--docked" : "sf-editor-itembar"} role="toolbar" aria-label=${name} data-axis=${item.axis} data-for=${item.id}
             @keydown=${event => component.onItemBarKey(event)}>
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
  if (!item || item.can.after === undefined) return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-editor-item-append" hidden></div>`;
  const noun = component.itemNoun(item);
  const last = component.model.itemOf(item.ids.at(-1)) ?? item;
  const off = !last.can.after;
  const label = off ? `${w("item-append", {
    item: noun
  })}: ${w("item-why-max", {
    item: noun
  })}` : w("item-append", {
    item: noun
  });
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-item-append" data-for=${item.ids.at(-1)} data-axis=${item.axis}>
            <sf-button-icon size="1/3" appearance="outline" scheme="on-surface-variant" icon="add" ?disabled=${off} focusable-disabled aria-label=${label} title=${label}
                            @pointerdown=${event => event.preventDefault()} @mousedown=${event => event.preventDefault()}
                            @click=${() => component.onItem("after", undefined, item.ids.at(-1))}></sf-button-icon>
        </div>`;
} // ------------------------------------------------------------ the path


function pathBar(component, view, w) {
  // Below the wide layout a notice takes the status line while it stands
  // (desk R1, round 2): the path is not drawn then, so the notice is seen.
  // Hidden by the stylesheet it was not: sf-button writes display: contents
  // on its own host.
  const crumbs = !(component.noticeShown && component.layout !== "wide");
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <nav class="sf-editor-path" aria-label=${w("path-label")}>
            ${crumbs ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button size="1/3" appearance="ghost" scheme="on-surface-variant" text=${w("path-page")} @click=${() => component.choose(null)}></sf-button>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            ${!crumbs ? lit__WEBPACK_IMPORTED_MODULE_0__.nothing : view.path.filter(node => view.model.choosable(node)).map(node => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                <sf-icon icon="chevron_right" size="1/3" class="sf-editor-path-sep" aria-hidden="true"></sf-icon>
                <sf-button size="1/3" appearance="ghost" scheme="on-surface-variant" class=${node.id === view.model.selected ? "sf-editor-path-here" : ""}
                           text=${component.typeLabel(node.type)} aria-current=${node.id === view.model.selected ? "true" : "false"}
                           @click=${() => component.choose(node.id)}></sf-button>`)}
            <span class="sf-editor-spacer"></span>
            ${view.invalid ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-save" data-state="invalid">${view.invalid}</span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            ${view.save ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-save" data-state=${view.save.state}>${view.save.text}</span>
                ${view.save.retry ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button size="1/3" appearance="ghost" scheme="primary" text=${w("save-retry")} @click=${() => component.retrySave()}></sf-button>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            ${component.noticeShown ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-notice" data-tone=${component.noticeShown.tone || lit__WEBPACK_IMPORTED_MODULE_0__.nothing} aria-hidden="true">${component.noticeShown.text}</span>` : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-keys" data-tip=${component.gutterTip ? "gutter" : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}>${component.gutterTip ? w("gutter-hint") : w(view.model.typing ? "keys-typing" : view.selected ? "keys-chosen" : "keys-page", keyWords())}</span>`}
        </nav>
    `;
}
/**
 * The page was changed elsewhere since it was loaded: the person's version is
 * kept unsaved, and they choose to write it over the stored one or take the
 * stored one (simai.document-port conflict stale-revision).
 */


function conflictBar(component, view, w) {
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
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
  const {
    code = "",
    path = ""
  } = view.refused;
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-conflict sf-editor-refused" role="alert">
            <sf-icon icon="error" size="1/2" aria-hidden="true"></sf-icon>
            <p class="sf-editor-conflict-text">${w("render-refused", {
    code,
    path
  })}</p>
        </div>
    `;
} // ------------------------------------------------------------ the right panel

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
  if (component.builder || view.readOnly || component.model !== main) return lit__WEBPACK_IMPORTED_MODULE_0__.nothing;
  const parts = main.parts();
  if (parts.length < 2) return lit__WEBPACK_IMPORTED_MODULE_0__.nothing;
  const current = main.currentPart();
  const away = current && current.kind !== "page"; // Nothing to switch to (an author without the template right): no switch.
  // With origin levels (port 1.1.0) the switch stays: its menu says where each part changes and who, and offers «replace for this page».

  if (!away && !parts.some(part => part.id !== current?.id && (!main.partRefusal(part) || component.partLevel(part) || component.canReplacePart(part)))) return lit__WEBPACK_IMPORTED_MODULE_0__.nothing;
  if (view.layout === "phone" && !away) return lit__WEBPACK_IMPORTED_MODULE_0__.nothing;
  const name = component.partName(current); // A part edited at its level says how many pages the change reaches (port 1.1.0 reach).

  const pages = away && component.levelPart?.id === current.id ? component.levelPart.pages : null;
  const badge = away ? pages > 1 ? w("part-reach-badge", {
    count: pages
  }) : component.partOrigin(current) || (current.kind === "template" ? w("part-badge-template") : "") : "";
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button class="sf-editor-part-switch" size="1/3" appearance=${away ? "tonal" : "ghost"} scheme=${away ? "primary" : "on-surface-variant"}
                    icon-end="expand_more" text=${w("part-switch", {
    part: name
  })} aria-haspopup="menu" title=${w("part-switch-help")}
                    @click=${event => component.openPartsMenu(event.currentTarget)}></sf-button>
        ${badge ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-badge">${badge}</span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}`;
}

function panelHead(icon, title, sub) {
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-panel-head">
            <span class="sf-editor-panel-icon" aria-hidden="true"><sf-icon icon=${icon} size="1/2"></sf-icon></span>
            <div class="sf-editor-panel-names">
                <h2 class="sf-editor-panel-title">${title}</h2>
                ${sub ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-editor-panel-sub">${sub}</p>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            </div>
        </div>
    `;
}

function right(component, view, w) {
  if (!view.selected && !component.builder && (view.page || view.port?.publish || view.port?.history || component.hasSlotContent?.("page"))) return pagePanel(component, view, w);

  if (!view.selected) {
    const theme = component.main.theme;
    return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
            <aside class="sf-editor-right" aria-label=${w("right-label")}>
                ${panelHead(component.builder ? "dashboard_customize" : "article", w(component.builder ? "builder-label" : "page-title"), "")}
                <p class="sf-editor-empty-state"><sf-icon icon="arrow_selector_tool" size="1/3" aria-hidden="true"></sf-icon><span>${w("nothing-chosen")}</span></p>
                <dl class="sf-editor-facts">
                    ${theme ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                        <div><dt>${w("theme-title")}</dt><dd><span>${theme.label ?? theme.name ?? ""}</span><span class="sf-editor-hint">${w("theme-read-only")}</span>
                            ${theme.settings_url ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<a class="sf-editor-link" href=${theme.settings_url} target="_top">${w("theme-settings")}</a>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}</dd></div>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                    ${view.hasTemplate && !component.builder ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                        <div><dt>${w("template-title")}</dt><dd class="sf-editor-hint">${w(component.main.rights.template ? "template-help" : "template-no-rights")}</dd></div>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                </dl>
            </aside>`;
  } // A foreign or unknown block has no fields here: nothing may write into it.


  if (component.model.isForeign(view.selected.id)) {
    return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
            <aside class="sf-editor-right" aria-label=${w("right-label")}>
                ${panelHead("lock", w("lock-mark-foreign"), view.selected.type)}
                <p class="sf-editor-note">${w("foreign-note")}</p>
            </aside>`;
  }

  const tabs = [{
    id: "parameters",
    label: w("tab-parameters")
  }, ...(view.hasData ? [{
    id: "data",
    label: w("tab-data")
  }] : []), ...(component.developerMode ? [{
    id: "json",
    label: w("tab-json")
  }, {
    id: "html",
    label: w("tab-html")
  }] : [])];
  const tab = tabs.some(entry => entry.id === component.rightTab) ? component.rightTab : "parameters"; // A block the site does not print: said above its fields (printedTypes).

  const unprinted = component.model.unprinted(view.selected.id) ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-editor-note">${w("unprinted-note")}</p>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing; // Every block is just «Блок» (owner decision 2026-12-15: no kinds named here);
  // a block from the section or the site still says so until the part switch.

  const kind = w("kind-block");
  const lockedPart = ["part", "section", "site", "locked"].includes(view.lock) ? component.model.partAt(view.selected.id) : null;
  const locked = lockedPart ? [component.partName(lockedPart), component.partOrigin(lockedPart)].filter(Boolean).join(" · ") : view.lock ? w("locked") : "";
  const sub = [kind, view.sectionLabel, locked].filter(Boolean).join(" · ");
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <aside class="sf-editor-right" aria-label=${w("right-label")}>
            ${component.model.conversions(view.selected.id).length ? panelHead(view.typeIcon, (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button class="sf-editor-convert" size="1/2" appearance="ghost" scheme="on-surface" icon-end="expand_more"
                    text=${component.typeLabel(view.selected.type)} aria-haspopup="menu" title=${w("menu-convert")}
                    @click=${event => component.openConvertMenu(view.selected.id, event.currentTarget)}></sf-button>`, sub) : panelHead(view.typeIcon, component.typeLabel(view.selected.type), sub)}
            ${unprinted}
            <sf-tabs class="sf-editor-right-tabs" type="underline" size="1/2" .items=${tabs} active-index=${Math.max(0, tabs.findIndex(entry => entry.id === tab))}
                     @sf-tabs-change=${event => {
    event.stopPropagation();
    component.setRightTab(String(event.detail?.selected ?? "parameters"));
  }}></sf-tabs>
            ${tab === "json" ? codeView(component, view, "json", w) : tab === "html" ? codeView(component, view, "html", w) : view.lock ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                <p class="sf-editor-locked-note" role="note"><sf-icon icon="lock" size="1/3"></sf-icon>${lockedPart ? component.partLockText(lockedPart, view.lock) : component.lockText(view.lock)}</p>
                ${view.lock === "template" && component.main.rights.template ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button size="1/2" appearance="outline" scheme="on-surface" text=${w("template-edit")}
                        @click=${() => component.toggleTemplate(true)}></sf-button>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${view.lock === "part" && lockedPart && !component.main.partRefusal(lockedPart) ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button size="1/2" appearance="outline" scheme="on-surface" text=${component.partEditText(lockedPart)}
                        @click=${() => component.switchPart(lockedPart.id)}></sf-button>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${lockedPart && component.canReplacePart(lockedPart) ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button size="1/2" appearance="ghost" scheme="on-surface" text=${w("part-replace")}
                        title=${w("part-replace-help")} @click=${() => component.replacePart(lockedPart.id)}></sf-button>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${lockedPart && component.partLevelHref(lockedPart) ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<a class="sf-editor-link" href=${component.partLevelHref(lockedPart)} target="_top">${w("part-level-link")}</a>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}` : tab === "data" ? dataPanel(component, view, w) : parameters(component, view, w)}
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
  const options = Array.isArray(template?.options) ? template.options.map(option => ({
    value: String(option.value),
    text: String(option.text ?? option.label ?? option.value)
  })) : [];

  const change = key => event => {
    event.stopPropagation();
    const value = event.detail?.value ?? event.currentTarget.value ?? "";
    component.sfEmit("page-change", {
      key,
      value: String(Array.isArray(value) ? value[0] ?? "" : value)
    });
  }; // Publish and History go to the storage when it answers them (owner
  // 2026-12-10); otherwise the host hears page-action as before.


  const action = name => () => component.pageAction(name);

  const port = view.port ?? {};
  const history = page.history ?? (port.history ? {} : null);
  const publish = page.publish ?? (port.publish ? {} : null);
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <aside class="sf-editor-right" aria-label=${w("right-label")}>
            ${panelHead("article", page.name || w("page-title"), page.status ?? "")}
            <div class="sf-editor-page">
                ${"name" in page ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-input class="sf-editor-page-field" data-key="name" label=${w("page-name")} .value=${String(page.name ?? "")}
                        @change=${change("name")}></sf-input>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${"address" in page ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-input class="sf-editor-page-field" data-key="address" label=${w("page-address")} .value=${String(page.address ?? "")}
                        @change=${change("address")}></sf-input>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${template ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                    <div class="sf-editor-page-field" data-key="template">
                        ${options.length ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-dropdown data-sf-role="sf-editor-page-template" label=${w("template-title")} .options=${options} .value=${String(template.value ?? "")}
                                @change=${change("template")}></sf-dropdown>` : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                            <span class="sf-editor-page-label">${w("template-title")}</span><span class="sf-editor-page-value">${template.label ?? template.value ?? ""}</span>`}
                        <span class="sf-editor-hint">${template.note ?? w(component.main.rights.template ? "template-help" : "template-no-rights")}</span>
                    </div>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${theme ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                    <div class="sf-editor-page-field" data-key="theme">
                        <span class="sf-editor-page-label">${w("page-theme")}</span>
                        <div class="sf-editor-page-row">
                            <span class="sf-editor-page-value">${theme.label ?? theme.name ?? ""}</span>
                            ${theme.settings_url ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<a class="sf-editor-page-link" href=${theme.settings_url} target="_top">${w("theme-settings")}<sf-icon icon="open_in_new" size="1/2" aria-hidden="true"></sf-icon></a>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                        </div>
                        <span class="sf-editor-hint">${w("theme-read-only")}</span>
                    </div>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${publish || history ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                    <div class="sf-editor-page-field" data-key="publish">
                        <span class="sf-editor-page-label">${w("page-publishing")}</span>
                        <div class="sf-editor-page-row">
                            ${publish ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button scheme="primary" text=${publish.label ?? w("page-publish")}
                                    ?disabled=${Boolean(publish.disabled) || port.busy === "publish"} @click=${action("publish")}></sf-button>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                            ${history ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button appearance="outline" scheme="on-surface" icon-start="history"
                                    text=${history.label ?? (Number.isFinite(history.count) ? w("page-history", {
    count: String(history.count)
  }) : w("page-history-plain"))}
                                    ?disabled=${port.busy === "history"} @click=${action("history")}></sf-button>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                        </div>
                        ${port.publish ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-hint" data-role="published">${port.published ? w("port-live", {
    at: component.portTime(port.published.at)
  }) : w("port-not-published")}</span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                        ${port.note ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-hint" data-role="port-note" data-tone=${port.tone || lit__WEBPACK_IMPORTED_MODULE_0__.nothing} role="status">${port.note}</span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                        ${publish?.note ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-hint">${publish.note}</span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                    </div>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${port.list ? portHistory(component, port, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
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

  const who = entry => entry.author ? ` · ${entry.author}` : "";

  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <section class="sf-editor-page-field sf-editor-port-history" data-key="history" aria-labelledby="sf-editor-h-port-history">
            <div class="sf-editor-page-row">
                <span class="sf-editor-page-label" id="sf-editor-h-port-history">${w("port-history-title")}</span>
                <sf-button-icon icon="close" size="1/2" appearance="ghost" label=${w("port-history-close")}
                    @click=${() => component.closePortHistory()}></sf-button-icon>
            </div>
            <span class="sf-editor-hint">${w("port-history-drafts")}</span>
            ${list.drafts.length ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<ul class="sf-editor-port-list">${list.drafts.map(entry => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                <li>
                    <span>${component.portTime(entry.at)}${who(entry)}${entry.revision === current ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)` · <strong>${w("port-current")}</strong>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}</span>
                    ${entry.revision !== current && port.settled !== false ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button size="1/2" appearance="outline" scheme="on-surface" text=${w("port-restore")}
                        ?disabled=${Boolean(port.busy)} @click=${() => component.restoreThroughPort(entry.revision)}></sf-button>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                </li>`)}</ul>` : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-hint">${w("port-history-empty")}</span>`}
            ${list.more.drafts ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button size="1/2" appearance="ghost" text=${w("port-history-more")} @click=${() => component.openPortHistory({
    more: true
  })}></sf-button>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            ${port.publish || list.publications.length ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                <span class="sf-editor-hint">${w("port-history-publications")}</span>
                ${list.publications.length ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<ul class="sf-editor-port-list">${list.publications.map(entry => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                    <li>
                        <span>${component.portTime(entry.at)}${who(entry)}${entry.id === live ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)` · <strong>${w("port-on-site")}</strong>` : entry.state === "scheduled" ? ` · ${w("port-scheduled")}` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}</span>
                        ${entry.id !== live && entry.state !== "scheduled" && port.publish ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button size="1/2" appearance="outline" scheme="on-surface" text=${w("port-republish")}
                            ?disabled=${Boolean(port.busy)} @click=${() => component.rollbackThroughPort(entry.id)}></sf-button>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                    </li>`)}</ul>` : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-hint">${w("port-not-published")}</span>`}` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
        </section>`;
}
/** The chosen block as the Document holds it (JSON) or as the site prints it (HTML). */


function codeView(component, view, format, w) {
  const text = component.codeOf(view.selected.id, format);
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <pre class="sf-editor-code" tabindex="0" aria-label=${w(`tab-${format}`)}>${text ?? "…"}</pre>
        <p class="sf-editor-hint">${w(`${format}-note`)}</p>
    `;
}

const SECTIONS = ["content", "layout", "extra"];

function parameters(component, view, w) {
  const bySection = Object.fromEntries(SECTIONS.map(id => [id, view.form.filter(field => field.section === id)])); // A site block's instance shows its author the exposed parameters only
  // (1.2.0, the ui-editor host's G-42): no own classes, nothing else.

  const instance = Boolean(view.typeManifest?.composed);
  const modifiers = component.main.rights.layout && !instance && component.developerMode;
  const variants = component.model.variants(view.selected.id); // The catalogue's second step (S3): the variant, chosen after the insert.

  const variantRow = variants.list.length ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <section class="sf-editor-group sf-editor-fields sf-editor-variant-pick" data-sf-density="compact" aria-labelledby="sf-editor-h-variant">
            <h3 class="sf-editor-heading" id="sf-editor-h-variant">${w("variant-title")}</h3>
            ${variants.open ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                <div class="sf-editor-variant-list" role="radiogroup" aria-labelledby="sf-editor-h-variant">
                    ${variants.list.map(variant => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                        <sf-button size="1/2" appearance=${variants.current?.id === variant.id ? "tonal" : "ghost"} scheme=${variants.current?.id === variant.id ? "primary" : "on-surface"}
                                   text-position="start" role="radio" aria-checked=${variants.current?.id === variant.id ? "true" : "false"} data-variant=${variant.id}
                                   text=${component.word(variant.label_key)} @click=${() => component.chooseVariant(view.selected.id, variant.id)}></sf-button>`)}
                </div>` : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                <p class="sf-editor-hint">${variants.current ? w("variant-fixed", {
    name: component.word(variants.current.label_key)
  }) : w("variant-none")}</p>`}
        </section>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing; // A table's weight per column, where its type has one the panel offers (model panelColumns).

  const weights = view.columns ?? [];
  if (!view.form.length && !weights.length && !modifiers) return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`${variantRow}<p class="sf-editor-hint">${w("no-parameters")}</p>`;
  const sets = [...new Set(view.form.map(field => /^sf\.composition\.set_([a-z_]+)\./u.exec(String(field.label_key ?? ""))?.[1]).filter(Boolean))];
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        ${component.developerMode ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-editor-card sf-editor-sets"><sf-icon icon="link" size="1/2" aria-hidden="true"></sf-icon><span>${sets.length ? w("sets-note", {
    sets: sets.map(set => w(`set-${set.replace(/_/gu, "-")}`)).join(" · ")
  }) : w("sets-none")}</span></p>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
        ${variantRow}
        ${SECTIONS.map(id => bySection[id].length || id === "content" && weights.length || id === "extra" && modifiers ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
            <section class="sf-editor-group sf-editor-fields" data-sf-density="compact" aria-labelledby=${`sf-editor-h-${id}`}>
                <h3 class="sf-editor-heading" id=${`sf-editor-h-${id}`}>${w(`section-${id}`)}</h3>
                ${bySection[id].map(field => fieldRow(component, field, w))}
                ${id === "content" ? weights.map(entry => columnsRow(component, entry, w)) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                ${id === "extra" && modifiers ? modifiersRow(component, view, w) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            </section>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing)}
        ${view.form.some(field => field.responsive) ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-editor-card"><sf-icon icon="devices" size="1/2" aria-hidden="true"></sf-icon><span>${w("screens-note", {
    screen: w(`screen-${component.screenName}`)
  })}</span></p>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
        <p class="sf-editor-card sf-editor-origins" aria-label=${w("origins-label")}>${w("origins-note")}</p>
    `;
}
/**
 * A table's weight per column: one number per column, in the
 * order the columns stand. Empty while nothing is set, each showing the
 * equal share it stands for; a number set fills the others with what they
 * stood for, so there is one per column. Reset takes them all out.
 */


function columnsRow(component, entry, w) {
  const set = entry.set;
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-field sf-editor-columns-field" id=${`sf-editor-field-${entry.key}`} data-key=${entry.key} data-origin=${set ? "block" : "type"} role="group" aria-label=${entry.label}>
            <div class="sf-editor-field-head">
                <span class="sf-editor-field-label">${entry.label}</span>
                <span class="sf-editor-origin" data-origin=${set ? "block" : "type"} data-own=${set ? "true" : "false"} title=${w(`origin-${set ? "block" : "type"}-help`)}><span class="sf-editor-origin-dot" aria-hidden="true"></span>${w(`origin-${set ? "block" : "type"}`)}</span>
                ${set ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button class="sf-editor-reset" size="1/2" appearance="ghost" scheme="on-surface-variant" text=${w("reset")}
                        aria-label=${w("reset-field", {
    name: entry.label
  })} @click=${() => component.onColumnReset(entry.blockId, entry.key)}></sf-button>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            </div>
            <div class="sf-editor-columns-values">
                ${entry.values.map((value, column) => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                    <span class="sf-editor-columns-name" aria-hidden="true">${w("column-number", {
    column: String(column + 1)
  })}</span>
                    <sf-input class="sf-editor-control" size="1/2" inputmode="numeric"
                              aria-label=${w("column-value", {
    name: entry.label,
    column: String(column + 1)
  })}
                              placeholder=${String(entry.shown[column])} .value=${value === null ? "" : String(value)}
                              @change=${event => {
    event.stopPropagation();
    const element = event.currentTarget;
    const typed = String(event.detail?.value ?? element.value ?? "").trim();
    if (typed && component.isDrawnFor(entry)) component.onColumnValue(entry.blockId, entry.key, column, typed, element);
  }}></sf-input>`)}
            </div>
            ${entry.help ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-hint">${entry.help}</span>` : entry.min !== undefined || entry.max !== undefined ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-hint">${w("range-hint", {
    min: String(entry.min ?? ""),
    max: String(entry.max ?? "")
  })}</span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
        </div>
    `;
}

function modifiersRow(component, view, w) {
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-modifiers-row">
            <div class="sf-editor-field-head"><span class="sf-editor-field-label">${w("modifiers-label")}</span></div>
            <sf-input class="sf-editor-modifiers" aria-label=${w("modifiers-label")} placeholder=${w("modifiers-placeholder")} .value=${view.modifiers}
                      @change=${event => component.onModifiers(event)}></sf-input>
            <span class="sf-editor-hint">${w("modifiers-hint")}</span>
            ${component.dropped?.id === view.selected.id ? component.dropped.groups.map(group => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-editor-error" role="alert">${w(REFUSED[group.reason] ?? "modifiers-dropped", {
    classes: group.classes.join(" ")
  })}</p>`) : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
        </div>
    `;
}
/** A short choice draws as a segmented switch, as the prototype does; a long one as a list. */


const segmented = field => field.choiceLabels.length >= 2 && field.choiceLabels.length <= 3 && field.choiceLabels.every(choice => String(choice.text).length <= 12);
/** A whole number of at most six steps (a heading's level) draws as a segmented switch too. */


const steps = field => field.kind === "integer" && Number.isInteger(field.min) && Number.isInteger(field.max) && field.max > field.min && field.max - field.min <= 5 ? Array.from({
  length: field.max - field.min + 1
}, (_, index) => ({
  value: String(field.min + index),
  label: field.target === "level" ? `H${field.min + index}` : String(field.min + index)
})) : null;

const ALIGN_ICONS = {
  start: "format_align_left",
  center: "format_align_center",
  end: "format_align_right"
};
/** The light segmented look of the prototype: a quiet track, the chosen segment a raised surface, not a primary fill. */

const segmentedSwitch = (field, items, value, component, extra = lit__WEBPACK_IMPORTED_MODULE_0__.nothing) => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
    <div class="sf-editor-control sf-editor-switch-row">
        <sf-segmented class="sf-editor-segmented" appearance="track" plate="raised" full-width aria-label=${field.label}
                         .items=${items} .value=${String(value)}
                         @change=${event => component.onField(event, field)}></sf-segmented>
        ${extra}
    </div>`;

function fieldRow(component, field, w, {
  compact = false
} = {}) {
  const id = `sf-editor-field-${field.key}`;
  const builder = component.builder;
  const exposed = builder?.exposed?.some(entry => entry.path === component.model.selected && entry.target === `${field.plane}.${field.target}`);
  const value = field.value === undefined || field.value === null ? "" : field.value;
  let control;

  if (field.kind === "toggle") {
    control = segmentedSwitch(field, [{
      value: "false",
      label: w("no")
    }, {
      value: "true",
      label: w("yes")
    }], (field.shown ? !field.value : field.value) ? "true" : "false", component);
  } else if (steps(field) && compact) {
    // The gear's narrow sheet: every step in one list, H1-H6 (a switch of
    // three folded into a list of three and hid the rest, 1.12.x remark 6).
    control = (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-dropdown class="sf-editor-control" data-sf-role=${`sf-editor-field-${field.key}`} aria-label=${field.label} .options=${steps(field).map(item => ({
      value: item.value,
      text: item.label
    }))} .value=${String(value)}
                                    @change=${event => component.onField(event, field)}></sf-dropdown>`;
  } else if (steps(field)) {
    // The first three steps as a switch, the rest behind «More» (a heading: H1–H3, then H4–H6).
    const all = steps(field);
    const shown = all.slice(0, 3);
    const rest = all.slice(3);
    const inRest = rest.some(item => item.value === String(value)); // «More» is a compact button with the editor's menu, not a field: a field's
    // label and chevron took the room the track needs to stay a track (it folds
    // into a dropdown when its labels do not fit, sf-segmented 1.6.0). The chosen
    // deeper step is the button's text, so the level stays in sight.

    const chosen = rest.find(item => item.value === String(value));
    const label = w("more-steps", {
      name: field.label
    });

    const open = event => component.openStepsMenu(field, rest, event.currentTarget);

    control = segmentedSwitch(field, shown, inRest ? "" : value, component, !rest.length ? lit__WEBPACK_IMPORTED_MODULE_0__.nothing : chosen ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button class="sf-editor-more-steps" appearance="tonal" text=${chosen.label} aria-label=${`${label}: ${chosen.label}`} title=${label} aria-haspopup="menu" @click=${open}></sf-button>` : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button-icon class="sf-editor-more-steps" appearance="ghost" scheme="on-surface-variant" icon="more_horiz" aria-label=${label} title=${w("more")} aria-haspopup="menu" @click=${open}></sf-button-icon>`);
  } else if (field.choiceLabels.length && segmented(field)) {
    // Alignment draws as the prototype's three icons; the words stay their names.
    const icon = field.target === "align" ? ALIGN_ICONS : null;
    control = segmentedSwitch(field, field.choiceLabels.map(choice => icon?.[choice.value] ? {
      value: choice.value,
      label: choice.text,
      icon: icon[choice.value],
      "icon-only": true
    } : {
      value: choice.value,
      label: choice.text
    }), value, component);
  } else if (field.choiceLabels.length) {
    control = (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-dropdown class="sf-editor-control" data-sf-role=${`sf-editor-field-${field.key}`} aria-label=${field.label} .options=${field.choiceLabels} .value=${String(value)}
                                    @change=${event => component.onField(event, field)}></sf-dropdown>`;
  } else {
    const numeric = field.kind === "number" || field.kind === "integer";
    control = (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-input class="sf-editor-control" aria-label=${field.label} inputmode=${numeric ? "numeric" : ""} .value=${String(value)}
                                 @change=${event => component.onField(event, field)}></sf-input>`;
    if (field.media && component.mediaHost && !component.isReadOnly) control = uploadRow(component, field, control, w);
  }

  const own = field.origin === "block" || field.origin === "screen";
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-field" id=${id} data-key=${field.key} data-origin=${field.origin}>
            <div class="sf-editor-field-head">
                <span class="sf-editor-field-label">${field.label}</span>
                ${field.responsive ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-icon class="sf-editor-field-screen" icon=${SCREEN_ICON[component.screenName]} size="1/2" title=${w("per-screen")} aria-label=${w("per-screen")}></sf-icon>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                <span class="sf-editor-origin" data-origin=${field.origin} data-own=${own ? "true" : "false"} title=${w(`origin-${field.origin}-help`)}><span class="sf-editor-origin-dot" aria-hidden="true"></span>${field.originLabel}</span>
                ${field.set ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button class="sf-editor-reset" size="1/2" appearance="ghost" scheme="on-surface-variant" text=${w("reset")}
                        aria-label=${w("reset-field", {
    name: field.label
  })} @click=${() => component.onReset(field)}></sf-button>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            </div>
            ${control}
            ${(field.min !== undefined || field.max !== undefined) && !steps(field) ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-hint">${w("range-hint", {
    min: String(field.min ?? ""),
    max: String(field.max ?? "")
  })}</span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            ${field.responsive && field.screens.length ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-hint">${w("set-for", {
    screens: field.screensLabel
  })}</span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            ${field.utility && component.developerMode ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<code class="sf-editor-utility" title=${w("utility-help")}>${w("binding", {
    classes: field.utility
  })}</code>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            ${builder ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-switch class="sf-editor-expose" label=${w("expose")} .checked=${Boolean(exposed)}
                    @change=${event => {
    event.stopPropagation();
    component.toggleExposed(component.model.selected, field, Boolean(event.currentTarget.checked));
  }}></sf-switch>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
        </div>
    `;
}
/** A media field with the host's upload: the reference's field and a button that picks a file for it. */


function uploadRow(component, field, control, w) {
  const pick = event => event.currentTarget.parentElement.querySelector("input[type=file]")?.click();

  const chosen = event => {
    // The file field's own change never reaches the host as the editor's.
    event.stopPropagation();
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (file) component.uploadInto(field, file);
  };

  const busy = component.isUploading(field);
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-upload">
            ${control}
            <sf-button-icon size="1/2" appearance="ghost" scheme="on-surface-variant" icon="upload" aria-label=${w("upload-label", {
    name: field.label
  })} title=${w("upload")}
                            ?disabled=${busy} @click=${pick}></sf-button-icon>
            ${field.value && field.value !== "media:unfilled" ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-button-icon class="sf-editor-media-clear" size="1/2" appearance="ghost" scheme="on-surface-variant" icon="close"
                            aria-label=${w("media-clear-label", {
    name: field.label
  })} title=${w("media-clear")}
                            ?disabled=${busy} @click=${() => component.clearMedia(field)}></sf-button-icon>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            <input type="file" accept=${field.key === "src" ? "image/*" : lit__WEBPACK_IMPORTED_MODULE_0__.nothing} hidden @change=${chosen}>
        </div>
    `;
}

const SCREEN_ICON = {
  desktop: "desktop_windows",
  tablet: "tablet_mac",
  phone: "smartphone"
};

function dataPanel(component, view, w) {
  const id = view.selected.id;
  const state = component.dataState.get(id) ?? "auto";
  const port = component.sourcePort();
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        ${!port ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-editor-quiet">${w("data-no-port")}</p>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
        ${view.data.bindings.map(entry => {
    const sources = component.answer(`sources:${entry.shape}`, p => p.sources(entry.shape)) ?? [];
    const ref = entry.binding?.ref ?? "";
    const source = sources.find(item => item.id === ref);
    const fields = ref ? component.answer(`fields:${ref}`, p => p.fields(ref)) ?? [] : [];
    const shapeFields = component.shapeFields(entry.shape);
    return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                <section class="sf-editor-group sf-editor-data-group" data-sf-density="compact" aria-label=${entry.target}>
                    <h3>${w("data-binding", {
      target: component.word(entry.target)
    })}</h3>
                    <sf-dropdown data-sf-role=${`sf-editor-source-${entry.target}`} label=${w("data-source")} placeholder=${w("data-none")} ?disabled=${!port}
                                 .options=${[{
      value: "",
      text: w("data-none")
    }, ...sources.map(item => ({
      value: item.id,
      text: item.label
    }))]} .value=${ref}
                                 @change=${event => component.onSource(event, entry)}></sf-dropdown>
                    ${source?.presets?.length ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-dropdown data-sf-role=${`sf-editor-preset-${entry.target}`} label=${w("data-preset")}
                                 .options=${[{
      value: "",
      text: w("data-own-mapping")
    }, ...source.presets.map(preset => ({
      value: preset.id,
      text: preset.label ?? preset.id
    }))]}
                                 .value=${entry.settings.preset ?? ""}
                                 @change=${event => component.onSetting(event, entry, "preset")}></sf-dropdown>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                    ${ref && !entry.settings.preset ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<div class="sf-editor-mapping">
                        <h4>${w("data-mapping")}</h4>
                        ${shapeFields.map(field => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-dropdown data-sf-role=${`sf-editor-map-${entry.target}-${field}`} label=${field}
                                 .options=${[{
      value: "",
      text: w("data-none")
    }, ...fields.map(item => ({
      value: item.key,
      text: item.label
    }))]}
                                 .value=${entry.settings.mapping?.[field] ?? ""}
                                 @change=${event => component.onMapping(event, entry, field)}></sf-dropdown>`)}
                    </div>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                    ${ref && component.listShape(entry.shape) ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<sf-input label=${w("data-limit")} inputmode="numeric" .value=${String(entry.settings.limit ?? "")}
                            @change=${event => component.onSetting(event, entry, "limit", value => value === "" ? undefined : Math.max(1, Math.min(500, Number.parseInt(value, 10) || 1)))}></sf-input>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                    <sf-input label=${w("data-empty-text")} placeholder=${entry.empty_key ? component.word(entry.empty_key) : ""} .value=${entry.settings.empty_text ?? ""}
                              @change=${event => component.onSetting(event, entry, "empty_text", value => String(value ?? "").slice(0, 500))}></sf-input>
                </section>`;
  })}
        ${view.data.runtime.map(entry => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
            <section class="sf-editor-group sf-editor-data-group" data-sf-density="compact">
                <h3>${w("data-runtime", {
    target: component.word(entry.target)
  })}</h3>
                <sf-dropdown data-sf-role=${`sf-editor-follows-${entry.target}`} label=${w("data-follows")}
                             .options=${[{
    value: "",
    text: w("data-none")
  }, ...entry.publishers.map(item => ({
    value: `${item.id}#${item.state}`,
    text: `${component.typeLabel(item.type)} · ${item.state}`
  }))]}
                             .value=${entry.binding?.ref ?? ""}
                             @change=${event => component.onRuntime(event, entry)}></sf-dropdown>
                ${entry.publishers.length ? lit__WEBPACK_IMPORTED_MODULE_0__.nothing : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-editor-quiet">${w("data-no-publishers")}</p>`}
            </section>`)}
        ${view.data.bindings.length ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
            <section class="sf-editor-group sf-editor-data-group" data-sf-density="compact">
                <h3>${w("data-states")}</h3>
                <sf-segmented size="1/2" appearance="track" plate="raised" .items=${view.states} .value=${state}
                                 aria-label=${w("data-states")} @change=${event => component.onState(event)}></sf-segmented>
                <p class="sf-editor-quiet">${w("data-states-help")}</p>
            </section>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
    `;
} // ------------------------------------------------------------ the catalogue popover


function popover(component, view, w) {
  const pop = view.pop;
  const list = pop.items; // The one list of sections (1.2.0): the sections with their icons and
  // counts, a section opened in place with «Back», or what a search found,
  // each block naming its section.

  const listing = component.popQuery ? "found" : pop.section ? "section" : "sections";
  const open = listing === "section" ? pop.sections.find(section => section.id === pop.section) : null;
  const openName = open ? component.word(open.labelKey) : "";

  const option = (index, attributes, content) => (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <li role="option" id=${`sf-editor-pop-${index}`} aria-selected=${index === component.popActive ? "true" : "false"}
            class=${index === component.popActive ? "is-active" : ""} data-item=${attributes.item ?? lit__WEBPACK_IMPORTED_MODULE_0__.nothing} data-section=${attributes.section ?? lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            @pointerenter=${() => {
    if (component.popActive === index) return;
    component.popActive = index;
    component.refresh();
  }}
            @mousedown=${event => event.preventDefault()}
            @click=${attributes.click}>${content}</li>`;

  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <div class="sf-editor-pop" role="dialog" aria-label=${w(pop.mode === "slash" ? "slash-label" : "catalogue-label")} data-listing=${listing} data-section=${pop.section || ""}
             style=${`inset-block-start:${pop.y}px;inset-inline-start:${pop.x}px${pop.height ? `;max-block-size:${pop.height}px` : ""}`}>
            ${pop.mode === "slash" ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<p class="sf-editor-quiet">${component.popQuery ? w("slash-filter", {
    query: component.popQuery
  }) : w("slash-hint")}</p>` : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                <sf-input size="1/2" appearance="filled" input-type="search" icon-start="search" placeholder=${w("search-placeholder")} aria-label=${w("search-placeholder")}
                          .value=${component.popQuery}
                          @input=${event => {
    event.stopPropagation();
    component.popQuery = String(event.currentTarget.value ?? "");
    component.popActive = 0;
    component.refresh();
  }}></sf-input>`}
            ${open ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                <div class="sf-editor-back sf-editor-pop-back">
                    <sf-button size="1/2" appearance="ghost" scheme="on-surface" icon-start="arrow_back" text-position="start" text=${openName}
                               aria-label=${`${w("back")}: ${openName}`} @mousedown=${event => event.preventDefault()}
                               @click=${() => component.openPopSection("")}></sf-button>
                </div>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
            <ul id="sf-editor-pop-list" class="sf-editor-pop-list" role="listbox" tabindex="0" aria-label=${open ? openName : w("catalogue-label")}>
                ${listing === "sections" ? pop.sections.length ? pop.sections.map((section, index) => option(index, {
    section: section.id,
    click: () => component.openPopSection(section.id)
  }, (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                    <sf-icon class="sf-editor-option-icon" icon=${section.icon} size="1/2" aria-hidden="true"></sf-icon>
                    <span class="sf-editor-option-name" data-label=${component.word(section.labelKey)}>${component.word(section.labelKey)}</span>
                    <span class="sf-editor-count" aria-label=${w("section-count", {
    count: String(section.count)
  })}>${section.count}</span>
                    <sf-icon class="sf-editor-chevron" icon="chevron_right" size="1/2" aria-hidden="true"></sf-icon>`)) : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<li class="sf-editor-quiet" role="presentation">${w("nothing-fits")}</li>` : list.length ? list.map((item, index) => {
    // In an open section every block names it; one that stands
    // there from another section says which (also_in).
    const from = open && item.group !== open.id ? w("from-section", {
      name: component.word((0,_catalogue_mjs__WEBPACK_IMPORTED_MODULE_3__.groupWordKey)(item.group))
    }) : "";
    return option(index, {
      item: `${item.type}${item.variant ? `#${item.variant}` : ""}`,
      click: () => component.chooseItem(item)
    }, (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
                        <sf-icon class="sf-editor-option-icon" icon=${item.icon} size="1/2" aria-hidden="true"></sf-icon>
                        <span class="sf-editor-option-text">
                            <span class="sf-editor-option-name" data-label=${item.label}>${item.label}</span>
                            ${item.variant || from ? (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<span class="sf-editor-option-sub">${[item.variant ? item.typeLabel : "", from].filter(Boolean).join(" · ")}</span>` : lit__WEBPACK_IMPORTED_MODULE_0__.nothing}
                        </span>
                        <span class="sf-editor-quiet sf-editor-option-note">${open ? openName : component.word((0,_catalogue_mjs__WEBPACK_IMPORTED_MODULE_3__.groupWordKey)(item.group))}</span>`);
  }) : (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`<li class="sf-editor-quiet" role="presentation">${w(component.popQuery ? "nothing-found" : "nothing-fits")}</li>`}
            </ul>
        </div>
    `;
}

function outputModal(component, w) {
  const tabs = ["json", "html", "markdown"].map(id => ({
    id,
    label: w(`output-${id}`)
  }));
  const index = Math.max(0, ["json", "html", "markdown"].indexOf(component.outputView.format));
  return (0,lit__WEBPACK_IMPORTED_MODULE_0__.html)`
        <sf-modal class="sf-editor-output" heading=${w("output-title")} width="min(960px, 92vw)"
                  @sf-modal-closed=${() => {
    component.outputView = null;
    component.refresh();
  }}>
            <div slot="content" class="sf-editor-output-body">
                <sf-tabs type="underline" size="1/2" .items=${tabs} active-index=${index}
                         @sf-tabs-change=${event => {
    event.stopPropagation();
    component.openOutput(String(event.detail?.selected ?? "json"));
  }}></sf-tabs>
                <pre class="sf-editor-output-text" tabindex="0" aria-label=${w(`output-${component.outputView.format}`)}>${component.outputView.text ?? ""}</pre>
            </div>
        </sf-modal>
    `;
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ },

/***/ "87cfda6b7364"
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin


/***/ },

/***/ "5b7d7695b41b"
(module) {

module.exports = (globalThis.SF && globalThis.SF.runtimeModule ? globalThis.SF.runtimeModule("element-manifest", 1) : new Promise((resolve, reject) => globalThis.addEventListener("sf-runtime-ready", () => globalThis.SF.runtimeModule("element-manifest", 1).then(resolve, reject), { once: true })));

/***/ },

/***/ "18003344cff0"
(module) {

module.exports = (globalThis.SF && globalThis.SF.runtimeModule ? globalThis.SF.runtimeModule("layer-stack", 1) : new Promise((resolve, reject) => globalThis.addEventListener("sf-runtime-ready", () => globalThis.SF.runtimeModule("layer-stack", 1).then(resolve, reject), { once: true })));

/***/ },

/***/ "efa66f8927d1"
(module) {

module.exports = (globalThis.SF && globalThis.SF.runtimeModule ? globalThis.SF.runtimeModule("lit/directives/repeat.js", 1) : new Promise((resolve, reject) => globalThis.addEventListener("sf-runtime-ready", () => globalThis.SF.runtimeModule("lit/directives/repeat.js", 1).then(resolve, reject), { once: true })));

/***/ },

/***/ "2a080a730149"
(module) {

module.exports = (globalThis.SF && globalThis.SF.runtimeModule ? globalThis.SF.runtimeModule("lit", 1) : new Promise((resolve, reject) => globalThis.addEventListener("sf-runtime-ready", () => globalThis.SF.runtimeModule("lit", 1).then(resolve, reject), { once: true })));

/***/ },

/***/ "43090d1c8307"
(module) {

module.exports = (globalThis.SF && globalThis.SF.runtimeModule ? globalThis.SF.runtimeModule("page-language", 1) : new Promise((resolve, reject) => globalThis.addEventListener("sf-runtime-ready", () => globalThis.SF.runtimeModule("page-language", 1).then(resolve, reject), { once: true })));

/***/ },

/***/ "deb1a4d61565"
(module) {

module.exports = (globalThis.SF && globalThis.SF.runtimeModule ? globalThis.SF.runtimeModule("smart-base", 1) : new Promise((resolve, reject) => globalThis.addEventListener("sf-runtime-ready", () => globalThis.SF.runtimeModule("smart-base", 1).then(resolve, reject), { once: true })));

/***/ },

/***/ "1277f1ac8cba"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   MODIFIERS: () => (/* binding */ MODIFIERS),
/* harmony export */   ariaKeyShortcuts: () => (/* binding */ ariaKeyShortcuts),
/* harmony export */   formatShortcut: () => (/* binding */ formatShortcut),
/* harmony export */   isApplePlatform: () => (/* binding */ isApplePlatform),
/* harmony export */   isCharacterShortcut: () => (/* binding */ isCharacterShortcut),
/* harmony export */   isCommandShortcut: () => (/* binding */ isCommandShortcut),
/* harmony export */   isEditableTarget: () => (/* binding */ isEditableTarget),
/* harmony export */   isNotation: () => (/* binding */ isNotation),
/* harmony export */   matchesShortcut: () => (/* binding */ matchesShortcut),
/* harmony export */   parseShortcut: () => (/* binding */ parseShortcut),
/* harmony export */   parseShortcuts: () => (/* binding */ parseShortcuts),
/* harmony export */   resolveKeys: () => (/* binding */ resolveKeys),
/* harmony export */   shortcutCaps: () => (/* binding */ shortcutCaps),
/* harmony export */   shortcutId: () => (/* binding */ shortcutId),
/* harmony export */   shortcutView: () => (/* binding */ shortcutView)
/* harmony export */ });
// The one notation of a key combination in the SIMAI Framework, and the one
// place that reads, draws and hears it (core.runtime 1.82.0, owner decision
// 2026-12-10 on the shortcuts study, ui-control
// prototypes/2026-12-10-shortcuts). Three copies stood before: this helper in
// component/kbd/js/shortcut.js (which now re-exports it), sf-search's own
// parseShortcuts/matchesShortcut, and the glyph strings of
// core/js/composition/overlay.mjs ("⌥↑", "⌘D"). All three read through here.
//
// A combination as a `shortcut` setting writes it (sf-button, an entry of
// sf-menu-context, a row of sf-search, SF.shortcuts.register): words joined
// by +, the modifiers first and the key last -- mod+k, shift+/, /, escape.
// `mod` is the platform's command modifier: Cmd on Apple platforms, Ctrl
// elsewhere. Several combinations for one action are separated by spaces
// ("? mod+/"); the first is the one drawn. The glyph form a host already
// wrote ("⌥↑", "⌘D", "⇧⌘Z", "⌫") is read too: ⌘ is mod, ⌃ ctrl, ⌥ alt, ⇧
// shift.
//
// The kbd component owns how a combination reads (owner decision 2026-11-07,
// docs review R030, rule C04): on an Apple platform the modifiers are glyphs
// in the platform's order, side by side (⇧⌘P); elsewhere they are words in
// Ctrl+Shift+P order, and shortcutView() says to join them with + -- the kbd
// sheet shows the joins where keys are plain glyphs (a menu row, a tooltip)
// and hides them between caps, which stand apart. A host renders the view
// and never styles the keys. The caps below are the only table of key
// glyphs in the Framework.
//
// Nothing here holds state: every bundle may carry its own copy. The
// registry that does hold state is SF.shortcuts (./registry.mjs), published
// by core alone on the page's one SF.

const MODIFIERS = Object.freeze(['mod', 'ctrl', 'alt', 'shift', 'meta']);

// What a person reads on a key cap, per platform.
const MAC_CAPS = {mod: '⌘', meta: '⌘', ctrl: '⌃', alt: '⌥', shift: '⇧'};
const OTHER_CAPS = {mod: 'Ctrl', meta: 'Win', ctrl: 'Ctrl', alt: 'Alt', shift: 'Shift'};
// A cap of one character -- a letter, ⌘, ⇧, ↵ -- is a square key; a cap of
// several letters (Esc, Ctrl, Shift) hugs its word (sheet:
// .sf-button-shortcut-key--square). A modifier's cap is the platform's own
// word, so a page printed on a Mac and drawn on Windows widens by the
// difference: the keys are true to their caps, not to the widest platform
// (docs review R010, 2026-11-06).
const KEY_CAPS = {
  enter: '↵', return: '↵', escape: 'Esc', esc: 'Esc', tab: 'Tab', space: 'Space', backspace: '⌫', delete: 'Del',
  up: '↑', down: '↓', left: '←', right: '→', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→',
  home: 'Home', end: 'End', pageup: 'PgUp', pagedown: 'PgDn',
};
// An Apple keyboard's own signs where they differ (component.kbd 1.3.3, CM-9
// of ui-control research 2026-11-14-context-menu): forward delete is ⌦, as
// macOS menus print it; Del is a Windows word.
const MAC_KEY_CAPS = {delete: '⌦'};
// The names of KeyboardEvent.key for the words above.
const KEY_NAMES = {
  enter: 'Enter', return: 'Enter', escape: 'Escape', esc: 'Escape', tab: 'Tab', space: ' ', backspace: 'Backspace',
  delete: 'Delete', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', arrowup: 'ArrowUp',
  arrowdown: 'ArrowDown', arrowleft: 'ArrowLeft', arrowright: 'ArrowRight', home: 'Home', end: 'End',
  pageup: 'PageUp', pagedown: 'PageDown',
};
// KeyboardEvent.code of the punctuation a shortcut is usually written with,
// so the combination is heard on any keyboard layout.
const PUNCTUATION_CODES = {'/': 'Slash', '.': 'Period', ',': 'Comma', ';': 'Semicolon', "'": 'Quote', '[': 'BracketLeft', ']': 'BracketRight', '-': 'Minus', '=': 'Equal', '`': 'Backquote', '\\': 'Backslash'};
// The glyph form: a modifier sign, and the signs a key is written with.
const GLYPH_MODIFIERS = {'⌘': 'mod', '⌃': 'ctrl', '⌥': 'alt', '⇧': 'shift'};
const GLYPH_KEYS = {'↑': 'up', '↓': 'down', '←': 'left', '→': 'right', '⏎': 'enter', '↵': 'enter', '⎋': 'escape', '⌫': 'backspace', '⌦': 'delete'};
// A function key (F1-F24) reads as its name.
const FUNCTION_KEY = /^f(?:[1-9]|1[0-9]|2[0-4])$/u;

function isApplePlatform() {
  const platform = globalThis.navigator?.userAgentData?.platform || globalThis.navigator?.platform || '';
  return /mac|iphone|ipad|ipod/iu.test(platform);
}

// The glyph form ("⌥↑", "⌘D", "⇧⌘Z", "⌫", "Enter") as words, or null when the
// value is not written so.
function fromGlyphs(text) {
  let rest = text;
  const words = [];
  while ([...rest].length > 1 && GLYPH_MODIFIERS[rest[0]]) {
    words.push(GLYPH_MODIFIERS[rest[0]]);
    rest = rest.slice(1);
  }
  if (!words.length && !GLYPH_KEYS[rest]) return null;
  const key = GLYPH_KEYS[rest] ?? rest.toLowerCase();
  if (!key || /[\s+]/u.test(key)) return null;
  return [...words, key];
}

// Whether a written value is the notation above rather than text a page
// already wrote for people (⇧⌘L, «Ctrl K»): every word but the last a
// modifier, the last one character, a named key or a function key.
function isNotation(value) {
  const text = String(value ?? '').trim().toLowerCase();
  if (!text || /\s/u.test(text.replace(/\s*\+\s*/gu, '+'))) return false;
  if (text === '+') return true;
  const words = text.split('+').map((word) => word.trim());
  if (words.some((word) => !word)) return false;
  const key = words.at(-1) === 'plus' ? '+' : words.at(-1);
  return words.slice(0, -1).every((word) => MODIFIERS.includes(word))
    && ([...key].length === 1 || key in KEY_CAPS || FUNCTION_KEY.test(key));
}

// The keys a value stands for: a registered action's id ("block.duplicate")
// gives that action's keys, read from the page's one registry, so a menu
// entry, a tooltip or a <kbd data-sf-shortcut> names the action and never
// repeats its keys. Anything else is the value itself.
function resolveKeys(value) {
  const text = String(value ?? '').trim();
  if (!text || isNotation(text)) return text;
  const entry = globalThis.SF?.shortcuts?.get?.(text);
  return entry && typeof entry.keys === 'string' ? entry.keys : text;
}

// The first of several combinations written for one action ("? mod+/" is
// "?"); a value that is not a list of notations stays whole.
function firstCombination(value) {
  const text = String(value ?? '').trim();
  const parts = text.replace(/\s*\+\s*/gu, '+').split(/\s+/u);
  return parts.length > 1 && parts.every((one) => isNotation(one)) ? parts[0] : text;
}

/**
 * The combination as parts: `{modifiers: Set, key}`, or null when there is
 * none. `+` as the key itself is written `mod+plus`. The glyph form is read
 * too, and a registered action's id gives its first combination.
 */
function parseShortcut(value) {
  const raw = firstCombination(resolveKeys(value));
  if (!raw) return null;
  const glyphs = isNotation(raw) && !GLYPH_KEYS[raw] ? null : fromGlyphs(raw);
  const text = raw.toLowerCase();
  const words = glyphs ?? (text === '+' ? ['+'] : text.split('+').map((word) => word.trim()).filter(Boolean));
  if (!words.length) return null;
  const key = words.at(-1) === 'plus' ? '+' : words.at(-1);
  const modifiers = new Set(words.slice(0, -1).filter((word) => MODIFIERS.includes(word)));
  return {modifiers, key};
}

/**
 * Every combination a value names, separated by spaces ("? mod+/"), each as
 * parseShortcut gives it. A registered action's id gives all of its keys.
 */
function parseShortcuts(value) {
  const text = resolveKeys(value).trim();
  if (!text) return [];
  const parts = text.replace(/\s*\+\s*/gu, '+').split(/\s+/u);
  return parts.map((one) => parseShortcut(one)).filter(Boolean);
}

/**
 * The combination in one canonical form for this platform, so two
 * spellings of one press compare equal: mod is meta on an Apple platform
 * and ctrl elsewhere, the modifiers in ctrl, alt, shift, meta order and the
 * key last, a named key by one name ("esc" is "escape", "up" "arrowup").
 */
function shortcutId(parsed, apple = isApplePlatform()) {
  if (!parsed) return '';
  const has = (name) => parsed.modifiers.has(name);
  const held = {
    ctrl: has('ctrl') || (has('mod') && !apple),
    alt: has('alt'),
    shift: has('shift'),
    meta: has('meta') || (has('mod') && apple),
  };
  const key = KEY_NAMES[parsed.key] ? KEY_NAMES[parsed.key].toLowerCase().replace(/^ $/u, 'space') : parsed.key;
  return [...Object.keys(held).filter((name) => held[name]), key].join('+');
}

/**
 * What the keys read, one cap per key in the platform's words: {text, square},
 * square when the cap is one character.
 */
function shortcutCaps(parsed, apple = isApplePlatform()) {
  if (!parsed) return [];
  const caps = apple ? MAC_CAPS : OTHER_CAPS;
  const order = apple ? ['ctrl', 'alt', 'shift', 'mod', 'meta'] : ['mod', 'ctrl', 'meta', 'alt', 'shift'];
  const modifiers = [];
  for (const name of order.filter((one) => parsed.modifiers.has(one))) {
    // On a Mac mod and meta are one key, elsewhere mod and ctrl.
    if (modifiers.includes(caps[name])) continue;
    modifiers.push(caps[name]);
  }
  const key = (apple ? MAC_KEY_CAPS[parsed.key] : undefined) ?? KEY_CAPS[parsed.key] ?? (parsed.key.length === 1 ? parsed.key.toUpperCase() : parsed.key.charAt(0).toUpperCase() + parsed.key.slice(1));
  return [...modifiers, key].map((text) => ({text, square: [...text].length === 1}));
}

/**
 * What a host draws for a `shortcut` value: {keys: [{text, square}], join},
 * the keys in this platform's words and whether they are joined with + (not
 * on an Apple platform, and only between keys). A registered action's id
 * draws that action's first combination. A value that is not the notation --
 * text a page wrote for people, such as ⇧⌘L -- is one key of that text.
 * Empty: no keys.
 */
function shortcutView(value, apple = isApplePlatform()) {
  const text = firstCombination(resolveKeys(value));
  if (!text) return {keys: [], join: false};
  if (!isNotation(text)) return {keys: [{text, square: [...text].length === 1}], join: false};
  const keys = shortcutCaps(parseShortcut(text), apple);
  return {keys, join: !apple && keys.length > 1};
}

/**
 * The combination as one line of text in this platform's words, for a
 * place that holds text only (a title, a status message): ⇧⌘Z on an Apple
 * platform, Ctrl+Shift+Z elsewhere.
 */
function formatShortcut(value, apple = isApplePlatform()) {
  const view = shortcutView(value, apple);
  return view.keys.map((key) => key.text).join(view.join ? '+' : '');
}

/** The value of aria-keyshortcuts (WAI-ARIA 1.2): Meta+K, Control+K, /. */
function ariaKeyShortcuts(parsed, apple = isApplePlatform()) {
  if (!parsed) return '';
  const names = [];
  if (parsed.modifiers.has('ctrl') || (parsed.modifiers.has('mod') && !apple)) names.push('Control');
  if (parsed.modifiers.has('alt')) names.push('Alt');
  if (parsed.modifiers.has('shift')) names.push('Shift');
  if (parsed.modifiers.has('meta') || (parsed.modifiers.has('mod') && apple)) names.push('Meta');
  const key = KEY_NAMES[parsed.key] ?? (parsed.key === ' ' ? 'Space' : parsed.key.length === 1 ? parsed.key.toUpperCase() : parsed.key);
  return [...names, key === ' ' ? 'Space' : key].join('+');
}

// Whether the event's key is the combination's key. The printed key
// (KeyboardEvent.key) decides first. The physical key (KeyboardEvent.code)
// stands in only when the printed key is not a key of the same kind: a letter
// binding hears its code when the key printed no Latin letter (Cyrillic,
// Greek, a Mac's Option glyph), a digit binding when it printed no digit
// (AZERTY's & é "), punctuation as before. So mod+k works where the key types
// «л», while on QWERTZ, where Z and Y swap places, mod+z is the key that
// prints z and never the one in Y's place (desk return R1, 2026-12-11: the
// code match made one press fit both mod+z and mod+y).
function sameKey(event, key) {
  const name = KEY_NAMES[key];
  if (name) return event.key === name;
  const printed = String(event.key);
  if (printed.toLowerCase() === key) return true;
  if (/^[a-z]$/u.test(key)) return !/^[a-z]$/iu.test(printed) && event.code === `Key${key.toUpperCase()}`;
  if (/^[0-9]$/u.test(key)) return !/^[0-9]$/u.test(printed) && event.code === `Digit${key}`;
  return PUNCTUATION_CODES[key] !== undefined && event.code === PUNCTUATION_CODES[key];
}

/**
 * Whether a keydown is the combination. `modEither`: mod (and ctrl or meta
 * written alone) is Command or Control, whichever is held, on every platform
 * -- sf-search's and the composition overlay's reading, kept as they were.
 */
function matchesShortcut(event, parsed, apple = isApplePlatform(), {modEither = false} = {}) {
  if (!parsed || !event) return false;
  const has = (name) => parsed.modifiers.has(name);
  if (modEither) {
    const command = has('mod') || has('ctrl') || has('meta');
    const both = has('ctrl') && has('meta');
    const ctrl = Boolean(event.ctrlKey);
    const meta = Boolean(event.metaKey);
    if (both ? !(ctrl && meta) : command ? ctrl === meta : (ctrl || meta)) return false;
  } else {
    const wants = {
      ctrl: has('ctrl') || (has('mod') && !apple),
      meta: has('meta') || (has('mod') && apple),
    };
    if (Boolean(event.ctrlKey) !== wants.ctrl || Boolean(event.metaKey) !== wants.meta) return false;
  }
  if (Boolean(event.altKey) !== has('alt')) return false;
  // Shift is part of typing a punctuation mark on many layouts (? is shift+/):
  // a combination that does not name it does not mind it for punctuation, and
  // minds it for a letter, a digit or a named key.
  const punctuation = parsed.key.length === 1 && !/^[a-z0-9]$/u.test(parsed.key);
  if (!punctuation && Boolean(event.shiftKey) !== has('shift')) return false;
  if (punctuation && has('shift') && !event.shiftKey) return false;
  return sameKey(event, parsed.key);
}

/** A combination with mod, ctrl, alt or meta is a command even in a field. */
function isCommandShortcut(parsed) {
  return Boolean(parsed) && ['mod', 'ctrl', 'alt', 'meta'].some((name) => parsed.modifiers.has(name));
}

/** A combination that types a character when pressed in a field: a key of one character, with or without Shift. */
function isCharacterShortcut(parsed) {
  return Boolean(parsed) && !isCommandShortcut(parsed) && [...parsed.key].length === 1;
}

/** Whether focus is where a person types: a field, a select or editable text. */
function isEditableTarget(target) {
  const element = typeof globalThis.Element === 'function' && target instanceof globalThis.Element ? target : null;
  if (!element) return false;
  if (element.isContentEditable) return true;
  const tag = element.localName;
  if (tag === 'textarea' || tag === 'select') return true;
  if (tag !== 'input') return false;
  const type = (element.getAttribute('type') || 'text').toLowerCase();
  return !['button', 'submit', 'reset', 'checkbox', 'radio', 'range', 'color', 'file', 'image', 'hidden'].includes(type);
}


/***/ },

/***/ "6e7df62253e7"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CARET_HOLD: () => (/* binding */ CARET_HOLD),
/* harmony export */   caretBack: () => (/* binding */ caretBack),
/* harmony export */   restOf: () => (/* binding */ restOf)
/* harmony export */ });
// The caret of a field typed in place, when a page script draws the field's
// text again (a highlighter that rewrites a code block on every change of its
// text, as the Framework's did before component.highlight 1.11.4). Two states
// of the field are told apart (1.17.1):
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
const CARET_HOLD = 400;

// Inputs that leave the caret somewhere else than after what they put in: a
// word corrected behind the caret, a drop, undo and redo.
const ELSEWHERE = new Set(["insertReplacementText", "insertFromDrop", "deleteByDrag", "historyUndo", "historyRedo", "insertTranspose"]);

/**
 * What an input leaves in its place beside the caret: {after}, the characters
 * after the range it replaces, or for a deletion forward {before}, those before
 * it (Chromium gives Delete a range that ends at the caret, not after the
 * letter it takes). null where the input does not say.
 */
function restOf(inputType, before, after) {
    if (ELSEWHERE.has(inputType) || !Number.isFinite(before) || !Number.isFinite(after)) return null;
    return /^delete.*Forward$/u.test(inputType) ? {before} : {after};
}

/**
 * Where the caret goes back to, or null to leave it alone.
 * state: {phase: "typing", rest, until} or {phase: "typed", at, text, until};
 * seen: {now, at, text, focused} -- the time, the caret (a number, or "end"
 * when the selection is not in the field), the field's text, and whether the
 * field still has the focus.
 */
function caretBack(state, seen) {
    if (!state || seen.now > state.until) return null;
    if (state.phase === "typing") {
        // The person's own change: only a caret that is lost (thrown to the
        // start or out of the field) comes back, to where the input leaves it.
        if (!state.rest) return null;
        const due = state.rest.before ?? Math.max(0, seen.text.length - state.rest.after);
        const lost = !seen.focused || seen.at === "end" || (seen.at === 0 && due > 0);
        return lost ? due : null;
    }
    // Another text is not a redraw of what was typed: an input that no
    // beforeinput announced. The highlighter trims the text it draws.
    if (seen.text.trim() !== state.text.trim()) return null;
    return !seen.focused || seen.at !== state.at ? state.at : null;
}


/***/ },

/***/ "8d9331f1f24f"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   TABS: () => (/* binding */ TABS),
/* harmony export */   catalogueAt: () => (/* binding */ catalogueAt),
/* harmony export */   groupIcon: () => (/* binding */ groupIcon),
/* harmony export */   groupWordKey: () => (/* binding */ groupWordKey),
/* harmony export */   itemKey: () => (/* binding */ itemKey),
/* harmony export */   itemsFor: () => (/* binding */ itemsFor),
/* harmony export */   pick: () => (/* binding */ pick),
/* harmony export */   pushRecent: () => (/* binding */ pushRecent),
/* harmony export */   searchItems: () => (/* binding */ searchItems),
/* harmony export */   sectionForPlace: () => (/* binding */ sectionForPlace),
/* harmony export */   sectionsOf: () => (/* binding */ sectionsOf),
/* harmony export */   skeletonOf: () => (/* binding */ skeletonOf),
/* harmony export */   tabForPlace: () => (/* binding */ tabForPlace),
/* harmony export */   toggleFavourite: () => (/* binding */ toggleFavourite),
/* harmony export */   typeWordKey: () => (/* binding */ typeWordKey)
/* harmony export */ });
/* harmony import */ var _composition_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("25f3c56d5d87");
/* harmony import */ var _tree_mjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("c584913fd94f");
// The one catalogue of sf-editor: every way to insert (the + between blocks,
// / in text, the library on the left) reads it. It is Part A's catalogue of
// the registry (tabs Text and Blocks, the fixed groups, variants) narrowed to
// a place: what a slot cannot take is hidden, not greyed out, and a tab with
// nothing that fits is left out. Search covers names, keywords and the group
// in both languages; Favourites and Recent sit on top. A variant's picture is
// drawn from the variant itself (skeleton), never by hand.
//
// Since 1.1.0 (visual parity, 2026-11-04) the library is a list of sections,
// each with the Framework's icon and word (CATALOGUE_GROUP_TABLE) and a count,
// in the Framework's order (CATALOGUE_GROUPS); a product's own group follows.
//
// Since 1.2.0 (the ui-editor host's G-20, 2026-11-04) the + and / catalogue
// are that same list of sections (no Text/Blocks tabs): the + between
// sections opens on the sections, the + in a text flow and / on Text. A type
// stands in its own section and in each also_in section (core.runtime
// 1.27.0), counted in each; a search lists it once, under its own section.





const TABS = Object.freeze(["text", "blocks"]);
const TEXT_FLOWS = new Set(["layout.area", "content.document", "content.quote", "content.alert", "content.details", "content.step", "content.tab", "content.card", "content.list-item", "content.grid", "content.media"]);
const RECENT_LIMIT = 8;
// A product group the Framework does not name (a type's own namespace) gets this icon.
const OTHER_GROUP_ICON = "widgets";
const OTHER_TYPE_ICON = "widgets";

/** The word key of a catalogue group: the Framework's for its own groups, group-<id> for a product's. */
const groupWordKey = (group) => _composition_mjs__WEBPACK_IMPORTED_MODULE_0__.CATALOGUE_GROUP_TABLE[group]?.label_key ?? `group-${group}`;

/** The icon of a catalogue group (a SIMAI Framework icon name). */
const groupIcon = (group) => _composition_mjs__WEBPACK_IMPORTED_MODULE_0__.CATALOGUE_GROUP_TABLE[group]?.icon ?? OTHER_GROUP_ICON;

/** The word of a type with no label_key of its own: type-<type with dashes>, from the editor's lang files. */
const typeWordKey = (type) => `type-${String(type).replace(/[^a-z0-9]+/gu, "-")}`;

/** The key of a catalogue item: its type and variant. */
const itemKey = (item) => `${item.type}${item.variant ? `#${item.variant}` : ""}`;

/** Which tab a place opens on: inside a text flow, Text; between sections, Blocks. */
function tabForPlace(model, place) {
    const parent = place ? model.node(place.parent) : null;
    return parent && TEXT_FLOWS.has(parent.type) ? "text" : "blocks";
}

/**
 * The items a place takes (or, with no place, those that have some place in
 * the page): each type once, as its first variant. `word(key)` names them.
 */
function itemsFor(model, place, word = (key) => key) {
    const registry = model.registry;
    const listed = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].catalogue(registry, place ? {parent: model.node(place.parent)?.type, slot: place.slot} : {}).entries;
    const items = [];
    for (const entry of listed) {
        const manifest = registry.types.get(entry.type);
        if (!model.rights.layout && manifest.category === "layout") continue;
        // A type the host's site does not print is not offered (printedTypes).
        if (!model.prints(entry.type, place)) continue;
        if (place ? !model.accepts(place.parent, place.slot, entry.type) || model.placeLock(place.parent) : !model.placeFor(entry.type)) continue;
        const base = {type: entry.type, group: entry.group, groups: [entry.group, ...(entry.also_in ?? [])], tab: entry.tab, order: entry.order, icon: entry.icon ?? groupIcon(entry.group) ?? OTHER_TYPE_ICON, keywords: entry.keywords ?? {}, site: (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isComposed)(manifest), variants: entry.variants.length};
        const typeKey = entry.label_key ?? typeWordKey(entry.type);
        const typeLabel = word(typeKey);
        // Two levels (S3, owner 2026-12-11): sections, then blocks. A type
        // with variants is one row; it goes in as its first variant and the
        // variant is chosen after the insert. Its variants' names still find it.
        if (entry.variants.length) {
            const [first] = entry.variants;
            items.push({...base, variant: first.id, label: typeLabel, labelKeys: [typeKey, ...entry.variants.map((variant) => variant.label_key)], typeLabel, ...(first.preview ? {preview: first.preview} : {})});
        } else items.push({...base, label: typeLabel, labelKeys: [typeKey], typeLabel, ...(entry.preview ? {preview: entry.preview} : {})});
    }
    return items;
}

/**
 * The catalogue at a place: {tab, tabs: [{id, groups: [{id, items}]}]}, the
 * tab the place opens on first; tabs with nothing are left out.
 */
function catalogueAt(model, place, {word = (key) => key, groups = []} = {}) {
    const items = itemsFor(model, place, word);
    const tabs = TABS.map((id) => {
        const own = items.filter((item) => item.tab === id);
        const order = [...groups, ...new Set(own.map((item) => item.group))];
        const named = [...new Set(order)].map((group) => ({id: group, items: own.filter((item) => item.group === group)})).filter((group) => group.items.length);
        return {id, groups: named, count: own.length};
    }).filter((tab) => tab.count);
    const wanted = tabForPlace(model, place);
    const tab = tabs.some((entry) => entry.id === wanted) ? wanted : tabs[0]?.id ?? wanted;
    return {tab, tabs, items};
}

/** The section a place opens on: Text inside a text flow and for /, the list of sections between blocks. */
function sectionForPlace(model, place, mode = "plus") {
    return mode === "slash" || tabForPlace(model, place) === "text" ? "text" : "";
}

/**
 * The library's sections: [{id, icon, labelKey, count, types: [{type, label,
 * icon, site, items}]}], the Framework's groups in its order, then a
 * product's own; a section with nothing is left out. A type with variants
 * holds one item per variant, a type without one item; count is the types.
 * A type stands in each of its groups (also_in), unless `own` (a search):
 * then under its own group only, so it is named once.
 */
function sectionsOf(items, {own = false} = {}) {
    const groupsOf = (item) => (own || !Array.isArray(item.groups) ? [item.group] : item.groups);
    const order = [..._composition_mjs__WEBPACK_IMPORTED_MODULE_0__.CATALOGUE_GROUPS, ...new Set(items.flatMap(groupsOf))];
    return [...new Set(order)].map((id) => {
        const types = [];
        // A section's own blocks first, then those that also stand in it
        // (also_in), as the prototype lists the button last in Text.
        const here = items.filter((entry) => groupsOf(entry).includes(id));
        for (const item of [...here.filter((entry) => entry.group === id), ...here.filter((entry) => entry.group !== id)]) {
            let type = types.find((entry) => entry.type === item.type);
            if (!type) {
                type = {type: item.type, label: item.typeLabel, icon: item.icon, site: item.site, items: []};
                types.push(type);
            }
            type.items.push(item);
        }
        return {id, icon: groupIcon(id), labelKey: groupWordKey(id), count: types.length, types};
    }).filter((section) => section.count);
}

/**
 * Search across every tab and group: names, keywords and the group, in every
 * language given. `words(key)` gives a word in every language (the editor's
 * and the host's), so a block is found by its name in any of them.
 */
function searchItems(items, query, {word = (key) => key, words = () => [], locales = ["en", "ru"]} = {}) {
    const wanted = String(query ?? "").trim().toLowerCase();
    if (!wanted) return items;
    const parts = wanted.split(/\s+/u);
    // The block whose own name holds the words comes first: «список» finds
    // the text list before the dropdown its keywords also name (1.12.0).
    const rank = (item) => {
        const name = `${item.label ?? ""} ${item.typeLabel ?? ""}`.toLowerCase();
        if (name.startsWith(wanted)) return 0;
        return parts.every((part) => name.includes(part)) ? 1 : 2;
    };
    return items.filter((item) => {
        const haystack = [
            item.label, item.typeLabel, item.type, item.variant ?? "", word(groupWordKey(item.group)),
            ...(item.labelKeys ?? []).flatMap((key) => words(key)), ...words(groupWordKey(item.group)),
            ...locales.flatMap((locale) => item.keywords?.[locale] ?? []),
        ].join(" ").toLowerCase();
        return parts.every((part) => haystack.includes(part));
    }).map((item, index) => ({item, index, rank: rank(item)}))
        .sort((a, b) => a.rank - b.rank || a.index - b.index)
        .map((entry) => entry.item);
}

/** Recent: the newest first, each once, at most eight. */
function pushRecent(recent, item) {
    const key = typeof item === "string" ? item : itemKey(item);
    return [key, ...(Array.isArray(recent) ? recent : []).filter((entry) => entry !== key)].slice(0, RECENT_LIMIT);
}

function toggleFavourite(favourites, item) {
    const key = typeof item === "string" ? item : itemKey(item);
    const list = Array.isArray(favourites) ? favourites : [];
    return list.includes(key) ? list.filter((entry) => entry !== key) : [...list, key];
}

/** The items of a key list that this place takes, in the list's order. */
function pick(items, keys) {
    const byKey = new Map(items.map((item) => [itemKey(item), item]));
    return (Array.isArray(keys) ? keys : []).map((key) => byKey.get(key)).filter(Boolean);
}

/**
 * A variant's picture as a skeleton: the variant's own tree with its type's
 * effective values (parameter_defaults under its own props), so two variants
 * that differ look apart. Text is bars, a heading a thicker bar, a picture a
 * tinted box, a button an accent pill (outlined when it is outlined), an icon
 * or an icon button an accent dot, a badge a short pill, a section its
 * background and width, a grid its columns, a spacer a gap.
 * [{kind, columns?, look?, background?, width?, children?}]
 */
function skeletonOf(model, item) {
    const manifest = model.registry.types.get(item.type);
    if (!manifest) return [];
    const node = (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isComposed)(manifest) ? manifest.composed.root : model.sample(item);
    return node ? [shapeOf(node, model)] : [];
}

function columnsOf(value) {
    if (Number.isInteger(value)) return value;
    if ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(value)) return Number(value.lg ?? value.md ?? value.xs ?? 1) || 1;
    return 1;
}

/** What a node prints: its own props over its type's parameter defaults. */
function propsOf(node, model) {
    const manifest = model.registry.types.get(node.type);
    return _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].effectiveProps ? _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].effectiveProps(node, manifest) : (node.props ?? {});
}

/** A row of `columns` cells holding the children, empty cells where a column has none. */
function rowOf(columns, children, cell = {kind: "cell"}) {
    const count = Math.max(1, Math.min(4, columns));
    const cells = Array.from({length: count}, (_, index) => children[index] ?? cell);
    return {kind: "row", columns: count, children: cells};
}

function shapeOf(node, model) {
    const children = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.childrenOf)(node).map((child) => shapeOf(child.node, model));
    const props = propsOf(node, model);
    switch (node.type) {
    case "content.heading": return {kind: "heading", level: node.data?.level ?? 2};
    case "content.paragraph":
    case "content.list-item": return {kind: "text"};
    case "content.list": return {kind: "list", children};
    case "content.figure":
    case "content.media": return {kind: "picture", children};
    case "content.divider": return {kind: "line"};
    case "content.code":
    case "content.table": return {kind: "box"};
    case "content.card": return {kind: "card"};
    case "element.button": return {kind: "button", look: props.appearance === "outline" ? "outline" : "fill", icon: Boolean(props.icon)};
    case "element.button-icon":
    case "element.icon": return {kind: "dot"};
    case "element.badge": return {kind: "badge"};
    case "layout.spacer": return {kind: "gap"};
    case "form.input":
    case "form.select": return {kind: "field"};
    case "form.textarea": return {kind: "field", tall: true};
    case "form.checkbox":
    case "form.switch": return {kind: "text"};
    case "form.form": return {kind: "stack", children: children.length ? children : [{kind: "field"}, {kind: "field"}, {kind: "button", look: "fill"}]};
    case "layout.area": return {kind: "stack", children: children.length ? children : [{kind: "heading", level: 3}, {kind: "text"}, {kind: "text"}]};
    case "layout.columns": return rowOf(children.length || columnsOf(props.columns), children);
    case "layout.grid": return rowOf(columnsOf(props.columns), children.length ? children : [], {kind: "card"});
    case "layout.section":
    case "layout.container": {
        const columns = columnsOf(props.columns);
        const inner = columns > 1 ? [rowOf(columns, children)] : children.length ? children : [{kind: "box"}];
        return {kind: "section", background: String(props.background ?? "none"), width: String(props.width ?? "full"), children: inner};
    }
    default: {
        if (/button/u.test(node.type)) return {kind: "button", look: "fill"};
        const columns = columnsOf(props.columns ?? props.cols);
        // A block with data draws its records as the variant lays them out:
        // cards in its columns, or one under another, below its own slots (an
        // intro heading). Variants that differ by their columns so look apart.
        if (model.registry.types.get(node.type)?.data_bindings) {
            const records = columns > 1
                ? {kind: "row", columns: Math.min(4, columns), children: Array.from({length: Math.min(4, columns)}, () => ({kind: "card"}))}
                : {kind: "stack", children: [{kind: "card"}, {kind: "card"}]};
            return children.length ? {kind: "stack", children: [...children, records]} : records;
        }
        if (!children.length) return {kind: "box"};
        return columns > 1 ? {kind: "row", columns, children} : {kind: "stack", children};
    }
    }
}


/***/ },

/***/ "25f3c56d5d87"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BLOCK_STANDARD: () => (/* binding */ BLOCK_STANDARD),
/* harmony export */   BUILTIN_EDITOR_MANIFESTS: () => (/* binding */ BUILTIN_EDITOR_MANIFESTS),
/* harmony export */   BUILTIN_TYPE_MANIFESTS: () => (/* binding */ BUILTIN_TYPE_MANIFESTS),
/* harmony export */   CATALOGUE_GROUPS: () => (/* binding */ CATALOGUE_GROUPS),
/* harmony export */   CATALOGUE_GROUP_TABLE: () => (/* binding */ CATALOGUE_GROUP_TABLE),
/* harmony export */   COMPOSED_EXTENSION: () => (/* binding */ COMPOSED_EXTENSION),
/* harmony export */   DATA_EXTENSION: () => (/* binding */ DATA_EXTENSION),
/* harmony export */   EDITOR_FIELD_WORDS: () => (/* binding */ EDITOR_FIELD_WORDS),
/* harmony export */   EDITOR_WORDS_OWNER: () => (/* binding */ EDITOR_WORDS_OWNER),
/* harmony export */   MODIFIERS_EXTENSION: () => (/* binding */ MODIFIERS_EXTENSION),
/* harmony export */   UTILITY_BREAKPOINTS: () => (/* binding */ UTILITY_BREAKPOINTS),
/* harmony export */   catalogueEntry: () => (/* binding */ catalogueEntry),
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__),
/* harmony export */   inlineLength: () => (/* binding */ inlineLength),
/* harmony export */   isBreakpointValue: () => (/* binding */ isBreakpointValue),
/* harmony export */   isComposed: () => (/* binding */ isComposed),
/* harmony export */   isResponsive: () => (/* binding */ isResponsive),
/* harmony export */   normalizeInline: () => (/* binding */ normalizeInline),
/* harmony export */   readInlineDom: () => (/* binding */ readInlineDom),
/* harmony export */   renderInlineDom: () => (/* binding */ renderInlineDom),
/* harmony export */   sliceInline: () => (/* binding */ sliceInline),
/* harmony export */   startInlineEdit: () => (/* binding */ startInlineEdit),
/* harmony export */   textFields: () => (/* binding */ textFields),
/* harmony export */   textOffset: () => (/* binding */ textOffset),
/* harmony export */   valuesByBreakpoint: () => (/* binding */ valuesByBreakpoint)
/* harmony export */ });
// The Framework's Composition as the page already has it (E5 of the block
// standard plan): the core runtime publishes it as SF.Composition before any
// smart element loads, so the editor takes that one and bundles no copy of
// its own. One Composition on the page: the drawing, the check and the
// custom elements it defines are the site's, never a second, older set.
//
// Only the three extension names below are not published by the runtime;
// they are names of the Document format, fixed by the standard.

const runtime = globalThis.SF?.Composition;
if (!runtime || typeof runtime.render !== "function") {
    throw new Error("sf-editor needs the SIMAI Framework core runtime (SF.Composition) loaded before it");
}

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (runtime);

/** Whether the runtime speaks the block standard (core.runtime 1.81.0): marks and fields edited in place. */
const BLOCK_STANDARD = typeof runtime.inPlaceKind === "function";

const COMPOSED_EXTENSION = "simai.composition:composed";
const DATA_EXTENSION = "simai.composition:data";
const MODIFIERS_EXTENSION = "simai.composition:modifiers";

const {
    BUILTIN_EDITOR_MANIFESTS,
    BUILTIN_TYPE_MANIFESTS,
    CATALOGUE_GROUPS,
    CATALOGUE_GROUP_TABLE,
    EDITOR_FIELD_WORDS,
    EDITOR_WORDS_OWNER,
    UTILITY_BREAKPOINTS,
} = runtime;

// Functions are called through the runtime, so a newer core loaded later is the one that answers.
const catalogueEntry = (...args) => runtime.catalogueEntry(...args);
const inlineLength = (...args) => runtime.inlineLength(...args);
const isBreakpointValue = (...args) => runtime.isBreakpointValue(...args);
const isComposed = (...args) => runtime.isComposed(...args);
const isResponsive = (...args) => runtime.isResponsive(...args);
const normalizeInline = (...args) => runtime.normalizeInline(...args);
const readInlineDom = (...args) => runtime.readInlineDom(...args);
const renderInlineDom = (...args) => runtime.renderInlineDom(...args);
const sliceInline = (...args) => runtime.sliceInline(...args);
const startInlineEdit = (...args) => runtime.startInlineEdit(...args);
const textFields = (...args) => runtime.textFields(...args);
const textOffset = (...args) => runtime.textOffset(...args);
const valuesByBreakpoint = (...args) => runtime.valuesByBreakpoint(...args);


/***/ },

/***/ "455cebeb1238"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   DOCUMENT_PORT: () => (/* binding */ DOCUMENT_PORT),
/* harmony export */   DocumentSession: () => (/* binding */ DocumentSession),
/* harmony export */   SAFE_HREF: () => (/* binding */ SAFE_HREF),
/* harmony export */   capabilitiesOf: () => (/* binding */ capabilitiesOf),
/* harmony export */   findArea: () => (/* binding */ findArea),
/* harmony export */   isDocumentPort: () => (/* binding */ isDocumentPort),
/* harmony export */   portId: () => (/* binding */ portId),
/* harmony export */   putArea: () => (/* binding */ putArea),
/* harmony export */   unmarkedArea: () => (/* binding */ unmarkedArea)
/* harmony export */ });
// The editor's side of simai.document-port (SIMAI Framework, editions 1.0.0-1.1.0, contract file 1.0.2):
// one storage element, a value per language and one revision for all. The
// host hands a port {id: "simai.document-port", capabilities, send(intent,
// payload) -> Promise<answer>}; this session asks it to load, then saves the
// language being edited as drafts against the revision it was given, and
// keeps the unsaved input through every answer that is not applied.
//
// Answers are taken as the port gives them: applied | conflict | refused |
// unavailable with the port's reasons. A send that throws or rejects is read
// as unavailable / storage-unavailable. A conflict is never repeated
// unchanged: the person keeps their version (a new save against the stored
// revision) or takes the stored one. An unavailable save is repeated with the
// same input and the same client_key, after retry_after when the host gave
// it; session-expired waits for retry() after sign-in. With the capabilities
// publish and history the session also publishes, rolls back, lists the
// history and restores a draft (port editions 1.0.0-1.1.0 name them alike).
//
// 1.1.0, origin-levels (owner yes 2026-12-16, q-39185304b9): a part of the
// page that comes from the section or the site is edited where it is stored.
// openLevel(area) asks the host for that level and gives a second session
// bound to it; the page's own value does not change. The parents' rights,
// roles (changed_by) and a link that stays on the host are read for drawing
// only. «Replace for this page» is an explicit command: replaceArea copies the
// inherited part into this page's value in every language, and every save to
// such a host names the areas it replaces (an empty list included).

const DOCUMENT_PORT = "simai.document-port";

const ANSWERS = new Set(["applied", "conflict", "refused", "unavailable"]);
/** A link to a level's own editor that stays on the host (port 1.1.0 SAFE_HREF): a path not starting // or /\, or https. */
const SAFE_HREF = /^(?:\/(?![\/\\])|https:\/\/)[^\s\\]*$/u;
/** An area (Composition Region) name as document.open-level and replace take it. */
const AREA_NAME = /^[a-z][a-z0-9-]{0,31}$/u;
const MARK = "simai:area";
/** At most five roles name who changes a level (changed_by), each at most 120 characters. */
const MAX_CHANGED_BY = 5;

/** The regions shell of a document: its root, or (a value from before 1.0.3) the layout.regions under a layout.page. */
function shellOf(document) {
    const root = document?.root;
    if (root?.type === "layout.regions") return root;
    return (root?.slots?.default ?? []).find((node) => node?.type === "layout.regions") ?? null;
}

/** The region (area) of a document named name, or null. */
function findArea(document, name) {
    return (shellOf(document)?.slots?.regions ?? []).find((region) => region?.props?.name === name) ?? null;
}

/** A region without the port's area mark (the mark is the host's, never stored). */
function unmarkedArea(region) {
    const copy = structuredClone(region);
    if (copy?.extensions && typeof copy.extensions === "object") {
        delete copy.extensions[MARK];
        if (!Object.keys(copy.extensions).length) delete copy.extensions;
    }
    return copy;
}

/** A copy of a level's value with its area named as region's name put in its place (unmarked); null when it lacks that area. */
function putArea(document, region) {
    const copy = structuredClone(document);
    const regions = shellOf(copy)?.slots?.regions;
    const index = Array.isArray(regions) ? regions.findIndex((one) => one?.props?.name === region?.props?.name) : -1;
    if (index < 0) return null;
    regions[index] = unmarkedArea(region);
    return copy;
}

/** The port's id, read the way the Framework's connect-port reads it (id, else port). */
function portId(port) {
    if (!port || typeof port !== "object") return "";
    if (typeof port.id === "string" && port.id) return port.id;
    if (typeof port.port === "string" && port.port) return port.port;
    return "";
}

/** A document port: named simai.document-port and able to send. */
function isDocumentPort(port) {
    return portId(port) === DOCUMENT_PORT && typeof port.send === "function";
}

/** The capabilities a port announces, as a set of names (a list or an object of names). */
function capabilitiesOf(port) {
    const given = port?.capabilities;
    if (Array.isArray(given)) return new Set(given.filter((name) => typeof name === "string"));
    if (given && typeof given === "object") return new Set(Object.keys(given).filter((name) => given[name]));
    return new Set();
}

function randomKey() {
    const crypto = globalThis.crypto;
    if (crypto?.randomUUID) return crypto.randomUUID();
    return `k-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** One answer object, whatever the port gave: an unknown shape is a port failure. */
function normalize(answer) {
    if (answer && typeof answer === "object" && ANSWERS.has(answer.answer)) return answer;
    return {answer: "unavailable", reason: "storage-unavailable", message: "The port gave no answer object."};
}

/**
 * The session of one storage element.
 *
 * state: idle (nothing loaded) | loading | ready (saved, nothing pending) |
 * pending (an edit waits for its save) | saving | conflict | refused |
 * unavailable | failed (the load was not applied).
 * Listeners get {type: "state" | "loaded" | "taken"} after each step.
 */
class DocumentSession {
    constructor(port, {delay = 800, key = randomKey, timers = globalThis} = {}) {
        this.port = port;
        this.delay = delay;
        this.key = key;
        this.timers = timers;
        this.capabilities = capabilitiesOf(port);
        this.listeners = new Set();
        this.state = "idle";
        this.reason = "";
        this.element = null;
        this.pending = null;
        this.flight = null;
        this.conflict = null;
        this.timer = null;
        this.closed = false;
        // Areas a save names in replace (origin-levels): those «replace for this page» copied in.
        this.replacing = new Set();
    }

    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    emit(type) {
        for (const listener of this.listeners) listener({type, session: this});
    }

    set(state, reason = "") {
        this.state = state;
        this.reason = reason;
        this.emit("state");
    }

    async send(intent, payload) {
        try {
            return normalize(await this.port.send(intent, payload));
        } catch (error) {
            return {answer: "unavailable", reason: "storage-unavailable", message: String(error?.message ?? error)};
        }
    }

    get revision() {
        return this.element?.revision ?? null;
    }

    get languages() {
        return Array.isArray(this.element?.languages) ? this.element.languages : [];
    }

    get rights() {
        return this.element?.rights ?? {};
    }

    /** Whether the reader may write this language. */
    canWrite(language) {
        const rights = this.rights;
        if (rights.save !== true) return false;
        if (Array.isArray(rights.languages) && !rights.languages.includes(language)) return false;
        return true;
    }

    /** The stored value of a language, or null when it has none. */
    valueOf(language) {
        const values = this.element?.values;
        return values && Object.prototype.hasOwnProperty.call(values, language) ? values[language] : null;
    }

    /**
     * What the editor shows for a language: with the levels capability the
     * resolved document of this revision (every region marked with its origin
     * under extensions["simai:area"], port 1.0.3), else the stored value. A
     * resolved document saved as shown keeps inherited areas inheriting: the
     * host stores this level's areas and drops the marks.
     */
    shownOf(language) {
        const resolved = this.element?.resolved;
        if (resolved && this.resolvedAt === this.revision && Object.prototype.hasOwnProperty.call(resolved, language)) return resolved[language];
        return this.valueOf(language);
    }

    /** Notes the revision the element's resolved documents belong to, when it carries them. */
    markResolved() {
        this.resolvedAt = this.element?.resolved && typeof this.element.resolved === "object" ? this.revision : undefined;
    }

    async load() {
        this.set("loading");
        const answer = await this.send("document.load", {});
        if (this.closed) return answer;
        if (answer.answer !== "applied") {
            this.set("failed", answer.reason ?? "");
            return answer;
        }
        this.element = answer.data ?? {};
        this.markResolved();
        this.pending = null;
        this.conflict = null;
        this.emit("loaded");
        this.set("ready");
        return answer;
    }

    /** An edit of one language: kept as pending and saved after the delay. */
    edit(language, value) {
        if (this.closed || !this.element) return false;
        if (!this.canWrite(language)) return false;
        this.pending = {...(this.pending ?? {}), [language]: value};
        // New input is a new write: a key belongs to one input.
        this.pendingKey = null;
        if (this.state === "conflict" || this.state === "refused" && this.reason === "session-expired") {
            this.emit("state");
            return true;
        }
        this.set("pending");
        this.schedule(this.delay);
        return true;
    }

    schedule(ms) {
        if (this.timer) this.timers.clearTimeout(this.timer);
        this.timer = this.timers.setTimeout(() => {
            this.timer = null;
            this.save();
        }, Math.max(0, ms));
    }

    /** Saves what is pending now, if nothing is on its way; another edit meanwhile waits for the answer. */
    async save() {
        if (this.closed || !this.pending || this.flight || this.state === "conflict") return null;
        const values = this.pending;
        this.pendingKey = this.pendingKey ?? this.key();
        const payload = {values, expected_revision: this.revision, client_key: this.pendingKey};
        // A host with origin-levels hears every save's replacements, an empty list included:
        // an inherited area it carries without the name is refused, never copied in silently.
        const replace = this.originLevels ? [...this.replacing].sort() : null;
        if (replace) payload.replace = replace;
        this.set("saving");
        this.flight = payload;
        const sending = this.send("document.save", payload);
        this.sending = sending;
        const answer = await sending;
        this.flight = null;
        this.sending = null;
        if (this.closed) return answer;
        const changedMeanwhile = this.pending !== values;
        if (answer.answer === "applied") {
            const data = answer.data ?? {};
            const stored = data.values && typeof data.values === "object" ? data.values : values;
            const next = {...(this.element?.values ?? {})};
            for (const [language, value] of Object.entries(stored)) {
                if (value === null) delete next[language];
                else next[language] = value;
            }
            // What was saved is what is shown now: the resolved documents follow it.
            const shown = this.resolvedAt === this.revision && this.element?.resolved ? {...this.element.resolved} : null;
            if (shown) for (const [language, value] of Object.entries(values)) if (value !== null) shown[language] = value;
            this.element = {...this.element, revision: data.revision ?? this.revision, values: next, ...(shown ? {resolved: shown} : {})};
            if (shown) this.resolvedAt = this.revision;
            if (data.resolved && typeof data.resolved === "object" && !changedMeanwhile) this.element.resolved = data.resolved;
            for (const name of replace ?? []) this.replacing.delete(name);
            if (changedMeanwhile) {
                // Only what came after this save is still unsaved.
                const rest = {};
                for (const [language, value] of Object.entries(this.pending)) if (values[language] !== value) rest[language] = value;
                this.pending = Object.keys(rest).length ? rest : null;
                this.pendingKey = null;
            } else {
                this.pending = null;
                this.pendingKey = null;
            }
            if (this.pending) {
                this.set("pending");
                this.schedule(0);
            } else {
                this.set("ready");
            }
            return answer;
        }
        if (answer.answer === "conflict") {
            this.conflict = {reason: answer.reason ?? "stale-revision", revision: answer.current_revision ?? answer.current?.revision ?? null, current: answer.current ?? null};
            this.pendingKey = null;
            this.set("conflict", this.conflict.reason);
            return answer;
        }
        if (answer.answer === "unavailable") {
            if (changedMeanwhile) this.pendingKey = null;
            this.set("unavailable", answer.reason ?? "storage-unavailable");
            const after = Number(answer.retry_after);
            this.schedule(Number.isFinite(after) && after > 0 ? after * 1000 : Math.max(this.delay * 4, 3000));
            return answer;
        }
        // refused: nothing written. session-expired waits for retry(); any
        // other refusal waits for a new edit or retry().
        this.pendingKey = null;
        this.refusal = answer;
        this.set("refused", answer.reason ?? "");
        return answer;
    }

    /**
     * Saves what is pending now, without the delay, and waits for the answer
     * (a save already on its way included): whether nothing is left unsaved.
     * A conflict, a refusal or an unavailable storage leaves it unsaved.
     * An unavailable storage is asked once more now, not after its
     * retry_after (1.16.3): leaving does not wait out the host's delay.
     */
    async flush() {
        for (let round = 0; round < 4 && !this.closed; round += 1) {
            // A request already on its way is waited for, and its answer
            // decides: unavailable stops here, with no request of this call's
            // own (desk return on 1.16.3: two leaves at once asked four times).
            if (this.sending) {
                const answer = await this.sending;
                if (answer?.answer === "unavailable") break;
                continue;
            }
            if (!this.pending || !["pending", "unavailable"].includes(this.state)) break;
            if (this.timer) {
                this.timers.clearTimeout(this.timer);
                this.timer = null;
            }
            const answer = await this.save();
            // Unavailable again: the scheduled retry stays; the caller hears it is unsaved.
            if (answer?.answer === "unavailable") break;
        }
        return this.settled;
    }

    /** Repeats the pending save now (after sign-in, or a refusal the person dealt with). */
    retry() {
        if (!this.pending || this.state === "conflict") return null;
        if (this.timer) {
            this.timers.clearTimeout(this.timer);
            this.timer = null;
        }
        this.set("pending");
        return this.save();
    }

    /** Conflict: keep the person's version, written against the stored revision. */
    keepMine() {
        if (this.state !== "conflict" || !this.conflict) return null;
        const current = this.conflict.current;
        this.element = {...this.element, ...(current ?? {}), revision: this.conflict.revision ?? current?.revision ?? this.revision};
        this.conflict = null;
        this.pendingKey = null;
        this.set("pending");
        return this.save();
    }

    /** Conflict: take the stored version; the unsaved input is let go. */
    takeTheirs() {
        if (this.state !== "conflict" || !this.conflict) return false;
        const current = this.conflict.current;
        this.element = {...this.element, ...(current ?? {}), revision: this.conflict.revision ?? current?.revision ?? this.revision};
        if (current?.resolved) this.markResolved();
        this.conflict = null;
        this.pending = null;
        this.pendingKey = null;
        this.emit("taken");
        this.set("ready");
        return true;
    }

    // Publish and history through the editor (owner 2026-12-10): the editor
    // sends the port's own intents when the port announces the capability,
    // and shows the answer where the button was pressed. A page saves first:
    // only a revision the storage holds is published or taken back from.

    /** The live publication the element answered on load, or null. */
    get published() {
        return this.element?.published ?? null;
    }

    /** Whether the port publishes (capability publish) and the reader may. */
    get canPublish() {
        return this.capabilities.has("publish") && this.rights.publish === true;
    }

    /** Whether the port keeps the element's drafts (capability history). */
    get hasHistory() {
        return this.capabilities.has("history");
    }

    /** Whether nothing is unsaved or on its way: the revision is the page as shown. */
    get settled() {
        return Boolean(this.element) && !this.pending && !this.flight && this.state === "ready";
    }

    /** document.publish of the current draft revision. */
    async publish() {
        if (this.closed || !this.canPublish || !this.settled) return {answer: "refused", reason: "unsaved"};
        const answer = await this.send("document.publish", {revision: this.revision, client_key: this.key(), expected_published: this.published?.id ?? null});
        if (this.closed) return answer;
        if (answer.answer === "applied" && answer.data?.publication) this.element = {...this.element, published: answer.data.publication};
        this.emit("state");
        return answer;
    }

    /** document.rollback: an earlier publication published again. */
    async rollback(publication) {
        if (this.closed || !this.canPublish) return {answer: "refused", reason: "capability-not-provided"};
        const answer = await this.send("document.rollback", {publication, client_key: this.key(), expected_published: this.published?.id ?? null});
        if (this.closed) return answer;
        if (answer.answer === "applied" && answer.data?.publication) this.element = {...this.element, published: answer.data.publication};
        this.emit("state");
        return answer;
    }

    /** history.list, newest first: {drafts, publications, more} on applied. */
    async history({limit = 20, before, beforePublication} = {}) {
        if (this.closed || !this.hasHistory) return {answer: "refused", reason: "capability-not-provided"};
        const payload = {limit};
        if (before) payload.before = before;
        if (beforePublication) payload.before_publication = beforePublication;
        return this.send("history.list", payload);
    }

    /** document.restore: a draft revision taken back as a new one; the page is replaced by it. */
    async restore(revision) {
        if (this.closed || !this.hasHistory || !this.settled) return {answer: "refused", reason: "unsaved"};
        const answer = await this.send("document.restore", {revision, expected_revision: this.revision, client_key: this.key()});
        if (this.closed) return answer;
        if (answer.answer === "applied") {
            const data = answer.data ?? {};
            this.element = {...this.element, revision: data.revision ?? this.revision, values: {...(this.element?.values ?? {}), ...(data.values ?? {})}};
            this.emit("taken");
            this.set("ready");
        } else this.emit("state");
        return answer;
    }

    // 1.1.0 origin levels: the part is edited at the level it comes from.

    /** Whether the host opens the level an area comes from (capability origin-levels). */
    get originLevels() {
        return this.capabilities.has("origin-levels");
    }

    /** The parent level of target.parents with this ref, or null. */
    level(ref) {
        const parents = this.element?.target?.parents;
        return Array.isArray(parents) ? parents.find((entry) => entry && entry.ref === ref) ?? null : null;
    }

    /**
     * What may be drawn about a level, before anything is opened: its rights
     * there (save, publish), the roles that change it (at most five labels;
     * roles, never people, is the host's to keep) and a link to its own
     * editor only when the link stays on the host. For drawing only: the host
     * checks again on open-level and on every write.
     */
    levelView(ref) {
        const level = this.level(ref);
        if (!level) return null;
        const rights = level.rights && typeof level.rights === "object" ? level.rights : {};
        const changedBy = (Array.isArray(level.changed_by) ? level.changed_by : [])
            .map((entry) => (typeof entry?.label === "string" ? entry.label.trim().slice(0, 120) : ""))
            .filter(Boolean)
            .slice(0, MAX_CHANGED_BY);
        const href = typeof level.href === "string" && SAFE_HREF.test(level.href) ? level.href : null;
        return {level: level.level ?? "", ref, title: typeof level.title === "string" ? level.title : "", rights: {save: rights.save === true, publish: rights.publish === true}, changedBy, href};
    }

    /**
     * document.open-level {area}: the level the area comes from. Applied with
     * {same: true} when this element stores it; else {session}, a session of
     * the level's own port (not loaded yet), with {target, rights, pages}.
     * Opening writes nothing; a refusal is the host's answer as it came.
     */
    async openLevel(area) {
        if (this.closed || !this.originLevels) return {answer: "refused", reason: "capability-not-provided"};
        if (!AREA_NAME.test(String(area ?? ""))) return {answer: "refused", reason: "invalid"};
        const answer = await this.send("document.open-level", {area});
        if (this.closed || answer.answer !== "applied") return answer;
        const data = answer.data ?? {};
        if (data.same === true) return {...answer, same: true};
        if (!isDocumentPort(data.port)) return {answer: "unavailable", reason: "storage-unavailable", message: "The host opened the level without a port."};
        const session = new DocumentSession(data.port, {delay: this.delay, key: this.key, timers: this.timers});
        const pages = Number(data.reach?.pages);
        session.opened = {area, target: data.target ?? null, rights: data.rights ?? {}, pages: Number.isInteger(pages) && pages > 0 ? pages : null};
        return {...answer, session};
    }

    /** Whether «replace for this page» can be done for an area: inherited, not locked, every language writable. */
    canReplace(name) {
        if (!this.originLevels || !this.element || this.rights.save !== true) return false;
        const shown = this.languages.map((language) => this.shownOf(language)).filter(Boolean);
        if (!shown.length) return false;
        return this.languages.every((language) => !this.shownOf(language) || this.canWrite(language))
            && shown.every((document) => {
                const mark = findArea(document, name)?.extensions?.[MARK];
                return mark?.state === "inherited" && mark.locked !== true;
            });
    }

    /**
     * «Replace for this page»: the inherited area becomes this page's own in
     * every language (the languages inherit, replace and clear the same
     * areas), saved with replace naming it. Gives the shown documents.
     */
    replaceArea(name) {
        if (this.closed || !this.canReplace(name)) return null;
        const ref = this.element?.target?.ref ?? null;
        const shown = {};
        for (const language of this.languages) {
            const document = this.pending?.[language] ?? this.shownOf(language);
            if (!document) continue;
            const copy = structuredClone(document);
            const region = findArea(copy, name);
            region.extensions = {...(region.extensions ?? {}), [MARK]: {origin: "page", ...(ref ? {origin_ref: ref} : {}), state: "replaced", locked: false}};
            shown[language] = copy;
        }
        this.replacing.add(name);
        this.pending = {...(this.pending ?? {}), ...shown};
        this.pendingKey = null;
        if (this.state !== "conflict") {
            this.set("pending");
            this.schedule(0);
        }
        return shown;
    }

    close() {
        this.closed = true;
        if (this.timer) this.timers.clearTimeout(this.timer);
        this.timer = null;
        this.listeners.clear();
    }
}


/***/ },

/***/ "ff12be3a2885"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   FIELD_MARK: () => (/* binding */ FIELD_MARK),
/* harmony export */   ITEM_MARK: () => (/* binding */ ITEM_MARK),
/* harmony export */   SLOT_MARK: () => (/* binding */ SLOT_MARK),
/* harmony export */   TABLE_MARK: () => (/* binding */ TABLE_MARK),
/* harmony export */   blankValue: () => (/* binding */ blankValue),
/* harmony export */   columnBlank: () => (/* binding */ columnBlank),
/* harmony export */   columnValue: () => (/* binding */ columnValue),
/* harmony export */   columnsOf: () => (/* binding */ columnsOf),
/* harmony export */   editList: () => (/* binding */ editList),
/* harmony export */   editTable: () => (/* binding */ editTable),
/* harmony export */   emptyCell: () => (/* binding */ emptyCell),
/* harmony export */   emptyValue: () => (/* binding */ emptyValue),
/* harmony export */   fieldAtPath: () => (/* binding */ fieldAtPath),
/* harmony export */   inPlaceFields: () => (/* binding */ inPlaceFields),
/* harmony export */   kindOf: () => (/* binding */ kindOf),
/* harmony export */   newItem: () => (/* binding */ newItem),
/* harmony export */   pathParts: () => (/* binding */ pathParts),
/* harmony export */   readColumns: () => (/* binding */ readColumns),
/* harmony export */   readPath: () => (/* binding */ readPath),
/* harmony export */   shiftColumns: () => (/* binding */ shiftColumns),
/* harmony export */   tableLimits: () => (/* binding */ tableLimits),
/* harmony export */   textValue: () => (/* binding */ textValue),
/* harmony export */   writePath: () => (/* binding */ writePath)
/* harmony export */ });
/* harmony import */ var _composition_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("25f3c56d5d87");
/* harmony import */ var _tree_mjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("c584913fd94f");
// Fields edited in place (the block standard, core.runtime 1.81.0, E1 of the
// block standard plan). A block's editor manifest says what in it is edited
// on the canvas by kind -- a run of text, a list of items, a table -- and its
// renderer, drawn for editing, marks where each value stands
// (data-sf-composition-field, -item, -table, -slot). The editor reads only
// these: it never knows the block. Everything here is pure: paths, values,
// the table's and the list's edits, and their limits.




const FIELD_MARK = "data-sf-composition-field";
const ITEM_MARK = "data-sf-composition-item";
const TABLE_MARK = "data-sf-composition-table";
const SLOT_MARK = "data-sf-composition-slot";

/** The in-place kind of an editor field: "text-run", "list", "table", or null (a panel field). */
function kindOf(field) {
    if (typeof _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].inPlaceKind === "function") return _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].inPlaceKind(field);
    const type = field?.property?.type;
    return type === "text" ? "text-run" : type === "list" || type === "table" ? type : null;
}

/** The in-place fields of an editor manifest, by key. */
function inPlaceFields(editor) {
    const out = new Map();
    for (const field of Array.isArray(editor?.fields) ? editor.fields : []) {
        if (field?.plane === "data" && kindOf(field)) out.set(field.key, field);
    }
    return out;
}

/** A path as its parts: "items.2.title" -> ["items", 2, "title"]. */
function pathParts(path) {
    return String(path ?? "").split(".").filter(Boolean).map((part) => (/^\d+$/u.test(part) ? Number(part) : part));
}

/**
 * The field a path names, with where it is: {field, kind, key, item, index}.
 * "heading" is a field of the block; "items.2.title" a field of the list
 * item 2 of "items"; "rows" the table, "rows.1.0" one of its cells (kind
 * "cell"). null when the path names nothing the manifest declares.
 */
function fieldAtPath(fields, path) {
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
function readPath(data, path) {
    let value = data;
    for (const part of pathParts(path)) {
        if (value === null || typeof value !== "object") return undefined;
        value = value[part];
    }
    return value;
}

/** A copy of a node's data with the value at a path replaced (copies along the path only). */
function writePath(data, path, value) {
    const parts = pathParts(path);
    const root = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(data) ? {...data} : {};
    let here = root;
    for (let i = 0; i < parts.length - 1; i += 1) {
        const part = parts[i];
        const next = here[part];
        here[part] = Array.isArray(next) ? [...next] : (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(next) ? {...next} : typeof parts[i + 1] === "number" ? [] : {};
        here = here[part];
    }
    here[parts.at(-1)] = value;
    return root;
}

/** The empty value of a field (a text, a list, a table), by the Framework's rule. */
function emptyValue(field) {
    if (typeof _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].emptyFieldValue === "function") return _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].emptyFieldValue(field);
    const kind = kindOf(field);
    if (kind === "table") return [[[]]];
    if (kind === "list") return [];
    return field?.constraints?.inline === "plain" ? "" : [];
}

/**
 * The value a new block's in-place field starts with: a table two by two
 * (within its limits: something to type in), anything else its empty value.
 */
function blankValue(field) {
    if (kindOf(field) !== "table") return emptyValue(field);
    const {minRows, maxRows, minColumns, maxColumns} = tableLimits(field);
    const rows = Math.min(maxRows, Math.max(minRows, 2));
    const columns = Math.min(maxColumns, Math.max(minColumns, 2));
    return Array.from({length: rows}, () => Array.from({length: columns}, () => emptyCell(field)));
}

/** A text value as the field keeps it: a string for plain text (no line break unless Enter types one), inline content for rich. */
function textValue(field, value) {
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
function columnsOf(rows) {
    return Array.isArray(rows) ? rows.reduce((most, row) => Math.max(most, Array.isArray(row) ? row.length : 0), 0) : 0;
}

/** The empty value of one cell. */
function emptyCell(field) {
    return field?.constraints?.cell?.inline === "plain" ? "" : [];
}

/** The limits of a table field, with the Framework's floor of one row and one column. */
function tableLimits(field) {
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
function editTable(field, rows, {op, row = 0, column = 0}) {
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
function readColumns(stored, count) {
    if (typeof stored === "string" || (typeof stored === "number" && Number.isFinite(stored))) return Array.from({length: count}, () => stored);
    const own = Array.isArray(stored) ? stored : [];
    return Array.from({length: count}, (_, index) => (own[index] === undefined ? null : own[index]));
}

/** What a column with no value stands for: a choice its default (else its first), a weight an equal share. */
function columnBlank(field, count) {
    if (Array.isArray(field?.choices)) return field.default ?? field.choices[0];
    const min = Number.isInteger(field?.constraints?.min) ? field.constraints.min : 1;
    const max = Number.isInteger(field?.constraints?.max) ? field.constraints.max : 100;
    return Math.min(max, Math.max(min, Math.round(100 / Math.max(1, count))));
}

/** A value one column may take: a listed choice, or a whole number in the field's range; else null. */
function columnValue(field, value) {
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
function shiftColumns(stored, count, {op, column = 0}) {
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
function newItem(field, items, makeId) {
    const made = typeof _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].emptyItem === "function" ? _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].emptyItem(field) : structuredClone(field?.item?.blank ?? {});
    const item = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(made) ? made : {};
    if (Array.isArray(items) && items.some((entry) => (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(entry) && typeof entry.id === "string")) item.id = makeId();
    return item;
}

/**
 * One edit of a list: {op: "add"|"remove"|"move", index, to}. "add" puts a
 * new item after index (-1: first). Answers {items, index} (the item the
 * caret goes to) or {refused} at the list's min or max.
 */
function editList(field, items, {op, index = 0, to = 0}, makeId) {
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


/***/ },

/***/ "1d47cbaedcb1"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   drawnAxis: () => (/* binding */ drawnAxis),
/* harmony export */   holdsPoint: () => (/* binding */ holdsPoint),
/* harmony export */   sameLine: () => (/* binding */ sameLine)
/* harmony export */ });
// Plain geometry of what is drawn: no DOM, rects in, answers out.

const drawn = (rect) => Boolean(rect && rect.width > 0 && rect.height > 0);

/** Two rects stand on one line: they share more than half the lower one's height. */
function sameLine(a, b) {
    return Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.height, b.height) / 2;
}

/**
 * The way a collection's parts really run (1.17.2): «inline» when any two
 * neighbours stand on one line, «block» when they stand one under another. A
 * grid of cards is a row on a wide screen and a column on a phone, whatever
 * its type declares. Fewer than two drawn parts: as declared.
 */
function drawnAxis(rects, declared = "block") {
    let pairs = 0;
    for (let i = 1; i < rects.length; i += 1) {
        if (!drawn(rects[i - 1]) || !drawn(rects[i])) continue;
        pairs += 1;
        if (sameLine(rects[i - 1], rects[i])) return "inline";
    }
    return pairs ? "block" : declared;
}

/** A point stands in a rect, its edges included. */
function holdsPoint(rect, x, y) {
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}


/***/ },

/***/ "2b7dd43de806"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ACTIONS: () => (/* binding */ ACTIONS),
/* harmony export */   KEYMAP: () => (/* binding */ KEYMAP),
/* harmony export */   partStep: () => (/* binding */ partStep),
/* harmony export */   pressed: () => (/* binding */ pressed),
/* harmony export */   pressedStep: () => (/* binding */ pressedStep)
/* harmony export */ });
/* harmony import */ var _component_kbd_js_shortcut_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("151a293c8c90");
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


const KEYMAP = Object.freeze({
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
const ACTIONS = Object.freeze([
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
function pressed(event, notation) {
    return (0,_component_kbd_js_shortcut_js__WEBPACK_IMPORTED_MODULE_0__.parseShortcuts)(notation).some((keys) => (0,_component_kbd_js_shortcut_js__WEBPACK_IMPORTED_MODULE_0__.matchesShortcut)(event, keys));
}

/**
 * A move of a part along its collection: -1 back, 1 forward, 0 for another
 * key. Alt+↑ ↓ for a column of parts, with Shift while a text has the caret,
 * as a typed block moves. Alt+← → for a row, turned over right to left, and
 * only on a chosen part: in a text ← and → with Alt belong to the text,
 * with Shift or without (a word on a Mac; 1.17.2).
 */
function partStep(event, {axis, rtl = false, inText = false}) {
    if (axis !== "inline") return inText ? pressedStep(event, KEYMAP.upTyping, KEYMAP.downTyping) : pressedStep(event, KEYMAP.up, KEYMAP.down);
    if (inText) return 0;
    return rtl ? pressedStep(event, KEYMAP.right, KEYMAP.left) : pressedStep(event, KEYMAP.left, KEYMAP.right);
}

/** -1 for the up key of a pair, 1 for the down key, 0 for neither. */
function pressedStep(event, up, down) {
    if (pressed(event, up)) return -1;
    return pressed(event, down) ? 1 : 0;
}


/***/ },

/***/ "50d340b22253"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ALWAYS_PRINTED: () => (/* binding */ ALWAYS_PRINTED),
/* harmony export */   EditorModel: () => (/* binding */ EditorModel),
/* harmony export */   MAX_COLUMNS: () => (/* binding */ MAX_COLUMNS),
/* harmony export */   ORIGINS: () => (/* binding */ ORIGINS),
/* harmony export */   SCREENS: () => (/* binding */ SCREENS),
/* harmony export */   STRICT_PRINTED: () => (/* binding */ STRICT_PRINTED),
/* harmony export */   UNFILLED_MEDIA: () => (/* binding */ UNFILLED_MEDIA),
/* harmony export */   UNFINISHED_TYPE: () => (/* binding */ UNFINISHED_TYPE),
/* harmony export */   VARIANT_EXTENSION: () => (/* binding */ VARIANT_EXTENSION),
/* harmony export */   coerce: () => (/* binding */ coerce),
/* harmony export */   compareVersions: () => (/* binding */ compareVersions),
/* harmony export */   emptyDocument: () => (/* binding */ emptyDocument),
/* harmony export */   emptyPortDocument: () => (/* binding */ emptyPortDocument),
/* harmony export */   fieldSection: () => (/* binding */ fieldSection),
/* harmony export */   inlineToMarkdown: () => (/* binding */ inlineToMarkdown),
/* harmony export */   isSamePage: () => (/* binding */ isSamePage),
/* harmony export */   isValueProblem: () => (/* binding */ isValueProblem),
/* harmony export */   isolateInvalid: () => (/* binding */ isolateInvalid),
/* harmony export */   normalizePrinted: () => (/* binding */ normalizePrinted),
/* harmony export */   normalizeRights: () => (/* binding */ normalizeRights),
/* harmony export */   partOf: () => (/* binding */ partOf),
/* harmony export */   refusedClasses: () => (/* binding */ refusedClasses),
/* harmony export */   requiredTextKeys: () => (/* binding */ requiredTextKeys),
/* harmony export */   slugify: () => (/* binding */ slugify),
/* harmony export */   text: () => (/* binding */ text),
/* harmony export */   withoutStarter: () => (/* binding */ withoutStarter),
/* harmony export */   withoutValueProblems: () => (/* binding */ withoutValueProblems)
/* harmony export */ });
/* harmony import */ var _composition_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("25f3c56d5d87");
/* harmony import */ var _tree_mjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("c584913fd94f");
/* harmony import */ var _fields_mjs__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("ff12be3a2885");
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







/** The text boxes an empty last paragraph leaves on Enter, as a list. */
const TEXT_BOXES = Object.freeze(["content.quote", "content.alert", "content.details", "content.tab"]);

const VARIANT_EXTENSION = "simai.composition:variant";
/** The three screens of the editor and the breakpoint each one edits (phone has no prefix). */
const SCREENS = Object.freeze({phone: "xs", tablet: "md", desktop: "lg"});
/** Where a parameter's value comes from, each layer over the one before. */
const ORIGINS = Object.freeze(["type", "theme", "variant", "block", "screen"]);
const MAX_COLUMNS = 4;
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
const isValueProblem = (diagnostic) => /\.(?:data|props)(?:\.|\[|$)/u.test(String(diagnostic?.path ?? ""));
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
const UNFILLED_MEDIA = "media:unfilled";
function withoutValueProblems(document, diagnostics) {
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
const UNFINISHED_TYPE = "sf-editor.unfinished";
/** The required string values of a type's data, but the text typed on the canvas. */
const CANVAS_TEXT = new Set(["content", "summary", "title", "caption"]);
// An empty alt is a decorative picture: a value, not a gap.
const MAY_BE_EMPTY = new Set(["alt"]);
function requiredTextKeys(manifest) {
    const schema = manifest?.data_schema;
    return (Array.isArray(schema?.required) ? schema.required : []).filter((key) => schema.properties?.[key]?.type === "string" && !CANVAS_TEXT.has(key) && !MAY_BE_EMPTY.has(key) && !(schema.properties[key].minLength > 0));
}
function isolateInvalid(document, diagnostics) {
    if (!document?.root || !diagnostics?.length) return null;
    const copy = JSON.parse(JSON.stringify(document));
    const ids = new Set();
    for (const diagnostic of diagnostics) {
        const path = String(diagnostic?.path ?? "");
        let node = null;
        const own = /^node:([^.\s/]+)/u.exec(path);
        if (own) node = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(copy.root, own[1])?.node ?? null;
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
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(copy.root, id);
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
    return (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.normalizeInline)(String(value ?? "").split("\n").flatMap((line, index) => [...(index ? [{type: "break"}] : []), ...(line ? [{type: "text", value: line}] : [])]));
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
function emptyDocument(id = EMPTY_ID) {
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
function isSamePage(before, after, from = {}, to = {}) {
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
function emptyPortDocument(ref, locale) {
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
function withoutStarter(document) {
    const root = document?.root;
    if (!(0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(root)) return document;
    const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(root, "p1");
    const area = at?.parent;
    const above = area ? (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(root, area.id)?.parent : null;
    const only = (node, keys) => Object.keys(node).every((key) => keys.includes(key));
    const untouchedLine = at && at.node.type === "content.paragraph" && only(at.node, ["id", "type", "data"])
        && (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(at.node.data) && Object.keys(at.node.data).length === 1 && Array.isArray(at.node.data.content) && at.node.data.content.length === 0;
    if (!untouchedLine || area?.id !== "a1" || area.type !== "layout.area" || at.slot !== "default") return document;
    // Something else on the page: any block that is not one of the starter's three.
    let other = false;
    (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.walk)(root, (node) => {
        if (node !== root && !["s1", "a1", "p1"].includes(node.id)) other = true;
        return !other;
    });
    if (!other) return document;
    const doc = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(document);
    const line = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(doc.root, "p1");
    (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.removeAt)(line.parent, line.slot, line.index);
    const starterArea = only(area, ["id", "type", "slots"]);
    const starterSection = above?.id === "s1" && above.type === "layout.section" && only(above, ["id", "type", "props", "slots"])
        && (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(above.props) && Object.keys(above.props).length === 1 && above.props.width === "normal";
    const emptied = (id) => {
        const found = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(doc.root, id);
        return found?.parent && Object.values(found.node.slots ?? {}).every((list) => !list?.length) ? found : null;
    };
    const lastArea = starterArea ? emptied("a1") : null;
    if (lastArea) {
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.removeAt)(lastArea.parent, lastArea.slot, lastArea.index);
        const lastSection = starterSection ? emptied("s1") : null;
        if (lastSection) (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.removeAt)(lastSection.parent, lastSection.slot, lastSection.index);
    }
    return doc;
}

/**
 * The frame every page is built of: the editor makes and needs these, so they
 * stand whatever a host's printed types say.
 */
/** Layout a press on the page passes over to the content in it (S4). */
const PRESS_PASSES = new Set(["layout.page", "layout.regions", "layout.region", "layout.section", "layout.area", "layout.columns"]);

const ALWAYS_PRINTED = Object.freeze(["layout.page", "layout.regions", "layout.region", "layout.section", "layout.area", "content.paragraph"]);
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
function partOf(node) {
    const props = node?.props ?? {};
    const mark = node?.extensions?.["simai:area"];
    const marked = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(mark) && LEVELS.has(mark.origin);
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
const STRICT_PRINTED = Object.freeze(["layout.page", "layout.regions", "layout.region"]);
/** The frame a place of which is the page's own, not a host block's text place. */
const FRAME_TYPES = new Set(["layout.page", "layout.regions", "layout.region", "layout.section", "layout.area", "layout.columns"]);
const PRINTED_ENTRY = /^[a-z][a-z0-9-]*(?:\.[a-z0-9-]+)*(?:\.\*)?$/u;

/**
 * The types a host's site prints (printedTypes): an array of type names
 * ("content.table") and families ("content.*"). Anything else, or no array,
 * is no filter (null): every registered type is offered, as before. Entries
 * that are not a type name or a family are left out.
 */
function normalizePrinted(list) {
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
function normalizeRights(rights) {
    const given = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(rights) ? rights : {};
    return {
        layout: given.layout !== false,
        template: given.template !== false,
        builder: given.builder !== false && given.layout !== false,
        reasons: (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(given.reasons) ? {...given.reasons} : {},
    };
}

// The methods that change the Document (or start a change); a read-only model refuses them.
// Every one of them except those in UNCHECKED is held to the Document's check:
// a change after which the Document fails Composition.validate where it did
// not fail before is undone before anyone hears of it and refused as
// 'invalid' (a list item dragged out of its list, a required field cleared).
const MUTATORS = ["startPage", "convert", "setVariant", "addColumn", "dropBeside", "duplicate", "editListField", "editTableField", "setField", "insert", "insertBeside", "insertFromSlash", "insertNode", "joinBack", "markdownShortcut", "move", "moveBy", "redo", "remove", "resetParam", "saveBuilder", "setModifiers", "setParam", "setRuntime", "setSettings", "setSource", "setText", "splitColumns", "splitText", "startBuilder", "startTyping", "undo", "writeText", "editTemplate", "setPart"];

class EditorModel {
    /**
     * options: {document, types, renderers, editorManifests, siteBlocks, rights, theme, now}
     * types are a host's type manifests; siteBlocks the site's composed types.
     */
    constructor(options = {}) {
        this.now = options.now ?? (() => Date.now());
        this.listeners = new Set();
        this.types = Array.isArray(options.types) ? options.types : [];
        this.siteBlocks = Array.isArray(options.siteBlocks) ? options.siteBlocks : [];
        this.renderers = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(options.renderers) ? options.renderers : {};
        this.editorManifests = Array.isArray(options.editorManifests) ? options.editorManifests : [];
        this.rights = normalizeRights(options.rights);
        this.theme = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(options.theme) ? options.theme : null;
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
            this.registry = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].extendRegistry([...own, ...latest.values()], this.renderers);
        } catch {
            this.registry = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].extendRegistry([], this.renderers);
        }
        this.canvasRegistry = canvasRegistry(this.registry);
        this.drawnFallbacks();
    }

    setTypes({types, siteBlocks, renderers, editorManifests} = {}) {
        if (types !== undefined) this.types = Array.isArray(types) ? types : [];
        if (siteBlocks !== undefined) this.siteBlocks = Array.isArray(siteBlocks) ? siteBlocks : [];
        if (renderers !== undefined) this.renderers = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(renderers) ? renderers : {};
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
        if ((0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isComposed)(this.manifestOf(type))) return true;
        return this.printed.exact.has(type) || this.printed.families.some((family) => String(type).startsWith(family));
    }

    /**
     * A block already on the page whose type the site does not print: it is
     * kept and saved as it is, edited, moved and deleted like any other, and
     * marked so the author knows the site will not show it.
     */
    unprinted(id) {
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        const node = at?.node;
        if (!node || !this.manifestOf(node.type)) return false;
        // A part is never marked by itself: it follows its parent.
        if (at.parent && this.slotNames(at.parent.id, at.slot, node.type)) return false;
        return !this.prints(node.type, at.parent ? {parent: at.parent.id, slot: at.slot} : null);
    }

    /** Whether a block's slot names a type among the few it takes: the parts of that block (list items, tabs). */
    slotNames(parentId, slot, type) {
        const parent = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, parentId)?.node;
        const types = parent ? this.manifestOf(parent.type)?.slots?.[slot]?.types : null;
        return Array.isArray(types) && types.includes(type);
    }

    setTheme(theme) {
        this.theme = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(theme) ? theme : null;
    }

    /**
     * Another Document, or the same page given again. pageMark is the page's
     * own mark: what is begun for a page (an upload, a field of the panel)
     * keeps it, and is not written once the mark is another (1.17.2).
     */
    setDocument(document, {ref = "", language = "", same = false} = {}) {
        const before = this.doc;
        this.doc = document && (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(document.root) ? (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(document) : emptyDocument();
        const source = {ref: ref ? String(ref) : "", language: language ? String(language) : ""};
        if (!this.pageMark || !(same || isSamePage(before, this.doc, this.pageSource, source))) this.pageMark = {};
        if (!same) this.pageSource = source;
        this.next = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.idMaker)(this.doc.root, "e");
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
        const own = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        if (own) return own;
        const at = String(id).indexOf(":");
        return at === -1 ? null : (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, String(id).slice(0, at));
    }

    // ------------------------------------------------------------ template and rights

    /** The page's parts (Composition Regions) in reading order; none on a page without regions. */
    parts() {
        const out = [];
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.walk)(this.doc.root, (node) => {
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
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.walk)(this.doc.root, (node) => {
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
        return Boolean(node && (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.textFields)(this.manifestOf(node.type)).length);
    }

    /**
     * Whether the id's drawn element is its text. Only a `content` field is
     * typed on the canvas: a table's caption, an alert's title or a details'
     * summary is a part of the drawn block, and a typing session over the
     * whole block would put an empty field in its place.
     */
    typesOnCanvas(id) {
        const node = this.textNode(id);
        return Boolean(node && (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.textFields)(this.manifestOf(node.type)).includes("content"));
    }

    /**
     * A block the editor shows but cannot edit (owner 2026-12-10): a type
     * this host did not register, or a preserved block of another editor
     * (content.foreign, a Docara directive). It is moved and deleted like any
     * block, never typed in, and kept as it is on save.
     */
    isForeign(id) {
        const node = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id)?.node;
        return Boolean(node && (node.type === "content.foreign" || !this.manifestOf(node.type)));
    }

    /** The node a drawn id edits text of: a part of a site block is its tree node. */
    textNode(id) {
        const own = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id)?.node;
        if (own) return own;
        const at = String(id).indexOf(":");
        if (at === -1) return null;
        const instance = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, String(id).slice(0, at))?.node;
        const manifest = instance && this.manifestOf(instance.type);
        if (!(0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isComposed)(manifest)) return null;
        let found = null;
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.walk)(manifest.composed.root, (node) => {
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
        const fields = node ? (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.textFields)(this.manifestOf(node.type)) : [];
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
        if (this.typesOnCanvas(node.id) && !(0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isComposed)(this.manifestOf(node.type))) {
            const started = this.startTyping(node.id);
            return started.ok ? done({id: node.id, typing: true}) : started;
        }
        if ((0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isComposed)(this.manifestOf(node.type))) return refused("closed");
        const child = this.firstChoosable(node);
        if (!child) return refused("leaf");
        this.selected = child.id;
        return done({id: child.id});
    }

    firstChoosable(node) {
        for (const child of (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.childrenOf)(node)) {
            if (this.choosable(child.node)) return child.node;
            const deeper = this.firstChoosable(child.node);
            if (deeper) return deeper;
        }
        return null;
    }

    lastChoosable(node) {
        for (const child of (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.childrenOf)(node).reverse()) {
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
        let at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, this.place(id).node.id);
        while (at?.parent) {
            const list = at.parent.slots[at.slot];
            for (let index = at.index + delta; index >= 0 && index < list.length; index += delta) {
                const node = list[index];
                if (this.choosable(node)) return node.id;
                const inside = delta > 0 ? this.firstChoosable(node) : this.lastChoosable(node);
                if (inside) return inside.id;
            }
            if (this.choosable(at.parent)) return null;
            at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, at.parent.id);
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
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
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
                this.next = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.idMaker)(this.doc.root, "e");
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
        this.next = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.idMaker)(this.doc.root, "e");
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
        const node = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id)?.node;
        return node ? (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.inPlaceFields)(this.editorManifest(node.type)) : new Map();
    }

    /** The field a drawn mark's path names in a node: {field, kind, key, ...} (see fields.mjs fieldAtPath), or null. */
    fieldAt(id, path) {
        return (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.fieldAtPath)(this.inPlaceFields(id), path);
    }

    /** The value at a path of a node's data. */
    valueAt(id, path) {
        return (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.readPath)((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id)?.node?.data, path);
    }

    /**
     * Typing in a field edited in place: a text of the block, of a list item
     * or a table cell, by its marked path ("caption", "items.2.title",
     * "rows.1.0"). One undo step per run of typing, as setText.
     */
    setField(id, path, value) {
        if (this.lockOf(id)) return refused(this.lockOf(id));
        const at = this.fieldAt(id, path);
        const node = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id)?.node;
        if (!at || !node) return refused("unknown");
        let next;
        if (at.kind === "cell") next = at.inline === "plain" ? String(value ?? "").replace(/\r?\n/gu, " ") : (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.normalizeInline)(Array.isArray(value) ? value : []);
        else if (at.kind === "text-run") next = at.field.constraints?.inline === "plain" ? (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.textValue)(at.field, value) : (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.normalizeInline)(Array.isArray(value) ? value : []);
        else return refused("unknown");
        if ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.same)(next, (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.readPath)(node.data, path))) return done({same: true});
        this.rememberTyping(`${id}/${path}`);
        node.data = (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.writePath)(node.data, path, next);
        this.changed("typing");
        return done();
    }

    /** One edit of a table field (rows and columns), by the op of fields.mjs editTable. */
    editTableField(id, key, edit) {
        if (this.lockOf(id)) return refused(this.lockOf(id));
        const at = this.fieldAt(id, key);
        const node = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id)?.node;
        if (!at || at.kind !== "table" || !node) return refused("unknown");
        const before = (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.readPath)(node.data, key);
        const result = (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.editTable)(at.field, before, edit);
        if (result.refused) return refused(`table-${result.refused}`);
        this.remember();
        node.data = (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.writePath)(node.data, key, result.rows);
        // A value per column follows its column (widths count the columns: table_widths_count).
        if (String(edit?.op).startsWith("column-") && (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(node.props)) {
            const count = Math.max(1, (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.columnsOf)(before));
            for (const field of this.columnFields(node.type)) {
                const plane = field.plane === "data" ? node.data : node.props;
                if ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(plane) && Object.hasOwn(plane, field.target)) plane[field.target] = (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.shiftColumns)(plane[field.target], count, edit);
            }
        }
        this.changed("table");
        return done();
    }

    /** The fields of a type that hold a value per column of its table (each: "column": a table's align and widths). */
    columnFields(type) {
        const editor = this.editorManifest(type);
        return (Array.isArray(editor?.fields) ? editor.fields : []).filter((field) => (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(field) && field.each === "column" && field.visibility !== "hidden" && (field.plane === "props" || field.plane === "data"));
    }

    /**
     * A table's values per column, one entry per field: {key, field, values,
     * shown, set}. values holds what is stored (null where nothing is), shown
     * what each column stands for (the blank where nothing is stored).
     */
    columnValues(id) {
        const node = this.node(id);
        if (!node) return [];
        const table = [...(0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.inPlaceFields)(this.editorManifest(node.type)).values()].find((field) => (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.kindOf)(field) === "table");
        if (!table) return [];
        const count = Math.max(1, (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.columnsOf)((0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.readPath)(node.data, table.key)));
        return this.columnFields(node.type).map((field) => {
            const plane = node[field.plane];
            const stored = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(plane) ? plane[field.target] : undefined;
            const values = (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.readColumns)(stored, count);
            const blank = (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.columnBlank)(field, count);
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
        const wanted = (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.columnValue)(entry.field, value);
        if (wanted === null) return refused("invalid");
        const next = [...entry.shown];
        next[column] = wanted;
        if (entry.set && (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.same)(next, entry.values)) return done({same: true});
        this.remember();
        node[entry.field.plane] = {...((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(node[entry.field.plane]) ? node[entry.field.plane] : {}), [entry.field.target]: next};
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
        const node = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id)?.node;
        if (!at || at.kind !== "list" || !node) return refused("unknown");
        const result = (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.editList)(at.field, (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.readPath)(node.data, key), edit, () => this.next());
        if (result.refused) return refused(`list-${result.refused}`);
        this.remember();
        node.data = (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.writePath)(node.data, key, result.items);
        this.changed("list");
        return done({index: result.index});
    }

    // ------------------------------------------------------------ text

    /** The inline value of a text field; a site block's part reads the instance's text first. */
    textOf(id, key) {
        const at = String(id).indexOf(":");
        if (at !== -1 && !(0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id)) {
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
        const value = (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.normalizeInline)(content);
        if ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.same)(value, this.textOf(id, key))) return done({same: true});
        this.rememberTyping(`${id}/${key}`);
        this.writeText(id, key, value);
        this.changed("typing");
        return done();
    }

    writeText(id, key, value) {
        const own = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id)?.node;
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
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        if (!at?.parent || this.lockOf(id)) return refused(this.lockOf(id) ?? "unknown");
        const node = at.node;
        const content = this.textOf(id, "content");
        if (node.type === "content.list-item" && !(0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.inlineLength)(content) && at.index === at.parent.slots[at.slot].length - 1) {
            const list = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, at.parent.id);
            if (!list?.parent) return refused("unknown");
            this.remember();
            (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.removeAt)(at.parent, at.slot, at.index);
            const paragraph = {id: this.next(), type: "content.paragraph", data: {content: []}};
            if (!at.parent.slots[at.slot].length) (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.removeAt)(list.parent, list.slot, list.index);
            const stay = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, at.parent.id);
            if (stay) (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.insertAt)(stay.parent, stay.slot, stay.index + 1, paragraph);
            else (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.insertAt)(list.parent, list.slot, list.index, paragraph);
            this.typing = {id: paragraph.id, key: "content"};
            this.selected = paragraph.id;
            this.changed("split");
            return done({id: paragraph.id, offset: 0});
        }
        // Enter on an empty last paragraph of a quote, a note, a details' body
        // or a tab leaves it, as an empty last item leaves a list (owner remark 7,
        // 2026-12-12: all typed after a quote stayed in it). The paragraph
        // goes after the box; the box keeps what was typed before it.
        if (node.type === "content.paragraph" && !(0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.inlineLength)(content) && at.index > 0
            && at.index === at.parent.slots[at.slot].length - 1 && TEXT_BOXES.includes(at.parent.type)) {
            // A tab's paragraph leaves the whole tabs: a tab holds only tabs beside it.
            let box = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, at.parent.id);
            if (box?.node.type === "content.tab") box = box.parent ? (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, box.parent.id) : null;
            if (box?.parent && !this.lockOf(box.node.id) && this.accepts(box.parent.id, box.slot, node.type)) {
                this.remember();
                (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.removeAt)(at.parent, at.slot, at.index);
                (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.insertAt)(box.parent, box.slot, box.index + 1, node);
                this.typing = {id: node.id, key: "content"};
                this.selected = node.id;
                this.changed("split");
                return done({id: node.id, offset: 0});
            }
        }
        if (!["content.paragraph", "content.heading", "content.list-item"].includes(node.type)) return refused("not-text");
        this.remember();
        const cut = Math.min(offset, (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.inlineLength)(content));
        let before = (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.sliceInline)(content, 0, cut);
        let after = (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.sliceInline)(content, cut, (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.inlineLength)(content));
        // The white space at the cut is drawn by neither block: it goes.
        before = (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.sliceInline)(before, 0, (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.inlineLength)(before) - edgeSpace(before, true));
        after = (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.sliceInline)(after, edgeSpace(after), (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.inlineLength)(after));
        node.data = {...(node.data ?? {}), content: (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.normalizeInline)(before)};
        const type = node.type === "content.list-item" ? "content.list-item" : "content.paragraph";
        const fresh = {id: this.next(), type, data: {content: (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.normalizeInline)(after)}};
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.insertAt)(at.parent, at.slot, at.index + 1, fresh);
        this.typing = {id: fresh.id, key: "content"};
        this.selected = fresh.id;
        this.changed("split");
        return done({id: fresh.id, offset: 0});
    }

    /** Backspace at a text block's start: it joins the text block before it. */
    joinBack(id) {
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        if (!at?.parent || at.index === 0 || this.lockOf(id)) return refused(this.lockOf(id) ?? "first");
        const previous = at.parent.slots[at.slot][at.index - 1];
        const joinable = ["content.paragraph", "content.heading", "content.list-item"];
        if (!joinable.includes(previous.type) || !joinable.includes(at.node.type)) return refused("not-text");
        this.remember();
        const before = this.textOf(previous.id, "content");
        const offset = (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.inlineLength)(before);
        previous.data = {...(previous.data ?? {}), content: (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.normalizeInline)([...before, ...this.textOf(id, "content")])};
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.removeAt)(at.parent, at.slot, at.index);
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
        const node = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id)?.node;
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
            const rest = (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.sliceInline)(content, match[0].length, (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.inlineLength)(content));
            const made = make(match);
            const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
            if (!this.prints(made.type, {parent: at.parent.id, slot: at.slot})) return refused("not-printed");
            if (!this.accepts(at.parent.id, at.slot, made.type)) return refused("place");
            this.remember();
            let fresh;
            let caret;
            if (made.type === "content.heading") {
                fresh = {id, type: made.type, data: {level: made.data.level, content: (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.normalizeInline)(rest)}};
                caret = fresh.id;
            } else if (made.type === "content.list") {
                const item = {id: this.next(), type: "content.list-item", data: {content: (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.normalizeInline)(rest)}};
                fresh = {id, type: made.type, ...(made.props ? {props: made.props} : {}), slots: {items: [item]}};
                caret = item.id;
            } else {
                const line = {id: this.next(), type: "content.paragraph", data: {content: (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.normalizeInline)(rest)}};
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
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        if (!at?.parent || this.placeLock(at.parent.id) || this.lockOf(id)) return [];
        const seen = new Set();
        return entries.filter((entry) => (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(entry) && typeof entry.type === "string" && entry.type !== node.type && !seen.has(entry.type)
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
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        const source = at.node;
        const from = this.manifestOf(source.type);
        const to = this.manifestOf(type);
        const toFields = (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.inPlaceFields)(this.editorManifest(type));
        const made = this.blank(type);
        made.id = id;
        let caret = id;
        const planeOf = (manifest, key) => (manifest?.data_schema?.properties?.[key] ? "data" : manifest?.props_schema?.properties?.[key] ? "props" : null);
        const slotOf = (address) => (/^slot:/u.test(address) ? address.slice(5) : null);
        const read = (address) => {
            const slot = slotOf(address);
            if (slot) return {blocks: (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(source.slots?.[slot] ?? [])};
            const plane = planeOf(from, address);
            return plane ? {value: (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(source[plane]?.[address])} : null;
        };
        const firstText = (block) => {
            const key = block ? (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.textFields)(this.manifestOf(block.type))[0] : null;
            return key ? block.data?.[key] : undefined;
        };
        const asText = (value, plain, newline) => {
            if (plain) return typeof value === "string" ? value : inlinePlain(value, newline ? "\n" : " ");
            return typeof value === "string" ? plainInline(value) : (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.normalizeInline)(Array.isArray(value) ? value : []);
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
                    const key = (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.textFields)(this.manifestOf(blockType))[0];
                    if (key) {
                        const field = (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.inPlaceFields)(this.editorManifest(blockType)).get(key);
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
        if (!_composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].slotAccepts(this.registry, manifest, slot, type)) return false;
        const max = manifest.slots?.[slot]?.max;
        return !(Number.isInteger(max) && (parent.slots?.[slot]?.length ?? 0) >= max);
    }

    /** The place right after a block: {parent, slot, index}. */
    placeAfter(id) {
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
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
        const chosen = this.selected ? (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, this.selected) : null;
        if (chosen?.parent) candidates.push(this.placeAfter(chosen.node.id));
        if (chosen) candidates.push(this.placeInside(chosen.node.id));
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.walk)(this.doc.root, (node) => {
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
        if ((0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isComposed)(manifest)) return _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].composedInstance(manifest, this.next());
        if (choice.variant) {
            const node = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].instantiateVariant(manifest, choice.variant, {id: this.next(), makeId: () => this.next()});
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
            for (const field of (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.inPlaceFields)(this.editorManifest(type)).values()) {
                if (!field.required && !(requiredTextKeys(manifest).includes(field.target))) {
                    if ((0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.kindOf)(field) !== "table") continue;
                }
                node.data = {...(node.data ?? {}), [field.target]: (0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.blankValue)(field)};
            }
            for (const [slot, rule] of Object.entries(manifest?.slots ?? {})) {
                if (!Number.isInteger(rule?.min) || rule.min < 1) continue;
                const fits = ["content.paragraph", "layout.area"].find((candidate) => _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].slotAccepts(this.registry, manifest, slot, candidate));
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
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.insertAt)(this.node(place.parent), place.slot, place.index, node);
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
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.walk)(node, (current) => {
            if (found) return false;
            const fields = (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.textFields)(this.manifestOf(current.type));
            if (fields.length && fields[0] === "content" && !(0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isComposed)(this.manifestOf(current.type))) found = {id: current.id, key: "content"};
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
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, paragraphId);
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
        if (list.length < 2 || (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isComposed)(this.manifestOf(node.type))) return {list: [], current: null, open: false};
        const current = this.variantOf(node);
        // An empty line is no change of the author's: the typed-in line an
        // inserted empty box gets (1.12.0, owner remark 7) keeps the variant open.
        const blank = (entry) => entry?.type === "content.paragraph" && !entry.props && !String(entry.data?.text ?? "").trim() && !(entry.data?.content ?? []).length;
        const slotsOf = (slots) => {
            const kept = Object.entries(slots).map(([name, list]) => [name, list.filter((item) => !blank(item))]).filter(([, list]) => list.length);
            return kept.length ? Object.fromEntries(kept) : undefined;
        };
        const shape = (value) => JSON.stringify(value, (key, entry) => (key === "id" || key === "extensions" ? undefined : key === "slots" && (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(entry) ? slotsOf(entry) : entry));
        const open = Boolean(current) && shape(node) === shape(this.sample({type: node.type, variant: current.id}));
        return {list, current, open};
    }

    /** The block becomes another of its type's variants, while it is open (variants). */
    setVariant(id, variantId) {
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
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
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        if (!at?.parent) return refused("unknown");
        const lock = this.placeLock(at.parent.id) ?? this.lockOf(id);
        if (lock) return refused(lock);
        const min = this.manifestOf(at.parent.type)?.slots?.[at.slot]?.min ?? 0;
        if (at.parent.slots[at.slot].length <= min) return refused("required");
        this.remember();
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.removeAt)(at.parent, at.slot, at.index);
        if (at.parent.type === "layout.columns") this.syncColumns(at.parent);
        const list = at.parent.slots[at.slot];
        this.selected = (list[Math.min(at.index, list.length - 1)] ?? at.parent).id;
        if (this.selected === this.doc.root.id) this.selected = null;
        this.typing = null;
        this.changed("remove", {id});
        return done({id: this.selected});
    }

    duplicate(id) {
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        if (!at?.parent) return refused("unknown");
        const lock = this.placeLock(at.parent.id);
        if (lock) return refused(lock);
        if (!this.accepts(at.parent.id, at.slot, at.node.type)) return refused("place");
        if (!this.prints(at.node.type, {parent: at.parent.id, slot: at.slot})) return refused("not-printed");
        const copy = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.freshCopy)(at.node, this.next);
        this.remember();
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.insertAt)(at.parent, at.slot, at.index + 1, copy);
        if (at.parent.type === "layout.columns") this.syncColumns(at.parent);
        this.selected = copy.id;
        this.typing = null;
        this.changed("duplicate", {id: copy.id});
        return done({id: copy.id});
    }

    /** Moves a block to a place (a drop line); the place is read before the block leaves. */
    move(id, place) {
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        if (!at?.parent || !place) return refused("unknown");
        const lock = this.placeLock(at.parent.id) ?? this.placeLock(place.parent);
        if (lock) return refused(lock);
        if ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(at.node, place.parent)) return refused("inside-itself");
        const sameSlot = place.parent === at.parent.id && place.slot === at.slot;
        if (!sameSlot && !this.accepts(place.parent, place.slot, at.node.type)) return refused("place");
        const index = sameSlot && place.index > at.index ? place.index - 1 : place.index;
        if (sameSlot && index === at.index) return refused("same");
        const min = this.manifestOf(at.parent.type)?.slots?.[at.slot]?.min ?? 0;
        if (!sameSlot && at.parent.slots[at.slot].length <= min) return refused("required");
        this.remember();
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.removeAt)(at.parent, at.slot, at.index);
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.insertAt)(this.node(place.parent), place.slot, index, at.node);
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
        const from = movingId ? (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, movingId) : null;
        if (movingId && !from?.parent) return [];
        const out = [];
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.walk)(this.doc.root, (node) => {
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
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        if (!at?.parent) return null;
        const list = this.placesFor(at.node.type, {movingId: id});
        const here = list.findIndex((place) => place.parent === at.parent.id && place.slot === at.slot && place.index === at.index);
        if (here < 0) return null;
        // here + 1 is the place right after the block itself: nothing moves there.
        return list[here + (delta < 0 ? -1 : 2)] ?? null;
    }

    /** Alt+↑↓ (and Alt+Shift+↑↓ while typing): one step among the siblings. */
    moveBy(id, delta) {
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, this.place(id)?.node.id);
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
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        if (!at?.parent || typeof _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].slotItems !== "function") return null;
        const parent = this.manifestOf(at.parent.type);
        const own = this.manifestOf(at.node.type);
        if (!parent || !own) return null;
        const list = at.parent.slots[at.slot] ?? [];
        let declared = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].slotItems(parent, at.slot);
        let ids = declared ? list.map((node) => node.id) : null;
        if (!declared && typeof _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].typeRun === "function") {
            declared = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].typeRun(own, parent, at.slot);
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
            if (!(0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(value)) return this.insert({type: item.type}, place);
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
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        if (!at?.parent) return refused("unknown");
        const lock = this.placeLock(at.parent.id) ?? (this.rights.layout ? null : "layout");
        if (lock) return refused(lock);
        if (!this.prints("layout.columns")) return refused("not-printed");
        let target = at;
        let carried = [at.node];
        let rest = null;
        // A block inside a text area: the area is split around it.
        if (!this.accepts(at.parent.id, at.slot, "layout.columns") && at.parent.type === "layout.area") {
            const area = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, at.parent.id);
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
            if (rest.after.length) replaced.push({id: this.next(), type: "layout.area", ...(target.node.props ? {props: (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(target.node.props)} : {}), slots: {default: rest.after}});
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
        const list = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.slotList)(node, "columns");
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
        const drag = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, dragId);
        const target = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, targetId);
        if (!drag?.parent || !target?.parent) return refused("unknown");
        if ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(drag.node, targetId)) return refused("inside-itself");
        const lock = this.placeLock(drag.parent.id) ?? this.placeLock(target.parent.id) ?? (this.rights.layout ? null : "layout");
        if (lock) return refused(lock);
        const column = target.parent.type === "layout.area" ? (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, target.parent.id) : null;
        if (column?.parent?.type === "layout.columns") {
            const columns = column.parent;
            if (columns.slots.columns.length >= MAX_COLUMNS) return refused("limit");
            this.remember();
            (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.removeAt)(drag.parent, drag.slot, drag.index);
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
        const moved = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.removeAt)(drag.parent, drag.slot, drag.index);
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
        return _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].slotAccepts(this.registry, this.manifestOf("layout.area"), "default", type);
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
        let at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        while (at?.parent) {
            if (/^layout\./u.test(at.node.type)) return null;
            if (at.parent.type === "layout.area" || this.accepts(at.parent.id, at.slot, "layout.columns")) return at.node.id;
            at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, at.parent.id);
        }
        return null;
    }

    insertBeside(choice, targetId, side = "right") {
        targetId = this.besideTarget(targetId) ?? targetId;
        const target = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, targetId);
        if (!target?.parent) return refused("unknown");
        const lock = this.placeLock(target.parent.id) ?? (this.rights.layout ? null : "layout");
        if (lock) return refused(lock);
        if (!this.standsBeside(choice?.type)) return refused("place");
        if (!this.prints(choice?.type)) return refused("not-printed");
        const node = this.make(choice);
        if (!node) return refused("unknown");
        const column = target.parent.type === "layout.area" ? (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, target.parent.id) : null;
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
        const numbers = ((0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isBreakpointValue)(value) ? Object.values(value) : [value]).map(Number).filter(Number.isFinite);
        if (!numbers.length) return;
        const wanted = Math.min(MAX_COLUMNS, Math.max(1, ...numbers));
        node.slots ??= {};
        const list = (node.slots.columns ??= []);
        while (list.length < wanted) {
            const area = this.blank("layout.area");
            if (!area) break;
            list.push(area);
        }
        const empty = (area) => (area.slots?.default ?? []).every((child) => child.type === "content.paragraph" && !(0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.inlineLength)(child.data?.content ?? []));
        while (list.length > wanted && empty(list[list.length - 1])) list.pop();
        this.syncColumns(node);
    }

    syncColumns(node) {
        const count = node.slots?.columns?.length ?? 0;
        if (!count) return;
        node.props ??= {};
        const current = node.props.columns;
        if ((0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isBreakpointValue)(current)) {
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
            const drawn = [...(0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.inPlaceFields)(editor).values()].find((field) => field.constraints?.view === "drawn" && field.constraints?.inline === "plain");
            if (!drawn) continue;
            // Its caption (a diagram's title, a formula's label: panel text)
            // stands under the source, as the site shows it (the 1.13 blocks
            // study: the fallback dropped it).
            const caption = (editor?.fields ?? []).find((field) => field.plane === "props" && field.property?.type === "string" && !field.choices && field.visibility !== "hidden" && ["title", "label", "caption"].includes(field.key));
            renderers.set(name, ({node}) => {
                const words = caption ? String(node.props?.[caption.target ?? caption.key] ?? "").trim() : "";
                return `<div data-sf-composition-id="${escapeHtml(node.id)}" class="sf-editor-drawn" data-sf-editor-drawn="${escapeHtml(type)}"><pre ${_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.FIELD_MARK}="${escapeHtml(drawn.key)}">${escapeHtml(String(node.data?.[drawn.target] ?? ""))}</pre>${words ? `<p class="sf-editor-drawn-caption">${escapeHtml(words)}</p>` : ""}</div>`;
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
        let editor = this.editorManifests.find(identity) ?? _composition_mjs__WEBPACK_IMPORTED_MODULE_0__.BUILTIN_EDITOR_MANIFESTS.find(identity);
        if (!editor && Array.isArray(manifest.parameter_sets) && manifest.parameter_sets.length) {
            editor = {schema: "simai.composition.editor-manifest", schema_version: 1, type: manifest.type, type_version: manifest.version, fields: []};
        }
        return editor ? _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].withParameterSetFields(editor, _composition_mjs__WEBPACK_IMPORTED_MODULE_0__.BUILTIN_TYPE_MANIFESTS.find(identity) ?? manifest) : null;
    }

    variantOf(node) {
        const id = node?.extensions?.[VARIANT_EXTENSION]?.id;
        return id ? (this.manifestOf(node.type)?.variants ?? []).find((variant) => variant.id === id) ?? null : null;
    }

    themeValue(type, key) {
        const defaults = this.theme?.defaults;
        if (!(0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(defaults)) return undefined;
        if ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(defaults[type]) && Object.hasOwn(defaults[type], key)) return defaults[type][key];
        if ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(defaults["*"]) && Object.hasOwn(defaults["*"], key)) return defaults["*"][key];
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
        if ((0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isComposed)(manifest)) {
            const form = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].composedEditorFields(manifest, node, {registry: this.registry, editorManifests: this.editorManifests});
            projected = form.fields;
            editor = form.manifest;
        } else {
            editor = this.editorManifest(node.type);
            // A type with no editor manifest (raw HTML) still has its required text to fill (1.8.1).
            projected = editor ? _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].projectEditorFields(editor, manifest, node).fields : [];
        }
        const properties = manifest.props_schema?.properties ?? {};
        return projected.filter((field) => field.visibility !== "hidden" && (field.plane === "props" || field.plane === "data"))
            .filter((field) => !(field.plane === "data" && ["content", "summary", "title", "caption"].includes(field.target)))
            // A field edited in place (a text, a list, a table: the block standard) is the block's own control, not the panel's.
            .filter((field) => !(0,_fields_mjs__WEBPACK_IMPORTED_MODULE_2__.kindOf)(field))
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
        const responsive = field.plane === "props" && (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isResponsive)(schema);
        // What the type draws without a value is its schema's default; the
        // editor field's default is only what the form offers first.
        // Since core.runtime 1.26.0 a type may print values unset
        // (parameter_defaults): that is the type's value here, per screen.
        const defaults = field.plane === "props" && (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(manifest?.parameter_defaults) ? manifest.parameter_defaults : {};
        const typeDefault = Object.hasOwn(defaults, field.target) ? atScreen(defaults[field.target], schema, responsive, screen) : schema && "default" in schema ? schema.default : undefined;
        const themed = field.plane === "props" ? this.themeValue(node.type, field.target) : undefined;
        const theme = themed === undefined ? undefined : atScreen(themed, schema, responsive, screen);
        const variant = this.variantOf(node);
        const variantValue = field.plane === "props" ? variant?.props?.[field.target] : variant?.data?.[field.target];
        const plane = node[field.plane];
        const own = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(plane) && Object.hasOwn(plane, field.target) ? plane[field.target] : undefined;
        // What a reset returns to follows the origin chain the dot shows: a
        // block made from a variant goes back to the variant's value, then to
        // the theme's, then to the type's (1.2.0, the ui-editor host's G-21).
        const variantAt = variantValue === undefined ? undefined : atScreen(variantValue, schema, responsive, screen);
        const above = theme !== undefined ? theme : typeDefault;
        // `inherited` is what writing leaves unwritten (the theme's or the
        // type's); `resetTo` is what the reset shows it returns to.
        const inherited = above;
        const resetTo = own !== undefined && variantValue !== undefined && !(0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.same)(own, variantValue) && variantAt !== undefined ? variantAt : above;
        let value = above !== undefined ? above : field.default;
        let origin = theme !== undefined ? "theme" : "type";
        if (own !== undefined) {
            if (responsive && (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isBreakpointValue)(own)) {
                const order = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__.UTILITY_BREAKPOINTS.slice(0, _composition_mjs__WEBPACK_IMPORTED_MODULE_0__.UTILITY_BREAKPOINTS.indexOf(screen) + 1);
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
            if (variantValue !== undefined && (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.same)(own, variantValue)) origin = "variant";
        }
        const screens = responsive && (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isBreakpointValue)(own) ? Object.keys(own).filter((key) => key !== "xs") : [];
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
        node.data = {...(node.data ?? {}), ...Object.fromEntries(missing.map(([key, value]) => [key, (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(value)]))};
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
        const next = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(node);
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
        if (variantValue !== undefined && !(0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.same)(own, variantValue)) {
            if (field.responsive && (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isBreakpointValue)(own) && screen !== "xs") {
                // This screen goes back to the variant's value there.
                const wanted = (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isBreakpointValue)(variantValue) ? variantValue[screen] : undefined;
                if (wanted === undefined) delete own[screen];
                else own[screen] = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(wanted);
                if ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.same)(own, variantValue) || ((0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isBreakpointValue)(variantValue) === false && Object.keys(own).length === 1 && (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.same)(own.xs, variantValue))) plane[field.target] = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(variantValue);
            } else plane[field.target] = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(variantValue);
            this.changed("parameter", {id: node.id, key});
            return done();
        }
        if (field.responsive && (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isBreakpointValue)(own) && screen !== "xs") {
            delete own[screen];
            const left = Object.keys(own);
            if (!left.length) delete plane[field.target];
            else if (left.length === 1 && left[0] === "xs") plane[field.target] = own.xs;
        } else if (field.responsive && (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isBreakpointValue)(own)) {
            delete own.xs;
            if (!Object.keys(own).length) delete plane[field.target];
        } else delete plane[field.target];
        if (!Object.keys(plane).length) delete node[field.plane];
        this.changed("parameter", {id: node.id, key});
        return done();
    }

    /** The block's own modifiers (the «Extra» field): Framework classes with a screen prefix. */
    modifiersOf(id) {
        const list = this.node(id)?.extensions?.[_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.MODIFIERS_EXTENSION]?.utilities;
        return Array.isArray(list) ? [...list] : [];
    }

    setModifiers(id, classes, rules) {
        const node = this.node(id);
        if (!node) return refused("unknown");
        const lock = this.lockOf(node.id);
        if (lock) return refused(lock);
        // A site block's instance takes only its exposed parameters (G-42).
        if ((0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isComposed)(this.manifestOf(node.type))) return refused("closed");
        const list = [...new Set((Array.isArray(classes) ? classes : String(classes ?? "").split(/\s+/u)).map((value) => String(value).trim()).filter(Boolean))];
        const checked = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].checkModifiers(list, rules ? {rules} : {});
        if ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.same)(list, this.modifiersOf(id))) return done({dropped: checked.dropped});
        this.remember();
        if (list.length) node.extensions = {...(node.extensions ?? {}), [_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.MODIFIERS_EXTENSION]: {utilities: list}};
        else if (node.extensions) {
            delete node.extensions[_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.MODIFIERS_EXTENSION];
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
            const settings = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].bindingSettings(node, target) ?? {};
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
        const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, id);
        if (!at) return [];
        const section = [...at.ancestors].reverse().find((node) => node.type === "layout.section") ?? this.doc.root;
        const out = [];
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.walk)(section, (node) => {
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
        const current = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].bindingSettings(node, target) ?? {};
        const next = {...current};
        for (const [key, value] of Object.entries(patch ?? {})) {
            if (value === undefined || value === null || value === "" || ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(value) && !Object.keys(value).length)) delete next[key];
            else next[key] = value;
        }
        if ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.same)(next, current)) return done({same: true});
        this.remember();
        this.writeSettings(node, target, next);
        this.changed("data", {id, target});
        return done();
    }

    writeSettings(node, target, settings) {
        const entry = {...(node.extensions?.[_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.DATA_EXTENSION] ?? {})};
        if (settings && Object.keys(settings).length) entry[target] = settings;
        else delete entry[target];
        if (Object.keys(entry).length) node.extensions = {...(node.extensions ?? {}), [_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.DATA_EXTENSION]: entry};
        else if (node.extensions) {
            delete node.extensions[_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.DATA_EXTENSION];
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
            if (!(0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isComposed)(manifest)) return refused("unknown");
            return done({builder: {
                type: manifest.type, version: manifest.version, editing: true,
                catalogue: (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(manifest.catalogue ?? {group: "marketing"}),
                root: (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(manifest.composed.root), exposed: (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(manifest.exposed ?? []),
                profiles: manifest.profiles, category: manifest.category,
            }});
        }
        const source = from ? this.node(from) : null;
        const root = source ? (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(source) : this.blank("layout.section");
        if (source && (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isComposed)(this.manifestOf(source.type))) return this.startBuilder({type: source.type});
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
        const made = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].defineComposedType(definition, this.registry);
        if (!made.manifest) return {ok: false, reason: "invalid", diagnostics: made.diagnostics};
        const words = name ? {[locale]: {[definition.catalogue.label_key]: name}} : {};
        this.remember();
        this.siteBlocks = [...this.siteBlocks.filter((entry) => !(entry.type === slug && entry.version === version)), made.manifest];
        this.buildRegistry();
        let changes = [];
        if (builder.editing) {
            const upgraded = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].upgradeComposed(this.doc, this.registry);
            this.doc = upgraded.document;
            changes = upgraded.changes;
        } else if (builder.from) {
            const at = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.locate)(this.doc.root, builder.from);
            if (at?.parent && this.accepts(at.parent.id, at.slot, slug)) {
                const instance = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].composedInstance(made.manifest, this.next());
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
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.walk)(builder.root, (node) => {
            for (const field of model.fields(node.id)) {
                if (field.plane !== "props" && field.kind === "text") continue;
                out.push({path: node.id, target: `${field.plane}.${field.target}`, key: field.target, label_key: field.label_key, type: node.type});
            }
        });
        return out;
    }

    // ------------------------------------------------------------ output

    toJSON() {
        return (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(this.doc);
    }

    /**
     * The Document as the canvas draws it at a screen: each responsive value
     * flattened to that screen's (so the canvas shows the screen whatever the
     * window is), the theme's defaults where the block sets nothing, and a
     * block hidden on that screen drawn faded instead of left out.
     */
    canvasDocument(screen = "lg") {
        const doc = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(this.doc);
        const hidden = new Set();
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.walk)(doc.root, (node) => {
            const manifest = this.manifestOf(node.type);
            const properties = manifest?.props_schema?.properties ?? {};
            const defaults = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(manifest?.parameter_defaults) ? manifest.parameter_defaults : {};
            for (const [key, schema] of Object.entries(properties)) {
                const theme = this.themeValue(node.type, key);
                const has = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(node.props) && Object.hasOwn(node.props, key);
                // What the type prints unset (parameter_defaults) is drawn too:
                // flattened to this screen, as the block's own value is.
                const raw = has ? node.props[key] : theme !== undefined ? theme : defaults[key];
                if (raw === undefined) continue;
                const value = (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isResponsive)(schema) && (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isBreakpointValue)(raw) ? (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.valuesByBreakpoint)(raw, schema)[screen] : raw;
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
        const doc = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(this.doc);
        if (!this.theme?.defaults) return doc;
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.walk)(doc.root, (node) => {
            for (const key of Object.keys(this.manifestOf(node.type)?.props_schema?.properties ?? {})) {
                const theme = this.themeValue(node.type, key);
                if (theme === undefined || ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(node.props) && Object.hasOwn(node.props, key))) continue;
                node.props = {...(node.props ?? {}), [key]: (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.clone)(theme)};
            }
        });
        return doc;
    }

    /** The HTML a site prints: SIMAI Framework utilities, mobile first; unknown own modifiers left out. */
    async toHTML({resolveBinding, utilityRules} = {}) {
        const result = await _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].render(this.themedDocument(), {
            registry: this.registry,
            ...(resolveBinding ? {resolveBinding} : {}),
            options: utilityRules ? {utilityRules} : {},
        });
        return {html: result.html, diagnostics: result.diagnostics, notices: result.notices ?? [], assets: result.assets};
    }

    /** Markdown for the text areas: [{id, markdown}], one per area (the page's text when it has none). */
    toMarkdown() {
        const areas = [];
        (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.walk)(this.doc.root, (node) => {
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
        const result = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__["default"].validate(this.doc, this.registry, {unknown: "placeholder"});
        // Required means filled for saving (owner, 1.8.1): a required text
        // value left empty (a Formula's source, raw HTML's markup, a code
        // block's code) keeps the block editable and the page drawn, but
        // the page is not saved, and the line names the block and the field,
        // as for a picture without its file.
        const empty = [];
        const visit = (node, path) => {
            if (!(0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(node)) return;
            for (const key of requiredTextKeys(this.manifestOf(node.type))) {
                const value = node.data?.[key];
                if (typeof value === "string" && !value.trim()) empty.push({code: "required_empty", severity: "error", path: `${path}.data.${key}`, node: node.id, message: `${node.type} ${key} is empty`});
            }
            for (const [slot, list] of Object.entries((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(node.slots) ? node.slots : {})) {
                if (Array.isArray(list)) list.forEach((child, index) => visit(child, `${path}.slots.${slot}[${index}]`));
            }
        };
        visit(this.doc?.root, "$.root");
        if (!empty.length) return result;
        return {...result, ok: false, valid: false, diagnostics: [...(result.diagnostics ?? []), ...empty]};
    }
}

// ------------------------------------------------------------ helpers

function compareVersions(left = "0.0.0", right = "0.0.0") {
    const a = String(left).split(".").map(Number);
    const b = String(right).split(".").map(Number);
    for (let index = 0; index < 3; index += 1) if ((a[index] ?? 0) !== (b[index] ?? 0)) return (a[index] ?? 0) < (b[index] ?? 0) ? -1 : 1;
    return 0;
}

function slugify(value) {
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
        const keys = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(properties) ? Object.keys(properties).filter((key) => (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isResponsive)(properties[key]) && (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(properties[key]) && "default" in properties[key]) : [];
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
function fieldSection(field, schema) {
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
    return responsive && (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isBreakpointValue)(value) ? (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.valuesByBreakpoint)(value, schema)[screen] : value;
}

/** What a parameter is bound to in the Framework, for the line under its control: the utility it prints. */
function describeUtility(schema) {
    const declaration = Array.isArray(schema?.["x-simai-utility"]) ? schema["x-simai-utility"][0] : schema?.["x-simai-utility"];
    if (!(0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(declaration)) return null;
    if (typeof declaration.class === "string") return declaration.class.replace("{value}", "*");
    if ((0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.isPlainObject)(declaration.values)) return Object.values(declaration.values).filter(Boolean).join(" · ");
    return null;
}

/** A value as a field takes it: {value}, {value: undefined} for empty, or null when it cannot be one. */
function coerce(field, value) {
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
    const order = _composition_mjs__WEBPACK_IMPORTED_MODULE_0__.UTILITY_BREAKPOINTS.slice(0, _composition_mjs__WEBPACK_IMPORTED_MODULE_0__.UTILITY_BREAKPOINTS.indexOf(breakpoint) + 1);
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
        if (value === undefined || (planeName === "props" && (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.same)(value, inherited))) delete plane[field.target];
        else plane[field.target] = value;
    } else {
        const current = plane[field.target];
        const before = (0,_composition_mjs__WEBPACK_IMPORTED_MODULE_0__.isBreakpointValue)(current) ? {...current} : current !== undefined ? {xs: current} : {};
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
        for (const breakpoint of _composition_mjs__WEBPACK_IMPORTED_MODULE_0__.UTILITY_BREAKPOINTS) {
            if (!(breakpoint in values)) continue;
            if (!first && (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.same)(values[breakpoint], carried)) delete values[breakpoint];
            else carried = values[breakpoint];
            first = false;
        }
        const keys = Object.keys(values);
        if (!keys.length || (keys.length === 1 && (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.same)(values[keys[0]], inherited))) delete plane[field.target];
        else if (keys.length === 1 && keys[0] === "xs") plane[field.target] = values.xs;
        else plane[field.target] = values;
    }
    if (!Object.keys(plane).length) delete node[planeName];
}

/** Why each class of the «Extra classes» was not taken, by reason: [{reason, classes}], each class by its name. */
function refusedClasses(dropped) {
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

function inlineToMarkdown(content) {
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
        const children = (0,_tree_mjs__WEBPACK_IMPORTED_MODULE_1__.childrenOf)(node).map((child) => child.node);
        return children.length ? blocksToMarkdown(children, model, depth) : "";
    }
    }
}



/** Text for HTML: & < > " ' escaped. */
function escapeHtml(value) {
    return String(value).replace(/[&<>"']/gu, (char) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[char]);
}


/***/ },

/***/ "c584913fd94f"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   childrenOf: () => (/* binding */ childrenOf),
/* harmony export */   clone: () => (/* binding */ clone),
/* harmony export */   freshCopy: () => (/* binding */ freshCopy),
/* harmony export */   idMaker: () => (/* binding */ idMaker),
/* harmony export */   idsOf: () => (/* binding */ idsOf),
/* harmony export */   insertAt: () => (/* binding */ insertAt),
/* harmony export */   isPlainObject: () => (/* binding */ isPlainObject),
/* harmony export */   locate: () => (/* binding */ locate),
/* harmony export */   removeAt: () => (/* binding */ removeAt),
/* harmony export */   same: () => (/* binding */ same),
/* harmony export */   slotList: () => (/* binding */ slotList),
/* harmony export */   walk: () => (/* binding */ walk),
/* harmony export */   within: () => (/* binding */ within)
/* harmony export */ });
// The tree of a Composition Document as sf-editor walks it: where a node
// stands, its ancestors, its children in slot order, and new ids. Pure
// functions over plain JSON; nothing here knows about the page.

const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

/** The children of a node in slot order: [{slot, index, node}]. */
function childrenOf(node) {
    const out = [];
    for (const [slot, list] of Object.entries(isPlainObject(node?.slots) ? node.slots : {})) {
        (Array.isArray(list) ? list : []).forEach((child, index) => out.push({slot, index, node: child}));
    }
    return out;
}

/** Calls visit(node, parent, slot, index) for every node, parents first. */
function walk(root, visit, parent = null, slot = "", index = 0) {
    if (!isPlainObject(root)) return;
    if (visit(root, parent, slot, index) === false) return;
    for (const child of childrenOf(root)) walk(child.node, visit, root, child.slot, child.index);
}

/** Where a node stands: {node, parent, slot, index, ancestors} (ancestors from the root down to the parent), or null. */
function locate(root, id) {
    if (!root) return null;
    if (root.id === id) return {node: root, parent: null, slot: "", index: 0, ancestors: []};
    const trail = [root];
    const search = (node) => {
        for (const child of childrenOf(node)) {
            if (child.node.id === id) return {node: child.node, parent: node, slot: child.slot, index: child.index, ancestors: [...trail]};
            trail.push(child.node);
            const found = search(child.node);
            trail.pop();
            if (found) return found;
        }
        return null;
    };
    return search(root);
}

/** Every id of a subtree. */
function idsOf(node, into = new Set()) {
    walk(node, (current) => { into.add(current.id); });
    return into;
}

/** Makes ids `<prefix><n>` that no node of the tree holds; `taken` grows as ids are given. */
function idMaker(root, prefix = "e") {
    const taken = idsOf(root);
    let count = taken.size;
    const next = () => {
        let id;
        do id = `${prefix}${(count += 1).toString(36)}`; while (taken.has(id));
        taken.add(id);
        return id;
    };
    next.reserve = (node) => idsOf(node, taken);
    return next;
}

/** A copy of a subtree with new ids all through it; runtime links inside follow the ids. */
function freshCopy(node, next) {
    const copy = clone(node);
    const map = new Map();
    walk(copy, (current) => {
        const id = next();
        map.set(current.id, id);
        current.id = id;
    });
    walk(copy, (current) => {
        if (!Array.isArray(current.bindings)) return;
        current.bindings = current.bindings.map((binding) => {
            if (binding?.owner !== "section" || typeof binding.ref !== "string") return binding;
            const [from, state] = binding.ref.split("#");
            return map.has(from) ? {...binding, ref: `${map.get(from)}#${state}`} : binding;
        });
    });
    return copy;
}

/** The list of a slot, made when it is missing. */
function slotList(node, slot) {
    node.slots ??= {};
    node.slots[slot] ??= [];
    return node.slots[slot];
}

function insertAt(parent, slot, index, node) {
    const list = slotList(parent, slot);
    list.splice(Math.max(0, Math.min(index, list.length)), 0, node);
}

function removeAt(parent, slot, index) {
    const list = parent.slots?.[slot];
    if (!Array.isArray(list)) return null;
    return list.splice(index, 1)[0] ?? null;
}

/** Whether `id` stands inside the subtree of `ancestorId` (or is it). */
function within(root, ancestorId, id) {
    const at = locate(root, ancestorId);
    if (!at) return false;
    let found = false;
    walk(at.node, (current) => {
        if (current.id === id) found = true;
        return !found;
    });
    return found;
}


/***/ },

/***/ "b1c5d4f6dddd"
(module) {

module.exports = /*#__PURE__*/JSON.parse('{"id":"smart.editor","tag":"sf-editor","version":"1.17.2","kind":"leaf","settings":{"document":{"type":"object","default":null},"types":{"type":"list","default":[],"of":"object"},"renderers":{"type":"object","default":null},"editor-manifests":{"type":"list","default":[],"of":"object","entries":{"key":"type","changes":"content"}},"site-blocks":{"type":"list","default":[],"of":"object"},"printed-types":{"type":"list","default":null,"of":"string"},"printed-strict":{"type":"boolean","default":false},"words":{"type":"object","default":null},"rights":{"type":"object","default":null},"theme":{"type":"object","default":null},"screen":{"type":"enum","values":["desktop","tablet","phone"],"default":"desktop"},"readonly":{"type":"boolean","default":false},"media":{"type":"object","default":null},"preferences-key":{"type":"string","default":""},"heading":{"type":"string","default":""},"caption":{"type":"string","default":""},"page-settings":{"type":"object","default":null},"label":{"type":"string","default-from":"runtime.label"}},"values":{},"events":{"change":{"carries":{"document":"object","reason":"string","scope":{"type":"enum","values":["page","template"]},"valid":"boolean","part":"string"}},"select":{"carries":{"ids":"list"}},"block-save":{"carries":{"manifest":"object","words":"object","changes":"list"},"own-verb":true},"page-change":{"carries":{"key":{"type":"enum","values":["name","address","template"]},"value":"string"},"own-verb":true},"page-action":{"carries":{"action":{"type":"enum","values":["publish","history"]}},"own-verb":true},"mode-change":{"carries":{"mode":{"type":"enum","values":["page","template"]},"part":"string"},"own-verb":true}},"actions":{"select":{"with":{"id":{"type":"id","optional":true}}},"edit":{"with":{"id":"id"}},"insert":{"with":{"type":"string","variant":{"type":"id","optional":true},"after":{"type":"id","optional":true}}},"undo":{"with":{}},"redo":{"with":{}},"set-parameter":{"with":{"id":"id","key":"string","value":"any","screen":{"type":"enum","values":["desktop","tablet","phone"],"optional":true}}},"edit-template":{"with":{"on":{"type":"boolean","optional":true}}},"edit-part":{"with":{"part":{"type":"string"}}},"build-block":{"with":{"id":{"type":"id","optional":true},"type":{"type":"string","optional":true}}},"output":{"with":{"format":{"type":"enum","values":["json","html","markdown"]}},"waits":true}},"port":{"id":"simai.document-port","version":"1.0.2","contract":"src/core/contracts/ports/simai.document-port/1.0.2/port.json"},"presentation":{"skeleton":{"late":[]}},"host-states":{},"css-variables":{}}');

/***/ },

/***/ "5bf8f84cf5a8"
(module) {

module.exports = /*#__PURE__*/JSON.parse('{"title":"Page editor","runtime":{"back":"Back","bar-label":"Editor tools","binding":"SIMAI Framework: {classes}","block-not-kept-text":"The site did not keep the block","block-saved-text":"Site block saved","builder-editing":"Changing a site block","builder-group":"Group","builder-invalid":"Not saved","builder-label":"Block builder","builder-name":"Name","builder-new":"New site block","builder-note":"Parameters for the author: {count}","builder-save":"Save block","builder-save-everywhere":"Save and change everywhere","builder-start":"Create your own block","cancel":"Cancel","canvas-role":"page","catalogue-label":"Add a block","catalogue-tabs":"Kind","columns-text":"Columns changed","data-binding":"Data: {target}","data-empty-text":"When there is nothing","data-follows":"Block in this section","data-limit":"How many","data-mapping":"Fields","data-no-port":"The site gives no data sources here; demo data is shown.","data-no-publishers":"No block in this section gives this.","data-none":"None","data-own-mapping":"My own","data-preset":"Mapping","data-runtime":"Follows: {target}","data-source":"Source","data-states":"Show as","data-states-help":"Look at the block with data, empty, with an error or while loading. Only the preview changes.","duplicated-text":"Block duplicated","editing-for":"Values for","start-line":"Click to start","empty-place":"Add a block here","expose":"For the author","favourite":"Favourite: {name}","favourites":"Favourites","favourites-empty":"Star a block and it shows up here.","gear-label":"Block settings","gear-none":"The «{block}» block has nothing to set","grip-label":"Drag to move, press for the menu","gutter-hint":"Drag ⠿ to move a block · press it for the menu","gutter-label":"Block actions","heading-placeholder":"Heading","help-1":"Press text to type in it; press beside it to choose its block.","help-2":"Drag a block from the library onto the page, or press it to add it after the chosen block.","help-3":"Drag ⠿ to move a block; + adds one after it; / in an empty line opens the catalogue.","help-4":"Esc goes a level up, Enter a level down; {alt} and the arrows move the chosen block; {undo} undoes. {panels} hides and shows the side panels.","help-label":"Help","help-text":"Click text to type, click beside it to choose the block. Esc goes up a level, Enter goes down. {alt} and the arrows move the chosen block; {altShift} and the arrows move it while typing. / in an empty line opens the catalogue.","help-title":"How to edit","hidden-here":"Hidden on this screen","html-none":"This block prints nothing on its own.","html-note":"The block as the site prints it.","inserted-text":"Block added","item-drag-hint":"Drag onto the page, or press to add","json-note":"The block as the Document holds it.","keys-group":"Page editor","keys-panels":"Show or hide the side panels","keys-step-up":"Up, also into another block","keys-step-down":"Down, also into another block","keys-item-left":"Left, a chosen part of a block","keys-item-right":"Right, a chosen part of a block","keys-chosen":"Esc up · Enter down · {move} move · {remove} remove","keys-page":"Enter: into the page","keys-typing":"Esc: choose the block · / insert · {moveTyping} move","label":"Page editor","left-blocks":"Blocks","left-label":"Blocks and structure","left-structure":"Structure","lock-layout":"The layout is set by the site; you write inside its text areas.","lock-mark-layout":"Layout","lock-mark-section":"From the section","lock-mark-site":"From the site","lock-section":"This part is shared by the whole section: it is changed in the section, not here.","lock-site":"This part is shared by the whole site: it is changed in the site\'s settings, not here.","kind-block":"Block","lock-mark-template":"Template","lock-mark-foreign":"Foreign block","foreign-note":"A block of another editor: it can be moved or deleted, not edited here. It is kept as it is on save.","lock-template":"The header and footer are the site template. Change them with Edit template.","locked":"locked","menu-add-column":"Add a column","menu-change-block":"Change the site block everywhere","menu-columns":"Split into columns","menu-down":"Move down","menu-duplicate":"Duplicate","menu-make-block":"Make a site block","menu-more":"More","menu-remove":"Remove","menu-up":"Move up","modifiers-dropped":"Not taken: {classes}","modifiers-hint":"Framework utilities only","modifiers-invalid":"Not a class: {classes}","modifiers-label":"Extra classes","modifiers-limit":"Over the limit: {classes}","modifiers-placeholder":"Framework classes","modifiers-unchecked":"Cannot be checked without the Framework rules: {classes}","modifiers-unknown":"Not in SIMAI Framework: {classes}","more":"more","more-steps":"{name}: other values","moved-text":"Block moved","no":"No","no-parameters":"This block has no parameters.","nothing-chosen":"Choose a block to see its parameters.","nothing-fits":"Nothing fits here.","nothing-found":"Nothing found.","origin-block":"Block","origin-block-help":"set on this block","origin-screen":"Screen","origin-screen-help":"set for this screen and wider","origin-theme":"Theme","origin-theme-help":"set by the site\'s theme","origin-type":"Type","origin-type-help":"what the block draws with nothing set","origin-variant":"Variant","origin-variant-help":"set by the variant the block was made from","origins-label":"Where a value comes from","origins-note":"The dot says where a value comes from: the type, the theme, the variant, this block or this screen.","output-html":"HTML","output-json":"JSON","output-markdown":"Markdown","output-open":"Output","output-title":"What the page is made of","page-address":"Address","page-hint":"Choose a block on the page to see its settings here. How to work here: the help button at the top.","page-history":"History · {count}","page-history-plain":"History","page-name":"Name","page-publish":"Publish","page-publishing":"Publishing","page-theme":"Site theme","page-title":"Page","path-label":"Where the chosen block is","path-page":"Page","per-screen":"Set per screen","plus-label":"Add a block below","range-hint":"From {min} to {max}","recent":"Recent","redo-label":"Redo","redone-text":"Redone","refused-closed":"A site block is changed in the block builder.","refused-edge":"It is already at the edge.","refused-empty":"There is nothing here.","refused-item-parent":"This block stands only inside «{parent}».","refused-inside-itself":"A block cannot go inside itself.","refused-invalid":"That would break the page.","refused-invalid-field":"«{field}»: the page would break without this value; it is kept.","refused-layout":"The layout is set by the site.","mark-unpreviewed":"No preview","unpreviewed-note":"The site draws this block itself; the editor shows it as a plate. It can be chosen, filled in on the right, moved or removed.","field-source":"Source","field-markup":"HTML","field-code":"Code","field-raw":"Source","field-label":"Label","panel-close-left":"Hide the left panel","panel-open-left":"Show the left panel","panel-close-right":"Hide the right panel","panel-open-right":"Show the right panel","panel-closed":"Panel hidden","panel-open":"Panel shown","panels-closed":"Panels hidden","panels-open":"Panels shown","mark-unfinished":"Not filled in","unfinished-note":"This block is not filled in: choose it and fill in the fields on the right. Until then the page is not saved; the rest can be edited.","refused-not-printed":"The site does not show blocks of this kind.","mark-unprinted":"Not on the site","unprinted-note":"The site does not show blocks of this type: the block is saved as it is, but visitors will not see it. It can be changed, moved or deleted.","refused-leaf":"This block has nothing inside.","refused-limit":"No more fit here.","refused-none":"Nothing is chosen.","refused-not-paragraph":"Only a paragraph can become that.","refused-not-text":"This is not text.","refused-place":"It does not fit there.","refused-publisher":"That block does not give this.","refused-required":"This block must stay.","refused-rights":"Your role does not allow it.","refused-same":"Nothing changed.","refused-template":"This is the site template.","variant-title":"Variant","variant-fixed":"Variant “{name}”. The block has been changed, so its variant stays.","variant-none":"The block\'s own look.","variant-changed":"Variant changed.","refused-variant":"The variant can no longer change: the block was edited.","menu-convert":"Convert to…","converted-text":"Block converted.","refused-convert":"This block cannot be converted so.","quick-label":"The block\'s main settings","quick-all":"All settings","refused-unknown":"That block is not on the page.","removed-text":"Block removed","reset":"Reset","reset-field":"Reset {name}","right-label":"Parameters","screen-desktop":"Desktop","screen-label":"Screen","screen-phone":"Phone","screen-tablet":"Tablet","screens-note":"Fields marked with a screen are set for {screen} and wider.","search-placeholder":"Find a block","section-count":"{count} blocks","from-section":"from {name}","search-results":"Found","section-content":"Content","section-extra":"More","section-layout":"Layout","section-open":"{name}, {count} blocks","sections":"Sections","set-alignment":"Alignment","set-background":"Background","set-breakout":"Breakout","set-color":"Colour","set-for":"Set for: {screens}","set-grid":"Grid","set-spacing":"Spacing","set-visibility":"Visibility","set-width":"Width","sets-none":"This block\'s parameters come from its type; no SIMAI Framework utilities are bound.","sets-note":"Sets: {sets}. Every parameter is bound to SIMAI Framework.","show-on-screen":"Show on this screen","site-block":"Site block","slash-filter":"Blocks with «{query}»","slash-hint":"Type to filter, Enter to insert, Esc to close","slash-label":"Insert","state-auto":"Data","state-empty":"Empty","state-error":"Error","state-error-text":"The source did not answer","state-loading":"Loading","structure-empty":"The page is empty.","tab-blocks":"Blocks","tab-data":"Data","tab-html":"HTML","tab-json":"JSON","tab-parameters":"Parameters","tab-text":"Text","template-edit":"Edit template","template-help":"The header and footer are parts of the template, the same on every page. To edit one, press it or choose it under «Part» above.","template-no-rights":"The header and footer are the site template; your role does not change it.","template-title":"Site template","text-placeholder":"Type, or / for a block","theme-label":"Theme: {name}","theme-read-only":"The theme is set for the whole site; it is not changed here.","theme-settings":"Theme settings","theme-title":"Theme","toolbar-label":"Chosen block","type-content-alert":"Note","type-content-card":"Card","type-content-code":"Code","type-content-details":"Details","type-content-diagram":"Diagram","type-content-divider":"Divider","type-content-document":"Document","type-content-figure":"Picture","type-content-file":"File","type-content-grid":"Grid","type-content-heading":"Heading","type-content-html":"HTML","type-content-list":"List","type-content-list-item":"List item","type-content-math":"Formula","type-content-media":"Media","type-content-paragraph":"Paragraph","type-content-quote":"Quote","type-content-step":"Step","type-content-steps":"Steps","type-content-tab":"Tab","type-content-table":"Table","type-content-tabs":"Tabs","type-layout-area":"Text area","type-layout-columns":"Columns","type-layout-page":"Page","type-layout-region":"Region","type-layout-regions":"Page with template","type-layout-section":"Section","undo-label":"Undo","undone-text":"Undone","utility-help":"The utility classes this value writes","yes":"Yes","save-loading":"Loading the page…","save-saved":"Saved","save-pending":"Unsaved changes","save-saving":"Saving…","save-conflict":"Not saved: the page was changed elsewhere","save-unavailable":"Not saved yet: no connection, will retry","save-load-failed":"The page did not load: {reason}","save-expired":"Sign in again: your changes are kept and will be saved","save-refused":"Not saved: {reason}","save-refused-block":"Not saved: {reason}, the block {block}","save-retry":"Save again","save-taken":"The saved version is shown; your changes were dropped","conflict-text":"The page was changed elsewhere after you opened it. Your changes are not saved yet.","conflict-repeat":"This save was already sent with other content. Your changes are not saved yet.","conflict-keep":"Keep mine","conflict-take":"Take the saved version","invalid-reason-empty":"Not saved yet: the «{block}» block is empty; type its text in it.","invalid-reason-value":"Not saved yet: «{field}» of «{block}» is empty.","invalid-reason":"Not saved yet: the page does not pass the check ({code}).","read-only":"Read only","render-refused":"The page cannot be shown: the document did not pass the Framework\'s check ({code} at {path}). It is open read-only so that nothing is saved over it.","reason-invalid":"the page has an error","reason-too-large":"the page is too large","reason-structure-mismatch":"the page does not fit its language","reason-area-locked":"a locked area was changed","reason-would-lose":"the storage would lose part of the page","reason-unknown-language":"the language is not on this page","reason-missing-translation":"a translation is missing","reason-not-found":"the page was not found","reason-access-denied":"no right to save","reason-session-expired":"the session has ended","reason-capability-not-provided":"the storage cannot do this","reason-unknown-intent":"the storage does not know this request","reason-storage-unavailable":"the storage cannot be reached","reason-stale-revision":"the page was changed elsewhere","reason-environment-changed":"the published page changed","reason-idempotency-conflict":"the same save was sent twice with other content","reason-other":"the storage refused","reason-publish-denied":"no right to publish","reason-unsaved":"the page is not saved yet","port-failed":"Not done: {reason}","port-unsaved":"The page must be saved first: try again.","port-published":"Published","port-republished":"Published again","port-restored":"The version of {at} is back","port-live":"On the site: the version of {at}","port-not-published":"Not published yet","port-history-title":"History","port-history-close":"Close the history","port-history-drafts":"Drafts","port-history-publications":"Publications","port-history-empty":"Nothing yet","port-history-more":"Show earlier","port-current":"now","port-on-site":"on the site","port-scheduled":"scheduled","port-restore":"Restore","port-republish":"Publish again","lock-read-only":"Read only: this page cannot be changed here","upload":"Upload a file","upload-label":"Upload a file for {name}","upload-busy":"Uploading…","upload-done":"The file is uploaded","upload-failed":"The file is not uploaded: {reason}","move-to":"Move to…","move-to-end":"{place}: to the end","move-to-note":"Only the places that take «{type}» are shown.","moved-into":"Moved: {place}","move-none-up":"There is no place for «{type}» above.","move-none-down":"There is no place for «{type}» below.","wide-only":"On a tablet or a computer","menu-structure":"Page structure","menu-builder":"Block builder","phone-add-note":"Cards, columns and forms are added on a tablet or a computer.","phone-layout-note":"The number of columns, widths and the block\'s template are changed on a tablet or a computer.","hide-phone":"Hide on the phone","show-phone":"Show on the phone","hide-phone-none":"This block cannot be hidden by screen.","hidden-phone-text":"Hidden on the phone","shown-phone-text":"Shown everywhere","actions-label":"Block actions","table-label":"Table","table-cell":"Cell: row {row}, column {column}","table-row-before":"Row above","table-row-after":"Row below","table-column-before":"Column before","table-column-after":"Column after","table-row-remove":"Delete row","table-column-remove":"Delete column","table-done-row-before":"Row added.","table-done-row-after":"Row added.","table-done-column-before":"Column added.","table-done-column-after":"Column added.","table-done-row-remove":"Row deleted.","table-done-column-remove":"Column deleted.","refused-table-min_rows":"A table keeps at least one row.","refused-table-max_rows":"This table can have no more rows.","refused-table-min_columns":"A table keeps at least one column.","refused-table-max_columns":"This table can have no more columns.","refused-list-min":"There can be no fewer items here.","refused-list-max":"There can be no more items here.","media-empty-drop":"Drop an image here or press to choose one","media-empty-address":"Press to give the image address","file-empty-drop":"Drop a file or press to choose one","file-empty-address":"Give the file in the settings","blank-fields":"{type}: empty — fill it in the settings","blank-slots":"{type}: empty — add a block with +","media-clear":"Remove the file","media-clear-label":"Remove the file from «{name}», the block stays","media-cleared":"File removed, the block is empty","caption-placeholder":"Table caption — optional","convert-lossy":"some is lost","convert-confirm":"Convert to “{type}”? This loses: {losses}","convert-loss-formatting":"text formatting","convert-loss-title":"title","convert-loss-other":"other fields","convert-loss-children":"blocks after the first","refused-section":"This part is shared by the whole section.","refused-site":"This part is shared by the whole site.","item-before":"Add before","item-after":"Add after","item-back":"Move back","item-forward":"Move forward","table-align-label":"Column alignment","table-align-left":"Align the column left","table-align-center":"Centre the column","table-align-right":"Align the column right","table-done-align":"Column alignment changed","column-number":"Column {column}","column-value":"{name}: column {column}","item-append":"Add {item}","item-bar-label":"{item} {at} of {of}: actions","item-before-block":"Add above","item-after-block":"Add below","item-before-inline":"Add before","item-after-inline":"Add after","item-back-block":"Up","item-forward-block":"Down","item-back-inline":"Left","item-forward-inline":"Right","item-rename":"Rename","item-kind":"Kind","item-duplicate":"Duplicate","item-remove":"Remove","item-why-min":"at least one «{item}» is needed","item-why-max":"no more «{item}» fit here","item-why-edge":"nowhere further","item-done-before":"Added: {item}","item-done-after":"Added: {item}","item-done-back":"Moved: {item}","item-done-forward":"Moved: {item}","item-done-duplicate":"Copied: {item}","item-done-remove":"Removed: {item}","item-done-kind":"Kind changed: {item}","item-part":"part","part-banner":"Header","part-navigation":"Menu","part-main":"Content","part-complementary":"Sidebar","part-contentinfo":"Footer","part-edit-banner":"Edit the header","part-edit-navigation":"Edit the menu","part-edit-main":"Edit the content","part-edit-complementary":"Edit the sidebar","part-edit-contentinfo":"Edit the footer","part-edit":"Edit «{part}»","part-from-site":"for the whole site","part-from-section":"for the whole section","part-from-page":"on this page","part-on-text":"Editing the part «{part}». The other parts are dimmed.","part-switch":"Part: {part}","part-switch-help":"The page is edited part by part: choose which to edit","part-badge-template":"on every page","part-level-site":"“{part}” is changed at the site level.","part-level-section":"“{part}” is changed at the section level.","part-level-site-short":"changed on the site","part-level-section-short":"changed in the section","part-changed-by":"Changed by: {roles}.","part-replace":"Replace for this page only","part-replace-caption":"“{part}” becomes this page\'s own","part-replace-help":"This page gets its own copy of the part; other pages keep the shared one","part-replaced":"“{part}” is now this page\'s own; other pages keep the shared one","part-reach":"The change appears on every page with this part: {count}.","part-reach-badge":"pages: {count}","part-opening":"Opening “{part}”…","part-open-refused":"“{part}” is not edited here: {reason}.","part-level-link":"Open where it is changed","part-unsaved":"“{part}” is not saved yet: deal with the save first","reason-level-not-editable":"it is changed outside the editor","lock-part":"This is another part of the page. Press it to edit it.","lock-part-rights":"Your role does not change this part.","lock-locked":"A level above holds this part: it is not edited here.","refused-part":"This is another part of the page: switch to it first.","refused-locked":"A level above holds this part."}}');

/***/ },

/***/ "362a712abf5e"
(module) {

module.exports = /*#__PURE__*/JSON.parse('{"title":"Редактор страницы","runtime":{"back":"Назад","bar-label":"Инструменты редактора","binding":"SIMAI Framework: {classes}","block-not-kept-text":"Сайт не сохранил блок","block-saved-text":"Блок сайта сохранён","builder-editing":"Изменение блока сайта","builder-group":"Группа","builder-invalid":"Не сохранено","builder-label":"Конструктор блоков","builder-name":"Название","builder-new":"Новый блок сайта","builder-note":"Параметров для автора: {count}","builder-save":"Сохранить блок","builder-save-everywhere":"Сохранить и изменить везде","builder-start":"Создать свой блок","cancel":"Отмена","canvas-role":"страница","catalogue-label":"Добавить блок","catalogue-tabs":"Вид","columns-text":"Колонки изменены","data-binding":"Данные: {target}","data-empty-text":"Когда ничего нет","data-follows":"Блок в этой секции","data-limit":"Сколько","data-mapping":"Поля","data-no-port":"Сайт не даёт здесь источников данных; показаны демо-данные.","data-no-publishers":"Ни один блок этой секции этого не даёт.","data-none":"Нет","data-own-mapping":"Своё","data-preset":"Сопоставление","data-runtime":"Следует за: {target}","data-source":"Источник","data-states":"Показать как","data-states-help":"Посмотрите блок с данными, пустым, с ошибкой или в загрузке. Меняется только предпросмотр.","duplicated-text":"Блок продублирован","editing-for":"Значения для","start-line":"Нажмите, чтобы начать","empty-place":"Добавьте блок сюда","expose":"Для автора","favourite":"Избранное: {name}","favourites":"Избранное","favourites-empty":"Отметьте блок звёздочкой — он появится здесь.","gear-label":"Параметры блока","gear-none":"У блока «{block}» нет настроек","grip-label":"Тяните, чтобы переместить; нажмите для меню","gutter-hint":"Тяните за ⠿, чтобы переместить блок · щелчок — меню","gutter-label":"Действия с блоком","heading-placeholder":"Заголовок","help-1":"Щёлкните по тексту, чтобы печатать; рядом с ним — чтобы выбрать блок.","help-2":"Перетащите блок из библиотеки на страницу или нажмите его, чтобы добавить после выбранного.","help-3":"Тяните за ⠿, чтобы переместить блок; + добавляет блок после него; / в пустой строке открывает каталог.","help-4":"Esc — уровень вверх, Enter — вниз; {alt} и стрелки двигают выбранный блок; {undo} отменяет. {panels} скрывает и показывает боковые панели.","help-label":"Справка","help-text":"Щёлкните по тексту, чтобы печатать, рядом с ним — чтобы выбрать блок. Esc — уровень вверх, Enter — вниз. {alt} и стрелки двигают выбранный блок, {altShift} и стрелки — во время набора. / в пустой строке открывает каталог.","help-title":"Как редактировать","hidden-here":"Скрыто на этом экране","html-none":"Этот блок сам по себе ничего не печатает.","html-note":"Блок, как его печатает сайт.","inserted-text":"Блок добавлен","item-drag-hint":"Перетащите на страницу или нажмите, чтобы добавить","json-note":"Блок, как его хранит документ.","keys-group":"Редактор страницы","keys-panels":"Показать или скрыть боковые панели","keys-step-up":"Выше, в том числе в другой блок","keys-step-down":"Ниже, в том числе в другой блок","keys-item-left":"Левее, когда выбрана часть блока","keys-item-right":"Правее, когда выбрана часть блока","keys-chosen":"Esc вверх · Enter вниз · {move} двигать · {remove} удалить","keys-page":"Enter: внутрь страницы","keys-typing":"Esc: выбрать блок · / вставить · {moveTyping} двигать","label":"Редактор страницы","left-blocks":"Блоки","left-label":"Блоки и структура","left-structure":"Структура","lock-layout":"Раскладку задаёт сайт; вы пишете в её текстовых областях.","lock-mark-layout":"Макет","lock-mark-section":"Из раздела","lock-mark-site":"Из сайта","lock-section":"Эта часть общая для всего раздела: её меняют в разделе, здесь она не правится.","lock-site":"Эта часть общая для всего сайта: её меняют в настройках сайта, здесь она не правится.","kind-block":"Блок","lock-mark-template":"Шаблон","lock-mark-foreign":"Чужой блок","foreign-note":"Блок другого редактора: его можно переместить или удалить, править здесь нельзя. При сохранении он остаётся как есть.","lock-template":"Шапка и подвал — шаблон сайта. Их меняют через «Изменить шаблон».","locked":"закреплён","menu-add-column":"Добавить колонку","menu-change-block":"Изменить блок сайта везде","menu-columns":"Разделить на колонки","menu-down":"Ниже","menu-duplicate":"Дублировать","menu-make-block":"Сделать блоком сайта","menu-more":"Ещё","menu-remove":"Удалить","menu-up":"Выше","modifiers-dropped":"Не приняты: {classes}","modifiers-hint":"Только утилиты Framework","modifiers-invalid":"Не класс: {classes}","modifiers-label":"Дополнительные классы","modifiers-limit":"Сверх предела: {classes}","modifiers-placeholder":"Классы SIMAI Framework","modifiers-unchecked":"Не проверить без правил Framework: {classes}","modifiers-unknown":"Нет в SIMAI Framework: {classes}","more":"ещё","more-steps":"{name}: другие значения","moved-text":"Блок перемещён","no":"Нет","no-parameters":"У этого блока нет параметров.","nothing-chosen":"Выберите блок, чтобы увидеть его параметры.","nothing-fits":"Сюда ничего не подходит.","nothing-found":"Ничего не найдено.","origin-block":"Блок","origin-block-help":"задано у этого блока","origin-screen":"Экран","origin-screen-help":"задано для этого экрана и шире","origin-theme":"Тема","origin-theme-help":"задано темой сайта","origin-type":"Тип","origin-type-help":"что блок рисует без настроек","origin-variant":"Вариант","origin-variant-help":"задано вариантом, из которого сделан блок","origins-label":"Откуда значение","origins-note":"Точка показывает, откуда значение: тип, тема, вариант, этот блок или этот экран.","output-html":"HTML","output-json":"JSON","output-markdown":"Markdown","output-open":"Результат","output-title":"Из чего состоит страница","page-address":"Адрес","page-hint":"Выберите блок на странице — здесь появятся его настройки. Как здесь работать — кнопка помощи вверху.","page-history":"История · {count}","page-history-plain":"История","page-name":"Название","page-publish":"Опубликовать","page-publishing":"Публикация","page-theme":"Тема сайта","page-title":"Страница","path-label":"Где выбранный блок","path-page":"Страница","per-screen":"Задаётся для каждого экрана","plus-label":"Добавить блок ниже","range-hint":"От {min} до {max}","recent":"Недавние","redo-label":"Повторить","redone-text":"Повторено","refused-closed":"Блок сайта меняется в конструкторе блоков.","refused-edge":"Блок уже с краю.","refused-empty":"Здесь ничего нет.","refused-item-parent":"Этот блок стоит только внутри блока «{parent}».","refused-inside-itself":"Блок нельзя поместить в себя.","refused-invalid":"Так страница сломается.","refused-invalid-field":"«{field}»: без этого значения страница сломается, оно оставлено.","refused-layout":"Раскладку задаёт сайт.","mark-unpreviewed":"Нет предпросмотра","unpreviewed-note":"Этот блок сайт рисует сам; в редакторе он показан заглушкой. Его можно выбрать, заполнить справа, переместить или удалить.","field-source":"Исходный текст","field-markup":"HTML","field-code":"Код","field-raw":"Исходный текст","field-label":"Подпись","panel-close-left":"Скрыть левую панель","panel-open-left":"Показать левую панель","panel-close-right":"Скрыть правую панель","panel-open-right":"Показать правую панель","panel-closed":"Панель скрыта","panel-open":"Панель показана","panels-closed":"Панели скрыты","panels-open":"Панели показаны","mark-unfinished":"Не заполнен","unfinished-note":"Блок не заполнен: выберите его и заполните поля справа. Пока он не заполнен, страница не сохраняется; остальное можно править.","refused-not-printed":"Сайт не показывает такие блоки.","mark-unprinted":"Не на сайте","unprinted-note":"Сайт не показывает блоки этого типа: блок сохранится как есть, но посетители его не увидят. Его можно изменить, переместить или удалить.","refused-leaf":"Внутри этого блока ничего нет.","refused-limit":"Больше сюда не поместится.","refused-none":"Ничего не выбрано.","refused-not-paragraph":"Так можно превратить только абзац.","refused-not-text":"Это не текст.","refused-place":"Туда это не подходит.","refused-publisher":"Этот блок этого не даёт.","refused-required":"Этот блок обязателен.","refused-rights":"Ваша роль этого не позволяет.","refused-same":"Ничего не изменилось.","refused-template":"Это шаблон сайта.","variant-title":"Вариант","variant-fixed":"Вариант «{name}». Блок уже изменён, поэтому вариант не меняется.","variant-none":"Свой вид блока.","variant-changed":"Вариант изменён.","refused-variant":"Вариант уже не поменять: блок изменён.","menu-convert":"Преобразовать в…","converted-text":"Блок преобразован.","refused-convert":"Этот блок так не преобразовать.","quick-label":"Главные настройки блока","quick-all":"Все настройки","refused-unknown":"Такого блока на странице нет.","removed-text":"Блок удалён","reset":"Сбросить","reset-field":"Сбросить «{name}»","right-label":"Параметры","screen-desktop":"Компьютер","screen-label":"Экран","screen-phone":"Телефон","screen-tablet":"Планшет","screens-note":"Поля со значком экрана задаются для экрана «{screen}» и шире.","search-placeholder":"Найти блок","section-count":"блоков: {count}","from-section":"из раздела «{name}»","search-results":"Найдено","section-content":"Содержимое","section-extra":"Дополнительно","section-layout":"Расположение","section-open":"{name}, блоков: {count}","sections":"Разделы","set-alignment":"Выравнивание","set-background":"Фон","set-breakout":"Выход за колонку","set-color":"Цвет","set-for":"Задано для: {screens}","set-grid":"Сетка","set-spacing":"Отступы","set-visibility":"Видимость","set-width":"Ширина","sets-none":"Параметры этого блока задаёт его тип; утилиты SIMAI Framework не подключены.","sets-note":"Наборы: {sets}. Каждый параметр связан с SIMAI Framework.","show-on-screen":"Показывать на этом экране","site-block":"Блок сайта","slash-filter":"Блоки с «{query}»","slash-hint":"Печатайте для отбора, Enter — вставить, Esc — закрыть","slash-label":"Вставить","state-auto":"Данные","state-empty":"Пусто","state-error":"Ошибка","state-error-text":"Источник не ответил","state-loading":"Загрузка","structure-empty":"Страница пуста.","tab-blocks":"Блоки","tab-data":"Данные","tab-html":"HTML","tab-json":"JSON","tab-parameters":"Параметры","tab-text":"Текст","template-edit":"Изменить шаблон","template-help":"Шапка и подвал — части шаблона, одинаковые на всех страницах. Чтобы поправить одну из них, нажмите на неё или выберите её в «Часть» вверху.","template-no-rights":"Шапка и подвал — шаблон сайта; ваша роль его не меняет.","template-title":"Шаблон сайта","text-placeholder":"Печатайте или / для блока","theme-label":"Тема: {name}","theme-read-only":"Тема задана для всего сайта и здесь не меняется.","theme-settings":"Настройки темы","theme-title":"Тема","toolbar-label":"Выбранный блок","type-content-alert":"Заметка","type-content-card":"Карточка","type-content-code":"Код","type-content-details":"Подробности","type-content-diagram":"Диаграмма","type-content-divider":"Разделитель","type-content-document":"Документ","type-content-figure":"Изображение","type-content-file":"Файл","type-content-grid":"Сетка","type-content-heading":"Заголовок","type-content-html":"HTML","type-content-list":"Список","type-content-list-item":"Пункт списка","type-content-math":"Формула","type-content-media":"Медиа","type-content-paragraph":"Абзац","type-content-quote":"Цитата","type-content-step":"Шаг","type-content-steps":"Шаги","type-content-tab":"Вкладка","type-content-table":"Таблица","type-content-tabs":"Вкладки","type-layout-area":"Текстовая область","type-layout-columns":"Колонки","type-layout-page":"Страница","type-layout-region":"Область","type-layout-regions":"Страница с шаблоном","type-layout-section":"Секция","undo-label":"Отменить","undone-text":"Отменено","utility-help":"Классы утилит, которые даёт это значение","yes":"Да","save-loading":"Загружаем страницу…","save-saved":"Сохранено","save-pending":"Есть несохранённые изменения","save-saving":"Сохраняем…","save-conflict":"Не сохранено: страницу изменили в другом месте","save-unavailable":"Пока не сохранено: нет связи, повторим","save-load-failed":"Страница не загрузилась: {reason}","save-expired":"Войдите снова: изменения не потеряются и сохранятся","save-refused":"Не сохранено: {reason}","save-refused-block":"Не сохранено: {reason} — блок «{block}»","save-retry":"Сохранить ещё раз","save-taken":"Показана сохранённая версия, ваши изменения отброшены","conflict-text":"Страницу изменили в другом месте, пока она была открыта у вас. Ваши изменения ещё не сохранены.","conflict-repeat":"Это сохранение уже отправлялось с другим содержимым. Ваши изменения ещё не сохранены.","conflict-keep":"Оставить мои","conflict-take":"Взять сохранённую","invalid-reason-empty":"Сохранить пока нельзя: блок «{block}» пустой — впишите в него текст.","invalid-reason-value":"Сохранить пока нельзя: в блоке «{block}» не заполнено «{field}».","invalid-reason":"Сохранить пока нельзя: страница не проходит проверку ({code}).","read-only":"Только просмотр","render-refused":"Страницу нельзя показать: документ не прошёл проверку Framework ({code} в {path}). Она открыта только для просмотра, чтобы ничего не сохранилось поверх неё.","reason-invalid":"в странице ошибка","reason-too-large":"страница слишком большая","reason-structure-mismatch":"страница не подходит к языку","reason-area-locked":"изменена закрытая область","reason-would-lose":"хранилище потеряло бы часть страницы","reason-unknown-language":"этого языка нет у страницы","reason-missing-translation":"нет перевода","reason-not-found":"страница не найдена","reason-access-denied":"нет права сохранять","reason-session-expired":"сеанс закончился","reason-capability-not-provided":"хранилище этого не умеет","reason-unknown-intent":"хранилище не знает такого запроса","reason-storage-unavailable":"нет связи с хранилищем","reason-stale-revision":"страницу изменили в другом месте","reason-environment-changed":"опубликованная страница изменилась","reason-idempotency-conflict":"то же сохранение пришло дважды с разным содержимым","reason-other":"хранилище отказало","reason-publish-denied":"нет права публиковать","reason-unsaved":"страница ещё не сохранена","port-failed":"Не выполнено: {reason}","port-unsaved":"Сначала страница должна сохраниться — попробуйте ещё раз.","port-published":"Опубликовано","port-republished":"Опубликовано снова","port-restored":"Возвращена версия от {at}","port-live":"На сайте версия от {at}","port-not-published":"Ещё не опубликована","port-history-title":"История","port-history-close":"Закрыть историю","port-history-drafts":"Черновики","port-history-publications":"Публикации","port-history-empty":"Пока пусто","port-history-more":"Показать раньше","port-current":"сейчас","port-on-site":"на сайте","port-scheduled":"запланирована","port-restore":"Вернуть","port-republish":"Опубликовать снова","lock-read-only":"Только просмотр: менять страницу здесь нельзя","upload":"Загрузить файл","upload-label":"Загрузить файл для поля «{name}»","upload-busy":"Загружаем…","upload-done":"Файл загружен","upload-failed":"Файл не загружен: {reason}","move-to":"Переместить в…","move-to-end":"{place} — в конец","move-to-note":"Показаны только места, которые примут «{type}».","moved-into":"Перенесено: {place}","move-none-up":"Выше мест для «{type}» нет.","move-none-down":"Ниже мест для «{type}» нет.","wide-only":"На планшете или компьютере","menu-structure":"Структура страницы","menu-builder":"Конструктор блоков","phone-add-note":"Карточки, колонки и формы добавляются на планшете или компьютере.","phone-layout-note":"Число колонок, ширины и шаблон блока меняются на планшете или компьютере.","hide-phone":"Скрыть на телефоне","show-phone":"Показать на телефоне","hide-phone-none":"Этот блок нельзя скрыть по экрану.","hidden-phone-text":"Скрыт на телефоне","shown-phone-text":"Виден везде","actions-label":"Действия с блоком","table-label":"Таблица","table-cell":"Ячейка: строка {row}, столбец {column}","table-row-before":"Строка выше","table-row-after":"Строка ниже","table-column-before":"Столбец слева","table-column-after":"Столбец справа","table-row-remove":"Удалить строку","table-column-remove":"Удалить столбец","table-done-row-before":"Строка добавлена.","table-done-row-after":"Строка добавлена.","table-done-column-before":"Столбец добавлен.","table-done-column-after":"Столбец добавлен.","table-done-row-remove":"Строка удалена.","table-done-column-remove":"Столбец удалён.","refused-table-min_rows":"В таблице должна остаться хотя бы одна строка.","refused-table-max_rows":"Больше строк в этой таблице быть не может.","refused-table-min_columns":"В таблице должен остаться хотя бы один столбец.","refused-table-max_columns":"Больше столбцов в этой таблице быть не может.","refused-list-min":"Меньше пунктов здесь быть не может.","refused-list-max":"Больше пунктов здесь быть не может.","media-empty-drop":"Перетащите изображение сюда или нажмите, чтобы выбрать","media-empty-address":"Нажмите, чтобы указать адрес изображения","file-empty-drop":"Перетащите файл или нажмите, чтобы выбрать","file-empty-address":"Укажите файл в настройках","blank-fields":"{type}: пусто — заполните в настройках","blank-slots":"{type}: пусто — добавьте блок через +","media-clear":"Убрать файл","media-clear-label":"Убрать файл из поля «{name}», блок останется","media-cleared":"Файл убран, блок пуст","caption-placeholder":"Подпись таблицы — необязательно","convert-lossy":"часть пропадёт","convert-confirm":"Преобразовать в «{type}»? Будет потеряно: {losses}","convert-loss-formatting":"оформление текста","convert-loss-title":"заголовок","convert-loss-other":"другие поля","convert-loss-children":"блоки после первого","refused-section":"Эта часть общая для всего раздела.","refused-site":"Эта часть общая для всего сайта.","item-before":"Добавить перед","item-after":"Добавить после","item-back":"Сдвинуть назад","item-forward":"Сдвинуть вперёд","table-align-label":"Выравнивание столбца","table-align-left":"Столбец по левому краю","table-align-center":"Столбец по центру","table-align-right":"Столбец по правому краю","table-done-align":"Выравнивание столбца изменено","column-number":"Столбец {column}","column-value":"{name}: столбец {column}","item-append":"Добавить: {item}","item-bar-label":"{item} {at} из {of}: действия","item-before-block":"Добавить выше","item-after-block":"Добавить ниже","item-before-inline":"Добавить перед","item-after-inline":"Добавить после","item-back-block":"Выше","item-forward-block":"Ниже","item-back-inline":"Левее","item-forward-inline":"Правее","item-rename":"Переименовать","item-kind":"Вид","item-duplicate":"Дублировать","item-remove":"Удалить","item-why-min":"нужна хотя бы одна часть — «{item}»","item-why-max":"больше частей «{item}» здесь не помещается","item-why-edge":"дальше некуда","item-done-before":"Добавлено: {item}","item-done-after":"Добавлено: {item}","item-done-back":"Сдвинуто: {item}","item-done-forward":"Сдвинуто: {item}","item-done-duplicate":"Скопировано: {item}","item-done-remove":"Удалено: {item}","item-done-kind":"Вид изменён: {item}","item-part":"часть","part-banner":"Шапка","part-navigation":"Меню","part-main":"Содержимое","part-complementary":"Боковая колонка","part-contentinfo":"Подвал","part-edit-banner":"Изменить шапку","part-edit-navigation":"Изменить меню","part-edit-main":"Изменить содержимое","part-edit-complementary":"Изменить боковую колонку","part-edit-contentinfo":"Изменить подвал","part-edit":"Изменить «{part}»","part-from-site":"для всего сайта","part-from-section":"для всего раздела","part-from-page":"на этой странице","part-on-text":"Правится часть «{part}». Остальные части приглушены.","part-switch":"Часть: {part}","part-switch-help":"Страница правится по частям: выберите, какую править","part-badge-template":"на всех страницах","part-level-site":"«{part}» меняется на уровне сайта.","part-level-section":"«{part}» меняется на уровне раздела.","part-level-site-short":"меняется на сайте","part-level-section-short":"меняется в разделе","part-changed-by":"Изменяет: {roles}.","part-replace":"Заменить только для этой страницы","part-replace-caption":"«{part}» станет своей у этой страницы","part-replace-help":"Эта страница получит свою копию части; на других страницах останется общая","part-replaced":"Часть «{part}» теперь своя у этой страницы, на других страницах — общая","part-reach":"Изменения появятся на всех страницах с этой частью: {count}.","part-reach-badge":"страниц: {count}","part-opening":"Открываем «{part}»…","part-open-refused":"«{part}» здесь не правится: {reason}.","part-level-link":"Открыть там, где эта часть меняется","part-unsaved":"«{part}»: изменения ещё не сохранены, сначала разберитесь с сохранением","reason-level-not-editable":"эту часть меняют не в редакторе","lock-part":"Это другая часть страницы. Нажмите на неё, чтобы править её.","lock-part-rights":"Эту часть ваша роль не меняет.","lock-locked":"Эту часть держит уровень выше: здесь она не правится.","refused-part":"Это другая часть страницы: сначала перейдите к ней.","refused-locked":"Эту часть держит уровень выше."}}');

/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	const __webpack_module_cache__ = {};
/******/
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		const cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		const module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/
/******/ 		// Execute the module function
/******/ 		if (!(moduleId in __webpack_modules__)) {
/******/ 			delete __webpack_module_cache__[moduleId];
/******/ 			const e = new Error("Cannot find module '" + moduleId + "'");
/******/ 			e.code = 'MODULE_NOT_FOUND';
/******/ 			throw e;
/******/ 		}
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/
/************************************************************************/
/******/ 	/* webpack/runtime/async module */
/******/ 	(() => {
/******/ 		const hasSymbol = typeof Symbol === "function";
/******/ 		const webpackQueues = hasSymbol ? Symbol("webpack queues") : "__webpack_queues__";
/******/ 		const webpackExports = hasSymbol ? Symbol("webpack exports") : "__webpack_exports__";
/******/ 		const webpackError = hasSymbol ? Symbol("webpack error") : "__webpack_error__";
/******/
/******/ 		const resolveQueue = (queue) => {
/******/ 			if(queue?.d < 1) {
/******/ 				queue.d = 1;
/******/ 				queue.forEach((fn) => (fn.r--));
/******/ 				queue.forEach((fn) => (fn.r-- ? fn.r++ : fn()));
/******/ 			}
/******/ 		}
/******/ 		const wrapDeps = (deps) => (deps.map((dep) => {
/******/ 			if(dep !== null && typeof dep === "object") {
/******/
/******/ 				if(dep[webpackQueues]) return dep;
/******/ 				if(dep.then) {
/******/ 					const queue = [];
/******/ 					queue.d = 0;
/******/ 					dep.then((r) => {
/******/ 						obj[webpackExports] = r;
/******/ 						resolveQueue(queue);
/******/ 					}, (e) => {
/******/ 						obj[webpackError] = e;
/******/ 						resolveQueue(queue);
/******/ 					});
/******/ 					const obj = {};
/******/
/******/ 					obj[webpackQueues] = (fn) => (fn(queue));
/******/ 					return obj;
/******/ 				}
/******/ 			}
/******/ 			const ret = {};
/******/ 			ret[webpackQueues] = x => {};
/******/ 			ret[webpackExports] = dep;
/******/ 			return ret;
/******/ 		}));
/******/ 		__webpack_require__.a = (module, body, hasAwait) => {
/******/ 			let queue;
/******/ 			hasAwait && ((queue = []).d = -1);
/******/ 			const depQueues = new Set();
/******/ 			const exports = module.exports;
/******/ 			let currentDeps;
/******/ 			let outerResolve;
/******/ 			let reject;
/******/ 			const promise = new Promise((resolve, rej) => {
/******/ 				reject = rej;
/******/ 				outerResolve = resolve;
/******/ 			});
/******/ 			promise[webpackExports] = exports;
/******/ 			promise[webpackQueues] = (fn) => (queue && fn(queue), depQueues.forEach(fn), promise["catch"](x => {}));
/******/ 			module.exports = promise;
/******/ 			const handle = (deps) => {
/******/ 				currentDeps = wrapDeps(deps);
/******/ 				let fn;
/******/ 				const getResult = () => (currentDeps.map((d) => {
/******/
/******/ 					if(d[webpackError]) throw d[webpackError];
/******/ 					return d[webpackExports];
/******/ 				}))
/******/ 				const promise = new Promise((resolve) => {
/******/ 					fn = () => (resolve(getResult));
/******/ 					fn.r = 0;
/******/ 					const fnQueue = (q) => (q !== queue && !depQueues.has(q) && (depQueues.add(q), q && !q.d && (fn.r++, q.push(fn))));
/******/ 					currentDeps.map((dep) => (dep[webpackQueues](fnQueue)));
/******/ 				});
/******/ 				return fn.r ? promise : getResult();
/******/ 			}
/******/ 			const done = (err) => ((err ? reject(promise[webpackError] = err) : outerResolve(exports)), resolveQueue(queue))
/******/ 			body(handle, done);
/******/ 			queue?.d < 0 && (queue.d = 0);
/******/ 		};
/******/ 	})();
/******/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			const getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter/value functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			if(Array.isArray(definition)) {
/******/ 				var i = 0;
/******/ 				while(i < definition.length) {
/******/ 					var key = definition[i++];
/******/ 					var binding = definition[i++];
/******/ 					if(!__webpack_require__.o(exports, key)) {
/******/ 						if(binding === 0) {
/******/ 							Object.defineProperty(exports, key, { enumerable: true, value: definition[i++] });
/******/ 						} else {
/******/ 							Object.defineProperty(exports, key, { enumerable: true, get: binding });
/******/ 						}
/******/ 					} else if(binding === 0) { i++; }
/******/ 				}
/******/ 			} else {
/******/ 				for(var key in definition) {
/******/ 					if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 						Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 					}
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/
/************************************************************************/
/******/
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module used 'module' so it can't be inlined
/******/ 	let __webpack_exports__ = __webpack_require__("4ddf32352097");
/******/
/******/ })()
;