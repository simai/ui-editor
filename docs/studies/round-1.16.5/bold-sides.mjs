// 1.16.5 round 2 (desk return): the table bar keeps the side of a run
// boundary each end of the selection sat on. The measure is the browser:
// a letter typed after Shift+F10 and Escape (bar unchanged, or after an
// alignment change) must give the same cell as the same letter typed after
// the same selection without the bar. The cell rows.2.0 is served as
// «Рас» + **шир** + «енный», boundaries at 3 and 6. Selections by keys
// (ranges with an end on either boundary, carets on both) and by a real
// mouse drag; 1440 and 390 wide, LTR and RTL page. Fails on any console
// warning or error.
//   STAND_URL=<origin>/scenarios-1165 [ENGINES=chromium,firefox,webkit] node docs/studies/round-1.16.5/bold-sides.mjs > bold-sides.jsonl
import {chromium, firefox, webkit} from 'playwright';
const URL = `${process.env.STAND_URL}/frame.html?s=long`;
const ENGINES = (process.env.ENGINES ?? 'chromium,firefox,webkit').split(',');
const CASES = [
  ...[[3, 5], [5, 3], [1, 3], [3, 1], [3, 6], [6, 3], [4, 6], [6, 4], [6, 8], [8, 6], [3, 3], [6, 6]].map(([a, f]) => ({how: 'keys', a, f})),
  ...[[3, 5], [5, 3], [6, 9], [9, 6], [1, 6], [6, 1]].map(([a, f]) => ({how: 'mouse', a, f})),
];
const cellSel = `sf-editor [data-sf-editor-owner="m24"][data-sf-editor-field="rows.2.0"]`;
let bad = 0;
for (const name of ENGINES) {
  const b = await ({chromium, firefox, webkit})[name].launch();
  for (const width of [1440, 390]) for (const dir of ['ltr', 'rtl']) {
    const ctx = await b.newContext({viewport: {width, height: width > 800 ? 900 : 844}, ignoreHTTPSErrors: true});
    // Asked uncompressed: Firefox hands the route a zstd body as it came.
    await ctx.route('**/documents.js', async (route) => {
      const res = await route.fetch({headers: {...route.request().headers(), 'accept-encoding': 'identity'}});
      const text = new TextDecoder('utf-8').decode(await res.body());
      const body = text.replace(/\{\s*"type": "text",\s*"value": "Расширенный"\s*\}/u,
        '{"type": "text", "value": "Рас"}, {"type": "text", "value": "шир", "marks": ["strong"]}, {"type": "text", "value": "енный"}');
      await route.fulfill({status: 200, body: Buffer.from(body, 'utf-8'), headers: {'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store'}});
    });
    const p = await ctx.newPage();
    let log = []; p.on('pageerror', (e) => log.push(`pageerror: ${e.message.slice(0, 160)}`));
    p.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') log.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
    const sel = () => p.evaluate((c) => {
      const e = document.querySelector(c); const s = getSelection(); if (!e || !s.rangeCount || !e.contains(s.anchorNode)) return null;
      const off = (node, offset) => { const r = document.createRange(); r.selectNodeContents(e); r.setEnd(node, offset); return r.toString().length; };
      const side = (node, offset) => (node.nodeType === 3 ? (offset === 0 ? 'start' : offset === node.length ? 'end' : 'mid') : `el${offset}`) + (node.parentElement?.closest('strong') ? ':b' : '');
      return {at: `${off(s.anchorNode, s.anchorOffset)}>${off(s.focusNode, s.focusOffset)}`, nodes: `${side(s.anchorNode, s.anchorOffset)}>${side(s.focusNode, s.focusOffset)}`};
    }, cellSel);
    // One run: the same selection, then the bar or not, then a letter.
    const run = async (c, bar) => {
      log = [];
      await p.goto(URL); await p.waitForSelector(cellSel); await p.waitForTimeout(300);
      if (dir === 'rtl') { await p.evaluate(() => { document.documentElement.dir = 'rtl'; }); await p.waitForTimeout(150); }
      await p.locator(cellSel).scrollIntoViewIfNeeded(); await p.click(cellSel); await p.waitForTimeout(250);
      if (!(await p.evaluate(() => document.querySelector('sf-editor').fieldFocus))) { await p.click(cellSel); await p.waitForTimeout(250); }
      if (c.how === 'keys') {
        // From the end of «Расширенный» (11 letters) back to a, then to f; right to left the back arrow is the right one.
        const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'; const fwd = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
        await p.keyboard.press('End'); for (let i = 0; i < 11 - c.a; i++) await p.keyboard.press(back);
        for (let i = 0; i < Math.abs(c.f - c.a); i++) await p.keyboard.press(`Shift+${c.f > c.a ? fwd : back}`);
      } else {
        // A real drag between the letter edges at a and f.
        const [x0, y, x1] = await p.evaluate(([c, a, f]) => {
          const e = document.querySelector(c); const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
          const box = (i) => { let left = i; for (const n of nodes) { if (left < n.length) { const r = document.createRange(); r.setStart(n, left); r.setEnd(n, left + 1); return r.getBoundingClientRect(); } left -= n.length; } return null; };
          const edge = (i) => { const r = box(i); return r ? r.left + 0.5 : box(i - 1).right - 0.5; };
          const r = box(0); return [edge(a), r.top + r.height / 2, edge(f)];
        }, [cellSel, c.a, c.f]);
        await p.mouse.move(x0, y); await p.mouse.down(); await p.mouse.move(x1, y, {steps: 8}); await p.mouse.up(); await p.waitForTimeout(150);
      }
      const r = {before: await sel()};
      if (bar) {
        await p.keyboard.press('Shift+F10'); await p.waitForSelector('.sf-editor-tablebar:not([hidden])');
        if (bar === 'change') { await p.keyboard.press('Tab'); await p.keyboard.press(dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'); await p.waitForTimeout(300); }
        await p.keyboard.press('Escape'); await p.waitForTimeout(150);
        r.after = await sel();
      }
      await p.keyboard.type('Ж'); await p.waitForTimeout(150);
      r.html = await p.evaluate((c) => document.querySelector(c)?.innerHTML, cellSel);
      r.console = log;
      return r;
    };
    for (const c of CASES) {
      const base = await run(c, null);
      for (const bar of ['same', 'change']) {
        const got = await run(c, bar);
        const r = {engine: name, width, dir, how: c.how, asked: `${c.a}>${c.f}`, bar, base: base.before, baseHtml: base.html, before: got.before, after: got.after, html: got.html, console: [...base.console, ...got.console]};
        r.sameSelection = JSON.stringify(got.before) === JSON.stringify(base.before);
        r.ok = Boolean(got.before) && r.sameSelection && got.after?.at === got.before.at && got.html === base.html && r.console.length === 0;
        if (!r.ok) bad++;
        console.log(JSON.stringify(r));
      }
    }
    await ctx.close();
  }
  await b.close();
}
process.exit(bad ? 1 : 0);
