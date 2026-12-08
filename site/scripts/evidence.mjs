#!/usr/bin/env node
// Evidence of a site build, in headless Chrome.
//
// Usage: node site/scripts/evidence.mjs <site URL> <out directory> [--chrome PATH]
//
//   pages: every page of content/ru at 1440 and 390, light and dark, each in
//     a new browser context. Recorded: console errors and warnings, page
//     errors, failed requests, responses of 400 and above, sideways scroll
//     of the page, SIMAI Framework elements left undefined in the page and
//     in its example frames, and for every sf-editor of an example whether
//     it has drawn (a height and its bar);
//   three loads: the home page three times in a row at 1440, light, each
//     cold, with the same record;
//   a real press: on the quick start, a click on a paragraph of the page and
//     typed text; the application's line under the editor has to change
//     (the change event reached the page);
//   tabs: every tab of the home showcase is pressed and has to draw its
//     editor;
//   published: the home page names the set version of package/package.json
//     and the pair of simai-framework.lock.json;
//   screenshots: the home page and the pages with examples, at both widths
//     and schemes.
//
// The one console message allowed is Chromium's note on a frame with both
// allow-scripts and allow-same-origin: scripts/publish-local.sh opens the
// example frames that way for a local host only.
//
// Writes <out>/evidence.json and <out>/summary.json and exits 1 when a check
// fails. Needs playwright-core (PLAYWRIGHT_MODULE for its path) and Chrome
// (--chrome or CHROME_PATH).
import {mkdirSync, readFileSync, readdirSync, statSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PLAYWRIGHT_MODULE ?? 'playwright-core');
const argv = process.argv.slice(2);
const option = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
const [base, outArgument] = argv.filter((value, index) => !value.startsWith('--') && !argv[index - 1]?.startsWith('--'));
if (!base || !outArgument) throw new Error('usage: evidence.mjs <site URL> <out directory> [--chrome PATH]');
const out = resolve(outArgument);
mkdirSync(join(out, 'shots'), {recursive: true});
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const chrome = option('--chrome') ?? process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const WIDTHS = [[1440, 900], [390, 844]];
const SCHEMES = ['light', 'dark'];
const ALLOWED = /An iframe which has both allow-scripts and allow-same-origin/;
const TABS = ['Страница сайта', 'Автор текста', 'Только просмотр', 'Пустая страница'];

const pages = [];
const walk = (folder) => {
  for (const entry of readdirSync(folder)) {
    const path = join(folder, entry);
    if (statSync(path).isDirectory()) walk(path);
    else if (entry.endsWith('.md')) {
      const route = relative(join(site, 'content'), path).replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '/');
      pages.push({route, example: readFileSync(path, 'utf8').includes(':::example')});
    }
  }
};
walk(join(site, 'content/ru'));
pages.sort((a, b) => a.route.localeCompare(b.route));
// --only ru/guide/,ru/recipes/x/ checks the named pages again (the home page is «ru/»).
const only = option('--only')?.split(',');
if (only) pages.splice(0, pages.length, ...pages.filter(({route}) => only.includes(route || 'ru/')));

// A request to another host that the network dropped says nothing of the site:
// the load is taken once more and the retry is written to the report.
const notes = [];
const outsideDrop = (said) => said.failed.length > 0 && said.failed.every((line) => !line.startsWith(new URL(base).origin) && /net::ERR_(SOCKET|CONNECTION|NETWORK|TIMED_OUT|INTERNET|NAME_NOT_RESOLVED)/.test(line));
const visit = async (where, route, size, scheme, expectEditor) => {
  let opened = await open(route, size, scheme);
  let state = await settle(opened.page, expectEditor);
  if (outsideDrop(opened.said)) {
    notes.push(`${where}: taken again, the network dropped ${opened.said.failed.join('; ')}`);
    await opened.context.close();
    opened = await open(route, size, scheme);
    state = await settle(opened.page, expectEditor);
  }
  return {...opened, state};
};

const browser = await chromium.launch({executablePath: chrome, headless: true});
const records = [];
const failures = [];
const fail = (where, text) => failures.push(`${where}: ${text}`);

// Everything the page and its frames say while they load.
const open = async (route, [width, height], scheme) => {
  const context = await browser.newContext({viewport: {width, height}, colorScheme: scheme, ignoreHTTPSErrors: true, locale: 'ru-RU'});
  const page = await context.newPage();
  const said = {console: [], errors: [], failed: [], bad: []};
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type()) && !ALLOWED.test(message.text())) said.console.push(`${message.type()}: ${message.text()}`);
  });
  page.on('pageerror', (error) => said.errors.push(String(error)));
  page.on('requestfailed', (request) => said.failed.push(`${request.url()} ${request.failure()?.errorText ?? ''}`));
  page.on('response', (response) => { if (response.status() >= 400) said.bad.push(`${response.status()} ${response.url()}`); });
  await page.goto(new URL(route, base).href, {waitUntil: 'load'});
  return {context, page, said};
};

// The editors of the page's example frames have drawn; nothing is left undefined.
const settle = async (page, expectEditor) => {
  // Example frames are lazy: one below the fold loads only when it is scrolled to.
  await page.evaluate(async () => {
    for (const frame of document.querySelectorAll('iframe')) {
      frame.scrollIntoView({block: 'center'});
      await new Promise((done) => setTimeout(done, 300));
    }
  });
  if (expectEditor) {
    await page.waitForFunction(() => [...document.querySelectorAll('iframe')].some((frame) => {
      const editor = frame.contentDocument?.querySelector('sf-editor .sf-editor');
      return editor && editor.getBoundingClientRect().height > 0 && editor.querySelector('.sf-editor-bar, .sf-editor-top');
    }), null, {timeout: 30000}).catch(() => {});
  }
  await page.waitForTimeout(1500);
  return page.evaluate(() => {
    const undefinedIn = (root, view) => [...new Set([...root.querySelectorAll('*')]
      .filter((element) => element.localName.startsWith('sf-') && !view.customElements.get(element.localName))
      .map((element) => element.localName))];
    const frames = [...document.querySelectorAll('iframe')].filter((frame) => frame.contentDocument?.body);
    return {
      sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      language: document.documentElement.lang,
      undefined: undefinedIn(document, window),
      frames: frames.map((frame) => ({
        undefined: undefinedIn(frame.contentDocument, frame.contentWindow),
        sideways: frame.contentDocument.documentElement.scrollWidth - frame.contentDocument.documentElement.clientWidth,
        editors: [...frame.contentDocument.querySelectorAll('sf-editor')].map((editor) => {
          const box = editor.querySelector('.sf-editor')?.getBoundingClientRect();
          return {height: Math.round(box?.height ?? 0), width: Math.round(box?.width ?? 0), bar: Boolean(editor.querySelector('.sf-editor-bar, .sf-editor-top'))};
        }),
      })),
    };
  });
};

const judge = (where, said, state, expectEditor) => {
  for (const kind of ['console', 'errors', 'failed', 'bad']) for (const line of said[kind]) fail(where, `${kind}: ${line}`);
  if (state.sideways > 0) fail(where, `the page scrolls sideways by ${state.sideways}`);
  if (state.language !== 'ru') fail(where, `lang is ${state.language}`);
  if (state.undefined.length) fail(where, `undefined in the page: ${state.undefined.join(', ')}`);
  const editors = state.frames.flatMap((frame) => frame.editors);
  for (const frame of state.frames) if (frame.undefined.length) fail(where, `undefined in an example: ${frame.undefined.join(', ')}`);
  if (expectEditor && !editors.length) fail(where, 'no sf-editor in the examples');
  for (const editor of editors) if (!editor.height || !editor.bar) fail(where, `an sf-editor has not drawn (${editor.height} high)`);
};

for (const {route, example} of pages) {
  for (const size of WIDTHS) {
    for (const scheme of SCHEMES) {
      const where = `${route || 'ru/'} ${size[0]} ${scheme}`;
      const {context, page, said, state} = await visit(where, route, size, scheme, example);
      judge(where, said, state, example);
      if (example || route === 'ru/') await page.screenshot({path: join(out, 'shots', `${(route || 'home').replaceAll('/', '_')}${size[0]}-${scheme}.png`)});
      records.push({where, said, state});
      await context.close();
    }
  }
  console.log(`evidence: ${route || 'ru/'} (${failures.length} failure(s) so far)`);
}

// Three cold loads of the home page.
for (let load = 1; load <= 3; load += 1) {
  const where = `ru/ load ${load}`;
  const {context, page, said, state} = await visit(where, 'ru/', WIDTHS[0], 'light', true);
  judge(where, said, state, true);
  records.push({where, said, state});
  await context.close();
}

// A real press and typed text reach the application.
{
  const where = 'ru/guide/quick-start/ press';
  const {context, page, said} = await open('ru/guide/quick-start/', WIDTHS[0], 'light');
  await settle(page, true);
  const frame = page.frames().find((one) => one !== page.mainFrame() && one.url().startsWith('about:srcdoc'));
  const paragraph = frame?.locator('sf-editor .sf-editor-canvas p').first();
  await paragraph?.scrollIntoViewIfNeeded();
  await paragraph?.click();
  await page.keyboard.type(' Проверка.');
  await page.waitForTimeout(800);
  const line = await frame?.locator('#quick-log').textContent();
  if (!/Изменено/.test(line ?? '')) fail(where, `the application's line did not change: «${line ?? ''}»`);
  judge(where, said, {sideways: 0, language: 'ru', undefined: [], frames: []}, false);
  records.push({where, line});
  await context.close();
}

// Every tab of the home showcase draws its editor.
{
  const where = 'ru/ tabs';
  const {context, page, said} = await open('ru/', WIDTHS[0], 'light');
  await settle(page, true);
  const frame = page.frames().find((one) => one !== page.mainFrame() && one.url().startsWith('about:srcdoc'));
  const drawn = [];
  for (const [index, tab] of TABS.entries()) {
    await frame.getByRole('tab', {name: tab}).click();
    await page.waitForTimeout(2500);
    const state = await frame.evaluate((demo) => {
      const panel = document.querySelectorAll('[data-demo]')[demo];
      const box = panel.querySelector('sf-editor .sf-editor')?.getBoundingClientRect();
      return {height: Math.round(box?.height ?? 0), readonly: panel.querySelector('sf-editor')?.hasAttribute('readonly') ?? false};
    }, index);
    drawn.push({tab, ...state});
    if (!state.height) fail(where, `the tab «${tab}» has no drawn editor`);
  }
  await page.screenshot({path: join(out, 'shots', 'home-last-tab-1440-light.png')});
  judge(where, said, {sideways: 0, language: 'ru', undefined: [], frames: []}, false);
  records.push({where, drawn});
  await context.close();
}

// The home page names the release it runs.
{
  const where = 'ru/ published';
  const version = JSON.parse(readFileSync(join(site, '../package/package.json'), 'utf8')).version;
  const pair = JSON.parse(readFileSync(join(site, 'simai-framework.lock.json'), 'utf8')).runtime.pair_id;
  const {context, page} = await open('ru/', WIDTHS[0], 'light');
  const text = await page.evaluate(() => document.body.innerText);
  if (!text.includes(`SIMAI Editor ${version}`)) fail(where, `the page does not name the set version ${version}`);
  if (!text.includes(pair)) fail(where, `the page does not name the pair ${pair}`);
  records.push({where, version, pair});
  await context.close();
}

await browser.close();
const summary = {site: base, pages: pages.length, loads: records.length, failures, notes};
writeFileSync(join(out, 'evidence.json'), `${JSON.stringify(records, null, 1)}\n`);
writeFileSync(join(out, 'summary.json'), `${JSON.stringify(summary, null, 1)}\n`);
console.log(`evidence: ${pages.length} page(s), ${records.length} load(s), ${failures.length} failure(s)`);
for (const note of notes) console.log(`  note: ${note}`);
if (failures.length) {
  console.error(failures.map((line) => `  ${line}`).join('\n'));
  process.exit(1);
}
