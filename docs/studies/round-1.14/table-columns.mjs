// 1.14.0: a table's align in the bar and widths in the panel, per column.
import {chromium, firefox, webkit} from 'playwright';
const URL = `${process.env.STAND_URL}/frame.html?s=long`;
const props = (p) => p.evaluate(() => JSON.stringify(document.querySelector('sf-editor').model.node('m24').props ?? {}));
for (const [name, engine] of Object.entries({chromium, firefox, webkit})) for (const dir of ['ltr', 'rtl']) {
  const b = await engine.launch(); const p = await (await b.newContext({viewport: {width: 1440, height: 900}, ignoreHTTPSErrors: true})).newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (/no word/i.test(m.text())) errors.push(m.text().slice(0, 80)); });
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload();
  const cell = (r, c) => `sf-editor [data-sf-editor-owner="m24"][data-sf-editor-field="rows.${r}.${c}"]`;
  await p.waitForSelector(cell(0, 1)); await p.waitForTimeout(400);
  if (dir === 'rtl') { await p.evaluate(() => { document.documentElement.dir = 'rtl'; }); await p.waitForTimeout(200); }
  const r = {engine: name, dir};
  await p.locator(cell(0, 1)).scrollIntoViewIfNeeded(); await p.click(cell(0, 1)); await p.waitForTimeout(300); if (!(await p.evaluate(() => document.querySelector("sf-editor").fieldFocus))) { await p.click(cell(0, 1)); await p.waitForTimeout(300); }
  r.alignButtons = await p.evaluate(() => [...document.querySelectorAll('.sf-editor-tablebar sf-button-icon[icon^="format_align"]')].map((x) => `${x.getAttribute('aria-pressed')}:${x.getAttribute('icon')}:${x.getAttribute('aria-label')}`));
  await p.click(`.sf-editor-tablebar sf-button-icon[icon="format_align_${dir === 'rtl' ? 'left' : 'right'}"] button`); await p.waitForTimeout(300);
  r.afterEnd = await props(p);
  r.caretInCell = await p.evaluate(() => document.activeElement?.closest?.('[data-sf-editor-field]')?.dataset.sfEditorField ?? document.activeElement?.tagName);
  r.cellClass = await p.evaluate(() => { const c = document.querySelector('sf-editor [data-sf-editor-owner="m24"][data-sf-editor-field="rows.1.1"]'); return (c?.closest('td,th') ?? c)?.className; });
  r.status = await p.evaluate(() => document.querySelector('sf-editor .sf-editor-live')?.textContent.trim());
  r.pressedNow = await p.evaluate(() => document.querySelector('.sf-editor-tablebar [aria-pressed="true"]')?.getAttribute('icon'));
  await p.click('.sf-editor-tablebar sf-button-icon[icon="add_column_right"] button'); await p.waitForTimeout(300);
  r.afterAddColumn = await props(p);
  // the settings panel: widths
  r.widthInputs = await p.evaluate(() => document.querySelectorAll('.sf-editor-columns-field sf-input').length);
  r.placeholders = await p.evaluate(() => [...document.querySelectorAll('.sf-editor-columns-field sf-input')].map((x) => x.getAttribute('placeholder')).join(','));
  const first = p.locator('.sf-editor-columns-field sf-input input').first();
  if (await first.count()) { await first.fill('70'); await first.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Tab'); await p.waitForTimeout(300); }
  r.afterWidth = await props(p);
  r.reset = await p.evaluate(() => Boolean(document.querySelector('.sf-editor-columns-field .sf-editor-reset')));
  r.gearHasColumns = await p.evaluate(() => [...document.querySelectorAll('.sf-editor-quick [data-key]')].map((x) => x.dataset.key).filter((k) => k === 'align' || k === 'widths'));
  r.valid = await p.evaluate(() => document.querySelector('sf-editor').model.validate?.()?.valid ?? document.querySelector('sf-editor').main?.valid);
  r.errors = errors; console.log(JSON.stringify(r)); await b.close();
}
