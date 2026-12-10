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

export default runtime;

/** Whether the runtime speaks the block standard (core.runtime 1.81.0): marks and fields edited in place. */
export const BLOCK_STANDARD = typeof runtime.inPlaceKind === "function";

export const COMPOSED_EXTENSION = "simai.composition:composed";
export const DATA_EXTENSION = "simai.composition:data";
export const MODIFIERS_EXTENSION = "simai.composition:modifiers";

export const {
    BUILTIN_EDITOR_MANIFESTS,
    BUILTIN_TYPE_MANIFESTS,
    CATALOGUE_GROUPS,
    CATALOGUE_GROUP_TABLE,
    EDITOR_FIELD_WORDS,
    EDITOR_WORDS_OWNER,
    UTILITY_BREAKPOINTS,
} = runtime;

// Functions are called through the runtime, so a newer core loaded later is the one that answers.
export const catalogueEntry = (...args) => runtime.catalogueEntry(...args);
export const inlineLength = (...args) => runtime.inlineLength(...args);
export const isBreakpointValue = (...args) => runtime.isBreakpointValue(...args);
export const isComposed = (...args) => runtime.isComposed(...args);
export const isResponsive = (...args) => runtime.isResponsive(...args);
export const normalizeInline = (...args) => runtime.normalizeInline(...args);
export const readInlineDom = (...args) => runtime.readInlineDom(...args);
export const renderInlineDom = (...args) => runtime.renderInlineDom(...args);
export const sliceInline = (...args) => runtime.sliceInline(...args);
export const startInlineEdit = (...args) => runtime.startInlineEdit(...args);
export const textFields = (...args) => runtime.textFields(...args);
export const textOffset = (...args) => runtime.textOffset(...args);
export const valuesByBreakpoint = (...args) => runtime.valuesByBreakpoint(...args);
