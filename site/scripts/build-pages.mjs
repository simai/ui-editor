#!/usr/bin/env node
// Usage: node site/scripts/build-pages.mjs [--check]
//
// Writes the release data of the content from the release itself, never by
// hand (set standard draft 1.1, rule 11.11): the set version and its date,
// the release id, the SIMAI Framework pair, its npm version, core.runtime
// and the connection lines. Sources: package/package.json, package/set.json,
// framework.lock.json (the pair and the set release the shell is pinned to)
// and package/CHANGELOG.md (the date of the version).
//
// A block in a page is the text between `<!-- release:<name> -->` and
// `<!-- /release:<name> -->`; the script replaces what stands between them.
// It also writes the top of each component page between
// `<!-- component:top -->` and `<!-- /component:top -->` from
// config/components.json and the component's component.json (title in
// words, the badges tag and version; rule 11.8).
// --check changes nothing and fails when a page differs from what the
// script would write.
import {readdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const SITE = resolve(fileURLToPath(new URL('..', import.meta.url)));
const ROOT = resolve(SITE, '..');
const check = process.argv.includes('--check');
const json = (path) => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));

const pack = json('package/package.json');
const set = json('package/set.json');
const lock = json('framework.lock.json');
const components = json('site/config/components.json');
const changes = readFileSync(join(ROOT, 'package/CHANGELOG.md'), 'utf8');

const version = pack.version;
if (lock.package.version !== version) throw new Error(`build-pages: framework.lock.json names ${lock.package.version}, package.json ${version}`);
const dated = changes.match(new RegExp(`^## ${version.replaceAll('.', '\\.')} — (\\d{4})-(\\d{2})-(\\d{2})$`, 'm'));
if (!dated) throw new Error(`build-pages: package/CHANGELOG.md has no dated heading for ${version}`);
const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const date = `${Number(dated[3])} ${MONTHS[Number(dated[2]) - 1]} ${dated[1]} года`;
const name = set.id;
const pair = lock.pair;
const ui = `${lock.ui.npm.package}@${lock.ui.npm.version}`;
const core = set.framework.core_runtime.replace(/^>=/, '');
const cdn = `https://cdn.jsdelivr.net/npm/${ui}/distr/core/js/core.min.js`;
const code = (language, text) => `\`\`\`${language}\n${text}\n\`\`\``;

const blocks = {
  css: code('html', `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/${ui}/distr/core/css/core.min.css">`),
  cdn: code('html', `<script src="${cdn}" data-sf-sets="${name}"></script>`),
  'cdn-ru': code('html', `<script src="https://cdn.jsdelivr.net/npm/${ui}/distr/core/lang/ru.js"></script>\n<script src="${cdn}" data-sf-sets="${name}"></script>`),
  'cdn-pinned': code('html', `<script src="${cdn}" data-sf-sets="${name}@${version}"></script>`),
  boot: code('html', `<script>\n  window.SF_BOOT_CONFIG = {\n    packages: {\n      ${name}: {base: '/assets/ui-${name}/smart', version: '${version}'}\n    }\n  };\n</script>\n<script src="/assets/ui/distr/core/js/core.min.js"></script>`),
  npm: code('bash', `npm install ${pack.name}@${version} ${ui}`),
  compat: `Версия ${version} (выпуск \`${lock.package.release}\`) собрана над выпуском SIMAI Framework \`${pair}\` (npm \`${ui}\`) и работает с \`core.runtime\` ${core} или новее.`,
  version: `${set.title} ${version} от ${date}.`,
  footer: [
    '::::grid {columns=3 gap=4}',
    ':::card {variant=plain}',
    '### Версия',
    `${set.title} ${version} от ${date}. [Обновление версий](/ru/guide/upgrading/)`,
    ':::',
    ':::card {variant=plain}',
    '### Совместимость',
    `Собран и проверен над выпуском SIMAI Framework \`${pair}\`; работает с Core \`core.runtime\` ${core} или новее. [Подключение](/ru/guide/connection/)`,
    ':::',
    ':::card {variant=plain}',
    '### Лицензия',
    'Бесплатно для малого бизнеса и некоммерческого использования, остальным — коммерческая лицензия SIMAI. [Условия лицензии](/ru/guide/connection/#лицензия)',
    ':::',
    '::::',
    '',
    `[Руководство](/ru/guide/) · [Компоненты](/ru/components/) · [Рецепты](/ru/recipes/) · [Стенд редактора](/stand/) · [npm](https://www.npmjs.com/package/${pack.name}) · [SIMAI Framework](https://ui.simai.io/)`,
  ].join('\n'),
};

// The top of a component page: the title in words, the badges, the introduction.
const tops = new Map();
for (const group of components.groups) {
  for (const component of group.components) {
    const manifest = json(`package/src/smart/${component.folder}/component.json`);
    const tag = manifest.tag;
    const state = set.components.find((entry) => entry.element === tag)?.status;
    if (!state) throw new Error(`build-pages: package/set.json does not list ${tag}`);
    const preview = state === 'preview' ? ' :badge[Предварительная версия]{variant=tonal scheme=warning size=1}' : '';
    tops.set(`components/${component.folder}.md`, [
      `# ${component.title}`,
      '',
      `:badge[${tag}]{variant=main scheme=on-surface size=1} :badge[Версия ${manifest.version}]{variant=tonal scheme=neutral size=1}${preview}`,
      '',
      ...component.intro.flatMap((paragraph) => [paragraph, '']),
    ].join('\n').trimEnd());
  }
}

const pages = [];
const walk = (folder) => {
  for (const entry of readdirSync(folder)) {
    const path = join(folder, entry);
    if (statSync(path).isDirectory()) walk(path);
    else if (entry.endsWith('.md')) pages.push(path);
  }
};
walk(join(SITE, 'content'));

// A block keeps the indent of its opening mark, so it can stand in a list item.
const fill = (text, open, close, body, file) => {
  let at = text.indexOf(open);
  while (at >= 0) {
    const end = text.indexOf(close, at);
    if (end < 0) throw new Error(`build-pages: ${file}: ${open} is not closed`);
    const indent = text.slice(text.lastIndexOf('\n', at) + 1, at);
    if (indent.trim() !== '') throw new Error(`build-pages: ${file}: ${open} does not start its line`);
    const lines = body.split('\n').map((line) => (line === '' ? '' : indent + line)).join('\n');
    text = `${text.slice(0, at + open.length)}\n${lines}\n${indent}${text.slice(end)}`;
    at = text.indexOf(open, at + open.length + lines.length);
  }
  return text;
};

const stale = [];
let filled = 0;
for (const page of pages) {
  const file = relative(SITE, page);
  const before = readFileSync(page, 'utf8');
  let after = before;
  for (const [block, body] of Object.entries(blocks)) after = fill(after, `<!-- release:${block} -->`, `<!-- /release:${block} -->`, body, file);
  const unknown = after.match(/<!-- release:([a-z-]+) -->/g)?.map((mark) => mark.slice(13, -4)).filter((block) => !(block in blocks));
  if (unknown?.length) throw new Error(`build-pages: ${file}: unknown release block ${unknown.join(', ')}`);
  const top = [...tops].find(([path]) => file.endsWith(path));
  if (top) {
    if (!after.includes('<!-- component:top -->')) throw new Error(`build-pages: ${file}: no <!-- component:top --> block`);
    after = fill(after, '<!-- component:top -->', '<!-- /component:top -->', top[1], file);
  }
  if (after === before) continue;
  filled += 1;
  if (check) stale.push(file);
  else writeFileSync(page, after);
}
if (stale.length) {
  console.error(`build-pages: stale release data in ${stale.join(', ')}; run node site/scripts/build-pages.mjs`);
  process.exit(1);
}
console.log(`build-pages: ${check ? 'current' : `${filled} page(s) written`} (${name} ${version}, ${lock.package.release}, ${pair})`);
