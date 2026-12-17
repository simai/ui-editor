// sf-editor 1.16.2: which ResizeObserver WebKit names in its "loop completed
// with undelivered notifications" page error on the stand's `levels` scenario
// (open the site header at its level, type, leave). Every observer is tagged
// by where it was made; the error lists those that fired within 50 ms of it.
// DRAWER_RAF=1 defers sf-drawer's edge observer to the next frame, as the
// editor's own observers already are.
//   STAND_URL=<the stand's origin>/scenarios-1162 node docs/studies/round-1.16.2/ro-webkit.mjs
//   DRAWER_RAF=1 STAND_URL=<the stand's origin>/scenarios-1162 node docs/studies/round-1.16.2/ro-webkit.mjs
import {webkit} from 'playwright';
const BASE = `${process.env.STAND_URL}/frame.html?s=levels`;
const tally = {};
for (let run = 0; run < 20; run++) {
  const browser = await webkit.launch();
  const page = await (await browser.newContext({viewport: {width: 1440, height: 900}, ignoreHTTPSErrors: true})).newPage();
  await page.addInitScript((process_env_DRAWER_RAF) => {
    window.__ro = []; window.__fired = [];
    const Native = window.ResizeObserver;
    window.ResizeObserver = class extends Native {
      constructor(cb) {
        const tag = (new Error().stack || '').split('\n').slice(1, 4).map((l) => l.replace(/https?:\/\/[^ ]*\//, '').trim()).join(' < ');
        super((entries, obs) => { window.__fired.push({t: performance.now(), tag, targets: entries.map((e) => (e.target.className?.baseVal ?? e.target.className ?? e.target.tagName).toString().slice(0, 50) || e.target.tagName)}); return cb(entries, obs); });
      }
    };
    if (process_env_DRAWER_RAF) customElements.whenDefined('sf-drawer').then(() => {
      const P = customElements.get('sf-drawer').prototype;
      const orig = P.observeScrollEdges;
      P.observeScrollEdges = function (root) {
        if (!this._edgeObserver) this._edgeObserver = new Native(() => { cancelAnimationFrame(this.__f); this.__f = requestAnimationFrame(() => { this.onPanelScroll(); this.placeCloseOnAxis(); }); });
        return orig.call(this, root);
      };
    });
    window.addEventListener('error', (e) => { if (/ResizeObserver/.test(e.message)) { const now = performance.now(); window.__ro.push(window.__fired.filter((f) => now - f.t < 50)); } });
  }, Boolean(process.env.DRAWER_RAF));
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 60)));
  await page.goto(BASE);
  await page.waitForSelector('sf-editor .sf-editor-page');
  await page.waitForTimeout(600);
  await page.click('sf-editor [data-sf-composition-id="phone"]');
  await page.waitForTimeout(800);
  await page.click('sf-editor [data-sf-composition-id="phone"]');
  await page.waitForTimeout(300);
  if (!await page.evaluate(() => document.querySelector('sf-editor').model.typing)) await page.keyboard.press('Enter');
  await page.keyboard.press('End');
  await page.keyboard.type(' · пн–пт');
  await page.evaluate(async () => { const e = document.querySelector('sf-editor'); const r = e.switchPart(e.main.parts().find((x) => x.name === 'main').id); return r.pending ? await r.pending : r; });
  await page.waitForTimeout(1500);
  const ro = await page.evaluate(() => window.__ro);
  for (const frame of ro) for (const f of frame) { const k = `${f.tag} :: ${[...new Set(f.targets)].join(',')}`; tally[k] = (tally[k] || 0) + 1; }
  console.log('run', run, 'errors', ro.length);
  await browser.close();
}
console.log(JSON.stringify(tally, null, 1));
