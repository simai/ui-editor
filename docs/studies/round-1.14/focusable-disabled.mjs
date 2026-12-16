// GB35 focusable-disabled on the part's bar: the off actions are walked to, say why, and do nothing.
import {chromium, firefox, webkit} from 'playwright';
const URL = `${process.env.STAND_URL}/frame.html?s=hand-text`;
const tabs = (page) => page.evaluate(() => {
  const find = (n) => n.id === 'be8' ? n : Object.values(n.slots ?? {}).flat().map(find).find(Boolean);
  return find(document.querySelector('sf-editor').model.doc.root).slots.tabs.map((n) => n.id).join(',');
});
for (const [name, engine] of Object.entries({chromium, firefox, webkit})) {
  const browser = await engine.launch();
  const page = await (await browser.newContext({viewport: {width: 1440, height: 900}, ignoreHTTPSErrors: true})).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.waitForSelector('sf-editor [data-sf-composition-handle="be9"]'); await page.waitForTimeout(500);
  await page.click('sf-editor [data-sf-composition-handle="be9"]'); await page.waitForTimeout(300);
  await page.keyboard.press('Shift+F10'); await page.waitForTimeout(100);
  const first = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
  const walk = [];
  for (let i = 0; i < 10; i++) {
    walk.push(await page.evaluate(() => { const b = document.activeElement; return `${b?.getAttribute('aria-disabled') === 'true' ? 'OFF ' : ''}${b?.getAttribute('aria-label')}`; }));
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(50);
  }
  const before = await tabs(page);
  // walk to the first off one and press Enter
  await page.keyboard.press('Home');
  for (let i = 0; i < 10; i++) { if (await page.evaluate(() => document.activeElement?.getAttribute('aria-disabled') === 'true')) break; await page.keyboard.press('ArrowRight'); }
  const offLabel = await page.evaluate(() => document.activeElement?.getAttribute('aria-disabled') === 'true' ? document.activeElement.getAttribute('aria-label') : null);
  await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  const after = await tabs(page);
  console.log(JSON.stringify({engine: name, first, walk: [...new Set(walk)], offLabel, unchanged: before === after, errors}));
  await browser.close();
}
