// One scenario of the stand, inside the frame the bar page gives it: the
// released sf-editor with a page, and for some scenarios a tiny host of the
// document port kept in localStorage. Nothing leaves the browser.
import {documents} from './documents.js';
import {HAND} from './hand.js';

const params = new URLSearchParams(location.search);
const scenario = params.get('s') || 'empty';
const option = params.get('opt') || '';
const stage = document.querySelector('#stage');
const text = (value) => [{type: 'text', value}];
const copy = (value) => JSON.parse(JSON.stringify(value));
const DOC = {schema: 'simai.composition.document', schema_version: 1, profile: 'ui-layout', locale: 'ru'};
const say = (line) => { try { window.parent.standLog?.(line); } catch { /* the frame opened alone */ } };

/** A layout page around the blocks of a Markdown article. */
const pageOf = (id, blocks, more = []) => ({...DOC, id, root: {id: 'root', type: 'layout.page', slots: {default: [
  {id: 's1', type: 'layout.section', props: {width: 'normal'}, slots: {default: [{id: 'a1', type: 'layout.area', slots: {default: copy(blocks)}}]}},
  ...more,
]}}});
const columns = {id: 's2', type: 'layout.section', props: {width: 'normal'}, slots: {default: [
  {id: 'c1', type: 'layout.columns', props: {columns: {xs: 1, md: 2}}, slots: {columns: [
    {id: 'a2', type: 'layout.area', slots: {default: [{id: 'h2l', type: 'content.heading', data: {level: 2, content: text('Слева')}}, {id: 'p2l', type: 'content.paragraph', data: {content: text('Колонка на компьютере, строка на телефоне.')}}]}},
    {id: 'a3', type: 'layout.area', slots: {default: [{id: 'h2r', type: 'content.heading', data: {level: 2, content: text('Справа')}}, {id: 'p2r', type: 'content.paragraph', data: {content: text('Перетащите блок за ручку к краю соседнего.')}}]}},
  ]}},
]}};
const long = () => pageOf('long', documents.long.root.slots.default, [columns]);
const short = (id) => pageOf(id, [
  {id: 'h1', type: 'content.heading', data: {level: 1, content: text('Страница для проверки')}},
  {id: 'p1', type: 'content.paragraph', data: {content: text('Измените этот текст.')}},
  {id: 'p2', type: 'content.paragraph', data: {content: text('И этот тоже можно.')}},
]);
const empty = () => ({...DOC, id: 'empty', root: {id: 'root', type: 'layout.page', slots: {default: []}}});

// A host's own block with a list inside, as a mail block has.
const stepsType = {
  schema: 'simai.composition.type-manifest', schema_version: 1, type: 'demo.steps', version: '1.0.0', category: 'content', mode: 'leaf',
  profiles: ['structured-content', 'ui-layout'],
  data_schema: {type: 'object', required: ['heading', 'items'], additionalProperties: false, properties: {
    heading: {type: 'string', minLength: 1, maxLength: 120},
    items: {type: 'array', maxItems: 12, items: {type: 'object', required: ['title'], additionalProperties: false, properties: {title: {type: 'string', maxLength: 120}, text: {type: 'string', maxLength: 400}}}},
  }},
  props_schema: {type: 'object', additionalProperties: false, properties: {}},
  presentation: {views: ['default'], presets: [], modifiers: []}, slots: {}, renderer: {kind: 'registered', name: 'demo.steps'}, assets: [], capabilities: ['html'],
  catalogue: {group: 'text', label_key: 'demo.steps.name', keywords: {en: ['steps'], ru: ['шаги']}},
};
const stepsEditor = {
  schema: 'simai.composition.editor-manifest', schema_version: 1, type: 'demo.steps', type_version: '1.0.0',
  fields: [{
    key: 'heading', plane: 'data', target: 'heading', property: {type: 'string', version: 2}, constraints: {min_length: 1, max_length: 120},
    group: 'basic', visibility: 'visible', label_key: 'demo.steps.heading', help_key: 'demo.steps.heading_help',
    capability_hints: ['composition.data.heading'], permission_hints: ['composition.node.update'], owner: 'demo/steps',
  }],
};
const stepsWords = {
  ru: {'demo.steps.name': 'Шаги', 'demo.steps.heading': 'Заголовок', 'demo.steps.heading_help': 'Строка над списком шагов'},
  en: {'demo.steps.name': 'Steps', 'demo.steps.heading': 'Title', 'demo.steps.heading_help': 'The line above the steps'},
};
const escapeHtml = (value) => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const drawSteps = ({node}) => `<div data-sf-composition-id="${escapeHtml(node.id)}" class="flex flex-col gap-1 p-2 radius-1 bg-surface-container"><strong>${escapeHtml(node.data?.heading)}</strong><ol class="m-0">${(node.data?.items ?? []).map((item) => `<li><b>${escapeHtml(item.title)}</b>${item.text ? ` — ${escapeHtml(item.text)}` : ''}</li>`).join('')}</ol></div>`;
const letter = () => pageOf('letter', [
  {id: 'h1', type: 'content.heading', data: {level: 1, content: text('Здравствуйте!')}},
  {id: 'p1', type: 'content.paragraph', data: {content: text('Спасибо за регистрацию. Ниже три шага, чтобы начать.')}},
  {id: 'steps', type: 'demo.steps', data: {heading: 'Три шага', items: [{title: 'Подтвердите адрес', text: 'по ссылке из письма'}, {title: 'Заполните профиль', text: 'имя и телефон'}, {title: 'Запишитесь на занятие', text: 'в расписании'}]}},
  {id: 'p2', type: 'content.paragraph', data: {content: text('С уважением, команда.')}},
]);

// Blocks this editor does not know: a preserved Docara block (content.foreign)
// and a block of a type no one registered here.
const foreign = () => pageOf('foreign', [
  {id: 'h1', type: 'content.heading', data: {level: 1, content: text('Страница с чужими блоками')}},
  {id: 'p1', type: 'content.paragraph', data: {content: text('Ниже блок Docara, сохранённый как есть, и блок неизвестного типа.')}},
  {id: 'hero', type: 'content.foreign', data: {source: 'markdown', raw: ':::hero\ntitle: Документация SIMAI\n:::'}},
  {id: 'p2', type: 'content.paragraph', data: {content: text('Текст между ними правится как обычно.')}},
  {id: 'promo', type: 'shop.promo', data: {title: 'Скидка 10%', until: '2026-12-31'}},
  {id: 'p3', type: 'content.paragraph', data: {content: text('Чужие блоки можно двигать и удалять; при сохранении они остаются как были.')}},
]);

/** The blocks of a saved page, depth first: «s1 a1 p1» is the empty page's starter. */
function blocksOf(page) {
  const out = [];
  const visit = (node) => { if (!node) return; if (node.type !== 'layout.page') out.push(`${node.id}:${node.type.replace(/^(layout|content)\./, '')}`); for (const list of Object.values(node.slots ?? {})) list.forEach(visit); };
  visit(page?.root);
  return out.join(' ') || 'ничего';
}

/** The stand's host of simai.document-port: one page in localStorage. */
const KEY = `sf-editor-stand:${scenario}`;
function host(first, {rights = {save: true}, refuse = '', capabilities = []} = {}) {
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const write = (store) => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* a private window: kept until reload only */ } memory = store; };
  const now = () => new Date().toISOString();
  let memory = read() ?? {revision: '1', values: {ru: first}, drafts: [{revision: '1', at: now(), languages: ['ru'], author: 'Стенд'}], old: {1: {ru: first}}, publications: [], published: null};
  memory.drafts ??= []; memory.old ??= {}; memory.publications ??= []; memory.published ??= null;
  const current = () => ({revision: memory.revision, languages: ['ru'], values: copy(memory.values)});
  const newDraft = (values, extra = {}) => {
    const revision = String(Number(memory.revision) + 1);
    write({...memory, revision, values, drafts: [{revision, at: now(), languages: ['ru'], author: 'Вы', ...extra}, ...memory.drafts].slice(0, 40), old: {...memory.old, [revision]: copy(values)}});
  };
  const publish = (revision, from) => {
    const publication = {id: `p${memory.publications.length + 1}`, revision, state: 'published', at: now(), languages: ['ru'], author: 'Вы', ...(from ? {from} : {})};
    write({...memory, published: publication, publications: [publication, ...memory.publications.map((entry) => ({...entry, state: 'superseded'}))]});
    return publication;
  };
  return {
    id: 'simai.document-port', capabilities,
    async send(intent, payload) {
      if (intent === 'document.load') {
        say(`хост ← document.load · ответ applied, версия ${memory.revision}`);
        return {answer: 'applied', data: {target: {level: 'page', ref: `stand:${scenario}`}, ...current(), rights, limits: {max_nodes: 2000, max_bytes: 1048576}, ...(capabilities.includes('publish') ? {published: memory.published} : {})}};
      }
      if (intent === 'history.list' && capabilities.includes('history')) {
        say(`хост ← history.list ${JSON.stringify(payload)} · ответ applied`);
        const drafts = payload.before ? memory.drafts.slice(memory.drafts.findIndex((entry) => entry.revision === payload.before) + 1) : memory.drafts;
        const limit = payload.limit ?? 20;
        return {answer: 'applied', data: {drafts: drafts.slice(0, limit), publications: memory.publications.slice(0, limit), more: {drafts: drafts.length > limit, publications: memory.publications.length > limit}}};
      }
      if (intent === 'document.restore' && capabilities.includes('history')) {
        if (payload.expected_revision !== memory.revision) { say('хост ← document.restore · ответ conflict stale-revision'); return {answer: 'conflict', reason: 'stale-revision', current_revision: memory.revision, current: current()}; }
        const values = memory.old[payload.revision];
        if (!values) { say('хост ← document.restore · ответ refused not-found'); return {answer: 'refused', reason: 'not-found'}; }
        newDraft(copy(values), {restored_from: payload.revision});
        say(`хост ← document.restore ${JSON.stringify(payload)} · ответ applied, версия ${memory.revision}`);
        return {answer: 'applied', data: {revision: memory.revision, values: copy(values)}};
      }
      if ((intent === 'document.publish' || intent === 'document.rollback') && capabilities.includes('publish')) {
        if (!rights.publish) { say(`хост ← ${intent} · ответ refused access-denied`); return {answer: 'refused', reason: 'access-denied'}; }
        if ((memory.published?.id ?? null) !== payload.expected_published) { say(`хост ← ${intent} · ответ conflict environment-changed`); return {answer: 'conflict', reason: 'environment-changed', current_revision: memory.revision}; }
        if (intent === 'document.publish' && payload.revision !== memory.revision) { say('хост ← document.publish · ответ conflict stale-revision'); return {answer: 'conflict', reason: 'stale-revision', current_revision: memory.revision}; }
        const earlier = intent === 'document.rollback' ? memory.publications.find((entry) => entry.id === payload.publication) : null;
        if (intent === 'document.rollback' && !earlier) { say('хост ← document.rollback · ответ refused not-found'); return {answer: 'refused', reason: 'not-found'}; }
        const publication = publish(earlier ? earlier.revision : payload.revision, earlier?.id);
        say(`хост ← ${intent} ${JSON.stringify(payload)} · ответ applied, публикация ${publication.id}`);
        return {answer: 'applied', data: {publication}};
      }
      if (intent !== 'document.save') { say(`хост ← ${intent} · ответ refused unknown-intent`); return {answer: 'refused', reason: 'unknown-intent'}; }
      const answer = refuse === 'storage-unavailable' ? {answer: 'unavailable', reason: refuse, retry_after: 5}
        : refuse === 'stale-revision' || refuse === 'idempotency-conflict' ? {answer: 'conflict', reason: refuse, current_revision: memory.revision, current: current()}
        : refuse ? {answer: 'refused', reason: refuse, message: 'The stand refuses on purpose.', data: {diagnostics: [{code: refuse, severity: 'error', path: 'node:p1', language: 'ru', message: 'Текст хоста: стенд отказал нарочно.'}]}}
        : null;
      if (answer) { say(`хост ← document.save · ответ ${answer.answer} ${answer.reason}`); return answer; }
      if (payload.expected_revision !== memory.revision) { say('хост ← document.save · ответ conflict stale-revision'); return {answer: 'conflict', reason: 'stale-revision', current_revision: memory.revision, current: current()}; }
      newDraft({...memory.values, ...copy(payload.values)});
      say(`хост ← document.save · ответ applied, версия ${memory.revision}`);
      if (scenario === 'starter') say(`сохранено: ${blocksOf(payload.values?.ru)}`);
      return {answer: 'applied', data: {revision: memory.revision}};
    },
  };
}

// The owner's remark 8 (2026-12-12): the edited table cell, three looks to
// compare on the round's page (?opt=cell-none, cell-ring; the editor's own
// is the light fill). The stand's style only, never the editor's.
const CELL_LOOKS = {
  'cell-none': '.sf-editor-page :is(td, th)[data-sf-editor-field]:focus { outline: none !important; background-color: transparent !important; }',
  'cell-ring': '.sf-editor-page :is(td, th)[data-sf-editor-field]:focus { outline: none !important; background-color: transparent !important; box-shadow: inset 0 0 0 var(--sf-focus--width, 2px) var(--sf-focus--color, var(--sf-primary)); }'
    + ' .sf-editor-page .table-frame > .table > :first-child > tr:first-child > :first-child { border-start-start-radius: calc(var(--sf-table-frame-radius) - 1px); }'
    + ' .sf-editor-page .table-frame > .table > :first-child > tr:first-child > :last-child { border-start-end-radius: calc(var(--sf-table-frame-radius) - 1px); }'
    + ' .sf-editor-page .table-frame > .table > :last-child > tr:last-child > :first-child { border-end-start-radius: calc(var(--sf-table-frame-radius) - 1px); }'
    + ' .sf-editor-page .table-frame > .table > :last-child > tr:last-child > :last-child { border-end-end-radius: calc(var(--sf-table-frame-radius) - 1px); }',
};
if (CELL_LOOKS[option]) document.head.insertAdjacentHTML('beforeend', `<style>${CELL_LOOKS[option]}</style>`);

/** A page from parts: with levels, each part marked as the document port 1.0.3 marks a resolved document. */
function partsPage(levels) {
  const mark = (origin, state, locked = false) => (levels ? {extensions: {'simai:area': {origin, state, locked}}} : {});
  return {...DOC, id: 'parts', root: {id: 'regs', type: 'layout.regions', slots: {regions: [
    {id: 'hd', type: 'layout.region', props: {name: 'header', landmark: 'banner'}, ...mark('site', 'inherited'), slots: {default: [
      {id: 'logo', type: 'content.heading', data: {level: 2, content: text('Школа «Сигма»')}},
      {id: 'phone', type: 'content.paragraph', data: {content: text('8 800 000-00-00')}},
    ]}},
    ...(levels ? [{id: 'nv', type: 'layout.region', props: {name: 'nav', landmark: 'navigation', label: 'Меню раздела «Курсы»'}, ...mark('section', 'inherited', true), slots: {default: [
      {id: 'menu', type: 'content.paragraph', data: {content: text('Все курсы · Летний интенсив · Расписание')}},
    ]}}] : []),
    {id: 'mn', type: 'layout.region', props: {name: 'main', landmark: 'main'}, ...mark('page', 'replaced'), slots: {default: [
      {id: 's1', type: 'layout.section', props: {width: 'normal'}, slots: {default: [{id: 'a1', type: 'layout.area', slots: {default: [
        {id: 'h1', type: 'content.heading', data: {level: 1, content: text('Летний интенсив')}},
        {id: 'p1', type: 'content.paragraph', data: {content: text('Три недели занятий в малых группах.')}},
        {id: 'p2', type: 'content.paragraph', data: {content: text('Запись открыта до конца месяца.')}},
      ]}}]}},
    ]}},
    {id: 'ft', type: 'layout.region', props: {name: 'footer', landmark: 'contentinfo'}, ...mark('page', 'replaced'), slots: {default: [
      {id: 'copy', type: 'content.paragraph', data: {content: text('© Школа «Сигма» · Политика конфиденциальности')}},
    ]}},
  ]}}};
}

/**
 * The stand's host of simai.document-port 1.1.0 with origin-levels: the
 * page, its section and the site kept apart in this browser, the page drawn
 * resolved (every part marked where it comes from). A part from the site or
 * the section opens there (document.open-level) with its own port; a save
 * of the page names what it replaces, and an inherited part carried in
 * without its name is refused. ?opt=reader: the site is not yours to change
 * (its link is shown); ?opt=preset: the site's parts are a theme preset.
 */
function levelsHost() {
  const LKEY = `sf-editor-stand:levels:${option}`;
  const regions = (list) => ({...DOC, id: 'levels', root: {id: 'regs', type: 'layout.regions', slots: {regions: list}}});
  const region = (id, name, landmark, nodes, extra = {}) => ({id, type: 'layout.region', props: {name, landmark, ...extra}, slots: {default: nodes}});
  const first = () => ({
    site: {revision: '40', values: {ru: regions([
      region('hd', 'header', 'banner', [{id: 'logo', type: 'content.heading', data: {level: 2, content: text('Школа «Сигма»')}}, {id: 'phone', type: 'content.paragraph', data: {content: text('8 800 000-00-00')}}]),
      region('ft', 'footer', 'contentinfo', [{id: 'copy', type: 'content.paragraph', data: {content: text('© Школа «Сигма» · Политика конфиденциальности')}}]),
    ])}},
    section: {revision: '12', values: {ru: regions([region('nv', 'nav', 'navigation', [{id: 'menu', type: 'content.paragraph', data: {content: text('Все курсы · Летний интенсив · Расписание')}}], {label: 'Меню раздела «Курсы»'})])}},
    page: {revision: '7', values: {ru: regions([region('mn', 'main', 'main', [{id: 's1', type: 'layout.section', props: {width: 'normal'}, slots: {default: [{id: 'a1', type: 'layout.area', slots: {default: [
      {id: 'h1', type: 'content.heading', data: {level: 1, content: text('Летний интенсив')}},
      {id: 'p1', type: 'content.paragraph', data: {content: text('Три недели занятий в малых группах.')}},
    ]}}]}}])])}},
  });
  let store;
  try { store = JSON.parse(localStorage.getItem(LKEY)); } catch { store = null; }
  store ??= first();
  const keep = () => { try { localStorage.setItem(LKEY, JSON.stringify(store)); } catch { /* kept until reload */ } };
  const ORDER = ['header', 'nav', 'main', 'footer'];
  const LEVELS = [['page', 'page:/courses/summer/'], ['section', 'section:/courses/'], ['site', 'site:sigma']];
  const siteRights = option === 'reader' ? {save: false, publish: false} : {save: true, publish: false};
  const parents = [
    {level: 'section', ref: 'section:/courses/', title: 'Курсы', rights: {save: false, publish: false}, changed_by: [{label: 'Редактор раздела'}]},
    {level: 'site', ref: 'site:sigma', title: 'Школа «Сигма»', rights: siteRights, changed_by: [{label: 'Администратор сайта'}], href: '/stand/site-layout/'},
  ];
  const areasOf = (document) => document?.root?.slots?.regions ?? [];
  const findIn = (document, name) => areasOf(document).find((one) => one.props.name === name) ?? null;
  const unmark = (one) => { const c = copy(one); if (c.extensions) { delete c.extensions['simai:area']; if (!Object.keys(c.extensions).length) delete c.extensions; } return c; };
  const resolved = (pageValue) => {
    const list = [];
    for (const name of ORDER) {
      const [level, ref] = LEVELS.find(([key]) => findIn(key === 'page' ? pageValue : store[key].values.ru, name)) ?? [];
      if (!level) continue;
      const one = copy(findIn(level === 'page' ? pageValue : store[level].values.ru, name));
      one.extensions = {...(one.extensions ?? {}), 'simai:area': {origin: level, origin_ref: ref, state: level === 'page' ? 'replaced' : 'inherited', locked: name === 'nav'}};
      list.push(one);
    }
    return regions(list);
  };
  const levelPort = (level, ref) => {
    const rights = level === 'site' ? siteRights : {save: false, publish: false};
    const target = {level, ref, parents: level === 'section' ? [parents[1]] : []};
    return {id: 'simai.document-port', capabilities: [], async send(intent, payload) {
      const kept = store[level];
      if (intent === 'document.load') { say(`хост · ${level} ← document.load · версия ${kept.revision}`); return {answer: 'applied', data: {target, revision: kept.revision, languages: ['ru'], values: copy(kept.values), rights, limits: {max_nodes: 2000, max_bytes: 1048576}}}; }
      if (intent !== 'document.save') return {answer: 'refused', reason: 'capability-not-provided'};
      if (!rights.save) { say(`хост · ${level} ← document.save · refused access-denied`); return {answer: 'refused', reason: 'access-denied'}; }
      if (payload.expected_revision !== kept.revision) return {answer: 'conflict', reason: 'stale-revision', current_revision: kept.revision, current: {revision: kept.revision, values: copy(kept.values)}};
      kept.values = {ru: regions(areasOf(payload.values.ru).map(unmark))};
      kept.revision = String(Number(kept.revision) + 1);
      keep();
      say(`хост · ${level} ← document.save · applied, версия ${kept.revision}: часть меняется на всех страницах`);
      return {answer: 'applied', data: {revision: kept.revision, values: copy(kept.values)}};
    }};
  };
  return {
    id: 'simai.document-port', capabilities: ['levels', 'origin-levels'],
    async send(intent, payload) {
      const page = store.page;
      if (intent === 'document.load') {
        say(`хост ← document.load · версия страницы ${page.revision}`);
        return {answer: 'applied', data: {target: {level: 'page', ref: LEVELS[0][1], parents}, revision: page.revision, languages: ['ru'], values: copy(page.values), resolved: {ru: resolved(page.values.ru)}, rights: {save: true, publish: false}, limits: {max_nodes: 2000, max_bytes: 1048576}}};
      }
      if (intent === 'document.open-level') {
        const mark = findIn(resolved(page.values.ru), payload.area)?.extensions['simai:area'];
        if (!mark) { say(`хост ← document.open-level ${payload.area} · refused not-found`); return {answer: 'refused', reason: 'not-found'}; }
        if (mark.origin === 'page') return {answer: 'applied', data: {target: {level: 'page', ref: LEVELS[0][1], parents}, rights: {save: true, publish: false}, same: true}};
        if (mark.origin === 'site' && option === 'preset') { say(`хост ← document.open-level ${payload.area} · refused level-not-editable (пресет темы)`); return {answer: 'refused', reason: 'level-not-editable'}; }
        const entry = parents.find((one) => one.ref === mark.origin_ref);
        say(`хост ← document.open-level ${payload.area} · applied: уровень ${mark.origin}${mark.origin === 'site' ? ', 12 страниц' : ''}`);
        return {answer: 'applied', data: {target: {level: entry.level, ref: entry.ref, parents: entry.level === 'section' ? [parents[1]] : []}, rights: entry.rights, port: levelPort(entry.level, entry.ref), ...(entry.level === 'site' ? {reach: {pages: 12}} : {})}};
      }
      if (intent !== 'document.save') { say(`хост ← ${intent} · refused unknown-intent`); return {answer: 'refused', reason: 'unknown-intent'}; }
      if (payload.expected_revision !== page.revision) return {answer: 'conflict', reason: 'stale-revision', current_revision: page.revision, current: {revision: page.revision, values: copy(page.values)}};
      const named = new Set(payload.replace ?? []);
      const stored = new Set(areasOf(page.values.ru).map((one) => one.props.name));
      const kept = [];
      const diagnostics = [];
      areasOf(payload.values.ru).forEach((one, index) => {
        const state = one.extensions?.['simai:area']?.state;
        if (state === 'inherited') return;
        const name = one.props.name;
        if (!stored.has(name) && name !== 'main' && payload.replace && !named.has(name)) diagnostics.push({code: 'inherited-area-replaced-implicitly', severity: 'error', path: `/root/slots/regions/${index}`, language: 'ru'});
        kept.push(unmark(one));
      });
      if (diagnostics.length) { say(`хост ← document.save · refused would-lose: часть пришла без replace`); return {answer: 'refused', reason: 'would-lose', data: {diagnostics}}; }
      page.values = {ru: regions(kept)};
      page.revision = String(Number(page.revision) + 1);
      keep();
      say(`хост ← document.save replace=${JSON.stringify(payload.replace ?? null)} · applied, версия страницы ${page.revision}`);
      return {answer: 'applied', data: {revision: page.revision, values: copy(page.values), resolved: {ru: resolved(page.values.ru)}}};
    },
  };
}

async function editorFor({heading, caption, document: page, setup}) {
  stage.innerHTML = `<sf-editor id="editor" heading="${escapeHtml(heading)}" caption="${escapeHtml(caption)}"${scenario === 'rights' && option === 'readonly' ? ' readonly' : ''}></sf-editor>`;
  await customElements.whenDefined('sf-editor');
  const editor = stage.querySelector('#editor');
  editor.addEventListener('change', (event) => say(`change · причина ${event.detail.reason}${event.detail.scope ? `, область ${event.detail.scope}` : ''}${event.detail.part ? `, часть ${event.detail.part}` : ''}${event.detail.valid === false ? ', страница не проходит проверку' : ''}`));
  editor.addEventListener('sf-editor-page-action', (event) => say(`sf-editor-page-action · ${JSON.stringify(event.detail)}`));
  editor.addEventListener('sf-editor-page-change', (event) => say(`sf-editor-page-change · ${JSON.stringify(event.detail)}`));
  editor.rights = {layout: true, template: false, builder: false};
  // The stand's picture upload: a chosen or dropped file stays in this
  // browser tab (an object URL), never sent anywhere; the Document keeps its
  // media:stand-N reference.
  const pictures = new Map();
  editor.media = {
    async upload(file) {
      const ref = `media:stand-${pictures.size + 1}`;
      pictures.set(ref, URL.createObjectURL(file));
      say(`media.upload · ${file.name} → ${ref}`);
      return {answer: 'applied', data: {ref}};
    },
    url: (ref) => pictures.get(ref) ?? null,
  };
  setup?.(editor);
  if (page) editor.document = page;
  window.editor = editor;
  return editor;
}

async function inlinePage() {
  const page = {...DOC, id: 'inline', profile: 'structured-content', root: {id: 'root', type: 'content.document', slots: {default: [
    {id: 'h1', type: 'content.heading', data: {level: 1, content: text('Заголовок страницы')}},
    {id: 'p1', type: 'content.paragraph', data: {content: text('Дважды щёлкните по этому абзацу и измените его.')}},
    {id: 'p2', type: 'content.paragraph', data: {content: text('Второй абзац: выделите слово, появится панель форматирования.')}},
  ]}}};
  stage.innerHTML = '<sf-editor-inline></sf-editor-inline><article id="page" class="p-3 flex flex-col gap-1" style="max-inline-size: 48rem; margin-inline: auto"></article>';
  const box = stage.querySelector('#page');
  const find = (id) => page.root.slots.default.find((node) => node.id === id);
  const draw = async () => { const result = await window.SF.Composition.render(page, {}); box.innerHTML = result.html ?? `<p class="color-error">Страница не нарисована: ${escapeHtml(JSON.stringify(result.diagnostics?.[0] ?? null))}</p>`; };
  await customElements.whenDefined('sf-editor-inline');
  await draw();
  box.addEventListener('dblclick', (event) => {
    const element = event.target.closest('[data-sf-composition-id]');
    const node = element && find(element.dataset.sfCompositionId);
    if (!node?.data?.content) return;
    window.SF.Composition.startInlineEdit(element, {content: node.data.content, nodeId: node.id, label: node.type === 'content.heading' ? 'Заголовок' : 'Абзац'});
    say(`правка начата · ${node.id}`);
  });
  document.addEventListener('sf-inline-editor-change', async (event) => {
    const node = find(event.detail.id);
    if (!node) return;
    node.data.content = event.detail.content;
    say(`sf-inline-editor-change · ${event.detail.id} · ${JSON.stringify(event.detail.content).slice(0, 160)}`);
    await draw();
  });
  document.addEventListener('sf-inline-editor-cancel', (event) => say(`sf-inline-editor-cancel · ${event.detail.id}`));
}

// 1.12.0, owner remarks 4 and 5: text blocks to cross with the arrows, and an empty picture.
const remarks112 = () => pageOf('remarks-1120', [
  {id: 'h1', type: 'content.heading', data: {level: 1, content: text('Стрелки и пустая картинка')}},
  {id: 'p1', type: 'content.paragraph', data: {content: text('Поставьте каретку в этот абзац и нажмите ↓ на последней строке: каретка перейдёт в следующий абзац на том же месте по горизонтали. ↑ на первой строке — в блок выше.')}},
  {id: 'p2', type: 'content.paragraph', data: {content: text('В начале строки ← уводит в конец блока выше, в конце строки → — в начало блока ниже. Блок без текста по пути просто выбирается.')}},
  {id: 'f1', type: 'content.figure', data: {}},
  {id: 'p3', type: 'content.paragraph', data: {content: text('Выше — пустая картинка: перетащите на неё файл изображения или нажмите и выберите файл. Файл остаётся только в этой вкладке.')}},
]);

// 1.12.0, the owner's round of 2026-12-12: three paragraphs to drag one
// under another, a column with a picture to fill (a tall one: + , the grip
// and the gear stick together), a table to cross with the arrows.
const round112 = () => pageOf('round-1120', [
  {id: 'h1', type: 'content.heading', data: {level: 1, content: text('Ручки, перетаскивание и таблица')}},
  {id: 'p1', type: 'content.paragraph', data: {content: text('Первый абзац. Выберите любой блок: «+», ручка и шестерёнка стоят по середине его первой строки.')}},
  {id: 'p2', type: 'content.paragraph', data: {content: text('Второй абзац. Перетащите его за ручку под третий: синяя линия встаёт между абзацами, колонки предлагаются только у середины бокового края.')}},
  {id: 'p3', type: 'content.paragraph', data: {content: text('Третий абзац.')}},
  {id: 't1', type: 'content.table', data: {rows: [
    [text('Тариф'), text('Цена'), text('Срок')],
    [text('Базовый'), text('1 000 ₽'), text('месяц')],
    [text('Расширенный'), text('2 500 ₽'), text('месяц')],
  ]}},
  {id: 'p4', type: 'content.paragraph', data: {content: text('Стрелки проходят по ячейкам таблицы выше, как по абзацам, и выходят из неё в соседний блок.')}},
], [{id: 's2', type: 'layout.section', props: {width: 'normal'}, slots: {default: [
  {id: 'c1', type: 'layout.columns', props: {columns: {xs: 1, md: 2}}, slots: {columns: [
    {id: 'a2', type: 'layout.area', slots: {default: [{id: 'h2l', type: 'content.heading', data: {level: 2, content: text('Слева')}}, {id: 'p2l', type: 'content.paragraph', data: {content: text('Ручки блока в колонке стоят на одной строке с ним.')}}]}},
    {id: 'a3', type: 'layout.area', slots: {default: [{id: 'h2r', type: 'content.heading', data: {level: 2, content: text('Справа')}}, {id: 'p2r', type: 'content.paragraph', data: {content: text('Ниже — картинка: выберите высокий файл и прокрутите. Шестерёнка → «Убрать файл» оставляет пустой блок.')}}, {id: 'f2', type: 'content.figure', data: {src: 'media:unfilled', alt: ''}}]}},
  ]}},
]}}]);

// Remark 3: a page with a section to insert into and an empty page end,
// so the inserter offers every section (text up to marketing).
const inserter112 = () => pageOf('inserter-1120', [
  {id: 'h1', type: 'content.heading', data: {level: 1, content: text('Что показать рядом с названием блока')}},
  {id: 'p1', type: 'content.paragraph', data: {content: text('Выберите вид в списке сверху, выберите этот абзац и нажмите «+» (или наберите «/» в пустой строке). Откройте разделы «Текст», «Медиа», «Макет», «Маркетинг» и сравните.')}},
]);

const run = {
  // Owner remark 7: the pages built by hand through the UI, as each run left them.
  'hand-text': () => editorFor({heading: 'Собрано вручную: виды текста', caption: 'ничего не сохраняется', document: {...DOC, id: 'hand-text', root: HAND['hand-text']}}),
  'hand-landing': () => editorFor({heading: 'Собрано вручную: лендинг', caption: 'ничего не сохраняется', document: {...DOC, id: 'hand-landing', root: HAND['hand-landing']}}),
  'hand-complex': () => editorFor({heading: 'Собрано вручную: правка сложной страницы', caption: 'ничего не сохраняется', document: {...DOC, id: 'hand-complex', root: HAND['hand-complex']}}),
  'inserter-1120': async () => {
    await editorFor({heading: 'Вставка: что показать рядом с названием блока', caption: 'ничего не сохраняется', document: inserter112()});
  },
  'round-1120': () => editorFor({heading: '1.12.0: ручки, перетаскивание, таблица', caption: 'ничего не сохраняется', document: round112()}),
  'remarks-1120': () => editorFor({heading: '1.12.0: стрелки и пустая картинка', caption: 'ничего не сохраняется', document: remarks112()}),
  // 1.15.0: a page from parts (Composition Regions), one part edited at a time.
  parts: () => editorFor({heading: 'Курсы · Летний интенсив', caption: option === 'template' ? 'шапка и подвал — шаблон сайта' : 'части с уровнями: сайт, раздел, страница', document: partsPage(option !== 'template'), setup: (editor) => { editor.rights = {layout: true, template: true, builder: false}; }}),
  // After 1.15.0, document-port 1.1.0: a part is edited at the level it comes from.
  levels: () => editorFor({heading: 'Курсы · Летний интенсив', caption: option === 'reader' ? 'шапку сайта меняет администратор' : option === 'preset' ? 'шапка сайта — пресет темы' : 'шапка сайта правится на сайте', setup: (editor) => { editor.rights = {layout: true, template: false, builder: false}; editor.connectPort(levelsHost()); }}),
  empty: () => editorFor({heading: 'Новая страница', caption: 'ничего не сохраняется', document: empty()}),
  long: () => editorFor({heading: 'Длинная страница', caption: 'ничего не сохраняется', document: long()}),
  save: () => editorFor({heading: 'Страница в хранилище', caption: 'сохраняется в этом браузере', setup: (editor) => editor.connectPort(host(short('saved')))}),
  // Larena 1.7.69: a new page (the language has no value) gets blocks above its empty line.
  starter: () => editorFor({heading: 'Новая страница в хранилище', caption: 'язык без значения: редактор начинает с пустой страницы', setup: (editor) => editor.connectPort(host(undefined))}),
  // The catalogue filter (printedTypes, 1.8.2): the site prints headings, lists, pictures and columns.
  printed: () => editorFor({heading: 'Сайт показывает не все блоки', caption: option === 'off' ? 'фильтра нет: printedTypes = null' : 'printedTypes: заголовок, список, картинка, колонки', document: {...DOC, id: 'printed', root: {id: 'root', type: 'layout.page', slots: {default: [
    {id: 's1', type: 'layout.section', props: {width: 'normal'}, slots: {default: [{id: 'a1', type: 'layout.area', slots: {default: [
      {id: 'h1', type: 'content.heading', data: {level: 1, content: text('Прайс-лист')}},
      {id: 'p1', type: 'content.paragraph', data: {content: text('Таблица ниже осталась со старой версии страницы: сайт таблицы не показывает.')}},
      {id: 't1', type: 'content.table', data: {rows: [[text('Товар'), text('Цена')], [text('Чай'), text('100')]]}},
      {id: 'p2', type: 'content.paragraph', data: {content: text('Откройте каталог «+» или наберите «/» в пустой строке.')}},
    ]}}]}},
  ]}}}, setup: (editor) => { if (option !== 'off') editor.printedTypes = ['content.heading', 'content.list', 'content.figure', 'layout.columns']; }}),
  refuse: () => editorFor({heading: 'Хост отказывает', caption: `ответ хоста: ${option || 'обычное сохранение'}`, setup: (editor) => editor.connectPort(host(short('refused'), {refuse: option}))}),
  rights: () => (option === 'port-reader'
    ? editorFor({heading: 'Читатель', caption: 'хранилище не даёт права save', setup: (editor) => editor.connectPort(host(long(), {rights: {save: false}}))})
    : editorFor({heading: option === 'readonly' ? 'Только просмотр' : 'Автор без раскладки', caption: `${option === 'readonly' ? 'readonly' : 'rights = {layout: false}'}`, document: long(), setup: (editor) => { if (option !== 'readonly') editor.rights = {layout: false, template: false, builder: false}; }})),
  markdown: () => editorFor({heading: 'Статья из Markdown', caption: 'как страница Docara', document: copy(documents.docara)}),
  mail: () => editorFor({heading: 'Письмо', caption: 'блок приложения со списком', document: letter(), setup: (editor) => { editor.types = [stepsType]; editor.renderers = {'demo.steps': drawSteps}; editor.editorManifests = [stepsEditor]; editor.words = stepsWords; }}),
  inline: inlinePage,
  foreign: () => editorFor({heading: 'Чужие блоки', caption: 'сохраняется в этом браузере', setup: (editor) => editor.connectPort(host(foreign()))}),
  port: () => editorFor({heading: option === 'reader' ? 'Без права публиковать' : 'Публикация через хранилище', caption: 'хранилище с publish и history', setup: (editor) => editor.connectPort(host(short('port'), {capabilities: ['publish', 'history'], rights: {save: true, publish: option !== 'reader'}}))}),
  panel: () => editorFor({heading: 'Страница с панелью', caption: 'события для хоста', document: short('panel'), setup: (editor) => {
    editor.pageSettings = {name: 'О компании', address: '/about/', status: 'Черновик', template: {value: 'main', label: 'Основной', options: [{value: 'main', text: 'Основной'}, {value: 'wide', text: 'Широкий'}]}, publish: {note: 'Публикует хост: редактор только сообщает о нажатии.'}, history: {count: 3}};
  }}),
};

try {
  await (run[scenario] ?? run.empty)();
  say(`сценарий открыт · ${scenario}${option ? ` · ${option}` : ''}`);
} catch (error) {
  stage.insertAdjacentHTML('beforeend', `<p class="m-0 p-2 color-error">Сценарий не открылся: ${escapeHtml(error?.message ?? error)}</p>`);
  say(`ошибка · ${error?.message ?? error}`);
}
