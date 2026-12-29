#!/usr/bin/env node
// Usage: node this-file /absolute/path/to/output
// EDITOR_PROBE_ENGINES=chromium,firefox,webkit chooses the browsers (all three by default).
//
// The way out of a field to «Publish» (Larena on 1.17.1). The page panel with
// its button is drawn only while no block is chosen, so Escape goes there level
// by level: out of the field to its block, then to each parent, then the page.
// A letter, then Escape after 0 to 1000 ms: the first one leaves the field and
// is not undone later, and exactly as many as the block is deep reach the
// button, which can be pressed. The focus stays inside the editor after each:
// on the page's body no key reaches it (Backend and Larena on 1.17.1, a code
// block left 4.5 s after the letter, eight Escapes lost).
//
// On a phone (390) the way to the button is reported, not checked: its place is
// the owner's decision (docs/studies/publish-place).
//
// And a press on a bold word starts the typing as one on plain words does
// (Larena, WebKit): the start draws the text again, the pressed word with it.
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
const modules = [
  'core/core/js/core.js', 'core/core/js/smart-base.js',
  ...parts.map((name) => `smart/smart/${name}/js/${name}.js`),
  'smart/smart/editor/js/editor.js',
  // It draws a code block's text.
  'component/component/highlight/js/highlight.js',
].map((path) => join(out, path));
const absent = [...styles, ...modules].filter((path) => !existsSync(path));
if (absent.length) throw new Error(`${absent.length} build asset(s) not found under ${out}: ${absent.join(', ')}`);

const t = (value) => [{type: 'text', value}];
const bold = [{type: 'text', value: 'Plain words and '}, {type: 'text', value: 'boldword', marks: ['strong']}, {type: 'text', value: ' at last'}];
const DOCUMENT = {
  schema: 'simai.composition.document', schema_version: 1, id: 'escape', profile: 'ui-layout', locale: 'en',
  root: {id: 'root', type: 'layout.page', slots: {default: [
    {id: 's1', type: 'layout.section', props: {width: 'normal'}, slots: {default: [
      {id: 'a1', type: 'layout.area', slots: {default: [
        {id: 'p1', type: 'content.paragraph', data: {content: bold}},
        {id: 'q1', type: 'content.quote', slots: {default: [{id: 'qp1', type: 'content.paragraph', data: {content: bold}}]}},
        {id: 'l1', type: 'content.list', slots: {items: [{id: 'i1', type: 'content.list-item', data: {content: bold}}]}},
        {id: 't1', type: 'content.table', data: {caption: t('Prices'), rows: [[t('Plan'), t('Price')], [t('One'), t('Basic')]]}},
        {id: 'c1', type: 'content.code', props: {lang: 'js'}, data: {code: 'let a = 1'}},
        {id: 'tabs', type: 'content.tabs', slots: {tabs: [
          {id: 'tab1', type: 'content.tab', data: {label: 'First'}, slots: {default: [{id: 'tp1', type: 'content.paragraph', data: {content: t('In the first tab')}}]}},
          {id: 'tab2', type: 'content.tab', data: {label: 'Second'}, slots: {default: [{id: 'tp2', type: 'content.paragraph', data: {content: t('In the second tab')}}]}},
        ]}},
      ]}},
    ]}},
  ]}},
};
const field = (owner, path) => `#editor [data-sf-editor-owner="${owner}"][data-sf-editor-field="${path}"]`;
// Where each Escape leads, the first one out of the field.
const FIELDS = [
  {name: 'code', selector: field('c1', 'code'), way: ['c1', 'a1', 's1', null]},
  {name: 'cell', selector: field('t1', 'rows.1.1'), way: ['t1', 'a1', 's1', null]},
  {name: 'caption', selector: field('t1', 'caption'), way: ['t1', 'a1', 's1', null]},
  {name: 'tab name', selector: field('tab1', 'label'), way: ['tab1', 'tabs', 'a1', 's1', null]},
  {name: 'text in a tab', selector: '#editor [data-sf-composition-id="tp1"]', way: ['tp1', 'tab1', 'tabs', 'a1', 's1', null]},
];
const PAUSES = [0, 100, 300, 500, 1000];
// Longer than the draft's save and everything drawn after it.
const LONG_PAUSE = 4500;
const phone = {};
const PUBLISH = '#editor .sf-editor-page-field[data-key="publish"] sf-button';
const ENGINES = {chromium, firefox, webkit};
const chosen = (process.env.EDITOR_PROBE_ENGINES ?? 'chromium,firefox,webkit').split(',').map((name) => name.trim()).filter(Boolean);
for (const name of chosen) if (!ENGINES[name]) throw new Error(`Unknown browser: ${name}`);
const failures = [];
const counts = {};

for (const engine of chosen) {
  const browser = await ENGINES[engine].launch();
  counts[engine] = 0;
  const check = (label, condition, got) => { counts[engine] += 1; if (!condition) failures.push({engine, case: label, got}); };
  try {
    const open = async (heardFirst, viewport = {width: 1440, height: 1000}) => {
      const page = await browser.newPage({viewport});
      page.on('pageerror', (error) => { if (!/Automatic publicPath/u.test(error.message)) failures.push({engine, case: 'page error', got: error.message}); });
      const markup = '<!doctype html><html class="theme-light" lang="en"><head><meta charset="utf-8"></head><body style="margin:0;height:100vh"><div id="box" style="height:100vh"></div></body></html>';
      await page.route('https://editor.probe/**', (route) => route.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: markup}));
      await page.route('https://editor.probe/out/**', serveOut);
      await page.goto('https://editor.probe/');
      if (heardFirst) await page.evaluate(() => { for (const name of ['input', 'change']) document.addEventListener(name, () => {}, true); });
      for (const style of styles) await page.addStyleTag({path: style}).catch(() => {});
      for (const module of modules) await page.addScriptTag({url: outUrl(module), type: 'module'}).catch(() => {});
      await page.waitForFunction(() => Boolean(customElements.get('sf-editor')));
      await page.evaluate((stored) => {
        const copy = (value) => JSON.parse(JSON.stringify(value));
        const store = {revision: '1', values: {en: stored}};
        window.host = {
          id: 'simai.document-port', capabilities: ['publish'], sent: [],
          async send(intent, payload) {
            window.host.sent.push(intent);
            if (intent === 'document.load') return {answer: 'applied', data: {target: {level: 'page', ref: 'page:1'}, revision: store.revision, languages: ['en'], values: copy(store.values), rights: {save: true, publish: true}, limits: {max_nodes: 200, max_bytes: 262144}}};
            if (intent === 'document.save') {
              Object.assign(store.values, copy(payload.values));
              store.revision = String(Number(store.revision) + 1);
              return {answer: 'applied', data: {revision: store.revision}};
            }
            if (intent === 'document.publish') return {answer: 'applied', data: {publication: {id: 'pub-1', at: '2026-12-29T10:00:00Z', revision: store.revision}}};
            return {answer: 'refused', reason: 'unknown-intent'};
          },
        };
        const editor = document.createElement('sf-editor');
        editor.id = 'editor';
        document.getElementById('box').append(editor);
        editor.connectPort(window.host);
      }, DOCUMENT);
      await page.waitForSelector(field('t1', 'rows.1.1'), {timeout: 10000});
      await page.waitForTimeout(500);
      return page;
    };
    // Whether the caret is in the element (typed in), and what is chosen.
    const seen = (page, selector) => page.evaluate((selector) => {
      const element = document.querySelector(selector);
      const active = document.activeElement;
      return {
        typing: Boolean(element && active?.isContentEditable && (element.contains(active) || active.contains(element))),
        chosen: document.getElementById('editor').model.selected ?? null,
        text: element?.textContent ?? null,
        inside: document.getElementById('editor').contains(active),
        focus: active ? `${active.localName}${typeof active.className === 'string' && active.className ? `.${active.className.split(' ')[0]}` : ''}` : null,
        same: window.typedIn ? element === window.typedIn : null,
      };
    }, selector);
    const enter = async (page, selector) => {
      for (let i = 0; i < 6; i += 1) {
        await page.locator(selector).first().click();
        await page.waitForTimeout(150);
        if ((await seen(page, selector)).typing) return true;
      }
      return false;
    };

    for (const heardFirst of [true, false]) {
      for (const target of FIELDS) {
        for (const pause of [...PAUSES, LONG_PAUSE]) {
          const label = `${target.name}, Escape ${pause} ms after a letter${heardFirst ? ', a page listener first' : ''}`;
          const page = await open(heardFirst);
          if (!(await enter(page, target.selector))) {
            check(`${label}: the caret goes in by a press`, false, await seen(page, target.selector));
            await page.close();
            continue;
          }
          check(`${label}: no button while typing`, await page.locator(PUBLISH).count() === 0);
          const before = (await seen(page, target.selector)).text;
          await page.evaluate((selector) => { window.typedIn = document.querySelector(selector); }, target.selector);
          await page.keyboard.press('x');
          if (pause) await page.waitForTimeout(pause);
          const waited = await seen(page, target.selector);
          check(`${label}: the caret is still in the field before the first Escape`, waited.typing, waited);
          await page.keyboard.press('Escape');
          // Longer than a redraw is put right (js/caret.mjs), and than the draft's delay.
          await page.waitForTimeout(1600);
          const out = await seen(page, target.selector);
          check(`${label}: the first Escape leaves the field and stays out, its block chosen`, !out.typing && out.chosen === target.way[0], out);
          check(`${label}: the focus is in the editor after the first Escape`, out.inside, out);
          check(`${label}: the letter is kept`, out.text?.length === before.length + 1, {before, after: out.text});
          for (const [at, due] of target.way.slice(1).entries()) {
            await page.keyboard.press('Escape');
            await page.waitForTimeout(100);
            const now = await seen(page, target.selector);
            check(`${label}: Escape ${at + 2} goes to ${due ?? 'the page'}`, !now.typing && now.chosen === due, now);
            check(`${label}: the focus is in the editor after Escape ${at + 2}`, now.inside, now);
          }
          const button = page.locator(PUBLISH);
          const shown = await button.count() === 1 && await button.isVisible();
          check(`${label}: the button is there`, shown);
          if (shown) {
            await button.click({timeout: 3000}).catch(() => {});
            await page.waitForTimeout(300);
          }
          const sent = await page.evaluate(() => window.host.sent);
          check(`${label}: the button publishes the saved draft`, sent.includes('document.save') && sent.at(-1) === 'document.publish', sent);
          await page.close();
        }
      }
    }

    // A host that sets its renderers again after a save (Larena on 1.17.1): the page is drawn anew under the caret.
    for (const target of FIELDS.slice(0, 2)) {
      const label = `${target.name}, the host sets renderers while it is typed in`;
      const page = await open(false);
      const typing = await enter(page, target.selector);
      check(`${label}: the caret goes in by a press`, typing);
      if (typing) {
        await page.keyboard.press('x');
        await page.waitForTimeout(1500);
        const before = (await seen(page, target.selector)).text;
        await page.evaluate(() => { document.getElementById('editor').renderers = {}; });
        await page.waitForTimeout(1500);
        const drawn = await seen(page, target.selector);
        check(`${label}: the caret is in the new field`, drawn.typing, drawn);
        await page.keyboard.press('y');
        await page.waitForTimeout(100);
        const after = await seen(page, target.selector);
        check(`${label}: the next letter is typed`, after.text?.length === before.length + 1, {before, after: after.text});
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
        const out = await seen(page, target.selector);
        check(`${label}: Escape leaves the field, the focus in the editor`, !out.typing && out.inside && out.chosen === target.way[0], out);
      }
      await page.close();
    }

    // 390: whether the button can be seen with a block chosen, with none, and in the panel.
    {
      const page = await open(false, {width: 390, height: 844});
      const shown = async () => { const button = page.locator('.sf-editor-page-field[data-key="publish"] sf-button').first(); return await button.count() > 0 && await button.isVisible(); };
      const pressed = (selector) => page.locator(selector).first().click({timeout: 3000}).then(() => page.waitForTimeout(600)).then(() => true, () => false);
      phone[engine] = {opened: await shown()};
      await page.evaluate(() => { const editor = document.getElementById('editor'); editor.choose('p1'); });
      await page.waitForTimeout(300);
      phone[engine].chosen = await shown();
      phone[engine].panelOpens = await pressed('#editor .sf-editor-actions [data-act="params"]');
      phone[engine].chosenPanel = await shown();
      await page.evaluate(() => { const editor = document.getElementById('editor'); editor.closePanel(); editor.choose(null); });
      await page.waitForTimeout(600);
      phone[engine].none = await shown();
      phone[engine].wayToPanelWithNone = await page.locator('#editor .sf-editor-actions [data-act="params"]').count() > 0;
      await page.close();
    }

    // A press on a bold word and one on plain words open the text alike.
    for (const [id, name] of [['p1', 'paragraph'], ['qp1', 'quote'], ['i1', 'list item']]) {
      for (const word of ['boldword', 'Plain']) {
        const page = await open(false);
        const selector = `#editor [data-sf-composition-id="${id}"]`;
        const spot = () => page.evaluate(({selector, word}) => {
          const walker = document.createTreeWalker(document.querySelector(selector), NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            const from = walker.currentNode.textContent.indexOf(word);
            if (from < 0) continue;
            const range = document.createRange();
            range.setStart(walker.currentNode, from);
            range.setEnd(walker.currentNode, from + word.length);
            const rect = range.getBoundingClientRect();
            return {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2};
          }
          return null;
        }, {selector, word});
        // Single presses, apart: each goes one level deeper, the last one types.
        let typing = false;
        for (let i = 0; i < 5 && !typing; i += 1) {
          const at = await spot();
          await page.mouse.click(at.x, at.y);
          await page.waitForTimeout(700);
          typing = (await seen(page, selector)).typing;
        }
        check(`${name}: a press on ${word} opens the text and it stays open`, typing, await seen(page, selector));
        if (typing) {
          const before = (await seen(page, selector)).text;
          await page.keyboard.press('x');
          await page.waitForTimeout(100);
          const after = (await seen(page, selector)).text;
          const at = after.indexOf('x');
          const due = before.indexOf(word);
          check(`${name}: a letter typed after a press on ${word} lands in that word`, after.length === before.length + 1 && at > due && at < due + word.length, {before, after});
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
}

if (failures.length) {
  console.error(JSON.stringify(failures, null, 1));
  console.log(JSON.stringify({status: 'failed', failures: failures.length, checks: counts, phone}));
  process.exit(1);
}
console.log(JSON.stringify({status: 'ok', checks: counts, phone}));
