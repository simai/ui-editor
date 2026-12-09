# The site of the set editor

Documentation and demonstrations of SIMAI Editor, built with Docara 3.18.0
(`composer.json` pins it). Its live examples run the set's released build
(`package/dist`) over the SIMAI Framework pair the set is built on. The
layout follows the set site rules of ui-control
(`control/decisions/2026-11-03-component-sets.md`, «The set site», and
`control/standards/component-set-1.1-draft.md` §11); the plan, what is
missing and where the standard and the two earlier set sites differ are in
[PLAN.md](PLAN.md) (Russian, for the owner).

```bash
sh site/scripts/build.sh                 # lay the Framework and the set, build, verify, lint
node site/scripts/build-pages.mjs        # rewrite the release data and the component tops
node site/scripts/serve.mjs              # http://127.0.0.1:8790/
site/scripts/publish-local.sh            # a new release folder and the local host's symlink
node site/scripts/evidence.mjs <site URL> <out directory>
```

- `content/ru/` — the pages; `examples/` — the live examples, each a real
  `sf-editor` given a page by a few lines of JavaScript.
- `config/components.json` — the Components section; `build-pages.mjs`
  writes each component page's top and every `<!-- release:… -->` block from
  the release data, and `--check` fails on drift.
- `simai-framework.lock.json` and `contracts/generated/` are written by
  `scripts/materialize-framework-runtime.php`; commit them after a rebuild.
- `vendor/`, `.framework/` and `build_production/` are local.
- `publish-local.sh` lays the editor's full-screen stand beside the site
  under `/stand/`; in the build a link to `/stand/` is the one reference
  allowed to point outside it.
- The site is Russian only and is not deployed anywhere.

## When `package/` is ahead of the release

The site shows the released set: `build.sh` refuses to build
(`FRAMEWORK_PACKAGE_STALE`) while `package/` at HEAD differs from the commit
the build in `package/dist` was made from. On a branch that also carries
repairs not released yet, build the site in a throwaway worktree whose
`package/` is the released one (`git checkout <release commit> -- package`,
committed there only), with `site/vendor` and `site/.framework` linked from
this checkout, and publish from it with `--release` named after this branch's
head. After the release the plain build works again.

## The scenario stand

`site/scenarios/` is a small static stand for trying the released editor by
hand: an index with one link per scenario (an empty page, a long page, save
and reload against a host kept in `localStorage`, a refused save with every
reason code of the port, rights, a Markdown article, a host block, inline
editing, the page panel), each with a phone-width and a dark-theme switch and
a log of what the host receives. It is not part of the Docara build and not
published anywhere: it is laid beside the locally published site.

```bash
sh site/scripts/scenarios.sh <ui checkout> <release folder>/scenarios
node site/scripts/scenarios-check.mjs <address of the stand>
```

The first lays the Framework pair of the root `framework.lock.json` (from the
ui checkout's git objects) and the committed set build, or, with a built
`smart` folder and a label as third and fourth arguments, a build not yet
released (laid beside as `scenarios-next/`); the second opens every
scenario three times at 1440 and 390 px and fails on a console error, a failed
request, an unloaded Framework tag or a horizontal overflow.
