#!/usr/bin/env node
// sf-editor 1.6.0 over simai.document-port 1.0.2 in a browser: the port is handed by
// connect-port, the page loads from it, typing is saved as a draft against the
// revision, a conflict offers Keep mine / Take the saved version, and a reader
// without rights.save gets the page read only. The host is in memory.
// Usage: node this-file /absolute/path/to/output
// sf-editor 1.1.0 on the built bytes: the visual parity with the accepted
// prototype (ui-control prototypes/block-editor.html, brief
// control/ui-editor/visual-parity-2026-11-04), each item measured in a real
// browser at 1440 (light and dark) and 390:
// 1 density: the editor's own words are 14/20 or 12/16, never the page's 16;
// 2 the catalogue: Framework sections in the Framework's order, each with an
//   icon and a count, opened in place with «Back»; search names the section;
//   no name spills out of its row;
// 3 variant previews drawn from each variant's tree differ from each other;
// 4 the parameter panel: icon, name and section; Parameters / JSON / HTML;
//   fields under Content, Layout and More, each with its origin dot, reset
//   and Framework binding; the type's effective value; a short empty state;
// 5 the chosen block: a frame and a floating bar above it, at its end edge;
//   + and the grip in the gutter, a 1/3 control of the ladder (C27: 28 on a
//   desktop, the phone step on a phone), with a first-use hint until used;
// 6 the canvas: the sheet fills the canvas beside the gutter's room, which
//   follows the 1/3 control, with a shadow, on a quieter background; the
//   gutter stays inside the window at 1440 and 390; the template lock is a chip in the corner; the
//   status bar is 32 high at 12px;
// 7 the bar: one row, the screens in the centre, help, output and theme as
//   32 px icon buttons, «Edit template» a link, the host's slotted controls
//   (slots start and actions) in the same row;
// G-40 text typed in a site block's instance is kept in data.texts, through
//   drawing again and undo;
// G-41 the + catalogue low in the window stays inside it, its list scrolled.
import {relative as relativePath, sep as pathSep, join as joinOut} from 'node:path';
import {existsSync as existsOut, readFileSync as readOut, statSync as statOut} from 'node:fs';
import {resolve, join} from 'node:path';
import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {chromium} from 'playwright';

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
].map((path) => join(out, path));
// The fonts the sheets name (the icon font among them): icons draw without the
// Loader since ui-source 2f1865e8, so the page must get the glyphs, not the ligature words.
const fonts = new Map();
const scan = (dir) => {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) scan(path);
    else if (/\.(woff2?|ttf)$/u.test(name)) fonts.set(name, path);
  }
};
scan(join(out, 'core'));
scan(join(out, 'component'));
const absent = [...styles, ...modules].filter((path) => !existsSync(path));
if (absent.length) throw new Error(`${absent.length} build asset(s) not found under ${out}: ${absent.join(', ')}`);

const t = (value) => [{type: 'text', value}];
// The Framework's catalogue order (core.runtime CATALOGUE_GROUPS).
const failures = [];
const check = (label, condition, got) => { if (!condition) failures.push({case: label, got}); };
const browser = await chromium.launch();
const MOD = process.platform === 'darwin' ? 'Meta' : 'Control';
const END = MOD === 'Meta' ? 'Meta+ArrowDown' : 'Control+End';
/** A press meant to type: pressed again where the first one only chose the block (1.11.0 S4, as in Figma). */
const pressText = async (tab, x, y) => {
  await tab.mouse.click(x, y);
  await tab.waitForTimeout(60);
  if (!(await tab.evaluate(() => Boolean(document.getElementById('editor').model.typing)))) await tab.mouse.click(x, y);
};

const STORED = {
  schema: 'simai.composition.document', schema_version: 1, id: 'delivery', profile: 'ui-layout', locale: 'ru',
  root: {id: 'root', type: 'layout.page', slots: {default: [
    {id: 's1', type: 'layout.section', slots: {default: [{id: 'a1', type: 'layout.area', slots: {default: [
      {id: 'h1', type: 'content.heading', data: {level: 2, content: t('Доставка и оплата')}},
      {id: 'p1', type: 'content.paragraph', data: {content: t('Привезём заказ за два дня.')}},
      {id: 'f1', type: 'content.figure', data: {src: 'media:7', alt: 'Склад'}},
    ]}}]}},
  ]}},
};

async function open({rights = {save: true}, stored = STORED, ready = '#editor [data-sf-composition-id="p1"]', printed = undefined} = {}) {
  const tab = await browser.newPage({viewport: {width: 1440, height: 900}, colorScheme: 'light'});
  tab.errors = [];
  tab.on('pageerror', (error) => { if (!/Automatic publicPath/u.test(error.message)) tab.errors.push(error.message); });
  const markup = '<!doctype html><html class="theme-light" lang="ru"><head><meta charset="utf-8"><title>sf-editor</title></head><body style="margin:0;height:100vh"><div id="box" style="height:100vh"></div></body></html>';
  await tab.route('https://editor.probe/**', (route) => {
    const name = new URL(route.request().url()).pathname.split('/').pop();
    if (/\.(woff2?|ttf)$/u.test(name)) {
      const file = fonts.get(name);
      return file ? route.fulfill({status: 200, contentType: 'font/woff2', body: readFileSync(file)}) : route.fulfill({status: 404, body: ''});
    }
    return route.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: markup});
  });
  await tab.route('https://editor.probe/out/**', serveOut);
  await tab.goto('https://editor.probe/');
  for (const style of styles) await tab.addStyleTag({path: style}).catch(() => {});
  if (existsSync(russian)) await tab.addScriptTag({url: outUrl(russian)});
  for (const module of modules) await tab.addScriptTag({url: outUrl(module), type: 'module'}).catch(() => {});
  await tab.waitForFunction(() => Boolean(customElements.get('sf-editor')));
  await tab.evaluate(({stored, rights, printed}) => {
    // A host in memory, answering as the port's kit describes.
    const store = {revision: '1', values: {ru: stored}};
    const host = window.host = {
      id: 'simai.document-port', capabilities: [], sent: [], store,
      async send(intent, payload) {
        host.sent.push({intent, payload: JSON.parse(JSON.stringify(payload))});
        if (intent === 'document.load') return {answer: 'applied', data: {target: {level: 'page', ref: 'page:1'}, revision: store.revision, languages: ['ru', 'en'], values: JSON.parse(JSON.stringify(store.values)), rights, limits: {max_nodes: 200, max_bytes: 262144}}};
        if (intent === 'document.save') {
          if (payload.expected_revision !== store.revision) return {answer: 'conflict', reason: 'stale-revision', current_revision: store.revision, current: {revision: store.revision, languages: ['ru', 'en'], values: JSON.parse(JSON.stringify(store.values))}};
          Object.assign(store.values, JSON.parse(JSON.stringify(payload.values)));
          store.revision = String(Number(store.revision) + 1);
          return {answer: 'applied', data: {revision: store.revision}};
        }
        return {answer: 'refused', reason: 'unknown-intent'};
      },
    };
    const editor = document.createElement('sf-editor');
    editor.id = 'editor';
    if (printed) editor.printedTypes = printed;
    window.uploads = [];
    editor.media = {
      async upload(file) { window.uploads.push(file.name); return {answer: 'applied', data: {ref: 'media:8', url: '/media/8.png'}}; },
      url: (ref) => (ref === 'media:9' ? null : `/media/${ref.slice(6)}.png`),
    };
    document.getElementById('box').append(editor);
    window.connected = editor.connectPort(host);
  }, {stored, rights, printed});
  await tab.waitForSelector(ready, {timeout: 10000});
  return tab;
}

const status = (tab) => tab.evaluate(() => document.querySelector('#editor .sf-editor-save')?.textContent.trim() ?? '');
const textOf = (node) => (node?.data?.content ?? []).map((part) => part.value ?? '').join('');

try {
  // 1. Load and save.
  const tab = await open();
  check('connect-port takes the document port', (await tab.evaluate(() => window.connected?.outcome)) === 'applied', await tab.evaluate(() => window.connected));
  check('the page is loaded from the port', (await tab.evaluate(() => document.querySelector('#editor [data-sf-composition-id="p1"]')?.textContent.trim())) === 'Привезём заказ за два дня.');
  check('the save line says saved after the load', await status(tab) === 'Сохранено', await status(tab));
  const p1 = await tab.locator('#editor [data-sf-composition-id="p1"]').boundingBox();
  await pressText(tab, p1.x + p1.width - 4, p1.y + p1.height / 2);
  await tab.waitForTimeout(100);
  await tab.keyboard.press(END);
  await tab.keyboard.type(' Бесплатно.');
  await tab.waitForTimeout(1600);
  const saved = await tab.evaluate(() => ({sent: window.host.sent.filter(({intent}) => intent === 'document.save'), revision: window.host.store.revision, ru: window.host.store.values.ru}));
  const last = saved.sent.at(-1)?.payload;
  check('typing is saved as a draft of the page language against the loaded revision', last && last.expected_revision === '1' && Object.keys(last.values).join() === 'ru' && typeof last.client_key === 'string', last);
  const stored = saved.ru?.root?.slots?.default?.[0]?.slots?.default?.[0]?.slots?.default?.[1];
  check('the stored value has the typed text', textOf(stored) === 'Привезём заказ за два дня. Бесплатно.', textOf(stored));
  await tab.keyboard.press('Escape');
  await tab.waitForTimeout(100);
  check('after the save the line says saved again', await status(tab) === 'Сохранено', await status(tab));

  // 2. Conflict: the page changes elsewhere, the next save meets it.
  await tab.evaluate(() => {
    const store = window.host.store;
    store.values.ru = JSON.parse(JSON.stringify(store.values.ru));
    store.values.ru.root.slots.default[0].slots.default[0].slots.default[0].data.content = [{type: 'text', value: 'Чужой заголовок'}];
    store.revision = '9';
  });
  await pressText(tab, p1.x + p1.width - 4, p1.y + p1.height / 2);
  await tab.waitForTimeout(100);
  await tab.keyboard.press(END);
  await tab.keyboard.type('!');
  await tab.keyboard.press('Escape');
  await tab.waitForTimeout(1600);
  const bar = await tab.evaluate(() => {
    const element = document.querySelector('#editor .sf-editor-conflict');
    return element ? {role: element.getAttribute('role'), text: element.textContent.replace(/\s+/gu, ' ').trim(), buttons: [...element.querySelectorAll('sf-button')].map((button) => button.getAttribute('text'))} : null;
  });
  check('a conflict is shown as an alert with the two choices', bar && bar.role === 'alert' && bar.buttons.join('|') === 'Оставить мои|Взять сохранённую', bar);
  check('the save line says the page was changed elsewhere', /изменили в другом месте/u.test(await status(tab)), await status(tab));
  await tab.locator('#editor .sf-editor-conflict sf-button').nth(1).click();
  await tab.waitForTimeout(300);
  check('take the saved version shows the stored page', (await tab.evaluate(() => document.querySelector('#editor [data-sf-composition-id="h1"]')?.textContent.trim())) === 'Чужой заголовок');
  check('the conflict bar is gone after the choice', (await tab.evaluate(() => Boolean(document.querySelector('#editor .sf-editor-conflict')))) === false);
  check('no page errors', tab.errors.length === 0, tab.errors);
  await tab.close();

  // 4. Media: the canvas draws a media reference from the host's url(ref); the
  // image field uploads a file through editor.media and takes its reference.
  const media = await open();
  const image = await media.evaluate(() => document.querySelector('#editor [data-sf-composition-id="f1"] img')?.getAttribute('src') ?? '');
  check('a media reference is drawn from the host url, and the page is drawn with it', image === '/media/7.png', image);
  await media.evaluate(() => document.getElementById('editor').select({id: 'f1'}));
  await media.waitForTimeout(300);
  const upload = media.locator('#editor .sf-editor-upload input[type=file]');
  check('an image field has an upload when the host gives editor.media', (await upload.count()) === 1, await upload.count());
  if (await upload.count()) {
    await upload.setInputFiles({name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from([137, 80, 78, 71])});
    await media.waitForTimeout(1600);
    const after = await media.evaluate(() => ({uploads: window.uploads, src: window.host.store.values.ru.root.slots.default[0].slots.default[0].slots.default[2].data.src}));
    check('the uploaded file goes to upload(file) and its media reference is saved', after.uploads.join() === 'photo.png' && after.src === 'media:8', after);
  }
  check('no page errors with media', media.errors.length === 0, media.errors);
  await media.close();

  // 3. A reader without rights.save: read only.
  const reader = await open({rights: {save: false}});
  const view = await reader.evaluate(() => ({
    readonly: document.querySelector('#editor .sf-editor')?.classList.contains('sf-editor--readonly'),
    mark: document.querySelector('#editor .sf-editor-readonly-mark > span')?.textContent.trim(),
    undo: Boolean(document.querySelector('#editor sf-button-icon[icon="undo"]')),
    library: Boolean(document.querySelector('#editor .sf-editor-left sf-tabs')),
  }));
  check('a reader without rights.save gets the page read only, without undo and the library', view.readonly && view.mark === 'Только просмотр' && !view.undo && !view.library, view);
  const r1 = await reader.locator('#editor [data-sf-composition-id="p1"]').boundingBox();
  await pressText(reader, r1.x + r1.width - 4, r1.y + r1.height / 2);
  await reader.keyboard.type('x');
  await reader.waitForTimeout(1200);
  check('a reader types nothing and nothing is saved', (await reader.evaluate(() => window.host.sent.filter(({intent}) => intent === 'document.save').length)) === 0
    && (await reader.evaluate(() => document.querySelector('#editor [data-sf-composition-id="p1"]')?.textContent.trim())) === 'Привезём заказ за два дня.');
  check('no page errors for the reader', reader.errors.length === 0, reader.errors);
  await reader.close();

  // 5. 1.6.1: a media reference the host does not know draws the picture's
  // placeholder through the render's media option, and the page is drawn.
  const unknown = JSON.parse(JSON.stringify(STORED));
  unknown.root.slots.default[0].slots.default[0].slots.default[2].data.src = 'media:9';
  const placeholder = await open({stored: unknown});
  const mark = await placeholder.evaluate(() => document.querySelector('#editor [data-sf-media-unresolved]')?.getAttribute('data-sf-media-unresolved') ?? '');
  check('an unknown media reference draws the placeholder, the page all the same', mark === 'media:9', mark);
  await placeholder.close();

  // 6. 1.6.1 (Larena 11-27), 1.8.1: a Document the render refuses for one
  // block (inline {text} without type) is no longer refused whole: that
  // block is put aside as a plate marked unfinished, the page stays
  // editable, and nothing is saved while the block fails.
  const invalid = {schema: 'simai.composition.document', schema_version: 1, id: 'page', profile: 'ui-layout', locale: 'ru',
    root: {id: 'root', type: 'layout.page', slots: {default: [{id: 'main-1', type: 'content.paragraph', data: {content: [{text: 'Правка из второй вкладки'}]}}]}}};
  const refused = await open({stored: invalid, ready: '#editor [data-sf-editor-unfinished]'});
  const refusal = await refused.evaluate(() => ({
    plate: document.querySelector('#editor [data-sf-editor-unfinished]')?.getAttribute('data-sf-composition-id') ?? '',
    bar: Boolean(document.querySelector('#editor .sf-editor-refused')),
    readonly: document.querySelector('#editor .sf-editor')?.classList.contains('sf-editor--readonly'),
    valid: document.querySelector('sf-editor')?.valid,
  }));
  check('a block the render refuses is put aside as a plate; the page is not refused and not read only', refusal.plate === 'main-1' && !refusal.bar && !refusal.readonly && refusal.valid === false, refusal);
  await refused.locator('#editor .sf-editor-canvas').click();
  await refused.keyboard.type('x');
  await refused.waitForTimeout(1200);
  const saves = await refused.evaluate(() => window.host.sent.filter(({intent}) => intent === 'document.save').length);
  check('nothing is saved while the put-aside block fails', saves === 0, saves);
  check('no page errors on a page with a put-aside block', refused.errors.length === 0, refused.errors);
  await refused.close();

  // 7. 1.8.2 desk return: printedTypes on a page with a put-aside formula,
  // a list and an empty line. R1: the formula, not printed and put aside,
  // shows both chips, apart. R2: the list's items follow the list, never
  // marked. R3: a Markdown shortcut of a type not printed says why.
  const printedPage = {schema: 'simai.composition.document', schema_version: 1, id: 'page', profile: 'ui-layout', locale: 'ru',
    root: {id: 'root', type: 'layout.page', slots: {default: [
      {id: 'h1', type: 'content.heading', data: {level: 2, content: t('Заголовок')}},
      {id: 'm1', type: 'content.math', data: {}},
      {id: 'l1', type: 'content.list', slots: {items: [
        {id: 'i1', type: 'content.list-item', data: {content: t('первый')}},
        {id: 'i2', type: 'content.list-item', data: {content: t('второй')}},
      ]}},
      {id: 'p1', type: 'content.paragraph', data: {content: t('Строка')}},
    ]}}};
  const site = await open({stored: printedPage, printed: ['content.heading', 'content.list'], ready: '#editor [data-sf-composition-id="p1"]'});
  await site.waitForTimeout(400);
  const marks = await site.evaluate(() => {
    const formula = document.querySelector('#editor [data-sf-composition-id="m1"]');
    const chips = formula ? [...formula.querySelectorAll(':scope > .sf-editor-lock-mark')] : [];
    const [a, b] = chips.map((chip) => chip.getBoundingClientRect());
    return {
      unfinished: formula?.hasAttribute('data-sf-editor-unfinished'), unprinted: formula?.hasAttribute('data-sf-editor-unprinted'),
      chips: chips.map((chip) => chip.textContent.trim()), apart: Boolean(a && b) && (a.bottom <= b.top || b.bottom <= a.top || a.right <= b.left || b.right <= a.left),
      parts: [...document.querySelectorAll('#editor [data-sf-editor-unprinted]')].map((element) => element.getAttribute('data-sf-composition-id')),
    };
  });
  check('R1: a put-aside formula the site does not print shows both chips, apart', marks.unfinished && marks.unprinted && marks.chips.length === 2 && marks.chips.some((text) => text.includes('Не заполнен')) && marks.chips.some((text) => text.includes('Не на сайте')) && marks.apart, marks);
  check('R2: the items of a printed list follow it: only the formula is marked', JSON.stringify(marks.parts) === JSON.stringify(['m1']), marks.parts);
  const line = await site.locator('#editor [data-sf-composition-id="p1"]').boundingBox();
  await pressText(site, line.x + line.width - 2, line.y + line.height / 2);
  await site.keyboard.press(END);
  await site.keyboard.press('Enter');
  await site.keyboard.type('> цитата');
  await site.waitForTimeout(300);
  const said = await site.evaluate(() => ({live: document.querySelector('#editor .sf-editor-live')?.textContent ?? '', quotes: document.querySelectorAll('#editor blockquote').length}));
  check('R3: a refused Markdown shortcut says «Сайт не показывает такие блоки» and stays text', said.live.includes('Сайт не показывает такие блоки') && said.quotes === 0, said);
  check('no page errors with printedTypes', site.errors.length === 0, site.errors);
  await site.close();
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(JSON.stringify(failures, null, 1));
  process.exit(1);
}
console.log('editor document port: every check passed');
