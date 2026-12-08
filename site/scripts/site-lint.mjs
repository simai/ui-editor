#!/usr/bin/env node
// Usage: node site/scripts/site-lint.mjs [--content-only]
//
// Checks the set site against the rules of the set standard (ui-control
// control/standards/component-set-1.1-draft.md, §11) a script can read:
//   11.1  the header sections are Руководство, Компоненты, Рецепты;
//   11.11 no version literal (a pair id, an npm version of the Framework)
//         in the content outside the release blocks build-pages.mjs writes
//         and the change history;
//   11.12 no promise words: the content states the current state only;
//   11.15 every built page declares its language;
//   11.17 Docara is pinned exactly;
//   every :::example names an example folder that exists, and every example
//   folder is used.
// The build's own pages are read from build_production; --content-only skips
// them (before a build).
import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const SITE = resolve(fileURLToPath(new URL('..', import.meta.url)));
const contentOnly = process.argv.includes('--content-only');
const problems = [];
const fail = (rule, text) => problems.push(`${rule}: ${text}`);
const walk = (folder, keep, found = []) => {
  for (const entry of readdirSync(folder)) {
    const path = join(folder, entry);
    if (statSync(path).isDirectory()) walk(path, keep, found);
    else if (keep(entry)) found.push(path);
  }
  return found;
};

// 11.1
const SECTIONS = ['Руководство', 'Компоненты', 'Рецепты'];
const header = JSON.parse(readFileSync(join(SITE, 'content/ru/section.json'), 'utf8')).header_navigation.items.map((item) => item.label);
if (header.join('|') !== SECTIONS.join('|')) fail('11.1', `header sections are ${header.join(', ')}; expected ${SECTIONS.join(', ')}`);

// 11.17
const docara = JSON.parse(readFileSync(join(SITE, 'composer.json'), 'utf8')).require['simai/docara'];
if (!/^\d+\.\d+\.\d+$/.test(docara)) fail('11.17', `Docara is pinned as ${docara}, not an exact version`);

// 11.11, 11.12 and the examples, over the content
const PROMISES = /появится|готовится|в следующей версии|скоро|до выпуска|в планах|планируется/i;
const LITERALS = /\bui-[0-9a-f]{12}\b|@simai-studio\/ui@\d/;
const HISTORY = /^content\/ru\/guide\/upgrading\.md$/;
const used = new Set();
for (const page of walk(join(SITE, 'content'), (name) => name.endsWith('.md'))) {
  const file = relative(SITE, page);
  let inside = false;
  readFileSync(page, 'utf8').split('\n').forEach((line, index) => {
    const where = `${file}:${index + 1}`;
    if (/<!-- release:[a-z-]+ -->/.test(line)) inside = true;
    else if (/<!-- \/release:[a-z-]+ -->/.test(line)) inside = false;
    else if (!inside && !HISTORY.test(file) && LITERALS.test(line)) fail('11.11', `${where}: a version literal outside a release block`);
    if (PROMISES.test(line)) fail('11.12', `${where}: a promise word (${line.match(PROMISES)[0]})`);
    const example = line.match(/^\s*:{3,}example \{id="([^"]+)"/);
    if (example) {
      used.add(example[1]);
      for (const part of ['index.html', 'index.js', 'index.css']) {
        if (!existsSync(join(SITE, 'examples', example[1], part))) fail('examples', `${where}: examples/${example[1]}/${part} is missing`);
      }
    }
  });
}
for (const html of walk(join(SITE, 'examples'), (name) => name === 'index.html')) {
  const id = relative(join(SITE, 'examples'), resolve(html, '..'));
  if (!used.has(id)) fail('examples', `examples/${id} is not shown on any page`);
}

// 11.15, over the built pages
let pages = 0;
if (!contentOnly) {
  const build = join(SITE, 'build_production');
  if (!existsSync(join(build, 'ru/index.html'))) fail('build', 'no build at build_production: run scripts/build.sh');
  else {
    for (const page of walk(join(build, 'ru'), (name) => name === 'index.html')) {
      pages += 1;
      if (!/<html[^>]*\blang="ru"/.test(readFileSync(page, 'utf8'))) fail('11.15', `${relative(build, page)}: the page does not declare lang="ru"`);
    }
  }
}

if (problems.length) {
  console.error(`site-lint: ${problems.length} problem(s)\n${problems.map((problem) => `  ${problem}`).join('\n')}`);
  process.exit(1);
}
console.log(`site-lint: pass (${used.size} example(s)${contentOnly ? '' : `, ${pages} built page(s)`})`);
