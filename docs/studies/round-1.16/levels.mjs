// sf-editor 1.16.0, simai.document-port 1.1.0 origin levels, on the stand's
// scenario `levels` in three engines: the parts menu shows the rights before
// anything opens, «Изменить шапку» opens the site header at the site (the
// reach warning), typing there saves at the site while the page keeps its
// revision, leaving draws the page again, «Заменить только для этой
// страницы» copies the footer into the page, and the two other choices
// (no rights on the site; a theme preset) say why and show the safe link.
//   STAND=scenarios-1160 node docs/studies/round-1.16/levels.mjs > levels.jsonl
import {chromium, firefox, webkit} from 'playwright';

const BASE = `https://ui-editor.test/${process.env.STAND || 'scenarios-1160'}/frame.html?s=levels`;
const editor = 'sf-editor';
const menu = (p) => p.evaluate(() => (document.querySelector('sf-editor .sf-editor-menu')?.entries ?? []).map((e) => `${e.text}${e.disabled ? ' (off: ' + e.caption + ')' : e.caption ? ' (' + e.caption + ')' : ''}${e.current ? ' *' : ''}`));
const live = (p) => p.evaluate(() => document.querySelector('sf-editor .sf-editor-live')?.textContent.trim() ?? '');
const state = (p) => p.evaluate(() => {
  const e = document.querySelector('sf-editor');
  const store = JSON.parse(localStorage.getItem(`sf-editor-stand:levels:${new URLSearchParams(location.search).get('opt') ?? ''}`) ?? 'null');
  return {part: e.main.currentPart()?.name, page: e.documentSession.revision, site: store?.site.revision, level: e.levelPart ? e.levelPart.session.revision : null,
    badge: document.querySelector('sf-editor .sf-editor-badge')?.textContent ?? null, pageAreas: store?.page.values.ru.root.slots.regions.map((r) => r.props.name),
    siteHeader: store?.site.values.ru.root.slots.regions.find((r) => r.props.name === 'header')?.slots.default.map((n) => n.data.content.map((t) => t.value).join(''))};
});

for (const [name, engine] of Object.entries({chromium, firefox, webkit})) for (const option of ['', 'reader', 'preset']) {
  const browser = await engine.launch();
  const page = await (await browser.newContext({viewport: {width: 1440, height: 900}, ignoreHTTPSErrors: true})).newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error' || /no word/i.test(message.text())) errors.push(message.text().slice(0, 120)); });
  await page.goto(`${BASE}${option ? `&opt=${option}` : ''}`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector(`${editor} .sf-editor-page`);
  await page.waitForTimeout(600);
  const r = {engine: name, option};
  r.switch = await page.evaluate(() => document.querySelector('sf-editor .sf-editor-part-switch')?.getAttribute('text') ?? null);
  await page.click(`${editor} .sf-editor-part-switch button`);
  await page.waitForTimeout(300);
  r.menu = await menu(page);
  await page.keyboard.press('Escape');
  // A press on the site's header: opened at the site, or refused with the reason.
  await page.click(`${editor} [data-sf-composition-id="phone"]`);
  await page.waitForTimeout(700);
  r.open = {...await state(page), said: await live(page)};
  if (option === '') {
    // The part is open: a press chooses the line, Enter goes into its text (as the key line says).
    await page.click(`${editor} [data-sf-composition-id="phone"]`);
    await page.waitForTimeout(300);
    if (!await page.evaluate(() => document.querySelector('sf-editor').model.typing)) await page.keyboard.press('Enter');
    await page.keyboard.press('End');
    await page.keyboard.type(' · пн–пт');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1500);
    r.typed = await state(page);
    await page.evaluate(() => { const e = document.querySelector('sf-editor'); e.switchPart(e.main.parts().find((p) => p.name === 'main').id); });
    await page.waitForTimeout(800);
    r.left = {...await state(page), header: await page.evaluate(() => document.querySelector('sf-editor [data-sf-composition-id="phone"]')?.textContent.trim())};
    await page.click(`${editor} .sf-editor-part-switch button`);
    await page.waitForTimeout(300);
    await page.evaluate(() => { const m = document.querySelector('sf-editor .sf-editor-menu'); const at = m.entries.findIndex((e) => e.id.startsWith('replace:') && e.caption.includes('Подвал')); m.querySelectorAll('[role="menuitem"]')[at]?.click(); });
    await page.waitForTimeout(1200);
    r.replaced = {...await state(page), said: await live(page)};
  } else {
    await page.evaluate(() => document.querySelector('sf-editor').choose('phone'));
    await page.waitForTimeout(400);
    r.panel = await page.evaluate(() => ({note: document.querySelector('sf-editor .sf-editor-locked-note')?.textContent.trim(),
      buttons: [...document.querySelectorAll('sf-editor .sf-editor-right sf-button')].map((b) => b.getAttribute('text')).filter((t) => /Заменить|Изменить/.test(t ?? '')),
      links: [...document.querySelectorAll('sf-editor .sf-editor-right a')].map((a) => a.getAttribute('href'))}));
  }
  if (name === 'chromium') await page.screenshot({path: new URL(`levels${option ? `-${option}` : ''}.png`, import.meta.url).pathname});
  r.errors = errors;
  console.log(JSON.stringify(r));
  await browser.close();
}
