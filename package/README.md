# The component set `editor`

This folder is the source of the component set `editor` (standard
`simai.component-set` 1.0.0 of SIMAI Framework), product «SIMAI Editor», Pro
licence: its passport `set.json`, the page editor under `src/smart/`, its
tests and the scripts that test, probe and stage it. The rest of this
repository is the reference editor screen, an assembly that uses the set.

| Folder | Element | What it is |
|:---|:---|:---|
| `src/smart/editor` | `sf-editor` | the one block editor: layout and text in one Composition Document edited by depth, with its library, catalogue, parameters, data bindings, block builder and page panel |

`sf-editor-inline` and `sf-editor-overlay` stay in the family `editor` but
belong to the Framework, not to this set. `sf-editor-content` is retired on
the Framework side as a dated alias of `sf-editor`.

The component came byte for byte from `simai/ui-pro`
`components/src/smart/editor` at `4032e9f6f316` (`sf-editor` 1.2.0, the
release `pro-4032e9f6f316`), with its unit test (`tests/editor-model.test.mjs`)
and its browser probes (`tests/browser/editor-*.browser.mjs`). Its history
before the move is there. The `pro` bundle keeps shipping it until it is
rebuilt from the sets; from this move on it is written here only.

**Version 1.0.0, released 2026-11-06** ([CHANGELOG.md](CHANGELOG.md)) through
the dispatcher's release route as `view`'s releases were: the build committed
under `dist/` with its receipt, the release lock `contracts/releases/editor-<12>.lock.json`,
the tag `editor-<12>` with a GitHub release, and `npm publish` of
`@simai-studio/editor` from the staged folder (`node scripts/stage-npm.mjs`).
Paid sets publish on the public npm registry (owner, 2026-11-05); nothing here
is published by this repository's own hand. One line connects it:

```html
<script src="https://cdn.jsdelivr.net/npm/@simai-studio/ui@5.20261215.246/distr/core/js/core.min.js" data-sf-sets="editor@1.17.2"></script>
```

The page links the Core stylesheet itself, in its head; the Loader brings the
components' styles, but the theme variables and the system classes are in the
Core file, and without it the editor works unstyled:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@simai-studio/ui@5.20261215.246/distr/core/css/core.min.css">
```

## A Russian page needs the Russian language file

Since SIMAI Framework pair `ui-dc9fc39aeb26` (owner decision C282) the
Framework's bundles carry English only; Russian is the language file
`distr/core/lang/ru.js`. `sf-editor` reads the Framework's composition words
(block types, catalogue sections, parameter names) through it, so a host that
shows the editor in Russian includes it with one line before core:

```html
<script src="https://cdn.jsdelivr.net/npm/@simai-studio/ui@<version>/distr/core/lang/ru.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@simai-studio/ui@<version>/distr/core/js/core.min.js" data-sf-sets="editor@<version>"></script>
```

Without it core fetches the Russian parts the page shows; a host that serves
no `distr/core/lang/` shows those words in English. The editor's own words
(`src/smart/editor/lang/`) are in its bundle.


## Built against a pinned ui-source

The component imports the free SIMAI Framework by relative path
(`../../core/js/smart-base`). It is built and tested in an **overlay**:
ui-source at the revision `framework.lock.json` pins (from git, never a
working tree), with this folder's `src/` and `tests/` laid over it. A file
here may not replace a ui-source file.

The pin is `ed3ba142e332`, the source of the released pair
`ui-ed1ebcc48f9f` (group build 35: core.runtime 1.98.0, the parts' `slotItems` and `typeRun`), which carries 1.13.0, 1.15.0, 1.16.0, 1.16.2, 1.16.4, 1.16.5, 1.17.0, 1.17.1 and 1.17.2;
`ui-a3ed606b08dc` (group build 32, `cc540c0244aa`: core.runtime 1.86.0) carried 1.11.0 and 1.12.0; `ui-a5e1e66db743`
(group build 31, `a56fc2a18791`: core.runtime 1.85.0, the block standard F1-F5) carried 1.10.0; `ui-3d3993ba74b4`
(group build 29, `17d034ea843e`: core.runtime 1.79.1) carried 1.8.0-1.9.0; `ui-8c775096829b`
(group build 27, `ff9e7e1b5afc`: core.runtime 1.77.0) carried 1.7.1 and 1.7.2; `ui-1528362d8563`
(group build 26, `b11f57eed8f5`: composition contract 1.1, core.runtime
1.76.0) carried 1.7.0; `ui-4f5678e8c0ed` (group build 20, `1b1b9ea75610`) was the first whose Composition render takes
the host's `media(ref)` address for a `media:<id>` reference; `ui-73df5d1b4d4c` (group build 19) carried 1.5.2 and 1.6.0; `ui-9ceecc24c988` (group build 15) was the first whose sf-button-icon has the
toggle look (1.14.0, C393); `ui-dc9fc39aeb26` was the first that carries `simai.document-port` 1.0.0,
`sf-form` and the core roving helper; `ui-7fb26d395af2` was the first segmented track folds into its dropdown when its
labels do not fit (C47); `ui-b4a77681f0a7` was the first whose 1/3 control
is 28 on a desktop (C27), `ui-cb287da78ab1` was the first that carries the shadow
places (C20), `ui-d6f01121baca` was the first that names `sf-segmented`, the
ghost look and the C16 surface and state roles the editor reads; `ui-0c23f6a0af12` was the first whose Composition render takes
`options.embedded`, `ui-1e5ec795a1ce` the first whose name registry
names this set as the owner of `sf-editor`. The passport names the same
commit.

The editor screen beside this folder is pinned separately
(`framework.lock.json` at the repository root) to released pairs and to the
`pro` package until the set has a release of its own.

```bash
node scripts/test.mjs                                   # unit and contract suite in the overlay
node scripts/check-registry.mjs                         # passport against the name registry at ui-source main
node scripts/run-manifest-probes.mjs <free> <set build> # every probe.json, real Loader, set declared
node scripts/run-browser-probes.mjs <free> <set build>  # tests/browser/*.browser.mjs in a real browser
node scripts/run-first-paint.mjs check|gate <free> <set build>
```

`<free>` is the `distr` of the released pair, `<set build>` the build output
holding `smart/` (`wave-1/output/package/editor`).

A change to the set also runs the screen's end-to-end checks against the new
build, so a change of the set's interface cannot break the screen unseen (the
train stopped 1.15.0 on a driver that still pressed a removed button). Build
the screen (`node scripts/build-ui.mjs` at the root), put the set build's
`smart/` at `dist/pkg/editor/smart` and the pair's `distr` at `dist/fw`, then:

```bash
node scripts/e2e-shell.mjs [--engine chrome|firefox|webkit]
node scripts/e2e-one-editor.mjs [--engine chrome|firefox|webkit]
```

`--engine firefox` and `webkit` take Playwright's own builds
(`PLAYWRIGHT_BROWSERS_PATH`); the default is the installed Chrome. `scripts/gates.sh
<new workspace>` runs the whole chain over the commit at HEAD: two
byte-identical builds, the receipt, the suite, the registry, the manifest
and browser probes and the first paint. It reads the sibling checkouts
`../ui-source`, `../ui` and `../ui-builder` beside this repository, takes
Playwright from this repository's `node_modules` (`npm ci` at the root) and
fetches the browser that version names into `.playwright-browsers`
(ignored). CI runs the same chain (`.github/workflows/set-gates.yml`) when
`package/` changes.

The scripts and the passport and package-wide tests are copied from the
reference set `simai/ui-view` (`docs/SET-TEMPLATE.md` there says which parts
are generic); the set's literals are `editor`.
