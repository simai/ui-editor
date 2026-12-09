#!/bin/sh
# Usage: site/scripts/scenarios.sh <ui checkout> <output folder>
#
# Lays the scenario stand (site/scenarios) into the output folder as a static
# site: fw/ is the distr of the SIMAI Framework pair the root framework.lock.json
# pins, taken from the ui checkout's git objects (never its working tree);
# pkg/editor/smart is the committed build of the set (package/dist/smart);
# documents.js is made from Markdown by that pair's own fromMarkdown.
# Local only: the folder is opened under the locally published set site.
set -eu
here=$(cd "$(dirname "$0")/.." && pwd)
repo=$(git -C "$here" rev-parse --show-toplevel)
ui=${1:?usage: scenarios.sh <ui checkout> <output folder>}
out=${2:?usage: scenarios.sh <ui checkout> <output folder>}
commit=$(node -e "console.log(require('$repo/framework.lock.json').ui.commit)")
git -C "$ui" cat-file -e "$commit^{commit}" || { echo "the ui checkout has no commit $commit" >&2; exit 2; }
rm -rf "$out"
mkdir -p "$out/fw" "$out/pkg/editor"
git -C "$ui" archive --format=tar "$commit" distr | tar -x -C "$out/fw" --strip-components=1
cp -R "$repo/package/dist/smart" "$out/pkg/editor/smart"
node "$here/scenarios/build.mjs" "$out/fw/core/js/composition"
for name in index.html index.js play.html play.js frame.html frame.js list.js documents.js; do cp "$here/scenarios/$name" "$out/$name"; done
echo "scenario stand: $out (pair $commit)"
