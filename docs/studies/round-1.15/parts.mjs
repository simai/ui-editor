// 1.15.0: a page from parts, one part edited at a time.
import {chromium, firefox, webkit} from 'playwright';
const URL = `${process.env.STAND_URL}/frame.html?s=long`;
const t = (value) => [{type: 'text', value}];
const doc = (marks) => ({schema: 'simai.composition.document', schema_version: 1, id: 'parts', profile: 'ui-layout', locale: 'ru',
  root: {id: 'regs', type: 'layout.regions', slots: {regions: [
    {id: 'hd', type: 'layout.region', props: {name: 'header', landmark: 'banner'}, ...(marks ? {extensions: {'simai:area': {origin: 'site', state: 'inherited', locked: false}}} : {}), slots: {default: [{id: 'logo', type: 'content.paragraph', data: {content: t('Школа «Сигма»')}}]}},
    ...(marks ? [{id: 'nv', type: 'layout.region', props: {name: 'nav', landmark: 'navigation'}, extensions: {'simai:area': {origin: 'section', state: 'inherited', locked: true}}, slots: {default: [{id: 'menu', type: 'content.paragraph', data: {content: t('Все курсы')}}]}}] : []),
    {id: 'mn', type: 'layout.region', props: {name: 'main', landmark: 'main'}, ...(marks ? {extensions: {'simai:area': {origin: 'page', state: 'replaced', locked: false}}} : {}), slots: {default: [
      {id: 's1', type: 'layout.section', slots: {default: [{id: 'a1', type: 'layout.area', slots: {default: [
        {id: 'h1', type: 'content.heading', data: {level: 1, content: t('Летний интенсив')}},
        {id: 'p1', type: 'content.paragraph', data: {content: t('Три недели занятий.')}}]}}]}}]}},
    {id: 'ft', type: 'layout.region', props: {name: 'footer', landmark: 'contentinfo'}, ...(marks ? {extensions: {'simai:area': {origin: 'page', state: 'replaced', locked: false}}} : {}), slots: {default: [{id: 'copy', type: 'content.paragraph', data: {content: t('© Сигма')}}]}},
  ]}}});
const chips = (p) => p.evaluate(() => [...document.querySelectorAll('sf-editor .sf-editor-page .sf-editor-lock-mark')].map((m) => `${m.parentElement.getAttribute('data-sf-composition-id')}:${m.textContent.trim()}`));
const sw = (p) => p.evaluate(() => document.querySelector('sf-editor .sf-editor-part-switch')?.getAttribute('text') ?? null);
for (const [name, engine] of Object.entries({chromium, firefox, webkit})) for (const marks of [false, true]) {
  const b = await engine.launch(); const p = await (await b.newContext({viewport: {width: 1440, height: 900}, ignoreHTTPSErrors: true})).newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (/no word/i.test(m.text())) errors.push(m.text().slice(0, 100)); });
  await p.goto(URL); await p.waitForSelector('sf-editor .sf-editor-page'); await p.waitForTimeout(500);
  await p.evaluate((d) => { const e = document.querySelector('sf-editor'); e.rights = {layout: true, template: true, builder: false}; e.document = d; }, doc(marks));
  await p.waitForTimeout(600);
  const r = {engine: name, marks};
  const changes = [];
  await p.evaluate(() => { window.__ch = []; document.querySelector('sf-editor').addEventListener('change', (e) => window.__ch.push({scope: e.detail?.scope, part: e.detail?.part, reason: e.detail?.reason})); });
  r.switch0 = await sw(p); r.chips0 = await chips(p);
  r.locks0 = await p.evaluate(() => Object.fromEntries(['logo', 'menu', 'p1', 'copy'].map((id) => [id, document.querySelector('sf-editor').model.lockOf(id)])));
  // the menu of parts
  await p.click('sf-editor .sf-editor-part-switch button'); await p.waitForTimeout(300);
  r.menu = await p.evaluate(() => (document.querySelector('sf-editor .sf-editor-menu')?.entries ?? []).map((e) => `${e.text}${e.disabled ? ' (off: ' + e.caption + ')' : e.caption ? ' (' + e.caption + ')' : ''}${e.current ? ' *' : ''}`));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  // a press on the footer makes it the part
  await p.locator('sf-editor [data-sf-composition-id="copy"]').scrollIntoViewIfNeeded();
  await p.click('sf-editor [data-sf-composition-id="copy"]'); await p.waitForTimeout(500);
  r.afterPress = {part: await p.evaluate(() => document.querySelector('sf-editor').main.currentPart()?.id), switch: await sw(p), status: await p.evaluate(() => document.querySelector('sf-editor .sf-editor-live')?.textContent.trim()), selected: await p.evaluate(() => document.querySelector('sf-editor').model.selected)};
  r.chips1 = await chips(p);
  r.badge = await p.evaluate(() => document.querySelector('sf-editor .sf-editor-bar .sf-editor-badge')?.textContent ?? null);
  // type in the footer
  await p.click('sf-editor [data-sf-composition-id="copy"]'); await p.waitForTimeout(300);
  await p.keyboard.press('End'); await p.keyboard.type(' 2027'); await p.waitForTimeout(900);
  r.copy = await p.evaluate(() => JSON.stringify(document.querySelector('sf-editor').model.node('copy').data.content));
  r.changes = await p.evaluate(() => window.__ch.filter((c) => c.reason !== 'select').slice(-2));
  // the panel of a block of another part offers the switch: choose p1 through the model
  await p.evaluate(() => { const e = document.querySelector('sf-editor'); e.choose('p1'); });
  await p.waitForTimeout(400);
  r.panelButton = await p.evaluate(() => [...document.querySelectorAll('sf-editor .sf-editor-right sf-button')].map((x) => x.getAttribute('text')).filter((x) => /Изменить|Edit/.test(x ?? '')));
  r.panelSub = await p.evaluate(() => document.querySelector('sf-editor .sf-editor-right .sf-editor-panel-sub')?.textContent.trim() ?? null);
  // a press on the site's header (marks) says why and does not switch
  await p.click('sf-editor [data-sf-composition-id="logo"]'); await p.waitForTimeout(400);
  r.headerPress = {part: await p.evaluate(() => document.querySelector('sf-editor').main.currentPart()?.id), note: await p.evaluate(() => document.querySelector('sf-editor .sf-editor-lock-note, sf-editor .sf-editor-locked-note')?.textContent.trim() ?? null)};
  r.errors = errors; console.log(JSON.stringify(r)); await b.close();
}
