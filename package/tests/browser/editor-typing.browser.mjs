#!/usr/bin/env node
// Usage: node this-file /absolute/path/to/output
// EDITOR_PROBE_ENGINES=chromium,firefox,webkit chooses the browsers (all three by default).
//
// sf-editor 1.17.1: what is typed in a field on the page (a table's cell, its
// caption, a tab's name, a code block; a list item, which has a typing session
// of its own) stands in the order it was typed. Real keys at 30, 100, 200 and
// 350 ms a letter; the text AND the caret are read after every key, and again
// before the next one, so a caret that jumps late is seen too. 1.17.0 took the
// next letter for a redraw when a page listened to input before the editor and
// put the caret back: "Шаг" became "Шга".
//
// Composition is driven in Chromium only, through its own protocol; a real
// input method, and composition in Firefox and WebKit, are not checked here.
import {relative as relativePath, sep as pathSep, join as joinOut} from 'node:path';
import {existsSync as existsOut, readFileSync as readOut, statSync as statOut} from 'node:fs';
import {resolve, join} from 'node:path';
import {existsSync} from 'node:fs';
import {chromium, firefox, webkit} from 'playwright';

if (!process.argv[2]) throw new Error('Build output root is required');
const out = resolve(process.argv[2]);

// The built files are served by URL, never inlined: a webpack bundle finds its
// own address (publicPath) from its script's src, which an inline script lacks;
// a Framework core whose entry runs after that lookup (SF.Composition) needs it.
const outUrl = (path) => `https://editor.probe/out/${relativePath(out, path).split(pathSep).join('/')}`;
const serveOut = (route) => {
  const file = joinOut(out, decodeURIComponent(new URL(route.request().url()).pathname.slice('/out/'.length)));
  if (!existsOut(file) || !statOut(file).isFile()) return route.fulfill({status: 404, body: ''});
  const type = /\.css$/u.test(file) ? 'text/css' : /\.json$/u.test(file) ? 'application/json' : /\.woff2$/u.test(file) ? 'font/woff2' : 'text/javascript';
  return route.fulfill({status: 200, contentType: type, body: readOut(file)});
};
const parts = ['icon', 'button', 'button-icon', 'segmented', 'tabs', 'input', 'dropdown', 'switch', 'skeleton', 'menu-context', 'modal', 'editor-inline', 'tree-item', 'tree'];
// The parts' own sheets, as the Loader would bring them on a real page.
const sheets = ['buttons', 'icon-buttons', 'button-group', 'inputs', 'dropdown', 'switch', 'skeleton', 'modal', 'menu', 'context-menu', 'tabs', 'tab', 'icons', 'tree', 'tree-item']
  .map((name) => `component/component/${name}/css/${name}.css`).filter((path) => existsSync(join(out, path)));
const styles = [
  'core/core/css/core.css', 'core/core/css/utility.full.css', ...sheets,
  ...parts.map((name) => `smart/smart/${name}/css/${name}.css`).filter((path) => existsSync(join(out, path))),
  'smart/smart/editor/css/editor.css',
].map((path) => join(out, path));
const russian = join(out, 'core/core/lang/ru.js');
const modules = [
  'core/core/js/core.js', 'core/core/js/smart-base.js',
  ...parts.map((name) => `smart/smart/${name}/js/${name}.js`),
  'smart/smart/editor/js/editor.js',
  // It rewrites a code block on every change of its text.
  'component/component/highlight/js/highlight.js',
].map((path) => join(out, path));
const absent = [...styles, ...modules].filter((path) => !existsSync(path));
if (absent.length) throw new Error(`${absent.length} build asset(s) not found under ${out}: ${absent.join(', ')}`);

const t = (value) => [{type: 'text', value}];
const DOCUMENT = {
  schema: 'simai.composition.document', schema_version: 1, id: 'typing', profile: 'ui-layout', locale: 'en',
  root: {id: 'regs', type: 'layout.regions', slots: {regions: [
    {id: 'mn', type: 'layout.region', props: {name: 'main', landmark: 'main'}, slots: {default: [
      {id: 's1', type: 'layout.section', props: {width: 'normal'}, slots: {default: [
        {id: 'a1', type: 'layout.area', slots: {default: [
          {id: 'p1', type: 'content.paragraph', data: {content: t('First paragraph')}},
          {id: 't1', type: 'content.table', data: {caption: t('Prices'), rows: [[t('Plan'), t('Price')], [t(''), t('Basic')]]}},
          {id: 'c1', type: 'content.code', props: {lang: 'js'}, data: {code: 'let a = 1'}},
          {id: 'c2', type: 'content.code', props: {lang: 'js'}, data: {code: ''}},
          {id: 'tabs', type: 'content.tabs', slots: {tabs: [
            {id: 'tab1', type: 'content.tab', data: {label: 'First'}, slots: {default: [{id: 'tp1', type: 'content.paragraph', data: {content: t('In the first tab')}}]}},
            {id: 'tab2', type: 'content.tab', data: {label: 'Second'}, slots: {default: [{id: 'tp2', type: 'content.paragraph', data: {content: t('In the second tab')}}]}},
          ]}},
          {id: 'l1', type: 'content.list', slots: {items: [{id: 'i1', type: 'content.list-item', data: {content: t('Milk')}}]}},
        ]}},
      ]}},
    ]}},
  ]}},
};
const field = (owner, path) => `#editor [data-sf-editor-owner="${owner}"][data-sf-editor-field="${path}"]`;
const FIELDS = [
  {name: 'empty cell', selector: field('t1', 'rows.1.0'), whole: true},
  {name: 'filled cell', selector: field('t1', 'rows.1.1'), whole: true},
  {name: 'code', selector: field('c1', 'code'), whole: true, code: true},
  // Its first highlight moves the block into a frame, and the focus was lost (desk return R3, 1.10.0).
  {name: 'empty code', selector: field('c2', 'code'), whole: true, code: true},
  {name: 'caption', selector: field('t1', 'caption')},
  {name: 'tab name', selector: field('tab1', 'label')},
  {name: 'list item', selector: '#editor [data-sf-composition-id="i1"]'},
];
const DELAYS = [30, 100, 200, 350];
const MOD = process.platform === 'darwin' ? 'Meta' : 'Control';
const HOME = MOD === 'Meta' ? 'Meta+ArrowLeft' : 'Home';
const END = MOD === 'Meta' ? 'Meta+ArrowRight' : 'End';
const ENGINES = {chromium, firefox, webkit};
const chosen = (process.env.EDITOR_PROBE_ENGINES ?? 'chromium,firefox,webkit').split(',').map((name) => name.trim()).filter(Boolean);
for (const name of chosen) if (!ENGINES[name]) throw new Error(`Unknown browser: ${name}`);

const failures = [];
const counts = {};
const serious = /Automatic publicPath/u;

for (const engine of chosen) {
  const browser = await ENGINES[engine].launch();
  counts[engine] = 0;
  try {
    const open = async (heardFirst) => {
      const page = await browser.newPage({viewport: {width: 1400, height: 1000}});
      page.on('pageerror', (error) => { if (!serious.test(error.message)) failures.push({engine, case: 'page error', got: error.message}); });
      const markup = '<!doctype html><html class="theme-light" lang="en"><head><meta charset="utf-8"></head><body style="margin:0;height:100vh"><div id="box" style="height:100vh"></div></body></html>';
      await page.route('https://editor.probe/**', (route) => route.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: markup}));
      await page.route('https://editor.probe/out/**', serveOut);
      await page.goto('https://editor.probe/');
      // A page that hears input before the editor (a product's own script):
      // the watchers run between its listener and the editor's.
      if (heardFirst) await page.evaluate(() => window.addEventListener('input', () => {}, true));
      for (const style of styles) await page.addStyleTag({path: style}).catch(() => {});
      for (const module of modules) await page.addScriptTag({url: outUrl(module), type: 'module'}).catch(() => {});
      await page.waitForFunction(() => Boolean(customElements.get('sf-editor')));
      await page.evaluate((doc) => {
        const editor = document.createElement('sf-editor');
        editor.id = 'editor';
        editor.document = doc;
        document.getElementById('box').append(editor);
      }, DOCUMENT);
      await page.waitForSelector(field('t1', 'rows.1.0'), {timeout: 10000});
      await page.waitForTimeout(500);
      return page;
    };
    // The field's text and the caret in it, counted in characters of its text.
    const read = (page, selector) => page.evaluate((selector) => {
      const element = document.querySelector(selector);
      const selection = getSelection();
      if (!element) return {text: null, from: null, to: null};
      const inside = selection.rangeCount && element.contains(selection.anchorNode) && (element.contains(document.activeElement) || document.activeElement?.contains(element));
      if (!inside) return {text: element.textContent, from: null, to: null};
      const range = selection.getRangeAt(0);
      const before = document.createRange();
      before.selectNodeContents(element);
      before.setEnd(range.startContainer, range.startOffset);
      const from = before.toString().length;
      return {text: element.textContent, from, to: from + range.toString().length};
    }, selector);
    const enter = async (page, target) => {
      for (let i = 0; i < 4; i += 1) {
        await page.locator(target.selector).first().click({force: true});
        await page.waitForTimeout(120);
        if ((await read(page, target.selector)).from !== null) return true;
      }
      return false;
    };
    // One key: what it must leave, from what stood before it; then the pause, and nothing moved.
    const press = async (page, target, label, delay, key) => {
      const was = await read(page, target.selector);
      let {text, from, to} = was;
      if (key === 'Backspace' && from === to) from = Math.max(0, from - 1);
      if (key === 'Delete' && from === to) to = Math.min(text.length, to + 1);
      const put = key === 'Backspace' || key === 'Delete' ? '' : key === 'Enter' ? '\n' : key;
      const due = {text: text.slice(0, from) + put + text.slice(to), at: from + put.length};
      if (/^[ -~]$/u.test(key) || key.length > 1) await page.keyboard.press(key === ' ' ? 'Space' : key);
      else await page.keyboard.type(key);
      const now = await read(page, target.selector);
      await page.waitForTimeout(delay);
      const later = await read(page, target.selector);
      counts[engine] += 1;
      const right = (seen) => seen.text === due.text && seen.from === due.at && seen.to === due.at;
      if (was.from === null || !right(now) || !right(later)) failures.push({engine, case: `${target.name}, ${delay} ms: ${label}, key ${JSON.stringify(key)}`, got: {was, due, now, later}});
      return right(now) && right(later);
    };
    // A run stops at its first wrong key: what follows it says nothing new.
    const type = async (page, target, label, delay, keys) => {
      for (const key of keys) if (!(await press(page, target, label, delay, key))) return false;
      return true;
    };
    const agrees = async (page, target, label) => {
      const seen = await page.evaluate((selector) => {
        const element = document.querySelector(selector);
        const editor = document.getElementById('editor');
        const plain = (value) => (Array.isArray(value) ? value.map((entry) => entry.value ?? '').join('') : String(value ?? ''));
        const own = element.dataset.sfEditorOwner;
        return {drawn: element.textContent, kept: own ? plain(editor.model.valueAt(own, element.dataset.sfEditorField)) : plain(editor.model.textOf(element.dataset.sfCompositionId, 'content'))};
      }, target.selector);
      if (seen.drawn.trim() !== seen.kept.trim()) failures.push({engine, case: `${target.name}: ${label}, the Document has what the page shows`, got: seen});
    };

    for (const heardFirst of [true, false]) {
      for (const target of FIELDS) {
        // Without a listener before the editor's the order is the browser's own: one pace is enough.
        for (const delay of heardFirst ? DELAYS : [100]) {
          const page = await open(heardFirst);
          if (!(await enter(page, target))) {
            failures.push({engine, case: `${target.name}: the caret goes in by a press`, got: await read(page, target.selector)});
            await page.close();
            continue;
          }
          await page.keyboard.press(END);
          await type(page, target, 'at the end', delay, [...'editor']);
          if (!target.code) await type(page, target, 'Russian', delay, [...'Шаг']);
          await page.keyboard.press(HOME);
          await page.keyboard.press('ArrowRight');
          await page.keyboard.press('ArrowRight');
          await type(page, target, 'in the middle of a word', delay, [...'xyz']);
          await type(page, target, 'Backspace and Delete', delay, ['Backspace', 'Backspace', 'Delete', 'q', 'Delete', 'w']);
          await page.keyboard.press('Shift+ArrowLeft');
          await page.keyboard.press('Shift+ArrowLeft');
          await type(page, target, 'a selection replaced', delay, [...'mn']);
          if (target.code) await type(page, target, 'a new line', delay, ['Enter', 'k', 'v']);
          if (target.whole) {
            // Paste: two letters copied from the field itself.
            await page.keyboard.press('Shift+ArrowLeft');
            await page.keyboard.press('Shift+ArrowLeft');
            const from = await read(page, target.selector);
            const copied = from.text?.slice(from.from, from.to) ?? '';
            await page.keyboard.press(`${MOD}+c`);
            await page.keyboard.press('ArrowRight');
            await page.keyboard.press(`${MOD}+v`);
            await page.waitForTimeout(delay);
            const pasted = await read(page, target.selector);
            const due = from.text === null ? null : from.text.slice(0, from.to) + copied + from.text.slice(from.to);
            if (copied.length !== 2 || pasted.text !== due || pasted.from !== from.to + 2) failures.push({engine, case: `${target.name}, ${delay} ms: paste`, got: {from, copied, pasted, due}});
            await type(page, target, 'after a paste', delay, [...'rs']);
          }
          await agrees(page, target, `${delay} ms, after the typing`);
          // Undo takes typing back; the letters after it stand where the caret is.
          const full = await read(page, target.selector);
          await page.keyboard.press(`${MOD}+z`);
          await page.waitForTimeout(300);
          const undone = await read(page, target.selector);
          if (undone.text === full.text || undone.from === null) failures.push({engine, case: `${target.name}, ${delay} ms: undo takes typing back and keeps the caret in the field`, got: {full, undone}});
          else await type(page, target, 'after an undo', delay, [...'uvw']);
          await agrees(page, target, `${delay} ms, after an undo`);
          await page.close();
        }
      }
    }

    // Composition: Chromium's protocol composes as an input method does.
    if (engine === 'chromium') {
      for (const target of FIELDS.filter((entry) => entry.whole)) {
        const page = await open(true);
        if (!(await enter(page, target))) { failures.push({engine, case: `${target.name}: composition, the caret goes in`}); await page.close(); continue; }
        await page.keyboard.press(END);
        const session = await page.context().newCDPSession(page);
        const was = await read(page, target.selector);
        for (const text of ['n', 'ni', 'nih']) {
          await session.send('Input.imeSetComposition', {text, selectionStart: text.length, selectionEnd: text.length});
          await page.waitForTimeout(100);
          const now = await read(page, target.selector);
          counts[engine] += 1;
          if (now.text !== was.text + text || now.from !== was.text.length + text.length) failures.push({engine, case: `${target.name}: composing ${text}`, got: {was, now}});
        }
        await session.send('Input.insertText', {text: 'に'});
        await page.waitForTimeout(100);
        const now = await read(page, target.selector);
        if (now.text !== `${was.text}に` || now.from !== was.text.length + 1) failures.push({engine, case: `${target.name}: a composition committed`, got: {was, now}});
        await type(page, target, 'after a composition', 100, [...'ab']);
        await agrees(page, target, 'after a composition');
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
}

if (failures.length) {
  console.error(JSON.stringify(failures, null, 1));
  process.exit(1);
}
console.log(JSON.stringify({status: 'ok', keys: counts, composition: 'Chromium only, through its protocol'}));
