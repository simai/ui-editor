#!/bin/sh
# Usage: sh site/scripts/build.sh [--ui DIR]
#
# Builds the set site locally over the set's released build (package/dist,
# which the release route lays into this repository):
#   1. lays the SIMAI Framework release and the set into the installed Docara
#      copy (scripts/materialize-framework-runtime.php; vendor/ is ignored);
#   2. extracts the release's distr from ui's git objects into .framework/
#      (ignored) for Docara's page composition runtime (DOCARA_SIMAI_UI_ROOT),
#      which Docara 3.18.0 cannot project for this release itself;
#   3. checks that the release data in the content is current
#      (scripts/build-pages.mjs --check);
#   4. runs docara build production and verify-static (a link to /stand/, the
#      editor's full-screen stand laid beside the build, is allowed), then the site lint
#      (scripts/site-lint.mjs) over the content and the built pages.
# --ui names a checkout of simai/ui that holds the pinned release commits; by
# default it is the folder `ui` beside this repository. Serve the result with
# node scripts/serve.mjs.
set -eu
site=$(cd "$(dirname "$0")/.." && pwd)
repository=$(cd "$site/.." && pwd)
# In a linked worktree the neighbours stand beside the main checkout.
main=$(cd "$(git -C "$repository" rev-parse --path-format=absolute --git-common-dir)/.." && pwd)
ui="$main/../ui"
[ "${1:-}" = "--ui" ] && ui=$2
ui=$(cd "$ui" && pwd)
cd "$site"
[ -d vendor/simai/docara ] || composer install --no-interaction
php -d memory_limit=2G scripts/materialize-framework-runtime.php "$ui" \
  --receipt="$repository/package/dist/package-receipt.json" --from="$repository/package/dist" > "$site/.materialize.log" 2>&1 || {
  # PHP writes a fatal error to stdout: without this the build stopped in silence.
  cat "$site/.materialize.log" >&2
  echo "build: the Framework release and the set were not laid out; the site is not built" >&2
  exit 1
}
rm -f "$site/.materialize.log"
commit=$(php -r '$l=json_decode(file_get_contents("simai-framework.lock.json"),true); echo $l["runtime"]["ui"]["commit"];')
if [ "$(cat .framework/COMMIT 2>/dev/null || true)" != "$commit" ]; then
  rm -rf .framework && mkdir -p .framework
  git -C "$ui" archive --format=tar "$commit" distr | tar -x -C .framework
  echo "$commit" > .framework/COMMIT
fi
node scripts/build-pages.mjs --check
DOCARA_SIMAI_UI_ROOT="$site/.framework" php -d memory_limit=2G vendor/bin/docara build production
# verify-static checks the Docara build alone. The editor's full-screen stand
# at /stand/ is not a Docara page: publish-local.sh lays it beside the build,
# so a link to /stand/ is the one reference allowed to point outside it.
verified=$(mktemp)
php -d memory_limit=2G vendor/bin/docara verify-static build_production > "$verified" 2>&1 || true
VERIFIED="$verified" node -e '
const text = require("fs").readFileSync(process.env.VERIFIED, "utf8");
const report = JSON.parse(text.slice(text.indexOf("{")));
const broken = report.broken.filter((one) => one.reference !== "/stand/");
console.log(JSON.stringify({html_pages: report.html_pages, references: report.local_references_checked, to_stand: report.broken.length - broken.length, broken: broken.length}));
if (broken.length) { console.error(JSON.stringify(broken, null, 1)); process.exit(1); }'
rm -f "$verified"
node scripts/site-lint.mjs
