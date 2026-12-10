#!/bin/sh
# Usage: sh package/scripts/gates.sh <new workspace> [--ui-source DIR] [--ui DIR] [--builder DIR]
#
# Every gate of the set (standard simai.component-set 1.0.0, same-gates-for-every-set),
# in order, over the committed set at HEAD, stopping at the first red one:
#
#   1. build   ui-builder verify-package-reproducibility.cjs: two builds, byte-identical
#   2. receipt ui-builder write-package-receipt.py, checked against the released pair
#              and the passport against the name registry at ui-source main
#   3. unit    scripts/test.mjs: the suite in the overlay of the pinned ui-source
#   4. registry scripts/check-registry.mjs: the passport against the registry at main
#   5. manifest scripts/run-manifest-probes.mjs: every probe.json, real Loader
#   6. browser scripts/run-browser-probes.mjs: tests/browser/*.browser.mjs
#   7. paint   scripts/run-first-paint.mjs check and gate (1280 and 390 px)
#
# The free side is the distr of the released pair whose source the lock pins,
# taken from the ui checkout's git objects (never its working tree). Sibling
# checkouts are the defaults: ../ui-source, ../ui, ../ui-builder beside this
# repository. The overlay is package/.overlay (ignored): the browser probes
# import Playwright, which Node resolves from the overlay's parent folders up
# to the repository's node_modules (playwright in devDependencies, npm ci). Each gate's output lands in <workspace>/logs/; the summary in
# <workspace>/gates.json. Long: start it with nohup and read the log.
#
# --free DIR: a candidate mode, for a set built against a Framework candidate
# not released yet (the lock pins its ui-source revision): the free side is
# that built candidate (the builder's output, each wave in its own folder),
# and the receipt, written only against a released pair, is skipped and said
# so in gates.json. Never for a release: a release takes the released pair.
set -eu
here=$(cd "$(dirname "$0")/.." && pwd)
repo=$(git -C "$here" rev-parse --show-toplevel)
workspace=${1:?usage: gates.sh <new workspace> [--ui-source DIR] [--ui DIR] [--builder DIR]}
shift
ui_source="$repo/../ui-source"; ui="$repo/../ui"; builder="$repo/../ui-builder"; candidate=""
while [ $# -gt 0 ]; do
  case "$1" in
    --ui-source) ui_source=$2; shift 2 ;;
    --ui) ui=$2; shift 2 ;;
    --builder) builder=$2; shift 2 ;;
    --free) candidate=$2; shift 2 ;;
    *) echo "unknown option $1" >&2; exit 2 ;;
  esac
done
[ ! -e "$workspace" ] || { echo "the workspace must not exist: $workspace" >&2; exit 2; }
mkdir -p "$workspace/logs"
workspace=$(cd "$workspace" && pwd)
logs="$workspace/logs"
revision=$(git -C "$repo" rev-parse HEAD)
[ -z "$(git -C "$repo" status --porcelain -- package)" ] || { echo "package/ has uncommitted changes: the gates read the commit" >&2; exit 2; }
source_revision=$(node -e "console.log(require('$here/framework.lock.json').source.revision)")

# The released pair built from the pinned source: the newest release lock whose
# build_inputs.source is that revision.
mkdir -p "$workspace/free"
if [ -n "$candidate" ]; then
  lock="candidate-$(basename "$candidate")"
  mkdir -p "$workspace/free/distr"
  for wave in core component smart utility; do
    if [ -d "$candidate/$wave/$wave" ]; then cp -R "$candidate/$wave"/* "$workspace/free/distr/"; else cp -R "$candidate/$wave" "$workspace/free/distr/"; fi
  done
else
  lock=$(cd "$ui" && grep -l "\"commit\": \"$source_revision\"" contracts/releases/ui-*.lock.json | grep -v smart | head -1)
  [ -n "$lock" ] || { echo "no release of $source_revision in $ui contracts/releases" >&2; exit 2; }
  pair_commit=$(node -e "console.log(require('$ui/$lock').runtime_sources.core.commit)")
  git -C "$ui" archive --format=tar "$pair_commit" distr | tar -x -C "$workspace/free"
fi
free="$workspace/free/distr"
build="$workspace/build"
output="$build/wave-1/output/package/editor"
# Playwright is the repository's own (devDependencies, npm ci at the root),
# never a node_modules in a folder above the checkout; its browser is the one
# that Playwright version names, fetched once into the checkout (ignored).
[ -f "$repo/node_modules/playwright/package.json" ] || { echo "playwright is not installed in $repo: run npm ci there" >&2; exit 2; }
export PLAYWRIGHT_BROWSERS_PATH=${PLAYWRIGHT_BROWSERS_PATH:-$repo/.playwright-browsers}
"$repo/node_modules/.bin/playwright" install chromium-headless-shell > "$logs/playwright-install.log" 2>&1 || { echo "playwright could not fetch its browser: $logs/playwright-install.log" >&2; exit 2; }

step() { echo "== $1"; }
step "build ($revision over ui-source $source_revision, pair $(basename "$lock" .lock.json))"
node "$builder/scripts/verify-package-reproducibility.cjs" "$ui_source" "$build" --package editor \
  --package-source "$repo" --package-path package --package-revision "$revision" > "$logs/build.json"
step receipt
curl -fsS https://raw.githubusercontent.com/simai/ui-source/main/contracts/registry/names.json -o "$workspace/names-main.json"
if [ -n "$candidate" ]; then
  echo '{"skipped": "candidate mode: a receipt is written only against a released pair"}' > "$logs/receipt.json"
else
  python3 "$builder/scripts/write-package-receipt.py" --report "$build/report.json" --ui "$ui" --registry "$workspace/names-main.json" > "$logs/receipt.json"
fi
step unit
(cd "$here" && node scripts/test.mjs --committed --ui-source "$ui_source") > "$logs/unit.log" 2>&1
step registry
node "$here/scripts/check-registry.mjs" --registry "$workspace/names-main.json" > "$logs/registry.json"
step manifest
node "$here/scripts/run-manifest-probes.mjs" "$free" "$output" > "$logs/manifest.log" 2>&1
step browser
node "$here/scripts/run-browser-probes.mjs" "$free" "$output" > "$logs/browser.json" 2> "$logs/browser.err"
step "first paint"
node "$here/scripts/run-first-paint.mjs" check "$free" "$output" > "$logs/first-paint-check.log" 2>&1
node "$here/scripts/run-first-paint.mjs" gate "$free" "$output" > "$logs/first-paint-gate.log" 2>&1

node - "$workspace" "$revision" "$lock" <<'NODE'
const [workspace, revision, lock] = process.argv.slice(2);
const {readFileSync, writeFileSync} = require('node:fs');
const read = (name) => readFileSync(`${workspace}/logs/${name}`, 'utf8');
const lastJson = (text) => JSON.parse(text.slice(text.lastIndexOf('\n{') + 1));
const unit = Object.fromEntries([...read('unit.log').matchAll(/^ℹ (tests|pass|fail|skipped) (\d+)/gmu)].map(([, key, value]) => [key, Number(value)]));
const build = JSON.parse(read('build.json'));
const browser = JSON.parse(read('browser.json'));
const manifest = lastJson(read('manifest.log'));
const paint = lastJson(read('first-paint-gate.log'));
const summary = {
  set: 'editor', revision, pair: lock.replace(/^.*\/|\.lock\.json$/gu, ''),
  build: {status: build.status, byte_identical: build.products.package.byte_identical, files: build.products.package.files_count},
  receipt: JSON.parse(read('receipt.json')),
  unit, registry: JSON.parse(read('registry.json')),
  manifest: {checks: manifest.checks, passed: manifest.passed, failed: manifest.failed},
  browser: {passed: browser.passed, failed: browser.failed.length, skipped: browser.skipped.names},
  first_paint: {measured: paint.measured, passed: paint.passed, cls: paint.cls, failed: paint.failed.length},
};
writeFileSync(`${workspace}/gates.json`, `${JSON.stringify(summary, null, 1)}\n`);
console.log(JSON.stringify(summary, null, 1));
NODE
