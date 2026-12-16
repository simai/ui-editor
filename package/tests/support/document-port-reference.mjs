// The SIMAI Framework's reference host of simai.document-port 1.1.0 and its
// conformance kit (60 cases), read from a ui-source checkout at the revision
// the desk accepted (round 2, 2026-12-16). The port goes out with the next
// Framework pair; until then this revision is the candidate, read only
// (git archive), never copied into this repository. The reference host is
// the one ui-source's tests/document-port.contract.test.mjs passes the kit
// with; it is cut out of that file as it stands at this revision.
import {execFileSync} from "node:child_process";
import {mkdirSync, mkdtempSync, readFileSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join, resolve} from "node:path";
import {pathToFileURL} from "node:url";

/** ui-source feat/document-port-1.1.0, accepted by the desk in round 2 (B1 href fixed). */
export const PORT_CANDIDATE = "94ce2e7ada6667dc8538216dc794ced26bb35769";
const PORT_DIR = "src/core/contracts/ports/simai.document-port/1.1.0";
const PATHS = [PORT_DIR, "src/core/contracts/composition-document.v1.schema.json", "tests/document-port.contract.test.mjs"];

/** The ui-source checkout: $UI_SOURCE_ROOT, else ../ui-source beside this repository. */
export function sourceRoot() {
    return resolve(process.env.UI_SOURCE_ROOT ?? join(import.meta.dirname, "..", "..", "..", "ui-source"));
}

/** Whether the checkout holds the candidate revision (a test is skipped with the reason when it does not). */
export function candidateMissing(root = sourceRoot()) {
    try {
        execFileSync("git", ["-C", root, "cat-file", "-e", `${PORT_CANDIDATE}^{commit}`], {stdio: "ignore"});
        return false;
    } catch {
        return `ui-source ${PORT_CANDIDATE.slice(0, 9)} is not in ${root} (set UI_SOURCE_ROOT to a checkout that holds it)`;
    }
}

let loaded = null;

/** {memoryHost, runKit, loadCases, findRegion, SAFE_HREF, cases, port, compile, kit}: the reference host and its kit. */
export async function referencePort(root = sourceRoot()) {
    if (loaded) return loaded;
    const dir = mkdtempSync(join(tmpdir(), "sf-editor-document-port-"));
    const archive = execFileSync("git", ["-C", root, "archive", "--format=tar", PORT_CANDIDATE, ...PATHS], {maxBuffer: 64 * 1024 * 1024});
    execFileSync("tar", ["-x", "-C", dir], {input: archive});
    const source = readFileSync(join(dir, "tests/document-port.contract.test.mjs"), "utf8");
    // The header (imports, the strict validator, the port's files) ends at its first test;
    // the host runs from its helpers to the test that passes the kit with it.
    const head = source.slice(0, source.indexOf("\ntest("));
    const from = source.indexOf("\nconst bytes = ");
    const to = source.indexOf("\ntest('the kit passes");
    if (head.length < 100 || from < 0 || to < from) throw new Error(`the reference host is not where it was in ${PORT_CANDIDATE.slice(0, 9)}`);
    mkdirSync(join(dir, "tests"), {recursive: true});
    const module = join(dir, "tests/reference-host.mjs");
    writeFileSync(module, `${head}\n${source.slice(from, to)}\nexport {memoryHost, runKit, loadCases, findRegion, SAFE_HREF, cases, port, compile};\n`);
    const imported = await import(pathToFileURL(module).href);
    loaded = {...imported, kit: join(dir, PORT_DIR, "kit")};
    return loaded;
}
