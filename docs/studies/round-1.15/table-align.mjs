// 1.15.0 (desk B1, owner decision C211): the table bar's column alignment is one
// icon-only sf-segmented. The console is screened for any warning or error, not
// only missing words: the run fails on any.
import {chromium, firefox, webkit} from 'playwright';
const URL = `${process.env.STAND_URL}/frame.html?s=long`;
const props = (p) => p.evaluate(() => JSON.stringify(document.querySelector('sf-editor').model.node('m24').props ?? {}));
let bad = 0;
for (const [name, engine] of Object.entries({chromium, firefox, webkit})) for (const dir of ['ltr', 'rtl']) {
  const b = await engine.launch(); const p = await (await b.newContext({viewport: {width: 1440, height: 900}, ignoreHTTPSErrors: true})).newPage();
  // A fresh context starts with empty storage, so one load: a reload would cut the
  // first one and the engines warn about what it was still fetching.
  const console_ = []; p.on('pageerror', (e) => console_.push(`pageerror: ${e.message.slice(0, 160)}`));
  p.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') console_.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
  await p.goto(URL);
  const cell = (r, c) => `sf-editor [data-sf-editor-owner="m24"][data-sf-editor-field="rows.${r}.${c}"]`;
  await p.waitForSelector(cell(0, 1)); await p.waitForTimeout(400);
  if (dir === 'rtl') { await p.evaluate(() => { document.documentElement.dir = 'rtl'; }); await p.waitForTimeout(200); }
  const r = {engine: name, dir};
  await p.locator(cell(0, 1)).scrollIntoViewIfNeeded(); await p.click(cell(0, 1)); await p.waitForTimeout(300); if (!(await p.evaluate(() => document.querySelector('sf-editor').fieldFocus))) { await p.click(cell(0, 1)); await p.waitForTimeout(300); }
  await p.waitForSelector('.sf-editor-tablebar:not([hidden])'); await p.waitForTimeout(600);
  r.drawn = await p.evaluate(() => Boolean(document.querySelector('.sf-editor-tablebar-align button')));
  const seg = () => p.evaluate(() => { const s = document.querySelector('.sf-editor-tablebar-align'); return {label: s?.getAttribute('aria-label'), value: s?.value, segments: [...(s?.querySelectorAll('button') ?? [])].map((x) => `${x.getAttribute('aria-checked') ?? x.getAttribute('aria-pressed') ?? x.getAttribute('aria-selected')}:${x.textContent.trim()}`), handPressed: document.querySelectorAll('.sf-editor-tablebar sf-button-icon[aria-pressed]').length}; });
  r.before = await seg();
  const end = dir === 'rtl' ? 'left' : 'right';
  const word = await p.evaluate((side) => document.querySelector('sf-editor').sfWord(`table-align-${side}`), end);
  if (r.drawn) await p.locator('.sf-editor-tablebar-align button', {hasText: word}).click(); else await p.click(`.sf-editor-tablebar sf-button-icon[icon="format_align_${end}"] button`);
  await p.waitForTimeout(400);
  r.afterEnd = await props(p);
  r.seg = await seg();
  r.caretInCell = await p.evaluate(() => document.activeElement?.closest?.('[data-sf-editor-field]')?.dataset.sfEditorField ?? document.activeElement?.tagName);
  r.status = await p.evaluate(() => document.querySelector('sf-editor .sf-editor-live')?.textContent.trim());
  await p.evaluate(() => document.querySelector('sf-editor').history('undo')); await p.waitForTimeout(300);
  r.afterUndo = await props(p);
  r.console = console_;
  const ok = r.drawn && r.before.handPressed === 0 && r.before.segments.length === 3 && /"align":\[[^\]]*"end"/.test(r.afterEnd) && r.caretInCell === 'rows.0.1' && !/"end"/.test(r.afterUndo) && console_.length === 0;
  r.ok = ok; if (!ok) bad++;
  console.log(JSON.stringify(r)); await b.close();
}
process.exit(bad ? 1 : 0);
