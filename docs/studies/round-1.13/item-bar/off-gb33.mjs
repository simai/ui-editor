// On GB33 (no Composition.slotItems): no part's bar, the gear shows on a chosen tab's block, Alt+arrows and Shift+F10 do nothing new, no page errors.
import {chromium, firefox, webkit} from 'playwright';
const URL = `${process.env.STAND_URL}/frame.html?s=hand-text`; // the scenario stand laid by site/scripts/scenarios.sh on the GB33 distr
const out = [];
for (const [name, engine] of Object.entries({chromium, firefox, webkit})) {
  const browser = await engine.launch();
  for (const width of [1440, 390]) {
    const ctx = await browser.newContext({viewport: {width, height: 900}, ignoreHTTPSErrors: true});
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    await page.goto(URL); await page.evaluate(() => localStorage.clear()); await page.reload();
    await page.waitForSelector('sf-editor .sf-editor-page [data-sf-composition-handle], sf-editor .sf-editor-page p', {timeout: 20000});
    await page.waitForTimeout(600);
    const r = {engine: name, width, core: await page.evaluate(() => typeof globalThis.SF?.Composition?.slotItems)};
    const handle = await page.$('sf-editor [data-sf-composition-handle="be9"]');
    await (handle ?? await page.$('sf-editor [data-sf-composition-id="be8"]'))?.click();
    await page.waitForTimeout(300);
    r.selected = await page.evaluate(() => document.querySelector('sf-editor').model.selected);
    r.bar = await page.evaluate(() => [...document.querySelectorAll('.sf-editor-itembar, .sf-editor-item-append')].filter((b) => !b.hidden).length);
    r.gear = await page.evaluate(() => Boolean(document.querySelector('.sf-editor-gear')));
    r.phoneActions = await page.evaluate(() => Boolean(document.querySelector('.sf-editor-actions')));
    const before = await page.evaluate(() => JSON.stringify(document.querySelector('sf-editor').model.doc));
    await page.keyboard.press('Shift+F10'); r.focusAfterF10 = await page.evaluate(() => document.activeElement?.className);
    await page.keyboard.press('Alt+ArrowDown'); await page.waitForTimeout(200);
    r.altMovesBlock = await page.evaluate((b) => JSON.stringify(document.querySelector('sf-editor').model.doc) !== b, before);
    await page.keyboard.press('Meta+z'); await page.keyboard.press('Control+z');
    r.errors = errors;
    out.push(r); await ctx.close();
  }
  await browser.close();
}
for (const r of out) console.log(JSON.stringify(r));
