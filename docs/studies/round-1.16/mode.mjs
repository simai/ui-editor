// sf-editor 1.16.0: sf-editor-mode-change on the stand's `parts` scenario
// without levels (header and footer are the site template), three engines:
// nothing on first draw; template when the header becomes the part (the
// part switch through edit-part, a press on the footer, edit-template), page
// when the content does again; nothing when the part changes within a mode.
// Round 2 (desk note): rootAtEvent, the root class as a listener reads it
// when the event arrives, agrees with the mode the event names.
//   STAND=scenarios-1160 node docs/studies/round-1.16/mode.mjs > mode.jsonl
import {chromium, firefox, webkit} from 'playwright';

const URL = `https://ui-editor.test/${process.env.STAND || 'scenarios-1160'}/frame.html?s=parts&opt=template`;
for (const [name, engine] of Object.entries({chromium, firefox, webkit})) {
  const browser = await engine.launch();
  const page = await (await browser.newContext({viewport: {width: 1440, height: 900}, ignoreHTTPSErrors: true})).newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => { window.__modes = []; document.addEventListener('sf-editor-mode-change', (event) => window.__modes.push({...event.detail, rootAtEvent: Boolean(document.querySelector('sf-editor .sf-editor')?.classList.contains('sf-editor--template'))}), true); });
  await page.goto(URL);
  await page.waitForSelector('sf-editor .sf-editor-page');
  await page.waitForTimeout(600);
  const step = async (label, run) => { await page.evaluate(run); await page.waitForTimeout(400); return {label, modes: await page.evaluate(() => window.__modes.splice(0)), root: await page.evaluate(() => document.querySelector('sf-editor .sf-editor').classList.contains('sf-editor--template'))}; };
  const r = {engine: name, firstDraw: await page.evaluate(() => window.__modes.splice(0))};
  r.steps = [
    await step('edit-part header', () => document.querySelector('sf-editor').switchPart('hd')),
    await step('edit-part footer (still template)', () => document.querySelector('sf-editor').switchPart('ft')),
    await step('edit-part main', () => document.querySelector('sf-editor').switchPart('mn')),
    await step('edit-template on', () => document.querySelector('sf-editor').toggleTemplate(true)),
    await step('edit-template off', () => document.querySelector('sf-editor').toggleTemplate(false)),
  ];
  await page.click('sf-editor [data-sf-composition-id="copy"]');
  await page.waitForTimeout(400);
  r.pressFooter = {modes: await page.evaluate(() => window.__modes.splice(0))};
  r.errors = errors;
  console.log(JSON.stringify(r));
  await browser.close();
}
