#!/usr/bin/env bash
# Usage: site/scripts/publish-local.sh [--stand DIR] [--release DIR] [--link PATH]
#
# Publishes the built site (build_production) to the local review host: a new
# release folder under ~/Sites/.ui-editor-releases/ and the symlink
# ~/Sites/ui-editor.test, served as https://ui-editor.test by ServBay. An
# earlier release folder is never changed, so going back is one symlink.
#
#   --stand DIR    the editor's full-screen stand (the released shell with one
#                  sample page; ui-control prototypes/editor-stand), a folder
#                  with index.html and editor/. It goes beside the site under
#                  /stand/, and its sample pictures also under /media/, where
#                  its sample page names them. By default the stand of the
#                  release the symlink points at now: its /stand/, or the
#                  folder itself when it is the stand alone.
#   --release DIR  the folder to write (default: <date>-editor-site-<commit>).
#   --link PATH    the symlink to switch (default: ~/Sites/ui-editor.test).
#
# Two changes are made in the copy only, never in the verified build:
#
# The live examples run in sandboxed srcdoc frames (sandbox="allow-scripts"),
# whose origin is opaque. Chromium's Local Network Access blocks every request
# from an opaque-origin frame to a loopback or private address, so on a local
# host the frame never loads SIMAI Framework or the set and only its static
# markup shows. A public host is not affected. For the local copy the frames
# also get allow-same-origin. The examples are this repository's own code.
#
# The home page's live example loses its code tabs, and the hero's effect gets
# a mask under its text (scripts/landing-transform.mjs).
set -euo pipefail

SITE="$(cd "$(dirname "$0")/.." && pwd)"
SOURCE="$SITE/build_production"
LINK="$HOME/Sites/ui-editor.test"
RELEASE="$HOME/Sites/.ui-editor-releases/$(date +%Y%m%d)-editor-site-$(git -C "$SITE" rev-parse --short HEAD)"
STAND=""
while [ $# -gt 0 ]; do
  case "$1" in
    --stand) STAND="$2"; shift 2 ;;
    --release) RELEASE="$2"; shift 2 ;;
    --link) LINK="$2"; shift 2 ;;
    *) echo "unknown argument $1" >&2; exit 2 ;;
  esac
done

[ -f "$SOURCE/index.html" ] || { echo "no build at $SOURCE: run scripts/build.sh first" >&2; exit 1; }
[ ! -e "$RELEASE" ] || { echo "$RELEASE exists: a publish makes a new release folder" >&2; exit 1; }
[ ! -e "$LINK" ] || [ -L "$LINK" ] || { echo "$LINK is not a symlink" >&2; exit 1; }
if [ -z "$STAND" ] && [ -L "$LINK" ]; then
  current="$(cd "$LINK" && pwd -P)"
  if [ -f "$current/stand/index.html" ]; then STAND="$current/stand"; else STAND="$current"; fi
fi
[ -n "$STAND" ] && [ -f "$STAND/index.html" ] && [ -d "$STAND/editor" ] || { echo "--stand DIR: the editor stand with index.html and editor/" >&2; exit 1; }
STAND="$(cd "$STAND" && pwd -P)"

mkdir -p "$RELEASE"
rsync -a "$SOURCE/" "$RELEASE/"
for taken in stand media; do
  [ ! -e "$RELEASE/$taken" ] || { echo "the build already has /$taken" >&2; exit 1; }
done
rsync -a "$STAND/" "$RELEASE/stand/"
[ ! -d "$STAND/media" ] || rsync -a "$STAND/media/" "$RELEASE/media/"

expected=$(grep -rho 'sandbox="allow-scripts"' "$SOURCE" --include='*.html' | wc -l | tr -d ' ' || true)
{ grep -rl 'sandbox="allow-scripts"' "$RELEASE" --include='*.html' --exclude-dir=stand || true; } | while read -r page; do
  perl -pi -e 's/sandbox="allow-scripts"/sandbox="allow-scripts allow-same-origin"/g' "$page"
done
changed=$(grep -rho 'sandbox="allow-scripts allow-same-origin"' "$RELEASE" --include='*.html' --exclude-dir=stand | wc -l | tr -d ' ' || true)
left=$(grep -rho 'sandbox="allow-scripts"' "$RELEASE" --include='*.html' --exclude-dir=stand | wc -l | tr -d ' ' || true)
if [ "$changed" != "$expected" ] || [ "$left" != "0" ]; then
  echo "frame rewrite mismatch: expected $expected, changed $changed, left $left" >&2
  exit 1
fi
node "$SITE/scripts/landing-transform.mjs" "$RELEASE"

ln -sfn "$RELEASE" "$LINK"
echo "published $(find "$RELEASE" -type f | wc -l | tr -d ' ') files to $RELEASE ($changed example frames opened for the local host); $LINK -> $(readlink "$LINK"); the stand is at /stand/"
