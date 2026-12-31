#!/usr/bin/env node
// Usage: node this-file /absolute/path/to/output
// sf-editor, the one block editor, on the built bytes, driven by a real
// pointer and keyboard (Playwright mouse and keys, no synthetic events):
// - the page is drawn by the Framework's renderers; the site template
//   (header, footer) is dimmed with a lock and says why on a press;
// - depth: a press on text types, Esc goes up (the block, then its area),
//   Enter goes down; Enter in text splits, Backspace at the start joins;
// - one undo history: typing and a structure change undone in turn;
// - Alt+arrows move the chosen block, Alt+Shift+arrows while typing;
// - the grip drags a block with a drop line; a drop at a block's side makes columns;
// - insert three ways: + between blocks, / in an empty line, a library card dragged;
// - the catalogue: a tab with nothing that fits is hidden; search finds in both languages;
// - the parameter panel: values carry their origin; a value set for a screen;
// - rights: with layout false the section is locked, the area's text is typed;
//   the template is a separate, explicit edit (scope template in change);
// - output: JSON, HTML and Markdown; the words in Russian; RTL; reduced motion.
import {relative as relativePath, sep as pathSep, join as joinOut} from 'node:path';
import {existsSync as existsOut, readFileSync as readOut, statSync as statOut} from 'node:fs';
import {resolve, join} from 'node:path';
import {existsSync} from 'node:fs';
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
].map((path) => join(out, path));
const absent = [...styles, ...modules].filter((path) => !existsSync(path));
if (absent.length) throw new Error(`${absent.length} build asset(s) not found under ${out}: ${absent.join(', ')}`);

const t = (value) => [{type: 'text', value}];
const DOCUMENT = {
  schema: 'simai.composition.document', schema_version: 1, id: 'home', profile: 'ui-layout', locale: 'en',
  root: {id: 'regs', type: 'layout.regions', slots: {regions: [
    {id: 'hd', type: 'layout.region', props: {name: 'header', landmark: 'banner'}, slots: {default: [{id: 'logo', type: 'content.paragraph', data: {content: t('Site name')}}]}},
    {id: 'mn', type: 'layout.region', props: {name: 'main', landmark: 'main'}, slots: {default: [
      {id: 's1', type: 'layout.section', props: {width: 'normal'}, slots: {default: [
        {id: 'a1', type: 'layout.area', slots: {default: [
          {id: 'h1', type: 'content.heading', data: {level: 1, content: t('Title of the page')}},
          {id: 'p1', type: 'content.paragraph', data: {content: t('First paragraph of the page')}},
          {id: 'p2', type: 'content.paragraph', data: {content: t('Second paragraph of the page')}},
        ]}},
      ]}},
    ]}},
    {id: 'ft', type: 'layout.region', props: {name: 'footer', landmark: 'contentinfo'}, slots: {default: [{id: 'copy', type: 'content.paragraph', data: {content: t('Footer line')}}]}},
  ]}},
};

const failures = [];
const note = (detail) => failures.push(detail);
const check = (label, condition, got) => { if (!condition) note({case: label, got}); };
const errors = [];
const browser = await chromium.launch();
const MOD = process.platform === 'darwin' ? 'Meta' : 'Control';
// Home and End of a line: on macOS the browser moves the caret with ⌘← and ⌘→.
const HOME = MOD === 'Meta' ? 'Meta+ArrowLeft' : 'Home';
const END = MOD === 'Meta' ? 'Meta+ArrowRight' : 'End';
// 1.11.0 S4 (owner 2026-12-11, as in Figma): the first press chooses the
// block, a press on the chosen block puts the caret. A press meant to type
// presses again where the first one only chose.
const pressText = async (page, x, y) => {
  await page.mouse.click(x, y);
  await page.waitForTimeout(60);
  if (!(await page.evaluate(() => Boolean(document.getElementById('editor').model.typing)))) await page.mouse.click(x, y);
};
// + and the grip stand at the chosen block's frame (S4 frame a): one press
// on the block chooses it.
const chooseAt = async (page, x, y) => {
  await page.mouse.click(x, y);
  await page.waitForTimeout(120);
};
try {
  const open = async ({lang = 'en', dir = 'ltr', rights = null, reducedMotion = 'no-preference', source = DOCUMENT, ready = '#editor [data-sf-composition-id="p1"]'} = {}) => {
    const page = await browser.newPage({viewport: {width: 1400, height: 900}, reducedMotion});
    page.on('pageerror', (error) => { if (!/Automatic publicPath/u.test(error.message)) errors.push(error.message); });
    // A secure page: the renderers hash with crypto.subtle, which a blank page lacks.
    const markup = `<!doctype html><html class="theme-light" lang="${lang}" dir="${dir}"><head><meta charset="utf-8"></head><body style="margin:0;height:100vh"><div id="box" style="height:100vh"></div></body></html>`;
    await page.route('https://editor.probe/**', (route) => route.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: markup}));
    await page.route('https://editor.probe/out/**', serveOut);
    await page.goto('https://editor.probe/');
    for (const style of styles) await page.addStyleTag({path: style}).catch(() => {});
    // A Russian page's one line before core (C282): the Framework's Russian words are a
    // language file, not inside the bundles; this page answers every other path with HTML.
    if (existsSync(russian)) await page.addScriptTag({url: outUrl(russian)});
    for (const module of modules) await page.addScriptTag({url: outUrl(module), type: 'module'}).catch(() => {});
    await page.waitForFunction(() => Boolean(customElements.get('sf-editor')));
    await page.evaluate(async ({doc, rights}) => {
      window.changes = [];
      window.selects = [];
      const editor = document.createElement('sf-editor');
      editor.id = 'editor';
      editor.addEventListener('change', (event) => window.changes.push({reason: event.detail.reason, scope: event.detail.scope, document: event.detail.document}));
      editor.addEventListener('sf-editor-select', (event) => window.selects.push(event.detail.ids));
      editor.document = doc;
      if (rights) editor.rights = rights;
      editor.theme = {name: 'brand', label: 'Brand', defaults: {}};
      document.getElementById('box').append(editor);
    }, {doc: source, rights});
    await page.waitForSelector(ready, {timeout: 10000});
    await page.waitForTimeout(300);
    return page;
  };
  const doc = (page) => page.evaluate(() => window.changes.at(-1)?.document ?? null);
  const textOf = (node) => (node?.data?.content ?? []).map((entry) => entry.value).join('');
  const find = (root, id) => {
    if (!root) return null;
    if (root.id === id) return root;
    for (const list of Object.values(root.slots ?? {})) for (const child of list) { const hit = find(child, id); if (hit) return hit; }
    return null;
  };
  const childIds = (document, id) => (find(document.root, id)?.slots?.default ?? []).map((node) => node.id);
  const box = (page, id) => page.locator(`#editor [data-sf-composition-id="${id}"]`).first().boundingBox();
  const state = (page) => page.evaluate(() => {
    const editor = document.getElementById('editor');
    return {selected: editor.model.selected, typing: editor.model.typing?.id ?? null, chosenVisible: !editor.querySelector('.sf-editor-chosen').hidden};
  });

  // 1. The page drawn; the header another part, a press makes it the one edited.
  let page = await open();
  const drawn = await page.evaluate(() => ({
    heading: document.querySelector('#editor [data-sf-composition-id="h1"]')?.tagName,
    lockedHeader: document.querySelector('#editor [data-sf-composition-id="hd"]')?.classList.contains('sf-editor-locked'),
    lockMark: Boolean(document.querySelector('#editor [data-sf-composition-id="hd"] .sf-editor-lock-mark')),
    mainOpen: !document.querySelector('#editor [data-sf-composition-id="mn"]')?.closest('.sf-editor-locked'),
    page: Boolean(document.querySelector('#editor .sf-editor-page section')),
  }));
  check('the page is drawn by the renderers, the header dimmed with a lock, the main region not', drawn.heading === 'H1' && drawn.lockedHeader && drawn.lockMark && drawn.mainOpen && drawn.page, drawn);
  let at = await box(page, 'logo');
  await chooseAt(page, at.x + 10, at.y + at.height / 2);
  await page.waitForTimeout(150);
  const partNow = await page.evaluate(() => document.getElementById('editor').main.currentPart()?.id ?? null);
  check('a press on the header makes it the part edited (1.15.0)', partNow === 'hd', partNow);
  check('a press on another part does not type in it', (await state(page)).typing === null, await state(page));
  await page.evaluate(() => document.getElementById('editor').editTemplate({on: false}));
  await page.waitForTimeout(200);

  // 2. Depth: a press on text types; Esc goes up; Enter goes down.
  at = await box(page, 'p1');
  await pressText(page, at.x + at.width - 4, at.y + at.height / 2);
  await page.waitForTimeout(100);
  await page.keyboard.press(END);
  await page.keyboard.type(' typed');
  await page.waitForTimeout(150);
  let now = await doc(page);
  check('a press on text types in it, the change goes out', textOf(find(now?.root, 'p1')) === 'First paragraph of the page typed', textOf(find(now?.root, 'p1')));
  await page.keyboard.press('Escape');
  check('Esc from text chooses its block', (await state(page)).selected === 'p1' && (await state(page)).typing === null, await state(page));
  await page.keyboard.press('Escape');
  check('Esc again chooses the area', (await state(page)).selected === 'a1', await state(page));
  await page.keyboard.press('Enter');
  check('Enter goes down to the first block', (await state(page)).selected === 'h1', await state(page));
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  check('Enter on a text block types in it', (await state(page)).typing === 'p1', await state(page));

  // 3. Enter splits, Backspace at the start joins; one undo history.
  await page.keyboard.press(END);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  await page.keyboard.type('New line');
  await page.waitForTimeout(150);
  now = await doc(page);
  let list = childIds(now, 'a1');
  check('Enter at the end makes the next paragraph', list.length === 4 && textOf(find(now.root, list[2])) === 'New line', list);
  await page.keyboard.press(HOME);
  await page.keyboard.press('Backspace');
  await page.waitForTimeout(250);
  now = await doc(page);
  check('Backspace at the start joins it to the one before', childIds(now, 'a1').length === 3 && textOf(find(now.root, 'p1')) === 'First paragraph of the page typedNew line', textOf(find(now.root, 'p1')));
  await page.keyboard.press(`${MOD}+z`);
  await page.waitForTimeout(250);
  now = await doc(page);
  check('undo brings the join back', childIds(now, 'a1').length === 4, childIds(now, 'a1'));
  await page.keyboard.press(`${MOD}+z`);
  await page.keyboard.press(`${MOD}+z`);
  await page.keyboard.press(`${MOD}+z`);
  await page.waitForTimeout(250);
  now = await doc(page);
  check('undo goes back through typing and structure in one history', childIds(now, 'a1').length === 3 && textOf(find(now.root, 'p1')) === 'First paragraph of the page', {ids: childIds(now, 'a1'), text: textOf(find(now.root, 'p1'))});

  // 3b. Enter in the middle of a line, before a space: the space at the cut
  // is drawn by neither block, so it goes; the next letter starts the word.
  at = await box(page, 'p2');
  await pressText(page, at.x + at.width - 4, at.y + at.height / 2);
  await page.waitForTimeout(100);
  await page.keyboard.press(END);
  for (let step = 0; step < 'Second paragraph of the page'.length - 'Second'.length; step += 1) await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  await page.keyboard.type('X');
  await page.waitForTimeout(150);
  now = await doc(page);
  list = childIds(now, 'a1');
  const seen = await page.evaluate((id) => document.querySelector(`#editor [data-sf-composition-id="${id}"]`)?.innerText ?? null, list[3]);
  check('Enter before a space drops it: the typed letter starts the next word, in the Document and on the screen',
    list.length === 4 && textOf(find(now.root, 'p2')) === 'Second' && textOf(find(now.root, list[3])) === 'Xparagraph of the page' && seen?.trim() === 'Xparagraph of the page',
    {ids: list, left: textOf(find(now.root, 'p2')), right: textOf(find(now.root, list[3])), seen});
  await page.keyboard.press(`${MOD}+z`);
  await page.keyboard.press(`${MOD}+z`);
  await page.waitForTimeout(250);
  now = await doc(page);
  check('two undos bring the line back whole', childIds(now, 'a1').length === 3 && textOf(find(now.root, 'p2')) === 'Second paragraph of the page', {ids: childIds(now, 'a1'), text: textOf(find(now.root, 'p2'))});
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');

  // 4. Alt+arrows move a chosen block; Alt+Shift+arrows while typing.
  await page.evaluate(() => document.getElementById('editor').choose('p2'));
  await page.locator('#editor .sf-editor-canvas').focus();
  await page.keyboard.press('Alt+ArrowUp');
  await page.waitForTimeout(250);
  check('Alt+↑ moves the chosen block up', JSON.stringify(childIds(await doc(page), 'a1')) === JSON.stringify(['h1', 'p2', 'p1']), childIds(await doc(page), 'a1'));
  at = await box(page, 'p1');
  await pressText(page, at.x + 20, at.y + at.height / 2);
  await page.waitForTimeout(100);
  await page.keyboard.press('Alt+Shift+ArrowUp');
  await page.waitForTimeout(300);
  check('Alt+Shift+↑ moves the block while typing goes on', JSON.stringify(childIds(await doc(page), 'a1')) === JSON.stringify(['h1', 'p1', 'p2']) && (await state(page)).typing === 'p1', {ids: childIds(await doc(page), 'a1'), state: await state(page)});
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');

  // 5. The grip drags a block with a drop line; a side drop makes columns.
  const dragGrip = async (id, to, {hold} = {}) => {
    const block = await box(page, id);
    await page.evaluate(() => document.getElementById('editor').choose(null));
    await chooseAt(page, block.x + block.width - 4, block.y + block.height / 2);
    const grip = await page.locator('#editor .sf-editor-grip button').boundingBox();
    await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
    await page.mouse.down();
    await page.mouse.move(grip.x + grip.width / 2 + 10, grip.y + grip.height / 2 + 10, {steps: 3});
    await page.mouse.move(to.x, to.y, {steps: 8});
    // Held there a moment: beside (columns) is offered only to a held
    // pointer (owner 2026-12-12, SIDE_HOLD 500 ms).
    await page.waitForTimeout(650);
    const line = await page.evaluate(() => {
      const drop = document.querySelector('#editor .sf-editor-drop');
      return {shown: !drop.hidden, edge: drop.dataset.edge};
    });
    if (hold) await hold(line);
    await page.mouse.up();
    await page.waitForTimeout(300);
    return line;
  };
  const heading = await box(page, 'h1');
  const line = await dragGrip('p2', {x: heading.x + heading.width / 2, y: heading.y + 3});
  check('a pulled block shows the line where it lands', line.shown && line.edge === 'before', line);
  check('the grip drops a block where the line was', JSON.stringify(childIds(await doc(page), 'a1')) === JSON.stringify(['p2', 'h1', 'p1']), childIds(await doc(page), 'a1'));
  const target = await box(page, 'p1');
  const side = await dragGrip('p2', {x: target.x + target.width - 6, y: target.y + target.height / 2});
  now = await doc(page);
  const columns = JSON.stringify(now).includes('"layout.columns"');
  check('a drop at a block\'s side splits the place into columns', side.edge === 'end' && columns, {side, columns});
  await page.keyboard.press(`${MOD}+z`);
  await page.waitForTimeout(250);
  check('the side drop is one step of undo', !JSON.stringify(await doc(page)).includes('"layout.columns"'), childIds(await doc(page), 'a1'));

  // 6. Insert: + between blocks, / in an empty line, a library card dragged.
  at = await box(page, 'h1');
  await page.evaluate(() => document.getElementById('editor').choose(null));
  await chooseAt(page, at.x + at.width - 4, at.y + at.height / 2);
  await page.locator('#editor .sf-editor-plus button').click();
  await page.waitForTimeout(200);
  const pop = await page.evaluate(() => ({
    open: Boolean(document.querySelector('#editor .sf-editor-pop')),
    options: [...document.querySelectorAll('#editor .sf-editor-pop [role="option"]')].length,
  }));
  check('+ opens the catalogue at the place', pop.open && pop.options > 3, pop);
  await page.keyboard.type('quote');
  await page.waitForTimeout(150);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  now = await doc(page);
  list = childIds(now, 'a1');
  check('+ inserts the found block after the block', find(now.root, list[list.indexOf('h1') + 1])?.type === 'content.quote', list.map((id) => find(now.root, id)?.type));
  await page.keyboard.press('Escape');
  await page.evaluate(() => document.getElementById('editor').choose(null));
  at = await box(page, 'p1');
  await pressText(page, at.x + at.width - 4, at.y + at.height / 2);
  await page.keyboard.press(END);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  await page.keyboard.type('/head');
  await page.waitForTimeout(250);
  const slash = await page.evaluate(() => [...document.querySelectorAll('#editor .sf-editor-pop [role="option"]')].map((node) => node.textContent.replace(/\s+/g, ' ').trim()));
  check('/ in an empty line opens the catalogue filtered by what follows', slash.length >= 1 && /heading/iu.test(slash[0]), slash);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  now = await doc(page);
  check('/ turns the line into the chosen block', childIds(now, 'a1').some((id) => find(now.root, id)?.type === 'content.heading' && id !== 'h1') && !JSON.stringify(now).includes('/head'), childIds(now, 'a1').map((id) => find(now.root, id)?.type));
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.locator('#editor .sf-editor-search input').fill('divider');
  await page.waitForTimeout(200);
  const card = page.locator('#editor .sf-editor-left [data-item="content.divider"]').first();
  const cardBox = await card.boundingBox();
  at = await box(page, 'p2');
  const before = childIds(await doc(page), 'a1').length;
  await page.mouse.move(cardBox.x + 20, cardBox.y + 20);
  await page.mouse.down();
  await page.mouse.move(cardBox.x + 40, cardBox.y + 40, {steps: 3});
  await page.mouse.move(at.x + at.width / 2, at.y + at.height - 3, {steps: 10});
  await page.mouse.up();
  await page.waitForTimeout(300);
  now = await doc(page);
  list = childIds(now, 'a1');
  check('a library card dragged onto the page lands at the line', list.length === before + 1 && find(now.root, list[list.indexOf('p2') + 1])?.type === 'content.divider', list.map((id) => find(now.root, id)?.type));

  // 7. The catalogue: tabs by place, hidden when empty; search in both languages.
  const tabs = await page.evaluate(() => {
    const editor = document.getElementById('editor');
    const area = editor.catalogue({parent: 'a1', slot: 'default', index: 0});
    const region = editor.catalogue({parent: 'mn', slot: 'default', index: 0});
    const frame = editor.catalogue({parent: 'regs', slot: 'regions', index: 0});
    return {area: area.tab, regionTab: region.tab, frameTabs: frame.tabs.map((tab) => tab.id)};
  });
  check('a text area opens the catalogue on Text, the page between sections on Blocks; a place nothing fits shows no tab', tabs.area === 'text' && tabs.regionTab === 'blocks' && tabs.frameTabs.length === 0, tabs);
  await page.locator('#editor .sf-editor-search input').fill('Цитата');
  await page.waitForTimeout(200);
  const found = await page.evaluate(() => [...document.querySelectorAll('#editor .sf-editor-left .sf-editor-item')].map((node) => node.dataset.item));
  check('library search finds a block by its Russian word', found.includes('content.quote'), found);
  await page.locator('#editor .sf-editor-search input').fill('');

  // 8. Parameters: origins and a value per screen.
  await page.evaluate(() => document.getElementById('editor').choose('s1'));
  await page.waitForTimeout(200);
  const form = await page.evaluate(() => [...document.querySelectorAll('#editor .sf-editor-field')].map((node) => ({key: node.dataset.key, origin: node.dataset.origin})));
  check('a section shows its parameters, each with where it comes from', form.length > 3 && form.some((field) => field.key === 'width' && field.origin === 'block'), form);
  const set = await page.evaluate(() => document.getElementById('editor').setParameter({id: 's1', key: 'padding_y', value: '6', screen: 'desktop'}));
  check('the set-parameter action answers applied', set?.outcome === 'applied', set);
  await page.locator('#editor .sf-editor-screens [role="radio"], #editor .sf-editor-screens button').last().click();
  await page.waitForTimeout(400);
  const phone = await page.evaluate(() => ({
    screen: document.getElementById('editor').screenName,
    // The page inside the device's inner margin (round 3) is drawn at the phone's width.
    width: Math.round(document.querySelector('#editor .sf-editor-frame > .sf-editor-page').getBoundingClientRect().width),
    origin: document.querySelector('#editor .sf-editor-field[data-key="padding_y"]')?.dataset.origin,
  }));
  check('the screen switch draws the phone width; a desktop value is not the phone\'s', phone.screen === 'phone' && phone.width <= 390 && phone.origin !== 'screen', phone);

  // 9. Output: JSON, HTML, Markdown.
  await page.locator('#editor .sf-editor-output-open button').click();
  await page.waitForTimeout(500);
  const output = await page.evaluate(() => ({
    text: document.querySelector('.sf-editor-output-text')?.textContent ?? '',
    state: document.getElementById('editor').outputView?.format ?? null,
    modal: Boolean(document.querySelector('sf-modal.sf-editor-output')),
  }));
  check('Output shows the Document as JSON', output.text.includes('"simai.composition.document"'), {...output, text: output.text.slice(0, 80)});
  const formats = await page.evaluate(async () => {
    const editor = document.getElementById('editor');
    const html = await editor.output({format: 'html'});
    const markdown = await editor.output({format: 'markdown'});
    const chosen = editor.select({id: 'p2'});
    return {html: html.value ?? '', markdown: markdown.value ?? '', chosen: chosen.outcome, selected: editor.model.selected, unknown: editor.select({id: 'nope'}).reason};
  });
  check('the select action chooses a block and refuses an unknown one', formats.chosen === 'applied' && formats.selected === 'p2' && formats.unknown === 'unknown', formats);
  check('HTML output carries utility classes, Markdown the text areas', /class="[^"]*m-inline-auto/u.test(formats.html) && /^# Title of the page/mu.test(formats.markdown), {html: formats.html.slice(0, 200), markdown: formats.markdown.slice(0, 120)});
  await page.keyboard.press('Escape');
  await page.close();

  // 10a. The block builder: a section made a site block, saved, the page holds an instance.
  page = await open();
  await page.evaluate(() => {
    window.saved = [];
    document.getElementById('editor').addEventListener('sf-editor-block-save', (event) => window.saved.push(event.detail.manifest));
    document.getElementById('editor').openBuilder({from: 's1'});
  });
  await page.waitForTimeout(400);
  await page.locator('#editor .sf-editor-builder-bar sf-input input').fill('Promo');
  await page.locator('#editor .sf-editor-builder-bar sf-input input').press('Tab');
  await page.waitForTimeout(150);
  await page.locator('#editor .sf-editor-builder-bar sf-button[scheme="primary"] button').click();
  await page.waitForTimeout(400);
  const built = await page.evaluate(() => ({saved: window.saved.map((manifest) => `${manifest.type}@${manifest.version}`), builder: Boolean(document.getElementById('editor').builder)}));
  now = await doc(page);
  check('the builder saves a site block and the page holds an instance of it', JSON.stringify(built.saved) === JSON.stringify(['site.promo@1.0.0']) && !built.builder && childIds(now, 'mn').some((id) => find(now.root, id)?.type === 'site.promo'), {built, main: childIds(now, 'mn').map((id) => find(now.root, id)?.type)});
  await page.close();

  // 10. Template: a separate, explicit edit (edit-template: the template's first part).
  page = await open();
  await page.evaluate(() => document.getElementById('editor').editTemplate({on: true}));
  await page.waitForTimeout(400);
  at = await box(page, 'logo');
  await pressText(page, at.x + at.width - 4, at.y + at.height / 2);
  await page.keyboard.press(END);
  await page.keyboard.type('!');
  await page.waitForTimeout(200);
  const template = await page.evaluate(() => window.changes.at(-1));
  check('after Edit template the header is typed in and the change says scope template', template?.scope === 'template' && JSON.stringify(template.document).includes('Site name!'), template && {scope: template.scope});
  const pageLocked = await page.evaluate(() => document.querySelector('#editor [data-sf-composition-id="mn"]')?.classList.contains('sf-editor-locked'));
  check('while the template is edited, the page is locked', pageLocked, pageLocked);
  await page.close();

  // 11. Rights: an author writes only in text areas; no builder, no template button.
  page = await open({rights: {layout: false, template: false, builder: false}, lang: 'ru'});
  const author = await page.evaluate(() => ({
    section: document.querySelector('#editor [data-sf-composition-id="s1"]')?.dataset.sfEditorLock === 'layout',
    text: document.querySelector('#editor [data-sf-composition-id="p1"]')?.dataset.sfEditorLock ?? null,
    dimmed: Boolean(document.querySelector('#editor [data-sf-composition-id="p1"]')?.closest('.sf-editor-locked')),
    templateButton: [...document.querySelectorAll('#editor .sf-editor-bar-start sf-button')].length,
    make: Boolean(document.querySelector('#editor .sf-editor-make')),
    words: document.querySelector('#editor .sf-editor-left sf-tabs')?.textContent ?? '',
  }));
  check('an author: the section locked, the text in the area open and not dimmed, no template or builder buttons', author.section && author.text === null && !author.dimmed && author.templateButton === 0 && !author.make, author);
  check('the words follow the page language', /Блоки/u.test(author.words), author.words);
  at = await box(page, 'p1');
  await pressText(page, at.x + at.width - 4, at.y + at.height / 2);
  await page.keyboard.press(END);
  await page.keyboard.type('!');
  await page.waitForTimeout(200);
  check('an author types in the area', JSON.stringify(await doc(page)).includes('page!'), null);
  await page.close();

  // 12. RTL and reduced motion.
  page = await open({dir: 'rtl', reducedMotion: 'reduce'});
  at = await box(page, 'p1');
  await chooseAt(page, at.x + 4, at.y + at.height / 2);
  const rtl = await page.evaluate(() => {
    const gutter = document.querySelector('#editor .sf-editor-gutter').getBoundingClientRect();
    const block = document.querySelector('#editor [data-sf-composition-id="p1"]').getBoundingClientRect();
    return {gutterLeft: Math.round(gutter.left), blockRight: Math.round(block.right), transition: getComputedStyle(document.querySelector('#editor .sf-editor-gutter')).transitionDuration};
  });
  check('in RTL the gutter stands at the block\'s right; reduced motion has no transition', rtl.gutterLeft >= rtl.blockRight - 4 && /^0s/u.test(rtl.transition), rtl);
  await page.close();

  // 13. The 1.7.1 repairs. Typed text stays on the canvas when another block
  // is chosen (it showed the text of before the typing until a redraw).
  page = await open();
  at = await box(page, 'p1');
  await pressText(page, at.x + at.width - 4, at.y + at.height / 2);
  await page.waitForTimeout(100);
  await page.keyboard.press(END);
  await page.keyboard.type(' kept');
  await page.waitForTimeout(150);
  at = await box(page, 'p2');
  await pressText(page, at.x + at.width - 4, at.y + at.height / 2);
  await page.waitForTimeout(200);
  const kept = await page.evaluate(() => document.querySelector('#editor [data-sf-composition-id="p1"]')?.textContent ?? null);
  check('1.7.1: typed text stays on the canvas when another block is chosen', kept === 'First paragraph of the page kept' && textOf(find((await doc(page)).root, 'p1')) === kept, kept);
  await page.close();

  // Enter on a chosen table leaves the table drawn and types nothing (it put
  // an empty typing field in the table's place). Since 1.10.0 its cells are
  // typed in place, so they stay editable; nothing is typed by the Enter.
  const withTable = JSON.parse(JSON.stringify(DOCUMENT));
  find(withTable.root, 'a1').slots.default.push({id: 't1', type: 'content.table', data: {caption: t('Prices'), rows: [[t('Plan'), t('Price')], [t('Basic'), t('10')]]}});
  page = await open({source: withTable});
  const cells = () => page.evaluate(() => {
    const table = document.querySelector('#editor [data-sf-composition-id="t1"]');
    return {cells: [...(table?.querySelectorAll('td, th') ?? [])].map((cell) => cell.textContent.trim()), editable: Boolean(table?.isContentEditable || table?.querySelector('[contenteditable="true"]'))};
  });
  const before13 = await cells();
  at = await box(page, 'p2');
  await pressText(page, at.x + at.width - 4, at.y + at.height / 2);
  await page.waitForTimeout(100);
  await page.keyboard.press('Escape');
  await page.keyboard.press('ArrowDown');
  const onTable = (await state(page)).selected;
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  const after13 = await cells();
  check('1.7.1: Enter on a chosen table leaves it drawn and types nothing', onTable === 't1' && before13.cells.length === 4 && JSON.stringify(after13.cells) === JSON.stringify(before13.cells) && (await state(page)).typing === null, {onTable, before13, after13, state: await state(page)});
  await page.close();

  // 1.11.0 round 3 (owner review 2026-12-11), by real presses.
  // R3-1: the empty page's start line becomes just a paragraph where it stands.
  page = await open({source: {...DOCUMENT, root: {id: 'root', type: 'layout.page', slots: {default: []}}}, ready: '#editor .sf-editor-empty[data-sf-editor-start="page"]'});
  const startLine = page.locator('#editor .sf-editor-empty[data-sf-editor-start="page"]').first();
  const lineBox = await startLine.boundingBox();
  await page.mouse.click(lineBox.x + 20, lineBox.y + lineBox.height / 2);
  await page.waitForTimeout(250);
  await page.keyboard.type('Hi');
  await page.waitForTimeout(150);
  now = await doc(page);
  const started = (now?.root?.slots?.default ?? []).map((node) => node.type);
  check('R3-1: the start line types into a plain paragraph on the page, no section added', JSON.stringify(started) === '["content.paragraph"]' && textOf(now.root.slots.default[0]) === 'Hi', started);
  await page.close();

  page = await open();
  // R3-2, R3-7, R3-8: the gear's sheet is opaque, the three buttons stand at one level, no class lines.
  await page.evaluate(() => document.getElementById('editor').choose('p1'));
  await page.waitForTimeout(250);
  const level = await page.evaluate(() => {
    const top = (selector) => document.querySelector(selector)?.getBoundingClientRect().top ?? null;
    return {plus: top('#editor .sf-editor-gutter .sf-editor-plus button'), grip: top('#editor .sf-editor-gutter .sf-editor-grip button'), gear: top('#editor .sf-editor-gear button')};
  });
  check('R3-7: +, the grip and the gear stand at one level', level.plus !== null && level.gear !== null && Math.abs(level.plus - level.gear) <= 1 && Math.abs(level.grip - level.gear) <= 1, level);
  const gearAt = await page.locator('#editor .sf-editor-gear button').boundingBox();
  await page.mouse.move(gearAt.x + gearAt.width / 2, gearAt.y + gearAt.height / 2);
  await page.waitForTimeout(200);
  const plate = await page.evaluate(() => getComputedStyle(document.querySelector('#editor .sf-editor-gear button')).backgroundColor);
  check('R3-7: no plate under the gear on hover', /rgba\(\d+, \d+, \d+, 0\)|transparent/u.test(plate), plate);
  await page.evaluate(() => document.getElementById('editor').choose('s1'));
  await page.waitForTimeout(200);
  await page.locator('#editor .sf-editor-gear button').click();
  await page.waitForTimeout(250);
  const sheet = await page.evaluate(() => {
    const quick = document.querySelector('#editor .sf-editor-quick');
    const cut = [...(quick?.querySelectorAll('.sf-editor-field-label') ?? [])].filter((label) => label.scrollWidth > label.clientWidth + 1).map((label) => label.textContent.trim());
    return {background: quick ? getComputedStyle(quick).backgroundColor : null, classes: quick?.querySelectorAll('.sf-editor-utility').length ?? -1, text: quick?.textContent ?? '', cut, labels: quick?.querySelectorAll('.sf-editor-field-label').length ?? 0};
  });
  check('round 4: the gear\'s field labels read whole, none cut', sheet.labels > 0 && sheet.cut.length === 0, sheet.cut);
  check('R3-2: the gear\'s sheet is opaque, so the frame never shows through', sheet.background !== null && !/rgba\(\d+, \d+, \d+, 0\)|transparent/u.test(sheet.background), sheet.background);
  check('R3-8: no Framework class lines for an author', sheet.classes === 0 && !/SIMAI Framework/u.test(sheet.text), sheet);
  // R3-3: «All settings» opens the docked right panel even when it was closed, on Parameters.
  await page.evaluate(() => {
    const editor = document.getElementById('editor');
    if (!editor.closedPanels?.right) editor.togglePanels('right');
  });
  await page.waitForTimeout(200);
  const quickOpen = await page.locator('#editor .sf-editor-quick').count();
  if (!quickOpen) {
    await page.locator('#editor .sf-editor-gear button').click();
    await page.waitForTimeout(250);
  }
  await page.locator('#editor .sf-editor-quick-all button, #editor .sf-editor-quick-all').first().click();
  await page.waitForTimeout(400);
  const panel = await page.evaluate(() => {
    const right = document.querySelector('#editor .sf-editor-right');
    const rect = right?.getBoundingClientRect();
    const tabs = [...(right?.querySelector('.sf-editor-right-tabs')?.items ?? [])].map((entry) => entry.id);
    return {shown: Boolean(rect && rect.width > 0 && getComputedStyle(right).visibility !== 'hidden'), closed: document.getElementById('editor').closedPanels?.right ?? null,
      fields: right?.querySelectorAll('.sf-editor-field').length ?? 0, classes: right?.querySelectorAll('.sf-editor-utility, .sf-editor-sets, .sf-editor-modifiers').length ?? -1, tabs};
  });
  check('R3-3: «All settings» opens the closed right panel with the block\'s fields', panel.shown && panel.closed === false && panel.fields > 0, panel);
  check('R3-8: the panel shows no classes, sets card, classes field or JSON and HTML tabs to an author', panel.classes === 0 && !panel.tabs.includes('json') && !panel.tabs.includes('html'), panel);
  // R3-6: the phone preview stands on the same white sheet, its content off the edge.
  await page.evaluate(() => { const editor = document.getElementById('editor'); editor.setScreen('phone'); editor.redraw?.(); editor.refresh?.(); });
  await page.waitForTimeout(400);
  const device = await page.evaluate(() => {
    const canvas = document.querySelector('#editor .sf-editor-canvas');
    const frame = document.querySelector('#editor .sf-editor-frame');
    const p = document.querySelector('#editor [data-sf-composition-id="p1"]');
    return {screen: frame?.dataset.screen, canvas: getComputedStyle(canvas).backgroundColor, frame: getComputedStyle(frame).backgroundColor, edge: parseFloat(getComputedStyle(frame).outlineWidth), edgeStyle: getComputedStyle(frame).outlineStyle,
      inset: p ? p.getBoundingClientRect().left - frame.getBoundingClientRect().left : null};
  });
  check('R3-6: the phone preview is on the same white as the page, its text off the device edge', device.screen === 'phone' && device.canvas === device.frame && device.inset > 4, device);
  check('owner 2026-12-12: no line marks the device edge (it ran over the + buttons)', !(device.edge >= 1) || device.edgeStyle === 'none', device);
  await page.close();

  // 1.12.0 (owner 2026-12-11, remark 4): the arrows go across text blocks while typing.
  page = await open();
  at = await box(page, 'p1');
  await pressText(page, at.x + at.width - 4, at.y + at.height / 2);
  await page.waitForTimeout(100);
  await page.keyboard.press(END);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(150);
  check('↓ on the last line goes into the next text block', (await state(page)).typing === 'p2', await state(page));
  await page.keyboard.type('Z');
  await page.waitForTimeout(150);
  now = await doc(page);
  const zAt = textOf(find(now.root, 'p2')).indexOf('Z');
  check('… with the caret at about the same horizontal place, not at the start', zAt > 10, textOf(find(now.root, 'p2')));
  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(150);
  check('↑ on the first line goes into the text block before', (await state(page)).typing === 'p1', await state(page));
  await page.keyboard.press(HOME);
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(150);
  await page.keyboard.type('!');
  await page.waitForTimeout(150);
  now = await doc(page);
  check('← at a text\'s start goes to the end of the block before', (await state(page)).typing === 'h1' && textOf(find(now.root, 'h1')) === 'Title of the page!', {state: await state(page), h1: textOf(find(now.root, 'h1'))});
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(150);
  await page.keyboard.type('<');
  await page.waitForTimeout(150);
  now = await doc(page);
  check('→ at a text\'s end goes to the start of the block after', (await state(page)).typing === 'p1' && textOf(find(now.root, 'p1')).startsWith('<'), {state: await state(page), p1: textOf(find(now.root, 'p1'))});
  await page.close();

  // 1.12.0 (owner remark 5): an empty picture offers a file; a press opens the picker.
  page = await open();
  const pictureId = await page.evaluate(() => {
    const editor = document.getElementById('editor');
    const urls = new Map();
    editor.media = {
      async upload(file) { const ref = `media:probe-${urls.size + 1}`; urls.set(ref, URL.createObjectURL(file)); return {answer: 'applied', data: {ref}}; },
      url: (ref) => urls.get(ref) ?? null,
    };
    const made = editor.model.insert({type: 'content.figure'}, editor.model.placeAfter('p2'));
    editor.redraw();
    return made.id;
  });
  await page.waitForTimeout(400);
  const emptyPicture = page.locator(`#editor [data-sf-editor-media="${pictureId}"]`);
  const pictureWords = (await emptyPicture.textContent())?.trim() ?? '';
  check('an empty picture says to drop a file or press to choose one', /drop an image/iu.test(pictureWords), pictureWords);
  const chooser = page.waitForEvent('filechooser', {timeout: 5000});
  await emptyPicture.click();
  const picker = await chooser;
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  await picker.setFiles({name: 'probe.png', mimeType: 'image/png', buffer: png});
  await page.waitForTimeout(600);
  now = await doc(page);
  const filled = find(now.root, pictureId)?.data?.src ?? '';
  const pictureDrawn = await page.evaluate((id) => document.querySelector(`#editor [data-sf-composition-id="${id}"] img`)?.getAttribute('src') ?? '', pictureId);
  check('the chosen file fills the picture: its reference in the Document, drawn on the canvas', filled === 'media:probe-1' && /^blob:/u.test(pictureDrawn), {filled, pictureDrawn});
  await page.close();

  // 1.12.0 usability pass: a block that draws nothing says so, a file link
  // hides its media reference, a form is never taken for empty; the keys
  // stay on the canvas after a catalogue insert and undo works after the gear.
  page = await open();
  const blanks = await page.evaluate(async () => {
    const editor = document.getElementById('editor');
    const made = {};
    for (const type of ['content.html', 'content.file', 'form.form']) made[type] = editor.model.insert({type}, editor.model.placeAfter('p2')).id;
    // A form as the catalogue gives it: with a field (an sf-input that draws itself).
    editor.model.insert({type: 'form.input'}, {parent: made['form.form'], slot: 'default', index: 0});
    editor.redraw();
    await new Promise((resolve) => setTimeout(resolve, 600));
    const at = (id) => document.querySelector(`#editor [data-sf-composition-id="${id}"]`);
    return {html: at(made['content.html'])?.dataset.sfEditorBlank ?? null, htmlHeight: at(made['content.html'])?.offsetHeight ?? 0,
      file: at(made['content.file'])?.querySelector('.sf-editor-media-empty')?.textContent.trim() ?? null, fileText: at(made['content.file'])?.innerText ?? '',
      form: at(made['form.form'])?.dataset.sfEditorBlank ?? null, formHeight: at(made['form.form'])?.offsetHeight ?? 0};
  });
  check('an empty HTML block says its name and how to fill it, and is seen', /HTML/u.test(blanks.html ?? '') && blanks.htmlHeight >= 16, blanks);
  check('an empty file link says to give the file, not its media reference', Boolean(blanks.file) && !/media:/u.test(blanks.fileText), blanks);
  check('a form with its field is never marked blank', blanks.form === null && blanks.formHeight > 40, blanks);
  await page.close();

  page = await open();
  await page.locator('#editor [data-sf-composition-id="p2"]').click();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  await page.locator('#editor .sf-editor-gutter .sf-editor-plus button').click();
  await page.waitForTimeout(300);
  await page.locator('#editor .sf-editor-pop input').first().fill('Divider');
  await page.waitForTimeout(300);
  await page.locator('#editor .sf-editor-pop .sf-editor-pop-list > li').first().click();
  await page.waitForTimeout(400);
  const afterInsert = await page.evaluate(() => ({focus: document.activeElement?.className?.toString() ?? '', count: (() => { let n = 0; const walk = (node) => { n += 1; for (const list of Object.values(node.slots ?? {})) list.forEach(walk); }; walk(document.getElementById('editor').model.doc.root); return n; })()}));
  check('a block inserted from the catalogue keeps the keys on the canvas', /sf-editor-canvas/u.test(afterInsert.focus), afterInsert);
  // A divider has nothing to set: its gear stays in place, off, saying why (1.13.0, owner remark 10).
  await page.waitForSelector('#editor .sf-editor-gear');
  const dividerGear = await page.evaluate(() => { const gear = document.querySelector('#editor .sf-editor-gear'); return {disabled: Boolean(gear?.disabled || gear?.hasAttribute('disabled')), title: gear?.getAttribute('title') ?? ''}; });
  check('a block with nothing to set keeps its gear, off, its title saying why', dividerGear.disabled && dividerGear.title.length > 0, dividerGear);
  await page.locator('#editor [data-sf-composition-id="p2"]').click();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  await page.locator('#editor .sf-editor-gear button').click();
  await page.waitForTimeout(250);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  await page.keyboard.press(`${MOD}+z`);
  await page.waitForTimeout(300);
  const afterUndo = await page.evaluate(() => (() => { let n = 0; const walk = (node) => { n += 1; for (const list of Object.values(node.slots ?? {})) list.forEach(walk); }; walk(document.getElementById('editor').model.doc.root); return n; })());
  check('undo works with the focus on the chosen block\'s gear', afterUndo === afterInsert.count - 1, {afterInsert, afterUndo});
  await page.close();

  // 1.12.0 owner round (2026-12-12): +, the grip and the gear on the middle
  // of the first line; a paragraph dragged by its grip goes under another,
  // never beside in passing; the arrows go between a table's cells; its
  // empty caption takes no room while the table is not chosen.
  const round = JSON.parse(JSON.stringify(DOCUMENT));
  find(round.root, 'a1').slots.default.push({id: 'p3', type: 'content.paragraph', data: {content: t('Third paragraph of the page')}},
    {id: 't2', type: 'content.table', data: {rows: [[t('Plan'), t('Price')], [t('Basic'), t('10')]]}}, {id: 'p4', type: 'content.paragraph', data: {content: t('After the table')}});
  page = await open({source: round});
  await page.evaluate(() => { const e = document.getElementById('editor'); e.choose('p1'); e.canvasElement.focus(); });
  await page.waitForTimeout(300);
  const firstLine = await page.evaluate(() => {
    const e = document.getElementById('editor');
    const mid = (x) => { const b = x?.getBoundingClientRect(); return b && b.height ? (b.top + b.bottom) / 2 : null; };
    return {text: e.firstLineMiddle(e.blockElement('p1')), plus: mid(e.querySelector('.sf-editor-gutter .sf-icon-button')), gear: mid(e.querySelector('.sf-editor-gear .sf-icon-button'))};
  });
  check('round: +, the grip and the gear on the middle of the first line', Math.abs(firstLine.plus - firstLine.text) < 2.5 && Math.abs(firstLine.gear - firstLine.text) < 2.5, firstLine);
  const caption = await page.evaluate(() => getComputedStyle(document.querySelector('#editor [data-sf-composition-id="t2"] caption')).display);
  check('round: a table\'s empty caption takes no room while the table is not chosen', caption === 'none', caption);
  const grip = await page.evaluate(() => { const b = document.querySelector('#editor .sf-editor-grip .sf-icon-button').getBoundingClientRect(); return {x: b.left + b.width / 2, y: b.top + b.height / 2}; });
  const under = await box(page, 'p3');
  await page.mouse.move(grip.x, grip.y);
  await page.mouse.down();
  const edges = [];
  for (let i = 1; i <= 10; i += 1) {
    await page.mouse.move(grip.x + 30, grip.y + (under.y + under.height - 3 - grip.y) * i / 10, {steps: 2});
    edges.push(await page.evaluate(() => document.querySelector('#editor .sf-editor-drop')?.dataset.edge ?? null));
  }
  await page.mouse.up();
  await page.waitForTimeout(300);
  const order = await page.evaluate(() => document.getElementById('editor').model.node('a1').slots.default.map((node) => node.id));
  check('round: a paragraph dragged by its grip goes under another, never beside in passing', order.indexOf('p1') === order.indexOf('p3') + 1 && !edges.some((edge) => edge === 'start' || edge === 'end'), {order, edges});
  // The test page's root is a locked template (aria-disabled on it, as
  // before this round): the cell is pressed as a person does, by force.
  await page.locator('#editor [data-sf-composition-id="t2"] th').first().click({force: true});
  await page.waitForTimeout(200);
  if (!(await page.evaluate(() => document.activeElement?.dataset?.sfEditorField))) {
    await page.locator('#editor [data-sf-composition-id="t2"] th').first().click({force: true});
    await page.waitForTimeout(200);
  }
  await page.keyboard.press(END);
  await page.keyboard.press('ArrowRight');
  const right = await page.evaluate(() => document.activeElement?.dataset?.sfEditorField);
  await page.keyboard.press('ArrowDown');
  const down = await page.evaluate(() => document.activeElement?.dataset?.sfEditorField);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(200);
  const out = await state(page);
  check('round: → and ↓ go between cells, ↓ from the last row to the block under the table', right === 'rows.0.1' && down === 'rows.1.1' && out.typing === 'p4', {right, down, out});
  await page.close();

  // 1.17.2: the four repairs found on the owner's stand of 1.17.0, and the
  // words of a block type and a storage code the editor does not know.
  {
    let page;
    // A double and a triple press on the start line of an empty page keep the caret.
    const bare = {...DOCUMENT, id: 'bare', root: {id: 'pg', type: 'layout.page', slots: {default: []}}};
    for (const presses of [1, 2, 3]) {
      page = await open({source: bare, ready: '#editor .sf-editor-empty'});
      const start = await page.locator('#editor .sf-editor-empty').first().boundingBox();
      await page.mouse.click(start.x + 60, start.y + start.height - 3, {clickCount: presses});
      await page.waitForTimeout(300);
      await page.keyboard.type('Hello');
      await page.waitForTimeout(200);
      const kept = await page.evaluate(() => { const m = document.getElementById('editor').model; return {typing: m.typing?.id ?? null, texts: m.doc.root.slots.default.map((node) => (node.data?.content ?? []).map((run) => run.value).join(''))}; });
      check(`1.17.2: ${presses} press(es) on an empty page's start line keep the caret and the text`, kept.texts.join('|') === 'Hello' && Boolean(kept.typing), kept);
      await page.close();
    }

    // Cards in a row move left and right, by the side the reader sees; the same cards one under another, up and down.
    const rowCard = (id) => ({id, type: 'content.card', slots: {default: [{id: `${id}p`, type: 'content.paragraph', data: {content: t(id)}}]}});
    const cards = JSON.parse(JSON.stringify(DOCUMENT));
    find(cards.root, 'a1').slots.default.push({id: 'grid', type: 'content.grid', props: {columns: 3}, slots: {default: [rowCard('cd1'), rowCard('cd2'), rowCard('cd3')]}});
    for (const dir of ['ltr', 'rtl']) {
      page = await open({source: cards, dir});
      await page.evaluate(() => { const e = document.getElementById('editor'); e.choose('cd2'); e.canvasElement.focus(); });
      await page.waitForTimeout(400);
      const row = await page.evaluate(() => {
        const e = document.getElementById('editor');
        const rect = (x) => { const b = x.getBoundingClientRect(); return {left: b.left, right: b.right, top: b.top, bottom: b.bottom}; };
        const name = (op) => [...e.querySelectorAll(`.sf-editor-itembar [data-item-op="${op}"], .sf-editor-itembar [data-item-op="${op}"] button`)].map((x) => x.getAttribute('aria-label') || x.title || '').join(' ');
        return {back: name('back'), forward: name('forward'), plus: rect(e.querySelector('.sf-editor-item-append')), last: rect(e.blockElement('cd3')), first: rect(e.blockElement('cd1'))};
      });
      const inRow = Math.abs(row.first.top - row.last.top) < 2;
      const [back, forward] = dir === 'rtl' ? ['right', 'left'] : ['left', 'right'];
      check(`1.17.2 ${dir}: cards in a row are moved ${back} and ${forward}`, inRow && new RegExp(back, 'iu').test(row.back) && new RegExp(forward, 'iu').test(row.forward), row);
      const clear = row.plus.right <= row.last.left || row.plus.left >= row.last.right || row.plus.bottom <= row.last.top || row.plus.top >= row.last.bottom;
      check(`1.17.2 ${dir}: the trailing + stands off the last card`, clear, row);
      // Narrower and narrower, down to no room beside the row.
      const covering = [];
      for (const width of [1180, 1100, 1024, 900, 800]) {
        await page.setViewportSize({width, height: 900});
        await page.waitForTimeout(350);
        const at = await page.evaluate(() => { const e = document.getElementById('editor'); const a = e.querySelector('.sf-editor-item-append'); const p = a?.getBoundingClientRect(); const c = e.blockElement('cd3').getBoundingClientRect(); return !p?.width || a.style.visibility === 'hidden' ? null : {over: p.left < c.right - 0.5 && c.left < p.right - 0.5 && p.top < c.bottom - 0.5 && c.top < p.bottom - 0.5, plus: [p.left, p.top, p.right, p.bottom], card: [c.left, c.top, c.right, c.bottom]}; });
        if (at?.over) covering.push({width, ...at});
      }
      check(`1.17.2 ${dir}: no canvas width puts the trailing + on the last card`, covering.length === 0, covering);
      await page.setViewportSize({width: 1400, height: 900});
      await page.waitForTimeout(350);
      await page.evaluate(() => document.getElementById('editor').canvasElement.focus());
      await page.keyboard.press(dir === 'rtl' ? 'Alt+ArrowLeft' : 'Alt+ArrowRight');
      await page.waitForTimeout(300);
      const moved = childIds(await doc(page), 'grid').join();
      await page.keyboard.press('Alt+ArrowUp');
      await page.waitForTimeout(300);
      const again = childIds(await doc(page), 'grid').join();
      check(`1.17.2 ${dir}: Alt+arrow along the row moves the card, Alt+↑ still does`, moved === 'cd1,cd3,cd2' && again === 'cd1,cd2,cd3', {moved, again});
      await page.close();
    }

    // Alt+← → with the caret in a title are the text's; on the chosen part they move it: a card and a tab.
    const titled = JSON.parse(JSON.stringify(DOCUMENT));
    find(titled.root, 'a1').slots.default.push(
      {id: 'grid', type: 'content.grid', props: {columns: 3}, slots: {default: ['cd1', 'cd2', 'cd3'].map((id) => ({...rowCard(id), data: {title: t('Two words')}}))}},
      {id: 'tabs', type: 'content.tabs', slots: {tabs: ['tb1', 'tb2', 'tb3'].map((id) => ({id, type: 'content.tab', data: {label: 'Two words'}, slots: {default: [{id: `${id}p`, type: 'content.paragraph', data: {content: t(id)}}]}}))}});
    for (const [id, parent, slot] of [['cd2', 'grid', 'default'], ['tb2', 'tabs', 'tabs']]) {
      page = await open({source: titled});
      const order = () => page.evaluate(([parent, slot]) => { const walk = (node) => (node.id === parent ? node : Object.values(node.slots ?? {}).flat().map(walk).find(Boolean)); return walk(document.getElementById('editor').model.doc.root).slots[slot].map((node) => node.id).join(); }, [parent, slot]);
      const before = await order();
      await page.evaluate((id) => { const e = document.getElementById('editor'); e.choose(id); e.canvasElement.focus(); }, id);
      await page.waitForTimeout(300);
      await page.keyboard.press('F2');
      await page.waitForTimeout(300);
      await page.keyboard.press('ArrowRight');
      // Plain Alt+← is also the browser's Back off a Mac: pressed only there.
      if (process.platform === 'darwin') await page.keyboard.press('Alt+ArrowLeft');
      await page.keyboard.press('Alt+Shift+ArrowLeft');
      await page.waitForTimeout(300);
      const typed = {order: await order(), ...(await page.evaluate(() => ({field: document.activeElement?.dataset?.sfEditorField ?? null, picked: String(document.getSelection())})))};
      check(`1.17.2: ${id}, the caret in its title: Alt+Shift+← is the text's`, typed.order === before && Boolean(typed.field) && (process.platform !== 'darwin' || typed.picked.trim().length > 0), typed);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      const chosen = await page.evaluate(() => document.getElementById('editor').model.selected);
      await page.keyboard.press('Alt+ArrowLeft');
      await page.waitForTimeout(300);
      const moved = await order();
      check(`1.17.2: ${id} chosen by Escape: Alt+← moves it`, chosen === id && moved === before.split(',').map((one, at, all) => (at === 0 ? all[1] : at === 1 ? all[0] : one)).join(), {chosen, before, moved});
      await page.close();
    }

    // Parts of a page: a dimmed part's chip never over text, wide or on a phone.
    const mark = (origin, state) => ({'simai:area': {origin, state, locked: false}});
    const levels = JSON.parse(JSON.stringify(DOCUMENT));
    Object.assign(find(levels.root, 'hd'), {extensions: mark('page', 'replaced')});
    Object.assign(find(levels.root, 'mn'), {extensions: mark('page', 'replaced')});
    Object.assign(find(levels.root, 'ft'), {extensions: mark('site', 'inherited')});
    find(levels.root, 'copy').data.content = t('Footer line that runs on as far as the edge of a phone and past it');
    page = await open({source: levels, rights: {template: true}});
    const chips = () => page.evaluate(() => { const e = document.getElementById('editor'); return [...e.querySelectorAll('.sf-editor-locked > .sf-editor-lock-mark')].map((chip) => ({text: chip.textContent.trim(), covered: e.textRects(chip.getBoundingClientRect()).length})); });
    const wideChips = await chips();
    await page.setViewportSize({width: 390, height: 800});
    await page.waitForTimeout(600);
    const phoneChips = await chips();
    check('1.17.2: a dimmed part\'s chip never lies over text, wide or on a phone', wideChips.length > 0 && phoneChips.length > 0 && [...wideChips, ...phoneChips].every((chip) => chip.covered === 0), {wideChips, phoneChips});
    await page.setViewportSize({width: 1400, height: 900});
    await page.waitForTimeout(600);
    check('1.17.2: back on a wide screen the chips stand as before', JSON.stringify(await chips()) === JSON.stringify(wideChips), await chips());
    await page.evaluate(() => { const e = document.getElementById('editor'); const part = e.main.partAt('logo'); if (part && part.id !== e.main.currentPart()?.id) e.switchPart(part.id); });
    await page.waitForTimeout(400);
    await page.evaluate(() => document.getElementById('editor').choose('logo'));
    await page.waitForTimeout(400);
    // Two presses at the end of a line as wide as the canvas go on writing there: nothing of the editor's
    // comes under the second one (the gear did, on its way to 1.17.2). A paragraph: editor-document-port, R3.
    await page.evaluate(() => document.getElementById('editor').choose(null));
    const name = await box(page, 'logo');
    const spot = [name.x + name.width - 4, name.y + name.height / 2];
    for (let i = 0; i < 2; i += 1) { await page.mouse.click(...spot); await page.waitForTimeout(400); }
    const nameEnd = await page.evaluate(([x, y]) => ({typing: document.getElementById('editor').model.typing?.id ?? null, inText: Boolean(document.elementFromPoint(x, y)?.closest('[data-sf-composition-id="logo"]'))}), spot);
    check('1.17.2: two presses at the end of a site header\'s name type in it', nameEnd.typing === 'logo' && nameEnd.inText, nameEnd);
    await page.close();

    // A type and a storage code of the host's own: named plainly, and no warning of a lost word.
    const strange = JSON.parse(JSON.stringify(DOCUMENT));
    find(strange.root, 'a1').slots.default.push({id: 'x1', type: 'shop.promo', data: {}});
    const warned = [];
    page = await open({source: strange});
    page.on('console', (message) => { if (/no word/u.test(message.text())) warned.push(message.text()); });
    const said = await page.evaluate(() => { const e = document.getElementById('editor'); return {type: e.typeLabel('shop.promo'), foreign: e.typeLabel('content.foreign'), own: e.reasonText('host-own-code'), other: e.sfWord('reason-other'), known: e.reasonText('access-denied')}; });
    await page.waitForTimeout(200);
    check('1.17.2: a type and a code the editor does not know are named without a warning', said.type === 'Promo' && Boolean(said.foreign) && said.own === said.other && said.known !== said.other && warned.length === 0, {said, warned});
    await page.close();
  }
} finally {
  if (failures.length) console.error('so far:', JSON.stringify(failures, null, 1));
  await browser.close();
}

if (errors.length) note({case: 'no page errors', got: errors.slice(0, 5)});
if (failures.length) {
  console.error(JSON.stringify(failures, null, 1));
  process.exit(1);
}
console.log('editor flows: every check passed');
