// 1.16.5 (desk note N5 on 1.16.4): a range in a table cell that begins
// exactly where a bold run begins is put back by Escape from the table bar
// beginning in the run, so a letter typed over it is bold. The cell is served
// as «Рас» + **шир** + «енный» (the desk's mixed cell); the range is made by
// keys forward (3>5, 3>6) and backward (5>3, 6>3), with the alignment kept and
// changed. A caret at the boundary (3>3) is checked too: it stays in the plain
// run before, as it did. Fails on any console warning or error.
//   STAND_URL=<the stand's origin>/scenarios-1165 node docs/studies/round-1.16.5/bold-start.mjs > bold-start.jsonl
import {chromium, firefox, webkit} from 'playwright';
const URL = `${process.env.STAND_URL}/frame.html?s=long`;
const CASES = [[3, 5], [3, 6], [5, 3], [6, 3], [3, 3]];
let bad = 0;
for (const [name, engine] of Object.entries({chromium, firefox, webkit})) for (const [a, f] of CASES) for (const change of [false, true]) {
  const b = await engine.launch(); const ctx = await b.newContext({viewport: {width: 1440, height: 900}, ignoreHTTPSErrors: true});
  // The stand's long page is built from documents.js; the cell is served with a bold run.
  await ctx.route('**/documents.js', async (route) => {
    // Asked uncompressed: Firefox hands the route a zstd body as it came.
    const res = await route.fetch({headers: {...route.request().headers(), 'accept-encoding': 'identity'}}); const text = new TextDecoder('utf-8').decode(await res.body());
    const body = text.replace(/\{\s*"type": "text",\s*"value": "Расширенный"\s*\}/u,
      '{"type": "text", "value": "Рас"}, {"type": "text", "value": "шир", "marks": ["strong"]}, {"type": "text", "value": "енный"}');
    await route.fulfill({response: res, body: Buffer.from(body, 'utf-8'), headers: {'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store'}});
  });
  const p = await ctx.newPage();
  const console_ = []; p.on('pageerror', (e) => console_.push(`pageerror: ${e.message.slice(0, 160)}`));
  p.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') console_.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
  await p.goto(URL);
  const cell = `sf-editor [data-sf-editor-owner="m24"][data-sf-editor-field="rows.2.0"]`;
  await p.waitForSelector(cell); await p.waitForTimeout(400);
  const r = {engine: name, range: `${a}>${f}`, change, served: await p.evaluate((c) => document.querySelector(c).innerHTML, cell)};
  await p.locator(cell).scrollIntoViewIfNeeded(); await p.click(cell); await p.waitForTimeout(300);
  if (!(await p.evaluate(() => document.querySelector('sf-editor').fieldFocus))) { await p.click(cell); await p.waitForTimeout(300); }
  await p.waitForSelector('.sf-editor-tablebar:not([hidden])');
  // From the end of «Расширенный» (11 letters) back to a: Home and an arrow past the start leave the cell.
  await p.keyboard.press('End'); for (let i = 0; i < 11 - a; i++) await p.keyboard.press('ArrowLeft');
  for (let i = 0; i < Math.abs(f - a); i++) await p.keyboard.press(f > a ? 'Shift+ArrowRight' : 'Shift+ArrowLeft');
  const sel = () => p.evaluate((c) => {
    const e = document.querySelector(c); const s = getSelection(); if (!s.rangeCount || !e.contains(s.anchorNode)) return null;
    const off = (node, offset) => { const r = document.createRange(); r.selectNodeContents(e); r.setEnd(node, offset); return r.toString().length; };
    const start = s.getRangeAt(0).startContainer;
    return {at: `${off(s.anchorNode, s.anchorOffset)}>${off(s.focusNode, s.focusOffset)}`, text: s.toString(), startInBold: Boolean(start.parentElement?.closest('strong,b'))};
  }, cell);
  r.before = await sel();
  await p.keyboard.press('Shift+F10');
  if (change) { await p.keyboard.press('Tab'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); }
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  r.after = await sel();
  await p.keyboard.type('Ж'); await p.waitForTimeout(150);
  r.typed = await p.evaluate((c) => document.querySelector(c).innerHTML, cell);
  const bold = await p.evaluate((c) => [...document.querySelector(c).querySelectorAll('strong,b')].map((n) => n.textContent).join('|'), cell);
  r.console = console_;
  const range = a !== f;
  r.ok = r.before?.at === `${a}>${f}` && r.after?.at === r.before.at && r.after.startInBold === range
    && (range ? bold.includes('Ж') : !bold.includes('Ж')) && console_.length === 0;
  if (!r.ok) bad++;
  console.log(JSON.stringify(r)); await b.close();
}
process.exit(bad ? 1 : 0);
