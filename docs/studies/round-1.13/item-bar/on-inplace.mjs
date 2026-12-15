// The five item-bar parts on the stand: gear yields, trailing +, Shift+F10 / Escape, Alt+arrows, phone dock.
import {chromium, firefox, webkit} from 'playwright';
const URL = `${process.env.STAND_URL}/frame.html?s=hand-text`; // the scenario stand laid by site/scripts/scenarios.sh
const engines = {chromium, firefox, webkit};
const out = [];
const ids = (page, parent, slot) => page.evaluate(([p, s]) => {
  const find = (n) => n.id === p ? n : Object.values(n.slots ?? {}).flat().map(find).find(Boolean);
  return find(document.querySelector('sf-editor').model.doc.root).slots[s].map((n) => n.id);
}, [parent, slot]);
for (const [name, engine] of Object.entries(engines)) {
  const browser = await engine.launch();
  for (const width of [1440, 390]) {
    const ctx = await browser.newContext({viewport: {width, height: 900}, ignoreHTTPSErrors: true});
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(URL);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector('sf-editor [data-sf-composition-handle="be9"]');
    await page.waitForTimeout(500);
    const r = {engine: name, width};
    await page.click('sf-editor [data-sf-composition-handle="be9"]');
    await page.waitForTimeout(300);
    r.bar = await page.evaluate(() => [...document.querySelectorAll('.sf-editor-itembar')].filter((b) => !b.hidden).map((b) => b.className).join('|'));
    r.gear = await page.evaluate(() => Boolean(document.querySelector('.sf-editor-gear')));
    r.phoneActions = await page.evaluate(() => Boolean(document.querySelector('.sf-editor-actions')));
    if (width > 400) {
      r.plusVisible = await page.evaluate(() => getComputedStyle(document.querySelector('.sf-editor-item-append')).visibility);
      await page.click('.sf-editor-item-append sf-button-icon button');
      await page.waitForTimeout(300);
      r.tabsAfterPlus = (await ids(page, 'be8', 'tabs')).length;
      // Shift+F10 into the bar, Escape back
      await page.click('sf-editor [data-sf-composition-handle="be9"]');
      await page.waitForTimeout(200);
      await page.keyboard.press('Shift+F10');
      r.inBar = await page.evaluate(() => Boolean(document.activeElement?.closest?.('.sf-editor-itembar')));
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      r.afterEscape = await page.evaluate(() => (document.activeElement?.closest?.('.sf-editor-itembar') ? 'bar' : document.activeElement?.className ?? document.activeElement?.tagName));
      // Alt+Right moves the tab after its neighbour
      await page.keyboard.press('Alt+ArrowRight');
      await page.waitForTimeout(200);
      r.tabsAfterAlt = (await ids(page, 'be8', 'tabs')).join(',');
      // a step's title typed in: Alt+Shift+Down moves the step, Alt+Down alone does not in text
      const title = 'sf-editor [data-sf-editor-owner="el"][data-sf-editor-field="title"]';
      await page.click(title);
      await page.waitForTimeout(400);
      await page.click(title);
      await page.waitForTimeout(300);
      r.stepBar = await page.evaluate(() => document.querySelector('.sf-editor-itembar:not([hidden])')?.dataset.for);
      await page.click('.sf-editor-item-append sf-button-icon button');
      await page.waitForTimeout(300);
      r.caretIn = await page.evaluate(() => document.activeElement?.dataset?.sfEditorOwner);
      await page.keyboard.press('Alt+ArrowUp');
      await page.waitForTimeout(200);
      r.stepsAfterAltInText = (await ids(page, 'ek', 'steps')).join(',');
      await page.keyboard.press('Alt+Shift+ArrowUp');
      await page.waitForTimeout(200);
      r.stepsAfterAlt = (await ids(page, 'ek', 'steps')).join(',');
    }
    r.errors = errors.length ? errors : undefined;
    out.push(r);
    await ctx.close();
  }
  await browser.close();
}
console.log(JSON.stringify(out, null, 1));
