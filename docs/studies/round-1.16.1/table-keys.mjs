// 1.16.1: the table bar reached by keyboard (desk note 1 on 1.15.0 round 2).
// Shift+F10 or the menu key from a cell, a toolbar stop, Escape back to the caret.
// Round 2: Escape after an alignment change by keys keeps the caret (desk B1).
// Fails on any console warning or error.
import {chromium, firefox, webkit} from 'playwright';
const URL = `${process.env.STAND_URL}/frame.html?s=long`;
let bad = 0;
for (const [name, engine] of Object.entries({chromium, firefox, webkit})) for (const dir of ['ltr', 'rtl']) {
  const b = await engine.launch(); const p = await (await b.newContext({viewport: {width: 1440, height: 900}, ignoreHTTPSErrors: true})).newPage();
  const console_ = []; p.on('pageerror', (e) => console_.push(`pageerror: ${e.message.slice(0, 160)}`));
  p.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') console_.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
  await p.goto(URL);
  const cell = (r, c) => `sf-editor [data-sf-editor-owner="m24"][data-sf-editor-field="rows.${r}.${c}"]`;
  await p.waitForSelector(cell(0, 1)); await p.waitForTimeout(400);
  if (dir === 'rtl') { await p.evaluate(() => { document.documentElement.dir = 'rtl'; }); await p.waitForTimeout(200); }
  await p.locator(cell(0, 1)).scrollIntoViewIfNeeded(); await p.click(cell(0, 1)); await p.waitForTimeout(300);
  if (!(await p.evaluate(() => document.querySelector('sf-editor').fieldFocus))) { await p.click(cell(0, 1)); await p.waitForTimeout(300); }
  await p.waitForSelector('.sf-editor-tablebar:not([hidden])');
  await p.keyboard.press('End'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft');
  const caret = () => p.evaluate(() => { const s = getSelection(); const f = document.activeElement?.closest?.('[data-sf-editor-field]'); return f ? `${f.dataset.sfEditorField}@${s.anchorOffset}` : `(${document.activeElement?.tagName})`; });
  const at = () => p.evaluate(() => { const a = document.activeElement; return a?.closest('.sf-editor-tablebar-align') ? 'align' : a?.closest('.sf-editor-tablebar') ? `bar:${a.closest('sf-button-icon')?.getAttribute('aria-label')}` : a?.closest?.('[data-sf-editor-field]') ? `cell:${a.closest('[data-sf-editor-field]').dataset.sfEditorField}` : `(${a?.tagName})`; });
  const r = {engine: name, dir, caretBefore: await caret()};
  const rows = () => p.evaluate(() => (document.querySelector('sf-editor').model.valueAt('m24', 'rows') ?? []).length);
  const rowsBefore = await rows();
  await p.keyboard.press('Shift+F10'); r.shiftF10 = await at();
  const next = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  await p.keyboard.press(next); r.next = await at();
  await p.keyboard.press('End'); r.end = await at();
  await p.keyboard.press('Home'); r.home = await at();
  await p.keyboard.press('Tab'); r.tab = await at();
  await p.keyboard.press('Shift+Tab'); r.shiftTab = await at();
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); r.escape = await at(); r.caretAfter = await caret();
  r.barShown = await p.evaluate(() => !document.querySelector('.sf-editor-tablebar')?.hidden);
  // Round 2 (desk return B1): change the column's alignment by keys, then
  // Escape: the caret is where it stood and the next letter lands there.
  const [cr, cc] = r.caretBefore.split('@')[0].split('.').slice(1);
  const text = () => p.evaluate((sel) => document.querySelector(sel)?.textContent ?? '', cell(cr, cc));
  const align = () => p.evaluate(() => JSON.stringify(document.querySelector('sf-editor').model.node('m24').props?.align ?? null));
  const textBefore = await text(); const alignBefore = await align();
  await p.keyboard.press('Shift+F10'); await p.keyboard.press('Tab'); await p.keyboard.press(next); await p.waitForTimeout(300);
  r.alignChanged = (await align()) !== alignBefore;
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  r.alignEscape = await at(); r.alignCaret = await caret();
  await p.keyboard.type('Ж'); await p.waitForTimeout(150);
  const k = Number(r.caretBefore.split('@')[1]);
  r.typed = await text(); r.typedWhere = r.typed === textBefore.slice(0, k) + 'Ж' + textBefore.slice(k);
  await p.keyboard.press('Backspace'); await p.waitForTimeout(150);
  await p.keyboard.press('Shift+F10'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  r.rowsAdded = (await rows()) - rowsBefore; r.afterAction = await at();
  await p.evaluate(() => document.querySelector('sf-editor').history('undo')); await p.waitForTimeout(300);
  r.rowsAfterUndo = (await rows()) - rowsBefore;
  r.console = console_;
  const first = /Строка выше|Row above/;
  r.ok = first.test(r.shiftF10) && /Строка ниже|Row below/.test(r.next) && r.end.startsWith('bar:') && r.end !== r.next && first.test(r.home)
    && r.tab === 'align' && r.shiftTab.startsWith('bar:') && r.escape === `cell:${r.caretBefore.split('@')[0]}` && r.caretAfter === r.caretBefore && r.barShown
    && r.rowsAdded === 1 && r.alignChanged && r.alignEscape === r.escape && r.alignCaret === r.caretBefore && r.typedWhere && r.afterAction.startsWith('cell:') && r.rowsAfterUndo === 0 && console_.length === 0;
  if (!r.ok) bad++;
  console.log(JSON.stringify(r)); await b.close();
}
process.exit(bad ? 1 : 0);
