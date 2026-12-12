#!/bin/sh
# Usage: site/scripts/scenarios.sh <ui checkout> <output folder> [<built smart folder> <label>]
#
# Lays the scenario stand (site/scenarios) into the output folder as a static
# site: fw/ is the distr of the SIMAI Framework pair the root framework.lock.json
# pins, taken from the ui checkout's git objects (never its working tree);
# pkg/editor/smart is the committed build of the set (package/dist/smart),
# or a build not yet released (its smart folder and a label, the next stand);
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
# FW_DISTR: a built Framework candidate not released yet (a distr folder with
# core/, component/, smart/, utility/), for a stand of a set built against it.
if [ -n "${FW_DISTR:-}" ]; then
  # The builder's output keeps each wave in its own folder (core/core, core/rule,
  # smart/smart...); a released distr has them side by side.
  for wave in core component smart utility; do
    if [ -d "$FW_DISTR/$wave/$wave" ]; then cp -R "$FW_DISTR/$wave"/* "$out/fw/"; else cp -R "$FW_DISTR/$wave" "$out/fw/"; fi
  done
  commit="candidate $(basename "$FW_DISTR")"
else
  git -C "$ui" archive --format=tar "$commit" distr | tar -x -C "$out/fw" --strip-components=1
fi
smart=${3:-$repo/package/dist/smart}
cp -R "$smart" "$out/pkg/editor/smart"
node "$here/scenarios/build.mjs" "$out/fw/core/js/composition"
for name in index.html index.js play.html play.js frame.html frame.js list.js documents.js hand.js stand.js; do cp "$here/scenarios/$name" "$out/$name"; done
if [ -n "${4:-}" ]; then
  printf "export const stand = {next: true, label: '%s'};\n" "$4" > "$out/stand.js"
  sed -i '' "s/version: '1.7.1'/version: 'next-$(echo "$4" | tr -c 'a-zA-Z0-9.\n' '-')'/" "$out/frame.html"
fi
echo "scenario stand: $out (pair $commit)"
