// 1.16.4 (desk note on 1.16.1 round 2): a range selected in a table cell
// before the table bar is kept on Escape, its direction included, with the
// alignment unchanged and after an alignment change by keys (which redraws
// the cell); a letter then replaces the selected text.
// Fails on any console warning or error.
//   STAND_URL=<the stand's origin>/scenarios-1164 node docs/studies/round-1.16.4/table-selection.mjs > table-selection.jsonl
import {chromium, firefox, webkit} from 'playwright';
const URL = `${process.env.STAND_URL}/frame.html?s=long`;
let bad = 0;
for (const [name, engine] of Object.entries({chromium, firefox, webkit})) for (const dir of ['ltr', 'rtl']) for (const change of [false, true]) {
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
  // Two letters back from the end; right to left, back is the right arrow.
  const back = dir === 'rtl' ? 'Shift+ArrowRight' : 'Shift+ArrowLeft';
  await p.keyboard.press('End'); await p.keyboard.press(back); await p.keyboard.press(back);
  // The selection as the cell's field and text offsets of anchor and focus.
  const sel = () => p.evaluate(() => {
    const s = getSelection(); const f = document.activeElement?.closest?.('[data-sf-editor-field]');
    if (!f || !s.rangeCount) return `(${document.activeElement?.tagName})`;
    const off = (node, offset) => { const r = document.createRange(); r.selectNodeContents(f); r.setEnd(node, offset); return r.toString().length; };
    return `${f.dataset.sfEditorField}:${off(s.anchorNode, s.anchorOffset)}>${off(s.focusNode, s.focusOffset)}:${s.toString()}`;
  });
  const r = {engine: name, dir, change, before: await sel()};
  const field = r.before.split(':')[0];
  const text = () => p.evaluate((f) => document.querySelector(`sf-editor [data-sf-editor-owner="m24"][data-sf-editor-field="${f}"]`)?.textContent ?? '', field);
  const align = () => p.evaluate(() => JSON.stringify(document.querySelector('sf-editor').model.node('m24').props?.align ?? null));
  const textBefore = await text(); const alignBefore = await align();
  await p.keyboard.press('Shift+F10');
  if (change) { await p.keyboard.press('Tab'); await p.keyboard.press(dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'); await p.waitForTimeout(300); }
  r.alignChanged = (await align()) !== alignBefore;
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  r.after = await sel();
  await p.keyboard.type('Ж'); await p.waitForTimeout(150);
  const [, offs, picked] = r.before.split(':');
  const [a, f] = offs.split('>').map(Number); const lo = Math.min(a, f), hi = Math.max(a, f);
  r.typed = await text(); r.replaced = r.typed === textBefore.slice(0, lo) + 'Ж' + textBefore.slice(hi);
  r.console = console_;
  r.ok = picked.length === 2 && r.after === r.before && r.alignChanged === change && r.replaced && console_.length === 0;
  if (!r.ok) bad++;
  console.log(JSON.stringify(r)); await b.close();
}
process.exit(bad ? 1 : 0);
