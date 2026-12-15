// Behaviour prototype of option A of the 1.15.0 study: a page assembled
// from parts (Composition Regions), one part edited at a time. Not the
// editor: five parts of plain text blocks. What it shows:
// - the whole page is drawn; the current part is outlined and editable,
//   the others are dimmed and offer «Изменить <часть>»;
// - the part switch above the page lists the parts in reading order;
//   Escape returns to the page's content (the main landmark);
// - a part is named by its label, else by its landmark's word;
// - each part says whose it is (this page, the section, the site); a shared
//   part warns once on its first edit; a part without the right offers no
//   button and says who changes it;
// - the caret is kept per part; saves are listed per part, as they would go
//   to where each part is stored.

const KEY = 'sf-study-page-parts';
const WORDS = {banner: 'Шапка', navigation: 'Меню', main: 'Содержимое', complementary: 'Боковая колонка', contentinfo: 'Подвал'};
const ACCUSATIVE = {'Шапка': 'шапку', 'Меню': 'меню', 'Содержимое': 'содержимое', 'Боковая колонка': 'боковую колонку', 'Подвал': 'подвал'};
const ORIGIN = {page: 'на этой странице', section: 'для всего раздела «Курсы»', site: 'для всего сайта'};
const WHO = {section: 'Меню раздела меняет редактор раздела «Курсы».', site: 'Эту часть меняет администратор сайта.'};
const START = [
  {name: 'header', landmark: 'banner', from: 'site', can: true, blocks: ['Школа «Сигма»', 'Телефон: 8 800 000-00-00']},
  {name: 'nav', landmark: 'navigation', from: 'section', can: false, blocks: ['Все курсы', 'Летний интенсив', 'Расписание']},
  {name: 'main', landmark: 'main', from: 'page', can: true, blocks: ['Летний интенсив', 'Три недели занятий в малых группах.', 'Запись открыта до конца месяца.']},
  {name: 'aside', landmark: 'complementary', from: 'section', can: true, label: 'Новости раздела', blocks: ['Открыт набор на осень']},
  {name: 'footer', landmark: 'contentinfo', from: 'site', can: true, blocks: ['© Школа «Сигма»', 'Политика конфиденциальности']},
];

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? null; } catch { return null; } };
let state = load() ?? {parts: structuredClone(START), current: 'main', warned: [], saves: [], caret: {}};
let narrow = false;
const save = () => localStorage.setItem(KEY, JSON.stringify(state));
const nameOf = (part) => part.label ?? WORDS[part.landmark] ?? part.name;
const accusative = (part) => part.label ? `«${part.label}»` : ACCUSATIVE[nameOf(part)] ?? nameOf(part);
const partOf = (name) => state.parts.find((part) => part.name === name);
const $ = (id) => document.getElementById(id);
const say = (text) => { $('live').textContent = text; };

function switchTo(name, {focus = true} = {}) {
  const part = partOf(name);
  if (!part) return;
  if (!part.can) { say(WHO[part.from] ?? 'Эту часть вам менять нельзя.'); return; }
  state.current = name; save(); draw();
  say(`Правится: ${nameOf(part).toLowerCase()} (${ORIGIN[part.from]}). Остальные части приглушены.`);
  if (focus) {
    const at = state.caret[name] ?? 0;
    const block = document.querySelector(`[data-part="${name}"] .proto-block[data-index="${at}"]`);
    if (block) { block.focus(); getSelection().collapse(block, block.childNodes.length); }
  }
}

function edited(part, index, text) {
  if (part.blocks[index] === text) return;
  part.blocks[index] = text;
  if (part.from !== 'page' && !state.warned.includes(part.name)) {
    state.warned.push(part.name);
    say(part.from === 'site' ? 'Эта часть изменится на всех страницах сайта.' : 'Эта часть изменится на всех страницах раздела «Курсы».');
  }
  const where = part.from === 'page' ? 'страница' : part.from === 'section' ? 'раздел «Курсы»' : 'сайт';
  state.saves.unshift(`${new Date().toLocaleTimeString('ru-RU')}: ${nameOf(part)} → ${where}: «${text.slice(0, 40)}»`);
  state.saves = state.saves.slice(0, 8);
  save(); drawSaves();
}

function drawPart(part) {
  const current = part.name === state.current;
  const el = document.createElement('section');
  el.className = 'proto-part'; el.dataset.part = part.name;
  if (current) el.dataset.current = '';
  el.setAttribute('aria-label', `${nameOf(part)}, ${ORIGIN[part.from]}${current ? ', правится' : ''}`);
  const head = document.createElement('div'); head.className = 'proto-part-head';
  const label = document.createElement('span'); label.className = 'proto-part-name';
  label.textContent = `${nameOf(part)} · ${ORIGIN[part.from]}`;
  head.append(label);
  if (!current && part.can) {
    const button = document.createElement('sf-button');
    button.setAttribute('appearance', 'outline'); button.setAttribute('scheme', 'on-surface'); button.setAttribute('size', '1/3');
    button.setAttribute('text', `Изменить ${accusative(part)}`);
    button.addEventListener('click', () => switchTo(part.name));
    head.append(button);
  } else if (!current) {
    const note = document.createElement('span'); note.className = 'text-1/3 color-on-surface-variant'; note.textContent = 'нет права менять';
    head.append(note);
  }
  el.append(head);
  if (narrow && !current) { el.addEventListener('click', () => switchTo(part.name)); return el; }
  const body = document.createElement('div'); body.className = 'proto-body flex flex-col gap-1/2';
  if (!current) { body.inert = true; el.addEventListener('click', (event) => { if (!event.target.closest('sf-button')) switchTo(part.name); }); }
  part.blocks.forEach((text, index) => {
    const block = document.createElement(index === 0 && part.landmark === 'main' ? 'h3' : 'p');
    block.className = `proto-block m-0${index === 0 && part.landmark === 'main' ? ' text-2' : ''}`;
    block.dataset.index = String(index); block.textContent = text;
    if (current) {
      block.contentEditable = 'plaintext-only';
      block.addEventListener('focus', () => { state.caret[part.name] = index; save(); });
      block.addEventListener('blur', () => edited(part, index, block.textContent.trim()));
    }
    body.append(block);
  });
  el.append(body);
  return el;
}

function draw() {
  const page = $('page'); page.replaceChildren();
  const by = (landmark) => state.parts.filter((part) => part.landmark === landmark);
  for (const part of [...by('banner'), ...by('navigation')]) page.append(drawPart(part));
  const row = document.createElement('div'); row.className = 'proto-row';
  for (const part of [...by('complementary'), ...by('main')]) row.append(drawPart(part));
  page.append(row);
  for (const part of by('contentinfo')) page.append(drawPart(part));
  const select = $('part-select'); select.replaceChildren();
  for (const part of state.parts) {
    const option = new Option(`${nameOf(part)}${part.can ? '' : ' (нет права)'}`, part.name, false, part.name === state.current);
    option.disabled = !part.can; select.append(option);
  }
  $('part-origin').textContent = ORIGIN[partOf(state.current).from];
  drawSaves();
}

function drawSaves() {
  $('saves').replaceChildren(...(state.saves.length ? state.saves : ['пока ничего']).map((text) => Object.assign(document.createElement('li'), {textContent: text})));
}

$('part-select').addEventListener('change', (event) => switchTo(event.target.value, {focus: false}));
$('narrow').addEventListener('click', () => {
  narrow = !narrow;
  $('page').parentElement.style.maxInlineSize = narrow ? '24rem' : '';
  $('narrow').setAttribute('text', narrow ? 'Широкий экран' : 'Узкий экран');
  draw();
});
$('reset').addEventListener('click', () => { localStorage.removeItem(KEY); state = {parts: structuredClone(START), current: 'main', warned: [], saves: [], caret: {}}; draw(); say('Начато заново.'); });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.current !== 'main') { event.preventDefault(); document.activeElement?.blur?.(); switchTo('main'); }
});
draw();
