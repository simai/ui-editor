#!/usr/bin/env node
// Usage: node site/scripts/scenarios-check.mjs <address of the stand, e.g. https://host/scenarios/>
//
// Opens the index and every scenario of the stand three times at 1440 and at
// 390 px, light and dark on the last load, and reports console errors, failed
// requests, Framework parts left undefined and what each scenario drew.
// Chrome is the one installed on the machine (PLAYWRIGHT_CHROME, or the
// usual macOS path); Playwright is the repository's own.
import {chromium} from 'playwright-core';

const base = process.argv[2];
if (!base) throw new Error('usage: scenarios-check.mjs <address of the stand>');
const executablePath = process.env.PLAYWRIGHT_CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const {scenarios} = await import(new URL('../scenarios/list.js', import.meta.url).href);
const browser = await chromium.launch({executablePath, args: ['--ignore-certificate-errors']});
const problems = [];
const rows = [];
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({viewport: {width, height: 900}, ignoreHTTPSErrors: true});
    const pages = [['index', 'index.html'], ...scenarios.flatMap((entry) => [[entry.id, `play.html?s=${entry.id}`], ...(entry.choice ?? []).slice(1).map(([value]) => [`${entry.id}:${value}`, `play.html?s=${entry.id}&opt=${value}`])])];
    for (const [name, path] of pages) {
      for (let load = 1; load <= 3; load += 1) {
        const page = await context.newPage();
        const errors = [];
        page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text().slice(0, 200)); });
        page.on('pageerror', (error) => errors.push(`pageerror: ${error.message.slice(0, 200)}`));
        page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url().slice(-80)}`); });
        const dark = load === 3;
        await page.goto(new URL(path + (dark ? `${path.includes('?') ? '&' : '?'}theme=dark` : ''), base).href, {waitUntil: 'load'});
        if (name === 'index') await page.waitForSelector('#list li');
        else {
          const frame = page.frameLocator('#frame');
          await frame.locator(name === 'inline' ? '#page [data-sf-composition-id]' : '#editor .sf-editor-bar').first().waitFor({timeout: 30000});
          await page.waitForTimeout(1500);
        }
        const seen = await page.evaluate((isIndex) => {
          const frame = document.getElementById('frame');
          const inner = frame?.contentDocument;
          const undefinedParts = (root) => [...new Set([...root.querySelectorAll('*')].filter((node) => node.localName.startsWith('sf-') && !customElements.get(node.localName) && !root.defaultView.customElements.get(node.localName)).map((node) => node.localName))];
          return {
            theme: (inner ?? document).documentElement.className,
            frameWidth: frame ? Math.round(frame.getBoundingClientRect().width) : null,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            undefined: [...undefinedParts(document), ...(inner ? undefinedParts(inner) : [])],
            blocks: inner ? inner.querySelectorAll('[data-sf-composition-id]').length : document.querySelectorAll('#list li').length,
            save: inner?.querySelector('.sf-editor-save')?.textContent ?? null,
            readOnly: inner ? Boolean(inner.querySelector('#editor')?.isReadOnly) : null,
            log: isIndex ? [] : [...document.querySelectorAll('#log li')].map((line) => line.textContent.slice(11)),
            failed: Boolean((inner ?? document).querySelector('.color-error')),
          };
        }, name === 'index');
        if (errors.length || seen.undefined.length || seen.failed || seen.overflow || (dark ? seen.theme !== 'theme-dark' : seen.theme !== 'theme-light')) problems.push({name, width, load, errors, seen});
        if (load === 1) rows.push({name, width, blocks: seen.blocks, save: seen.save, readOnly: seen.readOnly, log: seen.log.slice(-2)});
        await page.close();
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify({loads: rows.length * 3, rows, problems}, null, 1));
if (problems.length) process.exit(1);
