// sf-editor 1.16.0 round 2 (desk B1), 1.16.3 (long-leave, long-button: an
// unavailable storage that asks to retry after 120 s; round 2, double-leave:
// two leaves 0.6 s apart while a request is on its way): an edit of a part opened at its level
// when the level's save does not go through. On the stand's `levels` scenario
// the site header is opened at the site and typed in; the level session's
// next document.save answers once as the case says (conflict, refused,
// unavailable), then the stand's host answers again. Each case checks that
// the part is not left with its edit unsaved, that the save line's buttons act
// on the part's level, and that the edit reaches the site.
//   STAND_URL=<the stand's origin>/scenarios-1160 node docs/studies/round-1.16/levels-save.mjs > levels-save.jsonl
import {chromium, firefox, webkit} from 'playwright';

const BASE = `${process.env.STAND_URL}/frame.html?s=levels`;
const TYPED = ' · пн–пт';
const look = (p) => p.evaluate((typed) => {
  const e = document.querySelector('sf-editor');
  const store = JSON.parse(localStorage.getItem('sf-editor-stand:levels:') ?? 'null');
  const siteHeader = store?.site.values.ru.root.slots.regions.find((r) => r.props.name === 'header')?.slots.default.map((n) => n.data.content.map((t) => t.value).join('')).join(' | ') ?? '';
  return {part: e.main.currentPart()?.name, open: Boolean(e.levelPart), level: e.levelPart?.session.state ?? null, pending: Boolean(e.levelPart?.session.pending),
    line: document.querySelector('sf-editor .sf-editor-save-text, sf-editor .sf-editor-save')?.textContent.trim().slice(0, 80) ?? '',
    conflictBar: Boolean(document.querySelector('sf-editor .sf-editor-conflict')),
    retryButton: [...document.querySelectorAll('sf-editor sf-button')].some((b) => b.getAttribute('text') === 'Сохранить ещё раз'), page: e.documentSession.state,
    site: store?.site.revision, siteHas: siteHeader.includes(typed), shownHas: (document.querySelector('sf-editor [data-sf-composition-id="phone"]')?.textContent ?? '').includes(typed),
    shown: document.querySelector('sf-editor [data-sf-composition-id="phone"]')?.textContent.trim().slice(0, 60)};
}, TYPED);
// The level session's next save answers once as asked.
const once = (p, answer) => p.evaluate((wanted) => {
  const s = document.querySelector('sf-editor').levelPart.session;
  const send = s.send.bind(s);
  s.send = async (intent, payload) => {
    if (intent !== 'document.save' || !wanted) return send(intent, payload);
    const kind = wanted; wanted = null;
    if (kind === 'conflict') {
      const current = structuredClone(s.element);
      const header = current.values.ru.root.slots.regions.find((r) => r.props.name === 'header');
      header.slots.default.find((n) => n.id === 'phone').data.content = [{type: 'text', value: 'Их телефон'}];
      return {answer: 'conflict', reason: 'stale-revision', current_revision: s.revision, current: {revision: s.revision, values: current.values}};
    }
    if (kind === 'refused') return {answer: 'refused', reason: 'invalid'};
    return {answer: 'unavailable', reason: 'storage-unavailable', retry_after: kind === 'unavailable-long' ? 120 : 2};
  };
}, answer);
// The level's storage is down: every save answers unavailable after a second
// (retry_after 120 s), counted, until up() (1.16.3 round 2, desk return).
const down = (p) => p.evaluate(() => {
  const s = document.querySelector('sf-editor').levelPart.session;
  const send = s.send.bind(s);
  window.__saves = 0; window.__down = true;
  s.send = async (intent, payload) => {
    if (intent !== 'document.save' || !window.__down) return send(intent, payload);
    window.__saves += 1;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return {answer: 'unavailable', reason: 'storage-unavailable', retry_after: 120};
  };
});
const leave = (p) => p.evaluate(async () => { const e = document.querySelector('sf-editor'); const r = e.switchPart(e.main.parts().find((x) => x.name === 'main').id); return r.pending ? await r.pending : r; }).then((r) => r.ok ? 'left' : r.reason);
const press = (p, text) => p.locator('sf-editor sf-button', {hasText: text}).locator('button').first().click({timeout: 3000}).catch(() => 'missing');

const CASES = ['double-leave', 'conflict-keep', 'conflict-take', 'refused', 'unavailable', 'fast-ok', 'fast-refused', 'fast-unavailable', 'long-leave', 'long-button'];
let bad = 0;
// CASES=a,b runs only those.
const ONLY = process.env.CASES ? process.env.CASES.split(',') : null;
for (const [name, engine] of Object.entries({chromium, firefox, webkit})) for (const kase of CASES.filter((c) => !ONLY || ONLY.includes(c))) {
  const browser = await engine.launch();
  const page = await (await browser.newContext({viewport: {width: 1440, height: 900}, ignoreHTTPSErrors: true})).newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE);
  await page.waitForSelector('sf-editor .sf-editor-page');
  await page.waitForTimeout(600);
  await page.click('sf-editor [data-sf-composition-id="phone"]');
  await page.waitForTimeout(800);
  const r = {engine: name, case: kase};
  // The site's revision before: the level's own, as the part opened (the stand stores it after a save).
  const site0 = Number(await page.evaluate(() => document.querySelector('sf-editor').levelPart?.session.revision));
  r.site0 = site0;
  const fast = kase.startsWith('fast');
  const answer = kase.startsWith('conflict') ? 'conflict' : kase.startsWith('long') ? 'unavailable-long' : kase.replace('fast-', '').replace('ok', '');
  if (kase === 'double-leave') await down(page); else await once(page, answer);
  await page.click('sf-editor [data-sf-composition-id="phone"]');
  await page.waitForTimeout(300);
  if (!await page.evaluate(() => document.querySelector('sf-editor').model.typing)) await page.keyboard.press('Enter');
  await page.keyboard.press('End');
  await page.keyboard.type(TYPED);
  if (!fast) { await page.keyboard.press('Escape'); await page.waitForTimeout(1500); }
  r.after = await look(page);
  if (kase === 'long-button') { r.press = await press(page, 'Сохранить ещё раз'); await page.waitForTimeout(800); }
  if (kase === 'double-leave') {
    // A save on its way (typed, Escape, the delay, then the request): two leaves 0.6 s apart.
    r.inFlight = await page.evaluate(() => Boolean(document.querySelector('sf-editor').levelPart.session.sending));
    const savesBefore = await page.evaluate(() => window.__saves);
    const first = page.evaluate(() => { const e = document.querySelector('sf-editor'); const x = e.switchPart(e.main.parts().find((y) => y.name === 'main').id); return x.pending ?? x; });
    await page.waitForTimeout(600);
    const second = page.evaluate(() => { const e = document.querySelector('sf-editor'); const x = e.switchPart(e.main.parts().find((y) => y.name === 'main').id); return x.pending ?? x; });
    const t0 = Date.now();
    const answers = await Promise.all([first, second]);
    r.leavesTook = Date.now() - t0;
    r.leaves = answers.map((x) => x.ok ? 'left' : x.reason);
    r.extraSaves = (await page.evaluate(() => window.__saves)) - savesBefore;
    r.lineAfter = (await look(page)).line;
    await page.evaluate(() => { window.__down = false; });
    r.press = await press(page, 'Сохранить ещё раз'); await page.waitForTimeout(800);
  }
  r.leave1 = kase === 'double-leave' ? 'unsaved' : await leave(page);
  await page.waitForTimeout(300);
  r.held = await look(page);
  if (kase === 'conflict-keep') { await press(page, 'Оставить мои'); await page.waitForTimeout(800); }
  if (kase === 'conflict-take') { await press(page, 'Взять сохранённую'); await page.waitForTimeout(500); r.taken = await look(page); }
  if (kase.endsWith('refused')) { await press(page, 'Сохранить ещё раз'); await page.waitForTimeout(800); }
  if (kase.endsWith('unavailable')) await page.waitForTimeout(2600);
  r.resolved = await look(page);
  r.leave2 = r.leave1 === 'left' ? 'left' : await leave(page);
  if (kase === 'double-leave') r.held = r.after;
  await page.waitForTimeout(900);
  r.end = await look(page);
  r.errors = errors;
  const ok = {
    'conflict-keep': () => r.leave1 === 'unsaved' && r.held.open && r.held.conflictBar && r.leave2 === 'left' && r.end.siteHas && Number(r.end.site) === site0 + 1 && r.end.shownHas,
    'conflict-take': () => r.leave1 === 'unsaved' && r.held.open && r.taken.shown === 'Их телефон' && r.taken.level === 'ready' && r.leave2 === 'left' && !r.end.siteHas && Number(r.end.site ?? site0) === site0,
    refused: () => r.leave1 === 'unsaved' && r.held.open && r.held.pending && r.leave2 === 'left' && r.end.siteHas && Number(r.end.site) === site0 + 1,
    // Left at once (1.16.3: leaving asks the storage again now) or kept open until it answers; never lost.
    unavailable: () => (r.leave1 === 'left' || (r.held.open && r.held.pending && r.leave2 === 'left')) && r.end.siteHas && Number(r.end.site) === site0 + 1,
    // retry_after 120 s (desk remark on 1.16.0 r2): leaving asks again now, no two-minute wait.
    'long-leave': () => r.after.level === 'unavailable' && r.leave1 === 'left' && r.end.siteHas && Number(r.end.site) === site0 + 1,
    // «Сохранить ещё раз» is offered while unavailable and saves now.
    'long-button': () => r.after.retryButton && r.press !== 'missing' && r.leave1 === 'left' && r.end.siteHas && Number(r.end.site) === site0 + 1,
    // Two leaves 0.6 s apart while a request is on its way: the first waits
    // for it and stops on its answer; the second, if that answer has come,
    // asks once (one request per press). Never a chain: at most one request,
    // settled within the storage's one second.
    'double-leave': () => r.inFlight && r.extraSaves <= 1 && r.leaves.every((x) => x === 'unsaved') && r.leavesTook < 2000 && !/Сохраняем/.test(r.lineAfter) && r.press !== 'missing' && r.leave2 === 'left' && r.end.siteHas && Number(r.end.site) === site0 + 1,
    'fast-ok': () => r.leave1 === 'left' && r.end.siteHas && Number(r.end.site) === site0 + 1 && r.end.shownHas,
    'fast-refused': () => r.leave1 === 'unsaved' && r.held.open && r.held.pending && r.leave2 === 'left' && r.end.siteHas,
    'fast-unavailable': () => r.leave1 === 'unsaved' && r.held.open && r.held.pending && r.leave2 === 'left' && r.end.siteHas,
  }[kase]() && r.end.part === 'main' && !r.end.open && errors.length === 0;
  r.ok = Boolean(ok);
  if (!ok) bad++;
  console.log(JSON.stringify(r));
  await browser.close();
}
process.exit(bad ? 1 : 0);
