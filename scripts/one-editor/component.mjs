// The driver of the one-editor scenarios over SIMAI Pro's sf-editor, in this
// repository's shell (the C2 host): the built editor served from dist/, a
// fresh page store, the demo site's blocks and sources. It keeps the
// prototype driver's verbs (scripts/one-editor/prototype.mjs). Acts go
// through the pointer and the keyboard, by real mouse steps. Only reading the
// Document, what the host grants (rights, theme) and what the editor says it
// has chosen reach into the page.
//
// The scenarios speak the prototype's words. Two of them the driver states
// the scenarios' way when it reads the Document:
// - the demo site's types are named by the prototype's (`demo.hero` is
//   `marketing.hero`, `content.figure` is `content.image`), and a text area
//   that stands in a columns block is a `layout.column`;
// - the page is its main region (a `layout.page`), with the site template's
//   parts before and after its sections, marked `extensions.template`, and a
//   text block's inline content is its `data.text`.
// The UI is sf-editor's own: where it has no counterpart of a prototype act
// (sections in the catalogue, a seam's + at a place's start, a block's own
// items), the verb does what a person could and the check says what is missing.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {ROOT, load, reload} from '../e2e-common.mjs';

export const name = 'component';
/**
 * Checks sf-editor 1.2.0 fails in this shell: each names its gap in
 * docs/GAPS.md or a difference of design (docs/ONE-EDITOR.md). Reported by
 * the run, not failed; a check here that passes is printed as ok, so its line
 * can go.
 */
export const differs = {
  "S02: its sections are Текст, Медиа, Элементы, Макет, Части страницы, Маркетинг, Данные, Формы, Сохранённые": "G-20: no «Сохранённые» section (open in the Framework)",
  "S03: a block between sections stands in a section of its own, at that seam": "G-20: a block picked between sections lands at the seam bare, not in a section of its own",
  "S07: its Data tab names the list it reads": "G-23: the Data tab: a preset, no field mapping; a seeded pagination follows no list",
  "S07: its fields are mapped by the host's preset": "G-23: the Data tab: a preset, no field mapping; a seeded pagination follows no list",
  "S07: the pagination is bound to the list, not to a source": "G-23: the Data tab: a preset, no field mapping; a seeded pagination follows no list",
  "S19: the scenario finished": "G-25: no editing of a block's own items in place",
  "S20: the scenario finished": "G-25: no editing of a block's own items in place",
  "S22: every block offers «Показывать на этом экране»": "G-26: content blocks have no visibility per screen",
  "S22: the scenario finished": "G-26: content blocks have no visibility per screen",
  "S05: the menu splits the block into two columns, the block in the left one": "a difference: differs by design, docs/ONE-EDITOR.md",
  "S10: an author inserts only inside text areas": "a difference: differs by design, docs/ONE-EDITOR.md",
  "S12: a value set in the block stays": "a difference: the Framework section's own spacing is L (p-y-8), the prototype's M, so setting L sets nothing, docs/ONE-EDITOR.md",
  "S21: «###» turns the paragraph into content.heading 3": "a difference: differs by design, docs/ONE-EDITOR.md",
  "S21: «##» turns the paragraph into content.heading 2": "a difference: differs by design, docs/ONE-EDITOR.md",
  "S21: «#» turns the paragraph into content.heading 1": "a difference: differs by design, docs/ONE-EDITOR.md",
  "S21: «1.» turns the paragraph into content.list": "a difference: differs by design, docs/ONE-EDITOR.md",
  "S21: «>» turns the paragraph into content.quote": "a difference: differs by design, docs/ONE-EDITOR.md",
};
export const lacks = {};

const axeSource = readFileSync(join(ROOT, 'node_modules/axe-core/axe.min.js'), 'utf8');

/** sf-editor's names → the prototype's, for the scenarios. */
const TYPES = {
  'demo.hero': 'marketing.hero',
  'demo.features': 'marketing.features',
  'demo.cta': 'marketing.cta',
  'demo.cards': 'data.cards',
  'demo.pagination': 'data.pagination',
  'demo.header': 'parts.header',
  'demo.footer': 'parts.footer',
  'content.figure': 'content.image',
};
const SCREENS = {'компьютер': 0, 'планшет': 1, 'телефон': 2};
/**
 * The prototype's field names → sf-editor's (the first that the panel has).
 * «Показывать на этом экране» is sf-editor's «Скрыт» the other way round.
 */
const LABELS = {
  'Отступы сверху и снизу': ['Отступ сверху и снизу'],
  'Колонок': ['Колонок', 'Колонки'],
  'Свои модификаторы': ['Дополнительные классы'],
  'Связан со списком': ['Блок в этой секции'],
  'Показывать на этом экране': ['Скрыт', 'Скрыть'],
  'Вид': ['Нумерованный'],
};
const INVERTED = new Set(['Показывать на этом экране']);
/** The prototype's values → sf-editor's, per field: its padding steps S, M, L are the scale's 5, 6, 8; its tones are the scheme's. */
const VALUES = {
  'Отступы сверху и снизу': {S: '5', M: '6', L: '8'},
  'Фон': {'Мягкий': 'Контейнер', 'Акцент': 'Основной'},
  'Вид': {'1, 2, 3': 'Да', '•': 'Нет'},
};
/** The prototype's menu items → sf-editor's. */
const MENU = {'Сделать блок из этого…': 'Сделать блоком сайта', 'Изменить блок': 'Изменить блок сайта везде'};
/** What the prototype says → what sf-editor or the host says for it. */
const SAYS = {'Настройки сайта': 'Настройки темы'};
/** sf-editor's names of the chosen block → the prototype's. */
const TITLES = {'Изображение': 'Картинка'};
/** sf-editor's names in the library → the prototype's. */
const ENTRIES = {'Текстовая область': 'Область текста'};
const back = (label, value) => Object.entries(VALUES[label] ?? {}).find(([, own]) => own === value)?.[0] ?? value;

export async function open(context, origin) {
  const page = await context.newPage();
  // A fresh store and Russian words for every scenario.
  await page.addInitScript(() => {
    try {
      if (!sessionStorage.getItem('one-editor-run')) {
        sessionStorage.setItem('one-editor-run', '1');
        indexedDB.deleteDatabase('ui-editor');
        localStorage.clear();
        localStorage.setItem('ui-editor.language', 'ru');
      }
    } catch {}
  });
  // A part the component lacks is waited for briefly: the check says what is missing.
  page.setDefaultTimeout(5000);
  await load(page, origin);
  await page.waitForSelector('#page-editor .sf-editor-page [data-sf-composition-id]');
  return driver(page, origin);
}

function driver(page, origin) {
  const ed = '#page-editor';
  const block = (id) => page.locator(`${ed} .sf-editor-page [data-sf-composition-id="${id}"]`).first();
  const settle = (ms = 150) => page.waitForTimeout(ms);
  const reveal = (locator) => locator.evaluate((element) => element.scrollIntoView({block: 'center', behavior: 'instant'})).catch(() => {});
  const pop = page.locator(`${ed} .sf-editor-pop`);
  const left = page.locator(`${ed} .sf-editor-left`);
  const right = page.locator(`${ed} .sf-editor-right`);
  const model = (fn, arg) => page.evaluate(([source, value]) => {
    const editor = document.getElementById('page-editor');
    return new Function('editor', 'value', `return (${source})(editor, value);`)(editor, value);
  }, [fn.toString(), arg]);
  const exact = (text) => new RegExp(`^\\s*${text.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}\\s*$`, 'u');

  const d = {
    page,
    settle,
    /** The page as the scenarios read it (see the header). */
    doc: () => model((editor, types) => {
      const inline = (content) => (Array.isArray(content) ? content.map((part) => (part.value ?? inline(part.children))).join('') : '');
      const map = (node, parent, template) => {
        const type = types[node.type] ?? (node.type === 'layout.area' && parent?.type === 'layout.columns' ? 'layout.column' : node.type);
        let data = node.data?.content ? {...node.data, text: inline(node.data.content)} : node.data;
        if (node.type === 'content.list') data = {...data, items: (node.slots?.items ?? []).map((item) => inline(item.data?.content))};
        const props = node.type === 'content.heading' && node.data?.level ? {...node.props, level: String(node.data.level)} : node.type === 'content.list' && (node.data?.ordered || node.props?.ordered || node.data?.style === 'ordered') ? {...node.props, kind: 'ordered'} : node.props;
        const slots = node.slots ? Object.fromEntries(Object.entries(node.slots).map(([slot, list]) => [slot, list.map((child) => map(child, node, false))])) : undefined;
        return {...node, type, ...(data ? {data} : {}), ...(props ? {props} : {}), ...(slots ? {slots} : {}), ...(template ? {extensions: {...node.extensions, template: true}} : {})};
      };
      const doc = editor.model.toJSON();
      const regions = doc.root.slots?.regions ?? [];
      const main = regions.find((region) => region.props?.name === 'main');
      if (!main) return map(doc.root, null, false);
      const parts = (name) => (regions.find((region) => region.props?.name === name)?.slots?.default ?? []).map((node) => map(node, null, true));
      return {id: main.id, type: 'layout.page', slots: {default: [...parts('header'), ...(main.slots?.default ?? []).map((node) => map(node, main, false)), ...parts('footer')]}};
    }, TYPES),
    block,
    /** The block whose text has the caret, or null. */
    typing: () => model((editor) => {
      const id = editor.model.typing?.id ?? null;
      const parent = id ? editor.model.place(id)?.parent : null;
      // The caret in a quote's or a list's own text is in that block, as the scenarios read it.
      return parent && ['content.quote', 'content.list'].includes(parent.type) && parent.slots && Object.values(parent.slots).flat().length === 1 ? parent.id : id;
    }),
    selected: () => model((editor) => (editor.model.typing ? null : editor.model.selected ?? null)),
    press: async (key) => {
      await page.keyboard.press(key);
      await settle();
    },
    type: async (text) => {
      await page.keyboard.type(text);
      await settle(250);
    },
    /** A click on the block's text puts the caret at its end. */
    clickText: async (id) => {
      // A block that holds text blocks (a site block's instance) is typed in at its first line.
      const lines = block(id).locator('h1, h2, h3, h4, p, li');
      const target = (await block(id).evaluate((node) => /^(H[1-6]|P|LI)$/u.test(node.tagName))) || !(await lines.count()) ? block(id) : lines.first();
      await reveal(target);
      const box = await target.boundingBox();
      // The pointer comes onto the line first and shows the gutter beside it, then presses the line's start.
      const y = box.y + Math.min(10, box.height / 2);
      await page.mouse.move(box.x + 4, y, {steps: 3});
      await settle(150);
      await page.mouse.click(box.x + 4, y);
      // S4 (1.11.0): a press chooses the outermost block first, one level deeper each press;
      // the press on the chosen text block puts the caret. Press again until it is there.
      for (let presses = 1; presses < 5 && !(await d.typing()); presses += 1) {
        await settle(400);
        await page.mouse.click(box.x + 4, y);
      }
      await page.keyboard.press(process.platform === 'darwin' ? 'Meta+ArrowDown' : 'Control+End');
      await settle();
    },
    /** A click on the block's own frame, outside its text: its left edge at mid-height. */
    clickFrame: async (id) => {
      const [x, y] = await ownPoint(id, 'edge');
      await page.mouse.click(x, y);
      await settle();
    },
    /** Choose any block the way a keyboard user can: through the Structure tab. */
    choose: async (id) => {
      if (await d.typing()) await d.press('Escape');
      const index = await model((editor, wanted) => editor.view().tree.findIndex((row) => row.id === wanted), id);
      // Below 75rem the left column is a drawer (owner decision 2026-12-04, tablet and phone
      // variant 3): on a tablet «Блоки» in the bar opens it, on a phone «Ещё» → «Структура
      // страницы». The drawer's panel is drawn at the end of the page.
      const column = await left.count() && await left.first().isVisible();
      const panel = column ? left : page.locator('.sf-drawer-panel').filter({has: page.locator('.sf-editor-left')});
      if (!column) {
        const blocks = page.locator(`${ed} .sf-editor-bar button[data-panel="left"]`);
        if (await blocks.count() && await blocks.first().isVisible()) await blocks.first().click();
        else {
          await page.locator(`${ed} .sf-editor-bar-more button`).first().click();
          await settle();
          await page.locator('[role="menuitem"]', {hasText: 'Структура страницы'}).first().click();
        }
        await settle(400);
      }
      await panel.locator('[role="tab"]', {hasText: 'Структура'}).first().click();
      await settle();
      // sf-editor 1.3.0 draws the Structure as sf-tree: a row is chosen by its name; a branch's
      // first button is its open/close toggle, which only folds it. Before 1.3.0, a list of buttons.
      if (index >= 0) {
        const row = panel.locator('[role="treeitem"]').nth(index);
        const name = row.locator('.sf-tree-item-name');
        await ((await name.count()) ? name.first() : row.locator('button').first()).click();
      }
      if (column) await left.locator('[role="tab"]', {hasText: 'Блоки'}).click();
      else {
        await page.keyboard.press('Escape');
        await settle(400);
      }
      // The keys act on the chosen block where a person works on it: the canvas.
      await page.evaluate(() => document.querySelector('#page-editor .sf-editor-canvas')?.focus({preventScroll: true}));
      await settle();
    },
    /** Nothing chosen: the page itself, from the path. */
    choosePage: async () => {
      if (await d.typing()) await d.press('Escape');
      await page.locator(`${ed} .sf-editor-path sf-button`).first().locator('button').click();
      await settle();
    },
    /** Hover a block: the gutter (+ and grip) stands beside it. */
    hover: async (id) => {
      const [x, y] = await ownPoint(id);
      await page.mouse.move(x, y, {steps: 3});
      await settle(200);
      return model((editor) => (editor.querySelector('.sf-editor-gutter')?.hidden ? null : editor.gutterId || null));
    },
    /** S3 (1.11.0): the catalogue lists one row per type, no variant cards. */
    rowPerType: true,
    /** S4 (1.11.0): the + and the grip stand at the chosen block, not the one under the pointer. */
    gutterAt: async (id) => {
      if ((await d.selected()) !== id) await d.choose(id);
      // The gutter stands only where the block is in view, as the pointer found it before.
      await reveal(block(id));
      await settle(200);
      return model((editor) => (editor.querySelector('.sf-editor-gutter')?.hidden ? null : editor.gutterId || null));
    },
    gutterPlus: async (id) => {
      await d.gutterAt(id);
      await page.locator(`${ed} .sf-editor-plus button`).click();
      await settle();
    },
    gripMenu: async (id) => {
      await d.gutterAt(id);
      await page.locator(`${ed} .sf-editor-grip button`).click();
      await settle();
    },
    /** Drag a block by its grip: before or after another block, or to its left or right edge. */
    dragGrip: async (id, target, where) => {
      await d.gutterAt(id);
      const grip = await page.locator(`${ed} .sf-editor-grip button`).boundingBox();
      await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
      await page.mouse.down();
      await page.mouse.move(grip.x + grip.width / 2 + 6, grip.y + grip.height / 2 + 6, {steps: 3});
      await drop(target, where);
    },
    /**
     * The + for a place in a parent. sf-editor's + stands in the gutter of a
     * block and inserts after it; an empty place is pressed itself. A place
     * at the start of a parent that has blocks has no + (reported by the check).
     */
    seamPlus: async (parent, index) => {
      const {nodes} = await import('./scenarios.mjs');
      const children = nodes(await d.doc()).filter((n) => n.parent === parent).map((n) => n.id);
      if (!children.length) {
        const empty = page.locator(`${ed} [data-sf-editor-empty="${parent}"]`).first();
        await reveal(empty);
        await empty.click();
      } else await d.gutterPlus(children[Math.max(0, index - 1)]);
      await settle(200);
    },
    /**
     * The open catalogue (+ or /), sf-editor 1.2.0: one list of the library's
     * sections, a section opened in place with «Назад», or what a search found.
     * `section` is the section it stands in (its «Назад» names it; / names
     * its section beside every option), null on the list of sections.
     */
    picker: () => page.evaluate(() => {
      const box = document.querySelector('#page-editor .sf-editor-pop');
      if (!box) return null;
      const heads = [...box.querySelectorAll('li[role="option"] .sf-editor-option-note')].map((s) => s.textContent.trim());
      const back = box.querySelector('.sf-editor-pop-back sf-button')?.getAttribute('text') ?? null;
      const listing = box.dataset.listing;
      return {
        listing,
        section: listing === 'sections' ? null : back ?? (heads.length && heads.every((head) => head === heads[0]) ? heads[0] : null),
        tabs: [],
        items: [...box.querySelectorAll('li[role="option"] .sf-editor-option-name')].map((name) => name.dataset.label ?? name.textContent.trim()),
        heads,
      };
    }),
    /** Opens a section of the catalogue's list, going back to the list first when another one is open. */
    pickerSection: async (section) => {
      const back = pop.locator('.sf-editor-pop-back sf-button');
      if (await back.count()) {
        if ((await back.first().getAttribute('text')) === section) return;
        await back.first().locator('button').click();
        await settle();
      }
      const row = pop.locator('li[role="option"][data-section]').filter({has: page.locator(`.sf-editor-option-name[data-label="${section}"]`)});
      if (await row.count()) await row.first().click();
      await settle();
    },
    /**
     * Pick an entry by name; with a variant, the variant (its type's name
     * under it). An option is the li itself. On the list of sections the
     * entry is found by the catalogue's search.
     */
    pick: async (entry, variant) => {
      const options = pop.locator('li[role="option"][data-item]');
      const wanted = () => (variant
        ? options.filter({has: page.locator(`.sf-editor-option-name[data-label="${variant}"]`)}).filter({has: page.locator('.sf-editor-option-sub', {hasText: entry})})
        : options.filter({has: page.locator(`.sf-editor-option-name[data-label="${entry}"]`)}));
      if (!(await wanted().count()) && (await pop.locator('sf-input input').count())) {
        await pop.locator('sf-input input').fill(variant ?? entry);
        await settle();
      }
      // A type listed only by its variants (the CTA's «Заголовок и текст») is picked by its first one.
      const typed = options.filter({has: page.locator('.sf-editor-option-sub', {hasText: entry})});
      if (await wanted().count()) await wanted().first().click();
      else if (!variant && (await typed.count())) await typed.first().click();
      else if (variant) {
        // S3 (1.11.0): one row per type; it goes in as its first variant and the
        // variant is chosen after the insert, in the right panel's «Вариант».
        if (await pop.locator('sf-input input').count()) {
          await pop.locator('sf-input input').fill(entry);
          await settle();
        }
        const ids = (doc) => [doc.id, ...Object.values(doc.slots ?? {}).flat().flatMap(ids)];
        const before = new Set(ids(await d.doc()));
        await options.filter({has: page.locator(`.sf-editor-option-name[data-label="${entry}"]`)}).first().click();
        await settle(300);
        let button = right.locator(`sf-button[text="${variant}"] button`).first();
        if (!(await button.count())) {
          // 1.12.0 (owner remark 7): an empty box goes in with a typed-in line in
          // its first place, so the panel is the line's; the variant is the
          // box's: the box is chosen, as a person would.
          const added = (node) => (before.has(node.id) ? Object.values(node.slots ?? {}).flat().map(added).find(Boolean) : node);
          const box = added(await d.doc());
          if (box) {
            await d.choose(box.id);
            button = right.locator(`sf-button[text="${variant}"] button`).first();
          }
        }
        if (await button.count()) await button.click();
      }
      await settle(300);
    },
    pickerSearch: async (query) => {
      await pop.locator('input').fill(query);
      await settle();
    },
    /**
     * The library on the left: its sections (or the open section's entries)
     * and its groups' headings. A variant's entry names its type beside it
     * (search lists «Заголовок и текст», «Призыв к действию»); both count.
     */
    library: () => page.evaluate(() => {
      const box = document.querySelector('#page-editor .sf-editor-left');
      const name = (item) => item.querySelector('.sf-editor-item-name')?.getAttribute('text') ?? '';
      const items = [...box.querySelectorAll('.sf-editor-item:not(.sf-editor-variant)')];
      const noted = items.flatMap((item) => {
        const note = item.querySelector('.sf-editor-item-note')?.textContent.trim() ?? '';
        return item.dataset.item?.includes('#') && note && !/\d/u.test(note) && note !== name(item) ? [name(item), note] : [name(item)];
      });
      return {
        tabs: [...box.querySelectorAll('.sf-editor-kinds button')].map((b) => ({name: b.textContent.replace(/\d+/gu, '').trim(), pressed: b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true'})),
        // A variant's entry and its type's own name the same block once.
        items: [...new Set([...[...box.querySelectorAll('.sf-editor-section-name')].map((section) => section.getAttribute('text')), ...noted])],
        heads: [...box.querySelectorAll('.sf-editor-group > h3')].map((h) => (h.querySelector('span') ?? h).textContent.trim()),
        favourites: [...new Set(items.filter((item) => item.querySelector('.sf-editor-star [aria-pressed="true"], .sf-editor-star[aria-pressed="true"]')).map(name))],
      };
    }).then((seen) => ({...seen, items: seen.items.map((own) => ENTRIES[own] ?? own)})),
    /** A section of the library, opened from the list of sections (from another section, back first). */
    librarySection: async (section) => {
      await d.libraryBack();
      const row = left.locator('.sf-editor-section-name', {hasText: exact(section)});
      if (await row.count()) await row.first().locator('button').click();
      await settle();
    },
    libraryBack: async () => {
      const back = left.locator('.sf-editor-back button');
      if (await back.count()) await back.first().click();
      await settle();
    },
    librarySearch: async (query) => {
      await left.locator('.sf-editor-search input').fill(query);
      await settle();
    },
    focusLibrarySearch: async () => {
      await left.locator('.sf-editor-search input').click();
      await settle();
    },
    /** An entry not in view (in the other tab) is found by the search, as a person would. */
    findEntry: async (entry) => {
      if (await d.libraryItem(entry).count()) return async () => {};
      await d.librarySearch(entry);
      return async () => d.librarySearch('');
    },
    libraryItem: (entry) => left.locator('.sf-editor-item:not(.sf-editor-variant)').filter({has: page.locator(`sf-button.sf-editor-item-name[text="${entry}"]`)}).first(),
    favourite: async (entry) => {
      const done = await d.findEntry(entry);
      await d.libraryItem(entry).locator('.sf-editor-star button').click();
      await settle();
      await done();
    },
    /** A click in the library inserts after the chosen block. */
    libraryClick: async (entry) => {
      const done = await d.findEntry(entry);
      const box = await d.libraryItem(entry).boundingBox();
      await page.mouse.click(box.x + 20, box.y + 20);
      await settle(300);
      await done();
    },
    libraryDrag: async (entry, target, where) => {
      const done = await d.findEntry(entry);
      await d.libraryItem(entry).scrollIntoViewIfNeeded();
      const box = await d.libraryItem(entry).boundingBox();
      await page.mouse.move(box.x + 20, box.y + 20);
      await page.mouse.down();
      await page.mouse.move(box.x + 30, box.y + 30, {steps: 3});
      await drop(target, where);
      await done();
    },
    /** The chosen block's menu: sf-editor has no toolbar; a press on the grip opens it. */
    toolbarMenu: async () => {
      const id = await d.selected();
      if (id) await d.gripMenu(id);
    },
    menuItems: () => page.locator(`${ed} .sf-editor-menu [role="menuitem"]`).evaluateAll((all) => all.map((item) => (item.querySelector('.sf-context-menu-label, [class*="label"]') ?? item).textContent.trim())).then((items) => items.map((own) => Object.entries(MENU).find(([, mine]) => mine === own)?.[0] ?? own)),
    menu: async (item) => {
      await page.locator(`${ed} .sf-editor-menu [role="menuitem"]`, {hasText: MENU[item] ?? item}).first().click();
      await settle(300);
    },
    toolbarAction: async (title) => {
      await right.locator(`sf-button[text^="${title}"] button`).first().click();
      await settle(300);
    },
    /** The right panel: its heading, its tabs and its fields' labels. */
    panel: () => page.evaluate(() => {
      const box = document.querySelector('#page-editor .sf-editor-right');
      return {
        title: box.querySelector('.sf-editor-panel-title')?.textContent.trim() ?? '',
        note: box.querySelector('.sf-editor-locked-note')?.textContent.trim() ?? '',
        tabs: [...box.querySelectorAll('[role="tab"]')].map((b) => b.textContent.trim()),
        fields: [...box.querySelectorAll('.sf-editor-field, .sf-editor-modifiers-row')].map((f) => f.querySelector('.sf-editor-field-label')?.textContent.trim() ?? ''),
      };
    }).then((seen) => ({...seen, title: TITLES[seen.title] ?? seen.title, fields: seen.fields.map((own) => Object.entries(LABELS).find(([, list]) => list.includes(own))?.[0] ?? own)})),
    /**
     * A tab of the right panel. sf-tabs folds the tabs that do not fit the
     * panel into «Ещё (n)» (overflow "more"): a person opens it and picks the tab there.
     */
    panelTab: async (tab) => {
      const own = right.locator('[role="tab"]', {hasText: tab}).first();
      if (await own.isVisible()) await own.click();
      else {
        await right.locator('.sf-tabs-more button').first().click();
        await settle();
        await page.locator('[role^="menuitem"]:visible', {hasText: exact(tab)}).first().click();
      }
      await settle();
    },
    field: async (label) => {
      const own = await ownLabel(label);
      if (!own) return null;
      const found = await page.evaluate((wanted) => {
        // A parameter is a field headed by its label; the Data tab's controls carry their label themselves.
        const headed = [...document.querySelectorAll('#page-editor .sf-editor-right :is(.sf-editor-field, .sf-editor-modifiers-row)')].find((f) => f.querySelector('.sf-editor-field-label')?.textContent.trim() === wanted);
        const control = headed
          ? [...headed.querySelectorAll('sf-switch, sf-dropdown, sf-input, sf-select, sf-textarea, sf-button-group, sf-segmented')].find((c) => !c.classList.contains('sf-editor-expose'))
          : [...document.querySelectorAll('#page-editor .sf-editor-right [label]')].find((c) => c.getAttribute('label') === wanted && /^SF-(SWITCH|DROPDOWN|INPUT|SELECT|TEXTAREA|BUTTON-GROUP|SEGMENTED)$/u.test(c.tagName));
        if (!control) return null;
        const fld = headed ?? control.closest('.sf-editor-field') ?? control.parentElement;
        let value;
        if (control.tagName === 'SF-SWITCH') value = control.checked ? 'Да' : 'Нет';
        else if (control.tagName === 'SF-DROPDOWN') value = (control.options ?? control.items ?? []).find((o) => String(o.value) === String(control.value))?.text ?? (control.options ?? control.items ?? []).find((o) => String(o.value) === String(control.value))?.label ?? String(control.value ?? '');
        else if (control.tagName === 'SF-BUTTON-GROUP' || control.tagName === 'SF-SEGMENTED') value = [...control.querySelectorAll('button')].find((button) => button.getAttribute('aria-checked') === 'true' || button.getAttribute('aria-pressed') === 'true')?.textContent.trim() ?? String(control.value ?? '');
        else value = String(control.value ?? '');
        const origin = fld.querySelector('.sf-editor-origin');
        return {value, origin: origin?.textContent.trim().toLowerCase() ?? null, own: origin?.dataset.origin === 'block', disabled: Boolean(fld.querySelector('[disabled]'))};
      }, own);
      if (!found) return null;
      let value = back(label, found.value);
      if (INVERTED.has(label)) value = value === 'Да' ? 'Нет' : 'Да';
      // sf-editor names a value of this block «Блок» and of this screen the screen's kind («Экран»).
      const origin = found.origin === 'блок' ? 'этот блок' : found.origin === 'экран' ? screen : found.origin;
      return {...found, value, origin};
    },
    setField: async (label, value) => {
      const own = await ownLabel(label);
      let wanted = VALUES[label]?.[value] ?? value;
      if (INVERTED.has(label)) wanted = wanted === 'Да' ? 'Нет' : 'Да';
      const control = controlOf(own);
      const tag = await control.evaluate((element) => element.tagName);
      if (tag === 'SF-SWITCH') {
        const on = await control.evaluate((element) => Boolean(element.checked));
        if (on !== (wanted === 'Да' || wanted === true)) await control.locator('input, [role="switch"]').first().click();
      } else if (tag === 'SF-DROPDOWN' || tag === 'SF-SELECT') {
        await control.locator('button, [role="combobox"]').first().click();
        await settle();
        await page.locator('[role="option"]:visible', {hasText: exact(String(wanted))}).first().click();
      } else if (tag === 'SF-BUTTON-GROUP' || tag === 'SF-SEGMENTED') {
        // sf-segmented (the track that took over sf-button-group's segmented look, set 1.1.0) folds into its dropdown when its labels do not fit (C47).
        const own = control.locator('button', {hasText: exact(String(wanted))}).first();
        if (await own.isVisible()) await own.click();
        else {
          await control.locator('sf-dropdown button, sf-dropdown [role="combobox"]').first().click();
          await settle();
          await page.locator('[role="option"]:visible', {hasText: exact(String(wanted))}).first().click();
        }
      } else {
        const field = control.locator('input, textarea').first();
        await field.fill(String(wanted));
        await field.press('Tab');
        // Firefox on macOS tabs between text fields only: from the last one the
        // focus goes to the browser's own bar, which a headless run has not, so
        // it stays and the field never commits. A person's Tab leaves it.
        if (await field.evaluate((element) => element.ownerDocument.activeElement === element)) await field.evaluate((element) => element.blur());
      }
      await settle(300);
    },
    resetField: async (label) => {
      const own = await ownLabel(label);
      await fieldOf(own).locator('.sf-editor-reset button').first().click();
      await settle(300);
    },
    /**
     * «Показать как»: a segmented track of the states. Over SIMAI Framework's
     * sf-segmented 1.6.0 (C47) a track whose labels do not fit folds into its
     * dropdown; a person then opens it and picks the state there.
     */
    preview: async (state) => {
      const track = right.locator('sf-segmented, sf-button-group').filter({hasText: state}).first();
      const own = track.locator('button', {hasText: exact(state)}).first();
      if (await own.isVisible()) await own.click();
      else {
        await track.locator('sf-dropdown button, sf-dropdown [role="combobox"]').first().click();
        await settle();
        await page.locator('[role="option"]:visible', {hasText: exact(state)}).first().click();
      }
      await settle();
    },
    /** What the page prints on a site: the «Результат» dialog's HTML. sf-editor prints the whole page; a block's part is cut from it. */
    html: async (id) => {
      const whole = await d.output('HTML');
      if (!id) return whole;
      return page.evaluate(([text, wanted]) => new DOMParser().parseFromString(text, 'text/html').querySelector(`[data-sf-composition-id="${wanted}"]`)?.outerHTML ?? '', [whole, id]);
    },
    markdown: async () => d.output('Markdown'),
    output: async (tab) => {
      const opened = () => page.evaluate(() => (document.querySelector('.sf-editor-output-body')?.getBoundingClientRect().width ?? 0) > 0);
      await page.locator(`${ed} .sf-editor-output-open button`).click();
      // The dialog opens in a few frames; a loaded run (Firefox) needs longer than 400 ms.
      for (let waited = 0; waited < 3000 && !(await opened()); waited += 200) await settle(200);
      if (!(await opened())) throw new Error('«Результат» did not open the dialog');
      // sf-modal shows its content outside the editor's element.
      await page.locator(`.sf-editor-output-body sf-tabs sf-button[text="${tab}"] button`).first().click();
      await page.locator(`.sf-editor-output-text[aria-label="${tab}"]`).waitFor();
      await settle(300);
      const text = await page.locator('.sf-editor-output-text').first().textContent();
      await page.keyboard.press('Escape');
      await settle();
      // The dialog gives focus back to «Результат» on the bar, where the editor's keys rest; a person goes back to the page.
      await page.evaluate(() => document.querySelector('#page-editor .sf-editor-canvas')?.focus({preventScroll: true}));
      return text ?? '';
    },
    screen: async (which) => {
      screen = which;
      await page.locator(`${ed} .sf-editor-bar .sf-editor-screens button`).nth(SCREENS[which]).click();
      await settle(300);
    },
    undo: () => d.press('ControlOrMeta+z'),
    redo: () => d.press('ControlOrMeta+Shift+z'),
    /** What the host grants: an author writes only in text areas. */
    grant: async (rights) => {
      await page.evaluate((wanted) => globalThis.uiEditor.host.setRights(wanted === 'author' ? {layout: false, builder: false} : {}), rights);
      await settle(300);
    },
    /** The site's theme, set in the host's settings. */
    siteTheme: async (theme) => {
      await page.evaluate((wanted) => globalThis.uiEditor.host.setTheme(wanted === 'компактная' ? 'compact' : 'default'), theme);
      await settle(300);
    },
    /**
     * The template's own edit. Up to sf-editor 1.14 «Изменить шаблон» in the
     * bar on a chosen template part, then «Готово»; from 1.15.0 (a page from
     * parts, one part edited at a time) a press on the dimmed template part
     * makes it the part edited, and «Готово» is the part switch back on the
     * page's content. The driver takes whichever the build draws.
     */
    editTemplate: async (id) => {
      const switcher = page.locator(`${ed} .sf-editor-part-switch`);
      if (!(await switcher.count())) {
        await d.choose(id);
        await page.locator(`${ed} .sf-editor-bar-start sf-button`, {hasText: 'Изменить шаблон'}).locator('button').click();
        await settle();
        return;
      }
      await reveal(block(id));
      await block(id).click();
      await settle();
    },
    templateDone: async () => {
      const switcher = page.locator(`${ed} .sf-editor-part-switch`);
      if (!(await switcher.count())) {
        await page.locator(`${ed} .sf-editor-bar-start sf-button`).filter({hasText: 'Готово'}).locator('button').click();
        await settle();
        return;
      }
      await switcher.locator('button').click();
      await page.locator(`${ed} .sf-editor-menu [role="menuitem"]`, {hasText: 'Содержимое'}).first().click();
      await settle();
    },
    builder: () => model((editor) => (editor.builder ? {name: editor.builder.name ?? '', root: editor.builder.from ?? editor.builder.root ?? editor.model.selected ?? null} : null)),
    /** In the builder: tick what the author may change («Секция · Фон» names the field). */
    /** «Секция · Фон»: the builder opens on the copy's first block; a person goes up to the named block (Esc), then exposes its field. */
    expose: async (label) => {
      const [owner, field] = label.includes(' · ') ? label.split(' · ') : [null, label];
      await page.evaluate(() => document.querySelector('#page-editor .sf-editor-canvas')?.focus({preventScroll: true}));
      for (let i = 0; owner && i < 3 && !(await d.panel()).title.startsWith(owner); i += 1) await d.press('Escape');
      await fieldOf(field).locator('sf-switch.sf-editor-expose').locator('input, [role="switch"]').first().click();
      await settle();
    },
    builderName: async (text) => {
      await page.locator(`${ed} .sf-editor-builder-bar sf-input input`).fill(text);
      await settle();
    },
    builderSave: async () => {
      await page.locator(`${ed} .sf-editor-builder-bar sf-button`).last().locator('button').click();
      await settle(400);
    },
    /** The text the page shows somewhere: a note, a status, a state inside a block. */
    shows: (text) => page.locator('body', {hasText: SAYS[text] ?? text}).count().then(Boolean),
    blockText: (id) => block(id).innerText(),
    locked: (id) => block(id).evaluate((element) => Boolean(element.closest('.sf-editor-locked'))),
    /** Whether a person can type in a block: it holds text the rights leave open. */
    editable: (id) => model((editor, wanted) => {
      const texts = [];
      const walk = (node) => {
        if (editor.model.isText(node.id)) texts.push(node.id);
        for (const list of Object.values(node.slots ?? {})) list.forEach(walk);
      };
      const node = editor.model.node(wanted);
      if (node) walk(node);
      return texts.some((text) => !editor.model.lockOf(text));
    }, id),
    classes: (id) => block(id).evaluate((element) => [...element.classList]),
    roleSwitch: () => page.locator('[aria-label*="Роль"], [data-role-switch]').count().then(Boolean),
    faded: (id) => block(id).evaluate((element) => Boolean(element.closest('.sf-editor-hidden-here'))),
    /** Drawn paler: a template part while the page is edited (1.15.0: any part not being edited, lock «part»). */
    dimmed: (id) => model((editor, wanted) => ['template', 'part'].includes(editor.model.lockOf(wanted)), id),
    /** The variants shown in the library or the catalogue: entries of a type's variant. */
    variants: () => page.evaluate(() => [
      ...[...document.querySelectorAll('#page-editor .sf-editor-left .sf-editor-variant')].map((item) => item.querySelector('.sf-editor-item-name')?.getAttribute('text')),
      ...[...document.querySelectorAll('#page-editor .sf-editor-pop li[role="option"]')].filter((option) => option.dataset.item?.includes('#')).map((option) => option.querySelector('.sf-editor-option-name')?.dataset.label),
    ]),
    /** The Data tab's field mapping: the shape's field → the source's field. */
    mapping: () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#page-editor .sf-editor-mapping sf-dropdown')].map((s) => [s.getAttribute('label'), String(s.value ?? '')]))),
    /** The blocks a + may insert into, for the current rights: the parents of the blocks that get a gutter, and the empty places. */
    seams: () => model((editor) => {
      const out = new Set();
      for (const element of editor.querySelectorAll('.sf-editor-page [data-sf-composition-id]')) {
        const at = editor.model.place(element.getAttribute('data-sf-composition-id'));
        if (at?.parent && editor.model.choosable(at.node) && !editor.model.placeLock(at.parent.id)) out.add(at.parent.id);
      }
      for (const empty of editor.querySelectorAll('[data-sf-editor-empty]')) if (!editor.model.placeLock(empty.dataset.sfEditorEmpty)) out.add(empty.dataset.sfEditorEmpty);
      return [...out];
    }),
    /** A block's own items: sf-editor 1.0.2 edits none in place, so these do nothing. */
    itemAction: async () => {},
    addItem: async () => {},
    pickIcon: async () => {},
    /** A column more: «Добавить колонку» in the chosen columns block's panel. */
    addColumn: async (id) => {
      await d.choose(id);
      await right.locator('.sf-editor-actions sf-button', {hasText: 'колонк'}).locator('button').first().click();
      await settle(300);
    },
    /** An empty named place of a block (the split hero's picture): pressing it opens the catalogue narrowed to what the place takes; the picture is picked from it. */
    slotAdd: async (id) => {
      await block(id).locator('[data-sf-editor-empty]').first().click();
      await settle(300);
      const options = pop.locator('li[role="option"]');
      const picture = options.filter({has: page.locator('.sf-editor-option-name[data-label="Изображение"]')});
      if (await picture.count()) await picture.first().click();
      else if (await options.count()) await options.first().click();
      await settle(300);
    },
    reload: async () => {
      await reload(page);
      await page.waitForSelector(`${ed} .sf-editor-page [data-sf-composition-id]`);
      await settle(400);
    },
    tabTo: async (target) => {
      if (target !== 'canvas') return false;
      await page.mouse.click(1, 1);
      for (let i = 0; i < 60; i += 1) {
        await page.keyboard.press('Tab');
        if (await d.focusOnCanvas()) return true;
      }
      return false;
    },
    focusOnCanvas: () => page.evaluate(() => Boolean(document.activeElement?.closest('#page-editor .sf-editor-canvas'))),
    /** Bring the editor to a state for the accessibility scan. */
    reach: async (state) => {
      const first = await model((editor) => editor.view().tree.find((row) => editor.model.isText(row.id) && !editor.model.lockOf(row.id))?.id);
      if (state === 'nothing chosen') await d.choosePage();
      else if (state === 'a block chosen') await d.choose(first);
      else if (state === 'typing') await d.clickText(first);
      else if (state === 'the + list open') {
        await d.press('Escape');
        await d.gutterPlus(first);
      } else if (state === 'the Data tab') {
        await d.press('Escape');
        const cards = await model((editor) => editor.view().tree.find((row) => editor.model.node(row.id)?.type === 'demo.cards')?.id);
        await d.choose(cards);
        await d.panelTab('Данные');
      }
      await settle(300);
    },
    axe: async () => {
      if (!(await page.evaluate(() => Boolean(globalThis.axe)))) await page.addScriptTag({content: axeSource});
      return page.evaluate(async () => {
        const answer = await globalThis.axe.run(document, {resultTypes: ['violations']});
        return answer.violations.flatMap((v) => v.nodes.map((n) => `${v.id} ${n.target.join(' ')}`));
      });
    },
  };

  let screen = 'компьютер';
  /** The first of sf-editor's names for a prototype's field that the right panel has. */
  const ownLabel = (label) => page.evaluate((list) => list.find((own) => [...document.querySelectorAll('#page-editor .sf-editor-right .sf-editor-field-label')].some((name) => name.textContent.trim() === own) || document.querySelector(`#page-editor .sf-editor-right [label="${own}"]`)) ?? null, LABELS[label] ?? [label]);
  /** A field of the right panel, by its label. */
  const fieldOf = (own) => right.locator('.sf-editor-field, .sf-editor-modifiers-row').filter({has: page.locator('.sf-editor-field-label', {hasText: exact(own ?? '')})}).first();
  /** A parameter's control: in the field its label heads, or a Data tab control that carries the label itself. */
  const controlOf = (own) => fieldOf(own).locator('sf-switch:not(.sf-editor-expose), sf-segmented, sf-dropdown, sf-input, sf-select, sf-textarea, sf-button-group').or(right.locator(`[label="${own}"]`)).first();

  /**
   * A point of the block itself, not of a block inside it nor of the gutter:
   * its frame's edges first, then anywhere on it. A block that its children
   * fill has none, and the block's middle is used.
   */
  async function ownPoint(id, fallback = 'middle') {
    await reveal(block(id));
    const box = await block(id).boundingBox();
    // Its edges first, and its start beside the children (a list's markers stand there).
    const edges = [[0.5, 2], [0.5, box.height - 2], [box.width - 2, 0.5], [0.85, 2], [0.15, box.height - 2], [4, 0.25], [4, 0.5], [4, 0.75]];
    const grid = [];
    for (let fy = 0.05; fy < 1; fy += 0.15) for (let fx = 0.05; fx < 1; fx += 0.15) grid.push([fx, fy]);
    const points = [...edges, ...grid].map(([fx, fy]) => [box.x + (fx <= 1 ? box.width * fx : fx), box.y + (fy <= 1 ? box.height * fy : fy)]);
    const at = await page.evaluate(([wanted, list]) => list.find(([x, y]) => {
      const hit = document.elementFromPoint(x, y);
      return hit && !hit.closest('.sf-editor-gutter') && hit.closest('[data-sf-composition-id]')?.getAttribute('data-sf-composition-id') === wanted;
    }) ?? null, [id, points]);
    // With no point of its own, the block's right edge (a frame click) or its middle (a hover).
    return at ?? (fallback === 'edge' ? [box.x + box.width - 2, box.y + box.height / 2] : [box.x + box.width / 2, box.y + box.height / 2]);
  }

  /** Move the held pointer onto the target and let go: above or below it, or at its side. */
  async function drop(target, where) {
    await reveal(block(target));
    const box = await block(target).boundingBox();
    const x = where === 'left' ? box.x + Math.min(20, box.width * 0.08) : where === 'right' ? box.x + box.width - Math.min(20, box.width * 0.08) : box.x + box.width / 2;
    const y = where === 'before' ? box.y + 3 : where === 'after' ? box.y + box.height - 3 : box.y + box.height / 2;
    await page.mouse.move(x, y, {steps: 8});
    // 1.12.0 (owner 2026-12-12): a side drop is offered after the pointer is
    // held at the side for SIDE_HOLD (500 ms); passing by goes between blocks.
    await settle(where === 'left' || where === 'right' ? 700 : 150);
    await page.mouse.move(x + 1, y, {steps: 2});
    await page.mouse.up();
    await settle(300);
  }

  void origin;
  return d;
}
