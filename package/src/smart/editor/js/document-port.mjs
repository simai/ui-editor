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

export const DOCUMENT_PORT = "simai.document-port";

const ANSWERS = new Set(["applied", "conflict", "refused", "unavailable"]);
/** A link to a level's own editor that stays on the host (port 1.1.0 SAFE_HREF): a path not starting // or /\, or https. */
export const SAFE_HREF = /^(?:\/(?![\/\\])|https:\/\/)[^\s\\]*$/u;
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
export function findArea(document, name) {
    return (shellOf(document)?.slots?.regions ?? []).find((region) => region?.props?.name === name) ?? null;
}

/** A region without the port's area mark (the mark is the host's, never stored). */
export function unmarkedArea(region) {
    const copy = structuredClone(region);
    if (copy?.extensions && typeof copy.extensions === "object") {
        delete copy.extensions[MARK];
        if (!Object.keys(copy.extensions).length) delete copy.extensions;
    }
    return copy;
}

/** A copy of a level's value with its area named as region's name put in its place (unmarked); null when it lacks that area. */
export function putArea(document, region) {
    const copy = structuredClone(document);
    const regions = shellOf(copy)?.slots?.regions;
    const index = Array.isArray(regions) ? regions.findIndex((one) => one?.props?.name === region?.props?.name) : -1;
    if (index < 0) return null;
    regions[index] = unmarkedArea(region);
    return copy;
}

/** The port's id, read the way the Framework's connect-port reads it (id, else port). */
export function portId(port) {
    if (!port || typeof port !== "object") return "";
    if (typeof port.id === "string" && port.id) return port.id;
    if (typeof port.port === "string" && port.port) return port.port;
    return "";
}

/** A document port: named simai.document-port and able to send. */
export function isDocumentPort(port) {
    return portId(port) === DOCUMENT_PORT && typeof port.send === "function";
}

/** The capabilities a port announces, as a set of names (a list or an object of names). */
export function capabilitiesOf(port) {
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
export class DocumentSession {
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
