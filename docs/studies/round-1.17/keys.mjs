// 1.17.0: the editor's keys as entries of SF.shortcuts. Every key in every
// place of the focus, on two builds: the page after it must be the same, but
// for the cases marked `now` (a Russian layout, the exact combination, the
// registry itself), whose new result is stated here.
// Left out of the console: WebKit's ResizeObserver line (sf-drawer) and
// Firefox's note on a font cut off by the next load.
//   STAND_URL=<origin>/scenarios-<tag> BUILD=old|new [ENGINES=chromium,firefox,webkit] node docs/studies/round-1.17/keys.mjs > keys-<tag>.jsonl
import {createHash} from 'node:crypto';
import {chromium, firefox, webkit} from 'playwright';
const {STAND_URL, BUILD = 'new'} = process.env;
const ENGINES = (process.env.ENGINES ?? 'chromium,firefox,webkit').split(',');
// where: a chosen block {id}, typed text {type}, a table cell {cell}, a panel's field {panel}, the grip {grip}.
// want: what the page must be after the keys: 'same' as before them or 'other'.
const C = (name, where, keys, want, more = {}) => ({name, where, keys, want, ...more});
const CASES = [
  C('duplicate', {id: 'm2'}, ['M+d'], 'other'),
  C('duplicate, undo', {id: 'm2'}, ['M+d', 'M+z'], 'same'),
  C('duplicate, undo, redo', {id: 'm2'}, ['M+d', 'M+z', 'Shift+M+z'], 'other'),
  C('duplicate, undo, mod+y', {id: 'm2'}, ['M+d', 'M+z', 'M+y'], 'other'),
  C('move up', {id: 'm4'}, ['Alt+ArrowUp'], 'other'),
  C('move down', {id: 'm4'}, ['Alt+ArrowDown'], 'other'),
  C('move down, shift', {id: 'm4'}, ['Alt+Shift+ArrowDown'], 'other'),
  C('move down and up', {id: 'm4'}, ['Alt+ArrowDown', 'Alt+ArrowUp'], 'same'),
  C('step up', {id: 'h2l'}, ['Shift+M+ArrowUp'], 'other'),
  C('step down', {id: 'm28'}, ['Shift+M+ArrowDown'], 'other'),
  C('backspace', {id: 'm2'}, ['Backspace'], 'other'),
  C('delete', {id: 'm2'}, ['Delete'], 'other'),
  C('nothing chosen', {id: ''}, ['M+d', 'Alt+ArrowUp'], 'same'),
  C('part after', {id: 'm10'}, ['M+Enter'], 'other'),
  C('part before', {id: 'm10'}, ['Shift+M+Enter'], 'other'),
  C('part down', {id: 'm10'}, ['Alt+ArrowDown'], 'other'),
  C('column right', {id: 'a2'}, ['Alt+ArrowRight'], 'other'),
  C('column left at the edge', {id: 'a2'}, ['Alt+ArrowLeft'], 'same'),
  C('column by up', {id: 'a3'}, ['Alt+ArrowUp'], null),
  C('left on a plain block', {id: 'm2'}, ['Alt+ArrowLeft'], 'same'),
  C('column, right to left', {id: 'a2'}, ['Alt+ArrowLeft'], 'other', {rtl: true}),
  C('typed: undo of a letter', {type: 'm2'}, ['q', 'M+z'], 'same'),
  C('typed: backspace is a letter', {type: 'm2'}, ['q', 'Backspace'], 'same'),
  C('typed: mod+d is not ours', {type: 'm2'}, ['M+d'], 'same'),
  C('typed: alt+shift+down', {type: 'm4'}, ['Alt+Shift+ArrowDown'], 'other'),
  C('typed: alt+shift+down, then a letter', {type: 'm4'}, ['Alt+Shift+ArrowDown', 'q'], 'other'),
  C('typed: alt+down is the text\'s', {type: 'm4'}, ['Alt+ArrowDown'], 'same'),
  C('typed list item: alt+shift+down', {type: 'm10'}, ['Alt+Shift+ArrowDown'], 'other'),
  C('cell: undo of a letter', {cell: 'rows.1.0'}, ['q', 'M+z'], 'same'),
  C('cell: backspace is a letter', {cell: 'rows.1.0'}, ['q', 'Backspace'], 'same'),
  C('cell: mod+d, alt+shift+down', {cell: 'rows.1.0'}, ['M+d', 'Alt+Shift+ArrowDown'], 'same'),
  C('panel field: nothing of ours', {panel: true, id: 'm2'}, ['q', 'Backspace', 'M+d', 'Alt+ArrowDown', 'M+z'], 'same'),
  // 1.16.5 heard it twice (the page and the grip) and moved the block two places.
  C('grip: alt+down', {grip: true, id: 'm4'}, ['Alt+ArrowDown'], 'other', {now: true, before: 'other', like: 'move down'}),
  C('grip: alt+up', {grip: true, id: 'm4'}, ['Alt+ArrowUp'], 'other', {now: true, before: 'other', like: 'move up'}),
  C('grip: step down', {grip: true, id: 'm28'}, ['Shift+M+ArrowDown'], 'other', {like: 'step down', both: true}),
  C('grip: duplicate then undo', {id: 'm4', gripAfter: true}, ['M+d', '@grip', 'M+z'], 'same'),
  C('side panels', {id: 'm2'}, ['M+Backslash'], 'same', {panels: true}),
  // The Russian layout: the printed key is Cyrillic, the physical one says which.
  C('Russian: duplicate', {id: 'm2'}, ['~в:KeyD'], 'other', {now: true, before: 'same'}),
  C('Russian: undo', {id: 'm2'}, ['M+d', '~я:KeyZ'], 'same', {now: true, before: 'other'}),
  C('Russian: undo while typing', {type: 'm2'}, ['q', '~я:KeyZ'], 'same', {now: true, before: 'other'}),
  C('QWERTZ: the key that prints y', {id: 'm2'}, ['M+d', 'M+z', '~y:KeyZ'], 'other'),
  // The exact combination.
  C('shift+backspace', {id: 'm2'}, ['Shift+Backspace'], 'same', {now: true, before: 'other'}),
];
const engines = {chromium, firefox, webkit};
let bad = 0;
for (const name of ENGINES) for (const os of ['mac', 'win']) {
  const b = await engines[name].launch(); const ctx = await b.newContext({viewport: {width: 1440, height: 900}, ignoreHTTPSErrors: true});
  // The platform decides what mod is: a Windows person's keys on this machine.
  if (os === 'win') await ctx.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'platform', {get: () => 'Win32'}); Object.defineProperty(Navigator.prototype, 'userAgentData', {get: () => undefined}); });
  const p = await ctx.newPage(); let log = [];
  p.on('pageerror', (e) => log.push(`pageerror: ${e.message.slice(0, 160)}`)); p.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') log.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
  const M = os === 'mac' ? 'Meta' : 'Control';
  const page = () => p.evaluate(() => { const e = document.querySelector('sf-editor'); const out = []; const text = (d) => JSON.stringify(d ?? null);
    const go = (n, depth) => { out.push(`${depth}${n.type}${text(n.data)}`); for (const [slot, list] of Object.entries(n.slots ?? {})) for (const c of list) go(c, `${depth}${slot[0]}`); }; go(e.model.doc.root, ''); return out.join('\n'); });
  const open = async () => { log = []; await p.goto(`${STAND_URL}/frame.html?s=long`); await p.waitForSelector('sf-editor [data-sf-composition-id="p2r"]'); await p.waitForTimeout(350); };
  const choose = async (id) => p.evaluate((one) => { const e = document.querySelector('sf-editor'); e.choose(one || null); e.canvasElement.focus({preventScroll: true}); }, id);
  const pages = {};
  for (const c of CASES) {
    await open();
    if (c.rtl) await p.evaluate(() => { document.documentElement.dir = 'rtl'; });
    const w = c.where;
    if (w.type) { const at = p.locator(`sf-editor [data-sf-composition-id="${w.type}"]`).first(); await at.scrollIntoViewIfNeeded(); await p.evaluate((id) => document.querySelector('sf-editor').activate(id, 'end'), w.type); }
    else if (w.cell) { const cell = `sf-editor [data-sf-editor-owner="m24"][data-sf-editor-field="${w.cell}"]`; await p.locator(cell).scrollIntoViewIfNeeded(); await p.click(cell); await p.waitForTimeout(250); if (!(await p.evaluate(() => document.querySelector('sf-editor').fieldFocus))) await p.click(cell); }
    else await choose(w.id);
    await p.waitForTimeout(250);
    const grip = () => p.evaluate(() => document.querySelector('sf-editor .sf-editor-grip button').focus());
    if (w.grip) await grip();
    if (w.panel) await p.locator('sf-editor .sf-editor-left input:visible, sf-editor .sf-editor-right input:visible, sf-editor .sf-editor-right textarea:visible').first().focus();
    const before = await page(); const focus = await p.evaluate(() => { const a = document.activeElement; return `${a?.localName}.${String(a?.className ?? '').split(' ')[0]}`; });
    for (const k of c.keys) {
      if (k === '@grip') await grip();
      else if (k.startsWith('~')) { const [key, code] = k.slice(1).split(':'); await p.evaluate(([key, code, mac]) => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {key, code, metaKey: mac, ctrlKey: !mac, bubbles: true, cancelable: true, composed: true})), [key, code, os === 'mac']); }
      else await p.keyboard.press(k.replace('M+', `${M}+`));
      await p.waitForTimeout(120);
    }
    await p.waitForTimeout(150);
    const after = await page(); const got = after === before ? 'same' : 'other';
    const r = {build: BUILD, engine: name, os, case: c.name, focus, got, page: createHash('sha1').update(after).digest('hex').slice(0, 12), panelsShown: c.panels ? await p.evaluate(() => [...document.querySelectorAll('sf-editor .sf-editor-left, sf-editor .sf-editor-right')].filter((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden').length) : undefined,
      tail: await p.evaluate(() => { const e = document.querySelector('sf-editor'); return {typing: Boolean(e.session), selected: Boolean(e.model.selected)}; }), console: log.filter((l) => !/ResizeObserver loop|downloadable font: download failed/u.test(l))};
    const want = BUILD === 'old' && c.now ? c.before : c.want;
    pages[c.name] = after;
    const alike = !c.like || (after === pages[c.like]) === (BUILD === 'new' || Boolean(c.both));
    r.ok = alike && (want === null || got === want) && r.console.length === 0; if (!r.ok) bad++;
    console.log(JSON.stringify(r));
  }
  if (BUILD === 'new') {
    await open();
    const r = await p.evaluate(async () => {
      const e = document.querySelector('sf-editor'); const own = () => SF.shortcuts.list().filter((x) => x.id.startsWith('editor.'));
      const out = {entries: own().length, labelled: own().every((x) => x.label && x.group), conflicts: SF.shortcuts.conflicts().length};
      // The page's own mod+z: not run from inside the editor, run outside it.
      let host = 0; const stop = SF.shortcuts.register('host.undo', 'mod+z', () => { host += 1; });
      const mac = SF.shortcuts.isApple(); const press = (at) => at.dispatchEvent(new KeyboardEvent('keydown', {key: 'z', code: 'KeyZ', metaKey: mac, ctrlKey: !mac, bubbles: true, cancelable: true, composed: true}));
      press(e.canvasElement); out.hostInside = host; press(document.body); out.hostOutside = host; stop();
      const parent = e.parentNode; const next = e.nextSibling; e.remove(); await new Promise((d) => setTimeout(d, 100)); out.afterRemove = own().length;
      parent.insertBefore(e, next); await new Promise((d) => setTimeout(d, 500)); out.afterReturn = own().length; return out;
    });
    r.ok = r.entries === 14 && r.labelled && r.conflicts === 0 && r.hostInside === 0 && r.hostOutside === 1 && r.afterRemove === 0 && r.afterReturn === 14; if (!r.ok) bad++;
    console.log(JSON.stringify({build: BUILD, engine: name, os, case: 'registry', ...r}));
  }
  await b.close();
}
process.exit(bad ? 1 : 0);
